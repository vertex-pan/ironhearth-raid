import { useState } from "react";
import type {
  BossState,
  ForgeBossInput,
  RaiderProfile,
  RegisteredPlugin,
} from "../types/arena";
import {
  MIN_ARCHITECT_STAKE_UGNOT,
  MIN_CHARTER_STAKE_UGNOT,
  customBossMaxHp,
} from "../lib/practiceEngine";
import { formatGnot } from "./BossStage";
import { PluginsPanel } from "./PluginsPanel";

export interface BountyVaultProps {
  boss?: BossState;
  chainHeight?: number;
  bountyPoolUgnot: number;
  totalBountyPaidUgnot: number;
  raider: RaiderProfile | null;
  plugins?: RegisteredPlugin[];
  v5Unavailable?: boolean;
  busy: boolean;
  canTransact: boolean;
  isPractice?: boolean;
  embedded?: boolean;
  onFundBounty: (ugnotAmount: number) => void;
  onClaimBounty: () => void;
  onForgeBoss?: (input: ForgeBossInput) => void;
  onSpawnPluginBoss?: (pluginId: string, stakeUgnot: number) => void;
  onClaimBossVictory?: () => void;
  onSimulateRaiderSiege?: () => void;
  onAdvanceSiegeTimeout?: () => void;
}

