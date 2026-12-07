package ironhearth

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"encoding/base64"
	"strings"
	"testing"

	"gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/leaderboard/v1"
	"gno.land/p/nt/avl/v0"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

func resetTestArena() {
	raiders = avl.NewTree()
	waveContrib = avl.NewTree()
	topBoard = leaderboard.New(64)
	bossPlugins = avl.NewTree()
	pluginOrder = nil
	cursedRooms = avl.NewTree()
	nextCursedRoomID = 0
	cursedRoomIDs = nil
	waveTelemetry = WaveTelemetry{}
	savedNpcBoss = BossState{}
	savedNpcContrib = nil
	savedNpcTelemetry = WaveTelemetry{}
	hasSavedNpcBoss = false
	combatLog = nil
	chronicles = nil
	totalRaidDamage = 0
	totalBossesSlain = 0
	totalBountyPaidUgnot = 0
	totalDepositedUgnot = 0
	totalWithdrawnUgnot = 0
	totalClaimableUgnot = 0
	nextLogID = 0
	boss = buildBossForWave(1, 0, 0)
	testing.SetHeight(100)
}

func TestEnlistAndClassSynergyChain(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	carol := testutils.TestAddress("carol")

	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Aldric")
	SpecialStrike(cross(cur)) // 75 dmg + applies 3 sunder charges

	uassert.Equal(t, int64(1125), boss.CurrentHP)
	uassert.Equal(t, 3, boss.SunderCharges)

	// Bob (Arcanist) hits into Sunder (+35% on 70 = 94) and applies Resonance (2 charges)
	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassArcanist, "Lyra")
	SpecialStrike(cross(cur))

	uassert.Equal(t, int64(1031), boss.CurrentHP)
	uassert.Equal(t, 2, boss.SunderCharges)
	uassert.Equal(t, 2, boss.ResonanceCharges)

	// Carol (Rogue) hits into Sunder + Resonance + Execute x2:
	// 65 * 1.35 = 87; 87 * 1.25 = 108; 108 * 2 = 216
	testing.SetRealm(testing.NewUserRealm(carol))
	Enlist(cross(cur), ClassRogue, "Vex")
	SpecialStrike(cross(cur))

	uassert.Equal(t, int64(815), boss.CurrentHP)
	uassert.Equal(t, 1, boss.SunderCharges)
	uassert.Equal(t, 1, boss.ResonanceCharges)
}

func TestCooldownEnforcement(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Aldric")
	Strike(cross(cur))

	uassert.AbortsWithMessage(t, cur, "strike on cooldown until block 103", func() {
		Strike(cross(cur))
	})

	testing.SkipHeights(StrikeCooldownBlocks)
	Strike(cross(cur))
	uassert.Equal(t, int64(1090), boss.CurrentHP)
}

func TestEnrageOverchargeAndRelicProgression(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Aldric")

	// Drop Wave 1 Drake to 30% HP (360 HP) so Enrage activates
	boss.CurrentHP = 360
	Strike(cross(cur)) // Vanguard Strike 55 * 1.20 (Enrage) = 66
	uassert.Equal(t, int64(294), boss.CurrentHP)
	uassert.True(t, boss.Enraged, "boss should remain enraged below 30%")
	uassert.True(t, strings.Contains(combatLog[0].ComboTag, "Enrage +20%"), "combat log should record Enrage +20%")

	// Finish the Boss with a Killing Blow and verify XP, Level, and Drake Scale relic
	boss.CurrentHP = 40
	testing.SkipHeights(StrikeCooldownBlocks)
	Strike(cross(cur))

	uassert.Equal(t, 2, boss.Wave)
	uassert.False(t, boss.Enraged, "new wave boss should not start enraged")

	rp := raiders.Get(alice.String()).(*RaiderProfile)
	// XP = 66 + 40 + 150 killing blow = 256 -> Level 2
	uassert.Equal(t, int64(256), rp.XP)
	uassert.Equal(t, 2, rp.Level)
	uassert.True(t, (rp.RelicsMask&RelicDrakeScale) != 0, "expected Drake Scale relic")
}

