# Setup guide

## 1. Host services

Run [Mosquitto](https://mosquitto.org/download/) and
[Node-RED](https://nodered.org/docs/getting-started/) on a separate computer or
Linux Raspberry Pi. The Pico W runs the display application, not these services.

Use the broker host's LAN address in device configuration. `127.0.0.1` means
the device itself, so it is only appropriate for Node-RED when the broker runs
on the same host. Broker listeners, host firewall rules and Wi-Fi isolation must
allow the intended lab devices to communicate. Do not expose this plaintext demo
to the public internet.

Import the [reference flow](../node-red/README.md) and configure its broker node.
The included firmware currently uses unauthenticated MQTT; authenticated/TLS
broker settings require corresponding client changes before devices can connect.

## 2. ESP32

Choose one example:

- `firmware/esp32/nfc_only/nfc_only.ino`: NFC only.
- `firmware/esp32/keypad_only/keypad_only.ino`: keypad only.
- `firmware/esp32/nfc_keypad/nfc_keypad.ino`: combined, separate topics.
- `experiments/esp32/tagged_combined/tagged_combined.ino`: older tagged payloads
  on one topic; kept for comparison.

Copy that folder's `config.example.h` to `config.h`. In PowerShell, for example:

```powershell
Copy-Item firmware/esp32/nfc_only/config.example.h firmware/esp32/nfc_only/config.h
```

Set `WIFI_SSID`, `WIFI_PASSWORD`, `MQTT_HOST`, `MQTT_PORT` and `MQTT_CLIENT_ID`.
Use a unique client ID for each connected board. Do not reuse the Pico W or
Node-RED client ID. Open the `.ino` in Arduino IDE, select the correct board and
port, install the libraries in [HARDWARE.md](HARDWARE.md), and compile/upload.
Read Serial Monitor at 115200 baud. This setup procedure has not been run on
hardware during the restructure.

## 3. Pico W

Install the MicroPython firmware appropriate for your Pico W. Official guide:
[Raspberry Pi MicroPython](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html).

```powershell
Copy-Item firmware/pico_w/config.example.py firmware/pico_w/config.py
```

Edit `config.py` with Wi-Fi settings and the broker's LAN address. Use Thonny to
upload `config.py`, the compatible `simple.py` and `ili9341.py` dependencies, and
`main.py` to the Pico W. Keep a backup of the currently working board's files
before replacing them; its driver versions are not stored in this repository.

First upload/run `wifi_check.py` for connectivity, then try the display program.
If imports or constructor calls fail, resolve the exact
[driver interface](../firmware/pico_w/lib/README.md). Do not treat arbitrary
ILI9341 drivers as interchangeable.

## 4. Input and display validation

Start with MQTT command-line tests in [VALIDATION.md](VALIDATION.md). Then add
the Pico W subscriber, NFC reader and keypad one component at a time.
Compare received messages with [MQTT.md](MQTT.md), especially the legacy NFC
format and keypad prefix differences.