export function BountyVault({
  boss,
  chainHeight = 0,
  bountyPoolUgnot,
  totalBountyPaidUgnot,
  raider,
  plugins = [],
  v5Unavailable = false,
  busy,
  canTransact,
  isPractice = true,
  embedded = false,
  onFundBounty,
  onClaimBounty,
  onForgeBoss,
  onSpawnPluginBoss,
  onClaimBossVictory,
  onSimulateRaiderSiege,
  onAdvanceSiegeTimeout,
}: BountyVaultProps) {
  const [subTab, setSubTab] = useState<"vault" | "maker" | "plugins">("vault");
  const [gnotInput, setGnotInput] = useState("1");
  const [inputErr, setInputErr] = useState<string | null>(null);

  const [bossName, setBossName] = useState("Chronos Bastion");
  const [archetype, setArchetype] = useState<ForgeBossInput["archetype"]>("golem");
  const [carapace, setCarapace] = useState<ForgeBossInput["carapace"]>("ironplate");
  const [trait, setTrait] = useState<ForgeBossInput["trait"]>("runic_dampener");
  const [stakeInput, setStakeInput] = useState("2");
  const [makerErr, setMakerErr] = useState<string | null>(null);

  const claimable = raider?.claimableUgnot ?? 0;
  const tokens = raider?.architectTokens ?? 0;
  const archWins = raider?.architectWins ?? 0;
  const minStakeUgnot =
    tokens > 0 ? MIN_ARCHITECT_STAKE_UGNOT : MIN_CHARTER_STAKE_UGNOT;
  const minStakeGnot = (minStakeUgnot / 1_000_000).toFixed(2);
  const parsedStakeNum = Number(stakeInput);
  const previewStakeUgnot = Number.isFinite(parsedStakeNum)
    ? Math.max(minStakeUgnot, Math.round(parsedStakeNum * 1_000_000))
    : minStakeUgnot;
  const previewHp = customBossMaxHp(previewStakeUgnot);

  const isCustomActive = Boolean(boss?.isCustom);
  const blocksLeft = boss?.deadlineHeight
    ? Math.max(0, boss.deadlineHeight - chainHeight)
    : 0;
  const customEscrowTotal =
    (boss?.defenderStakeUgnot ?? 0) + (boss?.challengerFeePoolUgnot ?? 0);

  const content = (
    <div className={embedded ? "space-y-3" : "space-y-3"}>
      {/* Sub-Toggle: Bounty Vault | Boss Maker (>= 44px, 8px spacing) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2" style={{ borderBottom: "1px solid var(--divider)" }}>
        <div className="flex items-center gap-2" role="tablist" aria-label="Bounty Modes">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "vault"}
            onClick={() => setSubTab("vault")}
            className="min-h-[44px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors"
            style={
              subTab === "vault"
                ? {
                    backgroundColor: "var(--emerald-soft)",
                    color: "var(--text-accent)",
                    boxShadow: "inset 0 0 0 1.5px var(--emerald)",
                  }
                : {
                    backgroundColor: "var(--bg-pod)",
                    color: "var(--text-secondary)",
                  }
            }
          >
            Bounty Vault
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "maker"}
            onClick={() => setSubTab("maker")}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors"
            style={
              subTab === "maker"
                ? {
                    backgroundColor: "var(--emerald-soft)",
                    color: "var(--text-accent)",
                    boxShadow: "inset 0 0 0 1.5px var(--emerald)",
                  }
                : {
                    backgroundColor: "var(--bg-pod)",
                    color: "var(--text-secondary)",
                  }
            }
          >
            <span>Maker</span>
            {(tokens > 0 || isCustomActive) && (
              <span
                className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: "var(--gold-bg)",
                  color: "var(--gold-text)",
                }}
              >
                {isCustomActive ? "LIVE" : `${tokens}T`}
              </span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "plugins"}
            onClick={() => setSubTab("plugins")}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors"
            style={
              subTab === "plugins"
                ? {
                    backgroundColor: "var(--emerald-soft)",
                    color: "var(--text-accent)",
                    boxShadow: "inset 0 0 0 1.5px var(--emerald)",
                  }
                : {
                    backgroundColor: "var(--bg-pod)",
                    color: "var(--text-secondary)",
                  }
            }
          >
            <span>Plugins ({plugins.length})</span>
          </button>
        </div>

        <div className="text-right font-mono-num text-xs">
          <div style={{ color: "var(--text-secondary)" }}>Paid Out</div>
          <div className="font-bold" style={{ color: "var(--gold-strong)" }}>
            {formatGnot(totalBountyPaidUgnot)} GNOT
          </div>
        </div>
      </div>

      {subTab === "plugins" ? (
        <PluginsPanel
          plugins={plugins}
          isCustomActive={isCustomActive}
          minStakeUgnot={minStakeUgnot}
          busy={busy}
          canTransact={canTransact}
          v5Unavailable={v5Unavailable}
          onSpawnPluginBoss={(pluginId, ugnot) =>
            onSpawnPluginBoss?.(pluginId, ugnot)
          }
        />
      ) : subTab === "vault" ? (
        <div className="space-y-3">
          {/* Claimable Pull-Payment Card (Strict Gold Scope) */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-3"
            style={{ backgroundColor: "var(--gold-bg)" }}
          >
            <div>
              <div
                className="font-hud text-[11px] font-bold uppercase tracking-wider"
                style={{ color: "var(--gold-strong)" }}
              >
                Your Claimable Reward
              </div>
              <div
                className="font-mono-num text-lg font-bold sm:text-xl"
                style={{ color: "var(--gold-text)" }}
              >
                {formatGnot(claimable)} GNOT
              </div>
              <div
                className="font-mono-num text-[11px]"
                style={{ color: "var(--gold-strong)" }}
              >
                {claimable.toLocaleString()} ugnot (Earned:{" "}
                {formatGnot(raider?.totalEarnedUgnot ?? 0)} GNOT)
              </div>
            </div>

            <button
              type="button"
              disabled={busy || !canTransact || claimable <= 0}
              onClick={onClaimBounty}
              className="cta-emerald min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Claim Bounty
            </button>
          </div>

          <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
            85% proportional wave damage share + 15% Killing Blow bonus.
          </p>

          {/* Sponsor Bounty Form */}
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(gnotInput);
              if (!Number.isFinite(parsed) || parsed <= 0) {
                setInputErr("Enter a positive GNOT amount (for example 0.5 or 1).");
                return;
              }
              setInputErr(null);
              onFundBounty(Math.round(parsed * 1_000_000));
            }}
          >
            <label className="sr-only" htmlFor="bounty-amount">
              Sponsor amount in GNOT
            </label>
            <div className="md3-pod flex flex-1 items-center px-3">
              <input
                id="bounty-amount"
                type="number"
                min="0.1"
                step="0.1"
                value={gnotInput}
                onChange={(e) => {
                  setGnotInput(e.target.value);
                  if (inputErr) setInputErr(null);
                }}
                className="min-h-[44px] w-full bg-transparent font-mono-num text-sm focus:outline-none"
                style={{ color: "var(--text-primary)" }}
              />
              <span
                className="font-mono-num text-xs font-bold"
                style={{ color: "var(--gold-strong)" }}
              >
                GNOT
              </span>
            </div>

            <button
              type="submit"
              disabled={busy || !canTransact}
              className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                backgroundColor: "var(--bg-icon-box)",
                color: "var(--text-accent)",
              }}
            >
              Sponsor Pot ({formatGnot(bountyPoolUgnot)})
            </button>
          </form>

          {inputErr && (
            <p className="text-xs font-medium" style={{ color: "var(--danger-text)" }}>
              {inputErr}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Architect License Status Bar */}
          <div className="md3-pod flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
            <div>
              <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                Architect Escrow
              </span>
              <span className="ml-2 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {tokens > 0
                  ? `Token ready (1.00 GNOT min)`
                  : `Patron Charter (${minStakeGnot} GNOT min)`}
              </span>
            </div>
            <span
              className="font-mono-num rounded px-2 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: "var(--gold-bg)",
                color: "var(--gold-text)",
              }}
            >
              Tokens: {tokens} | Wins: {archWins}
            </span>
          </div>

          {isCustomActive && boss ? (
            <div className="space-y-2.5">
              <div
                className="rounded-xl p-3 text-xs"
                style={{ backgroundColor: "var(--gold-bg)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold" style={{ color: "var(--gold-text)" }}>
                    ACTIVE SIEGE: {boss.name}
                  </span>
                  <span className="font-mono-num font-bold" style={{ color: "var(--gold-strong)" }}>
                    {blocksLeft} BLK LEFT
                  </span>
                </div>
                <div className="mt-1 font-mono-num text-[11px]" style={{ color: "var(--gold-strong)" }}>
                  Stake: {formatGnot(boss.defenderStakeUgnot ?? 0)} GNOT | Tributes:{" "}
                  {formatGnot(boss.challengerFeePoolUgnot ?? 0)} GNOT
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {isPractice && onSimulateRaiderSiege && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onSimulateRaiderSiege}
                    className="min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold transition-colors disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--bg-icon-box)",
                      color: "var(--text-accent)",
                    }}
                  >
                    Simulate Raider Hit (+0.10)
                  </button>
                )}

                {isPractice && onAdvanceSiegeTimeout ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onAdvanceSiegeTimeout}
                    className="cta-emerald min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold transition-transform active:scale-[0.98]"
                  >
                    Advance +40 Blk (Win {formatGnot(customEscrowTotal)})
                  </button>
                ) : (
                  onClaimBossVictory && (
                    <button
                      type="button"
                      disabled={busy || !canTransact || blocksLeft > 0}
                      onClick={onClaimBossVictory}
                      className="cta-emerald min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-45"
                    >
                      {blocksLeft > 0
                        ? `Wait ${blocksLeft} Blocks to Claim`
                        : `Claim Architect Victory (${formatGnot(customEscrowTotal)} GNOT)`}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : (
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                const cleanName = bossName.trim();
                if (!cleanName) {
                  setMakerErr("Enter a Boss name.");
                  return;
                }
                if (!Number.isFinite(parsedStakeNum) || Math.round(parsedStakeNum * 1_000_000) < minStakeUgnot) {
                  setMakerErr(`Minimum Defender Stake is ${minStakeGnot} GNOT.`);
                  return;
                }
                setMakerErr(null);
                onForgeBoss?.({
                  name: cleanName,
                  archetype,
                  carapace,
                  trait,
                  stakeUgnot: Math.round(parsedStakeNum * 1_000_000),
                });
              }}
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="sr-only" htmlFor="maker-boss-name">
                    Custom Boss Name
                  </label>
                  <input
                    id="maker-boss-name"
                    type="text"
                    maxLength={26}
                    value={bossName}
                    onChange={(e) => setBossName(e.target.value)}
                    placeholder="Boss Name"
                    className="md3-pod min-h-[44px] w-full px-3 text-xs font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  />
                </div>
                <div>
                  <label className="sr-only" htmlFor="maker-archetype">
                    Boss Silhouette
                  </label>
                  <select
                    id="maker-archetype"
                    value={archetype}
                    onChange={(e) => setArchetype(e.target.value as ForgeBossInput["archetype"])}
                    className="md3-pod min-h-[44px] w-full px-3 text-xs font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <option value="golem">Golem (Colossus)</option>
                    <option value="drake">Drake (Wyvern)</option>
                    <option value="lich">Lich (Necromancer)</option>
                    <option value="wyrm">Wyrm (Elder Serpent)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="sr-only" htmlFor="maker-carapace">
                    Boss Carapace
                  </label>
                  <select
                    id="maker-carapace"
                    value={carapace}
                    onChange={(e) => setCarapace(e.target.value as ForgeBossInput["carapace"])}
                    className="md3-pod min-h-[44px] w-full px-3 text-xs font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <option value="ironplate">Ironplate (Vang -35% / Arc +35%)</option>
                    <option value="nullward">Nullward (Arc -35% / Rog +35%)</option>
                    <option value="shadowscale">Shadowscale (Rog -35% / Vang +35%)</option>
                  </select>
                </div>
                <div>
                  <label className="sr-only" htmlFor="maker-trait">
                    Boss Combat Trait
                  </label>
                  <select
                    id="maker-trait"
                    value={trait}
                    onChange={(e) => setTrait(e.target.value as ForgeBossInput["trait"])}
                    className="md3-pod min-h-[44px] w-full px-3 text-xs font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <option value="runic_dampener">Runic Dampener (3 Shields)</option>
                    <option value="hardened_hide">Hardened Hide (Basic -20%)</option>
                    <option value="apex_frenzy">Apex Frenzy (Enrage &lt;=45%)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="md3-pod flex flex-1 items-center px-3">
                  <label className="sr-only" htmlFor="maker-stake">
                    Defender Stake in GNOT
                  </label>
                  <input
                    id="maker-stake"
                    type="number"
                    min={tokens > 0 ? "1" : "2"}
                    step="0.5"
                    value={stakeInput}
                    onChange={(e) => {
                      setStakeInput(e.target.value);
                      if (makerErr) setMakerErr(null);
                    }}
                    className="min-h-[44px] w-full bg-transparent font-mono-num text-xs font-bold focus:outline-none"
                    style={{ color: "var(--text-primary)" }}
                  />
                  <span className="font-mono-num whitespace-nowrap text-[11px] font-bold" style={{ color: "var(--gold-strong)" }}>
                    GNOT | {previewHp.toLocaleString()} HP
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={busy || !canTransact || !onForgeBoss}
                  className="cta-emerald min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Forge Boss &amp; Lock Stake
                </button>
              </div>

              {makerErr && (
                <p className="text-xs font-medium" style={{ color: "var(--danger-text)" }}>
                  {makerErr}
                </p>
              )}
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                Survive 40 blocks to win back 100% stake + 0.10 GNOT per raider tribute.
              </p>
            </form>
          )}
        </div>
      )}
    </div>
  );

  if (embedded) {
    return (
      <div role="region" aria-label="Tavern Bounty Vault and Boss Maker">
        {content}
      </div>
    );
  }

  return (
    <section className="md3-card p-4 sm:p-5" aria-label="Tavern Bounty Vault and Boss Maker">
      {content}
    </section>
  );
}
