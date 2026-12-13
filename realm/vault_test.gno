package guardianvault

import "testing"

func expect(t *testing.T, reason string, fn func()) {
	defer func() {
		if e := recover(); e != reason {
			t.Errorf("want %s, got %v", reason, e)
		}
	}()
	fn()
}
func TestRecovery(t *testing.T) {
	o, a, b, c, n := address("g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm"), address("g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x"), address("g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee"), address("g1ygxhhem59ck59hhvqhpk09hhpqnszay7535e6z"), address("g18zgls6alps368g200306fxqvl459uf7luv8y26")
	v := &vault{owner: o, balance: 100}
	expect(t, "Duplicate guardian", func() { v.configure(string(a)+","+string(a), 2) })
	expect(t, "Invalid threshold", func() { v.configure(string(a)+","+string(b), 3) })
	v.configure(string(a)+","+string(b)+","+string(c), 2)
	expect(t, "Guardians only", func() { v.vote(o, n, 1, 1) })
	v.vote(a, n, 1, 5)
	expect(t, "Already approved", func() { v.vote(a, n, 1, 6) })
	expect(t, "Not ready", func() { v.finish(n, 1, 300) })
	v.vote(b, n, 1, 10)
	expect(t, "Not ready", func() { v.finish(n, 1, 10+delay-1) })
	expect(t, "New owner must sign", func() { v.finish(a, 1, 10+delay) })
	v.reset()
	expect(t, "Stale round", func() { v.vote(b, n, 1, 11) })
	v.vote(a, n, 2, 12)
	v.vote(b, n, 2, 13)
	v.finish(n, 2, 13+delay)
	if v.owner != n || v.balance != 100 || v.unlock != 0 || v.round != 3 {
		t.Fatal("bad transfer")
	}
	expect(t, "Owner only", func() { v.checkOwner(o) })
	expect(t, "Invalid amount", func() { v.debit(n, 101) })
	v.debit(n, 100)
	if v.balance != 0 {
		t.Fatal("wrong balance")
	}
}
