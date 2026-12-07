import { useMemo, useState } from "react";
import type {
  ArenaState,
  CursedAction,
  CursedRoom,
  ForgeBossInput,
  RaiderProfile,
  RegisteredPlugin,
  VaultAuditSnapshot,
} from "../types/arena";
import { BossThumbnail } from "./BossArtwork";
import { formatGnot } from "./BossStage";
import { BountyVault } from "./BountyVault";
import { CursedRaidPanel } from "./CursedRaidPanel";
import { VaultAuditCard } from "./VaultAuditCard";
import { realmToGnowebUrl } from "../lib/gnoRpc";
import { ACT_NAMES, BOSS_ROSTER, bossMaxHPForWave } from "../lib/bossRoster";

export interface BountyTabProps {
  raider: RaiderProfile | null;
  plugins?: RegisteredPlugin[];
  v5Unavailable?: boolean;
  busy: boolean;
  canTransact: boolean;
  onFundBounty: (ugnotAmount: number) => void;
  onClaimBounty: () => void;
  onForgeBoss?: (input: ForgeBossInput) => void;
  onSpawnPluginBoss?: (pluginId: string, stakeUgnot: number) => void;
  onClaimBossVictory?: () => void;
  onSimulateRaiderSiege?: () => void;
  onAdvanceSiegeTimeout?: () => void;
}

export interface CursedTabProps {
  rooms: CursedRoom[];
  actorAddress: string;
  busy: boolean;
  canTransact: boolean;
  v5Unavailable?: boolean;
  onCreateRoom: (bossName: string, maxPlayers: number, stakeUgnot: number) => void;
  onJoinRoom: (roomId: number, entryStakeUgnot: number) => void;
  onFillBots?: (roomId: number) => void;
  onCancelRoom: (roomId: number) => void;
  onCommitAction: (
    roomId: number,
    action: CursedAction,
    salt: string,
    digestHex: string
  ) => void;
  onRevealAction: (roomId: number, action: CursedAction, salt: string) => void;
  onVoteExile: (roomId: number, targetAddr: string) => void;
  onResolveTimeout?: (roomId: number) => void;
}

interface RaidFeedProps {
  arena: ArenaState;
  realmPath: string;
  isPractice: boolean;
  gnowebMarkdown: string;
  gnowebLoading: boolean;
  gnowebError: string | null;
  onRefreshGnoweb: (subpath?: string) => void;
  onQuickActionStrike?: () => void;
  onSelectPracticeWave?: (wave: number) => void;
  forcedTab?: FeedTab;
  bountyTabProps?: BountyTabProps;
  cursedTabProps?: CursedTabProps;
  vaultAudit?: VaultAuditSnapshot | null;
  compactHeight?: boolean;
}

export type FeedTab =
  | "log"
  | "bounty"
  | "cursed"
  | "leaderboard"
  | "chronicles"
  | "gnoweb";

function shortAddr(addr: string): string {
  if (addr.length <= 14) return addr;
  return `${addr.slice(0, 7)}...${addr.slice(-4)}`;
}

