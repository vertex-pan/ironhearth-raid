import { useEffect, useState, type ReactNode } from "react";
import type { BossState, FloatingPopup } from "../types/arena";
import { BossIllustration } from "./BossArtwork";
import { getBossSvgUrl } from "../lib/bossAssets";
import { MAX_WAVES } from "../lib/bossRoster";

interface BossStageProps {
  boss: BossState;
  chainHeight: number;
  shakeKey: number;
  slashKey: number;
  popups: FloatingPopup[];
  loading: boolean;
  children?: ReactNode;
}

export function formatGnot(ugnot: number): string {
  return (ugnot / 1_000_000).toFixed(2);
}

export function BossStage({
  boss,
  chainHeight,
  shakeKey,
  slashKey,
  popups,
  loading,
  children,
}: BossStageProps) {
  const hpPercent =
    boss.maxHp > 0
      ? Math.max(0, Math.min(100, Math.round((boss.currentHp / boss.maxHp) * 100)))
      : 0;

  const [ghostPercent, setGhostPercent] = useState(hpPercent);

  useEffect(() => {
    if (hpPercent > ghostPercent) {
      setGhostPercent(hpPercent);
      return;
    }
    const timer = setTimeout(() => {
      setGhostPercent(hpPercent);
    }, 260);
    return () => clearTimeout(timer);
  }, [hpPercent, ghostPercent]);

  const sundered = boss.sunderCharges > 0;
  const resonating = boss.resonanceCharges > 0;
  const genome = boss.genome;
  const enrageThreshold =
    genome && genome.enrageThresholdPct > 0 ? genome.enrageThresholdPct : 30;
  const executeRange =
    boss.maxHp > 0 && boss.currentHp * 100 <= boss.maxHp * enrageThreshold;
  const isActBoss = boss.wave % 10 === 0;
  const isCustom = Boolean(boss.isCustom);
  const blocksLeft = boss.deadlineHeight
    ? Math.max(0, boss.deadlineHeight - chainHeight)
    : 0;
  const longBossName = boss.name.length > 22;

  function classTitle(id: string): string {
    if (id === "vanguard") return "Vanguard";
    if (id === "arcanist") return "Arcanist";
    if (id === "rogue") return "Rogue";
    return id;
  }

  return (
    <section
      key={`stage-${shakeKey}`}
      className={`md3-card relative overflow-hidden p-3.5 sm:p-4 ${
        shakeKey > 0 ? "animate-trauma" : ""
      }`}
      aria-label="Active Boss Arena"
    >
      {/* Top Boss Meta & Bounty Pot Header */}
      <div
        className="flex items-center justify-between gap-2.5 pb-2.5"
        style={{ borderBottom: "1px solid var(--divider)" }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="font-hud rounded-lg px-2 py-0.5 text-[11px] font-bold tracking-wide"
              style={{
                backgroundColor: boss.enraged
                  ? "var(--danger-bg)"
                  : isCustom || isActBoss
                  ? "var(--gold-bg)"
                  : "var(--emerald-soft)",
                color: boss.enraged
                  ? "var(--danger-text)"
                  : isCustom || isActBoss
                  ? "var(--gold-text)"
                  : "var(--text-accent)",
              }}
            >
              {isCustom
                ? `CUSTOM SIEGE | ${blocksLeft} BLK LEFT`
                : `WAVE ${boss.wave}/${MAX_WAVES}${isActBoss ? " | ACT" : ""}`}
              {boss.enraged ? " | ENRAGE" : ""}
            </span>
            <span
              className="font-mono-num text-[11px]"
              style={{ color: "var(--text-secondary)" }}
            >
              Block #{chainHeight}
            </span>
            {boss.pluginId && (
              <span
                className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: "var(--bg-icon-box)",
                  color: "var(--emerald)",
                }}
              >
                PLUGIN: {boss.pluginId}
              </span>
            )}
            {loading && (
              <span
                className="font-mono-num text-[11px] font-semibold"
                style={{ color: "var(--emerald)" }}
              >
                Syncing...
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h2
              className={`${
                longBossName
                  ? "text-base sm:text-xl leading-tight tracking-tight"
                  : "fluid-boss-title"
              } truncate font-extrabold`}
              style={{ color: "var(--text-primary)" }}
              title={boss.name}
            >
              {boss.name}
            </h2>
            <span
              className="truncate text-xs"
              style={{ color: "var(--text-secondary)" }}
            >
              {isCustom
                ? `Forged by ${boss.creatorCallsign || "Architect"} | Stake ${formatGnot(
                    boss.defenderStakeUgnot ?? 0
                  )} GNOT`
                : boss.subtitle}
            </span>
          </div>
        </div>

        {/* Strict Tactical Gold scope: Bounty Pot only */}
        <div
          className="shrink-0 rounded-xl px-3 py-1.5 text-right"
          style={{ backgroundColor: "var(--gold-bg)" }}
        >
          <div
            className="font-hud text-[10px] font-bold uppercase tracking-wider"
            style={{ color: "var(--gold-strong)" }}
          >
            Tavern Bounty Pot
          </div>
          <div
            className="font-mono-num text-base font-bold sm:text-lg"
            style={{ color: "var(--gold-text)" }}
          >
            {formatGnot(boss.bountyPoolUgnot)} GNOT
          </div>
        </div>
      </div>

      {/* Compact Boss Visual + Slash VFX + Floating Damage */}
      <div
        className="relative my-2 flex h-[96px] items-center justify-center overflow-hidden rounded-xl sm:h-[124px]"
        style={{ backgroundColor: "#04070b" }}
      >
        <BossIllustration
          wave={boss.wave}
          bossName={boss.name}
          archetype={boss.archetype}
          sundered={sundered}
          resonating={resonating}
          enraged={boss.enraged}
          carapace={genome?.carapace}
          shieldStacks={genome?.shieldStacks ?? 0}
          compact
        />

        <a
          href={getBossSvgUrl(boss.wave)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open Wave ${boss.wave} standalone SVG`}
          title={`Open Wave ${boss.wave} SVG`}
          className="font-mono-num absolute bottom-1.5 right-1.5 z-10 rounded-md px-1.5 py-0.5 text-[10px] font-semibold opacity-55 transition-opacity hover:opacity-100"
          style={{ backgroundColor: "rgba(4, 7, 11, 0.78)", color: "#94a3b8" }}
        >
          SVG
        </a>

        {slashKey > 0 && (
          <svg
            key={`slash-${slashKey}`}
            viewBox="0 0 220 180"
            className="pointer-events-none absolute z-10 h-28 w-44"
            aria-hidden="true"
          >
            <path
              d="M28,148 Q110,72 194,26"
              fill="none"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="round"
              className="animate-slash"
            />
            <path
              d="M42,32 Q118,86 184,150"
              fill="none"
              stroke={boss.enraged ? "#fa896b" : "#10b981"}
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-slash"
            />
          </svg>
        )}

        {popups.map((p) => (
          <div
            key={p.id}
            className="animate-float-damage pointer-events-none absolute left-1/2 top-1/2 z-20 text-center"
          >
            <div
              className={`font-hud font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)] ${
                p.crit ? "text-3xl" : "text-2xl"
              }`}
              style={{ color: p.crit ? "#fde68a" : "#ffffff" }}
            >
              -{p.damage}
            </div>
            {p.label && (
              <div
                className="mt-0.5 rounded-md px-2 py-0.5 font-mono-num text-[11px] font-semibold"
                style={{
                  backgroundColor: "rgba(9, 14, 23, 0.9)",
                  color: "#34d399",
                }}
              >
                {p.label}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* HP Ghost-Drain Bar */}
      <div>
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span
            className="font-hud font-bold uppercase tracking-wider"
            style={{ color: "var(--text-secondary)" }}
          >
            Boss Vitality {boss.enraged ? "(Overcharge Active)" : ""}
          </span>
          <span
            className="font-mono-num font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            {boss.currentHp.toLocaleString()} / {boss.maxHp.toLocaleString()} ({hpPercent}%)
          </span>
        </div>
        <div
          className="relative h-3.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--bg-pod)" }}
        >
          {/* Delayed Ghost-Drain Trail */}
          <div
            className="hp-ghost-fill absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${ghostPercent}%`,
              backgroundColor: boss.enraged ? "#fde68a" : "#d8f3dc",
              opacity: 0.45,
            }}
          />
          {/* Live HP Fill */}
          <div
            className="hp-live-fill relative h-full rounded-full"
            style={{
              width: `${hpPercent}%`,
              background: boss.enraged
                ? "linear-gradient(90deg, #dc2626, #fa896b)"
                : "linear-gradient(90deg, #1b4332, #10b981)",
            }}
          />
        </div>
      </div>

      {/* Single-Row 3-Column Horizontal Synergy Aura Chips (all viewports) */}
      <div className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2">
        <div
          className="md3-pod min-w-0 px-2 py-1.5 sm:px-2.5"
          style={{
            backgroundColor: sundered ? "var(--emerald-soft)" : "var(--bg-pod)",
          }}
        >
          <div className="flex items-baseline justify-between gap-1">
            <span
              className="font-hud text-[11px] font-bold"
              style={{
                color: sundered ? "var(--text-accent)" : "var(--text-primary)",
              }}
            >
              Sunder
            </span>
            <span
              className="font-mono-num text-[10px] font-bold"
              style={{
                color: sundered ? "var(--emerald)" : "var(--text-accent-strong)",
              }}
            >
              +35%
            </span>
          </div>
          <div
            className="font-mono-num truncate text-[10px]"
            style={{ color: "var(--text-secondary)" }}
          >
            {sundered ? `${boss.sunderCharges}x active` : "Vanguard"}
          </div>
        </div>

        <div
          className="md3-pod min-w-0 px-2 py-1.5 sm:px-2.5"
          style={{
            backgroundColor: resonating ? "var(--emerald-soft)" : "var(--bg-pod)",
          }}
        >
          <div className="flex items-baseline justify-between gap-1">
            <span
              className="font-hud text-[11px] font-bold"
              style={{
                color: resonating ? "var(--text-accent)" : "var(--text-primary)",
              }}
            >
              Resonance
            </span>
            <span
              className="font-mono-num text-[10px] font-bold"
              style={{
                color: resonating ? "var(--emerald)" : "var(--text-accent-strong)",
              }}
            >
              +25%
            </span>
          </div>
          <div
            className="font-mono-num truncate text-[10px]"
            style={{ color: "var(--text-secondary)" }}
          >
            {resonating ? `${boss.resonanceCharges}x active` : "Arcanist"}
          </div>
        </div>

        <div
          className="md3-pod min-w-0 px-2 py-1.5 sm:px-2.5"
          style={{
            backgroundColor:
              executeRange || sundered || resonating
                ? "var(--emerald-soft)"
                : "var(--bg-pod)",
          }}
        >
          <div className="flex items-baseline justify-between gap-1">
            <span
              className="font-hud text-[11px] font-bold"
              style={{
                color:
                  executeRange || sundered || resonating
                    ? "var(--emerald)"
                    : "var(--text-primary)",
              }}
            >
              Execute
            </span>
            <span
              className="font-mono-num text-[10px] font-bold"
              style={{
                color:
                  executeRange || sundered || resonating
                    ? "var(--emerald)"
                    : "var(--text-accent-strong)",
              }}
            >
              2x
            </span>
          </div>
          <div
            className="font-mono-num truncate text-[10px]"
            style={{ color: "var(--text-secondary)" }}
          >
            {executeRange || sundered || resonating
              ? "Primed"
              : `HP <= ${enrageThreshold}%`}
          </div>
        </div>
      </div>

      {/* Zero-Scroll Inline Slim Adaptive DNA Strip */}
      <div
        className="md3-pod mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 py-1.5 text-[11px]"
        aria-label="Adaptive Boss DNA"
      >
        {!genome || !genome.active ? (
          <>
            <span
              className="font-hud font-bold"
              style={{ color: "var(--text-accent)" }}
            >
              DNA: Genesis Strain
            </span>
            <span
              className="font-mono-num text-[10px]"
              style={{ color: "var(--text-secondary)" }}
            >
              Recording Wave 1 attack meta
            </span>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="font-hud font-bold"
                style={{ color: "var(--text-accent)" }}
              >
                DNA: {genome.carapaceLabel}
                {typeof genome.generation === "number" ? ` (Gen #${genome.generation})` : ""}
              </span>
              {genome.lineageHash && (
                <span
                  className="font-mono-num text-[10px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  [{genome.lineageHash.slice(0, 8)}]
                </span>
              )}
              <span
                className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: "var(--danger-bg)",
                  color: "var(--danger-text)",
                }}
              >
                {classTitle(genome.resistClass)} -35%
              </span>
              <span
                className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: "var(--emerald-soft)",
                  color: "var(--emerald)",
                }}
              >
                {classTitle(genome.weakClass)} +35%
              </span>
            </div>
            <span
              className="font-mono-num text-[10px] font-semibold"
              style={{
                color:
                  genome.trait === "runic_dampener" && genome.shieldStacks > 0
                    ? "var(--gold-text)"
                    : "var(--text-secondary)",
              }}
            >
              {genome.traitLabel}
              {genome.trait === "runic_dampener"
                ? genome.shieldStacks > 0
                  ? ` (${genome.shieldStacks} Shields)`
                  : " (Broken)"
                : genome.trait === "apex_frenzy"
                ? ` (<=${genome.enrageThresholdPct}%)`
                : " (Special +25%)"}
            </span>
          </>
        )}
      </div>

      {/* Integrated Combat & Enlistment Dock Slot */}
      {children && (
        <div
          className="mt-2.5 pt-2.5"
          style={{ borderTop: "1px solid var(--divider)" }}
        >
          {children}
        </div>
      )}
    </section>
  );
}
