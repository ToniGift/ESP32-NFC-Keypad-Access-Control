# Validation

## Host-side checks performed during cleanup

On 5 December 2026, **16 decision-logic and flow-structure tests passed**.
Python source syntax, documentation links, original photo integrity, ignored
configuration paths, current-source removal of old Wi-Fi values, and repeatable
flow generation were also checked.

`node --test tests/access-decision.test.cjs` exercises the reference decision
function and its exported wiring. This does not substitute for deploying a
Node-RED instance or testing the boards.

## Software-only broker test

With Mosquitto and the configured reference flow running, subscribe in one
terminal. Replace `BROKER_IP` with your broker address:

```sh
mosquitto_sub -h BROKER_IP -t pico/display -v
```

Publish test input in another:

```sh
mosquitto_pub -h BROKER_IP -t esp32/data -m a1b2c3d4
mosquitto_pub -h BROKER_IP -t esp32/keypad -m 12345
mosquitto_pub -h BROKER_IP -t esp32/keypad -m 54321
```

After applying the example allow-lists in `node-red/README.md`, the first two
produce `Access Granted`; the third produces `Access Denied`. With empty lists,
all three must deny. These are instructions for a future deployed test, not
claims that the broker test was run during cleanup.

## Hardware checklist — not yet rerun

- [ ] Record board, module, Arduino-core and library versions.
- [ ] Verify signal voltages, pin assignments and PN532/TTP229 mode settings.
- [ ] Compile each intended ESP32 sketch with its local config.
- [ ] Confirm Wi-Fi and broker connectivity with distinct MQTT client IDs.
- [ ] Verify NFC UID strings and keypad messages from Serial Monitor and MQTT.
- [ ] Recover/identify the Pico W MQTT and TFT drivers and verify screen geometry.
- [ ] Publish a manual decision and confirm it appears on the Pico W display.
- [ ] Verify known and unknown test inputs through the whole chain.
- [ ] Disconnect Wi-Fi and restart the broker; record recovery behavior.
- [ ] Leave the system running to identify MQTT keepalive and blocking-read issues.
- [ ] Check that no stale retained result is displayed after restarting the subscriber.

Store actual observations and failures with the test date. Do not mark the
hardware checklist complete based on host-side function tests.
