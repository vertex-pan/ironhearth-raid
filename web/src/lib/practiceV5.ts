import type {
  ArenaState,
  CursedAction,
  CursedPlayer,
  CursedRoom,
  RegisteredPlugin,
  VaultAuditSnapshot,
} from "../types/arena";
import {
  computeCommitDigest,
  computeCursedDomain,
  generateRandomSalt,
  verifyCommitDigest,
} from "./cursedCrypto";
import {
  GENESIS_LINEAGE_HASH,
  PRACTICE_PLAYER_ADDR,
  upgradeTitle,
} from "./practiceEngine";

export const CURSED_MIN_PLAYERS = 3;
export const CURSED_MAX_PLAYERS = 5;
export const CURSED_MAX_ROUNDS = 3;
export const CURSED_MIN_STAKE_UGNOT = 500_000;
export const CURSED_BASE_HP_PER_PLAYER = 260;
export const CURSED_STRIKE_DMG = 140;
export const CURSED_WARD_DMG = 80;
export const CURSED_BETRAY_HEAL = 100;

export const INITIAL_PRACTICE_PLUGINS: RegisteredPlugin[] = [
  {
    id: "onyx-tax-collector",
    pkgPath: "gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_bosses",
    author: "g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd",
    name: "Onyx Tax Collector",
    title: "Auditor of Unpaid Gas",
    archetype: "golem",
    carapace: "ironplate",
    trait: "runic_dampener",
    registeredAt: 12040,
    spawnCount: 0,
    ruleSummary: "Specials -20% above 50% HP | Arcanist +25% below 50% HP",
  },
  {
    id: "epoch-clockwarden",
    pkgPath: "gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_bosses",
    author: "g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd",
    name: "Epoch Clockwarden",
    title: "Keeper of Block Finality",
    archetype: "lich",
    carapace: "nullward",
    trait: "apex_frenzy",
    registeredAt: 12040,
    spawnCount: 0,
    ruleSummary: "Rogue -15% above 45% HP | Vanguard +20% below 45% HP",
  },
];

const CURSED_BOT_ROSTER = [
  {
    address: "g1ally00000ironhearth000vanguard0002",
    callsign: "Aldric-Shield",
  },
  {
    address: "g1ally00000ironhearth000arcanist0003",
    callsign: "Lyra-Ember",
  },
  {
    address: "g1bot000000ironhearth000rogue0000004",
    callsign: "Kael-Whisper",
  },
  {
    address: "g1bot000000ironhearth000warden000005",
    callsign: "Sera-Aegis",
  },
];

export interface PracticeHiddenCommit {
  digest: string;
  botAction?: CursedAction;
  botSalt?: string;
}

export interface PracticeCursedInternal {
  room: CursedRoom;
  commits: Record<string, PracticeHiddenCommit>;
}

function cloneArena(arena: ArenaState): ArenaState {
  return JSON.parse(JSON.stringify(arena)) as ArenaState;
}

function cloneRooms(rooms: PracticeCursedInternal[]): PracticeCursedInternal[] {
  return JSON.parse(JSON.stringify(rooms)) as PracticeCursedInternal[];
}

function splitProportional(total: number, weights: number[]): number[] {
  const n = weights.length;
  if (n === 0) return [];
  const shares = new Array<number>(n).fill(0);
  if (total <= 0) return shares;
  const totalWeight = weights.reduce((acc, w) => acc + (w > 0 ? w : 0), 0);
  if (totalWeight <= 0) {
    shares[0] = total;
    return shares;
  }
  let allocated = 0;
  for (let i = 0; i < n; i++) {
    const w = weights[i] > 0 ? weights[i] : 0;
    const share = Math.floor((total * w) / totalWeight);
    shares[i] = share;
    allocated += share;
  }
  const rem = total - allocated;
  if (rem > 0) shares[0] += rem;
  return shares;
}

