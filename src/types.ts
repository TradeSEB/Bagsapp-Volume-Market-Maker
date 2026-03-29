export type CommitmentLevel = "processed" | "confirmed" | "finalized";

export interface RuntimeConfig {
  rpcUrl: string;
  commitment: CommitmentLevel;
  logLevel: string;
  treasurySecretKey?: string;
  botSecretKeys: string[];
  enableLiveTrading: boolean;
  allowMultiWalletLive: boolean;
  defaultPriorityFeeLamports: number;
  tokenMint?: string;
}

export interface VolumeSimulationParams {
  minutes: number;
  buyMin: number;
  buyMax: number;
  sellMin: number;
  sellMax: number;
  eventsPerMinute: number;
}