export function RaidFeed({
  arena,
  realmPath,
  isPractice,
  gnowebMarkdown,
  gnowebLoading,
  gnowebError,
  onRefreshGnoweb,
  onQuickActionStrike,
  onSelectPracticeWave,
  forcedTab,
  bountyTabProps,
  cursedTabProps,
  vaultAudit = null,
  compactHeight = false,
}: RaidFeedProps) {
  const [internalTab, setInternalTab] = useState<FeedTab>("log");
  const [chronicleView, setChronicleView] = useState<"defeated" | "roster">("defeated");
  const [waveSearch, setWaveSearch] = useState("");
  const [actFilter, setActFilter] = useState<number>(0);
  const [gnowebRoute, setGnowebRoute] = useState<string>("");

  const tab = forcedTab || internalTab;
  const gnowebUrl = realmToGnowebUrl(realmPath);
  const claimableUgnot = bountyTabProps?.raider?.claimableUgnot ?? 0;

  const filteredRoster = useMemo(() => {
    const q = waveSearch.trim().toLowerCase();
    return BOSS_ROSTER.filter((b) => {
      if (actFilter > 0 && b.act !== actFilter) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        String(b.wave) === q ||
        `wave ${b.wave}` === q
      );
    });
  }, [waveSearch, actFilter]);

  const visibleTabs: Array<[FeedTab, string]> = [
    ["log", `Feed (${arena.combatLog.length})`],
    ...(bountyTabProps ? ([["bounty", "Bounty"]] as Array<[FeedTab, string]>) : []),
    ...(cursedTabProps
      ? ([["cursed", `Pact (${cursedTabProps.rooms.length})`]] as Array<[FeedTab, string]>)
      : []),
    ["leaderboard", `Ranks (${arena.leaderboard.length})`],
    ["chronicles", `Slayers (${arena.chronicles.length})`],
    ["gnoweb", "Audit/Chain"],
  ];

  const cardPadding = compactHeight ? "p-3.5 sm:p-4" : "p-4 sm:p-5";
  const bodyHeightClass = forcedTab
    ? ""
    : compactHeight
    ? "mt-3 max-h-[290px] xl:max-h-[360px] overflow-y-auto pr-1"
    : "mt-4 flex-1 overflow-y-auto";

  return (
    <section
      className={`md3-card flex h-full flex-col ${cardPadding}`}
      aria-label="Raid Chronicle, Bounty, Leaderboard, and Native Gnoweb Preview"
    >
      {!forcedTab && (
        <div
          className="flex flex-wrap gap-2 pb-2.5"
          style={{ borderBottom: "1px solid var(--divider)" }}
        >
          {visibleTabs.map(([id, label]) => {
            const active = tab === id;
            const showClaimBadge = id === "bounty" && claimableUgnot > 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setInternalTab(id)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors"
                style={
                  active
                    ? {
                        background:
                          "linear-gradient(135deg, var(--cta-start), var(--cta-end))",
                        color: "var(--cta-text)",
                      }
                    : {
                        backgroundColor: "var(--bg-pod)",
                        color: "var(--text-secondary)",
                      }
                }
              >
                <span>{label}</span>
                {showClaimBadge && (
                  <span
                    className="font-mono-num rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                    style={{
                      backgroundColor: "var(--gold-bg)",
                      color: "var(--gold-text)",
                    }}
                  >
                    +{formatGnot(claimableUgnot)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className={bodyHeightClass}>
        {/* Connected Vertical Timeline Rail for Combat Feed */}
        {tab === "log" && (
          <div>
            {arena.combatLog.length === 0 ? (
              <div className="md3-pod p-4 text-center">
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  No strikes have landed on Wave {arena.boss.wave} yet.
                </p>
                <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                  Enlist a class or trigger an ally strike to record the first combat event.
                </p>
                {onQuickActionStrike && (
                  <button
                    type="button"
                    onClick={onQuickActionStrike}
                    className="cta-emerald mt-3 min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    Trigger Opening Ally Strike
                  </button>
                )}
              </div>
            ) : (
              <ul className="space-y-0">
                {arena.combatLog.map((item, idx) => {
                  const isLast = idx === arena.combatLog.length - 1;
                  return (
                    <li key={item.id} className="relative flex gap-3 pb-2.5">
                      <div className="flex flex-col items-center">
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: item.killingBlow
                              ? "var(--gold-strong)"
                              : "var(--emerald)",
                          }}
                        />
                        {!isLast && (
                          <span
                            className="mt-1 w-0.5 flex-1"
                            style={{ backgroundColor: "var(--divider)" }}
                          />
                        )}
                      </div>

                      <div
                        className="md3-pod flex-1 px-3 py-2 text-xs"
                        style={
                          item.killingBlow
                            ? { backgroundColor: "var(--gold-bg)" }
                            : undefined
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-bold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {item.callsign}{" "}
                            <span
                              className="font-mono-num text-[11px] font-normal"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              ({item.classId})
                            </span>
                          </span>
                          <span
                            className="font-mono-num font-bold"
                            style={{
                              color: item.killingBlow
                                ? "var(--gold-text)"
                                : "var(--emerald)",
                            }}
                          >
                            -{item.damage} HP
                          </span>
                        </div>
                        <div
                          className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          <span>
                            {item.actionName}
                            {item.comboTag ? ` | ${item.comboTag}` : ""}
                            {item.killingBlow ? " | KILLING BLOW" : ""}
                          </span>
                          <span className="font-mono-num">
                            #{item.height} | {item.bossHpAfter} HP
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Integrated Bounty Tab (Desktop / Tablet 1-Screen Command View) */}
        {tab === "bounty" && bountyTabProps && (
          <BountyVault
            embedded
            boss={arena.boss}
            chainHeight={arena.chainHeight}
            isPractice={isPractice}
            bountyPoolUgnot={arena.boss.bountyPoolUgnot}
            totalBountyPaidUgnot={arena.totalBountyPaidUgnot}
            raider={bountyTabProps.raider}
            plugins={bountyTabProps.plugins}
            v5Unavailable={bountyTabProps.v5Unavailable}
            busy={bountyTabProps.busy}
            canTransact={bountyTabProps.canTransact}
            onFundBounty={bountyTabProps.onFundBounty}
            onClaimBounty={bountyTabProps.onClaimBounty}
            onForgeBoss={bountyTabProps.onForgeBoss}
            onSpawnPluginBoss={bountyTabProps.onSpawnPluginBoss}
            onClaimBossVictory={bountyTabProps.onClaimBossVictory}
            onSimulateRaiderSiege={bountyTabProps.onSimulateRaiderSiege}
            onAdvanceSiegeTimeout={bountyTabProps.onAdvanceSiegeTimeout}
          />
        )}

        {/* Cursed Raid: Dark Pact (SHA-256 Commit-Reveal) */}
        {tab === "cursed" && cursedTabProps && (
          <CursedRaidPanel
            rooms={cursedTabProps.rooms}
            chainHeight={arena.chainHeight}
            actorAddress={cursedTabProps.actorAddress}
            isPractice={isPractice}
            busy={cursedTabProps.busy}
            canTransact={cursedTabProps.canTransact}
            v5Unavailable={cursedTabProps.v5Unavailable}
            onCreateRoom={cursedTabProps.onCreateRoom}
            onJoinRoom={cursedTabProps.onJoinRoom}
            onFillBots={cursedTabProps.onFillBots}
            onCancelRoom={cursedTabProps.onCancelRoom}
            onCommitAction={cursedTabProps.onCommitAction}
            onRevealAction={cursedTabProps.onRevealAction}
            onVoteExile={cursedTabProps.onVoteExile}
            onResolveTimeout={cursedTabProps.onResolveTimeout}
          />
        )}

        {/* Reflow-Safe Leaderboard */}
        {tab === "leaderboard" && (
          <div>
            {arena.leaderboard.length === 0 ? (
              <div className="md3-pod p-4 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                No raiders enlisted yet. Enlist in the Class Deck to claim rank #1.
              </div>
            ) : (
              <ul className="space-y-2">
                {arena.leaderboard.map((rp, idx) => (
                  <li
                    key={rp.address}
                    className="md3-pod flex items-center justify-between gap-3 px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="font-hud flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                        style={
                          idx === 0
                            ? {
                                backgroundColor: "var(--gold-bg)",
                                color: "var(--gold-text)",
                              }
                            : {
                                backgroundColor: "var(--bg-icon-box)",
                                color: "var(--text-accent)",
                              }
                        }
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div
                          className="truncate font-bold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {rp.callsign}
                        </div>
                        <div
                          className="font-mono-num text-[11px]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          Lv.{rp.level || 1} {rp.classId} | {shortAddr(rp.address)}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div
                        className="font-mono-num font-bold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {rp.totalDamage.toLocaleString()} DMG
                      </div>
                      <div
                        className="font-mono-num text-[11px]"
                        style={{ color: "var(--emerald)" }}
                      >
                        {rp.bossKills} kills
                        {(rp.cursedWins ?? 0) > 0 ? ` | ${rp.cursedWins} pact` : ""}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Connected Vertical Timeline for Slayer Chronicles + 100-Wave Roster */}
        {tab === "chronicles" && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setChronicleView("defeated")}
                className="min-h-[44px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors"
                style={
                  chronicleView === "defeated"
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
                Defeated ({arena.chronicles.length})
              </button>
              <button
                type="button"
                onClick={() => setChronicleView("roster")}
                className="min-h-[44px] rounded-xl px-3 py-1.5 text-xs font-bold transition-colors"
                style={
                  chronicleView === "roster"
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
                100 Waves
              </button>
            </div>

            {chronicleView === "defeated" ? (
              arena.chronicles.length === 0 ? (
                <div className="md3-pod p-4 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                  No bosses defeated yet. Bring down Wave {arena.boss.wave} ({arena.boss.name}) to mint the first Slayer Chronicle.
                </div>
              ) : (
                <ul className="space-y-0">
                  {arena.chronicles.map((ch, idx) => {
                    const isLast = idx === arena.chronicles.length - 1;
                    return (
                      <li
                        key={`${ch.wave}-${ch.defeatedHeight}`}
                        className="flex gap-3 pb-2.5"
                      >
                        <div className="flex flex-col items-center">
                          <span
                            className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: "var(--gold-strong)" }}
                          />
                          {!isLast && (
                            <span
                              className="mt-1 w-0.5 flex-1"
                              style={{ backgroundColor: "var(--divider)" }}
                            />
                          )}
                        </div>

                        <div className="md3-pod flex flex-1 items-center gap-2.5 p-2.5 text-xs">
                          <BossThumbnail
                            wave={ch.wave}
                            name={ch.bossName}
                            isMilestone={ch.wave % 10 === 0}
                            className="h-9 w-[62px] shrink-0 rounded-md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className="font-bold"
                                style={{ color: "var(--text-primary)" }}
                              >
                                Wave {ch.wave}: {ch.bossName}
                              </span>
                              <span
                                className="font-mono-num rounded-md px-2 py-0.5 text-[11px] font-bold"
                                style={{
                                  backgroundColor: "var(--gold-bg)",
                                  color: "var(--gold-text)",
                                }}
                              >
                                {formatGnot(ch.bountyDistributedUgnot)} GNOT
                              </span>
                            </div>
                            <div
                              className="mt-1 text-[11px]"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              Slayer:{" "}
                              <strong style={{ color: "var(--text-primary)" }}>
                                {ch.slayerCallsign}
                              </strong>{" "}
                              ({ch.raidersCount} raiders) at block #{ch.defeatedHeight}
                            </div>
                            {typeof ch.vanguardPct === "number" && (
                              <div className="mt-2 space-y-1">
                                <div
                                  className="flex h-1.5 w-full overflow-hidden rounded-full"
                                  style={{ backgroundColor: "var(--bg-icon-box)" }}
                                  aria-label="Boss Wound DNA Spectrum"
                                >
                                  <span
                                    style={{
                                      width: `${ch.vanguardPct}%`,
                                      backgroundColor: "#10b981",
                                    }}
                                  />
                                  <span
                                    style={{
                                      width: `${ch.arcanistPct ?? 0}%`,
                                      backgroundColor: "#34d399",
                                    }}
                                  />
                                  <span
                                    style={{
                                      width: `${ch.roguePct ?? 0}%`,
                                      backgroundColor: "#f59e0b",
                                    }}
                                  />
                                </div>
                                <div
                                  className="font-mono-num flex flex-wrap items-center justify-between gap-1 text-[10px]"
                                  style={{ color: "var(--text-secondary)" }}
                                >
                                  <span>
                                    DNA Wound: V {ch.vanguardPct}% | A{" "}
                                    {ch.arcanistPct ?? 0}% | R {ch.roguePct ?? 0}%
                                  </span>
                                  {ch.spawnedMutation && (
                                    <span style={{ color: "var(--text-accent)" }}>
                                      -&gt; {ch.spawnedMutation}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )
            ) : (
              <div className="space-y-2">
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label className="sr-only" htmlFor="wave-search-input">
                    Search boss name or wave
                  </label>
                  <input
                    id="wave-search-input"
                    type="text"
                    value={waveSearch}
                    onChange={(e) => setWaveSearch(e.target.value)}
                    placeholder="Search wave # or boss..."
                    className="md3-pod min-h-[44px] min-w-0 flex-1 px-3 text-xs"
                    style={{ color: "var(--text-primary)" }}
                  />
                  <label className="sr-only" htmlFor="act-filter-select">
                    Filter by Act
                  </label>
                  <select
                    id="act-filter-select"
                    value={actFilter}
                    onChange={(e) => setActFilter(Number(e.target.value))}
                    className="md3-pod min-h-[44px] px-2.5 text-xs font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    <option value={0}>All 100 Waves</option>
                    {ACT_NAMES.map((actTitle, idx) => (
                      <option key={actTitle} value={idx + 1}>
                        {actTitle}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredRoster.length === 0 ? (
                  <div className="md3-pod p-4 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
                    No wave matches your filter.
                  </div>
                ) : (
                  <ul className="space-y-1.5">
                    {filteredRoster.map((b) => {
                      const isCurrent = b.wave === arena.boss.wave;
                      const isMilestone = b.wave % 10 === 0;
                      const hp = bossMaxHPForWave(b.wave);
                      return (
                        <li
                          key={b.wave}
                          className="md3-pod flex items-center justify-between gap-2.5 px-2.5 py-2 text-xs"
                          style={
                            isCurrent
                              ? {
                                  backgroundColor: "var(--emerald-soft)",
                                  boxShadow: "inset 0 0 0 1.5px var(--emerald)",
                                }
                              : undefined
                          }
                        >
                          <BossThumbnail
                            wave={b.wave}
                            name={b.name}
                            isMilestone={isMilestone}
                            className="h-11 w-[76px] shrink-0 rounded-lg"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                                style={{
                                  backgroundColor: isMilestone
                                    ? "var(--gold-bg)"
                                    : "var(--bg-icon-box)",
                                  color: isMilestone
                                    ? "var(--gold-text)"
                                    : "var(--text-accent)",
                                }}
                              >
                                W{b.wave}
                              </span>
                              <span
                                className="truncate font-bold"
                                style={{ color: "var(--text-primary)" }}
                              >
                                {b.name}
                              </span>
                              {isMilestone && (
                                <span
                                  className="font-hud rounded px-1.5 py-0.5 text-[10px] font-bold"
                                  style={{
                                    backgroundColor: "var(--gold-bg)",
                                    color: "var(--gold-text)",
                                  }}
                                >
                                  ACT {b.act}
                                </span>
                              )}
                              {isCurrent && (
                                <span
                                  className="font-hud text-[10px] font-bold"
                                  style={{ color: "var(--emerald)" }}
                                >
                                  ACTIVE
                                </span>
                              )}
                            </div>
                            <div
                              className="mt-0.5 truncate text-[11px]"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {b.subtitle} | {hp.toLocaleString()} HP
                            </div>
                          </div>

                          {onSelectPracticeWave && (
                            <button
                              type="button"
                              disabled={isCurrent}
                              onClick={() => onSelectPracticeWave(b.wave)}
                              className="min-h-[44px] min-w-[54px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors disabled:cursor-default disabled:opacity-45"
                              style={{
                                backgroundColor: "var(--bg-icon-box)",
                                color: "var(--text-accent)",
                              }}
                            >
                              {isCurrent ? "Live" : "Fight"}
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        {/* Native gnoweb & Vault Solvency Audit Tab */}
        {tab === "gnoweb" && (
          <div className="space-y-2.5">
            <VaultAuditCard
              audit={vaultAudit}
              v5Unavailable={cursedTabProps?.v5Unavailable ?? bountyTabProps?.v5Unavailable}
              isPractice={isPractice}
            />

            <div className="md3-pod flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
              <div className="min-w-0">
                <div className="font-bold" style={{ color: "var(--text-primary)" }}>
                  On-Chain Render() Explorer
                </div>
                <div
                  className="font-mono-num truncate text-[11px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {realmPath}
                  {gnowebRoute ? `:${gnowebRoute}` : ""}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {!isPractice && (
                  <button
                    type="button"
                    disabled={gnowebLoading}
                    onClick={() => onRefreshGnoweb(gnowebRoute)}
                    className="min-h-[44px] rounded-xl px-3 py-1.5 font-semibold disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--bg-icon-box)",
                      color: "var(--text-accent)",
                    }}
                  >
                    {gnowebLoading ? "Loading vm/qrender..." : "Fetch vm/qrender"}
                  </button>
                )}
                <a
                  href={`${gnowebUrl}${gnowebRoute ? `:${gnowebRoute}` : ""}`}
                  target="_blank"
                  rel="noreferrer"
                  className="cta-emerald inline-flex min-h-[44px] items-center rounded-xl px-3.5 py-1.5 font-bold"
                >
                  Open in gnoweb
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { path: "", label: "Home" },
                { path: "cursed", label: ":cursed" },
                { path: "plugins", label: ":plugins" },
                { path: "audit", label: ":audit" },
                { path: "leaderboard", label: ":leaderboard" },
              ].map((route) => {
                const active = gnowebRoute === route.path;
                return (
                  <button
                    key={route.label}
                    type="button"
                    onClick={() => {
                      setGnowebRoute(route.path);
                      if (!isPractice) {
                        onRefreshGnoweb(route.path);
                      }
                    }}
                    className="min-h-[44px] rounded-xl px-2.5 py-1 font-mono-num text-[11px] font-bold"
                    style={
                      active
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
                    {route.label}
                  </button>
                );
              })}
            </div>

            {gnowebError && (
              <div
                role="alert"
                className="rounded-xl p-3 text-xs"
                style={{
                  backgroundColor: "var(--danger-bg)",
                  color: "var(--danger-text)",
                }}
              >
                <div>{gnowebError}</div>
                <button
                  type="button"
                  onClick={() => onRefreshGnoweb(gnowebRoute)}
                  className="mt-2 min-h-[44px] rounded-lg px-3 py-1 font-bold underline"
                >
                  Retry Onyx Query
                </button>
              </div>
            )}

            <pre
              className="md3-pod max-h-60 overflow-auto p-3 font-mono-num text-[11px] leading-relaxed whitespace-pre-wrap break-words"
              style={{ color: "var(--text-secondary)" }}
            >
              {isPractice
                ? `Practice Arena mirrors realm/render.gno.\nSwitch to Live Onyx Testnet once your realm is deployed to inspect live vm/qrender output from ${realmPath}.`
                : gnowebLoading
                ? "Fetching live Render() Markdown and SVG payload from Onyx RPC..."
                : gnowebMarkdown ||
                  "Click 'Fetch vm/qrender' to load raw Markdown and base64 SVG output directly from Onyx RPC."}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
