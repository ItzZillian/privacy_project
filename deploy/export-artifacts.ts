import fs from "fs-extra";
import path from "node:path";

const out = path.join(process.cwd(), "artifacts");
// Hardhat placed JSONs under contracts/artifacts/src/<Name>.sol/<Name>.json
const hhOut = path.join(process.cwd(), "contracts", "artifacts");

fs.ensureDirSync(out);

function exportOne(relPath: string) {
  const base = path.basename(relPath, ".sol"); // "Emitter" | "Registry"
  const p = path.join(hhOut, relPath, `${base}.json`);
  const j = JSON.parse(fs.readFileSync(p, "utf8"));

  fs.writeFileSync(path.join(out, `${base}.abi`), JSON.stringify(j.abi, null, 2));

  const bc = j.bytecode?.object || j.bytecode || j.evm?.bytecode?.object;
  if (!bc) throw new Error(`No bytecode for ${base} at ${p}`);
  fs.writeFileSync(path.join(out, `${base}.bin`), bc);

  console.log("Exported", base);
}

exportOne(path.join("src", "Emitter.sol"));
exportOne(path.join("src", "Registry.sol"));