func TestBountyDistributionAndPullClaim(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	sponsor := testutils.TestAddress("sponsor")
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")

	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})
	testing.SetRealm(testing.NewUserRealm(sponsor))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	FundBounty(cross(cur))
	testing.SetOriginSend(nil)

	uassert.Equal(t, int64(1000000), boss.BountyPoolUgnot)

	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Aldric")

	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassRogue, "Vex")

	// Alice contributes 600 dmg, Bob contributes remaining 52 dmg + killing blow
	waveContrib.Set(alice.String(), int64(600))
	ra := raiders.Get(alice.String()).(*RaiderProfile)
	ra.TotalDamage = 600
	ra.WaveDamage = 600
	raiders.Set(alice.String(), ra)

	boss.CurrentHP = 52
	testing.SetRealm(testing.NewUserRealm(bob))
	Strike(cross(cur)) // capped to 52 damage -> killing blow!

	uassert.Equal(t, 2, boss.Wave)
	uassert.Equal(t, "Grimforge Golem", boss.Name)
	uassert.Equal(t, 1, totalBossesSlain)
	uassert.Equal(t, int64(1000000), totalBountyPaidUgnot)

	raAfter := raiders.Get(alice.String()).(*RaiderProfile)
	rbAfter := raiders.Get(bob.String()).(*RaiderProfile)
	uassert.Equal(t, int64(782208), raAfter.ClaimableUgnot)
	uassert.Equal(t, int64(217792), rbAfter.ClaimableUgnot)
	uassert.Equal(t, int64(1000000), raAfter.ClaimableUgnot+rbAfter.ClaimableUgnot)

	testing.SetRealm(testing.NewUserRealm(alice))
	claimed := ClaimBounty(cross(cur))
	uassert.Equal(t, int64(782208), claimed)

	ro := banker.NewReadonlyBanker()
	uassert.Equal(t, int64(782208), ro.GetCoin(alice, "ugnot"))

	uassert.AbortsWithMessage(t, cur, "no claimable bounty available", func() {
		ClaimBounty(cross(cur))
	})
}

func TestJSONViews(cur realm, t *testing.T) {
	resetTestArena()

	uassert.Equal(t, `"a\"b\\c\nd"`, jsonEscape("a\"b\\c\nd"))

	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassArcanist, "Lyra-Flame")
	SpecialStrike(cross(cur))

	arenaJSON := GetArenaState()
	uassert.True(t, strings.Contains(arenaJSON, `"wave":1`), "missing wave")
	uassert.True(t, strings.Contains(arenaJSON, `"enraged":false`), "missing enraged field")
	uassert.True(t, strings.Contains(arenaJSON, `"callsign":"Lyra-Flame"`), "missing callsign")

	raiderJSON := GetRaiderState(alice.String())
	uassert.True(t, strings.Contains(raiderJSON, `"enlisted":true`), "missing enlisted")
	uassert.True(t, strings.Contains(raiderJSON, `"level":1`), "missing level")
	uassert.True(t, strings.Contains(raiderJSON, `"relics":[]`), "missing relics array")
}

func TestRenderRoutes(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassArcanist, "Lyra")
	SpecialStrike(cross(cur))

	homeMD := Render("")
	uassert.True(t, strings.Contains(homeMD, "data:image/svg+xml;base64,"), "missing svg data uri")
	uassert.True(t, strings.Contains(homeMD, "$help&func=Strike"), "missing txlink strike")

	bossesMD := Render("bosses")
	uassert.True(t, strings.Contains(bossesMD, "Cindermaw Drake"), "missing boss roster")

	lbMD := Render("leaderboard")
	uassert.True(t, strings.Contains(lbMD, "Tavern Raid Leaderboard"), "missing leaderboard")

	dossierMD := Render("raider/" + alice.String())
	uassert.True(t, strings.Contains(dossierMD, "Raider Dossier"), "missing dossier")
	uassert.True(t, strings.Contains(dossierMD, "data:image/svg+xml;base64,"), "missing raider svg card")
}

