package leaderboard

import (
	"sort"
	"strconv"
	"testing"

	"gno.land/p/nt/uassert/v0"
)

func TestUpsertOrderingAndTieBreaking(t *testing.T) {
	b := New(0)
	uassert.Equal(t, DefaultCapacity, b.Cap())

	b.Upsert(Entry{Key: "g1charlie", Score: 500, Secondary: 2})
	b.Upsert(Entry{Key: "g1alice", Score: 500, Secondary: 2})
	b.Upsert(Entry{Key: "g1bob", Score: 500, Secondary: 3})
	b.Upsert(Entry{Key: "g1dave", Score: 900, Secondary: 1})

	top := b.Top(0)
	uassert.Equal(t, 4, len(top))
	uassert.Equal(t, "g1dave", top[0].Key)
	uassert.Equal(t, "g1bob", top[1].Key)
	uassert.Equal(t, "g1alice", top[2].Key)
	uassert.Equal(t, "g1charlie", top[3].Key)

	uassert.Equal(t, 1, b.RankOf("g1dave"))
	uassert.Equal(t, 3, b.RankOf("g1alice"))
	uassert.Equal(t, 0, b.RankOf("g1unknown"))
}

func TestBoundedCapacityEvictionAndPromotion(t *testing.T) {
	b := New(5)
	for i := 1; i <= 20; i++ {
		b.Upsert(Entry{Key: "r" + strconv.Itoa(i), Score: int64(i * 10), Secondary: int64(i)})
	}
	uassert.Equal(t, 5, b.Len())

	top := b.Top(5)
	uassert.Equal(t, "r20", top[0].Key)
	uassert.Equal(t, "r16", top[4].Key)

	minE, ok := b.MinThreshold()
	uassert.True(t, ok, "expected min threshold")
	uassert.Equal(t, "r16", minE.Key)

	// Promote lowest cached entry into #1
	b.Upsert(Entry{Key: "r16", Score: 999, Secondary: 99})
	uassert.Equal(t, 1, b.RankOf("r16"))
	uassert.Equal(t, 2, b.RankOf("r20"))

	// Demote r16 below r17
	b.Upsert(Entry{Key: "r16", Score: 165, Secondary: 1})
	uassert.Equal(t, 5, b.RankOf("r16"))
	uassert.Equal(t, 1, b.RankOf("r20"))
}

func TestTopReturnsDefensiveCopy(t *testing.T) {
	b := New(4)
	b.Upsert(Entry{Key: "a", Score: 100})
	b.Upsert(Entry{Key: "b", Score: 200})

	snap := b.Top(2)
	snap[0].Key = "tampered"
	snap[0].Score = 1

	fresh := b.Top(2)
	uassert.Equal(t, "b", fresh[0].Key)
	uassert.Equal(t, int64(200), fresh[0].Score)
}

func TestRemoveAndReset(t *testing.T) {
	b := New(4)
	b.Upsert(Entry{Key: "a", Score: 10})
	b.Upsert(Entry{Key: "b", Score: 20})
	uassert.True(t, b.Remove("a"), "remove existing")
	uassert.False(t, b.Remove("a"), "remove missing")
	uassert.Equal(t, 1, b.Len())

	b.Reset()
	uassert.Equal(t, 0, b.Len())
	_, ok := b.MinThreshold()
	uassert.False(t, ok, "empty board has no min threshold")
}

type byRef []Entry

func (a byRef) Len() int           { return len(a) }
func (a byRef) Swap(i, j int)      { a[i], a[j] = a[j], a[i] }
func (a byRef) Less(i, j int) bool { return Compare(a[i], a[j]) }

func TestScale1000RaidersTop32MatchesExactReferenceSort(t *testing.T) {
	b := New(32)
	all := make(map[string]Entry)

	seed := uint64(0x517cc1b727220a95)
	for step := 0; step < 1000; step++ {
		seed = seed*6364136223846793005 + 1442695040888963407
		id := int((seed >> 16) % 250)
		key := "g1raider" + strconv.Itoa(id)

		cur := all[key]
		cur.Key = key
		cur.Score += int64((seed>>32)%500) + 1
		cur.Secondary += 1
		all[key] = cur
		b.Upsert(cur)
	}

	ref := make([]Entry, 0, len(all))
	for _, e := range all {
		ref = append(ref, e)
	}
	sort.Sort(byRef(ref))

	top := b.Top(32)
	uassert.Equal(t, 32, len(top))
	for i := 0; i < 32; i++ {
		uassert.Equal(t, ref[i].Key, top[i].Key)
		uassert.Equal(t, ref[i].Score, top[i].Score)
		uassert.Equal(t, ref[i].Secondary, top[i].Secondary)
	}
}
