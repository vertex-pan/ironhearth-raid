package ironhearth

import (
	"chain"
	"strconv"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

func TestBenchmark100RaidersRenderAndQueryGas(cur realm, t *testing.T) {
	resetTestArena()
	pkgAddr := cur.Address()
	classes := [3]string{ClassVanguard, ClassArcanist, ClassRogue}

	boss.MaxHP = 100000
	boss.CurrentHP = 100000

	for i := 0; i < 100; i++ {
		addr := testutils.TestAddress("bench_" + strconv.Itoa(i))
		testing.SetRealm(testing.NewUserRealm(addr))
		Enlist(cross(cur), classes[i%3], "Raider"+strconv.Itoa(i))
		Strike(cross(cur))
	}

	uassert.Equal(t, 100, raiders.Size())
	uassert.Equal(t, 64, topBoard.Len())

	// Seed 1 cursed room for route coverage
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 1000000}})
	testing.SetRealm(testing.NewUserRealm(testutils.TestAddress("bench_0")))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 500000}})
	CreateCursedRoom(cross(cur), "Benchmark Fiend", 3)
	testing.SetOriginSend(nil)

	homeMD := Render("")
	lbMD := Render("leaderboard")
	cursedMD := Render("cursed")
	pluginsMD := Render("plugins")
	auditMD := Render("audit")
	arenaJSON := GetArenaState()
	auditJSON := GetVaultAuditJSON()

	uassert.True(t, strings.Contains(homeMD, "data:image/svg+xml;base64,"), "home svg")
	uassert.True(t, strings.Contains(lbMD, "Tavern Raid Leaderboard"), "leaderboard")
	uassert.True(t, strings.Contains(cursedMD, "Benchmark Fiend"), "cursed route")
	uassert.True(t, strings.Contains(pluginsMD, "Registered Boss Plugins"), "plugins route")
	uassert.True(t, strings.Contains(auditMD, "SOLVENT"), "audit route")
	uassert.True(t, strings.Contains(arenaJSON, `"raidersCount":100`), "100 raiders")
	uassert.True(t, strings.Contains(auditJSON, `"leaderboardCached":64`), "Top-K cache capped at 64")
}
