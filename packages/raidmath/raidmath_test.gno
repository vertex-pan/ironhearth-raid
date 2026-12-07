package raidmath

import (
	"testing"

	"gno.land/p/nt/uassert/v0"
)

func TestMulDivExactAndExtreme128Bit(cur realm, t *testing.T) {
	uassert.Equal(t, int64(0), MulDiv(0, 10, 5))
	uassert.Equal(t, int64(0), MulDiv(10, -1, 5))
	uassert.Equal(t, int64(0), MulDiv(10, 5, 0))

	uassert.Equal(t, int64(782208), MulDiv(850000, 600, 652))
	uassert.Equal(t, int64(85000000000000), MulDiv(100000000000000, 85, 100))
	uassert.Equal(t, int64(56666666666666), MulDiv(85000000000000, 500000, 750000))
	uassert.Equal(t, MaxInt64, MulDiv(MaxInt64, MaxInt64, MaxInt64))
	uassert.Equal(t, MaxInt64/2, MulDiv(MaxInt64, MaxInt64/2, MaxInt64))

	uassert.PanicsWithMessage(t, cur, "raidmath: MulDiv overflow", func() {
		MulDiv(MaxInt64, 2, 1)
	})
}

func TestBasisPointsAndPercentFloor(t *testing.T) {
	uassert.Equal(t, int64(250000), BasisPoints(10000000, 250))
	uassert.Equal(t, int64(850000), BasisPoints(1000000, 8500))
	uassert.Equal(t, int64(0), BasisPoints(100, 0))

	uassert.Equal(t, 0, PercentFloor(0, 100))
	uassert.Equal(t, 0, PercentFloor(50, 0))
	uassert.Equal(t, 33, PercentFloor(1, 3))
	uassert.Equal(t, 100, PercentFloor(150, 100))
	uassert.Equal(t, 49, PercentFloor(MaxInt64/2, MaxInt64))
	uassert.Equal(t, 50, PercentFloor(MaxInt64/2+1, MaxInt64))
}

func TestSplitProportionalConservation(t *testing.T) {
	shares, rem := SplitProportional(1000000, 85, []int64{600, 52})
	uassert.Equal(t, 2, len(shares))
	uassert.Equal(t, int64(782208), shares[0])
	uassert.Equal(t, int64(67791), shares[1])
	uassert.Equal(t, int64(150001), rem)
	uassert.Equal(t, int64(1000000), shares[0]+shares[1]+rem)

	// Zero & negative weights must be ignored without distorting conservation
	shares2, rem2 := SplitProportional(1000000, 85, []int64{0, -10, 100, 200})
	uassert.Equal(t, int64(0), shares2[0])
	uassert.Equal(t, int64(0), shares2[1])
	uassert.Equal(t, int64(1000000), shares2[2]+shares2[3]+rem2)

	// No positive weights -> entire pool goes to remainder
	_, remZero := SplitProportional(500000, 85, []int64{0, -5})
	uassert.Equal(t, int64(500000), remZero)

	// 50 deterministic prime-pool conservation checks up to 1e16 ugnot
	seed := uint64(0x9e3779b97f4a7c15)
	for round := 0; round < 50; round++ {
		seed = seed*6364136223846793005 + 1442695040888963407
		pool := int64((seed>>16)%10000000000000000) + 1
		weights := make([]int64, 5)
		for i := 0; i < 5; i++ {
			seed = seed*6364136223846793005 + 1442695040888963407
			weights[i] = int64((seed >> 24) % 999983)
		}
		s, r := SplitProportional(pool, 85, weights)
		sum := r
		for _, v := range s {
			uassert.True(t, v >= 0, "share must be non-negative")
			sum += v
		}
		uassert.Equal(t, pool, sum)
	}
}

func TestSplitBPSConservationAndValidation(cur realm, t *testing.T) {
	shares, rem := SplitBPS(1000003, []int64{5000, 3500, 1000})
	uassert.Equal(t, int64(500001), shares[0])
	uassert.Equal(t, int64(350001), shares[1])
	uassert.Equal(t, int64(100000), shares[2])
	uassert.Equal(t, int64(50001), rem)
	uassert.Equal(t, int64(1000003), shares[0]+shares[1]+shares[2]+rem)

	uassert.PanicsWithMessage(t, cur, "raidmath: negative bps weight", func() {
		SplitBPS(1000, []int64{5000, -1})
	})
	uassert.PanicsWithMessage(t, cur, "raidmath: total bps exceeds 10000", func() {
		SplitBPS(1000, []int64{6000, 4001})
	})
}

func TestFormatGNOTAndExact(t *testing.T) {
	uassert.Equal(t, "0.00 GNOT", FormatGNOT(0))
	uassert.Equal(t, "1.05 GNOT", FormatGNOT(1050000))
	uassert.Equal(t, "-0.50 GNOT", FormatGNOT(-500000))
	uassert.Equal(t, "-2.09 GNOT", FormatGNOT(-2099999))
	uassert.Equal(t, "1.000005 GNOT", FormatGNOTExact(1000005))
	uassert.Equal(t, "-0.000042 GNOT", FormatGNOTExact(-42))

	// MinInt64 must not panic or overflow
	minStr := FormatGNOT(-MaxInt64 - 1)
	uassert.True(t, len(minStr) > 5 && minStr[0] == '-', "MinInt64 must format with leading minus")
}

func TestClampHelpers(t *testing.T) {
	uassert.Equal(t, int64(10), ClampInt64(5, 10, 20))
	uassert.Equal(t, int64(20), ClampInt64(25, 10, 20))
	uassert.Equal(t, int64(15), ClampInt64(15, 10, 20))

	uassert.Equal(t, 0, ClampInt(-3, 0, 100))
	uassert.Equal(t, 100, ClampInt(150, 0, 100))
	uassert.Equal(t, 42, ClampInt(42, 0, 100))
}
