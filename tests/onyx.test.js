const test=require('node:test'),assert=require('node:assert/strict');
const {build,parse,fingerprint}=require('../web/onyx.js');
const a='g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x',b='g1ekjkdlu70ntyleyxcpv3yw9ppmm4aswn97rlee',n='g18zgls6alps368g200306fxqvl459uf7luv8y26';
test('only Deposit can attach positive ugnot',()=>{
 for(const val of ['0','-1','1.2','9223372036854775808','1ugnot','1e9'])assert.throws(()=>build('Deposit',[a],val));
 assert.equal(build('Deposit',[a],'100000').send,'100000ugnot');
 for(const [func,args] of Object.entries({Create:[a+','+b,'2'],Configure:[n,a+','+b,'2'],Withdraw:[n,'42'],Approve:[a,n,'2'],Cancel:[a,'2'],Finalize:[a,'2'],Expire:[a,'2']})){
  assert.throws(()=>build(func,args,'1'));assert.equal(build(func,args).send,'');assert.equal(new URL(build(func,args).link).hostname,'onyx.testnets.gno.land');
 }
 assert.throws(()=>build('Withdraw',[a,'0']));assert.throws(()=>build('Other',[]));
});
test('watcher ignores height alone and rejects invalid pages',()=>{
 const page=`Owner: ${n}\nBalance: 0 ugnot\n${a}\n${b}\nRecovery round 1\nBlock 42. No recovery pending.`;
 assert.equal(fingerprint(parse(page)),fingerprint(parse(page.replace('42','43'))));
 assert.notEqual(fingerprint(parse(page)),fingerprint(parse(page.replace('round 1','round 2'))));
 assert.throws(()=>parse('missing'));
});