func TestHundredUniqueBossWaves(cur realm, t *testing.T) {
	resetTestArena()

	uassert.Equal(t, 100, MaxWaves)
	uassert.Equal(t, 100, len(bossRoster))

	seenNames := make(map[string]bool)
	seenSubs := make(map[string]bool)
	seenSVG := make(map[string]bool)
	for w := 1; w <= MaxWaves; w++ {
		bp := getBossBlueprint(w)
		uassert.True(t, bp.Name != "", "boss name must not be empty")
		uassert.True(t, bp.Subtitle != "", "boss subtitle must not be empty")
		uassert.False(t, seenNames[bp.Name], "duplicate boss name detected: "+bp.Name)
		uassert.False(t, seenSubs[bp.Subtitle], "duplicate boss subtitle detected: "+bp.Subtitle)
		seenNames[bp.Name] = true
		seenSubs[bp.Subtitle] = true

		validArch := bp.Archetype == "drake" || bp.Archetype == "golem" || bp.Archetype == "lich" || bp.Archetype == "wyrm"
		uassert.True(t, validArch, "invalid archetype on wave")

		art := renderBossArtwork(w, bp.Archetype, false, CarapaceGenesis, 0)
		uassert.True(t, art != "", "boss svg artwork must not be empty")
		uassert.False(t, seenSVG[art], "duplicate boss svg artwork detected on wave")
		seenSVG[art] = true

		hp := bossMaxHPForWave(w)
		uassert.True(t, hp > 0 && hp*100 > 0, "hp overflow or non-positive")
	}
	uassert.Equal(t, 100, len(seenNames))
	uassert.Equal(t, 100, len(seenSubs))
	uassert.Equal(t, 100, len(seenSVG))

	uassert.Equal(t, int64(1200), bossMaxHPForWave(1))
	uassert.Equal(t, int64(2800), bossMaxHPForWave(2))
	uassert.Equal(t, int64(5500), bossMaxHPForWave(3))
	uassert.Equal(t, int64(7500), bossMaxHPForWave(4))
	uassert.Equal(t, int64(750000), bossMaxHPForWave(100))

	uassert.Equal(t, "Cindermaw Drake", getBossBlueprint(1).Name)
	uassert.Equal(t, "Abyssal Tavern Wyrm", getBossBlueprint(4).Name)
	uassert.Equal(t, "Aurexion the Mint Emperor", getBossBlueprint(50).Name)
	uassert.Equal(t, "Ironhearth Prime, Eternal Wyrm", getBossBlueprint(100).Name)

	// Defeating Wave 100 wraps cleanly back to Wave 1 and awards Grand Slayer title.
	boss = buildBossForWave(100, 0, 100)
	boss.CurrentHP = 50
	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Aldric")
	Strike(cross(cur))

	uassert.Equal(t, 1, boss.Wave)
	uassert.Equal(t, "Cindermaw Drake", boss.Name)
	uassert.Equal(t, "Ironhearth Prime, Eternal Wyrm", chronicles[0].BossName)
	rp := raiders.Get(alice.String()).(*RaiderProfile)
	uassert.Equal(t, "Wave 100 Grand Slayer", rp.HighestTitle)

	bossesMD := Render("bosses")
	uassert.True(t, strings.Contains(bossesMD, "Cindermaw Drake"), "missing wave 1")
	uassert.True(t, strings.Contains(bossesMD, "Aurexion the Mint Emperor"), "missing wave 50")
	uassert.True(t, strings.Contains(bossesMD, "Ironhearth Prime, Eternal Wyrm"), "missing wave 100")
}

