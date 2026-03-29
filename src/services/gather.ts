import { Connection, PublicKey } from "@solana/web3.js";
import { transferAllTokensToTreasury } from "../solana/token.js";
import type pino from "pino";

export async function gatherTokenFromWallets(params: {
  connection: Connection;
  mintAddress: string;
  treasuryAddress: string;
  botWallets: import("@solana/web3.js").Keypair[];
  logger: pino.Logger;
}): Promise<void> {
  const { connection, mintAddress, treasuryAddress, botWallets, logger } = params;
  const mint = new PublicKey(mintAddress);
  const treasury = new PublicKey(treasuryAddress);

  let totalMoved = 0n;
  for (const wallet of botWallets) {
    const result = await transferAllTokensToTreasury({
      connection,
      sourceWallet: wallet,
      treasury,
      mint
    });
    totalMoved += result.movedAmount;
    logger.info(
      {
        wallet: wallet.publicKey.toBase58(),
        movedAmountRaw: result.movedAmount.toString(),
        txSig: result.txSig
      },
      "Processed gather transfer"
    );
  }

  logger.info({ totalMovedRaw: totalMoved.toString() }, "Gather complete");
}
