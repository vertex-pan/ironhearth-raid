import { useEffect, useState } from "react";
import type { BossGenome, ClassID, RaiderProfile } from "../types/arena";
import { CLASS_CONFIG } from "../lib/practiceEngine";
import { ClassWeaponEmblem, RelicEmblem } from "./BossArtwork";

interface ClassDeckProps {
  selectedClass: ClassID;
  onSelectClass: (c: ClassID) => void;
  raider: RaiderProfile | null;
  genome?: BossGenome;
  isCustomBoss?: boolean;
  isOwnCustomBoss?: boolean;
  busy: boolean;
  isPractice: boolean;
  walletConnected: boolean;
  embedded?: boolean;
  onEnlist: (classId: ClassID, callsign: string) => void;
  onStrike: () => void;
  onSpecial: () => void;
  onAllyCombo: () => void;
  onSimulateRaiderSiege?: () => void;
  onAdvanceSiegeTimeout?: () => void;
  onOpenWalletGuide?: () => void;
  onSwitchPractice?: () => void;
}

export function ClassDeck({
  selectedClass,
  onSelectClass,
  raider,
  genome,
  isCustomBoss = false,
  isOwnCustomBoss = false,
  busy,
  isPractice,
  walletConnected,
  embedded = false,
  onEnlist,
  onStrike,
  onSpecial,
  onAllyCombo,
  onSimulateRaiderSiege,
  onAdvanceSiegeTimeout,
  onOpenWalletGuide,
  onSwitchPractice,
}: ClassDeckProps) {
  const [callsign, setCallsign] = useState(raider?.callsign || "IronRaider");
  const [editingClass, setEditingClass] = useState(false);

  useEffect(() => {
    if (raider?.callsign) {
      setCallsign(raider.callsign);
    }
  }, [raider?.callsign]);

  const canTransact = isPractice || walletConnected;
  const showSetup = !raider || editingClass;

  const activeSpec = CLASS_CONFIG[raider?.classId || selectedClass];
  const draftSpec = CLASS_CONFIG[selectedClass];
  const strikeCooldown = raider?.strikeCooldown ?? 0;
  const specialCooldown = raider?.specialCooldown ?? 0;
  const xpIntoLevel = raider ? raider.xp % 250 : 0;
  const xpPercent = Math.min(100, Math.round((xpIntoLevel / 250) * 100));

  const wrapperClass = embedded ? "" : "md3-card p-3.5 sm:p-4";

  return (
    <div
      className={wrapperClass}
      role="region"
      aria-label="Class Enlistment and Combat Deck"
    >
      {showSetup ? (
        <div className="space-y-2">
          {/* 3-Pill Inline Segmented Class Selector (>= 44px, 8px spacing) */}
          <div
            className="grid grid-cols-3 gap-2"
            role="group"
            aria-label="Choose Your Tavern Class"
          >
            {(["vanguard", "arcanist", "rogue"] as ClassID[]).map((cid) => {
              const spec = CLASS_CONFIG[cid];
              const selected = selectedClass === cid;
              const isWeak = Boolean(genome?.active && genome.weakClass === cid);
              const isResist = Boolean(
                genome?.active && genome.resistClass === cid
              );
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => onSelectClass(cid)}
                  className="md3-pod flex min-h-[44px] min-w-0 items-center justify-center gap-1 px-2 py-1.5 text-xs font-bold transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: selected
                      ? "var(--emerald-soft)"
                      : "var(--bg-pod)",
                    boxShadow: selected
                      ? "inset 0 0 0 2px var(--emerald)"
                      : "none",
                    color: selected
                      ? "var(--text-accent)"
                      : "var(--text-primary)",
                  }}
                >
                  <ClassWeaponEmblem classId={cid} className="h-4 w-4 shrink-0" />
                  <span className="truncate">{spec.name}</span>
                  {(isWeak || isResist) && (
                    <span
                      className="font-mono-num shrink-0 rounded px-1 py-0.5 text-[9px] font-bold"
                      style={{
                        backgroundColor: isWeak
                          ? "var(--emerald-soft)"
                          : "var(--danger-bg)",
                        color: isWeak
                          ? "var(--emerald)"
                          : "var(--danger-text)",
                      }}
                    >
                      {isWeak ? "+35%" : "-35%"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 1-Line Synergy & Stats Preview */}
          <div
            className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 rounded-lg px-2.5 py-1.5 text-[11px]"
            style={{ backgroundColor: "var(--bg-pod)" }}
          >
            <span className="min-w-0 truncate" style={{ color: "var(--text-secondary)" }}>
              <strong style={{ color: "var(--text-primary)" }}>
                {draftSpec.specialName}:
              </strong>{" "}
              {draftSpec.synergyRule}
            </span>
            <span
              className="font-mono-num shrink-0 font-semibold"
              style={{ color: "var(--text-accent-strong)" }}
            >
              Strike {draftSpec.baseDamage} | Special {draftSpec.specialDamage}
            </span>
          </div>

          {/* Single-Row Callsign + Enlist / Switch Form */}
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onEnlist(selectedClass, callsign);
              setEditingClass(false);
            }}
          >
            <label className="sr-only" htmlFor="callsign-input">
              Raider Callsign
            </label>
            <input
              id="callsign-input"
              type="text"
              maxLength={24}
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              placeholder="Your Callsign"
              className="md3-pod min-h-[44px] min-w-0 flex-1 px-3 text-xs sm:text-sm"
              style={{ color: "var(--text-primary)" }}
            />
            {raider && (
              <button
                type="button"
                onClick={() => setEditingClass(false)}
                className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl px-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-pod)",
                  color: "var(--text-secondary)",
                }}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={busy || !canTransact}
              className="cta-emerald min-h-[44px] shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              {raider
                ? `Switch: ${draftSpec.name}`
                : `Enlist: ${draftSpec.name}`}
            </button>
          </form>
        </div>
      ) : (
        <div>
          {/* Responsive Raider Identity + Utility Controls (stacked cleanly on mobile, inline on sm+) */}
          <div
            className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
            aria-label="Active Raider Summary"
          >
            <div className="md3-pod flex min-w-0 items-center justify-between gap-2.5 px-2.5 py-2 sm:bg-transparent sm:p-0">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="md3-icon-box flex h-9 w-9 shrink-0 items-center justify-center">
                  <ClassWeaponEmblem classId={raider.classId} className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="truncate text-xs font-bold sm:text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {raider.callsign}
                    </span>
                    <span
                      className="font-hud shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold"
                      style={{
                        backgroundColor: "var(--emerald-soft)",
                        color: "var(--text-accent)",
                      }}
                    >
                      LV.{raider.level || 1} {CLASS_CONFIG[raider.classId].name}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div
                      className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--bg-icon-box)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${xpPercent}%`,
                          backgroundColor: "var(--emerald)",
                        }}
                      />
                    </div>
                    <span
                      className="font-mono-num whitespace-nowrap text-[11px]"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {raider.totalDamage.toLocaleString()} DMG
                    </span>
                    {raider.relics && raider.relics.length > 0 && (
                      <span
                        className="font-hud inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: "var(--gold-bg)",
                          color: "var(--gold-text)",
                        }}
                        title={raider.relics.join(", ")}
                      >
                        <RelicEmblem name={raider.relics[raider.relics.length - 1]} />
                        {raider.relics.length}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div
              className={
                isPractice
                  ? "grid grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0"
                  : "flex sm:shrink-0"
              }
            >
              {isPractice && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onAllyCombo}
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--bg-icon-box)",
                    color: "var(--text-accent)",
                  }}
                >
                  Ally Combo
                </button>
              )}
              <button
                type="button"
                onClick={() => setEditingClass(true)}
                aria-label="Switch Raider Class"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-initial"
                style={{
                  backgroundColor: "var(--bg-pod)",
                  color: "var(--text-primary)",
                }}
              >
                Switch Class
              </button>
            </div>
          </div>

          {/* 2-Column Side-by-Side Skill Deck on All Viewports (or Architect Siege Controls when defending own Custom Boss) */}
          {isCustomBoss && isOwnCustomBoss ? (
            <div className="mt-2 space-y-1.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busy || !isPractice || !onSimulateRaiderSiege}
                  onClick={onSimulateRaiderSiege}
                  className="md3-pod min-h-[52px] min-w-0 px-2.5 py-2 text-left transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="truncate text-xs font-bold sm:text-sm"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Simulate Raider Hit
                    </span>
                    <span
                      className="font-mono-num shrink-0 text-[11px] font-bold"
                      style={{ color: "var(--gold-strong)" }}
                    >
                      +0.10
                    </span>
                  </div>
                  <div
                    className="mt-0.5 truncate text-[10px] sm:text-[11px]"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    AI attacker pays 0.10 GNOT tribute
                  </div>
                </button>

                <button
                  type="button"
                  disabled={busy || !isPractice || !onAdvanceSiegeTimeout}
                  onClick={onAdvanceSiegeTimeout}
                  className="cta-emerald min-h-[52px] min-w-0 rounded-xl px-2.5 py-2 text-left transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold sm:text-sm">
                      Advance +40 Blk
                    </span>
                    <span className="font-mono-num shrink-0 text-[11px] font-bold">
                      Win Pot
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[10px] opacity-90 sm:text-[11px]">
                    Claim stake + tributes on timeout
                  </div>
                </button>
              </div>
              {!isPractice && (
                <p className="text-[11px]" style={{ color: "var(--gold-strong)" }}>
                  Your Custom Boss is under community siege. Other wallets pay 0.10 GNOT tribute per hit.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy || !canTransact || !raider || strikeCooldown > 0}
                onClick={onStrike}
                className="md3-pod min-h-[52px] min-w-0 px-2.5 py-2 text-left transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="text-xs font-bold sm:text-sm"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Basic Strike
                  </span>
                  <span
                    className="font-mono-num shrink-0 whitespace-nowrap text-[11px] font-bold"
                    style={{ color: "var(--emerald)" }}
                  >
                    {strikeCooldown > 0
                      ? `CD ${strikeCooldown}`
                      : `${activeSpec.baseDamage} DMG`}
                  </span>
                </div>
                <div
                  className="mt-0.5 truncate text-[10px] sm:text-[11px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {isCustomBoss
                    ? "0.10 GNOT Siege Tribute | 3-blk CD"
                    : genome?.active &&
                      genome.trait === "runic_dampener" &&
                      genome.shieldStacks > 0
                    ? `Crack +30% | Breaks 1 shield (${genome.shieldStacks} left)`
                    : genome?.active && genome.trait === "hardened_hide"
                    ? "Hardened -20% | 3-blk CD"
                    : "3-blk CD, consumes debuffs"}
                </div>
              </button>

              <button
                type="button"
                disabled={busy || !canTransact || !raider || specialCooldown > 0}
                onClick={onSpecial}
                className="cta-emerald min-h-[52px] min-w-0 rounded-xl px-2.5 py-2 text-left transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:px-3"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold sm:text-sm">
                    {activeSpec.specialName}
                  </span>
                  <span className="font-mono-num shrink-0 whitespace-nowrap text-[11px] font-bold">
                    {specialCooldown > 0
                      ? `CD ${specialCooldown}`
                      : `${activeSpec.specialDamage}+ DMG`}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-[10px] opacity-90 sm:text-[11px]">
                  {isCustomBoss
                    ? "0.10 GNOT Siege Tribute | Synergy"
                    : genome?.active &&
                      genome.trait === "runic_dampener" &&
                      genome.shieldStacks > 0
                    ? "Dampened -25% until shield breaks"
                    : genome?.active && genome.trait === "hardened_hide"
                    ? "Piercing +25% | Chains synergy"
                    : "6-blk CD, chains synergy"}
                </div>
              </button>
            </div>
          )}
        </div>
      )}

      {!isPractice && !walletConnected && (
        <div
          className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium"
          style={{ color: "var(--text-accent-strong)" }}
        >
          <span>Connect Adena to sign on Onyx Live.</span>
          {onOpenWalletGuide && (
            <button
              type="button"
              onClick={onOpenWalletGuide}
              className="underline"
              style={{ color: "var(--gold-text)" }}
            >
              Wallet / Mobile guide
            </button>
          )}
          {onSwitchPractice && (
            <button
              type="button"
              onClick={onSwitchPractice}
              className="underline"
              style={{ color: "var(--text-accent)" }}
            >
              Switch to Practice
            </button>
          )}
        </div>
      )}
    </div>
  );
}
