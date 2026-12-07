import type {
  ArenaState,
  BossGenome,
  BossState,
  ClassID,
  CombatLogEntry,
  ForgeBossInput,
  RaiderProfile,
  WaveTelemetry,
} from "../types/arena";

export const SURVIVAL_WINDOW_BLOCKS = 40;
export const MIN_ARCHITECT_STAKE_UGNOT = 1_000_000;
export const MIN_CHARTER_STAKE_UGNOT = 2_000_000;
export const SIEGE_TRIBUTE_UGNOT = 100_000;
export const MAX_CUSTOM_BOSS_HP = 5200;

export function customBossMaxHp(stakeUgnot: number): number {
  const hp = 1600 + Math.floor(stakeUgnot / 1_000_000) * 400;
  return Math.min(MAX_CUSTOM_BOSS_HP, Math.max(1600, hp));
}
import {
  MAX_WAVES,
  bossMaxHPForWave,
  getBossBlueprint,
  normalizeWave,
  practiceBountyForWave,
} from "./bossRoster";

export const PRACTICE_PLAYER_ADDR = "g1practice000ironhearth000raider00001";
const ALLY_VANGUARD_ADDR = "g1ally00000ironhearth000vanguard0002";
const ALLY_ARCANIST_ADDR = "g1ally00000ironhearth000arcanist0003";

export const CLASS_CONFIG: Record<
  ClassID,
  {
    name: string;
    role: string;
    specialName: string;
    baseDamage: number;
    specialDamage: number;
    synergyRule: string;
    accent: string;
  }
> = {
  vanguard: {
    name: "Vanguard",
    role: "Armor Breaker",
    specialName: "Sunder Slam",
    baseDamage: 55,
    specialDamage: 75,
    synergyRule: "Applies Armor Sunder (+35% incoming dmg for next 3 hits)",
    accent: "#10b981",
  },
  arcanist: {
    name: "Arcanist",
    role: "Elemental Buffer",
    specialName: "Arcane Ignition",
    baseDamage: 48,
    specialDamage: 70,
    synergyRule: "Applies Arcane Resonance (+25% crit multiplier for next 2 hits)",
    accent: "#34d399",
  },
  rogue: {
    name: "Rogue",
    role: "Shadow Executioner",
    specialName: "Shadow Flurry",
    baseDamage: 52,
    specialDamage: 65,
    synergyRule: "Deals 2x Finisher Damage if Boss has any debuff or HP <= 30%",
    accent: "#f59e0b",
  },
};

function computeLevel(xp: number): number {
  return xp <= 0 ? 1 : 1 + Math.floor(xp / 250);
}

function relicForArchetype(archetype: string): string {
  switch (archetype) {
    case "drake":
      return "Drake Scale";
    case "golem":
      return "Forge Core";
    case "lich":
      return "Lich Crown";
    default:
      return "Wyrm Fang";
  }
}

function emptyTelemetry(): WaveTelemetry {
  return {
    vanguardDamage: 0,
    arcanistDamage: 0,
    rogueDamage: 0,
    basicDamage: 0,
    specialDamage: 0,
    strikesToKill: 0,
  };
}

export function genesisGenome(): BossGenome {
  return {
    active: false,
    carapace: "genesis",
    carapaceLabel: "Genesis Strain",
    resistClass: "",
    weakClass: "",
    trait: "none",
    traitLabel: "Baseline",
    shieldStacks: 0,
    maxShieldStacks: 0,
    enrageThresholdPct: 30,
    srcVanguardPct: 0,
    srcArcanistPct: 0,
    srcRoguePct: 0,
    srcSpecialPct: 0,
    originSummary: "Genesis Strain: Recording Attack DNA",
  };
}

