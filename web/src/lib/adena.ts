import type { ClassID, CursedAction, ForgeBossInput } from "../types/arena";

export interface AdenaAccount {
  address: string;
  coins: string;
  chainId: string;
  status: string;
}

interface AdenaResponse<T = unknown> {
  code: number;
  status: string;
  type: string;
  message: string;
  data: T;
}

interface AdenaProvider {
  AddEstablish: (name: string) => Promise<AdenaResponse>;
  GetAccount: () => Promise<AdenaResponse<AdenaAccount>>;
  DoContract: (params: {
    messages: Array<{
      type: "/vm.m_call";
      value: {
        caller: string;
        send: string;
        pkg_path: string;
        func: string;
        args: string[] | null;
      };
    }>;
    gasFee?: number;
    gasWanted?: number;
    memo?: string;
  }) => Promise<AdenaResponse<{ hash?: string }>>;
}

declare global {
  interface Window {
    adena?: AdenaProvider;
  }
}

export const ADENA_DOWNLOAD_URL = "https://www.adena.app";

export function isAdenaInstalled(): boolean {
  return typeof window !== "undefined" && Boolean(window.adena);
}

export function isMobileBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
}

export function buildGnokeyEnlistCmd(
  realmPath: string,
  classId: ClassID,
  callsign = "IronRaider",
  rpcUrl = "https://rpc.onyx.testnets.gno.land:443"
): string {
  const safeSign =
    callsign
      .replace(/["\\\r\n]/g, "")
      .trim()
      .slice(0, 24) || "IronRaider";
  return `gnokey maketx call -pkgpath ${realmPath} -func Enlist -args ${classId} -args "${safeSign}" -gas-fee 1000000ugnot -gas-wanted 20000000 -broadcast -chainid onyx-1 -remote ${rpcUrl} <YOUR_KEY>`;
}

export async function connectAdena(): Promise<AdenaAccount> {
  if (!window.adena) {
    if (isMobileBrowser()) {
      throw new Error(
        "Adena mobile app is still Coming Soon. On Android, open this site in Mises, Kiwi, or Firefox with the official Adena extension (adena.app) — or play now in Practice Arena."
      );
    }
    throw new Error(
      "Adena Wallet extension not detected. Install from adena.app (Chrome, Edge, Brave, Firefox) or switch to Practice Arena."
    );
  }
  await window.adena.AddEstablish("Ironhearth Raid");
  const acc = await window.adena.GetAccount();
  if (acc.code !== 0 && acc.status !== "success") {
    throw new Error(acc.message || "Failed to read Adena account");
  }
  return acc.data;
}

async function callRealmMethod(
  caller: string,
  realmPath: string,
  func: string,
  args: string[] | null,
  send = "",
  memo = ""
): Promise<string> {
  if (!window.adena) {
    throw new Error("Adena Wallet extension is not installed.");
  }

  const res = await window.adena.DoContract({
    messages: [
      {
        type: "/vm.m_call",
        value: {
          caller,
          send,
          pkg_path: realmPath,
          func,
          args,
        },
      },
    ],
    gasFee: 1000000,
    gasWanted: 20000000,
    memo,
  });

  if (res.code !== 0 && res.status !== "success") {
    throw new Error(res.message || `Transaction ${func} rejected`);
  }
  return res.data?.hash || "submitted";
}

export async function txEnlist(
  caller: string,
  realmPath: string,
  classId: ClassID,
  callsign: string
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "Enlist",
    [classId, callsign],
    "",
    `Ironhearth Enlist (${classId})`
  );
}

export async function txStrike(
  caller: string,
  realmPath: string,
  sendUgnot = 0
): Promise<string> {
  const send = sendUgnot > 0 ? `${Math.floor(sendUgnot)}ugnot` : "";
  return callRealmMethod(caller, realmPath, "Strike", null, send, "Ironhearth Strike");
}

export async function txSpecialStrike(
  caller: string,
  realmPath: string,
  sendUgnot = 0
): Promise<string> {
  const send = sendUgnot > 0 ? `${Math.floor(sendUgnot)}ugnot` : "";
  return callRealmMethod(
    caller,
    realmPath,
    "SpecialStrike",
    null,
    send,
    "Ironhearth SpecialStrike"
  );
}

export async function txForgeCustomBoss(
  caller: string,
  realmPath: string,
  input: ForgeBossInput
): Promise<string> {
  const safeStake = Math.floor(input.stakeUgnot);
  if (safeStake <= 0) {
    throw new Error("Defender stake must be greater than 0 ugnot");
  }
  return callRealmMethod(
    caller,
    realmPath,
    "ForgeCustomBoss",
    [input.name, input.archetype, input.carapace, input.trait],
    `${safeStake}ugnot`,
    `Ironhearth ForgeCustomBoss (${input.name})`
  );
}

export async function txClaimBossVictory(
  caller: string,
  realmPath: string
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "ClaimBossVictory",
    null,
    "",
    "Ironhearth ClaimBossVictory"
  );
}

