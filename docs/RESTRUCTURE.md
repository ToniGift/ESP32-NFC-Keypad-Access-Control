# Migration and next steps

## File map

| Original | Current |
|---|---|
| `Project/WORKING_MQTTsketch_feb17a/WORKING_MQTTsketch_feb17a.ino` | `firmware/esp32/nfc_only/nfc_only.ino` |
| `Project/WORKING_MQTTsketch_feb17a/sketch_feb26a/sketch_feb26a.ino` | `firmware/esp32/nfc_keypad/nfc_keypad.ino` |
| `Project/WORKING_MQTTsketch_feb17a/keypadsketch_feb26c/keypadsketch_feb26c.ino` | `firmware/esp32/keypad_only/keypad_only.ino` |
| `Project/WORKING_MQTTsketch_feb17a/sketch_feb26c/sketch_feb26c.ino` | `experiments/esp32/tagged_combined/tagged_combined.ino` |
| `Project/Pi Pico/Raspberry_Pi_Pico(W)_wrkg.py` | `firmware/pico_w/main.py` |
| `Project/Pi Pico/connect_to_Wifi.py` | `firmware/pico_w/wifi_check.py` |
| `img1.jpeg` | `docs/images/original-architecture.jpeg` |
| `img2.jpeg` | `docs/images/hardware-prototype.jpeg` |

Arduino sketch files now match their containing folder names. Credentials and
broker settings have been separated into ignored `config.h` or `config.py`
files, with committed examples. Each example has a configurable MQTT client ID.
No runtime reliability fixes are claimed for the original firmware in this phase.

The reference Node-RED flow, its decision function, tests, documentation and
config templates are new. No original Node-RED export or display driver files
were available to migrate.

## Recommended implementation order

1. **Recover the working hardware baseline.** Copy the current Pico W driver
   files, identify their sources/licenses and record board/module versions.
2. **Fix MQTT servicing and bounded reads.** The original ESP32 loops do not call
   `client.loop()`. NFC reads can block keypad polling and MQTT servicing. Add
   regular client servicing, finite reads, Wi-Fi recovery and bounded retry
   behavior, then test idle operation and broker restart on hardware.
3. **Unify input formatting.** Zero-pad UID bytes, define the valid keypad map,
   debounce/edge-detect key presses, and support explicit entry confirmation and
   clearing rather than relying on accumulated string length.
4. **Version the message contract.** Add device/request IDs, timestamps or expiry,
   per-station replies and replay handling. Update firmware and flow together.
5. **Improve display behavior.** Confirm panel dimensions; add text wrapping and
   reconnection/error states instead of silently showing an old decision.
6. **Harden the lab design.** Add broker authentication, topic ACLs, TLS and
   appropriate credential handling before considering any real access-control use.

PubSubClient documents regular
[`loop()` servicing](https://pubsubclient.knolleary.net/api#loop), and Adafruit
documents the PN532's
[blocking-read behavior](https://learn.adafruit.com/adafruit-pn532-rfid-nfc/faq).
These are concrete implementation gaps, not completed features.