function evolveGenomeFromTelemetry(prevWave: number, tel: WaveTelemetry): BossGenome {
  const totalClass = tel.vanguardDamage + tel.arcanistDamage + tel.rogueDamage;
  if (totalClass <= 0) return genesisGenome();

  const srcVanguardPct = Math.floor((tel.vanguardDamage * 100) / totalClass);
  const srcArcanistPct = Math.floor((tel.arcanistDamage * 100) / totalClass);
  const srcRoguePct = Math.max(0, 100 - srcVanguardPct - srcArcanistPct);

  const totalAct = tel.basicDamage + tel.specialDamage;
  const srcSpecialPct =
    totalAct > 0 ? Math.floor((tel.specialDamage * 100) / totalAct) : 0;

  let carapace = "ironplate";
  let carapaceLabel = "Ironplate";
  let resistClass: ClassID = "vanguard";
  let weakClass: ClassID = "arcanist";

  if (
    tel.arcanistDamage >= tel.vanguardDamage &&
    tel.arcanistDamage >= tel.rogueDamage
  ) {
    carapace = "nullward";
    carapaceLabel = "Nullward";
    resistClass = "arcanist";
    weakClass = "rogue";
  } else if (
    tel.rogueDamage > tel.vanguardDamage &&
    tel.rogueDamage > tel.arcanistDamage
  ) {
    carapace = "shadowscale";
    carapaceLabel = "Shadowscale";
    resistClass = "rogue";
    weakClass = "vanguard";
  }

  let trait = "hardened_hide";
  let traitLabel = "Hardened Hide";
  let shieldStacks = 0;
  let maxShieldStacks = 0;
  let enrageThresholdPct = 30;

  if (tel.strikesToKill > 0 && tel.strikesToKill <= 5) {
    trait = "apex_frenzy";
    traitLabel = "Apex Frenzy";
    enrageThresholdPct = 45;
  } else if (srcSpecialPct >= 60) {
    trait = "runic_dampener";
    traitLabel = "Runic Dampener";
    shieldStacks = 3;
    maxShieldStacks = 3;
  }

  return {
    active: true,
    carapace,
    carapaceLabel,
    resistClass,
    weakClass,
    trait,
    traitLabel,
    shieldStacks,
    maxShieldStacks,
    enrageThresholdPct,
    srcVanguardPct,
    srcArcanistPct,
    srcRoguePct,
    srcSpecialPct,
    originSummary: `Adapted from W${prevWave} (${srcVanguardPct}% V / ${srcArcanistPct}% A / ${srcRoguePct}% R, ${srcSpecialPct}% Special)`,
  };
}

function isBossEnragedForGenome(
  maxHp: number,
  currentHp: number,
  genome?: BossGenome
): boolean {
  const thresh =
    genome && genome.enrageThresholdPct > 0 ? genome.enrageThresholdPct : 30;
  return maxHp > 0 && currentHp > 0 && currentHp * 100 <= maxHp * thresh;
}

function buildWaveBoss(
  wave: number,
  spawnedHeight: number,
  genome?: BossGenome
): BossState {
  const w = normalizeWave(wave);
  const bp = getBossBlueprint(w);
  const maxHp = bossMaxHPForWave(w);
  return {
    wave: w,
    name: bp.name,
    subtitle: bp.subtitle,
    archetype: bp.archetype,
    maxHp,
    currentHp: maxHp,
    enraged: false,
    sunderCharges: 0,
    sunderExpiry: 0,
    resonanceCharges: 0,
    resonanceExpiry: 0,
    bountyPoolUgnot: practiceBountyForWave(w),
    spawnedHeight,
    totalStrikes: 0,
    genome: genome || genesisGenome(),
  };
}

export function createInitialPracticeState(): ArenaState {
  return {
    chainHeight: 12040,
    totalRaidDamage: 0,
    totalBossesSlain: 0,
    totalBountyPaidUgnot: 0,
    raidersCount: 2,
    boss: buildWaveBoss(1, 12040, genesisGenome()),
    waveTelemetry: emptyTelemetry(),
    leaderboard: [
      {
        address: ALLY_VANGUARD_ADDR,
        callsign: "Aldric-Shield",
        classId: "vanguard",
        totalDamage: 0,
        waveDamage: 0,
        xp: 0,
        level: 1,
        relics: [],
        bossKills: 0,
        strikesCount: 0,
        strikeCooldown: 0,
        specialCooldown: 0,
        claimableUgnot: 0,
        totalEarnedUgnot: 0,
        highestTitle: "Tavern Vanguard",
      },
      {
        address: ALLY_ARCANIST_ADDR,
        callsign: "Lyra-Ember",
        classId: "arcanist",
        totalDamage: 0,
        waveDamage: 0,
        xp: 0,
        level: 1,
        relics: [],
        bossKills: 0,
        strikesCount: 0,
        specialCooldown: 0,
        strikeCooldown: 0,
        claimableUgnot: 0,
        totalEarnedUgnot: 0,
        highestTitle: "Tavern Arcanist",
      },
    ],
    combatLog: [],
    chronicles: [],
  };
}

