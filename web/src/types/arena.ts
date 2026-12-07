export type ClassID = "vanguard" | "arcanist" | "rogue";
export type CarapaceID = "genesis" | "ironplate" | "nullward" | "shadowscale" | string;
export type TraitID = "none" | "apex_frenzy" | "runic_dampener" | "hardened_hide" | string;
export type ThemeMode = "dark" | "light";
export type MobileTab = "raid" | "bounty" | "chronicle" | "chain";

export interface BossGenome {
  active: boolean;
  carapace: CarapaceID;
  carapaceLabel: string;
  resistClass: ClassID | "";
  weakClass: ClassID | "";
  trait: TraitID;
  traitLabel: string;
  shieldStacks: number;
  maxShieldStacks: number;
  enrageThresholdPct: number;
  srcVanguardPct: number;
  srcArcanistPct: number;
  srcRoguePct: number;
  srcSpecialPct: number;
  originSummary: string;
}

export interface WaveTelemetry {
  vanguardDamage: number;
  arcanistDamage: number;
  rogueDamage: number;
  basicDamage: number;
  specialDamage: number;
  strikesToKill: number;
}

export interface BossState {
  wave: number;
  name: string;
  subtitle: string;
  archetype: "drake" | "golem" | "lich" | "wyrm" | string;
  maxHp: number;
  currentHp: number;
  enraged: boolean;
  sunderCharges: number;
  sunderExpiry: number;
  resonanceCharges: number;
  resonanceExpiry: number;
  bountyPoolUgnot: number;
  spawnedHeight: number;
  totalStrikes: number;
  genome?: BossGenome;
  isCustom?: boolean;
  creator?: string;
  creatorCallsign?: string;
  defenderStakeUgnot?: number;
  challengerFeePoolUgnot?: number;
  deadlineHeight?: number;
}

export interface ForgeBossInput {
  name: string;
  archetype: "drake" | "golem" | "lich" | "wyrm";
  carapace: "ironplate" | "nullward" | "shadowscale";
  trait: "runic_dampener" | "hardened_hide" | "apex_frenzy";
  stakeUgnot: number;
}

export interface RaiderProfile {
  address: string;
  callsign: string;
  classId: ClassID;
  totalDamage: number;
  waveDamage: number;
  xp: number;
  level: number;
  relics: string[];
  bossKills: number;
  strikesCount: number;
  strikeCooldown: number;
  specialCooldown: number;
  claimableUgnot: number;
  totalEarnedUgnot: number;
  highestTitle: string;
  architectTokens?: number;
  architectWins?: number;
}

export interface CombatLogEntry {
  id: number;
  wave: number;
  height: number;
  attacker: string;
  callsign: string;
  classId: ClassID;
  actionName: string;
  damage: number;
  crit: boolean;
  comboTag: string;
  killingBlow: boolean;
  bossHpAfter: number;
}

export interface ChronicleEntry {
  wave: number;
  bossName: string;
  archetype: string;
  maxHp: number;
  slayerAddr: string;
  slayerCallsign: string;
  bountyDistributedUgnot: number;
  raidersCount: number;
  defeatedHeight: number;
  vanguardPct?: number;
  arcanistPct?: number;
  roguePct?: number;
  spawnedMutation?: string;
  isCustom?: boolean;
}

export interface ArenaState {
  chainHeight: number;
  totalRaidDamage: number;
  totalBossesSlain: number;
  totalBountyPaidUgnot: number;
  raidersCount: number;
  boss: BossState;
  leaderboard: RaiderProfile[];
  combatLog: CombatLogEntry[];
  chronicles: ChronicleEntry[];
  waveTelemetry?: WaveTelemetry;
  savedNpcBoss?: BossState;
  savedNpcTelemetry?: WaveTelemetry;
}

export interface RaiderStateResponse {
  enlisted: boolean;
  chainHeight: number;
  raider: RaiderProfile | null;
}

export interface FloatingPopup {
  id: number;
  damage: number;
  crit: boolean;
  label: string;
}
