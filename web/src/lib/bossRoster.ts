export type BossArchetype = "drake" | "golem" | "lich" | "wyrm";

export const MAX_WAVES = 100;

export interface BossBlueprint {
  wave: number;
  act: number;
  name: string;
  subtitle: string;
  archetype: BossArchetype;
}

export const ACT_NAMES: readonly string[] = [
  "Act I: The Tavern Cellar",
  "Act II: The Smoldering Foundry",
  "Act III: The Emerald Underroot",
  "Act IV: The Sunken Cistern",
  "Act V: The Gilded Catacombs",
  "Act VI: The Frostbite Gallery",
  "Act VII: The Obsidian Spire",
  "Act VIII: The Clockwork Crypt",
  "Act IX: The Astral Rift",
  "Act X: The Ironhearth Sanctum",
];

const RAW_ROSTER: readonly [string, string, BossArchetype][] = [
  // Act I: The Tavern Cellar (1-10)
  ["Cindermaw Drake", "Tavern Cellar Wyrmling", "drake"],
  ["Grimforge Golem", "Obsidian Anvil Sentinel", "golem"],
  ["Hollow Crown Lich", "Sovereign of Ash", "lich"],
  ["Abyssal Tavern Wyrm", "Deepcellar Elder", "wyrm"],
  ["Sootwing Hatchling", "Chimney Ember Stalker", "drake"],
  ["Caskbound Colossus", "Iron-Hooped Cellar Warden", "golem"],
  ["Maltbone Necromancer", "Keeper of Soured Vintages", "lich"],
  ["Gutterfang Serpent", "Subterranean Drain Coil", "wyrm"],
  ["Brazierclaw Scalding", "Hearthfire Winged Scourge", "drake"],
  ["Valkor the Cellar Lord", "Act I Milestone Tyrant", "golem"],

  // Act II: The Smoldering Foundry (11-20)
  ["Ashveil Wraithking", "Lord of Cold Furnaces", "lich"],
  ["Slagburrow Leviathan", "Molten Trench Devourer", "wyrm"],
  ["Pyrecrest Flayer", "Bellows-Born Sky Hunter", "drake"],
  ["Anvilheart Juggernaut", "Hammered Steel Monolith", "golem"],
  ["Cindertome Archon", "Scribe of Scorched Runes", "lich"],
  ["Crucible Maw", "Eater of Liquid Iron", "wyrm"],
  ["Sparktalon Matriarch", "Broodmother of the Flue", "drake"],
  ["Brimstone Automaton", "Sulfur-Fueled Bastion", "golem"],
  ["Pale Smelter Shade", "Ghost of the First Smith", "lich"],
  ["Ignisrex the Forgebreaker", "Act II Milestone Tyrant", "wyrm"],

  // Act III: The Emerald Underroot (21-30)
  ["Briarscale Glider", "Thorn-Winged Canopy Fiend", "drake"],
  ["Mossplate Titan", "Ancient Pillar of Loam", "golem"],
  ["Sporecrown Hierophant", "Oracle of the Blighted Oak", "lich"],
  ["Rootcoil Basilisk", "Strangler of Stone Arches", "wyrm"],
  ["Venomglint Wyvern", "Jade-Fang Ravine Terror", "drake"],
  ["Verdant Cairnbound", "Runed Dolmen Guardian", "golem"],
  ["Witherbranch Seer", "Whisperer in Dead Bark", "lich"],
  ["Mirejaw Hydra", "Seven-Lair Bog Crawler", "wyrm"],
  ["Fernblade Skyterror", "Razorleaf Gale Drake", "drake"],
  ["Sylvarok the Root Sovereign", "Act III Milestone Tyrant", "lich"],

  // Act IV: The Sunken Cistern (31-40)
  ["Brinecoil Eel-King", "Flooded Vault Sovereign", "wyrm"],
  ["Tidecrest Snapper", "Salt-Mist Winged Predator", "drake"],
  ["Coralclad Sentinel", "Barnacle-Armored Bulwark", "golem"],
  ["Drowned Cantor", "Choirmaster of the Deep Well", "lich"],
  ["Abyssmouth Lamprey", "Lantern-Eyed Trench Horror", "wyrm"],
  ["Stormfin Skydrake", "Tempest Basin Marauder", "drake"],
  ["Basalt Lockkeeper", "Sluicegate Stone Behemoth", "golem"],
  ["Kelpbound Prelate", "Saint of Sunken Bells", "lich"],
  ["Riptide Ouroboros", "Endless Whirlpool Coil", "wyrm"],
  ["Thalassor the Depthwarden", "Act IV Milestone Tyrant", "drake"],

  // Act V: The Gilded Catacombs (41-50)
  ["Bullion Hulk", "Smelted Tribute Construct", "golem"],
  ["Taxman Ossuary", "Collector of Final Debts", "lich"],
  ["Coinscale Hoardwyrm", "Sleeper Under Vaults", "wyrm"],
  ["Aurelia the Brasswing", "Clockwork Treasury Drake", "drake"],
  ["Crownvault Gargoyle", "Gilded Crypt Watchman", "golem"],
  ["Sovereign Midas-Shade", "Cursed Hand of Amber", "lich"],
  ["Giltfang Lindworm", "Devourer of Signet Rings", "wyrm"],
  ["Sunforged Screecher", "Gleaming Chandelier Terror", "drake"],
  ["Onyx Vaultbreaker", "Seal-Crushing Relic Giant", "golem"],
  ["Aurexion the Mint Emperor", "Act V Milestone Tyrant", "lich"],

  // Act VI: The Frostbite Gallery (51-60)
  ["Glacierjaw Worm", "Tunneler of Rime Caverns", "wyrm"],
  ["Hoarfrost Swooper", "Icicle-Tipped Gale Hunter", "drake"],
  ["Permafrost Warden", "Frozen Obelisk Walker", "golem"],
  ["Chillmarrow Canticle", "Bard of the Silent Blizzard", "lich"],
  ["Rimebelly Kraken", "Sub-Zero Rift Stalker", "wyrm"],
  ["Sleetwing Ravager", "Hailstorm Peak Drifter", "drake"],
  ["Cryostone Bastion", "Shard-Crowned Ice Giant", "golem"],
  ["Shiverthrone Magus", "Archmage of Pale Winter", "lich"],
  ["Borealis Greatwyrm", "Sky-Ribbon Frost Serpent", "wyrm"],
  ["Kaldryx the Winter Fang", "Act VI Milestone Tyrant", "drake"],

  // Act VII: The Obsidian Spire (61-70)
  ["Glasshide Colossus", "Volcanic Mirror Golem", "golem"],
  ["Vespera the Bone-Scribe", "Archivist of Forbidden Oaths", "lich"],
  ["Shadowcoil Dreadwyrm", "Spire-Encircling Phantom", "wyrm"],
  ["Nightflare Raptor", "Eclipse-Winged Sentinel", "drake"],
  ["Gravestone Engine", "Tower-Bound Siege Relic", "golem"],
  ["Malakor the Dusk Prophet", "Herald of Sinking Moons", "lich"],
  ["Voidtrench Viper", "Crevice-Born Null Fang", "wyrm"],
  ["Umbracrest Tyrant", "Crown of the Upper Battlement", "drake"],
  ["Shaleborn Dreadnought", "Living Rampart of Night", "golem"],
  ["Noctyris the Spire Queen", "Act VII Milestone Tyrant", "lich"],

  // Act VIII: The Clockwork Crypt (71-80)
  ["Pendulum Greatserpent", "Coiled Brass Time-Eater", "wyrm"],
  ["Cogwing Harrier", "Spring-Driven Vault Drake", "drake"],
  ["Chrono-Anvil Titan", "Keeper of the Tenth Chime", "golem"],
  ["Ticking Pharaoh", "Wound-Up Automaton Lich", "lich"],
  ["Mainspring Leviathan", "Breaker of Gear-Shafts", "wyrm"],
  ["Escapement Shrike", "Razor-Dialed Sky Construct", "drake"],
  ["Torsion Monolith", "Iron Pendulum Guardian", "golem"],
  ["Hourglass Sovereign", "Master of Reversed Sand", "lich"],
  ["Astrolabe Coiler", "Orbit-Crushing Brass Wyrm", "wyrm"],
  ["Horologus the Epoch Engine", "Act VIII Milestone Tyrant", "golem"],

  // Act IX: The Astral Rift (81-90)
  ["Starshard Glider", "Nebula-Forged Comet Drake", "drake"],
  ["Meteorite Idol", "Fallen Crater Colossus", "golem"],
  ["Voidstar Prelate", "Priest of Dying Suns", "lich"],
  ["Quasar World-Eater", "Drifter Between Realms", "wyrm"],
  ["Solaris Dreadwing", "Corona-Plated Sky Terror", "drake"],
  ["Gravity Well Guardian", "Dense-Core Rift Construct", "golem"],
  ["Eclipse Necrolord", "Binder of Dark Constellations", "lich"],
  ["Singularity Wyrm", "Folded-Space Devourer", "wyrm"],
  ["Supernova Broodlord", "Heart of the Shattered Sky", "drake"],
  ["Aetherion the Rift Weaver", "Act IX Milestone Tyrant", "lich"],

  // Act X: The Ironhearth Sanctum (91-100)
  ["Primordial Hearthgolem", "First Pillar of the Realm", "golem"],
  ["Grand Inquisitor Ash", "Judge of Fallen Guilds", "lich"],
  ["Genesis Cinderwyrm", "Ember of the Zero Block", "wyrm"],
  ["Dragonlord Kaelthar", "Marshal of the Emerald Flame", "drake"],
  ["Sanctum World-Anvil", "Unbroken Core of Ironhearth", "golem"],
  ["High Lich Morvath", "Keeper of the Final Ledger", "lich"],
  ["Cataclysmic Jormung", "Ring-Breaker of Onyx", "wyrm"],
  ["Apex Drake Velgor", "Scourge of a Hundred Waves", "drake"],
  ["Eternity Vault Titan", "Last Gatekeeper of the Crown", "golem"],
  ["Ironhearth Prime, Eternal Wyrm", "Final Wave 100 Apex Sovereign", "wyrm"],
];