function cloneState(s: ArenaState): ArenaState {
  return JSON.parse(JSON.stringify(s)) as ArenaState;
}

function sortLeaderboard(list: RaiderProfile[]): RaiderProfile[] {
  return [...list].sort((a, b) => {
    if (b.totalDamage !== a.totalDamage) return b.totalDamage - a.totalDamage;
    if (b.bossKills !== a.bossKills) return b.bossKills - a.bossKills;
    return a.address.localeCompare(b.address);
  });
}

export function practiceEnlist(
  prev: ArenaState,
  addr: string,
  classId: ClassID,
  callsign: string
): ArenaState {
  const next = cloneState(prev);
  next.chainHeight += 1;
  const cleanSign = callsign.trim().slice(0, 24) || "Tavern-Raider";
  const found = next.leaderboard.find((r) => r.address === addr);
  if (found) {
    found.classId = classId;
    found.callsign = cleanSign;
  } else {
    next.leaderboard.push({
      address: addr,
      callsign: cleanSign,
      classId,
      totalDamage: 0,
      waveDamage: 0,
      xp: 0,
      level: 1,
      relics: [],
      bossKills: 0,
      strikesCount: 0,
      strikeCooldown: 0,
      specialCooldown: 0,
      claimableUgnot: 0,
      totalEarnedUgnot: 0,
      highestTitle: "Tavern Initiate",
    });
  }
  next.raidersCount = next.leaderboard.length;
  next.leaderboard = sortLeaderboard(next.leaderboard);
  return next;
}

