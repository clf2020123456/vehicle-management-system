// serial_mac.c
// macOS 串口模拟器：按需应答版
// 9600 8N1；收到 A6 5A 发 A6 数据帧；收到 A9 57 发 A9 数据帧；
// 兼容 A1 5F / A0 01 5F / A2 5E / A8 58 固定应答；无自动定时发送。

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <termios.h>
#include <fcntl.h>
#include <sys/time.h>
#include <errno.h>
#include <time.h>
#include <signal.h>

#define MAX_BUFFER_SIZE 1024

static int g_fd = -1;

// ---------- 工具 ----------
static void handle_sigint(int sig) {
    (void)sig;
    if (g_fd >= 0) {
        tcdrain(g_fd);
        close(g_fd);
        g_fd = -1;
    }
    fprintf(stderr, "\n[INFO] Serial closed. Bye.\n");
    _exit(0);
}

static void print_hex(const unsigned char *buf, int n) {
    for (int i = 0; i < n; ++i) printf("%02X ", buf[i]);
}

// ---- 时间（毫秒）----
static unsigned long millis(void) {
    struct timeval tv;
    gettimeofday(&tv, NULL);
    return (unsigned long)(tv.tv_sec * 1000UL + tv.tv_usec / 1000UL);
}

// ---------- 串口设置 ----------
int setup_serial(int *fd, const char *port_name) {
    int f = open(port_name, O_RDWR | O_NOCTTY | O_NONBLOCK);
    if (f < 0) {
        fprintf(stderr, "Error opening %s: %s\n", port_name, strerror(errno));
        return -1;
    }

    // 关闭非阻塞，后续用 select 控制
    int flags = fcntl(f, F_GETFL, 0);
    if (flags >= 0) fcntl(f, F_SETFL, flags & ~O_NONBLOCK);

    struct termios tio;
    if (tcgetattr(f, &tio) != 0) {
        fprintf(stderr, "tcgetattr error: %s\n", strerror(errno));
        close(f);
        return -1;
    }

    cfmakeraw(&tio);
    cfsetispeed(&tio, B9600);
    cfsetospeed(&tio, B9600);

    tio.c_cflag &= ~PARENB;     // N
    tio.c_cflag &= ~CSTOPB;     // 1
    tio.c_cflag &= ~CSIZE;
    tio.c_cflag |= CS8;         // 8
    tio.c_cflag |= (CLOCAL | CREAD);

    // 非阻塞读 + 100ms 超时
    tio.c_cc[VMIN]  = 0;
    tio.c_cc[VTIME] = 1;

    tcflush(f, TCIOFLUSH);
    if (tcsetattr(f, TCSANOW, &tio) != 0) {
        fprintf(stderr, "tcsetattr error: %s\n", strerror(errno));
        close(f);
        return -1;
    }

    *fd = f;
    return 0;
}

// ---------- 串口读写 ----------
int read_from_serial(int fd, unsigned char *buffer, int size) {
    fd_set rfds;
    struct timeval tv;
    FD_ZERO(&rfds);
    FD_SET(fd, &rfds);
    tv.tv_sec = 0;
    tv.tv_usec = 10000; // 10ms

    int sel = select(fd + 1, &rfds, NULL, NULL, &tv);
    if (sel < 0) {
        fprintf(stderr, "select error: %s\n", strerror(errno));
        return -1;
    }
    if (sel == 0) return 0;

    ssize_t n = read(fd, buffer, size);
    if (n < 0) {
        if (errno == EAGAIN || errno == EWOULDBLOCK) return 0;
        fprintf(stderr, "read error: %s\n", strerror(errno));
        return -1;
    }
    return (int)n;
}

int write_to_serial(int fd, const unsigned char *data, int length) {
    ssize_t total = 0;
    while (total < length) {
        ssize_t n = write(fd, data + total, length - total);
        if (n < 0) {
            if (errno == EINTR) continue;
            fprintf(stderr, "write error: %s\n", strerror(errno));
            return -1;
        }
        total += n;
    }
    tcdrain(fd);
    return (int)total;
}

// ---------- 数据帧 ----------
unsigned char calculate_checksum(const unsigned char *data, int length) {
    unsigned char checksum = 0;
    for (int i = 0; i < length; i++) checksum ^= data[i];
    return checksum;
}

// 生成 10 字节帧：type + ns(2) + absorption(2) + rpm(2) + temperature(2) + xor
void generate_data(unsigned char *output, unsigned char type) {
    unsigned short ns           = (unsigned short)(rand() & 0xFFFF);
    unsigned short absorption   = (unsigned short)(rand() & 0xFFFF);
    unsigned short rpm          = (unsigned short)(rand() & 0xFFFF);
    unsigned short temperature  = (unsigned short)(rand() & 0xFFFF);

    output[0] = type;
    output[1] = (ns >> 8) & 0xFF;         output[2] = ns & 0xFF;
    output[3] = (absorption >> 8) & 0xFF; output[4] = absorption & 0xFF;
    output[5] = (rpm >> 8) & 0xFF;        output[6] = rpm & 0xFF;
    output[7] = (temperature >> 8) & 0xFF;output[8] = temperature & 0xFF;

    output[9] = calculate_checksum(output, 9);
}

