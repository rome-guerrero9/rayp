import {
  BaseError,
  ContractFunctionRevertedError,
  createPublicClient,
  http,
  type Address,
  type PublicClient,
} from "viem";
import { arbitrumSepolia } from "viem/chains";

import OracleAggregatorAbi from "../abi/OracleAggregator.json" with { type: "json" };
import RegimeDampenerAbi from "../abi/RegimeDampener.json" with { type: "json" };
import RAYPVaultAbi from "../abi/RAYPVault.json" with { type: "json" };

export const ADDRESSES = {
  regimeDampener: "0x596281184591df85cee239c7251c836c3efb620d" as Address,
  // OracleAggregator redeployed by script/DeployOracleFix.s.sol against
  // MockPythChainlinkMirror. The original aggregator (0x4dedae…0b9f) reverts
  // VolOutOfRange(3000e18) on every read because its MockPyth returns the same
  // $3,000 payload for the vol feed. This is the CREATE address of deployer
  // 0x9F4B…f815 at nonce 19 (mirror lands at nonce 18), verified on a fork.
  // If the fix is broadcast at a different nonce, replace with the address the
  // script logs as "OracleAggregator (new)".
  oracleAggregator: "0xb3d2cae8bb8288ee0f71176b8517c3c1d75a514f" as Address,
  raypVault: "0x8739d8101e8f9cebe5d62a075b132ebd12a0b4d5" as Address,
} as const;

export const ABIS = {
  oracleAggregator: OracleAggregatorAbi,
  regimeDampener: RegimeDampenerAbi,
  raypVault: RAYPVaultAbi,
} as const;

export function makeClient(rpcUrl: string): PublicClient {
  if (!rpcUrl) {
    throw new Error("ARBITRUM_SEPOLIA_RPC is not set");
  }
  return createPublicClient({
    chain: arbitrumSepolia,
    transport: http(rpcUrl, { retryCount: 3, timeout: 15_000 }),
  });
}

/**
 * OracleSnapshot struct returned from OracleAggregator.getSnapshot().
 * All numeric fields are 1e18-scaled except `timestamp` which is a unix second.
 * `fundingRate` can be negative (signed int256 on-chain).
 */
export interface OracleSnapshot {
  price: bigint;
  smoothedVol: bigint;
  fundingRate: bigint;
  stableDominance: bigint;
  timestamp: number;
  volPenaltyFlag: boolean;
}

/**
 * Reads the oracle snapshot. `getSnapshot()` is non-view (it writes the TWAP
 * ring buffer), so from an off-chain reader we must use `simulateContract`
 * rather than `readContract` — this executes the call against the latest
 * state without broadcasting a transaction.
 *
 * Returns `null` if the aggregator reverts (stale feed, vol out of range,
 * cross-source divergence). The bot still posts a regime-only tweet in that
 * case rather than failing the run.
 */
export async function readSnapshot(
  client: PublicClient,
): Promise<OracleSnapshot | null> {
  try {
    const { result } = await client.simulateContract({
      address: ADDRESSES.oracleAggregator,
      abi: ABIS.oracleAggregator,
      functionName: "getSnapshot",
    });

    const snap = result as {
      price: bigint;
      smoothedVol: bigint;
      fundingRate: bigint;
      stableDominance: bigint;
      timestamp: number | bigint;
      volPenaltyFlag: boolean;
    };

    return {
      price: snap.price,
      smoothedVol: snap.smoothedVol,
      fundingRate: snap.fundingRate,
      stableDominance: snap.stableDominance,
      timestamp: Number(snap.timestamp),
      volPenaltyFlag: snap.volPenaltyFlag,
    };
  } catch (err) {
    console.warn(`[readSnapshot] getSnapshot() reverted: ${describeRevert(err)}`);
    return null;
  }
}

/**
 * Turns a viem error into a one-line reason that names the custom error and
 * its arguments (e.g. "VolOutOfRange(3000000000000000000000)"), so a failing
 * oracle is diagnosable straight from the Actions log.
 */
function describeRevert(err: unknown): string {
  if (err instanceof BaseError) {
    const reverted = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (reverted instanceof ContractFunctionRevertedError) {
      const name = reverted.data?.errorName ?? reverted.signature ?? "unknown";
      const args = (reverted.data?.args ?? []).map((a) => String(a)).join(", ");
      return `${name}(${args})`;
    }
    return err.shortMessage;
  }
  return (err instanceof Error ? err.message.split("\n")[0] : undefined) ?? String(err);
}

export async function readConfirmedRegime(client: PublicClient): Promise<number> {
  const raw = await client.readContract({
    address: ADDRESSES.regimeDampener,
    abi: ABIS.regimeDampener,
    functionName: "confirmedRegime",
  });
  return Number(raw);
}

export async function readActiveRegime(client: PublicClient): Promise<number> {
  const raw = await client.readContract({
    address: ADDRESSES.raypVault,
    abi: ABIS.raypVault,
    functionName: "activeRegime",
  });
  return Number(raw);
}

export async function readVaultRebalanceCount(client: PublicClient): Promise<bigint> {
  const raw = await client.readContract({
    address: ADDRESSES.raypVault,
    abi: ABIS.raypVault,
    functionName: "rebalanceCount",
  });
  return raw as bigint;
}

export async function readLastRebalanceAt(client: PublicClient): Promise<number> {
  const raw = await client.readContract({
    address: ADDRESSES.raypVault,
    abi: ABIS.raypVault,
    functionName: "lastRebalanceAt",
  });
  return Number(raw);
}

export const REGIME_LABELS = ["NEUTRAL", "BULL", "BEAR", "CRISIS"] as const;
export type RegimeLabel = (typeof REGIME_LABELS)[number];

export function regimeLabel(regime: number): RegimeLabel | "UNKNOWN" {
  return REGIME_LABELS[regime] ?? "UNKNOWN";
}