func TestAdaptiveBossDNAAndComposableAPI(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	carol := testutils.TestAddress("carol")

	uassert.False(t, boss.Genome.Active, "wave 1 should start as Genesis Strain")

	// Simulate Rogue Special dominance over 7 strikes killing Wave 1 -> Shadowscale + Runic Dampener
	testing.SetRealm(testing.NewUserRealm(carol))
	Enlist(cross(cur), ClassRogue, "Vex")
	waveTelemetry = WaveTelemetry{
		VanguardDamage: 100,
		ArcanistDamage: 100,
		RogueDamage:    950,
		BasicDamage:    200,
		SpecialDamage:  950,
		StrikesToKill:  6,
	}
	boss.CurrentHP = 50
	SpecialStrike(cross(cur))

	uassert.Equal(t, 2, boss.Wave)
	uassert.True(t, boss.Genome.Active, "wave 2 must activate Adaptive Boss DNA")
	uassert.Equal(t, CarapaceShadowscale, boss.Genome.Carapace)
	uassert.Equal(t, ClassRogue, boss.Genome.ResistClass)
	uassert.Equal(t, ClassVanguard, boss.Genome.WeakClass)
	uassert.Equal(t, TraitRunicDampener, boss.Genome.Trait)
	uassert.Equal(t, 3, boss.Genome.ShieldStacks)

	// Rogue Special into Shadowscale (-35%) + Runic Dampener (-25%) = 65 * 0.65 = 42; 42 * 0.75 = 31
	testing.SkipHeights(SpecialCooldownBlocks)
	testing.SetRealm(testing.NewUserRealm(carol))
	SpecialStrike(cross(cur))
	uassert.Equal(t, int64(31), combatLog[0].Damage)
	uassert.True(t, strings.Contains(combatLog[0].ComboTag, "Shadowscale -35%"), "missing carapace resist tag")
	uassert.True(t, strings.Contains(combatLog[0].ComboTag, "Dampened -25%"), "missing dampened tag")

	// Vanguard Basic Strike counters Shadowscale (+35%) and cracks Runic Dampener (+30%):
	// 55 * 1.35 = 74; 74 * 1.30 = 96
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Aldric")
	Strike(cross(cur))
	uassert.Equal(t, int64(96), combatLog[0].Damage)
	uassert.Equal(t, 2, boss.Genome.ShieldStacks)

	testing.SkipHeights(StrikeCooldownBlocks)
	Strike(cross(cur))
	uassert.Equal(t, 1, boss.Genome.ShieldStacks)

	testing.SkipHeights(StrikeCooldownBlocks)
	Strike(cross(cur))
	uassert.Equal(t, 0, boss.Genome.ShieldStacks)
	uassert.True(t, strings.Contains(combatLog[0].ComboTag, "[SHIELD BROKEN]"), "expected shield break tag")

	// Fast kill (<= 5 strikes) mutates Wave 3 with Apex Frenzy (45% Enrage threshold)
	waveTelemetry = WaveTelemetry{
		VanguardDamage: 2000,
		ArcanistDamage: 500,
		RogueDamage:    300,
		BasicDamage:    1200,
		SpecialDamage:  1600,
		StrikesToKill:  4,
	}
	boss.CurrentHP = 40
	testing.SkipHeights(StrikeCooldownBlocks)
	Strike(cross(cur))

	uassert.Equal(t, 3, boss.Wave)
	uassert.Equal(t, CarapaceIronplate, boss.Genome.Carapace)
	uassert.Equal(t, TraitApexFrenzy, boss.Genome.Trait)
	uassert.Equal(t, 45, boss.Genome.EnrageThresholdPct)

	// 42% HP should now trigger Enraged under Apex Frenzy
	boss.CurrentHP = (boss.MaxHP * 42) / 100
	refreshAuras(boss.SpawnedHeight + 1)
	uassert.True(t, boss.Enraged, "apex frenzy must trigger enraged at 42% HP")

	// Composable API assertions
	genomeJSON := GetBossGenome()
	uassert.True(t, strings.Contains(genomeJSON, `"carapace":"ironplate"`), "missing carapace in GetBossGenome")
	uassert.True(t, HasRelic(carol.String(), "Drake Scale"), "carol should hold Drake Scale")
	uassert.False(t, HasRelic(carol.String(), "Lich Crown"), "carol should not hold Lich Crown yet")
	uassert.True(t, strings.Contains(GetRaiderSummary(carol.String()), `"enlisted":true`), "missing raider summary")
}

