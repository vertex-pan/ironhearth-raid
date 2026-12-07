package ironhearth

import (
	"chain"
	"strings"
	"testing"

	"gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/commitreveal/v1"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

func setup3PlayerCursedRoom(cur realm) (int, address, address, address) {
	pkgAddr := cur.Address()
	alice := testutils.TestAddress("cursed_alice")
	bob := testutils.TestAddress("cursed_bob")
	carol := testutils.TestAddress("cursed_carol")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 20000000}})

	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	id := CreateCursedRoom(cross(cur), "Dread PactFiend", 3)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	JoinCursedRoom(cross(cur), id)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(carol))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	JoinCursedRoom(cross(cur), id)
	testing.SetOriginSend(nil)

	return id, alice, bob, carol
}

func playCursedRound(cur realm, roomID int, round int, actors []address, actions []string, salts []string) {
	dom := ComputeCursedDomain(roomID, round)
	for i, a := range actors {
		testing.SetRealm(testing.NewUserRealm(a))
		d := commitreveal.ComputeDigest(dom, a.String(), actions[i], salts[i])
		CommitCursedAction(cross(cur), roomID, d)
	}
	for i, a := range actors {
		testing.SetRealm(testing.NewUserRealm(a))
		RevealCursedAction(cross(cur), roomID, actions[i], salts[i])
	}
}

func TestCursedRaidLobbyCreateJoinCancelRefund(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})

	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	roomID := CreateCursedRoom(cross(cur), "Shadow Warden", 3)
	testing.SetOriginSend(nil)

	testing.SetRealm(testing.NewUserRealm(bob))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 500000}})
	uassert.AbortsWithMessage(t, cur, "cursed join requires exact entry stake matching room", func() {
		JoinCursedRoom(cross(cur), roomID)
	})
	testing.SetOriginSend(nil)

	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	JoinCursedRoom(cross(cur), roomID)
	testing.SetOriginSend(nil)

	uassert.AbortsWithMessage(t, cur, "only host can cancel before lobby deadline", func() {
		CancelCursedRoom(cross(cur), roomID)
	})

	testing.SetRealm(testing.NewUserRealm(alice))
	CancelCursedRoom(cross(cur), roomID)

	r := getCursedRoom(roomID)
	uassert.Equal(t, "cancelled", r.Phase)
	uassert.Equal(t, int64(0), r.PoolUgnot)
	uassert.Equal(t, int64(1000000), raiders.Get(alice.String()).(*RaiderProfile).ClaimableUgnot)
	uassert.Equal(t, int64(1000000), raiders.Get(bob.String()).(*RaiderProfile).ClaimableUgnot)

	audit := GetVaultAudit()
	uassert.True(t, audit.Solvent, "vault must remain solvent after lobby cancel")
	uassert.Equal(t, int64(0), audit.DriftUgnot)
}

func TestCursedRaidLoyalVictoryAndConservation(cur realm, t *testing.T) {
	resetTestArena()
	roomID, alice, bob, carol := setup3PlayerCursedRoom(cur)
	actors := []address{alice, bob, carol}
	salts := []string{"salt-a1", "salt-b1", "salt-c1"}

	// Boss HP = 3 * 260 = 780. 3 loyal strikes per round = 420 dmg -> 2 rounds slay Boss!
	playCursedRound(cur, roomID, 1, actors, []string{"strike", "strike", "strike"}, salts)
	r := getCursedRoom(roomID)
	uassert.Equal(t, int64(360), r.BossHP)
	uassert.Equal(t, "vote", r.Phase)

	for _, a := range actors {
		testing.SetRealm(testing.NewUserRealm(a))
		VoteExile(cross(cur), roomID, "skip")
	}
	uassert.Equal(t, "commit", getCursedRoom(roomID).Phase)
	uassert.Equal(t, 2, getCursedRoom(roomID).Round)

	playCursedRound(cur, roomID, 2, actors, []string{"strike", "strike", "strike"}, []string{"salt-a2", "salt-b2", "salt-c2"})
	rAfter := getCursedRoom(roomID)
	uassert.Equal(t, "settled_loyal", rAfter.Phase)
	uassert.Equal(t, int64(0), rAfter.BossHP)

	ra := raiders.Get(alice.String()).(*RaiderProfile)
	rb := raiders.Get(bob.String()).(*RaiderProfile)
	rc := raiders.Get(carol.String()).(*RaiderProfile)
	uassert.Equal(t, int64(3000000), ra.ClaimableUgnot+rb.ClaimableUgnot+rc.ClaimableUgnot)
	uassert.Equal(t, 1, ra.CursedWins)
	uassert.Equal(t, "Cursed Survivor", ra.HighestTitle)

	audit := GetVaultAudit()
	uassert.True(t, audit.Solvent, "vault must be solvent")
	uassert.Equal(t, int64(0), audit.DriftUgnot)
}

