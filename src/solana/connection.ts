import { Connection } from "@solana/web3.js";
import type { RuntimeConfig } from "../types.js";

export function createConnection(config: RuntimeConfig): Connection {
  return new Connection(config.rpcUrl, {
    commitment: config.commitment
  });
}