func TestAsymmetricBossMakerEscrow(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 20000000}})

	// 1. Slaying Wave 10 grants +1 ArchitectToken
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "AliceArch")
	boss = buildBossForWave(10, 0, 100)
	boss.CurrentHP = 40
	Strike(cross(cur))

	uassert.Equal(t, 11, boss.Wave)
	raAlice := raiders.Get(alice.String()).(*RaiderProfile)
	uassert.Equal(t, 1, raAlice.ArchitectTokens)

	// 2. Alice forges Custom Boss using ArchitectToken + 1.00 GNOT stake
	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	ForgeCustomBoss(cross(cur), "Chronos Bastion", "golem", "ironplate", "runic_dampener")
	testing.SetOriginSend(nil)

	raAlice = raiders.Get(alice.String()).(*RaiderProfile)
	uassert.Equal(t, 0, raAlice.ArchitectTokens)
	uassert.True(t, boss.IsCustom, "custom siege should be active")
	uassert.Equal(t, int64(2000), boss.MaxHP)
	uassert.Equal(t, int64(100+SurvivalWindowBlocks), boss.DeadlineHeight)

	// Self-attack blocked
	uassert.AbortsWithMessage(t, cur, "architect cannot attack own custom boss", func() {
		testing.SetRealm(testing.NewUserRealm(alice))
		testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
		Strike(cross(cur))
	})
	testing.SetOriginSend(nil)

	// 3. Scenario A (Raiders Win): Bob pays 0.10 GNOT tribute and defeats Custom Boss -> splits 1.10 GNOT
	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassArcanist, "BobBreaker")
	boss.CurrentHP = 50
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	Strike(cross(cur))
	testing.SetOriginSend(nil)

	uassert.False(t, boss.IsCustom, "npc wave should restore after custom boss falls")
	uassert.Equal(t, 11, boss.Wave)
	raBob := raiders.Get(bob.String()).(*RaiderProfile)
	uassert.Equal(t, int64(1100000), raBob.ClaimableUgnot)

	// 4. Scenario B (Architect Wins): Alice uses Patron Charter (2.00 GNOT), Bob pays 1 tribute, expires +41 blocks
	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	ForgeCustomBoss(cross(cur), "Vault Warden", "lich", "nullward", "apex_frenzy")
	testing.SetOriginSend(nil)
	uassert.Equal(t, int64(2400), boss.MaxHP)

	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SkipHeights(StrikeCooldownBlocks)
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	Strike(cross(cur))
	testing.SetOriginSend(nil)
	uassert.Equal(t, int64(100000), boss.ChallengerFeePoolUgnot)

	testing.SkipHeights(SurvivalWindowBlocks + 1)
	testing.SetRealm(testing.NewUserRealm(alice))
	payout := ClaimBossVictory(cross(cur))
	uassert.Equal(t, int64(2100000), payout)
	uassert.False(t, boss.IsCustom, "npc wave should restore after architect victory")
	uassert.Equal(t, 11, boss.Wave)

	raAlice = raiders.Get(alice.String()).(*RaiderProfile)
	uassert.Equal(t, 1, raAlice.ArchitectWins)
	uassert.Equal(t, int64(2100000), raAlice.ClaimableUgnot)
	uassert.Equal(t, "Master Architect", raAlice.HighestTitle)

	claimed := ClaimBounty(cross(cur))
	uassert.Equal(t, int64(2100000), claimed)
}