func TestCursedRaidBetraySuccessHealsBossAndDrainsLoyalists(cur realm, t *testing.T) {
	resetTestArena()
	roomID, alice, bob, carol := setup3PlayerCursedRoom(cur)
	actors := []address{alice, bob, carol}

	// Round 1: Alice & Bob strike (280 dmg -> 500 HP), Carol betrays unwarded (+100 heal -> 600 HP, drains 15% of Alice & Bob!)
	playCursedRound(cur, roomID, 1, actors, []string{"strike", "strike", "betray"}, []string{"s-a1", "s-b1", "s-c1"})
	r := getCursedRoom(roomID)
	uassert.Equal(t, int64(600), r.BossHP)
	uassert.Equal(t, int64(850000), r.Players[0].StakeUgnot)
	uassert.Equal(t, int64(850000), r.Players[1].StakeUgnot)
	uassert.Equal(t, int64(300000), r.Players[2].DarkPactEarned)

	// Skip votes across Rounds 1, 2, 3 while Carol keeps sabotaging -> Boss survives -> Carol sweeps entire 3.00 GNOT pot!
	for _, a := range actors {
		testing.SetRealm(testing.NewUserRealm(a))
		VoteExile(cross(cur), roomID, "")
	}
	playCursedRound(cur, roomID, 2, actors, []string{"strike", "strike", "betray"}, []string{"s-a2", "s-b2", "s-c2"})
	for _, a := range actors {
		testing.SetRealm(testing.NewUserRealm(a))
		VoteExile(cross(cur), roomID, "")
	}
	playCursedRound(cur, roomID, 3, actors, []string{"strike", "strike", "betray"}, []string{"s-a3", "s-b3", "s-c3"})
	for _, a := range actors {
		testing.SetRealm(testing.NewUserRealm(a))
		VoteExile(cross(cur), roomID, "")
	}

	rEnd := getCursedRoom(roomID)
	uassert.Equal(t, "settled_cursed", rEnd.Phase)
	rc := raiders.Get(carol.String()).(*RaiderProfile)
	uassert.Equal(t, int64(3000000), rc.ClaimableUgnot)
	uassert.Equal(t, "Dark Pact Master", rc.HighestTitle)
	uassert.Equal(t, int64(0), GetVaultAudit().DriftUgnot)
}

func TestCursedRaidWardCatchesAndSlashesBetrayer(cur realm, t *testing.T) {
	resetTestArena()
	roomID, alice, bob, carol := setup3PlayerCursedRoom(cur)
	actors := []address{alice, bob, carol}

	// Alice strikes, Bob wards (catches Carol's betray -> 50% of Carol's stake slashed, heal negated)
	playCursedRound(cur, roomID, 1, actors, []string{"strike", "ward", "betray"}, []string{"w-a1", "w-b1", "w-c1"})
	r := getCursedRoom(roomID)
	// 780 - (140 + 80) = 560 HP (no +100 heal)
	uassert.Equal(t, int64(560), r.BossHP)
	uassert.Equal(t, 1, r.Players[2].Corruption)
	uassert.Equal(t, int64(500000), r.Players[2].StakeUgnot)
	uassert.Equal(t, int64(500000), r.SlashPoolUgnot)
}