export const BOSS_ROSTER: readonly BossBlueprint[] = RAW_ROSTER.map(
  ([name, subtitle, archetype], idx) => ({
    wave: idx + 1,
    act: Math.floor(idx / 10) + 1,
    name,
    subtitle,
    archetype,
  })
);

export function normalizeWave(wave: number): number {
  if (!Number.isFinite(wave) || wave < 1) return 1;
  const floored = Math.floor(wave);
  if (floored > MAX_WAVES) {
    return ((floored - 1) % MAX_WAVES) + 1;
  }
  return floored;
}

export function getBossBlueprint(wave: number): BossBlueprint {
  const w = normalizeWave(wave);
  return BOSS_ROSTER[w - 1];
}

export function bossMaxHPForWave(wave: number): number {
  const w = normalizeWave(wave);
  if (w === 1) return 1200;
  if (w === 2) return 2800;
  if (w === 3) return 5500;
  if (w === 4) return 7500;
  if (w === MAX_WAVES) return 750000;
  const n = w - 4;
  let raw = 7500 + n * 1800 + n * n * 45;
  if (w % 10 === 0) {
    raw = Math.floor((raw * 125) / 100);
  }
  return Math.floor((raw + 50) / 100) * 100;
}

export function practiceBountyForWave(wave: number): number {
  const w = normalizeWave(wave);
  if (w === 1) return 2_500_000;
  if (w === 2) return 4_000_000;
  if (w === 3) return 6_000_000;
  if (w === 4) return 8_000_000;
  if (w === MAX_WAVES) return 100_000_000;
  const bonus = w % 10 === 0 ? 5_000_000 : 0;
  return 8_000_000 + (w - 4) * 500_000 + bonus;
}