export async function txFundBounty(
  caller: string,
  realmPath: string,
  ugnotAmount: number
): Promise<string> {
  const safeAmount = Math.floor(ugnotAmount);
  if (safeAmount <= 0) {
    throw new Error("Bounty amount must be greater than 0 ugnot");
  }
  return callRealmMethod(
    caller,
    realmPath,
    "FundBounty",
    null,
    `${safeAmount}ugnot`,
    "Ironhearth FundBounty"
  );
}

export async function txClaimBounty(
  caller: string,
  realmPath: string
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "ClaimBounty",
    null,
    "",
    "Ironhearth ClaimBounty"
  );
}

export async function txSpawnPluginBoss(
  caller: string,
  realmPath: string,
  pluginId: string,
  stakeUgnot: number
): Promise<string> {
  const safeStake = Math.floor(stakeUgnot);
  if (safeStake <= 0) {
    throw new Error("Plugin boss stake must be greater than 0 ugnot");
  }
  return callRealmMethod(
    caller,
    realmPath,
    "SpawnPluginBoss",
    [pluginId],
    `${safeStake}ugnot`,
    `Ironhearth SpawnPluginBoss (${pluginId})`
  );
}

export async function txCreateCursedRoom(
  caller: string,
  realmPath: string,
  bossName: string,
  maxPlayers: number,
  stakeUgnot: number
): Promise<string> {
  const safePlayers = Math.floor(maxPlayers);
  if (safePlayers < 3 || safePlayers > 5) {
    throw new Error("Cursed Raid maxPlayers must be between 3 and 5");
  }
  const safeStake = Math.floor(stakeUgnot);
  if (safeStake < 500_000) {
    throw new Error("Cursed Raid entry stake must be at least 500000 ugnot (0.50 GNOT)");
  }
  return callRealmMethod(
    caller,
    realmPath,
    "CreateCursedRoom",
    [bossName, String(safePlayers)],
    `${safeStake}ugnot`,
    `Ironhearth CreateCursedRoom (${bossName})`
  );
}

export async function txJoinCursedRoom(
  caller: string,
  realmPath: string,
  roomId: number,
  entryStakeUgnot: number
): Promise<string> {
  const safeStake = Math.floor(entryStakeUgnot);
  if (safeStake <= 0) {
    throw new Error("Cursed Raid entry stake must be positive");
  }
  return callRealmMethod(
    caller,
    realmPath,
    "JoinCursedRoom",
    [String(Math.floor(roomId))],
    `${safeStake}ugnot`,
    `Ironhearth JoinCursedRoom (#${roomId})`
  );
}

export async function txCancelCursedRoom(
  caller: string,
  realmPath: string,
  roomId: number
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "CancelCursedRoom",
    [String(Math.floor(roomId))],
    "",
    `Ironhearth CancelCursedRoom (#${roomId})`
  );
}

export async function txCommitCursedAction(
  caller: string,
  realmPath: string,
  roomId: number,
  digestHex: string
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "CommitCursedAction",
    [String(Math.floor(roomId)), digestHex.trim().toLowerCase()],
    "",
    `Ironhearth CommitCursedAction (#${roomId})`
  );
}

export async function txRevealCursedAction(
  caller: string,
  realmPath: string,
  roomId: number,
  action: CursedAction,
  salt: string
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "RevealCursedAction",
    [String(Math.floor(roomId)), action, salt],
    "",
    `Ironhearth RevealCursedAction (#${roomId})`
  );
}

export async function txVoteExile(
  caller: string,
  realmPath: string,
  roomId: number,
  targetAddr: string
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "VoteExile",
    [String(Math.floor(roomId)), targetAddr],
    "",
    `Ironhearth VoteExile (#${roomId})`
  );
}

export async function txResolveCursedTimeout(
  caller: string,
  realmPath: string,
  roomId: number
): Promise<string> {
  return callRealmMethod(
    caller,
    realmPath,
    "ResolveCursedTimeout",
    [String(Math.floor(roomId))],
    "",
    `Ironhearth ResolveCursedTimeout (#${roomId})`
  );
}
