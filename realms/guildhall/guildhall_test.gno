package ironhearth_guild

import (
	"chain"
	"chain/banker"
	"strings"
	"testing"

	"gno.land/p/nt/avl/v0"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth"
)

func resetGuildhall() {
	guilds = avl.NewTree()
	guildOrder = nil
	claimable = avl.NewTree()
}

func TestGuildRelicGateEnforcesIronhearthRelic(cur realm, t *testing.T) {
	resetGuildhall()

	alice := testutils.TestAddress("guild_alice")
	bob := testutils.TestAddress("guild_bob")

	// Enlist Alice and Bob in Ironhearth without slaying a Drake yet
	testing.SetRealm(testing.NewUserRealm(alice))
	ironhearth.Enlist(cross(cur), ironhearth.ClassVanguard, "Alice")
	testing.SetRealm(testing.NewUserRealm(bob))
	ironhearth.Enlist(cross(cur), ironhearth.ClassArcanist, "Bob")

	// Alice cannot found a Drake Scale guild until she actually unlocks Drake Scale
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "guild requires Ironhearth relic: Drake Scale", func() {
		CreateGuild(cross(cur), "drake-slayers", "Drake Slayers", "Drake Scale")
	})

	// Open guild succeeds
	CreateGuild(cross(cur), "open-tavern", "Open Tavern", "")
	testing.SetRealm(testing.NewUserRealm(bob))
	JoinGuild(cross(cur), "open-tavern")
	og := guilds.Get("open-tavern").(*Guild)
	uassert.Equal(t, 2, len(og.Members))
	uassert.Equal(t, bob.String(), og.Members[1].String())
}

func TestGuildWarOrdersAndNonMutatingCrossRealmRead(cur realm, t *testing.T) {
	resetGuildhall()

	alice := testutils.TestAddress("order_alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	ironhearth.Enlist(cross(cur), ironhearth.ClassVanguard, "Alice")

	CreateGuild(cross(cur), "council", "Emerald Council", "")
	// Calling PostWarOrder and Render inside a transaction invokes ironhearth.GetBossGenomeStruct/GetBossGenome safely
	PostWarOrder(cross(cur), "council", "Vanguard open with Sunder Slam!")

	g := guilds.Get("council").(*Guild)
	uassert.Equal(t, 1, len(g.Orders))
	uassert.Equal(t, "Alice", g.Orders[0].Author)

	md := Render("")
	uassert.True(t, strings.Contains(md, "Ironhearth Guildhall"), "guildhall render title")
	uassert.True(t, strings.Contains(md, "Emerald Council"), "guild name shown")
	uassert.True(t, strings.Contains(md, "data:image/svg+xml;base64,"), "guild banner svg")
}

func TestGuildTreasuryDamageWeightedSplitAndPullClaim(cur realm, t *testing.T) {
	resetGuildhall()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("treasury_alice")
	bob := testutils.TestAddress("treasury_bob")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})

	// Alice deals 1 strike (55 dmg), Bob deals 1 special (70 dmg) -> 55 vs 70 ratio
	testing.SetRealm(testing.NewUserRealm(alice))
	ironhearth.Enlist(cross(cur), ironhearth.ClassVanguard, "Alice")
	ironhearth.Strike(cross(cur))

	testing.SetRealm(testing.NewUserRealm(bob))
	ironhearth.Enlist(cross(cur), ironhearth.ClassArcanist, "Bob")
	ironhearth.SpecialStrike(cross(cur))

	testing.SetRealm(testing.NewUserRealm(alice))
	CreateGuild(cross(cur), "vanguard-pact", "Vanguard Pact", "")
	testing.SetRealm(testing.NewUserRealm(bob))
	JoinGuild(cross(cur), "vanguard-pact")

	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	DepositGuildTreasury(cross(cur), "vanguard-pact")
	testing.SetOriginSend(nil)

	paid := DistributeTreasury(cross(cur), "vanguard-pact")
	uassert.Equal(t, int64(1000000), paid)

	aliceShare := ClaimGuildShare(cross(cur))
	testing.SetRealm(testing.NewUserRealm(bob))
	bobShare := ClaimGuildShare(cross(cur))

	uassert.True(t, bobShare > aliceShare, "higher Ironhearth damage earns larger treasury share")
	uassert.Equal(t, int64(1000000), aliceShare+bobShare)

	ro := banker.NewReadonlyBanker()
	uassert.Equal(t, aliceShare, ro.GetCoin(alice, "ugnot"))
	uassert.Equal(t, bobShare, ro.GetCoin(bob, "ugnot"))
}
