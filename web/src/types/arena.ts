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
  generation?: number;
  lineageHash?: string;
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
  pluginId?: string;
  pluginPkgPath?: string;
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
  cursedWins?: number;
  cursedSlashes?: number;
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
  savedNpcWaveDamage?: Record<string, number>;
  practiceDepositedUgnot?: number;
  practiceWithdrawnUgnot?: number;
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

export type CursedAction = "strike" | "ward" | "betray";

export type CursedPhase =
  | "lobby"
  | "commit"
  | "reveal"
  | "vote"
  | "cancelled"
  | "settled_loyal"
  | "settled_cursed"
  | "settled_refund"
  | string;

export interface CursedPlayer {
  address: string;
  callsign: string;
  stakeUgnot: number;
  darkPactEarned: number;
  loyalDamage: number;
  successfulPacts: number;
  corruption: number;
  alive: boolean;
  exiled: boolean;
  slashed: boolean;
  committed: boolean;
  revealed: boolean;
  lastAction: string;
}

export interface CursedRoom {
  id: number;
  bossName: string;
  host: string;
  maxPlayers: number;
  entryStakeUgnot: number;
  poolUgnot: number;
  slashPoolUgnot: number;
  bossMaxHp: number;
  bossHp: number;
  phase: CursedPhase;
  round: number;
  lobbyDeadline: number;
  voteDeadline: number;
  commitDomain: string;
  commitDeadline: number;
  revealDeadline: number;
  commitCount: number;
  revealCount: number;
  outcomeSummary: string;
  players: CursedPlayer[];
}

export interface RegisteredPlugin {
  id: string;
  pkgPath: string;
  author: string;
  name: string;
  title: string;
  archetype: string;
  carapace: string;
  trait: string;
  registeredAt: number;
  spawnCount: number;
  ruleSummary?: string;
}

export interface VaultAuditSnapshot {
  totalDepositedUgnot: number;
  totalWithdrawnUgnot: number;
  netVaultUgnot: number;
  claimableUgnot: number;
  activeBossPoolUgnot: number;
  savedNpcPoolUgnot: number;
  cursedEscrowUgnot: number;
  totalAccountedUgnot: number;
  driftUgnot: number;
  solvent: boolean;
  genomeGeneration: number;
  genomeLineageHash: string;
  leaderboardCached: number;
  totalRaiders: number;
  registeredPlugins: number;
  totalCursedRooms: number;
}

export interface SavedCursedSecret {
  action: CursedAction;
  salt: string;
  digest: string;
  domain: string;
  savedAt: number;
}
