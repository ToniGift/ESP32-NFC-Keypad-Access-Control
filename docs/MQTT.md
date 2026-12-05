# MQTT message contract

These messages describe the existing sketches and the new reference Node-RED
flow. They are simple UTF-8 strings, not JSON and not an authenticated protocol.

| Sketch | Topic | Payload format |
|---|---|---|
| `nfc_only` | `esp32/data` | Concatenated lowercase hexadecimal UID |
| `nfc_keypad` NFC | `esp32/data` | Concatenated lowercase hexadecimal UID |
| `nfc_keypad` keypad | `esp32/keypad` | Collected keypad characters, without prefix |
| `keypad_only` | `esp32/keypad` | `Keypad:` followed by collected characters |
| `tagged_combined` NFC | `esp32/data` | `NFC:` followed by UID |
| `tagged_combined` keypad | `esp32/data` | `Keypad:` followed by collected characters |
| Node-RED reference flow | `pico/display` | `Access Granted` or `Access Denied` |

The sketches use the library's default publish behavior. They do not set retain
or delivery acknowledgements explicitly. The reference flow subscribes at QoS 0
and publishes decisions with retain disabled so an old decision is not
intentionally stored as the latest retained message. Clear any preexisting
retained message on `pico/display` before hardware tests if your broker has one.

## Important compatibility details

- **UID formatting:** the original sketches concatenate each byte without
  zero-padding. A byte `0A` becomes `a`. This can make different byte sequences
  ambiguous. Match the actual MQTT string for the legacy demo; a future version
  should publish fixed-width UID bytes with a versioned message contract.
- **Keypad:** the original input collection checks string length, not a validated
  five-key PIN. TTP229 key numbers above nine can add multiple characters. The
  reference flow accepts exactly five decimal digits and rejects other input.
- **Prefix compatibility:** the flow accepts `NFC:` on `esp32/data` and
  `Keypad:` on either input topic, plus the unprefixed strings above.
- **Decision policy:** empty or missing allow-lists deny requests. UIDs are
  compared case-insensitively; PINs are exact strings. Unknown topics and malformed
  payloads deny. The only output is the decision, without the entered credential.
- **Correlation:** no device ID or request ID is included. Multiple input nodes
  sharing one display can overwrite each other's most recent result. Request IDs,
  per-station topics and expiry are future work.
