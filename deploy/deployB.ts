import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";
import dotenv from "dotenv";
dotenv.config();

async function main() {
  const rpc = process.env.RPC_B!;
  const pk  = process.env.PRIVKEY!;
  const provider = new ethers.JsonRpcProvider(rpc);
  const wallet = new ethers.Wallet(pk, provider);
  const abi = JSON.parse(fs.readFileSync(path.join(__dirname, "../artifacts/Registry.abi"), "utf8"));
  const bytecode = fs.readFileSync(path.join(__dirname, "../artifacts/Registry.bin"), "utf8");
  const factory = new ethers.ContractFactory(abi, bytecode, wallet);
  const contract = await factory.deploy(await wallet.getAddress());
  const deployed = await contract.waitForDeployment();
  console.log("Registry:", await deployed.getAddress());
}
main();