export function practiceAttack(
  prev: ArenaState,
  addr: string,
  isSpecial: boolean
): { next: ArenaState; entry: CombatLogEntry } {
  const next = cloneState(prev);
  next.chainHeight += 3;
  const height = next.chainHeight;

  const raider = next.leaderboard.find((r) => r.address === addr);
  if (!raider) {
    throw new Error("Enlist a class first before attacking.");
  }

  const spec = CLASS_CONFIG[raider.classId];
  let dmg = isSpecial ? spec.specialDamage : spec.baseDamage;
  const actionName = isSpecial ? spec.specialName : "Strike";
  const hadDebuff =
    next.boss.sunderCharges > 0 || next.boss.resonanceCharges > 0;
  const genome = next.boss.genome || genesisGenome();
  next.boss.genome = genome;
  const wasEnraged = isBossEnragedForGenome(
    next.boss.maxHp,
    next.boss.currentHp,
    genome
  );
  let crit = false;
  const tags: string[] = [];

  if (next.boss.sunderCharges > 0) {
    dmg = Math.floor((dmg * 135) / 100);
    next.boss.sunderCharges -= 1;
    tags.push("Sunder +35%");
  }
  if (next.boss.resonanceCharges > 0) {
    dmg = Math.floor((dmg * 125) / 100);
    next.boss.resonanceCharges -= 1;
    crit = true;
    tags.push("Resonance +25%");
  }
  if (wasEnraged) {
    dmg = Math.floor((dmg * 120) / 100);
    crit = true;
    tags.push("Enrage +20%");
  }

  if (genome.active) {
    if (raider.classId === genome.resistClass) {
      dmg = Math.floor((dmg * 65) / 100);
      tags.push(`${genome.carapaceLabel} -35%`);
    } else if (raider.classId === genome.weakClass) {
      dmg = Math.floor((dmg * 135) / 100);
      crit = true;
      tags.push("Counter +35%");
    }

    if (genome.trait === "runic_dampener" && genome.shieldStacks > 0) {
      if (isSpecial) {
        dmg = Math.floor((dmg * 75) / 100);
        tags.push("Dampened -25%");
      } else {
        dmg = Math.floor((dmg * 130) / 100);
        genome.shieldStacks -= 1;
        crit = true;
        tags.push(
          genome.shieldStacks === 0
            ? "Armor Crack +30% [SHIELD BROKEN]"
            : "Armor Crack +30%"
        );
      }
    } else if (genome.trait === "hardened_hide") {
      if (!isSpecial) {
        dmg = Math.floor((dmg * 80) / 100);
        tags.push("Hardened -20%");
      } else {
        dmg = Math.floor((dmg * 125) / 100);
        crit = true;
        tags.push("Piercing +25%");
      }
    }
    if (dmg < 1) dmg = 1;
  }

  if (isSpecial) {
    if (raider.classId === "rogue") {
      if (
        hadDebuff ||
        isBossEnragedForGenome(next.boss.maxHp, next.boss.currentHp, genome)
      ) {
        dmg = dmg * 2;
        crit = true;
        tags.push("Execute x2");
      }
    } else if (raider.classId === "vanguard") {
      next.boss.sunderCharges = 3;
      next.boss.sunderExpiry = height + 30;
      tags.push("Applied Sunder");
    } else if (raider.classId === "arcanist") {
      next.boss.resonanceCharges = 2;
      next.boss.resonanceExpiry = height + 30;
      tags.push("Applied Resonance");
    }
  }

  const effectiveDmg = Math.min(dmg, next.boss.currentHp);
  next.boss.currentHp -= effectiveDmg;
  next.boss.enraged = isBossEnragedForGenome(
    next.boss.maxHp,
    next.boss.currentHp,
    genome
  );
  next.boss.totalStrikes += 1;
  next.totalRaidDamage += effectiveDmg;

  const tel = next.waveTelemetry || emptyTelemetry();
  if (raider.classId === "vanguard") tel.vanguardDamage += effectiveDmg;
  else if (raider.classId === "arcanist") tel.arcanistDamage += effectiveDmg;
  else tel.rogueDamage += effectiveDmg;
  if (isSpecial) tel.specialDamage += effectiveDmg;
  else tel.basicDamage += effectiveDmg;
  tel.strikesToKill += 1;
  next.waveTelemetry = tel;

  raider.totalDamage += effectiveDmg;
  raider.waveDamage += effectiveDmg;
  raider.xp += effectiveDmg;
  raider.strikesCount += 1;

  const killingBlow = next.boss.currentHp === 0;
  if (killingBlow) {
    raider.xp += genome.active && genome.trait === "apex_frenzy" ? 200 : 150;
  }
  raider.level = computeLevel(raider.xp);

  const entry: CombatLogEntry = {
    id: (next.combatLog[0]?.id ?? 0) + 1,
    wave: next.boss.wave,
    height,
    attacker: raider.address,
    callsign: raider.callsign,
    classId: raider.classId,
    actionName,
    damage: effectiveDmg,
    crit,
    comboTag: tags.join(" + "),
    killingBlow,
    bossHpAfter: next.boss.currentHp,
  };

  next.combatLog = [entry, ...next.combatLog].slice(0, 15);

  if (killingBlow) {
    const pool = next.boss.bountyPoolUgnot;
    const relic = relicForArchetype(next.boss.archetype);
    const totalWave = next.leaderboard.reduce(
      (acc, r) => acc + r.waveDamage,
      0
    );
    const damagePool = Math.floor((pool * 85) / 100);
    let allocated = 0;

    if (pool > 0 && totalWave > 0) {
      for (const r of next.leaderboard) {
        if (r.waveDamage > 0) {
          const share = Math.floor((damagePool * r.waveDamage) / totalWave);
          r.claimableUgnot += share;
          allocated += share;
        }
      }
    }
    const remainder = pool - allocated;
    if (remainder > 0) {
      raider.claimableUgnot += remainder;
    }

    const activeParticipants = next.leaderboard.filter(
      (r) => r.waveDamage > 0
    ).length;

    raider.bossKills += 1;
    const wasCustom = Boolean(next.boss.isCustom);
    if (wasCustom) {
      raider.highestTitle = "Siege Breaker";
    } else {
      raider.highestTitle =
        next.boss.wave === MAX_WAVES
          ? "Wave 100 Grand Slayer"
          : `Wave ${next.boss.wave} Slayer`;
    }
    if (!wasCustom && next.boss.wave % 10 === 0) {
      raider.architectTokens = (raider.architectTokens ?? 0) + 1;
    }

    const nextGenome = evolveGenomeFromTelemetry(next.boss.wave, tel);
    const mutationDesc = wasCustom
      ? "Raiders Breached Siege"
      : `${nextGenome.carapaceLabel} + ${nextGenome.traitLabel}`;

    next.chronicles = [
      {
        wave: next.boss.wave,
        bossName: next.boss.name,
        archetype: next.boss.archetype,
        maxHp: next.boss.maxHp,
        slayerAddr: raider.address,
        slayerCallsign: raider.callsign,
        bountyDistributedUgnot: pool,
        raidersCount: activeParticipants,
        defeatedHeight: height,
        vanguardPct: nextGenome.srcVanguardPct,
        arcanistPct: nextGenome.srcArcanistPct,
        roguePct: nextGenome.srcRoguePct,
        spawnedMutation: mutationDesc,
        isCustom: wasCustom,
      },
      ...next.chronicles,
    ];

    for (const r of next.leaderboard) {
      if (r.waveDamage > 0 && !r.relics.includes(relic)) {
        r.relics.push(relic);
      }
      r.waveDamage = 0;
    }

    next.totalBossesSlain += 1;
    next.totalBountyPaidUgnot += pool;

    if (wasCustom) {
      if (next.savedNpcBoss) {
        next.boss = next.savedNpcBoss;
        next.waveTelemetry = next.savedNpcTelemetry || emptyTelemetry();
        next.savedNpcBoss = undefined;
        next.savedNpcTelemetry = undefined;
      } else {
        next.waveTelemetry = emptyTelemetry();
        next.boss = buildWaveBoss(1, height, genesisGenome());
      }
    } else {
      next.waveTelemetry = emptyTelemetry();
      const nextWave = next.boss.wave >= MAX_WAVES ? 1 : next.boss.wave + 1;
      next.boss = buildWaveBoss(nextWave, height, nextGenome);
    }
  }

  next.leaderboard = sortLeaderboard(next.leaderboard);
  return { next, entry };
}

