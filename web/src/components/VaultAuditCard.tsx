import type { VaultAuditSnapshot } from "../types/arena";
import { formatGnot } from "./BossStage";

interface VaultAuditCardProps {
  audit: VaultAuditSnapshot | null;
  v5Unavailable?: boolean;
  isPractice: boolean;
}

export function VaultAuditCard({
  audit,
  v5Unavailable = false,
  isPractice,
}: VaultAuditCardProps) {
  if (v5Unavailable || !audit) {
    return (
      <div className="md3-pod p-3 text-xs" style={{ color: "var(--text-secondary)" }}>
        Live Vault Audit snapshot requires a v5.0 Ironhearth realm (`GetVaultAuditJSON()`).
      </div>
    );
  }

  const rows = [
    { label: "Net Vault", value: `${formatGnot(audit.netVaultUgnot)} GNOT` },
    { label: "Accounted", value: `${formatGnot(audit.totalAccountedUgnot)} GNOT` },
    { label: "Claimable", value: `${formatGnot(audit.claimableUgnot)} GNOT` },
    { label: "Boss Pool", value: `${formatGnot(audit.activeBossPoolUgnot)} GNOT` },
    { label: "Saved NPC", value: `${formatGnot(audit.savedNpcPoolUgnot)} GNOT` },
    { label: "Cursed Escrow", value: `${formatGnot(audit.cursedEscrowUgnot)} GNOT` },
  ];

  return (
    <div className="md3-pod space-y-2 p-3 text-xs" aria-label="Vault Solvency Audit">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-hud font-bold" style={{ color: "var(--text-primary)" }}>
            Real-Time Vault Solvency Audit
          </div>
          <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
            {isPractice ? "Practice Simulator Ledger" : "Live Onyx Realm Conservation"}
          </div>
        </div>
        <span
          className="font-mono-num rounded px-2 py-0.5 text-[10px] font-bold"
          style={{
            backgroundColor: audit.solvent ? "var(--emerald-soft)" : "var(--danger-bg)",
            color: audit.solvent ? "var(--emerald)" : "var(--danger-text)",
          }}
        >
          {audit.solvent && audit.driftUgnot === 0
            ? "SOLVENT (0 DRIFT)"
            : `DRIFT ${audit.driftUgnot} ugnot`}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {rows.map((r) => (
          <div
            key={r.label}
            className="rounded-lg px-2 py-1.5"
            style={{ backgroundColor: "var(--bg-card-start)" }}
          >
            <div className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
              {r.label}
            </div>
            <div className="font-mono-num font-bold" style={{ color: "var(--text-primary)" }}>
              {r.value}
            </div>
          </div>
        ))}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono-num text-[10px]"
        style={{ color: "var(--text-secondary)" }}
      >
        <span>
          DNA Gen #{audit.genomeGeneration} ({audit.genomeLineageHash.slice(0, 10)})
        </span>
        <span>
          Top-K Cache: {audit.leaderboardCached}/64 ({audit.totalRaiders} raiders) |{" "}
          {audit.registeredPlugins} plugins | {audit.totalCursedRooms} rooms
        </span>
      </div>
    </div>
  );
}
