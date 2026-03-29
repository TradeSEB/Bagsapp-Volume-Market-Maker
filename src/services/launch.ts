import type pino from "pino";

export interface LaunchParams {
  name: string;
  symbol: string;
  decimals: number;
  supply: bigint;
}

export async function buildLaunchPlan(params: LaunchParams, logger: pino.Logger): Promise<void> {
  const { name, symbol, decimals, supply } = params;
  logger.info(
    {
      name,
      symbol,
      decimals,
      supply: supply.toString()
    },
    "Launch plan created. Integrate BagsFM launch endpoint/instructions here."
  );
}