func TestReadOnlyViewsDoNotMutateBossState(cur realm, t *testing.T) {
	resetTestArena()

	boss.SunderCharges = 2
	boss.SunderExpiry = 90
	boss.ResonanceCharges = 1
	boss.ResonanceExpiry = 95
	boss.CurrentHP = 300
	boss.Enraged = false

	genomeJSON := GetBossGenome()
	uassert.True(t, strings.Contains(genomeJSON, `"enraged":true`), "genome JSON should compute enraged=true")

	arenaJSON := GetArenaState()
	uassert.True(t, strings.Contains(arenaJSON, `"sunderCharges":0`), "arena JSON should mask expired sunder")
	uassert.True(t, strings.Contains(arenaJSON, `"resonanceCharges":0`), "arena JSON should mask expired resonance")
	uassert.True(t, strings.Contains(arenaJSON, `"enraged":true`), "arena JSON should report enraged=true")

	homeMD := Render("")
	uassert.True(t, strings.Contains(homeMD, "ENRAGED (+20% Overcharge Active)"), "Render should show enraged state")

	uassert.Equal(t, 2, boss.SunderCharges)
	uassert.Equal(t, 1, boss.ResonanceCharges)
	uassert.False(t, boss.Enraged, "read-only calls must not mutate global boss state")
}

func TestCoinSafetyAndExpiredCustomSiegeProtection(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	testing.IssueCoins(pkgAddr, chain.Coins{
		{Denom: "ugnot", Amount: 20000000},
		{Denom: "uatom", Amount: 1000000},
	})

	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000}})
	uassert.AbortsWithMessage(t, cur, "enlist is free: do not attach coins", func() {
		Enlist(cross(cur), ClassVanguard, "Alice")
	})
	testing.SetOriginSend(nil)

	Enlist(cross(cur), ClassVanguard, "Alice")
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000}})
	uassert.AbortsWithMessage(t, cur, "npc boss strikes are free: do not attach coins", func() {
		Strike(cross(cur))
	})
	testing.SetOriginSend(nil)

	testing.SetOriginSend(chain.Coins{{Denom: "uatom", Amount: 1000000}})
	uassert.AbortsWithMessage(t, cur, "send positive ugnot only to fund bounty", func() {
		FundBounty(cross(cur))
	})
	testing.SetOriginSend(nil)

	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}, {Denom: "uatom", Amount: 10}})
	uassert.AbortsWithMessage(t, cur, "forge custom boss accepts only positive ugnot stake", func() {
		ForgeCustomBoss(cross(cur), "Mixed Coin Boss", "golem", "ironplate", "hardened_hide")
	})
	testing.SetOriginSend(nil)

	// Forge valid custom boss, then test expired siege tribute protection
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	ForgeCustomBoss(cross(cur), "Siege Sentinel", "golem", "ironplate", "runic_dampener")
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassArcanist, "Bob")
	testing.SetOriginSend(chain.Coins{{Denom: "uatom", Amount: 100000}})
	uassert.AbortsWithMessage(t, cur, "custom boss siege accepts only ugnot tribute", func() {
		Strike(cross(cur))
	})
	testing.SetOriginSend(nil)

	// Expire custom siege
	testing.SkipHeights(SurvivalWindowBlocks + 1)

	homeMD := Render("")
	uassert.True(t, strings.Contains(homeMD, "ASYMMETRIC CUSTOM SIEGE ACTIVE:"), "fixed typo ASYMMETRIC expected")
	uassert.False(t, strings.Contains(homeMD, "ASMMETRIC"), "typo ASMMETRIC must not appear")
	uassert.False(t, strings.Contains(homeMD, "100000ugnot"), "expired custom boss txlink must not attach tribute")

	// Sending tribute to an expired custom boss must abort before settling so coins are not trapped
	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	uassert.AbortsWithMessage(t, cur, "custom boss siege has expired: call ClaimBossVictory or strike without attaching coins", func() {
		Strike(cross(cur))
	})
	testing.SetOriginSend(nil)
	uassert.True(t, boss.IsCustom, "aborted expired strike must not leave custom boss settled")

	// A free strike (no coins) settles the expired custom boss and strikes the restored NPC boss
	Strike(cross(cur))
	uassert.False(t, boss.IsCustom, "free strike after expiry should settle custom siege and restore NPC boss")
	uassert.Equal(t, 1, boss.Wave)
	uassert.True(t, boss.CurrentHP < boss.MaxHP, "restored NPC boss should take damage from free strike")
}

