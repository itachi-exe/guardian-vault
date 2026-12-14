package guardianvault

import "testing"

func TestPolicyAndTiming(t *testing.T) {
	o, a, b, c, n := address("g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm"), address("g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x"), address("g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee"), address("g1ygxhhem59ck59hhvqhpk09hhpqnszay7535e6z"), address("g18zgls6alps368g200306fxqvl459uf7luv8y26")
	v := &vault{owner: o, balance: 100}

 csv:=string(a)+","+string(b)+","+string(c)
 v.configure(csv,2)
 v.vote(a,n,1,1)
 v.vote(b,n,1,2)
 v.configure(csv,3)
 if v.unlock!=0 || v.round!=2 || len(v.votes)!=0 { t.Fatal("reset") }
 v.vote(a,n,2,5)
 expect(t,"Round expired",func(){v.vote(b,n,2,5+lifetime)})
 v.reset()
 v.vote(a,n,3,7)
 v.vote(b,n,3,8)
 if v.unlock!=0 {t.Fatal("wrong threshold")}
 v.vote(c,n,3,9)
 expect(t,"Not ready",func(){v.finish(n,3,9+delay+lifetime)})
 v.finish(n,3,9+delay)
 if v.owner!=n || v.balance!=100 || v.round!=4 { t.Fatal("claim") }
}
func TestReassignmentAndLock(t *testing.T) {
	o, a, b, c, n := address("g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm"), address("g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x"), address("g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee"), address("g1ygxhhem59ck59hhvqhpk09hhpqnszay7535e6z"), address("g18zgls6alps368g200306fxqvl459uf7luv8y26")
	v := &vault{owner: o, balance: 100}


 v.configure(string(a)+","+string(b),2)
 expect(t,"Use a fresh address",func(){v.vote(a,b,1,1)})
 expect(t,"Use a fresh address",func(){v.vote(a,o,1,1)})
 v.vote(a,c,1,2)
 v.vote(b,n,1,3)
 if v.unlock!=0{t.Fatal("split votes")}
 v.vote(a,n,1,4)
 expect(t,"Quorum locked",func(){v.vote(b,c,1,5)})
 expect(t,"Invalid amount",func(){v.debit(o,0)})
 expect(t,"Invalid amount",func(){v.debit(o,-1)})
 expect(t,"Stale round",func(){v.finish(n,2,4+delay)})
 v.finish(n,1,4+delay+lifetime-1)
 if v.owner!=n||v.expires!=0||v.target!="" {t.Fatal("state after claim")}
}