export function practiceForgeCustomBoss(
  prev: ArenaState,
  addr: string,
  input: ForgeBossInput
): ArenaState {
  const next = cloneState(prev);
  if (next.boss.isCustom) {
    throw new Error("A custom boss siege is already active.");
  }
  next.chainHeight += 1;

  let raider = next.leaderboard.find((r) => r.address === addr);
  if (!raider) {
    raider = {
      address: addr,
      callsign: "Architect",
      classId: "vanguard",
      totalDamage: 0,
      waveDamage: 0,
      xp: 0,
      level: 1,
      relics: [],
      bossKills: 0,
      strikesCount: 0,
      strikeCooldown: 0,
      specialCooldown: 0,
      claimableUgnot: 0,
      totalEarnedUgnot: 0,
      highestTitle: "Tavern Initiate",
      architectTokens: 0,
      architectWins: 0,
    };
    next.leaderboard.push(raider);
    next.raidersCount = next.leaderboard.length;
  }

  const stakeUgnot = Math.floor(input.stakeUgnot);
  if ((raider.architectTokens ?? 0) > 0) {
    if (stakeUgnot < MIN_ARCHITECT_STAKE_UGNOT) {
      throw new Error("Architect License requires at least 1.00 GNOT stake.");
    }
    raider.architectTokens = (raider.architectTokens ?? 1) - 1;
  } else if (stakeUgnot < MIN_CHARTER_STAKE_UGNOT) {
    throw new Error("Patron Charter requires at least 2.00 GNOT stake.");
  }

  for (const r of next.leaderboard) {
    r.waveDamage = 0;
  }

  next.savedNpcBoss = cloneState(next).boss;
  next.savedNpcTelemetry = next.waveTelemetry
    ? { ...next.waveTelemetry }
    : emptyTelemetry();
  next.waveTelemetry = emptyTelemetry();

  const carapaceLabel =
    input.carapace === "ironplate"
      ? "Ironplate"
      : input.carapace === "nullward"
      ? "Nullward"
      : "Shadowscale";
  const resistClass: ClassID =
    input.carapace === "ironplate"
      ? "vanguard"
      : input.carapace === "nullward"
      ? "arcanist"
      : "rogue";
  const weakClass: ClassID =
    input.carapace === "ironplate"
      ? "arcanist"
      : input.carapace === "nullward"
      ? "rogue"
      : "vanguard";
  const traitLabel =
    input.trait === "runic_dampener"
      ? "Runic Dampener"
      : input.trait === "apex_frenzy"
      ? "Apex Frenzy"
      : "Hardened Hide";
  const shieldStacks = input.trait === "runic_dampener" ? 3 : 0;
  const maxHp = customBossMaxHp(stakeUgnot);
  const cleanName = input.name.trim().slice(0, 26) || "Iron Sentinel";

  next.boss = {
    wave: next.savedNpcBoss.wave,
    name: cleanName,
    subtitle: `Forged by ${raider.callsign}`,
    archetype: input.archetype,
    maxHp,
    currentHp: maxHp,
    enraged: false,
    sunderCharges: 0,
    sunderExpiry: 0,
    resonanceCharges: 0,
    resonanceExpiry: 0,
    bountyPoolUgnot: stakeUgnot,
    spawnedHeight: next.chainHeight,
    totalStrikes: 0,
    isCustom: true,
    creator: raider.address,
    creatorCallsign: raider.callsign,
    defenderStakeUgnot: stakeUgnot,
    challengerFeePoolUgnot: 0,
    deadlineHeight: next.chainHeight + SURVIVAL_WINDOW_BLOCKS,
    genome: {
      active: true,
      carapace: input.carapace,
      carapaceLabel,
      resistClass,
      weakClass,
      trait: input.trait,
      traitLabel,
      shieldStacks,
      maxShieldStacks: shieldStacks,
      enrageThresholdPct: input.trait === "apex_frenzy" ? 45 : 30,
      srcVanguardPct: 0,
      srcArcanistPct: 0,
      srcRoguePct: 0,
      srcSpecialPct: 0,
      originSummary: `Forged by ${raider.callsign}`,
    },
  };

  next.leaderboard = sortLeaderboard(next.leaderboard);
  return next;
}

