package ironhearth_bosses

import (
	"chain"
	"strings"
	"testing"

	"gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/bossdna/v1"
	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
	"gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth"
)

func TestPluginFormulasAndBounds(t *testing.T) {
	tax := OnyxTaxCollector{}
	uassert.Equal(t, int64(-20), tax.ComputeCounterBonus(bossdna.ClassVanguard, true, 80))
	uassert.Equal(t, int64(25), tax.ComputeCounterBonus(bossdna.ClassArcanist, false, 40))
	uassert.Equal(t, int64(0), tax.ComputeCounterBonus(bossdna.ClassRogue, false, 80))

	clk := EpochClockwarden{}
	uassert.Equal(t, int64(-15), clk.ComputeCounterBonus(bossdna.ClassRogue, true, 70))
	uassert.Equal(t, int64(20), clk.ComputeCounterBonus(bossdna.ClassVanguard, false, 30))
	uassert.Equal(t, int64(0), clk.ComputeCounterBonus(bossdna.ClassArcanist, false, 30))
}

func TestRegisterAllAndSpawnPluginBossCrossRealm(cur realm, t *testing.T) {
	RegisterAll(cross(cur))
	uassert.Equal(t, 2, ironhearth.GetPluginCount())
	uassert.True(t, strings.Contains(ironhearth.GetPluginsJSON(), `"id":"onyx-tax-collector"`), "registered onyx-tax-collector")
	uassert.True(t, strings.Contains(ironhearth.GetPluginsJSON(), `"id":"epoch-clockwarden"`), "registered epoch-clockwarden")

	// Spawn OnyxTaxCollector using Patron Charter 2 GNOT stake
	alice := testutils.TestAddress("plugin_alice")
	bob := testutils.TestAddress("plugin_bob")
	testing.IssueCoins(cur.Address(), chain.Coins{{Denom: "ugnot", Amount: 10000000}})
	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	ironhearth.SpawnPluginBoss(cross(cur), "onyx-tax-collector")
	testing.SetOriginSend(nil)

	// Bob attacks spawned plugin boss
	testing.SetRealm(testing.NewUserRealm(bob))
	ironhearth.Enlist(cross(cur), ironhearth.ClassArcanist, "Bob")
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	ironhearth.SpecialStrike(cross(cur))
	testing.SetOriginSend(nil)

	uassert.True(t, strings.Contains(ironhearth.GetArenaState(), `"pluginId":"onyx-tax-collector"`), "active boss carries pluginId")
	uassert.True(t, strings.Contains(Render(""), "Onyx Tax Collector"), "plugin render works")
}