func TestWaveDamageSyncAcrossCustomSiege(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})

	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Alice")
	Strike(cross(cur)) // 55 dmg on Wave 1 NPC
	uassert.Equal(t, int64(55), raiders.Get(alice.String()).(*RaiderProfile).WaveDamage)

	// Bob forges custom boss -> Alice's WaveDamage becomes 0 during siege
	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassArcanist, "Bob")
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	ForgeCustomBoss(cross(cur), "Temp Bastion", "golem", "ironplate", "hardened_hide")
	testing.SetOriginSend(nil)

	uassert.Equal(t, int64(0), raiders.Get(alice.String()).(*RaiderProfile).WaveDamage)
	uassert.True(t, strings.Contains(GetRaiderState(alice.String()), `"waveDamage":0`), "JSON waveDamage must be 0 during siege")

	// Scenario A: Alice deals killing blow on custom boss -> restored NPC waveDamage must still be 55
	boss.CurrentHP = 20
	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SkipHeights(StrikeCooldownBlocks)
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	Strike(cross(cur))
	testing.SetOriginSend(nil)

	uassert.False(t, boss.IsCustom, "NPC wave restored after custom boss defeat")
	uassert.Equal(t, int64(55), raiders.Get(alice.String()).(*RaiderProfile).WaveDamage)
	uassert.True(t, strings.Contains(GetRaiderState(alice.String()), `"waveDamage":55`), "JSON waveDamage restored after defeat")

	// Scenario B: Bob forges again and survives -> Alice's NPC waveDamage must still restore to 55
	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	ForgeCustomBoss(cross(cur), "Durable Warden", "lich", "nullward", "apex_frenzy")
	testing.SetOriginSend(nil)

	uassert.Equal(t, int64(0), raiders.Get(alice.String()).(*RaiderProfile).WaveDamage)
	testing.SkipHeights(SurvivalWindowBlocks + 1)
	ClaimBossVictory(cross(cur))

	uassert.False(t, boss.IsCustom, "NPC wave restored after architect victory")
	uassert.Equal(t, int64(55), raiders.Get(alice.String()).(*RaiderProfile).WaveDamage)
}

func TestOverflowSafeBountySplitAndTitlePrecedence(cur realm, t *testing.T) {
	resetTestArena()

	// Exact mulDivSafe check with huge pool (100M GNOT = 1e14 ugnot)
	hugePool := int64(100000000000000)
	damagePool := mulDivSafe(hugePool, 85, 100)
	uassert.Equal(t, int64(85000000000000), damagePool)
	shareA := mulDivSafe(damagePool, 500000, 750000)
	shareB := mulDivSafe(damagePool, 250000, 750000)
	uassert.True(t, shareA > 0 && shareB > 0, "shares must not overflow negative")
	uassert.Equal(t, damagePool, shareA+shareB+1)

	// Title precedence: Wave 100 Grand Slayer must not be downgraded by Wave 1 Slayer or Master Architect
	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})

	boss = buildBossForWave(100, 0, 100)
	boss.CurrentHP = 50
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Alice")
	Strike(cross(cur))
	uassert.Equal(t, "Wave 100 Grand Slayer", raiders.Get(alice.String()).(*RaiderProfile).HighestTitle)

	// Slay Wave 1 -> title stays Wave 100 Grand Slayer
	boss.CurrentHP = 50
	testing.SkipHeights(StrikeCooldownBlocks)
	Strike(cross(cur))
	uassert.Equal(t, "Wave 100 Grand Slayer", raiders.Get(alice.String()).(*RaiderProfile).HighestTitle)

	// Forge and survive as Architect -> title stays Wave 100 Grand Slayer, and chronicle captures challenger DNA pcts
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	ForgeCustomBoss(cross(cur), "Apex Citadel", "golem", "ironplate", "hardened_hide")
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassArcanist, "Bob")
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	Strike(cross(cur))
	testing.SetOriginSend(nil)

	testing.SkipHeights(SurvivalWindowBlocks + 1)
	testing.SetRealm(testing.NewUserRealm(alice))
	ClaimBossVictory(cross(cur))

	uassert.Equal(t, "Wave 100 Grand Slayer", raiders.Get(alice.String()).(*RaiderProfile).HighestTitle)
	uassert.Equal(t, 100, chronicles[0].ArcanistPct)
	uassert.Equal(t, 0, chronicles[0].VanguardPct)
	uassert.Equal(t, 0, chronicles[0].RoguePct)
}

