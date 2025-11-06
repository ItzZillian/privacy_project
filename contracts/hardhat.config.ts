import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: "0.8.26",
  networks: {
    chainA: { url: process.env.RPC_A || "http://127.0.0.1:8545" },
    chainB: { url: process.env.RPC_B || "http://127.0.0.1:8546" }
  },
  paths: { sources: "src" }
};
export default config;