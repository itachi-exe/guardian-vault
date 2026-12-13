// PKGPATH: gno.land/r/demo/main
package main

import (
	"chain"
	"chain/banker"
	"testing"

	gv "gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault"
)

func main(cur realm) {
	o := address("g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm")
	a := address("g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x")
	b := address("g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee")
	n := address("g18zgls6alps368g200306fxqvl459uf7luv8y26")
	testing.SetRealm(testing.NewUserRealm(o))
	gv.Create(cross(cur), string(a)+","+string(b), 2)
	coins := chain.Coins{{Denom: "ugnot", Amount: 1250000}}
	addr := chain.PackageAddress("gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault")
	testing.IssueCoins(addr, coins)
	testing.SetOriginSend(coins)
	gv.Deposit(cross(cur), o)
	testing.SetOriginSend(chain.Coins{})
	testing.SetHeight(100)
	println(gv.Snapshot(o))
	testing.SetRealm(testing.NewUserRealm(a))
	gv.Approve(cross(cur), o, n, 1)
	println(gv.Snapshot(o))
	testing.SetRealm(testing.NewUserRealm(b))
	gv.Approve(cross(cur), o, n, 1)
	println(gv.Snapshot(o))
	if gv.Render(string(o)) == "" {
		panic("no status")
	}
	testing.SetRealm(testing.NewUserRealm(o))
	gv.Cancel(cross(cur), o, 1)
	println(gv.Snapshot(o))
	testing.SetRealm(testing.NewUserRealm(a))
	gv.Approve(cross(cur), o, n, 2)
	println(gv.Snapshot(o))
	testing.SetRealm(testing.NewUserRealm(b))
	gv.Approve(cross(cur), o, n, 2)
	println(gv.Snapshot(o))
	testing.SetHeight(115)
	println(gv.Snapshot(o))
	testing.SetHeight(130)
	println(gv.Snapshot(o))
	testing.SetRealm(testing.NewUserRealm(n))
	gv.Finalize(cross(cur), o, 2)
	println(gv.Snapshot(o))
	gv.Withdraw(cross(cur), o, 1250000)
	println(gv.Snapshot(o))
	bank := banker.NewReadonlyBanker()
	println("Received", bank.GetCoin(n, "ugnot"), "Remaining", bank.GetCoin(addr, "ugnot"))
}

// Output:
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|1|100||0|0|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|1|100||0|1900|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:g18zgls6alps368g200306fxqvl459uf7luv8y26|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|1|100|g18zgls6alps368g200306fxqvl459uf7luv8y26|130|1930|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:g18zgls6alps368g200306fxqvl459uf7luv8y26|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:g18zgls6alps368g200306fxqvl459uf7luv8y26
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|2|100||0|0|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|2|100||0|1900|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:g18zgls6alps368g200306fxqvl459uf7luv8y26|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|2|100|g18zgls6alps368g200306fxqvl459uf7luv8y26|130|1930|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:g18zgls6alps368g200306fxqvl459uf7luv8y26|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:g18zgls6alps368g200306fxqvl459uf7luv8y26
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|2|115|g18zgls6alps368g200306fxqvl459uf7luv8y26|130|1930|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:g18zgls6alps368g200306fxqvl459uf7luv8y26|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:g18zgls6alps368g200306fxqvl459uf7luv8y26
// g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm|1250000|2|2|130|g18zgls6alps368g200306fxqvl459uf7luv8y26|130|1930|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:g18zgls6alps368g200306fxqvl459uf7luv8y26|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:g18zgls6alps368g200306fxqvl459uf7luv8y26
// g18zgls6alps368g200306fxqvl459uf7luv8y26|1250000|2|3|130||0|0|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:
// g18zgls6alps368g200306fxqvl459uf7luv8y26|0|2|3|130||0|0|g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x:|g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee:
// Received 1250000 Remaining 0