function settlePracticeCursedRoom(
  arena: ArenaState,
  room: CursedRoom,
  outcome: "settled_loyal" | "settled_cursed" | "settled_refund",
  summary: string
): void {
  const totalPool = room.poolUgnot;
  room.poolUgnot = 0;

  if (totalPool > 0 && room.players.length > 0) {
    const payouts = new Array<number>(room.players.length).fill(0);

    if (outcome === "settled_loyal") {
      const loyalIdx: number[] = [];
      const weights: number[] = [];
      room.players.forEach((p, idx) => {
        if (p.alive && !p.slashed && !p.exiled && p.corruption === 0) {
          loyalIdx.push(idx);
          weights.push(p.loyalDamage > 0 ? p.loyalDamage : 1);
        }
      });
      if (loyalIdx.length === 0) {
        const shares = splitProportional(
          totalPool,
          room.players.map(() => 1)
        );
        shares.forEach((s, idx) => {
          payouts[idx] = s;
        });
      } else {
        const shares = splitProportional(totalPool, weights);
        loyalIdx.forEach((idx, k) => {
          payouts[idx] = shares[k];
        });
      }
    } else if (outcome === "settled_cursed") {
      const pactIdx: number[] = [];
      const weights: number[] = [];
      room.players.forEach((p, idx) => {
        if (p.alive && !p.slashed && !p.exiled && p.successfulPacts > 0) {
          pactIdx.push(idx);
          weights.push(p.successfulPacts);
        }
      });
      if (pactIdx.length === 0) {
        const shares = splitProportional(
          totalPool,
          room.players.map(() => 1)
        );
        shares.forEach((s, idx) => {
          payouts[idx] = s;
        });
      } else {
        const shares = splitProportional(totalPool, weights);
        pactIdx.forEach((idx, k) => {
          payouts[idx] = shares[k];
        });
      }
    } else {
      const activeIdx: number[] = [];
      const weights: number[] = [];
      room.players.forEach((p, idx) => {
        if (!p.slashed && !p.exiled && p.stakeUgnot > 0) {
          activeIdx.push(idx);
          weights.push(p.stakeUgnot + p.darkPactEarned);
        }
      });
      if (activeIdx.length === 0) {
        const shares = splitProportional(
          totalPool,
          room.players.map(() => 1)
        );
        shares.forEach((s, idx) => {
          payouts[idx] = s;
        });
      } else {
        const shares = splitProportional(totalPool, weights);
        activeIdx.forEach((idx, k) => {
          payouts[idx] = shares[k];
        });
      }
    }

    const allocated = payouts.reduce((a, b) => a + b, 0);
    if (allocated !== totalPool) {
      payouts[0] += totalPool - allocated;
    }

    room.players.forEach((p, idx) => {
      const payout = payouts[idx];
      if (payout > 0) {
        const rp = arena.leaderboard.find((r) => r.address === p.address);
        if (rp) {
          rp.claimableUgnot += payout;
          if (
            outcome === "settled_loyal" &&
            p.alive &&
            !p.slashed &&
            !p.exiled &&
            p.corruption === 0
          ) {
            rp.cursedWins = (rp.cursedWins ?? 0) + 1;
            rp.highestTitle = upgradeTitle(rp.highestTitle, "Cursed Survivor");
          } else if (
            outcome === "settled_cursed" &&
            p.alive &&
            !p.slashed &&
            !p.exiled &&
            p.successfulPacts > 0
          ) {
            rp.cursedWins = (rp.cursedWins ?? 0) + 1;
            rp.highestTitle = upgradeTitle(rp.highestTitle, "Dark Pact Master");
          }
        } else {
          // Bot seat without a leaderboard profile receives direct wallet settlement.
          arena.practiceWithdrawnUgnot =
            (arena.practiceWithdrawnUgnot ?? 0) + payout;
        }
      }
      p.stakeUgnot = 0;
      p.darkPactEarned = 0;
    });
  }

  room.slashPoolUgnot = 0;
  room.phase = outcome;
  room.outcomeSummary = summary;
}

function finalizeAfterLastRound(arena: ArenaState, room: CursedRoom): void {
  const hasWinner = room.players.some(
    (p) => p.alive && !p.slashed && !p.exiled && p.successfulPacts > 0
  );
  if (hasWinner) {
    settlePracticeCursedRoom(
      arena,
      room,
      "settled_cursed",
      "Dark Pact succeeded — Betrayers claimed the pot!"
    );
    return;
  }
  settlePracticeCursedRoom(
    arena,
    room,
    "settled_refund",
    "Boss survived without an active Dark Pact; stakes returned"
  );
}

