"""Build the importable Node-RED reference flow from access-decision.js."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def build():
    decision = (ROOT / "node-red" / "access-decision.js").read_text(encoding="utf-8")
    flow = [
        {"id": "access-demo", "type": "tab", "label": "NFC access-control reference demo",
         "disabled": False, "info": "New reference flow, not an export of the original hardware lab. Empty allow-lists deny all requests."},
        {"id": "local-broker", "type": "mqtt-broker", "name": "Configure your Mosquitto broker",
         "broker": "127.0.0.1", "port": "1883", "clientid": "nodered-access-demo",
         "autoConnect": True, "usetls": False, "protocolVersion": "4", "keepalive": "60",
         "cleansession": True, "autoUnsubscribe": True},
        {"id": "nfc-in", "type": "mqtt in", "z": "access-demo", "name": "NFC input",
         "topic": "esp32/data", "qos": "0", "datatype": "utf8", "broker": "local-broker",
         "x": 140, "y": 100, "wires": [["decide"]]},
        {"id": "keypad-in", "type": "mqtt in", "z": "access-demo", "name": "Keypad input",
         "topic": "esp32/keypad", "qos": "0", "datatype": "utf8", "broker": "local-broker",
         "x": 140, "y": 160, "wires": [["decide"]]},
        {"id": "decide", "type": "function", "z": "access-demo", "name": "Allow-list decision (demo)",
         "func": decision, "outputs": 1, "timeout": 0, "noerr": 0,
         "initialize": "", "finalize": "", "libs": [], "x": 410, "y": 130,
         "wires": [["display-out", "decision-debug"]]},
        {"id": "display-out", "type": "mqtt out", "z": "access-demo", "name": "Pico W display",
         "topic": "pico/display", "qos": "0", "retain": "false", "broker": "local-broker",
         "x": 700, "y": 100, "wires": []},
        {"id": "decision-debug", "type": "debug", "z": "access-demo", "name": "Decision only",
         "active": True, "tosidebar": True, "console": False, "tostatus": False,
         "complete": "payload", "targetType": "msg", "x": 700, "y": 160, "wires": []},
        {"id": "configure-trigger", "type": "inject", "z": "access-demo", "name": "Apply demo allow-lists",
         "props": [{"p": "payload"}], "repeat": "", "crontab": "", "once": False,
         "onceDelay": .1, "payload": "", "payloadType": "date", "x": 170, "y": 260,
         "wires": [["configure-lists"]]},
        {"id": "configure-lists", "type": "function", "z": "access-demo", "name": "Edit your demo allow-lists here",
         "func": '// Use only test cards and test PINs. Empty arrays deny all.\nflow.set("allowedNfc", []);\nflow.set("allowedPins", []);\nreturn null;',
         "outputs": 1, "timeout": 0, "noerr": 0, "initialize": "", "finalize": "", "libs": [],
         "x": 480, "y": 260, "wires": [[]]},
    ]
    output = ROOT / "node-red" / "flows.json"
    output.write_text(json.dumps(flow, indent=2) + "\n", encoding="utf-8")
    return output


if __name__ == "__main__":
    print(build().relative_to(ROOT))
