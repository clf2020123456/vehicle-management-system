// serial_auto_reply.c —— macOS/Linux 监听串口并自动应答
// 串口端口：/dev/cu.wchusbserial31140
// gcc serial_auto_reply.c -o serial_auto_reply

#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <unistd.h>
#include <fcntl.h>
#include <errno.h>
#include <termios.h>
#include <time.h>
#include <math.h>
#include <signal.h>

#define PORT_NAME          "/dev/cu.wchusbserial31140" // macOS串口设备名
#define BAUD_RATE          B9600
#define READ_TIMEOUT_SEC   1

#define FIELD_CNT   8
#define FRAME_HEAD  0x06u
#define FRAME_LEN   (1 + FIELD_CNT * 2 + 2) // 19 字节

static const uint8_t REPLY_06[] = { 0x06 };
static const double SCALE[FIELD_CNT] = { 1, 100, 100, 100, 1, 1, 1, 100 };

volatile int keep_running = 1;
void intHandler(int dummy) { keep_running = 0; }

/* 随机生成测量数据 */
static void make_random_measurement(double m[FIELD_CNT]) {
    m[0] = rand() % 2001;                            // HC 0–2000 ppm
    m[1] = (rand() % 501) / 100.0;                   // CO 0–5%
    m[2] = (rand() % 2001) / 100.0;                  // CO2 0–20%
    m[3] = (rand() % 2101) / 100.0;                  // O2 0–21%
    m[4] = rand() % 1001;                            // NO 0–1000 ppm
    m[5] = rand() % 8001;                            // n  0–8000 rpm
    m[6] = (rand() % 191) - 40;                      // T  -40–150 ℃
    m[7] = (rand() % 41 + 80) / 100.0;               // λ  0.80–1.20
}

static uint16_t checksum16(const uint16_t *word) {
    uint32_t sum = FRAME_HEAD;
    for (int i = 0; i < FIELD_CNT; ++i)
        sum = (sum + word[i]) & 0xFFFFu;
    return (uint16_t)sum;
}

static void build_reply03(uint8_t frame[FRAME_LEN]) {
    double   meas[FIELD_CNT];
    int16_t  raw [FIELD_CNT];

    make_random_measurement(meas);

    for (int i = 0; i < FIELD_CNT; ++i) {
        double tmp = round(meas[i] * SCALE[i]);
        if (tmp >  32767) tmp =  32767;
        if (tmp < -32768) tmp = -32768;
        raw[i] = (int16_t)tmp;
    }

    frame[0] = FRAME_HEAD;
    for (int i = 0; i < FIELD_CNT; ++i) {
        frame[1 + 2*i]     = (uint8_t)((uint16_t)raw[i] >> 8);
        frame[1 + 2*i + 1] = (uint8_t)((uint16_t)raw[i] & 0xFF);
    }
    uint16_t sum = checksum16((uint16_t *)raw);
    frame[17] = (uint8_t)(sum >> 8);
    frame[18] = (uint8_t)(sum & 0xFF);
}

int configure_port(int fd) {
    struct termios tty;
    if (tcgetattr(fd, &tty) != 0) {
        perror("tcgetattr");
        return -1;
    }

    cfsetospeed(&tty, BAUD_RATE);
    cfsetispeed(&tty, BAUD_RATE);

    tty.c_cflag = (tty.c_cflag & ~CSIZE) | CS8;     // 8 bits
    tty.c_cflag &= ~PARENB;                         // No parity
    tty.c_cflag &= ~CSTOPB;                         // 1 stop bit
    tty.c_cflag |= CREAD | CLOCAL;                  // Enable receiver, ignore modem control lines

    tty.c_lflag &= ~(ICANON | ECHO | ECHOE | ISIG); // Raw input
    tty.c_iflag &= ~(IXON | IXOFF | IXANY);         // No flow control
    tty.c_oflag &= ~OPOST;                          // Raw output

    tty.c_cc[VMIN] = 0;
    tty.c_cc[VTIME] = READ_TIMEOUT_SEC * 10; // 1s timeout (0.1s单位)

    if (tcsetattr(fd, TCSANOW, &tty) != 0) {
        perror("tcsetattr");
        return -1;
    }

    tcflush(fd, TCIOFLUSH);
    return 0;
}

#include <sys/time.h>

void send_0x03(int fd) {
    uint8_t data = 0x03;
    if (write(fd, &data, 1) == 1) {
        printf("[TX ] 0x03\n");
    } else {
        perror("[ERR] Write error");
    }
}

int read_byte_with_timeout(int fd, uint8_t *byte, int timeout_sec) {
    fd_set readfds;
    struct timeval tv;
    FD_ZERO(&readfds);
    FD_SET(fd, &readfds);
    tv.tv_sec = timeout_sec;
    tv.tv_usec = 0;

    int retval = select(fd + 1, &readfds, NULL, NULL, &tv);
    if (retval == -1) {
        perror("[ERR] select error");
        return -1;
    } else if (retval) {
        ssize_t n = read(fd, byte, 1);
        if (n == 1) return 1;
        else return 0;
    } else {
        // timeout
        return 0;
    }
}

void process_data(int fd, uint8_t rx, int phase) {
    // phase 1: 高怠速，phase 2: 低怠速
    printf("[RX ] 0x%02X (Phase %d)\n", rx, phase);
    const uint8_t *reply = NULL;
    int len = 0;
    static uint8_t dynFrame[FRAME_LEN];

    switch (rx) {
    case 0x00:
    case 0x0E:
    case 0x01:
        reply = REPLY_06; len = sizeof(REPLY_06); break;
    case 0x03:
        build_reply03(dynFrame);
        reply = dynFrame; len = FRAME_LEN; break;
    default:
        printf("[WARN] Unhandled byte, ignore.\n");
        break;
    }

    if (reply) {
        ssize_t written = write(fd, reply, len);
        if (written == len) {
            printf("[TX ]");
            for (int i = 0; i < len; ++i) printf(" %02X", reply[i]);
            printf("\n");
        } else {
            perror("[ERR] Write error");
        }
    }
}

int main(void) {
    signal(SIGINT, intHandler);   // Ctrl+C 优雅退出
    srand((unsigned)time(NULL));

    printf("[INFO] Opening %s ...\n", PORT_NAME);
    int fd = open(PORT_NAME, O_RDWR | O_NOCTTY | O_SYNC);
    if (fd < 0) {
        perror("[ERR] Cannot open port");
        return 1;
    }
    if (configure_port(fd) != 0) {
        close(fd);
        return 1;
    }

    printf("[INFO] Listening on %s @9600 8N1, Ctrl+C to quit.\n", PORT_NAME);

    // 两个30秒倒计时，phase 1高怠速，phase 2低怠速
    for (int phase = 1; phase <= 2 && keep_running; ++phase) {
        printf("[INFO] Phase %d start: sending 0x03 every second for 30 seconds.\n", phase);
        time_t start_time = time(NULL);
        while (keep_running && (time(NULL) - start_time) < 30) {
            send_0x03(fd);
            // 读取数据，非阻塞，最多等待1秒
            uint8_t rx = 0;
            int ret = read_byte_with_timeout(fd, &rx, 1);
            if (ret == 1) {
                process_data(fd, rx, phase);
            }
            sleep(1);
        }
    }

    close(fd);
    printf("\n[INFO] Serial port closed.\n");
    return 0;
}