export function practiceCreateCursedRoom(
  prevArena: ArenaState,
  prevRooms: PracticeCursedInternal[],
  bossName: string,
  maxPlayers: number,
  stakeUgnot: number
): { arena: ArenaState; rooms: PracticeCursedInternal[]; roomId: number } {
  const safeMax = Math.floor(maxPlayers);
  if (safeMax < CURSED_MIN_PLAYERS || safeMax > CURSED_MAX_PLAYERS) {
    throw new Error("maxPlayers must be between 3 and 5.");
  }
  const safeStake = Math.floor(stakeUgnot);
  if (safeStake < CURSED_MIN_STAKE_UGNOT) {
    throw new Error("Minimum Cursed Raid entry stake is 0.50 GNOT (500,000 ugnot).");
  }

  const arena = cloneArena(prevArena);
  const rooms = cloneRooms(prevRooms);
  arena.chainHeight += 1;

  const hostProfile = arena.leaderboard.find(
    (r) => r.address === PRACTICE_PLAYER_ADDR
  );
  const roomId =
    rooms.reduce((maxId, item) => Math.max(maxId, item.room.id), 0) + 1;

  const hostPlayer: CursedPlayer = {
    address: PRACTICE_PLAYER_ADDR,
    callsign: hostProfile?.callsign || "PracticeRaider",
    stakeUgnot: safeStake,
    darkPactEarned: 0,
    loyalDamage: 0,
    successfulPacts: 0,
    corruption: 0,
    alive: true,
    exiled: false,
    slashed: false,
    committed: false,
    revealed: false,
    lastAction: "",
  };

  const room: CursedRoom = {
    id: roomId,
    bossName: bossName.trim().slice(0, 26) || "Hollow Pactfiend",
    host: PRACTICE_PLAYER_ADDR,
    maxPlayers: safeMax,
    entryStakeUgnot: safeStake,
    poolUgnot: safeStake,
    slashPoolUgnot: 0,
    bossMaxHp: safeMax * CURSED_BASE_HP_PER_PLAYER,
    bossHp: safeMax * CURSED_BASE_HP_PER_PLAYER,
    phase: "lobby",
    round: 0,
    lobbyDeadline: arena.chainHeight + 60,
    voteDeadline: 0,
    commitDomain: "",
    commitDeadline: 0,
    revealDeadline: 0,
    commitCount: 0,
    revealCount: 0,
    outcomeSummary: "",
    players: [hostPlayer],
  };

  arena.practiceDepositedUgnot = (arena.practiceDepositedUgnot ?? 0) + safeStake;
  rooms.unshift({ room, commits: {} });
  return { arena, rooms, roomId };
}

export function practiceFillCursedBots(
  prevArena: ArenaState,
  prevRooms: PracticeCursedInternal[],
  roomId: number
): { arena: ArenaState; rooms: PracticeCursedInternal[] } {
  const arena = cloneArena(prevArena);
  const rooms = cloneRooms(prevRooms);
  const entry = rooms.find((r) => r.room.id === roomId);
  if (!entry) throw new Error("Cursed room not found.");
  const room = entry.room;
  if (room.phase !== "lobby") {
    throw new Error("Room is no longer in lobby phase.");
  }

  arena.chainHeight += 1;
  for (const bot of CURSED_BOT_ROSTER) {
    if (room.players.length >= room.maxPlayers) break;
    if (room.players.some((p) => p.address === bot.address)) continue;
    room.players.push({
      address: bot.address,
      callsign: bot.callsign,
      stakeUgnot: room.entryStakeUgnot,
      darkPactEarned: 0,
      loyalDamage: 0,
      successfulPacts: 0,
      corruption: 0,
      alive: true,
      exiled: false,
      slashed: false,
      committed: false,
      revealed: false,
      lastAction: "",
    });
    room.poolUgnot += room.entryStakeUgnot;
    arena.practiceDepositedUgnot =
      (arena.practiceDepositedUgnot ?? 0) + room.entryStakeUgnot;
  }

  if (room.players.length >= room.maxPlayers) {
    room.round = 1;
    room.phase = "commit";
    room.commitDomain = computeCursedDomain(room.id, 1);
    room.commitDeadline = arena.chainHeight + 20;
    room.revealDeadline = arena.chainHeight + 40;
    room.commitCount = 0;
    room.revealCount = 0;
    entry.commits = {};
  }

  return { arena, rooms };
}

