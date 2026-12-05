# ESP32 NFC & Keypad Access-Control Prototype

![Conceptual illustration of the ESP32 NFC and TTP229 keypad, separate Node-RED and MQTT host, Pico W and TFT display](docs/images/access-control-banner.png)

*Conceptual project illustration. The original hardware photo appears below.*

An embedded IoT project that sends NFC card identifiers and keypad input from an
**ESP32** over **MQTT**. A **Node-RED** flow evaluates the input, then a
**Raspberry Pi Pico W** displays the result on a TFT screen.

This is a lab demonstration of input collection, messaging, validation, and
display. It does not operate a door lock or implement production access control.

## Architecture

```mermaid
flowchart LR
    NFC["PN532 NFC reader"] --> ESP["ESP32"]
    Keypad["TTP229 keypad"] --> ESP
    subgraph Host["Separate computer or Linux Raspberry Pi"]
        MQTT["Mosquitto MQTT broker"]
        NR["Node-RED: demo allow-list decision"]
    end
    ESP -->|"NFC / keypad input"| MQTT
    MQTT -->|"esp32/data and esp32/keypad"| NR
    NR -->|"pico/display: granted or denied"| MQTT
    MQTT --> Pico["Pico W: MicroPython subscriber"]
    Pico --> TFT["TFT display"]
```

The **Pico W drives the screen**. It is not the machine running Node-RED or
Mosquitto. Run those services on a separate computer or a full Raspberry Pi.

## What is included

| Component | Status |
|---|---|
| NFC-only, keypad-only and combined ESP32 sketches | Original examples, renamed and separated into clear folders |
| Pico W display and Wi-Fi diagnostic scripts | Original MicroPython examples with local configuration imports |
| Node-RED reference flow | Newly supplied example; default deny, with locally tested decision logic |
| Photos, topic guide and pin assignments | Included; pin assignments are taken from the source code |
| Matching MicroPython MQTT and TFT drivers | **Not included**; recover them from the working board or supply compatible versions |
| Fresh hardware validation | **Not performed** during this repository cleanup |

The original repository did not include its Node-RED export. The new
`node-red/flows.json` is a reference implementation, not a recovered copy of the
original lab flow. It denies requests until you configure test allow-lists.

## Hardware and software

- ESP32 development board.
- PN532 NFC reader configured for I²C.
- TTP229 keypad module; its two-wire interface is used by these sketches.
- Raspberry Pi Pico W, running MicroPython.
- TFT display compatible with the original `ili9341.py` interface.
- Separate host for Mosquitto and Node-RED, plus USB cables and wiring.

The display controller, dimensions, orientation and exact driver version must
be confirmed on your module. See [wiring and dependencies](docs/HARDWARE.md).

<picture>
  <img src="docs/images/hardware-prototype.jpeg" alt="The ESP32, NFC reader, keypad, Raspberry Pi Pico W and TFT display used in the lab prototype" width="360">
</picture>

## Getting started

1. **Start the broker and Node-RED on your host.** All devices must be able to
   reach the configured broker address. Keep this plaintext demo on an isolated
   lab network.
2. **Import `node-red/flows.json`.** Configure its broker node and test allow-lists.
   Instructions: [Node-RED setup](node-red/README.md).
3. **Choose one ESP32 sketch.** Start with `nfc_only` or `keypad_only` to verify
   each input independently. Use `nfc_keypad` for the separate-topic combined
   example. Do not upload all variants to one board.
4. **Create local device settings.** Copy the selected sketch's `config.example.h`
   to `config.h`, and `firmware/pico_w/config.example.py` to `config.py`. Set your
   Wi-Fi details, broker address and a unique MQTT client ID for each device.
5. **Install dependencies and upload.** Open the selected `.ino` in Arduino IDE.
   Copy the Pico W files and compatible drivers using Thonny or your preferred
   MicroPython tool. Full steps: [setup guide](docs/SETUP.md).
6. **Test messages before the complete hardware path.** Confirm the broker
   receives input and publishes a decision, then test the display and readers.
   Use the [manual validation checklist](docs/VALIDATION.md).

The ESP32 sketches remain reference firmware: blocking reads, keypad behavior,
and MQTT keepalive/recovery still need a reliability pass before a long-running
hardware demo. These limitations are documented rather than labeled as fixed.

## MQTT messages

| Topic | Publisher → subscriber | Payload |
|---|---|---|
| `esp32/data` | ESP32 → Node-RED | NFC UID text; some variants prefix it with `NFC:` |
| `esp32/keypad` | ESP32 → Node-RED | Five-character keypad input; keypad-only variant adds `Keypad:` |
| `pico/display` | Node-RED → Pico W | `Access Granted` or `Access Denied` |

The reference flow also accepts the experimental `Keypad:` payload on
`esp32/data`. See [message formats and compatibility](docs/MQTT.md).

## Run the software checks

Requires a Node.js release with the built-in test runner, plus Python 3 for
rebuilding the flow:

```sh
python scripts/build_flow.py
node --test tests/access-decision.test.cjs
```

The checks cover known/unknown identifiers, PIN validation, malformed inputs,
default-deny behavior, payload variants, and the importable flow's wiring.
They do not compile the Arduino sketches or validate physical wiring, the TFT
driver, Wi-Fi behavior or a running Node-RED installation.

## Repository structure

```text
firmware/
  esp32/
    nfc_only/          NFC publisher
    keypad_only/       TTP229 keypad publisher
    nfc_keypad/        Combined publisher with separate MQTT topics
  pico_w/             Display subscriber, Wi-Fi check and config template
experiments/esp32/    Original tagged combined-input variant
node-red/            Reference flow, decision function and import instructions
docs/                Setup, wiring, MQTT contract, validation and original photos
scripts/             Node-RED flow builder
tests/               Host-side decision-logic checks
```

The [migration and next steps](docs/RESTRUCTURE.md) explain where the original
files moved and which improvements remain. The repository name on GitHub is
unchanged.

## Configuration and security

Local `config.h` and Pico W `config.py` files are ignored by Git. The original
source had inline Wi-Fi credentials; removing them from the current files does
not remove Git history. Change any genuine credentials that were exposed.

The current protocol sends UIDs and keypad input as plaintext, has no
request/response correlation, and does not provide production authentication.
NFC UID matching alone is not a secure physical-access credential. Broker
authentication, topic permissions, TLS, anti-replay controls and rate limits
are future work before any real access-control use.
