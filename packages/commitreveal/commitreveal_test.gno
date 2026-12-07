package commitreveal

import (
	"testing"

	"gno.land/p/nt/uassert/v0"
)

const (
	KnownVectorDomain   = "cursed_raid"
	KnownVectorActor    = "g1alice"
	KnownVectorPayload  = "strike:vanguard"
	KnownVectorSalt     = "my-secret-99"
	KnownVectorPreimage = "ironhearth:cr:v1|11:cursed_raid|7:g1alice|15:strike:vanguard|12:my-secret-99"
	KnownVectorSHA256   = "018aaf6d68c10a3a017a364dfe6763fd086cd3242ecfbc06fc65988a87e84a7e"
)

func TestCanonicalPreimageAndKnownVector(t *testing.T) {
	pre := CanonicalPreimage(KnownVectorDomain, KnownVectorActor, KnownVectorPayload, KnownVectorSalt)
	uassert.Equal(t, KnownVectorPreimage, pre)

	digest := ComputeDigest(KnownVectorDomain, KnownVectorActor, KnownVectorPayload, KnownVectorSalt)
	uassert.Equal(t, KnownVectorSHA256, digest)
	uassert.True(t, VerifyDigest(KnownVectorSHA256, KnownVectorDomain, KnownVectorActor, KnownVectorPayload, KnownVectorSalt), "known vector must verify")
}

func TestLengthPrefixPreventsDelimiterCollision(t *testing.T) {
	d1 := ComputeDigest("dom", "g1a|b", "c", "salt-1234")
	d2 := ComputeDigest("dom", "g1a", "b|c", "salt-1234")
	uassert.NotEqual(t, d1, d2)

	d3 := ComputeDigest("a:1", "b", "c", "salt-1234")
	d4 := ComputeDigest("a", "1:b", "c", "salt-1234")
	uassert.NotEqual(t, d3, d4)
}

func TestCrossDomainAndCrossActorReplayBlocked(t *testing.T) {
	digest := ComputeDigest("cursed_raid:r1", "g1alice", "sabotage:heal", "salt-777")
	uassert.False(t, VerifyDigest(digest, "cursed_raid:r2", "g1alice", "sabotage:heal", "salt-777"), "cross-round replay must fail")
	uassert.False(t, VerifyDigest(digest, "cursed_raid:r1", "g1bob", "sabotage:heal", "salt-777"), "cross-actor replay must fail")
}

func TestConstantTimeVerifyAndInvalidHex(t *testing.T) {
	uassert.True(t, ConstantTimeEqualBytes([]byte{1, 2, 3}, []byte{1, 2, 3}), "equal bytes")
	uassert.False(t, ConstantTimeEqualBytes([]byte{1, 2, 3}, []byte{1, 2, 4}), "diff bytes")
	uassert.False(t, ConstantTimeEqualBytes([]byte{1, 2}, []byte{1, 2, 3}), "diff len")

	upper := "018AAF6D68C10A3A017A364DFE6763FD086CD3242ECFBC06FC65988A87E84A7E"
	uassert.True(t, VerifyDigest(upper, KnownVectorDomain, KnownVectorActor, KnownVectorPayload, KnownVectorSalt), "uppercase hex must verify")

	uassert.False(t, IsValidHexDigest("abcd"), "short hex invalid")
	uassert.False(t, IsValidHexDigest("zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz"), "non-hex invalid")
	uassert.False(t, VerifyDigest("018aaf", KnownVectorDomain, KnownVectorActor, KnownVectorPayload, KnownVectorSalt), "short digest must fail")
	uassert.False(t, VerifyDigest(KnownVectorSHA256, KnownVectorDomain, KnownVectorActor, "wrong", KnownVectorSalt), "wrong payload must fail")
	uassert.False(t, VerifyDigest(KnownVectorSHA256, KnownVectorDomain, KnownVectorActor, KnownVectorPayload, "wrong-salt"), "wrong salt must fail")
}

func TestDeriveSeedAndSelectIndexDeterminism(cur realm, t *testing.T) {
	s1 := DeriveSeed([]string{"alpha", "beta", "gamma"}, 12345)
	s2 := DeriveSeed([]string{"alpha", "beta", "gamma"}, 12345)
	s3 := DeriveSeed([]string{"alpha", "beta", "gamma"}, 12346)
	s4 := DeriveSeed([]string{"al", "phabeta", "gamma"}, 12345)

	uassert.True(t, ConstantTimeEqualBytes(s1[:], s2[:]), "same inputs produce identical seed")
	uassert.False(t, ConstantTimeEqualBytes(s1[:], s3[:]), "different block produces different seed")
	uassert.False(t, ConstantTimeEqualBytes(s1[:], s4[:]), "length prefix prevents seed collision")

	idx1 := SelectIndex(s1, 5)
	idx2 := SelectIndex(s2, 5)
	uassert.Equal(t, idx1, idx2)
	uassert.True(t, idx1 >= 0 && idx1 < 5, "index in bounds")

	uassert.PanicsWithMessage(t, cur, "commitreveal: n must be positive", func() {
		SelectIndex(s1, 0)
	})
}

func TestRoundLifecycleCommitRevealAndSlashDetection(cur realm, t *testing.T) {
	r := NewRound("cursed:lobby-1:r1", 110, 120)

	cAlice := ComputeDigest(r.Domain, "g1alice", "strike", "alice-salt")
	cBob := ComputeDigest(r.Domain, "g1bob", "heal", "bob-salt-99")

	r.Commit("g1bob", cBob, 105)
	r.Commit("g1alice", cAlice, 106)
	uassert.Equal(t, 2, r.CommitCount())
	uassert.True(t, r.HasCommitted("g1alice"), "alice committed")
	uassert.False(t, r.HasCommitted("g1carol"), "carol not committed")

	uassert.PanicsWithMessage(t, cur, "commitreveal: actor already committed", func() {
		r.Commit("g1alice", cAlice, 107)
	})
	uassert.PanicsWithMessage(t, cur, "commitreveal: commit window closed", func() {
		r.Commit("g1carol", cAlice, 111)
	})
	uassert.PanicsWithMessage(t, cur, "commitreveal: invalid 64-char hex digest", func() {
		r.Commit("g1carol", "bad", 108)
	})

	uassert.PanicsWithMessage(t, cur, "commitreveal: salt must be at least 4 characters", func() {
		r.Reveal("g1alice", "strike", "abc", 112)
	})
	uassert.PanicsWithMessage(t, cur, "commitreveal: digest mismatch", func() {
		r.Reveal("g1alice", "heal", "alice-salt", 112)
	})

	r.Reveal("g1alice", "strike", "alice-salt", 112)
	uassert.Equal(t, 1, r.RevealCount())
	uassert.True(t, r.HasRevealed("g1alice"), "alice revealed")
	p, ok := r.RevealedPayload("g1alice")
	uassert.True(t, ok, "payload present")
	uassert.Equal(t, "strike", p)

	uassert.PanicsWithMessage(t, cur, "commitreveal: actor already revealed", func() {
		r.Reveal("g1alice", "strike", "alice-salt", 113)
	})
	uassert.PanicsWithMessage(t, cur, "commitreveal: reveal window closed", func() {
		r.Reveal("g1bob", "heal", "bob-salt-99", 121)
	})

	slash := r.Unrevealed([]string{"g1alice", "g1bob", "g1carol"})
	uassert.Equal(t, 2, len(slash))
	uassert.Equal(t, "g1bob", slash[0])
	uassert.Equal(t, "g1carol", slash[1])
}