export function practiceCancelCursedRoom(
  prevArena: ArenaState,
  prevRooms: PracticeCursedInternal[],
  roomId: number
): { arena: ArenaState; rooms: PracticeCursedInternal[] } {
  const arena = cloneArena(prevArena);
  const rooms = cloneRooms(prevRooms);
  const entry = rooms.find((r) => r.room.id === roomId);
  if (!entry) throw new Error("Cursed room not found.");
  const room = entry.room;
  if (room.phase !== "lobby") {
    throw new Error("Can only cancel a room while still in lobby.");
  }

  for (const p of room.players) {
    if (p.stakeUgnot > 0) {
      const rp = arena.leaderboard.find((r) => r.address === p.address);
      if (rp) {
        rp.claimableUgnot += p.stakeUgnot;
      } else {
        arena.practiceWithdrawnUgnot =
          (arena.practiceWithdrawnUgnot ?? 0) + p.stakeUgnot;
      }
      p.stakeUgnot = 0;
    }
  }
  room.poolUgnot = 0;
  room.phase = "cancelled";
  room.outcomeSummary = "Host cancelled lobby; stakes refunded";
  return { arena, rooms };
}

function chooseBotAction(
  room: CursedRoom,
  playerIdx: number
): CursedAction {
  if (playerIdx === 2 && (room.id + room.round) % 2 === 0) {
    return "betray";
  }
  if (playerIdx === 1 && room.round % 2 === 1) {
    return "ward";
  }
  return "strike";
}

export async function practiceCommitCursedAction(
  prevArena: ArenaState,
  prevRooms: PracticeCursedInternal[],
  roomId: number,
  playerDigestHex: string
): Promise<{ arena: ArenaState; rooms: PracticeCursedInternal[] }> {
  const digestNorm = playerDigestHex.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(digestNorm)) {
    throw new Error("Commit digest must be a 64-character lowercase SHA-256 hex string.");
  }

  const arena = cloneArena(prevArena);
  const rooms = cloneRooms(prevRooms);
  const entry = rooms.find((r) => r.room.id === roomId);
  if (!entry) throw new Error("Cursed room not found.");
  const room = entry.room;
  if (room.phase !== "commit") {
    throw new Error("Cursed room is not in commit phase.");
  }

  const human = room.players.find((p) => p.address === PRACTICE_PLAYER_ADDR);
  if (!human || !human.alive) {
    throw new Error("Player is not alive in this Cursed room.");
  }

  arena.chainHeight += 1;
  entry.commits[human.address] = { digest: digestNorm };
  human.committed = true;

  for (let i = 0; i < room.players.length; i++) {
    const p = room.players[i];
    if (!p.alive || p.address === PRACTICE_PLAYER_ADDR) continue;
    const botAction = chooseBotAction(room, i);
    const botSalt = generateRandomSalt(6);
    const botDigest = await computeCommitDigest(
      room.commitDomain,
      p.address,
      botAction,
      botSalt
    );
    entry.commits[p.address] = {
      digest: botDigest,
      botAction,
      botSalt,
    };
    p.committed = true;
  }

  room.commitCount = room.players.filter((p) => p.alive && p.committed).length;
  room.phase = "reveal";
  return { arena, rooms };
}

