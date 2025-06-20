/* serial_auto_reply.c  —— macOS/Linux 监听串口并自动应答
 *
 * 规则（按需求修改）：
 *   RX 0x14 -> TX 0x48   （前 100 次发送 0x48，第 101 次及之后发送 0x57）
 *   RX 0x0E -> TX 0x06
 *   RX 0x01 -> TX 0x06
 *   RX 0x03 -> TX 19 字节动态帧（06 + 8×int16 + 2B 校验）
 *
 * 串口配置：9600 bps, 8 data bits, no parity, 1 stop
 */

#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
#include <string.h>
#include <unistd.h>
#include <fcntl.h>
#include <errno.h>
#include <termios.h>
#include <time.h>
#include <signal.h>
#include <math.h>

#define PORT_NAME "/dev/cu.wchusbserial31140"  // ← 改成实际端口
#define BAUD_RATE B9600                        // 9600 bps 没问题
#define READ_TIMEOUT_SEC 1

#define FIELD_CNT   8
#define FRAME_HEAD  0x06u
#define FRAME_LEN   (1 + FIELD_CNT*2 + 2)  // 19 字节

static const uint8_t REPLY_06[] = { 0x06 };
static const uint8_t REPLY_48[] = { 0x48 };
static const uint8_t REPLY_57[] = { 0x57 };
static const double SCALE[FIELD_CNT] = { 1,100,100,100,1,1,1,100 };

volatile sig_atomic_t keep_running = 1;
static unsigned int reply48_cnt = 0;

void intHandler(int sig) {
    keep_running = 0;
}

static void make_random_measurement(double m[FIELD_CNT]) {
    m[0] = rand() % 2001;
    m[1] = (rand() % 501) / 100.0;
    m[2] = (rand() % 2001) / 100.0;
    m[3] = (rand() % 2101) / 100.0;
    m[4] = rand() % 1001;
    m[5] = rand() % 8001;
    m[6] = (rand() % 191) - 40;
    m[7] = (rand() % 41 + 80) / 100.0;
}

static uint16_t checksum16(const uint16_t *word) {
    uint32_t sum = FRAME_HEAD;
    for (int i = 0; i < FIELD_CNT; ++i) {
        sum = (sum + word[i]) & 0xFFFFu;
    }
    return (uint16_t)sum;
}

static void build_reply03(uint8_t frame[FRAME_LEN]) {
    double meas[FIELD_CNT];
    int16_t raw[FIELD_CNT];
    make_random_measurement(meas);
    for (int i = 0; i < FIELD_CNT; ++i) {
        double tmp = round(meas[i] * SCALE[i]);
        if (tmp > 32767) tmp = 32767;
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

static int configure_port(int fd) {
    struct termios tty;
    if (tcgetattr(fd, &tty) != 0) {
        perror("tcgetattr");
        return -1;
    }
    cfsetospeed(&tty, BAUD_RATE);
    cfsetispeed(&tty, BAUD_RATE);
    tty.c_cflag = (tty.c_cflag & ~CSIZE) | CS8;
    tty.c_cflag &= ~PARENB;
    tty.c_cflag &= ~CSTOPB;
    tty.c_cflag |= CREAD | CLOCAL;
    tty.c_lflag &= ~(ICANON | ECHO | ECHOE | ISIG);
    tty.c_iflag &= ~(IXON | IXOFF | IXANY);
    tty.c_oflag &= ~OPOST;
    tty.c_cc[VMIN]  = 0;
    tty.c_cc[VTIME] = READ_TIMEOUT_SEC * 10;
    if (tcsetattr(fd, TCSANOW, &tty) != 0) {
        perror("tcsetattr");
        return -1;
    }
    tcflush(fd, TCIOFLUSH);
    return 0;
}

int main(void) {
    signal(SIGINT, intHandler);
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
    while (keep_running) {
        uint8_t rx;
        ssize_t nRead = read(fd, &rx, 1);
        if (nRead < 0) { perror("[ERR] Read error"); break; }
        if (nRead == 0) continue;
        printf("[RX ] 0x%02X\n", rx);
        const uint8_t *reply = NULL;
        size_t len = 0;
        uint8_t dynFrame[FRAME_LEN];
        switch (rx) {
            case 0x14:
                if (reply48_cnt < 100) {
                    reply = REPLY_48; len = sizeof(REPLY_48);
                    reply48_cnt++;
                } else {
                    reply = REPLY_57; len = sizeof(REPLY_57);
                }
                break;
            case 0x0E:
            case 0x01:
                reply = REPLY_06; len = sizeof(REPLY_06);
                break;
            case 0x03:
                build_reply03(dynFrame);
                reply = dynFrame; len = FRAME_LEN;
                break;
            default:
                printf("[WARN] Unhandled byte, ignore.\n");
                break;
        }
        if (reply && write(fd, reply, len) == (ssize_t)len) {
            printf("[TX ]");
            for (size_t i = 0; i < len; ++i) printf(" %02X", reply[i]);
            printf("\n");
        }
    }
    close(fd);
    printf("[INFO] Serial port closed.\n");
    return 0;
}
