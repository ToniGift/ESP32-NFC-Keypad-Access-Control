const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../node-red/access-decision.js"), "utf8");
const decide = new Function("msg", "flow", "node", source);
const run = (topic, payload, context = {}) => decide({topic, payload},
    {get: key => context[key]}, {status: () => {}});
const allowed = {allowedNfc: ["a1b2c3d4"], allowedPins: ["12345"]};

for (const [name, topic, payload, granted] of [
    ["known NFC", "esp32/data", "a1b2c3d4", true],
    ["case-insensitive NFC", "esp32/data", "A1B2C3D4", true],
    ["tagged NFC", "esp32/data", "NFC:a1b2c3d4", true],
    ["known PIN", "esp32/keypad", "12345", true],
    ["tagged PIN", "esp32/keypad", "Keypad:12345", true],
    ["legacy combined PIN", "esp32/data", "Keypad:12345", true],
    ["unknown NFC", "esp32/data", "deadbeef", false],
    ["wrong PIN", "esp32/keypad", "54321", false],
    ["invalid topic", "other/input", "12345", false],
    ["invalid UID", "esp32/data", "not-hex", false],
    ["non-string payload", "esp32/keypad", {pin: "12345"}, false],
    ["overlong payload", "esp32/keypad", "1".repeat(65), false],
    ["incorrect PIN length", "esp32/keypad", "123456", false],
    ["MQTT buffer", "esp32/keypad", Buffer.from("12345"), true],
]) {
    test(name, () => {
        const result = run(topic, payload, allowed);
        assert.deepEqual(result, {topic: "pico/display", payload: granted ? "Access Granted" : "Access Denied"});
    });
}
test("missing and malformed allow-lists deny by default", () => {
    for (const context of [{}, {allowedPins: []}, {allowedPins: "12345"}, {allowedPins: [12345]}]) {
        assert.equal(run("esp32/keypad", "12345", context).payload, "Access Denied");
    }
});
test("importable flow embeds the tested function and valid wiring", () => {
    const flow = JSON.parse(fs.readFileSync(path.join(__dirname, "../node-red/flows.json"), "utf8"));
    assert.equal(flow.find(n => n.id === "decide").func, source);
    const ids = new Set(flow.map(n => n.id));
    for (const node of flow) {
        for (const outputs of node.wires || []) for (const id of outputs) assert.ok(ids.has(id));
    }
    assert.equal(flow.find(n => n.id === "display-out").retain, "false");
});
