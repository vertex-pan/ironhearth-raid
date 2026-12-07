import type {
  ArenaState,
  CursedRoom,
  RaiderStateResponse,
  RegisteredPlugin,
  VaultAuditSnapshot,
} from "../types/arena";

export const DEFAULT_RPC_URL =
  import.meta.env.VITE_GNO_RPC_URL || "https://rpc.onyx.testnets.gno.land:443";

export const DEFAULT_REALM_PATH =
  import.meta.env.VITE_REALM_PATH || "gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5";

export const ONYX_GNOWEB_BASE = "https://onyx.testnets.gno.land";

interface AbciQueryResult {
  result?: {
    response?: {
      ResponseBase?: {
        Error?: { "@type"?: string; value?: string } | null;
        Data?: string | null;
        Log?: string;
        Info?: string;
      };
      Code?: number;
      Log?: string;
      Data?: string | null;
      Value?: string | null;
    };
  };
  error?: {
    message?: string;
    data?: string;
  };
}

function decodeBase64Utf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Parses Gno vm/qeval return format: e.g. `("{\"wave\":1}" string)`
 * into the unescaped string payload.
 */
function parseGnoEvalString(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/^\(("[\s\S]*")\s+string\)$/);
  if (match && match[1]) {
    return JSON.parse(match[1]) as string;
  }
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return JSON.parse(trimmed) as string;
  }
  return trimmed;
}

async function abciQuery(
  rpcUrl: string,
  path: string,
  data: string
): Promise<string> {
  const res = await fetch(rpcUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "abci_query",
      params: {
        path,
        data: encodeUtf8Base64(data),
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`RPC HTTP error ${res.status}`);
  }

  const json = (await res.json()) as AbciQueryResult;
  if (json.error) {
    throw new Error(json.error.message || json.error.data || "RPC query error");
  }

  const resp = json.result?.response;
  if (!resp) {
    throw new Error("Empty ABCI response from Gno RPC");
  }
  if (resp.ResponseBase?.Error) {
    throw new Error(
      resp.ResponseBase.Log ||
        resp.ResponseBase.Error["@type"] ||
        "Gno VM query error"
    );
  }
  if (resp.Code && resp.Code !== 0) {
    throw new Error(resp.Log || `ABCI error code ${resp.Code}`);
  }
  const payloadB64 = resp.ResponseBase?.Data || resp.Value || resp.Data;
  if (!payloadB64) {
    throw new Error("Realm not found or empty query result on this RPC");
  }

  return decodeBase64Utf8(payloadB64);
}

export async function fetchArenaState(
  rpcUrl: string,
  realmPath: string
): Promise<ArenaState> {
  const raw = await abciQuery(rpcUrl, "vm/qeval", `${realmPath}.GetArenaState()`);
  const unquoted = parseGnoEvalString(raw);
  return JSON.parse(unquoted) as ArenaState;
}

export async function fetchRaiderState(
  rpcUrl: string,
  realmPath: string,
  address: string
): Promise<RaiderStateResponse> {
  const safeAddr = address.replace(/[^a-zA-Z0-9]/g, "");
  const raw = await abciQuery(
    rpcUrl,
    "vm/qeval",
    `${realmPath}.GetRaiderState("${safeAddr}")`
  );
  const unquoted = parseGnoEvalString(raw);
  return JSON.parse(unquoted) as RaiderStateResponse;
}

export async function fetchGnowebRender(
  rpcUrl: string,
  realmPath: string,
  subpath = ""
): Promise<string> {
  const query = `${realmPath}:${subpath}`;
  return abciQuery(rpcUrl, "vm/qrender", query);
}

export function realmToGnowebUrl(realmPath: string): string {
  const clean = realmPath.replace(/^gno\.land/, "");
  return `${ONYX_GNOWEB_BASE}${clean}`;
}

export async function fetchCursedRooms(
  rpcUrl: string,
  realmPath: string
): Promise<CursedRoom[]> {
  const raw = await abciQuery(rpcUrl, "vm/qeval", `${realmPath}.GetCursedRoomsJSON()`);
  const unquoted = parseGnoEvalString(raw);
  return JSON.parse(unquoted) as CursedRoom[];
}

export async function fetchPlugins(
  rpcUrl: string,
  realmPath: string
): Promise<RegisteredPlugin[]> {
  const raw = await abciQuery(rpcUrl, "vm/qeval", `${realmPath}.GetPluginsJSON()`);
  const unquoted = parseGnoEvalString(raw);
  return JSON.parse(unquoted) as RegisteredPlugin[];
}

export async function fetchVaultAudit(
  rpcUrl: string,
  realmPath: string
): Promise<VaultAuditSnapshot> {
  const raw = await abciQuery(rpcUrl, "vm/qeval", `${realmPath}.GetVaultAuditJSON()`);
  const unquoted = parseGnoEvalString(raw);
  return JSON.parse(unquoted) as VaultAuditSnapshot;
}
