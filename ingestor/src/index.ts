import mqtt from "mqtt";
import { ethers } from "ethers";
import crypto from "crypto";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
dotenv.config();

const RPC_A = process.env.RPC_A || "http://127.0.0.1:8545";
const EMITTER_ADDR = process.env.EMITTER_ADDR!;
const INGESTOR_PK = process.env.INGESTOR_PK!;
const MQTT_URL = "mqtt://127.0.0.1:1883";

const emitterAbi = JSON.parse(fs.readFileSync(path.join(__dirname, "../../..", "artifacts/Emitter.abi"), "utf8"));

const client = mqtt.connect(MQTT_URL);

(async () => {
  const provider = new ethers.JsonRpcProvider(RPC_A);
  const wallet = new ethers.Wallet(INGESTOR_PK, provider);
  const emitter = new ethers.Contract(EMITTER_ADDR, emitterAbi, wallet);
  const nonceMap = new Map<string, number>();

  client.on("connect", () => client.subscribe("sensors/#"));

  client.on("message", async (_topic, message) => {
    const msg = JSON.parse(message.toString());
    const devId = msg.devId;
    const ts = msg.ts || Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({ devId, value: msg.value, ts });
    const payloadHash = "0x" + crypto.createHash("sha256").update(payload).digest("hex");
    const nonce = (nonceMap.get(devId) || 0) + 1;
    nonceMap.set(devId, nonce);
    const sourceId = "0x" + crypto.randomBytes(32).toString("hex");
    try {
      const tx = await emitter.emitReading(devId, payloadHash, ts, nonce, sourceId);
      await tx.wait();
      console.log(`[INGEST] dev=${devId} n=${nonce} hash=${payloadHash.slice(0,10)}...`);
    } catch (e:any) {
      console.error("Ingest error:", e.message || e);
    }
  });
})();


