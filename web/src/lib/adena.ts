import type { ClassID, ForgeBossInput } from "../types/arena";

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

export function isAdenaInstalled(): boolean {
  return typeof window !== "undefined" && Boolean(window.adena);
}

export async function connectAdena(): Promise<AdenaAccount> {
  if (!window.adena) {
    throw new Error(
      "Adena Wallet extension not detected. Install Adena or switch to Practice Arena."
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