export function practiceSimulateRaiderSiege(prev: ArenaState): {
  next: ArenaState;
  entry: CombatLogEntry;
} {
  if (!prev.boss.isCustom) {
    return practiceAllyCombo(prev);
  }
  const staged = cloneState(prev);
  staged.boss.challengerFeePoolUgnot =
    (staged.boss.challengerFeePoolUgnot ?? 0) + SIEGE_TRIBUTE_UGNOT;
  staged.boss.bountyPoolUgnot += SIEGE_TRIBUTE_UGNOT;

  const allyAddr =
    staged.boss.totalStrikes % 2 === 0 ? ALLY_VANGUARD_ADDR : ALLY_ARCANIST_ADDR;
  const useSpecial = staged.boss.totalStrikes % 3 !== 0;
  return practiceAttack(staged, allyAddr, useSpecial);
}

export function practiceClaimBossVictory(
  prev: ArenaState,
  fastForward = false
): { next: ArenaState; payoutUgnot: number } {
  const next = cloneState(prev);
  if (!next.boss.isCustom) {
    throw new Error("No active custom boss siege to claim.");
  }
  const deadline = next.boss.deadlineHeight ?? next.chainHeight;
  if (fastForward && next.chainHeight <= deadline) {
    next.chainHeight = deadline + 1;
  }
  if (next.chainHeight <= deadline) {
    throw new Error(
      `Siege window active for ${deadline - next.chainHeight + 1} more blocks.`
    );
  }

  const stake = next.boss.defenderStakeUgnot ?? 0;
  const fees = next.boss.challengerFeePoolUgnot ?? 0;
  const architectPayout = stake + fees;
  const extraSponsored = Math.max(0, next.boss.bountyPoolUgnot - architectPayout);

  const creator = next.leaderboard.find((r) => r.address === next.boss.creator);
  if (creator) {
    creator.claimableUgnot += architectPayout;
    creator.architectWins = (creator.architectWins ?? 0) + 1;
    creator.highestTitle = "Master Architect";
  }
  next.totalBountyPaidUgnot += architectPayout;

  for (const r of next.leaderboard) {
    r.waveDamage = 0;
  }

  next.chronicles = [
    {
      wave: next.boss.wave,
      bossName: `${next.boss.name} [SURVIVED]`,
      archetype: next.boss.archetype,
      maxHp: next.boss.maxHp,
      slayerAddr: next.boss.creator || PRACTICE_PLAYER_ADDR,
      slayerCallsign: next.boss.creatorCallsign || "Architect",
      bountyDistributedUgnot: architectPayout,
      raidersCount: next.boss.totalStrikes,
      defeatedHeight: next.chainHeight,
      spawnedMutation: "Architect Defended Siege",
      isCustom: true,
    },
    ...next.chronicles,
  ];

  if (next.savedNpcBoss) {
    next.boss = next.savedNpcBoss;
    next.boss.bountyPoolUgnot += extraSponsored;
    next.waveTelemetry = next.savedNpcTelemetry || emptyTelemetry();
    next.savedNpcBoss = undefined;
    next.savedNpcTelemetry = undefined;
  } else {
    next.waveTelemetry = emptyTelemetry();
    next.boss = buildWaveBoss(1, next.chainHeight, genesisGenome());
  }

  next.leaderboard = sortLeaderboard(next.leaderboard);
  return { next, payoutUgnot: architectPayout };
}

