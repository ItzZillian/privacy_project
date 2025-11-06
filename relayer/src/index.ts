import { ethers } from "ethers";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
dotenv.config({ path: path.join(__dirname, "..", "..", ".env") });

const RPC_A = process.env.RPC_A || "http://127.0.0.1:8545";
const RPC_B = process.env.RPC_B || "http://127.0.0.1:8546";
const EMITTER_ADDR = process.env.EMITTER_ADDR!;
const REGISTRY_ADDR = process.env.REGISTRY_ADDR!;
const RELAYER_PK = process.env.RELAYER_PK!;

const emitterAbi = [
  "event ReadingEmitted(string devId, bytes32 payloadHash, uint256 ts, uint256 nonce, bytes32 sourceId)"
];
const registryAbi = JSON.parse(fs.readFileSync(path.join(__dirname, "../..", "artifacts/Registry.abi"), "utf8"));

(async () => {
  const provA = new ethers.JsonRpcProvider(RPC_A);
  const provB = new ethers.JsonRpcProvider(RPC_B);
  const walletB = new ethers.Wallet(RELAYER_PK, provB);

  const emitter = new ethers.Contract(EMITTER_ADDR, emitterAbi, provA);
  const registry = new ethers.Contract(REGISTRY_ADDR, registryAbi, walletB);

  // Serialize submissions to Chain B to avoid nonce collisions / replacement underpriced
  let tail: Promise<void> = Promise.resolve();

  emitter.on("ReadingEmitted", (devId, payloadHash, ts, nonce, _sourceId, evt) => {
    tail = tail.then(async () => {
      try {
        const receipt = await provA.getTransactionReceipt((evt as any).log.transactionHash);
        if (!receipt || (receipt as any).status !== 1) return;
        const sourceTxHash = (receipt as any).hash as `0x${string}`;
        const txB = await registry.record(devId, payloadHash, ts, nonce, sourceTxHash);
        await txB.wait();
        console.log(`[RELAY] A:${sourceTxHash.slice(0,10)}... -> B ok`);
      } catch (e: any) {
        console.error("Relay error:", e.message || e);
      }
    });
  });
})();