func TestSymmetricGenomeTieBreakAndCustomBossSVG(cur realm, t *testing.T) {
	resetTestArena()

	g1 := evolveGenomeFromTelemetry(1, WaveTelemetry{VanguardDamage: 100, ArcanistDamage: 100, RogueDamage: 100})
	uassert.Equal(t, CarapaceIronplate, g1.Carapace)

	g2 := evolveGenomeFromTelemetry(1, WaveTelemetry{VanguardDamage: 50, ArcanistDamage: 100, RogueDamage: 100})
	uassert.Equal(t, CarapaceNullward, g2.Carapace)

	g3 := evolveGenomeFromTelemetry(1, WaveTelemetry{VanguardDamage: 100, ArcanistDamage: 50, RogueDamage: 100})
	uassert.Equal(t, CarapaceIronplate, g3.Carapace)

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Alice")
	Strike(cross(cur))

	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	ForgeCustomBoss(cross(cur), "Emerald Spire", "golem", "ironplate", "hardened_hide")
	testing.SetOriginSend(nil)

	md := renderArenaSVGMarkdown(effectiveBossView(boss, runtime.ChainHeight()))
	b64 := strings.TrimSuffix(strings.TrimPrefix(md, "![Ironhearth Raid Arena](data:image/svg+xml;base64,"), ")")
	rawSVG, err := base64.StdEncoding.DecodeString(b64)
	uassert.NoError(t, err)
	svgStr := string(rawSVG)

	uassert.True(t, strings.Contains(svgStr, `width="160" height="10" rx="5" fill="#10b981"`), "top leaderboard bar should match 160px track")
	uassert.False(t, strings.Contains(svgStr, `width="170"`), "leaderboard bar must not overflow 160px track")
	uassert.False(t, strings.Contains(svgStr, `width="440" height="6" rx="2" fill="#f59e0b"`), "custom boss must not render false 100% rogue DNA bar")
}

func TestForgeCustomBossValidationBeforeMutation(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})

	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Alice")
	ra := raiders.Get(alice.String()).(*RaiderProfile)
	ra.ArchitectTokens = 1
	raiders.Set(alice.String(), ra)

	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	uassert.AbortsWithMessage(t, cur, "invalid archetype: choose drake, golem, lich, or wyrm", func() {
		ForgeCustomBoss(cross(cur), "Bad Arch", "titan", "ironplate", "hardened_hide")
	})
	testing.SetOriginSend(nil)

	uassert.Equal(t, 1, raiders.Get(alice.String()).(*RaiderProfile).ArchitectTokens)
	uassert.False(t, boss.IsCustom, "failed validation must not mutate custom boss state")

	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	uassert.AbortsWithMessage(t, cur, "invalid carapace: choose ironplate, nullward, or shadowscale", func() {
		ForgeCustomBoss(cross(cur), "Bad Carapace", "golem", "obsidian", "hardened_hide")
	})
	testing.SetOriginSend(nil)
	uassert.Equal(t, 1, raiders.Get(alice.String()).(*RaiderProfile).ArchitectTokens)

	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	uassert.AbortsWithMessage(t, cur, "invalid trait: choose runic_dampener, hardened_hide, or apex_frenzy", func() {
		ForgeCustomBoss(cross(cur), "Bad Trait", "golem", "ironplate", "berserk")
	})
	testing.SetOriginSend(nil)
	uassert.Equal(t, 1, raiders.Get(alice.String()).(*RaiderProfile).ArchitectTokens)
}
