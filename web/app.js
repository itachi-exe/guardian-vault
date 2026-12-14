const $=s=>document.querySelector(s), panel=$('section'), repo='https://github.com/itachi-exe/guardian-vault', realm='https://onyx.testnets.gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault';
let trace,step=0;
const story=[
 ['Recover a lost key','Guardian A proposes a replacement address. The second guardian must confirm it before the countdown begins.','Vote as Guardian A'],
 ['One vote is not enough','The first guardian proposes a replacement address. The second checks it with the owner before voting.','Vote as Guardian B'],
 ['Time to intervene','Both votes match. If the owner still has the key, they can stop a takeover. Try the veto first.','Cancel as owner'],
 ['The votes are cleared','The owner blocked the transfer. Neither signature can be reused. Next, repeat the vote without a veto.','Start a fresh vote'],
 ['A fresh proposal','One guardian has voted in the new round. Only approvals for the same address count together.','Approve replacement'],
 ['The clock starts','The second guardian agreed. The nominee still cannot move any funds. The test advances by block height.','Advance 15 blocks'],
 ['Halfway through','The original key can still cancel. The nominee has to wait until block 130.','Advance to block 130'],
 ['Prove the new key','The delay is over. Only the nominated address can claim control by signing with its own key.','Claim as new owner'],
 ['Control transferred','The balance stayed in the vault. The old key lost access. The new owner can now withdraw.','Withdraw 1.25 GNOT'],
 ['Funds recovered','The GnoVM bank confirms 1,250,000 ugnot reached the new owner. The vault balance is zero.','Replay recovery']];
const short=s=>s.slice(0,7)+'…'+s.slice(-6);
function show(){
 const [owner,balance,k,round,h,target,unlock,expiry,...votes]=trace[step].split('|'), yes=votes.filter(v=>v.split(':')[1]).length, left=+unlock-h;
 const [heading,text,button]=story[step],nominee=votes[0].split(':')[1];
 panel.innerHTML=`<div class="row"><h1>Recovery vault</h1><button class="reset">↺ Restart</button></div><p class="intro">See how two guardians can help replace a lost key.</p>
 <div class="hero">${icon(step>=8?'spark':yes===2?'post':'shield','friend')}<div class="label">Test vault balance</div><div class="money">${(Number(balance)/1e6).toFixed(2)} <span>GNOT</span></div><button class="copy" title="${owner}" aria-label="Copy owner address"><span class="muted">Owner</span> ${short(owner)} <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V3H4Q2 3 2 5V15H5"/></svg></button></div>
 <div class="columns"><div class="card"><div class="row"><h2>Guardians</h2><small>${yes} of ${k} approved</small></div>${votes.map((v,i)=>{const [a,b]=v.split(':');return `<div class="person"><span class="avatar">${icon(i?'spark':'post')}</span><div>Guardian ${i?'B':'A'}<small title="${a}">${short(a)}</small></div><span class="status ${b?'yes':''}">${b?'✓ Approved':yes?'Waiting':'No vote'}</span></div>`}).join('')}<div class="row meta"><span>Round ${round}</span><span>Block ${h}</span></div></div>
 <div class="card journey"><div class="row"><small>GnoVM replay · ${step+1} / 10</small><small>${left>0?left+' blocks left':step===7?'Ready to claim':nominee?short(nominee):'30-block delay'}</small></div><div class="progress">${story.map((_,i)=>`<i class="${i<=step?'now':''}"></i>`).join('')}</div><div aria-live="polite"><h2>${heading}</h2><p>${text}</p></div><div class="actions">${step?'<button id="back" aria-label="Previous step">←</button>':''}<button id="next" class="primary">${button}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12H21M14 5L21 12 14 19"/></svg></button></div></div></div>`;
 const move=i=>{step=i;show();$('#next').focus({preventScroll:true});$('#next').scrollIntoView({block:'nearest'})};$('#next').onclick=()=>move((step+1)%10);if(step)$('#back').onclick=()=>move(step-1);$('.reset').onclick=()=>move(0);$('.copy').onclick=async e=>{const el=e.currentTarget;try{await navigator.clipboard.writeText(owner);el.textContent='Owner address copied'}catch{el.textContent=owner;el.style.overflowWrap='anywhere'}};
}
async function route(){
 const mode=location.hash.slice(1);$('main').className='';scrollTo(0,0);$('#demo').toggleAttribute('aria-current',mode!=='onyx');$('#live').toggleAttribute('aria-current',mode==='onyx');
closeMenu();
if(!['onyx','replay'].includes(mode)){$('main').className='landing';panel.innerHTML=home();if(mode==='guide')$('#guide').scrollIntoView();return}
$('main').className='workspace';
if(mode==='onyx'){
 $('main').className='lookup';
 panel.innerHTML=`<div class="card"><small>Onyx testnet</small><h1>Find a vault</h1><p>Use the address that created the vault, even after recovery. Never enter a seed phrase.</p><form><label for="addr">Creator address</label><input id="addr" autocomplete="off" required maxlength="40" pattern="g1[023456789acdefghjklmnpqrstuvwxyz]{38}" placeholder="g1…"><div class="actions"><button class="primary">Check vault</button><button id="example" type="button">View demo vault</button></div></form><div role="status" id="result" class="note">Read only. <a href="${realm}">Open the realm ↗</a></div><details><summary>How to create a vault</summary><p>Open the realm in gnoweb. Choose Create, enter two or more trusted addresses separated by commas, then set the required votes. Sign with your Onyx account. Only Deposit accepts funds.</p><a href="${repo}#inspect-the-deployment">Read the call guide ↗</a></details></div>`;
 $('#example').onclick=()=>{$('#addr').value=realm.split('/')[4];$('form').requestSubmit()};$('form').onsubmit=lookup;return}
 if(!trace)panel.textContent='Loading recovery…';try{trace=trace||await (await fetch('run.json')).json();if(location.hash==='#replay')show()}catch{if(location.hash!=='#replay')return;panel.innerHTML='<p>Could not load the replay. <a href="#replay" onclick="route();return false">Retry</a></p>'}}
async function lookup(e){e.preventDefault();const result=$('#result'),id=$('#addr').value,form=e.target;result.textContent='Checking Onyx…';form.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{const r=await fetch('/api/vault?id='+encodeURIComponent(id),{signal:AbortSignal.timeout(10000)}),d=await r.json();if(!result.isConnected)return;
 if(d.state==='pending')result.innerHTML='Onyx has the upload. Network approval is pending. <a href="https://github.com/gnolang/gno/issues/6628">Track activation ↗</a>';
 else if(['active','missing'].includes(d.state)){result.replaceChildren();if(d.state==='missing'){result.textContent='No vault found.'}else{
const lines=d.page.replace(/[*#`]/g,'').split('\n').map(l=>l.trim()).filter(Boolean);
for(const line of lines.slice(1)){
 const row=document.createElement('div');row.className='ledger';
 const compact=line.replace(/g1[a-z0-9]{38}/g,short);row.textContent=compact;row.title=line;
 if(line.startsWith('Balance:'))row.textContent='Balance: '+Number(line.split(' ')[1])/1e6+' GNOT';
 result.append(row)
}}
const a=document.createElement('a');a.href=realm+':'+id;a.textContent=' Open gnoweb ↗';result.append(a)}else throw Error()
 }catch{result.textContent='Onyx did not respond. Try again or open the recovery demo.'}finally{form.querySelectorAll('button').forEach(b=>b.disabled=false)}}
function closeMenu(){$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',String($('#links').classList.toggle('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))closeMenu()});
window.addEventListener('hashchange',route);route();