import bs58 from "bs58";
import { Keypair } from "@solana/web3.js";

export function parseSecretKey(secret: string): Uint8Array {
  const trimmed = secret.trim();
  if (!trimmed) {
    throw new Error("Secret key is empty.");
  }

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const parsed = JSON.parse(trimmed) as number[];
    return Uint8Array.from(parsed);
  }

  return bs58.decode(trimmed);
}

export function keypairFromSecret(secret: string): Keypair {
  const secretBytes = parseSecretKey(secret);
  return Keypair.fromSecretKey(secretBytes);
}

export function loadBotWallets(botSecretKeys: string[]): Keypair[] {
  return botSecretKeys.map((secret, index) => {
    try {
      return keypairFromSecret(secret);
    } catch (error) {
      throw new Error(`Failed to parse BOT_SECRET_KEYS[${index}] - ${(error as Error).message}`);
    }
  });
}
