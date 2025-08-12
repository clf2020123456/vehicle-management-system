// serial_sim_mac.c
// Build: clang -Wall -O2 serial_sim_mac.c -o serial_sim
// Usage: ./serial_sim /dev/cu.wchusbserialXXXX [count] [interval_ms]
// Example: ./serial_sim /dev/cu.wchusbserial5A460194501 30 100

#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <errno.h>
#include <time.h>
#include <termios.h>
#include <unistd.h>
#include <fcntl.h>
#include <sys/ioctl.h>

#define MAX_BUFFER_SIZE 1024

static uint8_t calculate_checksum(const uint8_t *data, int length) {
    uint8_t checksum = 0;
    for (int i = 0; i < length; i++) checksum ^= data[i];
    return checksum;
}

static void generate_data(uint8_t *out, uint8_t type) {
    // 随机数种子在 main 中初始化
    uint16_t ns           = (uint16_t)(rand() & 0xFFFF); // 不透光度
    uint16_t absorption   = (uint16_t)(rand() & 0xFFFF); // 光吸收系数
    uint16_t rpm          = (uint16_t)(rand() & 0xFFFF); // 转速
    uint16_t temperature  = (uint16_t)(rand() & 0xFFFF); // 油温

    out[0] = type;               // A6 或 A9
    out[1] = (ns >> 8) & 0xFF;   // 大端高位在前
    out[2] = (ns >> 0) & 0xFF;
    out[3] = (absorption >> 8) & 0xFF;
    out[4] = (absorption >> 0) & 0xFF;
    out[5] = (rpm >> 8) & 0xFF;
    out[6] = (rpm >> 0) & 0xFF;
    out[7] = (temperature >> 8) & 0xFF;
    out[8] = (temperature >> 0) & 0xFF;

    out[9] = calculate_checksum(out, 9);
}

static int set_interface_attribs(int fd, speed_t speed) {
    struct termios tty;
    if (tcgetattr(fd, &tty) != 0) {
        perror("tcgetattr");
        return -1;
    }

    // 设定输入输出波特率
    cfsetospeed(&tty, speed);
    cfsetispeed(&tty, speed);

    // 8N1
    tty.c_cflag &= ~PARENB;            // 无校验
    tty.c_cflag &= ~CSTOPB;            // 1 个停止位
    tty.c_cflag &= ~CSIZE;
    tty.c_cflag |= CS8;                // 8 数据位
    tty.c_cflag |= (CLOCAL | CREAD);   // 本地连接，允许读取

    // 关闭硬件/软件流控
    tty.c_cflag &= ~CRTSCTS;
    tty.c_iflag &= ~(IXON | IXOFF | IXANY);

    // 原始模式（非规范）
    tty.c_lflag &= ~(ICANON | ECHO | ECHOE | ISIG);
    tty.c_iflag &= ~(IGNBRK | BRKINT | PARMRK | ISTRIP | INLCR | ICRNL);
    tty.c_oflag &= ~OPOST;

    // 读超时（这里不需要读，但保持合理设置）
    tty.c_cc[VMIN]  = 0;   // 非阻塞读取
    tty.c_cc[VTIME] = 1;   // 0.1s * 1 = 100ms 超时

    if (tcsetattr(fd, TCSANOW, &tty) != 0) {
        perror("tcsetattr");
        return -1;
    }

    return 0;
}

static int set_blocking(int fd, int should_block) {
    struct termios tty;
    if (tcgetattr(fd, &tty) != 0) {
        perror("tcgetattr");
        return -1;
    }
    tty.c_cc[VMIN]  = should_block ? 1 : 0;
    tty.c_cc[VTIME] = 1; // 读超时 100ms
    if (tcsetattr(fd, TCSANOW, &tty) != 0) {
        perror("tcsetattr");
        return -1;
    }
    return 0;
}

int main(int argc, char **argv) {
    if (argc < 2) {
        fprintf(stderr, "Usage: %s /dev/cu.SERIAL [count] [interval_ms]\n", argv[0]);
        fprintf(stderr, "Example: %s /dev/cu.wchusbserial5A460194501 30 100\n", argv[0]);
        return 1;
    }

    const char *portname = argv[1];
    int count = (argc >= 3) ? atoi(argv[2]) : 30;
    int interval_ms = (argc >= 4) ? atoi(argv[3]) : 100; // 每帧间隔

    // 打开串口，注意 macOS 上建议使用 /dev/cu.* 作为主机主动发起端
    int fd = open(portname, O_RDWR | O_NOCTTY | O_NONBLOCK);
    if (fd < 0) {
        fprintf(stderr, "Error opening %s: %s\n", portname, strerror(errno));
        return 1;
    }

    if (set_interface_attribs(fd, B9600) != 0) {
        close(fd);
        return 1;
    }
    set_blocking(fd, 0);

    srand((unsigned int)time(NULL));

    uint8_t packet[10];
    printf("Opened %s (9600 8N1)\n", portname);
    printf("Sending %d packets, interval %d ms...\n", count, interval_ms);

    for (int i = 0; i < count; i++) {
        uint8_t type = (i % 2 == 0) ? 0xA6 : 0xA9; // 交替 A6/A9
        generate_data(packet, type);

        // 打印十六进制
        printf("TX %02d: ", i + 1);
        for (int j = 0; j < 10; j++) {
            printf("%02X ", packet[j]);
        }
        printf("\n");

        // 写串口
        ssize_t n = write(fd, packet, 10);
        if (n < 0) {
            fprintf(stderr, "Write error: %s\n", strerror(errno));
            break;
        } else if (n != 10) {
            fprintf(stderr, "Partial write: %zd/10 bytes\n", n);
        }

        // 间隔
        if (interval_ms > 0) {
            usleep((useconds_t)interval_ms * 1000);
        }
    }

    // 确保缓冲送出
    tcdrain(fd);
    close(fd);
    printf("Done.\n");
    return 0;
}
