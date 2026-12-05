"""Copy to config.py and upload it alongside main.py; config.py is ignored by Git."""
WIFI_SSID = "YOUR_WIFI_SSID"
WIFI_PASSWORD = "YOUR_WIFI_PASSWORD"
MQTT_BROKER = "192.168.1.100"  # Computer running Mosquitto, not the Pico W
MQTT_CLIENT_ID = b"pico-display-01"
MQTT_TOPIC = b"pico/display"
