# Hardware, wiring and dependencies

These are **GPIO numbers from the existing code**, not physical header pin
numbers and not a verified wiring diagram. Confirm the board's labels, voltage
levels and module interface settings before connecting hardware. Use a shared
ground; do not assume a module's signal pins are safe at 5 V.

## ESP32

| Signal | GPIO |
|---|---:|
| PN532 SDA | 18 |
| PN532 SCL | 19 |
| PN532 IRQ | 23 |
| PN532 reset | 5 |
| TTP229 SCL (clock, not I²C) | 27 |
| TTP229 SDO (data) | 26 |

Select I²C mode on the PN532 module. The TTP229 is a capacitive keypad with its
own two-wire scanning interface, not the generic row/column matrix keypad
described in the old README. Its mode/jumper settings and 16-key behavior need
confirmation on the physical module; the software comments do not establish that
the module is configured correctly.

Arduino dependencies:

- ESP32 board support in Arduino IDE.
- [PubSubClient](https://pubsubclient.knolleary.net/).
- [Adafruit PN532](https://github.com/adafruit/Adafruit-PN532) and its required
  dependencies, installed through Arduino Library Manager.
- `WiFi.h` and `Wire.h` from the ESP32 Arduino core.

No board-core or library version was recorded in the original repository.
Record the versions used when the hardware build is next validated.

## Pico W display

| Signal | GPIO |
|---|---:|
| SPI0 SCK | 18 |
| SPI0 MOSI | 19 |
| TFT CS | 17 |
| TFT DC | 15 |
| TFT reset | 16 |

The sketch uses SPI at 40 MHz and does not configure MISO. The original
constructor says 320 x 320 while the drawing routine uses 240 x 320. Verify the
controller, geometry and rotation against the actual display before fixing these
values. A photograph alone is insufficient to identify the exact driver version.

The sketch needs `simple.py` (MQTT) and a compatible `ili9341.py`.
See [the required driver interface](../firmware/pico_w/lib/README.md).

Original planning photo:

![Original hand-drawn system plan showing ESP32 input, Node-RED and a Pico W display](images/original-architecture.jpeg)
