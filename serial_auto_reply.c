/* serial_auto_reply.c  —— macOS/Linux 监听串口并自动应答
 * 支持命令行参数指定串口端口
 *
 * 用法举例：gcc -o serial_auto_reply serial_auto_reply.c
 *         sudo ./serial_auto_reply /dev/cu.wchusbserial31230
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

#define DEFAULT_PORT "/dev/cu.wchusbserial31240"  // 默认端口，可通过命令行参数覆盖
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
    int16_t raw[FIELD_CNT];
    int16_t val = 10; // 所有字段都为10
    for (int i = 0; i < FIELD_CNT; ++i) {
        raw[i] = val;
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

int main(int argc, char *argv[]) {
    const char* port_name = DEFAULT_PORT;
    if (argc >= 2) {
        port_name = argv[1];
    }
    signal(SIGINT, intHandler);
    srand((unsigned)time(NULL));
    printf("[INFO] Opening %s ...\n", port_name);
    int fd = open(port_name, O_RDWR | O_NOCTTY | O_SYNC);
    if (fd < 0) {
        perror("[ERR] Cannot open port");
        return 1;
    }
    if (configure_port(fd) != 0) {
        close(fd);
        return 1;
    }
    printf("[INFO] Listening on %s @9600 8N1, Ctrl+C to quit.\n", port_name);

    // 新增：循环缓冲区，自动检测FA包
    uint8_t fa_buf[22] = {0};
    int fa_buf_len = 0;

    while (keep_running) {
        uint8_t rx;
        ssize_t nRead = read(fd, &rx, 1);
        if (nRead < 0) { perror("[ERR] Read error"); break; }
        if (nRead == 0) continue;
        printf("[RX ] 0x%02X\n", rx);

        // 推入循环缓冲区
        if (fa_buf_len < 22) {
            fa_buf[fa_buf_len++] = rx;
        } else {
            // 左移一位，推入新字节
            memmove(fa_buf, fa_buf + 1, 21);
            fa_buf[21] = rx;
        }

        // 调试：每当缓冲区满22字节，打印当前窗口内容
        if (fa_buf_len == 22) {
            printf("[DEBUG] 当前22字节窗口: ");
            for (int i = 0; i < 22; ++i) {
                printf("%02X ", fa_buf[i]);
            }
            printf("\n");
        }
        // 检查缓冲区是否为完整FA包
        while (fa_buf_len >= 22) {
            if (fa_buf[0] == 0xFA) {
                // 打印19~22字节
                printf("[FA包] 19~22字节(HEX): %02X %02X %02X %02X\n",
                    fa_buf[18], fa_buf[19], fa_buf[20], fa_buf[21]);
                printf("[FA包] 19~22字节(DEC): %u %u %u %u\n",
                    fa_buf[18], fa_buf[19], fa_buf[20], fa_buf[21]);
                uint32_t val = ((uint32_t)fa_buf[18] << 24) |
                               ((uint32_t)fa_buf[19] << 16) |
                               ((uint32_t)fa_buf[20] << 8)  |
                               ((uint32_t)fa_buf[21]);
                printf("[FA包] 拼接后十进制值: %u\n", val);
                double dan_yang_zhi = val * 0.01;
                printf("[FA包] 氮氧制值: %.2f\n", dan_yang_zhi);

                // 处理完后，缓冲区后移22字节
                if (fa_buf_len > 22) {
                    memmove(fa_buf, fa_buf + 22, fa_buf_len - 22);
                }
                fa_buf_len -= 22;
            } else {
                // 如果不是FA包头，丢弃第一个字节，继续检查
                memmove(fa_buf, fa_buf + 1, fa_buf_len - 1);
                fa_buf_len -= 1;
            }
        }

        // 原有协议处理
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
