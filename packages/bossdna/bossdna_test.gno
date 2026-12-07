package bossdna

import (
	"testing"

	"gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/raidmath/v1"
	"gno.land/p/nt/uassert/v0"
)

func TestGenesisGenomeAndHash(t *testing.T) {
	g := Genesis()
	uassert.False(t, g.Active, "genesis must be inactive")
	uassert.Equal(t, CarapaceGenesis, g.Carapace)
	uassert.Equal(t, TraitNone, g.Trait)
	uassert.Equal(t, 0, g.Generation)
	uassert.Equal(t, GenesisLineageHash, g.LineageHash)
	uassert.Equal(t, 64, len(g.LineageHash))
	uassert.Equal(t, "dd412d10bbf0", ShortHash(g.LineageHash))
	uassert.True(t, VerifyLineageStep("", 0, g, 0), "genesis must self-verify")
}

func TestEvolveCarapaceTriangleAndSymmetricTieBreaks(t *testing.T) {
	// Dominant classes
	gV := Evolve(1, 0, GenesisLineageHash, WaveTelemetry{VanguardDamage: 500, ArcanistDamage: 200, RogueDamage: 100})
	uassert.Equal(t, CarapaceIronplate, gV.Carapace)
	uassert.Equal(t, ClassVanguard, gV.ResistClass)
	uassert.Equal(t, ClassArcanist, gV.WeakClass)

	gA := Evolve(1, 0, GenesisLineageHash, WaveTelemetry{VanguardDamage: 200, ArcanistDamage: 500, RogueDamage: 100})
	uassert.Equal(t, CarapaceNullward, gA.Carapace)
	uassert.Equal(t, ClassArcanist, gA.ResistClass)
	uassert.Equal(t, ClassRogue, gA.WeakClass)

	gR := Evolve(1, 0, GenesisLineageHash, WaveTelemetry{VanguardDamage: 100, ArcanistDamage: 200, RogueDamage: 500})
	uassert.Equal(t, CarapaceShadowscale, gR.Carapace)
	uassert.Equal(t, ClassRogue, gR.ResistClass)
	uassert.Equal(t, ClassVanguard, gR.WeakClass)

	// Symmetric tie-breaks: Vanguard > Arcanist > Rogue
	uassert.Equal(t, CarapaceIronplate, Evolve(1, 0, "", WaveTelemetry{VanguardDamage: 100, ArcanistDamage: 100, RogueDamage: 100}).Carapace)
	uassert.Equal(t, CarapaceIronplate, Evolve(1, 0, "", WaveTelemetry{VanguardDamage: 100, ArcanistDamage: 100, RogueDamage: 50}).Carapace)
	uassert.Equal(t, CarapaceIronplate, Evolve(1, 0, "", WaveTelemetry{VanguardDamage: 100, ArcanistDamage: 50, RogueDamage: 100}).Carapace)
	uassert.Equal(t, CarapaceNullward, Evolve(1, 0, "", WaveTelemetry{VanguardDamage: 50, ArcanistDamage: 100, RogueDamage: 100}).Carapace)
}

func TestEvolveBehavioralTraits(t *testing.T) {
	// Fast kill <= 5 strikes -> ApexFrenzy
	gFast := Evolve(1, 0, GenesisLineageHash, WaveTelemetry{VanguardDamage: 500, BasicDamage: 100, SpecialDamage: 400, StrikesToKill: 5})
	uassert.Equal(t, TraitApexFrenzy, gFast.Trait)
	uassert.Equal(t, ApexFrenzyEnragePct, gFast.EnrageThresholdPct)

	// 6 strikes & >= 60% special -> RunicDampener
	gSpec := Evolve(2, 1, gFast.LineageHash, WaveTelemetry{ArcanistDamage: 600, BasicDamage: 400, SpecialDamage: 600, StrikesToKill: 6})
	uassert.Equal(t, TraitRunicDampener, gSpec.Trait)
	uassert.Equal(t, 3, gSpec.ShieldStacks)
	uassert.Equal(t, 3, gSpec.MaxShieldStacks)

	// 6 strikes & 59% special -> HardenedHide
	gHard := Evolve(3, 2, gSpec.LineageHash, WaveTelemetry{RogueDamage: 1000, BasicDamage: 410, SpecialDamage: 590, StrikesToKill: 6})
	uassert.Equal(t, TraitHardenedHide, gHard.Trait)
	uassert.Equal(t, DefaultEnragePct, gHard.EnrageThresholdPct)
}

