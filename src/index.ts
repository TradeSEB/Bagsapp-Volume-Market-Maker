import { loadConfig } from "./config.js";
import { createLogger } from "./logger.js";
import { createConnection } from "./solana/connection.js";
import { keypairFromSecret, loadBotWallets } from "./solana/wallet.js";
import { gatherTokenFromWallets } from "./services/gather.js";
import { buildLaunchPlan } from "./services/launch.js";
import { runVolumeSimulation } from "./strategies/volumeSimulator.js";

type ArgMap = Record<string, string>;

function parseArgs(argv: string[]): { command: string; args: ArgMap } {
  const [command = "help", ...rest] = argv;
  const args: ArgMap = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (!token.startsWith("--")) {
      continue;
    }
    const key = token.slice(2);
    const value = rest[i + 1] && !rest[i + 1].startsWith("--") ? rest[i + 1] : "true";
    args[key] = value;
  }
  return { command, args };
}

function numberArg(args: ArgMap, key: string, fallback: number): number {
  const value = args[key];
  if (!value) {
    return fallback;
  }
  const n = Number(value);
  if (Number.isNaN(n)) {
    throw new Error(`Invalid numeric value for --${key}`);
  }
  return n;
}

function printHelp(): void {
  // eslint-disable-next-line no-console
  console.log(`Commands:
  help
  launch --name <NAME> --symbol <SYMBOL> --decimals <N> --supply <N>
  simulate-volume --minutes <N> --buy-min <N> --buy-max <N> --sell-min <N> --sell-max <N> --events-per-minute <N>
  gather --mint <MINT_ADDRESS>`);
}

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.logLevel);
  const { command, args } = parseArgs(process.argv.slice(2));

  if (command === "help") {
    printHelp();
    return;
  }

  if (command === "simulate-volume") {
    await runVolumeSimulation(
      {
        minutes: numberArg(args, "minutes", 15),
        buyMin: numberArg(args, "buy-min", 10),
        buyMax: numberArg(args, "buy-max", 20),
        sellMin: numberArg(args, "sell-min", 10),
        sellMax: numberArg(args, "sell-max", 20),
        eventsPerMinute: numberArg(args, "events-per-minute", 8)
      },
      logger
    );
    return;
  }

  if (command === "launch") {
    await buildLaunchPlan(
      {
        name: args.name ?? "My Coin",
        symbol: args.symbol ?? "MYC",
        decimals: numberArg(args, "decimals", 6),
        supply: BigInt(numberArg(args, "supply", 1_000_000_000))
      },
      logger
    );
    return;
  }

  if (command === "gather") {
    if (!config.treasurySecretKey) {
      throw new Error("TREASURY_SECRET_KEY is required for gather command.");
    }
    if (config.botSecretKeys.length === 0) {
      throw new Error("BOT_SECRET_KEYS is empty.");
    }

    const mintAddress = args.mint ?? config.tokenMint;
    if (!mintAddress) {
      throw new Error("Provide --mint or TOKEN_MINT.");
    }

    const treasury = keypairFromSecret(config.treasurySecretKey);
    const botWallets = loadBotWallets(config.botSecretKeys);
    const connection = createConnection(config);
    await gatherTokenFromWallets({
      connection,
      mintAddress,
      treasuryAddress: treasury.publicKey.toBase58(),
      botWallets,
      logger
    });
    return;
  }

  if (command === "live-trading-check") {
    if (!config.enableLiveTrading) {
      throw new Error("ENABLE_LIVE_TRADING=false. Live mode is intentionally disabled.");
    }
    const wallets = loadBotWallets(config.botSecretKeys);
    if (wallets.length > 1 && !config.allowMultiWalletLive) {
      throw new Error(
        "Multiple live wallets are blocked by default. Set ALLOW_MULTI_WALLET_LIVE=true only after compliance review."
      );
    }
    logger.info(
      {
        walletCount: wallets.length,
        firstWallet: wallets[0] ? wallets[0].publicKey.toBase58() : undefined
      },
      "Live trading configuration gate passed."
    );
    return;
  }

  printHelp();
}

main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
