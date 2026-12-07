package ironhearth

import (
	"chain"
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

type mockCustomPlugin struct {
	name      string
	title     string
	archetype string
	carapace  string
	trait     string
	bonus     int64
}

func (m mockCustomPlugin) PluginName() string  { return m.name }
func (m mockCustomPlugin) BossTitle() string   { return m.title }
func (m mockCustomPlugin) Archetype() string   { return m.archetype }
func (m mockCustomPlugin) Carapace() string    { return m.carapace }
func (m mockCustomPlugin) Trait() string       { return m.trait }
func (m mockCustomPlugin) ComputeCounterBonus(_ string, _ bool, _ int) int64 {
	return m.bonus
}

func TestPluginRegistrationRequiresCodeRealmAndRejectsInvalid(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	p := mockCustomPlugin{
		name:      "Vault Drake",
		title:     "External Realm Boss",
		archetype: "drake",
		carapace:  "ironplate",
		trait:     "hardened_hide",
		bonus:     15,
	}

	// EOA cannot register a BossPlugin
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "only deployed code realms can register boss plugins", func() {
		RegisterBossPlugin(cross(cur), "vault-drake", p)
	})

	// Deployed code realm succeeds
	testing.SetRealm(testing.NewCodeRealm("gno.land/r/partner/bosses"))
	RegisterBossPlugin(cross(cur), "vault-drake", p)
	uassert.Equal(t, 1, GetPluginCount())
	uassert.True(t, strings.Contains(GetPluginsJSON(), `"id":"vault-drake"`), "plugins JSON should include id")

	// Duplicate ID rejected
	uassert.AbortsWithMessage(t, cur, "pluginID already registered", func() {
		RegisterBossPlugin(cross(cur), "vault-drake", p)
	})
}

func TestPluginClampsMaliciousCounterBonus(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})

	testing.SetRealm(testing.NewCodeRealm("gno.land/r/evil/extreme_plus"))
	RegisterBossPlugin(cross(cur), "extreme-plus", mockCustomPlugin{
		name: "Extreme Plus", title: "Unclamped", archetype: "golem",
		carapace: "nullward", trait: "hardened_hide", bonus: 9999,
	})

	testing.SetRealm(testing.NewCodeRealm("gno.land/r/evil/extreme_minus"))
	RegisterBossPlugin(cross(cur), "extreme-minus", mockCustomPlugin{
		name: "Extreme Minus", title: "Immune", archetype: "lich",
		carapace: "nullward", trait: "hardened_hide", bonus: -9999,
	})

	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	SpawnPluginBoss(cross(cur), "extreme-plus")
	testing.SetOriginSend(nil)

	// Bob (Vanguard basic strike = 55; HardenedHide -20% = 44; +9999 clamped to +35% => 44*135/100 = 59)
	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassVanguard, "Bob")
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	Strike(cross(cur))
	testing.SetOriginSend(nil)

	uassert.Equal(t, int64(59), combatLog[0].Damage)
	uassert.True(t, strings.Contains(combatLog[0].ComboTag, "+35%"), "malicious +9999 bonus must clamp to +35%")

	// Check -9999 clamp helper directly to -35%
	bMinus := BossState{CurrentHP: 1000, MaxHP: 2000, PluginID: "extreme-minus"}
	pct, _ := evalActivePluginBonus(bMinus, ClassVanguard, false)
	uassert.Equal(t, int64(-35), pct)
}

func TestSpawnPluginBossAndSiegeSettlement(cur realm, t *testing.T) {
	resetTestArena()

	pkgAddr := cur.Address()
	alice := testutils.TestAddress("alice")
	bob := testutils.TestAddress("bob")
	testing.IssueCoins(pkgAddr, chain.Coins{{Denom: "ugnot", Amount: 10000000}})

	testing.SetRealm(testing.NewCodeRealm("gno.land/r/partner/collector"))
	RegisterBossPlugin(cross(cur), "tax-wyrm", mockCustomPlugin{
		name: "Tax Wyrm", title: "Vault Collector", archetype: "wyrm",
		carapace: "ironplate", trait: "runic_dampener", bonus: 20,
	})

	testing.SetRealm(testing.NewUserRealm(alice))
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 2000000}})
	SpawnPluginBoss(cross(cur), "tax-wyrm")
	testing.SetOriginSend(nil)

	uassert.True(t, boss.IsCustom, "spawned plugin boss is active custom siege")
	uassert.Equal(t, "tax-wyrm", boss.PluginID)
	uassert.Equal(t, "gno.land/r/partner/collector", boss.PluginPkgPath)

	testing.SetRealm(testing.NewUserRealm(bob))
	Enlist(cross(cur), ClassArcanist, "Bob")
	boss.CurrentHP = 50
	testing.SetOriginSend(chain.Coins{{Denom: "ugnot", Amount: 100000}})
	Strike(cross(cur))
	testing.SetOriginSend(nil)

	uassert.False(t, boss.IsCustom, "NPC wave restored after plugin boss defeat")
	uassert.Equal(t, int64(2100000), raiders.Get(bob.String()).(*RaiderProfile).ClaimableUgnot)
	uassert.Equal(t, int64(0), GetVaultAudit().DriftUgnot)
}

func TestTypedCrossRealmGettersAndRenderNewRoutes(cur realm, t *testing.T) {
	resetTestArena()

	alice := testutils.TestAddress("alice")
	testing.SetRealm(testing.NewUserRealm(alice))
	Enlist(cross(cur), ClassRogue, "Vex")
	Strike(cross(cur))

	g := GetBossGenomeStruct()
	uassert.Equal(t, CarapaceGenesis, g.Carapace)
	uassert.Equal(t, 64, len(g.LineageHash))

	summary, ok := GetRaiderInfo(alice.String())
	uassert.True(t, ok, "summary found")
	uassert.True(t, summary.Enlisted, "enlisted true")
	uassert.Equal(t, "Vex", summary.Callsign)

	cursedMD := Render("cursed")
	uassert.True(t, strings.Contains(cursedMD, "Cursed Raid: Dark Pact"), "cursed route renders")
	uassert.True(t, strings.Contains(cursedMD, "data:image/svg+xml;base64,"), "cursed svg renders")

	pluginsMD := Render("plugins")
	uassert.True(t, strings.Contains(pluginsMD, "Registered Boss Plugins"), "plugins route renders")

	auditMD := Render("audit")
	uassert.True(t, strings.Contains(auditMD, "SOLVENT"), "audit route shows SOLVENT")
	uassert.True(t, strings.Contains(GetVaultAuditJSON(), `"solvent":true`), "audit JSON solvent=true")
}
