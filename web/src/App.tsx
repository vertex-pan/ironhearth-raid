import { useCallback, useEffect, useState } from "react";
import { AnvilShieldLogo } from "./components/BossArtwork";
import { BossStage } from "./components/BossStage";
import { ClassDeck } from "./components/ClassDeck";
import { BountyVault } from "./components/BountyVault";
import { RaidFeed } from "./components/RaidFeed";
import { MobileNav } from "./components/MobileNav";
import { MobileWalletGuide } from "./components/MobileWalletGuide";
import {
  DEFAULT_REALM_PATH,
  DEFAULT_RPC_URL,
  fetchArenaState,
  fetchCursedRooms,
  fetchGnowebRender,
  fetchPlugins,
  fetchRaiderState,
  fetchVaultAudit,
} from "./lib/gnoRpc";
import {
  connectAdena,
  isAdenaInstalled,
  txCancelCursedRoom,
  txClaimBossVictory,
  txClaimBounty,
  txCommitCursedAction,
  txCreateCursedRoom,
  txEnlist,
  txForgeCustomBoss,
  txFundBounty,
  txJoinCursedRoom,
  txResolveCursedTimeout,
  txRevealCursedAction,
  txSpawnPluginBoss,
  txSpecialStrike,
  txStrike,
  txVoteExile,
} from "./lib/adena";
import {
  PRACTICE_PLAYER_ADDR,
  SIEGE_TRIBUTE_UGNOT,
  createInitialPracticeState,
  practiceAllyCombo,
  practiceAttack,
  practiceClaimBossVictory,
  practiceClaimBounty,
  practiceEnlist,
  practiceForgeCustomBoss,
  practiceFundBounty,
  practiceJumpWave,
  practiceSimulateRaiderSiege,
  practiceSpawnPluginBoss,
} from "./lib/practiceEngine";
import {
  INITIAL_PRACTICE_PLUGINS,
  computePracticeVaultAudit,
  practiceCancelCursedRoom,
  practiceCommitCursedAction,
  practiceCreateCursedRoom,
  practiceFillCursedBots,
  practiceRevealCursedAction,
  practiceVoteExile,
  type PracticeCursedInternal,
} from "./lib/practiceV5";
import { MAX_WAVES, getBossBlueprint } from "./lib/bossRoster";
import { soundFX } from "./lib/sound";
import type {
  ArenaState,
  ClassID,
  CursedAction,
  CursedRoom,
  FloatingPopup,
  ForgeBossInput,
  MobileTab,
  RaiderProfile,
  RegisteredPlugin,
  ThemeMode,
  VaultAuditSnapshot,
} from "./types/arena";

const REALM_STORAGE_KEY = "ironhearth_realm_path";
const THEME_STORAGE_KEY = "ironhearth_theme_mode";

