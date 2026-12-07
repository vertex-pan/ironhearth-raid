import { useEffect, useState } from "react";
import type { CursedAction, CursedRoom } from "../types/arena";
import {
  CURSED_ACTION_META,
  MIN_SALT_LENGTH,
  canonicalPreimage,
  computeCommitDigest,
  generateRandomSalt,
  loadSavedSecret,
  saveCursedSecret,
} from "../lib/cursedCrypto";
import { formatGnot } from "./BossStage";

interface CursedRaidPanelProps {
  rooms: CursedRoom[];
  chainHeight: number;
  actorAddress: string;
  isPractice: boolean;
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

function shortAddr(addr: string): string {
  if (addr.length <= 14) return addr;
  return `${addr.slice(0, 7)}...${addr.slice(-4)}`;
}

function phaseLabel(phase: string): { text: string; bg: string; fg: string } {
  switch (phase) {
    case "lobby":
      return { text: "LOBBY", bg: "var(--bg-icon-box)", fg: "var(--text-accent)" };
    case "commit":
      return { text: "COMMIT", bg: "var(--emerald-soft)", fg: "var(--emerald)" };
    case "reveal":
      return { text: "REVEAL", bg: "var(--gold-bg)", fg: "var(--gold-text)" };
    case "vote":
      return { text: "VOTE EXILE", bg: "var(--danger-bg)", fg: "var(--danger-text)" };
    case "settled_loyal":
      return { text: "LOYAL VICTORY", bg: "var(--emerald-soft)", fg: "var(--emerald)" };
    case "settled_cursed":
      return { text: "DARK PACT WIN", bg: "var(--danger-bg)", fg: "var(--danger-text)" };
    case "settled_refund":
      return { text: "REFUNDED", bg: "var(--gold-bg)", fg: "var(--gold-text)" };
    default:
      return { text: phase.toUpperCase(), bg: "var(--bg-pod)", fg: "var(--text-secondary)" };
  }
}

export function CursedRaidPanel({
  rooms,
  chainHeight,
  actorAddress,
  isPractice,
  busy,
  canTransact,
  v5Unavailable = false,
  onCreateRoom,
  onJoinRoom,
  onFillBots,
  onCancelRoom,
  onCommitAction,
  onRevealAction,
  onVoteExile,
  onResolveTimeout,
}: CursedRaidPanelProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<number>(rooms[0]?.id ?? 0);
  const [bossName, setBossName] = useState("Malakor the Pactbound");
  const [maxPlayers, setMaxPlayers] = useState(3);
  const [stakeGnot, setStakeGnot] = useState("0.5");
  const [formErr, setFormErr] = useState<string | null>(null);

  const [chosenAction, setChosenAction] = useState<CursedAction>("ward");
  const [saltInput, setSaltInput] = useState<string>(() => generateRandomSalt(6));
  const [digestPreview, setDigestPreview] = useState<string>("");
  const [showPreimage, setShowPreimage] = useState(false);

  const [revealAction, setRevealAction] = useState<CursedAction>("ward");
  const [revealSalt, setRevealSalt] = useState<string>("");

  const activeRoom =
    rooms.find((r) => r.id === selectedRoomId) || rooms[0] || null;
  const scope = isPractice ? "practice" : "onyx";
  const me = activeRoom?.players.find((p) => p.address === actorAddress) || null;
  const domain = activeRoom?.commitDomain || "";

  useEffect(() => {
    if (!activeRoom && rooms[0]) {
      setSelectedRoomId(rooms[0].id);
    } else if (activeRoom && activeRoom.id !== selectedRoomId) {
      setSelectedRoomId(activeRoom.id);
    }
  }, [activeRoom, rooms, selectedRoomId]);

  useEffect(() => {
    let cancelled = false;
    if (!activeRoom || activeRoom.phase !== "commit" || !actorAddress || !domain) {
      setDigestPreview("");
      return;
    }
    if (saltInput.length < MIN_SALT_LENGTH) {
      setDigestPreview("Salt must be at least 4 characters.");
      return;
    }
    void computeCommitDigest(domain, actorAddress, chosenAction, saltInput)
      .then((hex) => {
        if (!cancelled) setDigestPreview(hex);
      })
      .catch((err) => {
        if (!cancelled) {
          setDigestPreview(err instanceof Error ? err.message : "Digest error");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeRoom, actorAddress, domain, chosenAction, saltInput]);

  useEffect(() => {
    if (!activeRoom || activeRoom.phase !== "reveal" || !actorAddress) return;
    const saved = loadSavedSecret(scope, activeRoom.id, activeRoom.round, actorAddress);
    if (saved) {
      setRevealAction(saved.action);
      setRevealSalt(saved.salt);
    }
  }, [activeRoom?.id, activeRoom?.phase, activeRoom?.round, actorAddress, scope]);

  const preimageText =
    activeRoom && actorAddress && domain
      ? canonicalPreimage(domain, actorAddress, chosenAction, saltInput)
      : "";

  const isPhaseTimeoutReached = Boolean(
    activeRoom &&
      ((activeRoom.phase === "lobby" && chainHeight > activeRoom.lobbyDeadline) ||
        (activeRoom.phase === "commit" && chainHeight > activeRoom.commitDeadline) ||
        (activeRoom.phase === "reveal" && chainHeight > activeRoom.revealDeadline) ||
        (activeRoom.phase === "vote" && chainHeight > activeRoom.voteDeadline))
  );

  return (
    <div className="space-y-2.5">
      {v5Unavailable && (
        <div
          className="rounded-xl px-3 py-2 text-[11px]"
          style={{
            backgroundColor: "var(--gold-bg)",
            color: "var(--gold-text)",
          }}
        >
          Deployed Onyx realm is running v1. Deploy v5.0 via{" "}
          <span className="font-mono-num font-bold">scripts/deploy-stack-onyx.ps1</span>{" "}
          to enable live Cursed Raid &amp; commit-reveal on-chain, or test immediately in Practice Arena.
        </div>
      )}

      {/* Create Room Card */}
      <form
        className="md3-pod space-y-2 p-2.5 text-xs"
        onSubmit={(e) => {
          e.preventDefault();
          const stakeNum = Number(stakeGnot);
          const stakeUgnot = Math.round(stakeNum * 1_000_000);
          if (!Number.isFinite(stakeNum) || stakeUgnot < 500_000) {
            setFormErr("Minimum Cursed Raid stake is 0.50 GNOT.");
            return;
          }
          setFormErr(null);
          onCreateRoom(bossName.trim() || "Hollow Pactfiend", maxPlayers, stakeUgnot);
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-hud font-bold" style={{ color: "var(--text-primary)" }}>
              Cursed Raid: Dark Pact
            </div>
            <div className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
              Hidden SHA-256 actions (Strike / Ward / Betray) + majority exile.
            </div>
          </div>
          <span
            className="font-mono-num rounded px-2 py-0.5 text-[10px] font-bold"
            style={{
              backgroundColor: "var(--bg-icon-box)",
              color: "var(--text-accent)",
            }}
          >
            ironhearth:cr:v1
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="sr-only" htmlFor="cursed-boss-name">
              Cursed Boss Name
            </label>
            <input
              id="cursed-boss-name"
              type="text"
              maxLength={26}
              value={bossName}
              onChange={(e) => setBossName(e.target.value)}
              placeholder="Room Boss Name"
              className="min-h-[44px] w-full rounded-xl px-2.5 text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-card-start)",
                color: "var(--text-primary)",
                border: "1px solid var(--divider)",
              }}
            />
          </div>

          <div className="sm:col-span-3">
            <label className="sr-only" htmlFor="cursed-max-players">
              Room Seats
            </label>
            <select
              id="cursed-max-players"
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(Number(e.target.value))}
              className="min-h-[44px] w-full rounded-xl px-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--bg-card-start)",
                color: "var(--text-primary)",
                border: "1px solid var(--divider)",
              }}
            >
              <option value={3}>3 Raiders</option>
              <option value={4}>4 Raiders</option>
              <option value={5}>5 Raiders</option>
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="sr-only" htmlFor="cursed-stake-input">
              Entry Stake in GNOT
            </label>
            <div
              className="flex min-h-[44px] items-center rounded-xl px-2.5"
              style={{
                backgroundColor: "var(--bg-card-start)",
                border: "1px solid var(--divider)",
              }}
            >
              <input
                id="cursed-stake-input"
                type="number"
                min="0.5"
                step="0.1"
                value={stakeGnot}
                onChange={(e) => setStakeGnot(e.target.value)}
                className="w-full bg-transparent font-mono-num text-xs focus:outline-none"
                style={{ color: "var(--text-primary)" }}
              />
              <span
                className="font-mono-num text-[10px] font-bold"
                style={{ color: "var(--gold-strong)" }}
              >
                GNOT
              </span>
            </div>
          </div>
        </div>

        {formErr && (
          <p className="text-[11px] font-medium" style={{ color: "var(--danger-text)" }}>
            {formErr}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !canTransact || v5Unavailable}
          className="cta-emerald min-h-[44px] w-full rounded-xl px-3 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-45"
        >
          Open Cursed Room ({stakeGnot || "0.5"} GNOT Stake)
        </button>
      </form>

      {/* Room Switcher */}
      {rooms.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Cursed Rooms">
          {rooms.map((r) => {
            const active = r.id === activeRoom?.id;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedRoomId(r.id)}
                className="min-h-[44px] rounded-xl px-2.5 py-1 text-xs font-bold transition-colors"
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
                #{r.id} {r.bossName.slice(0, 14)}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Room View */}
      {!activeRoom ? (
        <div className="md3-pod p-3 text-center text-xs" style={{ color: "var(--text-secondary)" }}>
          No active Cursed Raid rooms yet. Open a room above to test SHA-256 commit-reveal gameplay.
        </div>
      ) : (
        <div className="md3-pod space-y-2.5 p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="font-mono-num rounded px-1.5 py-0.5 text-[10px] font-bold"
                  style={{
                    backgroundColor: phaseLabel(activeRoom.phase).bg,
                    color: phaseLabel(activeRoom.phase).fg,
                  }}
                >
                  {phaseLabel(activeRoom.phase).text}
                </span>
                <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                  Room #{activeRoom.id}: {activeRoom.bossName}
                </span>
              </div>
              <div
                className="mt-0.5 font-mono-num text-[11px]"
                style={{ color: "var(--text-secondary)" }}
              >
                Round {activeRoom.round}/3 | Pool {formatGnot(activeRoom.poolUgnot)} GNOT | Slashed{" "}
                {formatGnot(activeRoom.slashPoolUgnot)}
              </div>
            </div>

            <div className="text-right font-mono-num text-[11px]">
              <div style={{ color: "var(--text-secondary)" }}>Boss HP</div>
              <div className="font-bold" style={{ color: "var(--text-primary)" }}>
                {activeRoom.bossHp} / {activeRoom.bossMaxHp}
              </div>
            </div>
          </div>

          {/* Cursed Boss HP Bar */}
          <div
            className="h-2 w-full overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--bg-card-start)" }}
          >
            <div
              className="hp-live-fill h-full rounded-full"
              style={{
                width: `${
                  activeRoom.bossMaxHp > 0
                    ? Math.round((activeRoom.bossHp * 100) / activeRoom.bossMaxHp)
                    : 0
                }%`,
                background: "linear-gradient(90deg, #b45309, #10b981)",
              }}
            />
          </div>

          {activeRoom.outcomeSummary && (
            <div
              className="rounded-xl px-2.5 py-2 text-[11px] font-semibold"
              style={{
                backgroundColor: "var(--gold-bg)",
                color: "var(--gold-text)",
              }}
            >
              {activeRoom.outcomeSummary}
            </div>
          )}

          {/* Player Roster */}
          <ul className="space-y-1.5">
            {activeRoom.players.map((p) => {
              const isSelf = p.address === actorAddress;
              return (
                <li
                  key={p.address}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-[11px]"
                  style={{
                    backgroundColor: "var(--bg-card-start)",
                    border: isSelf ? "1px solid var(--emerald)" : "1px solid var(--divider)",
                    opacity: p.alive ? 1 : 0.65,
                  }}
                >
                  <div className="min-w-0">
                    <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                      {p.callsign}
                    </span>{" "}
                    <span className="font-mono-num text-[10px]" style={{ color: "var(--text-secondary)" }}>
                      ({shortAddr(p.address)})
                    </span>
                    <div className="font-mono-num text-[10px]" style={{ color: "var(--text-secondary)" }}>
                      Stake {formatGnot(p.stakeUgnot)} | Loyal {p.loyalDamage} DMG
                      {p.darkPactEarned > 0 ? ` | Pact +${formatGnot(p.darkPactEarned)}` : ""}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 font-mono-num text-[10px] font-bold">
                    {p.exiled && (
                      <span
                        className="rounded px-1.5 py-0.5"
                        style={{ backgroundColor: "var(--danger-bg)", color: "var(--danger-text)" }}
                      >
                        EXILED
                      </span>
                    )}
                    {p.corruption > 0 && !p.exiled && (
                      <span
                        className="rounded px-1.5 py-0.5"
                        style={{ backgroundColor: "var(--danger-bg)", color: "var(--danger-text)" }}
                      >
                        CORRUPT x{p.corruption}
                      </span>
                    )}
                    {p.revealed && p.lastAction ? (
                      <span
                        className="rounded px-1.5 py-0.5 uppercase"
                        style={{
                          backgroundColor:
                            p.lastAction === "betray" ? "var(--danger-bg)" : "var(--emerald-soft)",
                          color:
                            p.lastAction === "betray" ? "var(--danger-text)" : "var(--emerald)",
                        }}
                      >
                        {p.lastAction}
                      </span>
                    ) : p.committed ? (
                      <span
                        className="rounded px-1.5 py-0.5"
                        style={{ backgroundColor: "var(--gold-bg)", color: "var(--gold-text)" }}
                      >
                        SEALED
                      </span>
                    ) : (
                      <span
                        className="rounded px-1.5 py-0.5"
                        style={{ backgroundColor: "var(--bg-pod)", color: "var(--text-secondary)" }}
                      >
                        {p.alive ? "WAIT" : "OUT"}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Phase Action Dock */}
          {activeRoom.phase === "lobby" && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {isPractice && onFillBots ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onFillBots(activeRoom.id)}
                  className="cta-emerald min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold"
                >
                  Fill AI Allies &amp; Start Round 1
                </button>
              ) : (
                !me && (
                  <button
                    type="button"
                    disabled={busy || !canTransact}
                    onClick={() => onJoinRoom(activeRoom.id, activeRoom.entryStakeUgnot)}
                    className="cta-emerald min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-45"
                  >
                    Join Room ({formatGnot(activeRoom.entryStakeUgnot)} GNOT)
                  </button>
                )
              )}
              {me && activeRoom.host === actorAddress && (
                <button
                  type="button"
                  disabled={busy || !canTransact}
                  onClick={() => onCancelRoom(activeRoom.id)}
                  className="min-h-[44px] rounded-xl px-3 py-2 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--danger-bg)",
                    color: "var(--danger-text)",
                  }}
                >
                  Cancel Lobby &amp; Refund
                </button>
              )}
            </div>
          )}

          {activeRoom.phase === "commit" && me && me.alive && !me.committed && (
            <div className="space-y-2 rounded-xl p-2.5" style={{ backgroundColor: "var(--bg-card-start)" }}>
              <div className="font-hud text-[11px] font-bold uppercase" style={{ color: "var(--text-accent)" }}>
                1. Seal Secret Move (Domain: {activeRoom.commitDomain})
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["strike", "ward", "betray"] as CursedAction[]).map((act) => {
                  const selected = chosenAction === act;
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() => setChosenAction(act)}
                      className="min-h-[44px] rounded-xl px-2 py-1.5 text-xs font-bold transition-colors"
                      style={
                        selected
                          ? {
                              backgroundColor:
                                act === "betray" ? "var(--danger-bg)" : "var(--emerald-soft)",
                              color: act === "betray" ? "var(--danger-text)" : "var(--emerald)",
                              boxShadow:
                                act === "betray"
                                  ? "inset 0 0 0 1.5px var(--danger-text)"
                                  : "inset 0 0 0 1.5px var(--emerald)",
                            }
                          : {
                              backgroundColor: "var(--bg-pod)",
                              color: "var(--text-secondary)",
                            }
                      }
                    >
                      {CURSED_ACTION_META[act].short}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {CURSED_ACTION_META[chosenAction].effect}
              </p>

              <div className="flex gap-1.5">
                <label className="sr-only" htmlFor="cursed-salt-input">
                  Commit Secret Salt
                </label>
                <input
                  id="cursed-salt-input"
                  type="text"
                  value={saltInput}
                  onChange={(e) => setSaltInput(e.target.value)}
                  placeholder="Secret salt (min 4 chars)"
                  className="min-h-[44px] min-w-0 flex-1 rounded-xl px-2.5 font-mono-num text-xs"
                  style={{
                    backgroundColor: "var(--bg-pod)",
                    color: "var(--text-primary)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setSaltInput(generateRandomSalt(6))}
                  className="min-h-[44px] shrink-0 rounded-xl px-2.5 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--bg-icon-box)",
                    color: "var(--text-accent)",
                  }}
                >
                  Roll Salt
                </button>
              </div>

              <div className="rounded-lg p-2 font-mono-num text-[10px]" style={{ backgroundColor: "var(--bg-pod)" }}>
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: "var(--text-secondary)" }}>SHA-256 Digest:</span>
                  <button
                    type="button"
                    onClick={() => setShowPreimage((v) => !v)}
                    className="min-h-[44px] px-1 text-[10px] font-bold underline"
                    style={{ color: "var(--text-accent)" }}
                  >
                    {showPreimage ? "Hide Preimage" : "Show Preimage"}
                  </button>
                </div>
                <div className="break-all font-bold" style={{ color: "var(--emerald)" }}>
                  {digestPreview || "..."}
                </div>
                {showPreimage && (
                  <div className="mt-1 break-all" style={{ color: "var(--text-secondary)" }}>
                    {preimageText}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={busy || !canTransact || !/^[0-9a-f]{64}$/.test(digestPreview)}
                onClick={() => {
                  saveCursedSecret(scope, activeRoom.id, activeRoom.round, actorAddress, {
                    action: chosenAction,
                    salt: saltInput,
                    digest: digestPreview,
                    domain: activeRoom.commitDomain,
                    savedAt: Date.now(),
                  });
                  onCommitAction(activeRoom.id, chosenAction, saltInput, digestPreview);
                }}
                className="cta-emerald min-h-[44px] w-full rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-45"
              >
                Commit Sealed Digest ({CURSED_ACTION_META[chosenAction].short})
              </button>
            </div>
          )}

          {activeRoom.phase === "reveal" && me && me.alive && !me.revealed && (
            <div className="space-y-2 rounded-xl p-2.5" style={{ backgroundColor: "var(--bg-card-start)" }}>
              <div className="font-hud text-[11px] font-bold uppercase" style={{ color: "var(--gold-strong)" }}>
                2. Reveal Committed Move ({activeRoom.commitDomain})
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="sr-only" htmlFor="cursed-reveal-action">
                    Reveal Action
                  </label>
                  <select
                    id="cursed-reveal-action"
                    value={revealAction}
                    onChange={(e) => setRevealAction(e.target.value as CursedAction)}
                    className="min-h-[44px] w-full rounded-xl px-2.5 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--bg-pod)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <option value="strike">Strike (140 DMG)</option>
                    <option value="ward">Ward (80 DMG + Trap)</option>
                    <option value="betray">Betray (Dark Pact)</option>
                  </select>
                </div>
                <div>
                  <label className="sr-only" htmlFor="cursed-reveal-salt">
                    Reveal Salt
                  </label>
                  <input
                    id="cursed-reveal-salt"
                    type="text"
                    value={revealSalt}
                    onChange={(e) => setRevealSalt(e.target.value)}
                    placeholder="Saved commit salt"
                    className="min-h-[44px] w-full rounded-xl px-2.5 font-mono-num text-xs"
                    style={{
                      backgroundColor: "var(--bg-pod)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={busy || !canTransact || revealSalt.length < MIN_SALT_LENGTH}
                onClick={() => onRevealAction(activeRoom.id, revealAction, revealSalt)}
                className="cta-emerald min-h-[44px] w-full rounded-xl px-3 py-2 text-xs font-bold disabled:opacity-45"
              >
                Verify &amp; Reveal Move
              </button>
            </div>
          )}

          {activeRoom.phase === "vote" && me && me.alive && (
            <div className="space-y-2 rounded-xl p-2.5" style={{ backgroundColor: "var(--bg-card-start)" }}>
              <div className="font-hud text-[11px] font-bold uppercase" style={{ color: "var(--danger-text)" }}>
                3. Tribunal Vote (Majority Exile)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeRoom.players
                  .filter((p) => p.alive)
                  .map((p) => (
                    <button
                      key={p.address}
                      type="button"
                      disabled={busy || !canTransact}
                      onClick={() => onVoteExile(activeRoom.id, p.address)}
                      className="min-h-[44px] rounded-xl px-2.5 py-1.5 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--danger-bg)",
                        color: "var(--danger-text)",
                      }}
                    >
                      Exile {p.callsign}
                    </button>
                  ))}
                <button
                  type="button"
                  disabled={busy || !canTransact}
                  onClick={() => onVoteExile(activeRoom.id, "skip")}
                  className="min-h-[44px] rounded-xl px-3 py-1.5 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--bg-icon-box)",
                    color: "var(--text-accent)",
                  }}
                >
                  Skip Exile
                </button>
              </div>
            </div>
          )}

          {!isPractice && onResolveTimeout && isPhaseTimeoutReached && (
            <button
              type="button"
              disabled={busy || !canTransact}
              onClick={() => onResolveTimeout(activeRoom.id)}
              className="min-h-[44px] w-full rounded-xl px-3 py-2 text-xs font-bold"
              style={{
                backgroundColor: "var(--gold-bg)",
                color: "var(--gold-text)",
              }}
            >
              Resolve Expired Timeout (Permissionless Keeper)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
