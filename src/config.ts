import dotenv from "dotenv";
import { z } from "zod";
import type { RuntimeConfig } from "./types.js";

dotenv.config();

const envSchema = z.object({
  RPC_URL: z.string().url(),
  SOLANA_COMMITMENT: z.enum(["processed", "confirmed", "finalized"]).default("confirmed"),
  LOG_LEVEL: z.string().default("info"),
  TREASURY_SECRET_KEY: z.string().optional(),
  BOT_SECRET_KEYS: z.string().optional(),
  ENABLE_LIVE_TRADING: z.string().default("false"),
  ALLOW_MULTI_WALLET_LIVE: z.string().default("false"),
  DEFAULT_PRIORITY_FEE_LAMPORTS: z.string().default("0"),
  TOKEN_MINT: z.string().optional()
});

const toBool = (value: string): boolean => value.toLowerCase() === "true";

export function loadConfig(): RuntimeConfig {
  const parsed = envSchema.parse(process.env);
  const botSecretKeys = parsed.BOT_SECRET_KEYS
    ? parsed.BOT_SECRET_KEYS.split(",").map((key) => key.trim()).filter(Boolean)
    : [];

  return {
    rpcUrl: parsed.RPC_URL,
    commitment: parsed.SOLANA_COMMITMENT,
    logLevel: parsed.LOG_LEVEL,
    treasurySecretKey: parsed.TREASURY_SECRET_KEY,
    botSecretKeys,
    enableLiveTrading: toBool(parsed.ENABLE_LIVE_TRADING),
    allowMultiWalletLive: toBool(parsed.ALLOW_MULTI_WALLET_LIVE),
    defaultPriorityFeeLamports: Number(parsed.DEFAULT_PRIORITY_FEE_LAMPORTS) || 0,
    tokenMint: parsed.TOKEN_MINT
  };
}