func TestCursedRaidMajorityExileVote(cur realm, t *testing.T) {
	resetTestArena()
	roomID, alice, bob, carol := setup3PlayerCursedRoom(cur)
	actors := []address{alice, bob, carol}

	playCursedRound(cur, roomID, 1, actors, []string{"strike", "ward", "betray"}, []string{"e-a1", "e-b1", "e-c1"})

	// Alice & Bob vote to exile Carol (2/3 majority) -> Carol loses remaining 500k stake into SlashPoolUgnot
	testing.SetRealm(testing.NewUserRealm(alice))
	VoteExile(cross(cur), roomID, carol.String())
	testing.SetRealm(testing.NewUserRealm(bob))
	VoteExile(cross(cur), roomID, carol.String())
	testing.SetRealm(testing.NewUserRealm(carol))
	VoteExile(cross(cur), roomID, alice.String())

	r := getCursedRoom(roomID)
	uassert.False(t, r.Players[2].Alive, "carol should be exiled")
	uassert.True(t, r.Players[2].Exiled, "carol marked exiled")
	uassert.Equal(t, int64(1000000), r.SlashPoolUgnot)
	uassert.Equal(t, 1, raiders.Get(carol.String()).(*RaiderProfile).CursedSlashes)

	// Remaining 2 loyalists finish the Boss across Rounds 2 & 3 and split Carol's slashed 1.00 GNOT
	aliveActors := []address{alice, bob}
	playCursedRound(cur, roomID, 2, aliveActors, []string{"strike", "strike"}, []string{"e-a2", "e-b2"})
	for _, a := range aliveActors {
		testing.SetRealm(testing.NewUserRealm(a))
		VoteExile(cross(cur), roomID, "")
	}
	playCursedRound(cur, roomID, 3, aliveActors, []string{"strike", "strike"}, []string{"e-a3", "e-b3"})

	rEnd := getCursedRoom(roomID)
	uassert.Equal(t, "settled_loyal", rEnd.Phase)
	ra := raiders.Get(alice.String()).(*RaiderProfile)
	rb := raiders.Get(bob.String()).(*RaiderProfile)
	// Loyal bonus split proportionally by LoyalDamage: Alice 420 vs Bob 360 (sum = 3,000,000)
	uassert.Equal(t, int64(1538462), ra.ClaimableUgnot)
	uassert.Equal(t, int64(1461538), rb.ClaimableUgnot)
	uassert.Equal(t, int64(0), GetVaultAudit().DriftUgnot)
}

func TestCursedRaidTimeoutAntiGriefingSlashesNonRevealer(cur realm, t *testing.T) {
	resetTestArena()
	roomID, alice, bob, carol := setup3PlayerCursedRoom(cur)
	dom := ComputeCursedDomain(roomID, 1)

	for i, a := range []address{alice, bob, carol} {
		testing.SetRealm(testing.NewUserRealm(a))
		CommitCursedAction(cross(cur), roomID, commitreveal.ComputeDigest(dom, a.String(), "strike", "salt-"+string(rune('a'+i))))
	}
	// Only Alice & Bob reveal; Carol stalls past RevealDeadline
	testing.SetRealm(testing.NewUserRealm(alice))
	RevealCursedAction(cross(cur), roomID, "strike", "salt-a")
	testing.SetRealm(testing.NewUserRealm(bob))
	RevealCursedAction(cross(cur), roomID, "strike", "salt-b")

	testing.SkipHeights(CursedRevealWindowBlocks + 1)
	ResolveCursedTimeout(cross(cur), roomID)

	r := getCursedRoom(roomID)
	uassert.True(t, r.Players[2].Slashed, "stalled non-revealer must be slashed")
	uassert.False(t, r.Players[2].Alive, "slashed player eliminated")
	uassert.Equal(t, int64(1000000), r.SlashPoolUgnot)
	uassert.Equal(t, int64(0), GetVaultAudit().DriftUgnot)
}

func TestCursedRaidAllTimedOutRefundsZeroDrift(cur realm, t *testing.T) {
	resetTestArena()
	roomID, alice, _, _ := setup3PlayerCursedRoom(cur)

	// Nobody commits past CommitDeadline -> all slashed -> < 2 alive -> fallback refund splits pool cleanly with 0 drift
	testing.SkipHeights(CursedCommitWindowBlocks + 1)
	testing.SetRealm(testing.NewUserRealm(alice))
	ResolveCursedTimeout(cross(cur), roomID)

	r := getCursedRoom(roomID)
	uassert.Equal(t, "settled_refund", r.Phase)
	uassert.Equal(t, int64(0), r.PoolUgnot)
	audit := GetVaultAudit()
	uassert.Equal(t, int64(3000000), audit.ClaimableUgnot)
	uassert.Equal(t, int64(0), audit.DriftUgnot)
	uassert.True(t, strings.Contains(GetCursedRoomsJSON(), `"phase":"settled_refund"`), "cursed rooms JSON should report outcome")
}