// ---------- 指令处理（滑动窗口匹配 2/3 字节） ----------
void handle_matched_command(int fd, const unsigned char *cmd, int len) {
    if (len == 2 && cmd[0] == 0xA1 && cmd[1] == 0x5F) {
        unsigned char reply[] = {0xA1, 0xFF, 0x60};
        write_to_serial(fd, reply, (int)sizeof(reply));
        printf("Recv: A1 5F -> Send: A1 FF 60\n");
    }
    else if (len == 3 && cmd[0] == 0xA0 && cmd[1] == 0x01 && cmd[2] == 0x5F) {
        unsigned char reply[] = {0xA0, 0x60};
        write_to_serial(fd, reply, (int)sizeof(reply));
        printf("Recv: A0 01 5F -> Send: A0 60\n");
    }
    else if (len == 2 && cmd[0] == 0xA2 && cmd[1] == 0x5E) {
        unsigned char reply[] = {0xA2, 0x5E};
        write_to_serial(fd, reply, (int)sizeof(reply));
        printf("Recv: A2 5E -> Send: A2 5E\n");
    }
    else if (len == 2 && cmd[0] == 0xA8 && cmd[1] == 0x58) {
        unsigned char reply[] = {0xA8, 0x58};
        write_to_serial(fd, reply, (int)sizeof(reply));
        printf("Recv: A8 58 -> Send: A8 58\n");
    }
    else if (len == 2 && cmd[0] == 0xA6 && cmd[1] == 0x5A) {
        unsigned char frame[10];
        generate_data(frame, 0xA6);
        write_to_serial(fd, frame, 10);
        printf("Recv: A6 5A -> Send A6 data: ");
        print_hex(frame, 10);
        printf("\n");
    }
    else if (len == 2 && cmd[0] == 0xA9 && cmd[1] == 0x57) {
        unsigned char frame[10];
        generate_data(frame, 0xA9);
        write_to_serial(fd, frame, 10);
        printf("Recv: A9 57 -> Send A9 data: ");
        print_hex(frame, 10);
        printf("\n");
    }
}

// 在任意输入流中寻找目标指令（2/3 字节）
// 简单方式：维护最近 3 字节的滑动窗口进行匹配
void process_stream_bytes(int fd, const unsigned char *buf, int n) {
    static unsigned char win[3] = {0};
    static int filled = 0;

    for (int i = 0; i < n; ++i) {
        // 滑动：win[0]=旧win[1], win[1]=旧win[2], win[2]=新字节
        win[0] = win[1];
        win[1] = win[2];
        win[2] = buf[i];
        if (filled < 3) filled++;

        // 尝试匹配 3 字节命令：A0 01 5F
        if (filled >= 3 && win[0] == 0xA0 && win[1] == 0x01 && win[2] == 0x5F) {
            unsigned char cmd3[3] = {win[0], win[1], win[2]};
            handle_matched_command(fd, cmd3, 3);
            continue;
        }
        // 尝试匹配 2 字节命令（A1 5F / A2 5E / A8 58 / A6 5A / A9 57）
        if (filled >= 2) {
            unsigned char a = win[1];
            unsigned char b = win[2];
            if ((a == 0xA1 && b == 0x5F) ||
                (a == 0xA2 && b == 0x5E) ||
                (a == 0xA8 && b == 0x58) ||
                (a == 0xA6 && b == 0x5A) ||
                (a == 0xA9 && b == 0x57)) {
                unsigned char cmd2[2] = {a, b};
                handle_matched_command(fd, cmd2, 2);
            }
        }
    }
}

// ---------- 主程序 ----------
int main(int argc, char *argv[]) {
    if (argc < 2) {
        fprintf(stderr, "Usage: %s /dev/cu.usbserialXXXX\n", argv[0]);
        return 1;
    }

    const char *port_name = argv[1];
    unsigned char buffer[MAX_BUFFER_SIZE];

    srand((unsigned int)time(NULL));

    if (setup_serial(&g_fd, port_name) != 0) return 1;

    signal(SIGINT, handle_sigint);

    printf("Opened %s (9600 8N1). Waiting for data...\n", port_name);

    for (;;) {
        int n = read_from_serial(g_fd, buffer, sizeof(buffer));
        if (n < 0) break;       // 读错误
        if (n > 0) {
            // 打印收到的数据（可选）
            // printf("RX (%d): ", n); print_hex(buffer, n); printf("\n");
            process_stream_bytes(g_fd, buffer, n);
        }
        usleep(10000); // 10ms，避免CPU飙高
    }

    if (g_fd >= 0) close(g_fd);
    return 0;
}