export async function practiceRevealCursedAction(
  prevArena: ArenaState,
  prevRooms: PracticeCursedInternal[],
  roomId: number,
  action: CursedAction,
  salt: string
): Promise<{ arena: ArenaState; rooms: PracticeCursedInternal[] }> {
  const arena = cloneArena(prevArena);
  const rooms = cloneRooms(prevRooms);
  const entry = rooms.find((r) => r.room.id === roomId);
  if (!entry) throw new Error("Cursed room not found.");
  const room = entry.room;
  if (room.phase !== "reveal") {
    throw new Error("Cursed room is not in reveal phase.");
  }

  const human = room.players.find((p) => p.address === PRACTICE_PLAYER_ADDR);
  if (!human || !human.alive) {
    throw new Error("Player is not alive in this Cursed room.");
  }
  const stored = entry.commits[human.address];
  if (!stored) {
    throw new Error("Missing commit digest for player.");
  }
  const ok = await verifyCommitDigest(
    stored.digest,
    room.commitDomain,
    human.address,
    action,
    salt
  );
  if (!ok) {
    throw new Error("Reveal does not match your committed SHA-256 digest.");
  }

  arena.chainHeight += 1;
  human.revealed = true;
  human.lastAction = action;

  const strikers: CursedPlayer[] = [];
  const wardens: CursedPlayer[] = [];
  const betrayers: CursedPlayer[] = [];

  for (const p of room.players) {
    if (!p.alive) continue;
    let act: CursedAction;
    if (p.address === PRACTICE_PLAYER_ADDR) {
      act = action;
    } else {
      const botCommit = entry.commits[p.address];
      if (!botCommit?.botAction || !botCommit.botSalt) {
        throw new Error(`Missing bot reveal data for ${p.callsign}`);
      }
      const botOk = await verifyCommitDigest(
        botCommit.digest,
        room.commitDomain,
        p.address,
        botCommit.botAction,
        botCommit.botSalt
      );
      if (!botOk) throw new Error("Bot commit verification failed");
      act = botCommit.botAction;
      p.revealed = true;
      p.lastAction = act;
    }

    if (act === "strike") strikers.push(p);
    else if (act === "ward") wardens.push(p);
    else betrayers.push(p);
  }

  room.revealCount = room.players.filter((p) => p.alive && p.revealed).length;

  let totalDmg = 0;
  for (const s of strikers) {
    totalDmg += CURSED_STRIKE_DMG;
    s.loyalDamage += CURSED_STRIKE_DMG;
  }
  for (const w of wardens) {
    totalDmg += CURSED_WARD_DMG;
    w.loyalDamage += CURSED_WARD_DMG;
  }
  if (totalDmg > room.bossHp) totalDmg = room.bossHp;
  room.bossHp -= totalDmg;

  if (betrayers.length > 0) {
    if (wardens.length > 0) {
      for (const b of betrayers) {
        b.corruption += 1;
        const slash = Math.floor((b.stakeUgnot * 5000) / 10000);
        if (slash > 0) {
          b.stakeUgnot -= slash;
          room.slashPoolUgnot += slash;
        }
      }
    } else {
      if (room.bossHp > 0) {
        room.bossHp = Math.min(room.bossMaxHp, room.bossHp + CURSED_BETRAY_HEAL);
      }
      let siphoned = 0;
      for (const s of strikers) {
        const drain = Math.floor((s.stakeUgnot * 1500) / 10000);
        if (drain > 0) {
          s.stakeUgnot -= drain;
          siphoned += drain;
        }
      }
      const shares = splitProportional(
        siphoned,
        betrayers.map(() => 1)
      );
      betrayers.forEach((b, idx) => {
        b.successfulPacts += 1;
        b.darkPactEarned += shares[idx];
      });
    }
  }

  if (room.bossHp === 0) {
    settlePracticeCursedRoom(
      arena,
      room,
      "settled_loyal",
      "Loyalists slew the Cursed Boss!"
    );
    return { arena, rooms };
  }

  const aliveCount = room.players.filter((p) => p.alive).length;
  if (aliveCount < 2) {
    finalizeAfterLastRound(arena, room);
    return { arena, rooms };
  }

  room.phase = "vote";
  room.voteDeadline = arena.chainHeight + 15;
  return { arena, rooms };
}

