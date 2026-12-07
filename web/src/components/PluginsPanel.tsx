import { useState } from "react";
import type { RegisteredPlugin } from "../types/arena";

interface PluginsPanelProps {
  plugins: RegisteredPlugin[];
  isCustomActive: boolean;
  minStakeUgnot: number;
  busy: boolean;
  canTransact: boolean;
  v5Unavailable?: boolean;
  onSpawnPluginBoss: (pluginId: string, stakeUgnot: number) => void;
}

export function PluginsPanel({
  plugins,
  isCustomActive,
  minStakeUgnot,
  busy,
  canTransact,
  v5Unavailable = false,
  onSpawnPluginBoss,
}: PluginsPanelProps) {
  const minStakeGnot = (minStakeUgnot / 1_000_000).toFixed(2);
  const [stakeGnot, setStakeGnot] = useState(minStakeGnot);
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="space-y-2.5">
      <div className="md3-pod p-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-hud font-bold" style={{ color: "var(--text-primary)" }}>
              Cross-Realm BossPlugin Registry
            </div>
            <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
              External code realms implement <span className="font-mono-num">BossPlugin</span>{" "}
              (modifiers clamped to [-35%, +35%]).
            </div>
          </div>
          <span
            className="font-mono-num rounded px-2 py-0.5 text-[10px] font-bold"
            style={{
              backgroundColor: "var(--emerald-soft)",
              color: "var(--emerald)",
            }}
          >
            {plugins.length} Registered
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <label className="text-[11px] font-semibold" htmlFor="plugin-stake-input" style={{ color: "var(--text-secondary)" }}>
            Siege Stake:
          </label>
          <div
            className="flex min-h-[44px] flex-1 items-center rounded-xl px-2.5"
            style={{
              backgroundColor: "var(--bg-card-start)",
              border: "1px solid var(--divider)",
            }}
          >
            <input
              id="plugin-stake-input"
              type="number"
              min={minStakeGnot}
              step="0.5"
              value={stakeGnot}
              onChange={(e) => {
                setStakeGnot(e.target.value);
                if (err) setErr(null);
              }}
              className="w-full bg-transparent font-mono-num text-xs focus:outline-none"
              style={{ color: "var(--text-primary)" }}
            />
            <span className="font-mono-num text-[10px] font-bold" style={{ color: "var(--gold-strong)" }}>
              GNOT
            </span>
          </div>
        </div>
        {err && (
          <p className="mt-1.5 text-[11px] font-medium" style={{ color: "var(--danger-text)" }}>
            {err}
          </p>
        )}
      </div>

      {v5Unavailable ? (
        <div
          className="rounded-xl px-3 py-2 text-[11px]"
          style={{
            backgroundColor: "var(--gold-bg)",
            color: "var(--gold-text)",
          }}
        >
          Live Onyx realm is on v1. Deploy the v5.0 stack (including{" "}
          <span className="font-mono-num font-bold">ironhearth_bosses</span>) to summon external plugins on-chain.
        </div>
      ) : plugins.length === 0 ? (
        <div className="md3-pod p-3 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
          No external BossPlugins registered on this realm yet. Call{" "}
          <span className="font-mono-num">ironhearth_bosses.RegisterAll()</span> to register official plugins.
        </div>
      ) : (
        <ul className="space-y-2">
          {plugins.map((pl) => (
            <li key={pl.id} className="md3-pod space-y-2 p-2.5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold" style={{ color: "var(--text-primary)" }}>
                    {pl.name}
                  </div>
                  <div className="text-[11px]" style={{ color: "var(--text-accent)" }}>
                    {pl.title}
                  </div>
                </div>
                <span
                  className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: "var(--bg-icon-box)",
                    color: "var(--text-accent)",
                  }}
                >
                  Spawns: {pl.spawnCount}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 font-mono-num text-[10px] font-bold">
                <span
                  className="rounded px-1.5 py-0.5 uppercase"
                  style={{ backgroundColor: "var(--bg-card-start)", color: "var(--text-primary)" }}
                >
                  {pl.archetype}
                </span>
                <span
                  className="rounded px-1.5 py-0.5 uppercase"
                  style={{ backgroundColor: "var(--bg-card-start)", color: "var(--emerald)" }}
                >
                  {pl.carapace}
                </span>
                <span
                  className="rounded px-1.5 py-0.5 uppercase"
                  style={{ backgroundColor: "var(--gold-bg)", color: "var(--gold-text)" }}
                >
                  {pl.trait}
                </span>
              </div>

              {pl.ruleSummary && (
                <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {pl.ruleSummary}
                </div>
              )}

              <div
                className="break-all font-mono-num text-[10px]"
                style={{ color: "var(--text-secondary)" }}
              >
                {pl.pkgPath} ({pl.id})
              </div>

              <button
                type="button"
                disabled={busy || !canTransact || isCustomActive}
                onClick={() => {
                  const num = Number(stakeGnot);
                  const ugnot = Math.round(num * 1_000_000);
                  if (!Number.isFinite(num) || ugnot < minStakeUgnot) {
                    setErr(`Minimum stake is ${minStakeGnot} GNOT.`);
                    return;
                  }
                  setErr(null);
                  onSpawnPluginBoss(pl.id, ugnot);
                }}
                className="cta-emerald min-h-[44px] w-full rounded-xl px-3 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-45"
              >
                {isCustomActive
                  ? "Custom Siege Currently Active"
                  : `Summon ${pl.name} (${stakeGnot || minStakeGnot} GNOT)`}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
