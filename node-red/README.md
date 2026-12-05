# Reference Node-RED flow

This flow was written during the repository cleanup. The original repository
described Node-RED validation but did not contain its exported flow.

## Import and configure

1. In Node-RED, use **Menu → Import**, select `flows.json`, and import it.
2. Open an MQTT node and edit **Configure your Mosquitto broker**. `127.0.0.1`
   assumes Mosquitto runs on the same host as Node-RED. Update it if necessary.
3. Open **Edit your demo allow-lists here**. Replace the empty arrays with
   identifiers from test cards and test PINs, for example:

   ```javascript
   flow.set("allowedNfc", ["a1b2c3d4"]);
   flow.set("allowedPins", ["12345"]);
   return null;
   ```

   These are demonstration values, not real access credentials. For legacy NFC
   sketches, use the actual unpadded MQTT UID string.
4. Deploy, then click **Apply demo allow-lists**. This inject node does not run
   automatically; it explicitly applies your configured lists to flow context.
5. Inspect the **Decision only** debug output and subscribe to `pico/display`.

On a fresh import with no configured context, every request is denied. Flow
context persistence depends on your Node-RED settings; after a restart, apply
the lists again if your context is stored only in memory.

The allow-list comparison is a simple lab demonstration. It is not two-factor
authentication: a matching card **or** matching PIN grants a decision, and no
two-step session is tracked. No lock or relay is driven.

## Keep code and export aligned

Edit `access-decision.js`, then run:

```sh
python scripts/build_flow.py
node --test tests/access-decision.test.cjs
```

The builder copies the tested function into `flows.json`. If you change the
broker or allow-list configuration in the Node-RED editor, review the export
before committing it; never include private credentials.

Official [flow import/export guide](https://nodered.org/docs/user-guide/editor/workspace/import-export).