function TelemetryStrip({ arena }: { arena: ArenaState }) {
  const tiles = [
    { label: "Wave", value: `#${arena.boss.wave}/${MAX_WAVES}` },
    { label: "Strikes", value: arena.boss.totalStrikes.toLocaleString() },
    { label: "Slain", value: arena.totalBossesSlain.toLocaleString() },
    { label: "Raiders", value: arena.raidersCount.toLocaleString() },
  ];
  return (
    <div
      className="md3-card grid grid-cols-2 gap-2 px-3 py-2 sm:grid-cols-4"
      aria-label="Raid Telemetry"
    >
      {tiles.map((t) => (
        <div
          key={t.label}
          className="md3-pod flex items-baseline justify-between gap-1.5 px-2.5 py-1.5"
        >
          <span
            className="text-[11px] font-semibold"
            style={{ color: "var(--text-secondary)" }}
          >
            {t.label}
          </span>
          <span
            className="font-hud text-sm font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            {t.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  const [mobileTab, setMobileTab] = useState<MobileTab>("raid");
  const [mode, setMode] = useState<"practice" | "onyx">("practice");
  const [realmPath, setRealmPath] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(REALM_STORAGE_KEY);
      if (
        saved &&
        saved !== "gno.land/r/demo/ironhearth" &&
        saved !== "gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth"
      ) {
        return saved;
      }
      return DEFAULT_REALM_PATH;
    } catch {
      return DEFAULT_REALM_PATH;
    }
  });
  const [rpcUrl] = useState<string>(DEFAULT_RPC_URL);

  const [practiceArena, setPracticeArena] = useState<ArenaState>(() =>
    createInitialPracticeState()
  );
  const [practiceCursedRooms, setPracticeCursedRooms] = useState<
    PracticeCursedInternal[]
  >([]);
  const [practicePlugins, setPracticePlugins] = useState<RegisteredPlugin[]>(
    () => INITIAL_PRACTICE_PLUGINS
  );

  const [onyxArena, setOnyxArena] = useState<ArenaState | null>(null);
  const [onyxRaider, setOnyxRaider] = useState<RaiderProfile | null>(null);
  const [onyxCursedRooms, setOnyxCursedRooms] = useState<CursedRoom[]>([]);
  const [onyxPlugins, setOnyxPlugins] = useState<RegisteredPlugin[]>([]);
  const [onyxAudit, setOnyxAudit] = useState<VaultAuditSnapshot | null>(null);
  const [onyxV5Unavailable, setOnyxV5Unavailable] = useState(false);

  const [walletAddr, setWalletAddr] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassID>("vanguard");
  const [muted, setMuted] = useState<boolean>(() => soundFX.isMuted());

  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [gnowebMarkdown, setGnowebMarkdown] = useState("");
  const [gnowebLoading, setGnowebLoading] = useState(false);
  const [gnowebError, setGnowebError] = useState<string | null>(null);

  const [configOpen, setConfigOpen] = useState(false);
  const [realmDraft, setRealmDraft] = useState(realmPath);

  const [shakeKey, setShakeKey] = useState(0);
  const [slashKey, setSlashKey] = useState(0);
  const [popups, setPopups] = useState<FloatingPopup[]>([]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures.
    }
  }, [theme]);

  const pushPopup = useCallback(
    (damage: number, crit: boolean, label: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setPopups((prev) => [...prev.slice(-4), { id, damage, crit, label }]);
      setTimeout(() => {
        setPopups((prev) => prev.filter((item) => item.id !== id));
      }, 1100);
    },
    []
  );

  const loadOnyxState = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const state = await fetchArenaState(rpcUrl, realmPath);
      setOnyxArena(state);
      if (walletAddr) {
        const rRes = await fetchRaiderState(rpcUrl, realmPath, walletAddr);
        setOnyxRaider(rRes.raider);
      }

      const [roomsRes, pluginsRes, auditRes] = await Promise.allSettled([
        fetchCursedRooms(rpcUrl, realmPath),
        fetchPlugins(rpcUrl, realmPath),
        fetchVaultAudit(rpcUrl, realmPath),
      ]);
      if (
        roomsRes.status === "fulfilled" &&
        pluginsRes.status === "fulfilled" &&
        auditRes.status === "fulfilled"
      ) {
        setOnyxCursedRooms(roomsRes.value);
        setOnyxPlugins(pluginsRes.value);
        setOnyxAudit(auditRes.value);
        setOnyxV5Unavailable(false);
      } else {
        setOnyxCursedRooms([]);
        setOnyxPlugins([]);
        setOnyxAudit(null);
        setOnyxV5Unavailable(true);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Onyx RPC could not load "${realmPath}": ${err.message}. Verify the deployed realm path in Settings or switch to Practice Arena.`
          : "Unable to reach Onyx RPC."
      );
    } finally {
      setLoading(false);
    }
  }, [rpcUrl, realmPath, walletAddr]);

  useEffect(() => {
    if (mode === "onyx") {
      void loadOnyxState();
    }
  }, [mode, loadOnyxState]);

  useEffect(() => {
    if (!configOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfigOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [configOpen]);

  useEffect(() => {
    if (!statusMsg) return;
    const timer = setTimeout(() => {
      setStatusMsg(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [statusMsg]);

  const activeArena =
    mode === "onyx" && onyxArena ? onyxArena : practiceArena;

  const activeRaider: RaiderProfile | null =
    mode === "onyx"
      ? onyxRaider
      : practiceArena.leaderboard.find(
          (r) => r.address === PRACTICE_PLAYER_ADDR
        ) || null;

  const handleToggleTheme = () => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  };

  const handleToggleMute = () => {
    const next = !muted;
    soundFX.setMuted(next);
    setMuted(next);
  };

  const handleConnectWallet = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const acc = await connectAdena();
      setWalletAddr(acc.address);
      setStatusMsg(`Connected Adena Wallet: ${acc.address}`);
      if (mode === "onyx") {
        const rRes = await fetchRaiderState(rpcUrl, realmPath, acc.address);
        setOnyxRaider(rRes.raider);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Wallet connect failed");
      if (!isAdenaInstalled()) {
        if (typeof window !== "undefined" && window.innerWidth < 640) {
          setMobileTab("chain");
        } else {
          openSettingsModal();
        }
      }
    }
  };

  const handleEnlist = async (classId: ClassID, callsign: string) => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      setPracticeArena((prev) =>
        practiceEnlist(prev, PRACTICE_PLAYER_ADDR, classId, callsign)
      );
      setStatusMsg(`Enlisted as ${classId} (${callsign}) in Practice Arena.`);
      return;
    }

    if (!walletAddr) {
      setErrorMsg("Connect Adena Wallet first.");
      return;
    }
    setBusy(true);
    try {
      const hash = await txEnlist(walletAddr, realmPath, classId, callsign);
      setStatusMsg(`Enlist broadcast (${hash}). Syncing Onyx state...`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Enlist failed");
    } finally {
      setBusy(false);
    }
  };

  const triggerCombatFX = (
    damage: number,
    crit: boolean,
    label: string,
    isSpecial: boolean,
    classId: ClassID,
    killingBlow: boolean
  ) => {
    setShakeKey((k) => k + 1);
    setSlashKey((k) => k + 1);
    pushPopup(damage, crit, label);
    if (killingBlow) {
      soundFX.playBossDefeat();
    } else if (isSpecial) {
      soundFX.playSpecial(classId);
    } else {
      soundFX.playHit(crit);
    }
  };

  const handleStrike = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      try {
        const { next, entry } = practiceAttack(
          practiceArena,
          PRACTICE_PLAYER_ADDR,
          false
        );
        setPracticeArena(next);
        triggerCombatFX(
          entry.damage,
          entry.crit,
          entry.killingBlow ? "KILLING BLOW" : entry.comboTag || "Strike",
          false,
          entry.classId,
          entry.killingBlow
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Strike error");
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const tribute =
        activeArena.boss.isCustom && !isCustomBossExpired ? SIEGE_TRIBUTE_UGNOT : 0;
      const hash = await txStrike(walletAddr, realmPath, tribute);
      triggerCombatFX(55, false, "On-Chain Strike", false, selectedClass, false);
      setStatusMsg(`Strike broadcast (${hash}). Syncing Onyx block...`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Strike tx failed");
    } finally {
      setBusy(false);
    }
  };

  const handleSpecial = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      try {
        const { next, entry } = practiceAttack(
          practiceArena,
          PRACTICE_PLAYER_ADDR,
          true
        );
        setPracticeArena(next);
        triggerCombatFX(
          entry.damage,
          entry.crit,
          entry.killingBlow
            ? "KILLING BLOW"
            : entry.comboTag || entry.actionName,
          true,
          entry.classId,
          entry.killingBlow
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Special error");
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const tribute =
        activeArena.boss.isCustom && !isCustomBossExpired ? SIEGE_TRIBUTE_UGNOT : 0;
      const hash = await txSpecialStrike(walletAddr, realmPath, tribute);
      triggerCombatFX(
        75,
        true,
        "On-Chain Synergy",
        true,
        activeRaider?.classId || selectedClass,
        false
      );
      setStatusMsg(`SpecialStrike broadcast (${hash}). Syncing Onyx block...`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Special tx failed");
    } finally {
      setBusy(false);
    }
  };

  const handleAllyCombo = () => {
    setErrorMsg(null);
    const { next, entry } = practiceAllyCombo(practiceArena);
    setPracticeArena(next);
    triggerCombatFX(
      entry.damage,
      entry.crit,
      `${entry.callsign}: ${entry.comboTag || entry.actionName}`,
      true,
      entry.classId,
      entry.killingBlow
    );
  };

  const handleFundBounty = async (ugnotAmount: number) => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      setPracticeArena((prev) => practiceFundBounty(prev, ugnotAmount));
      soundFX.playCoin();
      setStatusMsg(
        `Sponsored ${(ugnotAmount / 1_000_000).toFixed(2)} GNOT into Practice Bounty Pot.`
      );
      return;
    }

    if (!walletAddr) {
      setErrorMsg("Connect Adena Wallet to sponsor GNOT.");
      return;
    }
    setBusy(true);
    try {
      const hash = await txFundBounty(walletAddr, realmPath, ugnotAmount);
      soundFX.playCoin();
      setStatusMsg(`FundBounty broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "FundBounty failed");
    } finally {
      setBusy(false);
    }
  };

  const handleClaimBounty = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      try {
        const { next, claimed } = practiceClaimBounty(
          practiceArena,
          PRACTICE_PLAYER_ADDR
        );
        setPracticeArena(next);
        soundFX.playCoin();
        setStatusMsg(
          `Claimed ${(claimed / 1_000_000).toFixed(2)} GNOT via pull-payment ledger.`
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Claim failed");
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const hash = await txClaimBounty(walletAddr, realmPath);
      soundFX.playCoin();
      setStatusMsg(`ClaimBounty broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ClaimBounty failed");
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshGnoweb = async (subpath = "") => {
    setGnowebLoading(true);
    setGnowebError(null);
    try {
      const md = await fetchGnowebRender(rpcUrl, realmPath, subpath);
      setGnowebMarkdown(md);
    } catch (err) {
      setGnowebError(
        err instanceof Error ? err.message : "Failed to fetch vm/qrender"
      );
    } finally {
      setGnowebLoading(false);
    }
  };

  const openSettingsModal = () => {
    setRealmDraft(realmPath);
    setConfigOpen(true);
  };

  const handleJumpPracticeWave = (wave: number) => {
    if (mode !== "practice") return;
    const bp = getBossBlueprint(wave);
    setPracticeArena((prev) => practiceJumpWave(prev, bp.wave));
    setPopups([]);
    setMobileTab("raid");
    setStatusMsg(`Jumped to Wave ${bp.wave}: ${bp.name}`);
  };

  const handleForgeBoss = async (input: ForgeBossInput) => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      try {
        const next = practiceForgeCustomBoss(
          practiceArena,
          PRACTICE_PLAYER_ADDR,
          input
        );
        setPracticeArena(next);
        setPopups([]);
        soundFX.playSpecial("vanguard");
        setMobileTab("raid");
        setStatusMsg(
          `Forged "${next.boss.name}" (${next.boss.maxHp.toLocaleString()} HP) with ${(
            input.stakeUgnot / 1_000_000
          ).toFixed(2)} GNOT stake.`
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Forge Boss failed");
      }
      return;
    }

    if (!walletAddr) {
      setErrorMsg("Connect Adena Wallet to forge a Custom Boss.");
      return;
    }
    setBusy(true);
    try {
      const hash = await txForgeCustomBoss(walletAddr, realmPath, input);
      soundFX.playSpecial("vanguard");
      setStatusMsg(`ForgeCustomBoss broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ForgeCustomBoss failed");
    } finally {
      setBusy(false);
    }
  };

  const handleClaimBossVictory = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      try {
        const { next, payoutUgnot } = practiceClaimBossVictory(practiceArena, false);
        setPracticeArena(next);
        soundFX.playCoin();
        setStatusMsg(
          `Architect Victory! Credited ${(payoutUgnot / 1_000_000).toFixed(2)} GNOT.`
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Claim victory failed");
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const hash = await txClaimBossVictory(walletAddr, realmPath);
      soundFX.playCoin();
      setStatusMsg(`ClaimBossVictory broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ClaimBossVictory failed");
    } finally {
      setBusy(false);
    }
  };

  const handleSimulateRaiderSiege = () => {
    setErrorMsg(null);
    const { next, entry } = practiceSimulateRaiderSiege(practiceArena);
    setPracticeArena(next);
    triggerCombatFX(
      entry.damage,
      entry.crit,
      entry.killingBlow
        ? "SIEGE BREACHED"
        : `${entry.callsign}: ${entry.comboTag || entry.actionName}`,
      true,
      entry.classId,
      entry.killingBlow
    );
    if (entry.killingBlow) {
      setStatusMsg("Raiders breached your Custom Boss and split the escrow!");
    }
  };

  const handleAdvanceSiegeTimeout = () => {
    setErrorMsg(null);
    try {
      const { next, payoutUgnot } = practiceClaimBossVictory(practiceArena, true);
      setPracticeArena(next);
      soundFX.playCoin();
      setStatusMsg(
        `Siege Survived! +${(payoutUgnot / 1_000_000).toFixed(2)} GNOT credited to Claimable.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Timeout settlement failed");
    }
  };

  const handleSpawnPluginBoss = async (pluginId: string, stakeUgnot: number) => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      try {
        const plugin = practicePlugins.find((p) => p.id === pluginId);
        if (!plugin) throw new Error("Plugin not found");
        const next = practiceSpawnPluginBoss(
          practiceArena,
          PRACTICE_PLAYER_ADDR,
          plugin,
          stakeUgnot
        );
        setPracticeArena(next);
        setPracticePlugins((prev) =>
          prev.map((p) =>
            p.id === pluginId ? { ...p, spawnCount: p.spawnCount + 1 } : p
          )
        );
        setPopups([]);
        soundFX.playSpecial("vanguard");
        setMobileTab("raid");
        setStatusMsg(
          `Summoned plugin boss "${plugin.name}" (${next.boss.maxHp.toLocaleString()} HP).`
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "SpawnPluginBoss failed");
      }
      return;
    }

    if (!walletAddr) {
      setErrorMsg("Connect Adena Wallet to summon a Plugin Boss.");
      return;
    }
    setBusy(true);
    try {
      const hash = await txSpawnPluginBoss(walletAddr, realmPath, pluginId, stakeUgnot);
      soundFX.playSpecial("vanguard");
      setStatusMsg(`SpawnPluginBoss broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "SpawnPluginBoss failed");
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCursedRoom = async (
    bossName: string,
    maxPlayers: number,
    stakeUgnot: number
  ) => {
    setErrorMsg(null);
    setStatusMsg(null);
    if (mode === "practice") {
      try {
        const res = practiceCreateCursedRoom(
          practiceArena,
          practiceCursedRooms,
          bossName,
          maxPlayers,
          stakeUgnot
        );
        setPracticeArena(res.arena);
        setPracticeCursedRooms(res.rooms);
        soundFX.playCoin();
        setStatusMsg(`Opened Cursed Room #${res.roomId}. Fill AI allies to start Round 1.`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "CreateCursedRoom failed");
      }
      return;
    }

    if (!walletAddr) {
      setErrorMsg("Connect Adena Wallet to open a Cursed Raid room.");
      return;
    }
    setBusy(true);
    try {
      const hash = await txCreateCursedRoom(
        walletAddr,
        realmPath,
        bossName,
        maxPlayers,
        stakeUgnot
      );
      soundFX.playCoin();
      setStatusMsg(`CreateCursedRoom broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "CreateCursedRoom failed");
    } finally {
      setBusy(false);
    }
  };

  const handleJoinCursedRoom = async (roomId: number, entryStakeUgnot: number) => {
    setErrorMsg(null);
    if (mode !== "onyx" || !walletAddr) return;
    setBusy(true);
    try {
      const hash = await txJoinCursedRoom(walletAddr, realmPath, roomId, entryStakeUgnot);
      soundFX.playCoin();
      setStatusMsg(`JoinCursedRoom broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "JoinCursedRoom failed");
    } finally {
      setBusy(false);
    }
  };

  const handleFillCursedBots = (roomId: number) => {
    setErrorMsg(null);
    try {
      const res = practiceFillCursedBots(practiceArena, practiceCursedRooms, roomId);
      setPracticeArena(res.arena);
      setPracticeCursedRooms(res.rooms);
      setStatusMsg(`Cursed Room #${roomId} filled — Round 1 Commit phase active!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Fill bots failed");
    }
  };

  const handleCancelCursedRoom = async (roomId: number) => {
    setErrorMsg(null);
    if (mode === "practice") {
      try {
        const res = practiceCancelCursedRoom(practiceArena, practiceCursedRooms, roomId);
        setPracticeArena(res.arena);
        setPracticeCursedRooms(res.rooms);
        setStatusMsg(`Room #${roomId} cancelled and stakes credited.`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "CancelCursedRoom failed");
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const hash = await txCancelCursedRoom(walletAddr, realmPath, roomId);
      setStatusMsg(`CancelCursedRoom broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "CancelCursedRoom failed");
    } finally {
      setBusy(false);
    }
  };

  const handleCommitCursedAction = async (
    roomId: number,
    action: CursedAction,
    _salt: string,
    digestHex: string
  ) => {
    setErrorMsg(null);
    if (mode === "practice") {
      setBusy(true);
      try {
        const res = await practiceCommitCursedAction(
          practiceArena,
          practiceCursedRooms,
          roomId,
          digestHex
        );
        setPracticeArena(res.arena);
        setPracticeCursedRooms(res.rooms);
        soundFX.playHit(false);
        setStatusMsg(`Committed sealed ${action} digest to Room #${roomId}. Reveal now!`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "CommitCursedAction failed");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const hash = await txCommitCursedAction(walletAddr, realmPath, roomId, digestHex);
      soundFX.playHit(false);
      setStatusMsg(`CommitCursedAction broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "CommitCursedAction failed");
    } finally {
      setBusy(false);
    }
  };

  const handleRevealCursedAction = async (
    roomId: number,
    action: CursedAction,
    salt: string
  ) => {
    setErrorMsg(null);
    if (mode === "practice") {
      setBusy(true);
      try {
        const res = await practiceRevealCursedAction(
          practiceArena,
          practiceCursedRooms,
          roomId,
          action,
          salt
        );
        setPracticeArena(res.arena);
        setPracticeCursedRooms(res.rooms);
        soundFX.playSpecial("arcanist");
        setStatusMsg(`Verified & revealed ${action} in Room #${roomId}!`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "RevealCursedAction failed");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const hash = await txRevealCursedAction(walletAddr, realmPath, roomId, action, salt);
      soundFX.playSpecial("arcanist");
      setStatusMsg(`RevealCursedAction broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "RevealCursedAction failed");
    } finally {
      setBusy(false);
    }
  };

  const handleVoteExile = async (roomId: number, targetAddr: string) => {
    setErrorMsg(null);
    if (mode === "practice") {
      try {
        const res = practiceVoteExile(
          practiceArena,
          practiceCursedRooms,
          roomId,
          targetAddr
        );
        setPracticeArena(res.arena);
        setPracticeCursedRooms(res.rooms);
        soundFX.playCoin();
        setStatusMsg(`Tribunal vote tallied in Room #${roomId}.`);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "VoteExile failed");
      }
      return;
    }

    if (!walletAddr) return;
    setBusy(true);
    try {
      const hash = await txVoteExile(walletAddr, realmPath, roomId, targetAddr);
      setStatusMsg(`VoteExile broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "VoteExile failed");
    } finally {
      setBusy(false);
    }
  };

  const handleResolveCursedTimeout = async (roomId: number) => {
    setErrorMsg(null);
    if (mode !== "onyx" || !walletAddr) return;
    setBusy(true);
    try {
      const hash = await txResolveCursedTimeout(walletAddr, realmPath, roomId);
      setStatusMsg(`ResolveCursedTimeout broadcast (${hash}).`);
      await loadOnyxState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "ResolveCursedTimeout failed");
    } finally {
      setBusy(false);
    }
  };

  const isCustomBossExpired = Boolean(
    activeArena.boss.isCustom &&
      activeArena.boss.deadlineHeight !== undefined &&
      activeArena.chainHeight > activeArena.boss.deadlineHeight
  );

  const isOwnCustomBoss = Boolean(
    activeArena.boss.isCustom &&
      activeArena.boss.creator &&
      ((mode === "practice" &&
        activeArena.boss.creator === PRACTICE_PLAYER_ADDR) ||
        (mode === "onyx" && activeArena.boss.creator === walletAddr))
  );

  const activeCursedRoomsList: CursedRoom[] =
    mode === "onyx"
      ? onyxCursedRooms
      : practiceCursedRooms.map((item) => item.room);

  const activePluginsList: RegisteredPlugin[] =
    mode === "onyx" ? onyxPlugins : practicePlugins;

  const activeVaultAudit: VaultAuditSnapshot | null =
    mode === "onyx"
      ? onyxAudit
      : computePracticeVaultAudit(
          practiceArena,
          activeCursedRoomsList,
          practicePlugins
        );

  const bountyTabProps = {
    raider: activeRaider,
    plugins: activePluginsList,
    v5Unavailable: mode === "onyx" && onyxV5Unavailable,
    busy,
    canTransact: mode === "practice" || Boolean(walletAddr),
    onFundBounty: handleFundBounty,
    onClaimBounty: handleClaimBounty,
    onForgeBoss: handleForgeBoss,
    onSpawnPluginBoss: handleSpawnPluginBoss,
    onClaimBossVictory: handleClaimBossVictory,
    onSimulateRaiderSiege:
      mode === "practice" ? handleSimulateRaiderSiege : undefined,
    onAdvanceSiegeTimeout:
      mode === "practice" ? handleAdvanceSiegeTimeout : undefined,
  };

  const cursedTabProps = {
    rooms: activeCursedRoomsList,
    actorAddress: mode === "practice" ? PRACTICE_PLAYER_ADDR : walletAddr || "",
    busy,
    canTransact: mode === "practice" || Boolean(walletAddr),
    v5Unavailable: mode === "onyx" && onyxV5Unavailable,
    onCreateRoom: handleCreateCursedRoom,
    onJoinRoom: handleJoinCursedRoom,
    onFillBots: mode === "practice" ? handleFillCursedBots : undefined,
    onCancelRoom: handleCancelCursedRoom,
    onCommitAction: handleCommitCursedAction,
    onRevealAction: handleRevealCursedAction,
    onVoteExile: handleVoteExile,
    onResolveTimeout: mode === "onyx" ? handleResolveCursedTimeout : undefined,
  };

  const unifiedBattleCard = (
    <BossStage
      boss={activeArena.boss}
      chainHeight={activeArena.chainHeight}
      shakeKey={shakeKey}
      slashKey={slashKey}
      popups={popups}
      loading={loading}
    >
      <ClassDeck
        embedded
        selectedClass={selectedClass}
        onSelectClass={setSelectedClass}
        raider={activeRaider}
        genome={activeArena.boss.genome}
        isCustomBoss={Boolean(activeArena.boss.isCustom)}
        isOwnCustomBoss={isOwnCustomBoss}
        busy={busy}
        isPractice={mode === "practice"}
        walletConnected={Boolean(walletAddr)}
        onEnlist={handleEnlist}
        onStrike={handleStrike}
        onSpecial={handleSpecial}
        onAllyCombo={handleAllyCombo}
        onSimulateRaiderSiege={
          mode === "practice" ? handleSimulateRaiderSiege : undefined
        }
        onAdvanceSiegeTimeout={
          mode === "practice" ? handleAdvanceSiegeTimeout : undefined
        }
        onOpenWalletGuide={() => {
          if (typeof window !== "undefined" && window.innerWidth < 640) {
            setMobileTab("chain");
          } else {
            openSettingsModal();
          }
        }}
        onSwitchPractice={() => setMode("practice")}
      />
    </BossStage>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip pb-16 sm:pb-4">
      {/* Compact Header (56px all viewports) */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: "var(--bg-header)",
          borderColor: "var(--divider)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <AnvilShieldLogo className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" />
            <div className="min-w-0">
              <h1
                className="whitespace-nowrap text-[13px] font-extrabold tracking-tight sm:text-base"
                style={{ color: "var(--text-primary)" }}
              >
                <span className="sm:hidden">Ironhearth</span>
                <span className="hidden sm:inline">IRONHEARTH RAID</span>
              </h1>
              <p
                className="hidden font-mono-num text-[10px] sm:block"
                style={{ color: "var(--text-secondary)" }}
              >
                Gno.land Onyx Co-op Boss Realm
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Mode Switch */}
            <div
              className="md3-pod flex gap-1 p-0.5"
              role="group"
              aria-label="Arena Mode"
            >
              <button
                type="button"
                onClick={() => setMode("practice")}
                className="min-h-[44px] whitespace-nowrap rounded-lg px-2 py-1 text-xs font-bold transition-colors sm:px-3"
                style={
                  mode === "practice"
                    ? {
                        background:
                          "linear-gradient(135deg, var(--cta-start), var(--cta-end))",
                        color: "var(--cta-text)",
                      }
                    : { color: "var(--text-secondary)" }
                }
              >
                Practice
              </button>
              <button
                type="button"
                onClick={() => setMode("onyx")}
                className="min-h-[44px] whitespace-nowrap rounded-lg px-2 py-1 text-xs font-bold transition-colors sm:px-3"
                style={
                  mode === "onyx"
                    ? {
                        background:
                          "linear-gradient(135deg, var(--cta-start), var(--cta-end))",
                        color: "var(--cta-text)",
                      }
                    : { color: "var(--text-secondary)" }
                }
              >
                <span className="sm:hidden">Onyx</span>
                <span className="hidden sm:inline">Onyx Live</span>
              </button>
            </div>

            {/* Dark/Light Theme Toggle */}
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
              className="min-h-[44px] whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-3"
              style={{
                backgroundColor: "var(--bg-icon-box)",
                color: "var(--text-accent)",
              }}
            >
              {theme === "dark" ? "Light" : "Dark"}
            </button>

            {/* Desktop/Tablet Inline Sound, Realm Config & Adena */}
            <button
              type="button"
              onClick={handleToggleMute}
              className="hidden min-h-[44px] whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold sm:inline-flex sm:items-center"
              style={{
                backgroundColor: "var(--bg-pod)",
                color: "var(--text-secondary)",
              }}
            >
              {muted ? "Sound: Off" : "Sound: On"}
            </button>

            <button
              type="button"
              onClick={openSettingsModal}
              aria-label="Open Arena Settings"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold sm:px-3"
              style={{
                backgroundColor: "var(--bg-pod)",
                color: "var(--text-primary)",
              }}
            >
              <svg
                viewBox="0 0 20 20"
                className="h-4 w-4 sm:hidden"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="3" />
                <path d="M10 2.5 V4.5 M10 15.5 V17.5 M2.5 10 H4.5 M15.5 10 H17.5 M4.7 4.7 L6.1 6.1 M13.9 13.9 L15.3 15.3 M15.3 4.7 L13.9 6.1 M6.1 13.9 L4.7 15.3" strokeLinecap="round" />
              </svg>
              <span className="hidden sm:inline">Settings</span>
            </button>

            <button
              type="button"
              onClick={handleConnectWallet}
              className="cta-emerald hidden min-h-[44px] rounded-xl px-3.5 py-1.5 text-xs font-bold md:inline-flex md:items-center"
            >
              {walletAddr
                ? `${walletAddr.slice(0, 6)}...${walletAddr.slice(-4)}`
                : isAdenaInstalled()
                ? "Connect Adena"
                : "Adena Wallet"}
            </button>
          </div>
        </div>
      </header>

      {/* Non-Displacing Floating Status Toast */}
      {statusMsg && (
        <div
          role="status"
          className="md3-card fixed right-3 top-14 z-40 flex max-w-[300px] items-center justify-between gap-2 px-3 py-1 text-xs font-medium sm:right-4 sm:top-16 sm:max-w-sm sm:px-3.5 sm:py-1.5"
          style={{ color: "var(--text-accent)" }}
        >
          <span className="min-w-0 truncate">{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="min-h-[44px] min-w-[44px] shrink-0 px-2 text-[11px] font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-3 py-2.5 sm:px-6 sm:py-3">
        {errorMsg && (
          <div
            role="alert"
            className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs font-medium"
            style={{
              backgroundColor: "var(--danger-bg)",
              color: "var(--danger-text)",
            }}
          >
            <span className="min-w-0 flex-1 break-words">{errorMsg}</span>
            <div className="flex gap-2">
              {mode === "onyx" && (
                <button
                  type="button"
                  onClick={() => setMode("practice")}
                  className="min-h-[44px] rounded-lg px-3 py-1 font-bold underline"
                >
                  Use Practice Arena
                </button>
              )}
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="min-h-[44px] px-2 font-bold underline"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* 1. MOBILE (< 640px) — Zero-Scroll Unified Battle Card + Bottom-Nav Reflow */}
        <div className="space-y-3 sm:hidden">
          {mobileTab === "raid" && unifiedBattleCard}

          {mobileTab === "bounty" && (
            <>
              <TelemetryStrip arena={activeArena} />
              <BountyVault
                boss={activeArena.boss}
                chainHeight={activeArena.chainHeight}
                isPractice={mode === "practice"}
                bountyPoolUgnot={activeArena.boss.bountyPoolUgnot}
                totalBountyPaidUgnot={activeArena.totalBountyPaidUgnot}
                raider={activeRaider}
                plugins={activePluginsList}
                v5Unavailable={mode === "onyx" && onyxV5Unavailable}
                busy={busy}
                canTransact={mode === "practice" || Boolean(walletAddr)}
                onFundBounty={handleFundBounty}
                onClaimBounty={handleClaimBounty}
                onForgeBoss={handleForgeBoss}
                onSpawnPluginBoss={handleSpawnPluginBoss}
                onClaimBossVictory={handleClaimBossVictory}
                onSimulateRaiderSiege={
                  mode === "practice" ? handleSimulateRaiderSiege : undefined
                }
                onAdvanceSiegeTimeout={
                  mode === "practice" ? handleAdvanceSiegeTimeout : undefined
                }
              />
            </>
          )}

          {mobileTab === "chronicle" && (
            <RaidFeed
              arena={activeArena}
              realmPath={realmPath}
              isPractice={mode === "practice"}
              gnowebMarkdown={gnowebMarkdown}
              gnowebLoading={gnowebLoading}
              gnowebError={gnowebError}
              onRefreshGnoweb={handleRefreshGnoweb}
              onQuickActionStrike={
                mode === "practice" ? handleAllyCombo : undefined
              }
              onSelectPracticeWave={
                mode === "practice" ? handleJumpPracticeWave : undefined
              }
              cursedTabProps={cursedTabProps}
              vaultAudit={activeVaultAudit}
            />
          )}

          {mobileTab === "chain" && (
            <div className="space-y-3">
              <div className="md3-card p-4">
                <h2
                  className="text-base font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Wallet & Realm Connection
                </h2>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Connect Adena Wallet or configure your deployed Onyx Testnet realm path.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleConnectWallet}
                    className="cta-emerald min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold"
                  >
                    {walletAddr
                      ? `Connected: ${walletAddr.slice(0, 8)}...${walletAddr.slice(-5)}`
                      : isAdenaInstalled()
                      ? "Connect Adena Wallet"
                      : "Adena Wallet Not Detected"}
                  </button>
                  <button
                    type="button"
                    onClick={openSettingsModal}
                    className="flex min-h-[44px] w-full max-w-full items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--bg-pod)",
                      color: "var(--text-primary)",
                    }}
                  >
                    <span className="min-w-0 truncate">Edit Realm Path ({realmPath})</span>
                  </button>
                </div>

                {!walletAddr && !isAdenaInstalled() && (
                  <div className="mt-3">
                    <MobileWalletGuide
                      realmPath={realmPath}
                      rpcUrl={rpcUrl}
                      selectedClass={selectedClass}
                      isPractice={mode === "practice"}
                      onUsePractice={() => {
                        setMode("practice");
                        setMobileTab("raid");
                      }}
                    />
                  </div>
                )}
              </div>

              <RaidFeed
                arena={activeArena}
                realmPath={realmPath}
                isPractice={mode === "practice"}
                gnowebMarkdown={gnowebMarkdown}
                gnowebLoading={gnowebLoading}
                gnowebError={gnowebError}
                onRefreshGnoweb={handleRefreshGnoweb}
                vaultAudit={activeVaultAudit}
                cursedTabProps={cursedTabProps}
                forcedTab="gnoweb"
              />
            </div>
          )}
        </div>

        {/* 2. TABLET (640px - 1023px) — Unified Battle Card + Command Tabs */}
        <div className="hidden space-y-4 sm:block lg:hidden">
          {unifiedBattleCard}
          <TelemetryStrip arena={activeArena} />
          <RaidFeed
            arena={activeArena}
            realmPath={realmPath}
            isPractice={mode === "practice"}
            gnowebMarkdown={gnowebMarkdown}
            gnowebLoading={gnowebLoading}
            gnowebError={gnowebError}
            onRefreshGnoweb={handleRefreshGnoweb}
            onQuickActionStrike={
              mode === "practice" ? handleAllyCombo : undefined
            }
            onSelectPracticeWave={
              mode === "practice" ? handleJumpPracticeWave : undefined
            }
            bountyTabProps={bountyTabProps}
            cursedTabProps={cursedTabProps}
            vaultAudit={activeVaultAudit}
          />
        </div>

        {/* 3. DESKTOP (>= 1024px) — 1-Screen Command View (3:2 Split) */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:items-start lg:gap-4">
          <div className="lg:col-span-7">{unifiedBattleCard}</div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <TelemetryStrip arena={activeArena} />
            <RaidFeed
              arena={activeArena}
              realmPath={realmPath}
              isPractice={mode === "practice"}
              gnowebMarkdown={gnowebMarkdown}
              gnowebLoading={gnowebLoading}
              gnowebError={gnowebError}
              onRefreshGnoweb={handleRefreshGnoweb}
              onQuickActionStrike={
                mode === "practice" ? handleAllyCombo : undefined
              }
              onSelectPracticeWave={
                mode === "practice" ? handleJumpPracticeWave : undefined
              }
              bountyTabProps={bountyTabProps}
              cursedTabProps={cursedTabProps}
              vaultAudit={activeVaultAudit}
              compactHeight
            />
          </div>
        </div>
      </main>

      {/* Mobile Bottom Docked Navigation (64px + safe-area) */}
      <MobileNav
        activeTab={mobileTab}
        onSelect={setMobileTab}
        claimableUgnot={activeRaider?.claimableUgnot ?? 0}
      />

      {/* Settings & Realm Configuration Modal */}
      {configOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden bg-black/70 p-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="realm-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfigOpen(false);
          }}
        >
          <div className="md3-card max-h-[85dvh] w-full max-w-[min(28rem,calc(100vw-1.5rem))] overflow-y-auto overflow-x-hidden p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h2
                  id="realm-modal-title"
                  className="text-lg font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Arena Settings & Realm Path
                </h2>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Configure sound, theme, Adena Wallet, or your Onyx Testnet realm path.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfigOpen(false)}
                className="min-h-[44px] shrink-0 rounded-xl px-3 text-xs font-bold"
                style={{
                  backgroundColor: "var(--bg-pod)",
                  color: "var(--text-secondary)",
                }}
              >
                Close
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleToggleMute}
                className="min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-pod)",
                  color: "var(--text-primary)",
                }}
              >
                {muted ? "Audio: Muted" : "Audio: Enabled"}
              </button>
              <button
                type="button"
                onClick={handleConnectWallet}
                className="min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--bg-icon-box)",
                  color: "var(--text-accent)",
                }}
              >
                {walletAddr
                  ? `${walletAddr.slice(0, 6)}...${walletAddr.slice(-4)}`
                  : "Connect Adena"}
              </button>
            </div>

            {!walletAddr && !isAdenaInstalled() && (
              <div className="mt-3">
                <MobileWalletGuide
                  realmPath={realmPath}
                  rpcUrl={rpcUrl}
                  selectedClass={selectedClass}
                  isPractice={mode === "practice"}
                  onUsePractice={() => {
                    setMode("practice");
                    setConfigOpen(false);
                  }}
                />
              </div>
            )}

            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = realmDraft.trim() || DEFAULT_REALM_PATH;
                setRealmPath(cleaned);
                try {
                  localStorage.setItem(REALM_STORAGE_KEY, cleaned);
                } catch {
                  // Ignore storage restriction.
                }
                setConfigOpen(false);
                if (mode === "onyx") {
                  void loadOnyxState();
                }
              }}
            >
              <label
                htmlFor="realm-path-input"
                className="block text-xs font-bold"
                style={{ color: "var(--text-accent)" }}
              >
                Onyx Realm Package Path
              </label>
              <input
                id="realm-path-input"
                type="text"
                value={realmDraft}
                onChange={(e) => setRealmDraft(e.target.value)}
                placeholder="gno.land/r/g1.../ironhearth"
                className="md3-pod min-h-[44px] min-w-0 w-full px-3.5 font-mono-num text-xs"
                style={{ color: "var(--text-primary)" }}
              />
              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfigOpen(false)}
                  className="min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--bg-pod)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cta-emerald min-h-[44px] rounded-xl px-4 py-2 text-xs font-bold"
                >
                  Save Realm Path
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