export function practiceJumpWave(prev: ArenaState, wave: number): ArenaState {
  const next = cloneState(prev);
  next.chainHeight += 1;
  for (const r of next.leaderboard) {
    r.waveDamage = 0;
  }
  next.waveTelemetry = emptyTelemetry();
  const w = normalizeWave(wave);
  if (w === 1) {
    next.boss = buildWaveBoss(1, next.chainHeight, genesisGenome());
    return next;
  }

  const domCycle = (w - 2) % 3;
  const traitCycle = (w - 2) % 3;
  const simTel: WaveTelemetry = {
    vanguardDamage: domCycle === 1 ? 680 : 160,
    arcanistDamage: domCycle === 2 ? 680 : 160,
    rogueDamage: domCycle === 0 ? 680 : 160,
    basicDamage: traitCycle === 1 ? 720 : 280,
    specialDamage: traitCycle === 0 ? 720 : 280,
    strikesToKill: traitCycle === 2 ? 4 : 8,
  };
  const evolved = evolveGenomeFromTelemetry(w - 1, simTel);
  next.boss = buildWaveBoss(w, next.chainHeight, evolved);
  return next;
}

export function practiceAllyCombo(prev: ArenaState): {
  next: ArenaState;
  entry: CombatLogEntry;
} {
  const allyAddr =
    prev.boss.sunderCharges === 0 ? ALLY_VANGUARD_ADDR : ALLY_ARCANIST_ADDR;
  return practiceAttack(prev, allyAddr, true);
}

export function practiceFundBounty(
  prev: ArenaState,
  ugnotAmount: number
): ArenaState {
  const next = cloneState(prev);
  next.chainHeight += 1;
  next.boss.bountyPoolUgnot += Math.floor(ugnotAmount);
  return next;
}

export function practiceClaimBounty(
  prev: ArenaState,
  addr: string
): { next: ArenaState; claimed: number } {
  const next = cloneState(prev);
  const raider = next.leaderboard.find((r) => r.address === addr);
  if (!raider || raider.claimableUgnot <= 0) {
    throw new Error("No claimable bounty available yet.");
  }
  const claimed = raider.claimableUgnot;
  raider.claimableUgnot = 0;
  raider.totalEarnedUgnot += claimed;
  return { next, claimed };
}