func TestLineageHashChainAndVerification(t *testing.T) {
	g1 := Genesis()
	g2 := Evolve(1, g1.Generation, g1.LineageHash, WaveTelemetry{VanguardDamage: 700, ArcanistDamage: 300, BasicDamage: 500, SpecialDamage: 500, StrikesToKill: 8})
	g3 := Evolve(2, g2.Generation, g2.LineageHash, WaveTelemetry{ArcanistDamage: 800, RogueDamage: 200, BasicDamage: 200, SpecialDamage: 800, StrikesToKill: 7})
	g4 := Evolve(3, g3.Generation, g3.LineageHash, WaveTelemetry{RogueDamage: 900, VanguardDamage: 100, BasicDamage: 400, SpecialDamage: 600, StrikesToKill: 4})

	uassert.Equal(t, 1, g2.Generation)
	uassert.Equal(t, 2, g3.Generation)
	uassert.Equal(t, 3, g4.Generation)
	uassert.True(t, VerifyLineageStep(g1.LineageHash, 1, g2, 8), "W1->W2 lineage valid")
	uassert.True(t, VerifyLineageStep(g2.LineageHash, 2, g3, 7), "W2->W3 lineage valid")
	uassert.True(t, VerifyLineageStep(g3.LineageHash, 3, g4, 4), "W3->W4 lineage valid")

	// Tampering with carapace or prevHash fails verification
	tampered := g3
	tampered.Carapace = CarapaceIronplate
	uassert.False(t, VerifyLineageStep(g2.LineageHash, 2, tampered, 7), "tampered carapace must fail")
	uassert.False(t, VerifyLineageStep(g1.LineageHash, 2, g3, 7), "wrong prevHash must fail")
}

func TestApplyModifiersAllCombinations(t *testing.T) {
	g := BuildCustom(CarapaceShadowscale, TraitRunicDampener, "Architect")

	// Rogue Special into Shadowscale (-35%) + RunicDampener (-25%) -> 65 * 0.65 = 42; 42 * 0.75 = 31
	gAfter, r1 := ApplyModifiers(g, ClassRogue, true, 65)
	uassert.Equal(t, int64(31), r1.Damage)
	uassert.Equal(t, 3, gAfter.ShieldStacks)
	uassert.False(t, r1.ShieldConsumed, "special does not break runic shield")

	// Vanguard Basic Strike counters (+35%) and cracks RunicDampener (+30%) -> 55 * 1.35 = 74; 74 * 1.30 = 96
	gAfter, r2 := ApplyModifiers(gAfter, ClassVanguard, false, 55)
	uassert.Equal(t, int64(96), r2.Damage)
	uassert.Equal(t, 2, gAfter.ShieldStacks)
	uassert.True(t, r2.ShieldConsumed && !r2.ShieldBroken, "1st shield stack cracked")

	gAfter, _ = ApplyModifiers(gAfter, ClassVanguard, false, 55)
	uassert.Equal(t, 1, gAfter.ShieldStacks)

	gAfter, r4 := ApplyModifiers(gAfter, ClassVanguard, false, 55)
	uassert.Equal(t, 0, gAfter.ShieldStacks)
	uassert.True(t, r4.ShieldBroken, "3rd basic strike must break shield")

	// HardenedHide: Basic -20%, Special +25%, floor dmg >= 1
	gHard := BuildCustom(CarapaceIronplate, TraitHardenedHide, "Forge")
	_, rFloor := ApplyModifiers(gHard, ClassVanguard, false, 1)
	uassert.Equal(t, int64(1), rFloor.Damage)
	_, rPierce := ApplyModifiers(gHard, ClassArcanist, true, 70)
	// 70 * 1.35 = 94; 94 * 1.25 = 117
	uassert.Equal(t, int64(117), rPierce.Damage)
	uassert.True(t, rPierce.Crit, "counter + piercing should crit")
}

func TestBuildCustomAndInvalidPanics(cur realm, t *testing.T) {
	g := BuildCustom("nullward", "apex_frenzy", "Aldric")
	uassert.True(t, g.Active, "custom genome active")
	uassert.Equal(t, 45, g.EnrageThresholdPct)
	uassert.Equal(t, 64, len(g.LineageHash))

	uassert.PanicsWithMessage(t, cur, "invalid carapace: choose ironplate, nullward, or shadowscale", func() {
		BuildCustom("bad", "apex_frenzy", "Aldric")
	})
	uassert.PanicsWithMessage(t, cur, "invalid trait: choose runic_dampener, hardened_hide, or apex_frenzy", func() {
		BuildCustom("ironplate", "bad", "Aldric")
	})
}

func TestIsEnragedBoundariesAndHugeHP(t *testing.T) {
	g := Genesis()
	uassert.False(t, IsEnraged(1200, 0, g), "dead boss not enraged")
	uassert.True(t, IsEnraged(1200, 360, g), "30% exact triggers enrage")
	uassert.False(t, IsEnraged(1200, 361, g), "above 30% not enraged")

	// Huge MaxInt64-scale HP must not overflow
	hugeMax := raidmath.MaxInt64
	thresholdHP := raidmath.MulDiv(hugeMax, 30, 100)
	uassert.True(t, IsEnraged(hugeMax, thresholdHP, g), "huge HP at 30% must trigger enrage")
	uassert.False(t, IsEnraged(hugeMax, thresholdHP+1, g), "huge HP above 30% must not trigger enrage")
}