export function practiceVoteExile(
  prevArena: ArenaState,
  prevRooms: PracticeCursedInternal[],
  roomId: number,
  targetAddr: string
): { arena: ArenaState; rooms: PracticeCursedInternal[] } {
  const arena = cloneArena(prevArena);
  const rooms = cloneRooms(prevRooms);
  const entry = rooms.find((r) => r.room.id === roomId);
  if (!entry) throw new Error("Cursed room not found.");
  const room = entry.room;
  if (room.phase !== "vote") {
    throw new Error("Cursed room is not in vote phase.");
  }

  const cleanTarget =
    targetAddr.trim().toLowerCase() === "skip" ? "" : targetAddr.trim();
  if (cleanTarget) {
    const valid = room.players.find(
      (p) => p.address === cleanTarget && p.alive
    );
    if (!valid) {
      throw new Error("Exile target must be an alive player in this room.");
    }
  }

  arena.chainHeight += 1;
  const alivePlayers = room.players.filter((p) => p.alive);
  const suspect = alivePlayers.find((p) => p.corruption > 0);
  const counts = new Map<string, number>();

  for (const voter of alivePlayers) {
    const choice =
      voter.address === PRACTICE_PLAYER_ADDR
        ? cleanTarget
        : suspect && suspect.address !== voter.address
        ? suspect.address
        : "";
    if (choice) {
      counts.set(choice, (counts.get(choice) ?? 0) + 1);
    }
  }

  let bestAddr = "";
  let bestVotes = 0;
  for (const [addr, count] of counts.entries()) {
    if (count > bestVotes) {
      bestVotes = count;
      bestAddr = addr;
    }
  }

  if (bestAddr && bestVotes * 2 > alivePlayers.length) {
    const target = room.players.find((p) => p.address === bestAddr);
    if (target) {
      target.alive = false;
      target.exiled = true;
      if (target.stakeUgnot > 0) {
        room.slashPoolUgnot += target.stakeUgnot;
        target.stakeUgnot = 0;
      }
      if (target.darkPactEarned > 0) {
        room.slashPoolUgnot += target.darkPactEarned;
        target.darkPactEarned = 0;
      }
      const rp = arena.leaderboard.find((r) => r.address === target.address);
      if (rp) {
        rp.cursedSlashes = (rp.cursedSlashes ?? 0) + 1;
      }
    }
  }

  const remainingAlive = room.players.filter((p) => p.alive).length;
  if (room.round >= CURSED_MAX_ROUNDS || remainingAlive < 2) {
    finalizeAfterLastRound(arena, room);
    return { arena, rooms };
  }

  room.round += 1;
  room.phase = "commit";
  room.commitDomain = computeCursedDomain(room.id, room.round);
  room.commitDeadline = arena.chainHeight + 20;
  room.revealDeadline = arena.chainHeight + 40;
  room.commitCount = 0;
  room.revealCount = 0;
  entry.commits = {};
  for (const p of room.players) {
    p.committed = false;
    p.revealed = false;
    p.lastAction = "";
  }

  return { arena, rooms };
}

export function computePracticeVaultAudit(
  arena: ArenaState,
  rooms: CursedRoom[],
  plugins: RegisteredPlugin[]
): VaultAuditSnapshot {
  const totalDepositedUgnot =
    arena.practiceDepositedUgnot ??
    arena.boss.bountyPoolUgnot + (arena.savedNpcBoss?.bountyPoolUgnot ?? 0);
  const totalWithdrawnUgnot = arena.practiceWithdrawnUgnot ?? 0;
  const netVaultUgnot = totalDepositedUgnot - totalWithdrawnUgnot;
  const claimableUgnot = arena.leaderboard.reduce(
    (acc, rp) => acc + rp.claimableUgnot,
    0
  );
  const activeBossPoolUgnot = arena.boss.bountyPoolUgnot;
  const savedNpcPoolUgnot = arena.savedNpcBoss?.bountyPoolUgnot ?? 0;
  const cursedEscrowUgnot = rooms.reduce((acc, r) => acc + r.poolUgnot, 0);
  const totalAccountedUgnot =
    claimableUgnot +
    activeBossPoolUgnot +
    savedNpcPoolUgnot +
    cursedEscrowUgnot;
  const driftUgnot = netVaultUgnot - totalAccountedUgnot;

  return {
    totalDepositedUgnot,
    totalWithdrawnUgnot,
    netVaultUgnot,
    claimableUgnot,
    activeBossPoolUgnot,
    savedNpcPoolUgnot,
    cursedEscrowUgnot,
    totalAccountedUgnot,
    driftUgnot,
    solvent: driftUgnot === 0 && netVaultUgnot >= 0,
    genomeGeneration: arena.boss.genome?.generation ?? 0,
    genomeLineageHash: arena.boss.genome?.lineageHash || GENESIS_LINEAGE_HASH,
    leaderboardCached: Math.min(64, arena.leaderboard.length),
    totalRaiders: arena.leaderboard.length,
    registeredPlugins: plugins.length,
    totalCursedRooms: rooms.length,
  };
}
