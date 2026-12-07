package ironhearth

import (
	"chain"
	"chain/banker"
	"chain/runtime"
	"strconv"
	"testing"

	"gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/bossdna/v1"
	"gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/commitreveal/v1"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

func assertVaultInvariants(pkgAddr address, t *testing.T, step int) {
	t.Helper()
	audit := GetVaultAudit()
	uassert.True(t, audit.Solvent, "step "+strconv.Itoa(step)+": vault must be solvent")
	uassert.Equal(t, int64(0), audit.DriftUgnot)

	ro := banker.NewReadonlyBanker()
	bankBal := ro.GetCoin(pkgAddr, "ugnot")
	uassert.Equal(t, audit.NetVaultUgnot, bankBal)

	var sumClaimable int64
	raiders.Iterate("", "", func(_ string, val any) bool {
		if rp, ok := val.(*RaiderProfile); ok && rp != nil {
			uassert.True(t, rp.ClaimableUgnot >= 0, "claimable must never go negative")
			sumClaimable += rp.ClaimableUgnot
		}
		return false
	})
	uassert.Equal(t, audit.ClaimableUgnot, sumClaimable)
}

func fuzzCursedAction(room *CursedRoom, idx int) string {
	if idx == 0 {
		return "ward"
	}
	if idx == 2 && (room.ID+room.Round)%2 == 0 {
		return "betray"
	}
	return "strike"
}

func TestStateful150StepVaultConservationFuzz(cur realm, t *testing.T) {
	resetTestArena()
	pkgAddr := cur.Address()

	var actors [8]address
	classes := [3]string{ClassVanguard, ClassArcanist, ClassRogue}
	for i := 0; i < 8; i++ {
		actors[i] = testutils.TestAddress("fuzz_" + strconv.Itoa(i))
		testing.SetRealm(testing.NewUserRealm(actors[i]))
		Enlist(cross(cur), classes[i%3], "Fuzz"+strconv.Itoa(i))
	}

	activeCursedID := 0
	const fuzzSalt = "fuzz-salt-2026"
	seed := uint64(0x243f6a8885a308d3)

	for step := 1; step <= 150; step++ {
		seed = seed*6364136223846793005 + 1442695040888963407
		op := int((seed >> 16) % 10)
		actorIdx := int((seed >> 24) % 8)
		actor := actors[actorIdx]
		testing.SkipHeights(1)
		h := runtime.ChainHeight()

		switch op {
		case 0: // FundBounty
			amt := int64(500000 + ((seed>>32)%5)*250000)
			testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: amt}})
			testing.SetRealm(testing.NewUserRealm(actor))
			testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: amt}})
			FundBounty(cross(cur))
			testing.SetOriginSend(nil)
		case 1, 2: // Strike or SpecialStrike
			testing.SetRealm(testing.NewUserRealm(actor))
			rp := raiders.Get(actor.String()).(*RaiderProfile)
			canSpecial := step > 10 && rp.NextSpecialHeight <= h
			canStrike := rp.NextStrikeHeight <= h
			if boss.IsCustom {
				if actor == boss.Creator || !canStrike {
					break
				}
				testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: SiegeTributeUgnot}})
				testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: SiegeTributeUgnot}})
				if canSpecial {
					SpecialStrike(cross(cur))
				} else {
					Strike(cross(cur))
				}
				testing.SetOriginSend(nil)
			} else if canStrike {
				if canSpecial {
					SpecialStrike(cross(cur))
				} else {
					Strike(cross(cur))
				}
			}
		case 3: // Class switch
			testing.SetRealm(testing.NewUserRealm(actor))
			Enlist(cross(cur), classes[int((seed>>40)%3)], "")
		case 4: // ForgeCustomBoss
			if !boss.IsCustom {
				stake := MinCharterStakeUgnot
				rp := raiders.Get(actor.String()).(*RaiderProfile)
				if rp.ArchitectTokens > 0 {
					stake = MinArchitectStakeUgnot
				}
				testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: stake}})
				testing.SetRealm(testing.NewUserRealm(actor))
				testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: stake}})
				ForgeCustomBoss(cross(cur), "Fuzz Siege", "golem", CarapaceIronplate, TraitHardenedHide)
				testing.SetOriginSend(nil)
			}
		case 5: // Settle expired custom boss or ClaimBounty
			if boss.IsCustom && boss.CurrentHP > 0 {
				if h <= boss.DeadlineHeight {
					testing.SkipHeights(boss.DeadlineHeight - h + 1)
				}
				testing.SetRealm(testing.NewUserRealm(actor))
				ClaimBossVictory(cross(cur))
			} else {
				rp := raiders.Get(actor.String()).(*RaiderProfile)
				if rp.ClaimableUgnot > 0 {
					testing.SetRealm(testing.NewUserRealm(actor))
					ClaimBounty(cross(cur))
				}
			}
		case 6, 7, 8: // Cursed Raid lifecycle progression
			if activeCursedID == 0 {
				testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: CursedMinStakeUgnot}})
				testing.SetRealm(testing.NewUserRealm(actors[0]))
				testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: CursedMinStakeUgnot}})
				activeCursedID = CreateCursedRoom(cross(cur), "Fuzz Pact", 3)
				testing.SetOriginSend(nil)
			} else {
				r := getCursedRoom(activeCursedID)
				switch r.Phase {
				case "lobby":
					if h > r.LobbyDeadline {
						testing.SetRealm(testing.NewUserRealm(actors[0]))
						ResolveCursedTimeout(cross(cur), activeCursedID)
						activeCursedID = 0
						break
					}
					idx := len(r.Players)
					if idx < 3 {
						testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: r.EntryStakeUgnot}})
						testing.SetRealm(testing.NewUserRealm(actors[idx]))
						testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: r.EntryStakeUgnot}})
						JoinCursedRoom(cross(cur), activeCursedID)
						testing.SetOriginSend(nil)
					}
				case "commit":
					if r.ActiveRound != nil && h > r.ActiveRound.CommitDeadline {
						testing.SetRealm(testing.NewUserRealm(actors[0]))
						ResolveCursedTimeout(cross(cur), activeCursedID)
						break
					}
					dom := ComputeCursedDomain(activeCursedID, r.Round)
					for idx, p := range r.Players {
						if p.Alive && !r.ActiveRound.HasCommitted(p.Addr.String()) {
							act := fuzzCursedAction(r, idx)
							testing.SetRealm(testing.NewUserRealm(p.Addr))
							CommitCursedAction(cross(cur), activeCursedID, commitreveal.ComputeDigest(dom, p.Addr.String(), act, fuzzSalt))
							break
						}
					}
				case "reveal":
					if r.ActiveRound != nil && h > r.ActiveRound.RevealDeadline {
						testing.SetRealm(testing.NewUserRealm(actors[0]))
						ResolveCursedTimeout(cross(cur), activeCursedID)
						break
					}
					for idx, p := range r.Players {
						if p.Alive && !r.ActiveRound.HasRevealed(p.Addr.String()) {
							act := fuzzCursedAction(r, idx)
							testing.SetRealm(testing.NewUserRealm(p.Addr))
							RevealCursedAction(cross(cur), activeCursedID, act, fuzzSalt)
							break
						}
					}
				case "vote":
					if h > r.VoteDeadline {
						testing.SetRealm(testing.NewUserRealm(actors[0]))
						ResolveCursedTimeout(cross(cur), activeCursedID)
						break
					}
					for _, p := range r.Players {
						if p.Alive && p.VotedRound != r.Round {
							testing.SetRealm(testing.NewUserRealm(p.Addr))
							VoteExile(cross(cur), activeCursedID, "")
							break
						}
					}
				default:
					activeCursedID = 0
				}
			}
		default: // ClaimBounty if available
			rp := raiders.Get(actor.String()).(*RaiderProfile)
			if rp.ClaimableUgnot > 0 {
				testing.SetRealm(testing.NewUserRealm(actor))
				ClaimBounty(cross(cur))
			}
		}

		assertVaultInvariants(pkgAddr, t, step)
	}
}

