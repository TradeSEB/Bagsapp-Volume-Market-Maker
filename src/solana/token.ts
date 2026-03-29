import {
  ACCOUNT_SIZE,
  createAssociatedTokenAccountInstruction,
  createTransferCheckedInstruction,
  getAssociatedTokenAddressSync
} from "@solana/spl-token";
import {
  Commitment,
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  sendAndConfirmTransaction
} from "@solana/web3.js";

export async function getTokenBalance(
  connection: Connection,
  owner: PublicKey,
  mint: PublicKey,
  commitment?: Commitment
): Promise<{ ata: PublicKey; amount: bigint; decimals: number }> {
  const ata = getAssociatedTokenAddressSync(mint, owner);
  const accountInfo = await connection.getAccountInfo(ata, commitment);
  if (!accountInfo || accountInfo.data.length < ACCOUNT_SIZE) {
    return { ata, amount: 0n, decimals: 0 };
  }

  const balance = await connection.getTokenAccountBalance(ata, commitment);
  return {
    ata,
    amount: BigInt(balance.value.amount),
    decimals: balance.value.decimals
  };
}

export async function transferAllTokensToTreasury(params: {
  connection: Connection;
  sourceWallet: Keypair;
  treasury: PublicKey;
  mint: PublicKey;
  commitment?: Commitment;
}): Promise<{ movedAmount: bigint; txSig?: string }> {
  const { connection, sourceWallet, treasury, mint, commitment } = params;
  const sourceAta = getAssociatedTokenAddressSync(mint, sourceWallet.publicKey);
  const destinationAta = getAssociatedTokenAddressSync(mint, treasury);

  const sourceInfo = await connection.getAccountInfo(sourceAta, commitment);
  if (!sourceInfo) {
    return { movedAmount: 0n };
  }

  const balance = await connection.getTokenAccountBalance(sourceAta, commitment);
  const amount = BigInt(balance.value.amount);
  const decimals = balance.value.decimals;
  if (amount === 0n) {
    return { movedAmount: 0n };
  }

  const destinationInfo = await connection.getAccountInfo(destinationAta, commitment);
  const tx = new Transaction();

  if (!destinationInfo) {
    tx.add(
      createAssociatedTokenAccountInstruction(
        sourceWallet.publicKey,
        destinationAta,
        treasury,
        mint
      )
    );
  }

  tx.add(
    createTransferCheckedInstruction(
      sourceAta,
      mint,
      destinationAta,
      sourceWallet.publicKey,
      amount,
      decimals
    )
  );

  const txSig = await sendAndConfirmTransaction(connection, tx, [sourceWallet], {
    commitment
  });
  return { movedAmount: amount, txSig };
}
