// Reference demonstration flow, newly supplied during the repository cleanup.
// Store allow-lists in flow context; missing/empty lists deny all requests.
const raw = Buffer.isBuffer(msg.payload) ? msg.payload.toString("utf8") : msg.payload;
let kind = "";
let value = "";
if (typeof raw === "string" && raw.length <= 64) {
    value = raw.trim();
    if (msg.topic === "esp32/data") {
        kind = "nfc";
        if (value.startsWith("NFC:")) value = value.slice(4);
        else if (value.startsWith("Keypad:")) {
            kind = "pin";
            value = value.slice(7);
        }
    } else if (msg.topic === "esp32/keypad") {
        kind = "pin";
        if (value.startsWith("Keypad:")) value = value.slice(7);
    }
}
const valid = kind === "nfc" ? /^[a-fA-F0-9]{4,14}$/.test(value) :
              kind === "pin" ? /^[0-9]{5}$/.test(value) : false;
const stored = flow.get(kind === "nfc" ? "allowedNfc" : "allowedPins");
const allowed = Array.isArray(stored) ? stored : [];
const granted = valid && allowed.some(item => typeof item === "string" &&
    (kind === "nfc" ? item.toLowerCase() === value.toLowerCase() : item === value));
node.status({fill: granted ? "green" : "red", shape: "dot", text: granted ? "granted" : "denied"});
// Emit only the decision. Do not copy PINs or UIDs into downstream debug nodes.
return {topic: "pico/display", payload: granted ? "Access Granted" : "Access Denied"};