func TestEvolutionLineageChainAcrossMultipleWaves(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	carol := testutils.TestAddress("carol")

	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassVanguard, "Alice")
	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassArcanist, "Bob")
	testing.SetRealm(testing.NewUserRealm(carol))
	Enlist(cross(cur), ClassRogue, "Carol")

	prevHash := boss.Genome.LineageHash
	uassert.Equal(t, bossdna.GenesisLineageHash, prevHash)

	for w := 1; w <= 3; w++ {
		tel := WaveTelemetry{
			VanguardDamage: int64(w * 200),
			ArcanistDamage: int64((4 - w) * 180),
			RogueDamage:    int64(w * 150),
			BasicDamage:    300,
			SpecialDamage:  700,
			StrikesToKill:  6,
		}
		waveTelemetry = tel
		boss.CurrentHP = 10
		testing.SkipHeights(StrikeCooldownBlocks)
		testing.SetRealm(testing.NewUserRealm(alice))
		Strike(cross(cur))

		actualTel := tel
		actualTel.VanguardDamage += 10
		actualTel.BasicDamage += 10
		actualTel.StrikesToKill++

		uassert.Equal(t, w+1, boss.Wave)
		uassert.Equal(t, w, boss.Genome.Generation)
		uassert.True(t, bossdna.VerifyLineageStep(prevHash, w, boss.Genome, actualTel.StrikesToKill), "lineage step must verify")
		prevHash = boss.Genome.LineageHash
	}
}
