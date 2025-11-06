import json, time, random
import paho.mqtt.client as mqtt

MQTT_HOST = "127.0.0.1"
MQTT_PORT = 1883

client = mqtt.Client()
client.connect(MQTT_HOST, MQTT_PORT, 60)
client.loop_start()

DEVS = ["temp-01", "temp-02", "hum-01"]

while True:
    dev = random.choice(DEVS)
    if "temp" in dev:
        val = round(random.uniform(20.0, 35.0), 2)
    else:
        val = round(random.uniform(30.0, 80.0), 2)
    ts = int(time.time())
    msg = {"devId": dev, "value": val, "ts": ts}
    client.publish(f"sensors/{dev}", json.dumps(msg))
    time.sleep(0.3)


