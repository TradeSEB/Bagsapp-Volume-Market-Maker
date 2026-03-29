import type pino from "pino";
import type { VolumeSimulationParams } from "../types.js";

interface SimulationState {
  buyTotal: number;
  sellTotal: number;
  netFlow: number;
}

function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export async function runVolumeSimulation(
  params: VolumeSimulationParams,
  logger: pino.Logger
): Promise<void> {
  const state: SimulationState = {
    buyTotal: 0,
    sellTotal: 0,
    netFlow: 0
  };

  const totalEvents = Math.max(1, Math.floor(params.minutes * params.eventsPerMinute));
  for (let i = 0; i < totalEvents; i += 1) {
    const buyAmount = randomInRange(params.buyMin, params.buyMax);
    const sellAmount = randomInRange(params.sellMin, params.sellMax);
    state.buyTotal += buyAmount;
    state.sellTotal += sellAmount;
    state.netFlow = state.buyTotal - state.sellTotal;
  }

  logger.info(
    {
      minutes: params.minutes,
      totalEvents,
      buyTotal: Number(state.buyTotal.toFixed(4)),
      sellTotal: Number(state.sellTotal.toFixed(4)),
      netFlow: Number(state.netFlow.toFixed(4))
    },
    "Volume profile simulation complete (no on-chain orders submitted)"
  );
}
