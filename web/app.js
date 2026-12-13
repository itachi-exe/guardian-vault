const $=s=>document.querySelector(s), panel=$('section'), repo='https://github.com/itachi-exe/guardian-vault', realm='https://onyx.testnets.gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault';
let trace,step=0;
function dial(title,value,sub,fraction){
 $('#ticks').innerHTML=Array.from({length:120},(_,i)=>`<g transform="rotate(${i*3})"><path d="M0 -196V${i%5?-184:-174}" stroke="${i<fraction*120?'#9ae5bc':'#4c5751'}" stroke-width="${i%5?2:4}"/>${i%10?'':`<text fill="#a4ada8" font-family="monospace" font-size="11" text-anchor="middle" y="-155">${String(i/2).padStart(2,'0')}</text>`}</g>`).join('');
 $('.center').innerHTML=`<small>${title}</small><b>${value}</b><span>${sub}</span>`;
}
const story=[
 ['A key goes missing','The owner deposited 1.25 GNOT and chose two guardians. Now the owner needs a new key.','Propose a new owner'],
 ['One vote is not enough','The first guardian proposes a replacement address. The second checks it with the owner before voting.','Add second approval'],
 ['Time to intervene','Both votes match. If the owner still has the key, they can stop a takeover. Try the veto first.','Cancel as owner'],
 ['The votes are cleared','The owner blocked the transfer. Neither signature can be reused. Now try losing the key for real.','Start a fresh vote'],
 ['A fresh proposal','One guardian has voted in the new round. Only approvals for the same address count together.','Approve replacement'],
 ['The clock starts','The second guardian agreed. The nominee still cannot move any funds. The test advances by block height.','Advance 15 blocks'],
 ['Halfway through','The original key can still cancel. The nominee has to wait until block 130.','Advance to block 130'],
 ['Prove the new key','The delay is over. Only the nominated address can claim control by signing with its own key.','Claim as new owner'],
 ['Control transferred','The balance stayed in the vault. The old key lost access. The new owner can now withdraw.','Withdraw 1.25 GNOT'],
 ['Funds recovered','The GnoVM bank confirms 1,250,000 ugnot reached the new owner. The vault balance is zero.','Replay recovery']];
const short=s=>s.slice(0,7)+'…'+s.slice(-6);
function show(){
 const [owner,balance,k,round,h,target,unlock,expiry,...votes]=trace[step].split('|'), yes=votes.filter(v=>v.split(':')[1]).length, left=+unlock-h;
 const [heading,text,button]=story[step], nominee=votes[0].split(':')[1];
 dial(left>0?'Time left':step>7?'Vault balance':'Approvals',left>0?left:step>7?Number(balance)/1e6:yes+' / '+k,left>0?'blocks':step>7?'GNOT':'guardians',left>0?left/30:step>7?1:yes/k);
 panel.innerHTML=`<div class="progress">${story.map((_,i)=>`<i class="${i<=step?'now':''}"></i>`).join('')}</div><small>GnoVM test replay &nbsp; / &nbsp; ${step+1} of ${story.length}</small><h1>${heading}</h1><p>${text}</p><div class="details">${[['Vault balance',Number(balance)/1e6+' GNOT'],['Owner',short(owner)],...(nominee?[['Nominee',short(nominee)]]:[]),['Approvals',yes+' of '+k],['Round '+round,'Block '+h]].map(([a,b])=>`<div class="row"><span>${a}</span><code>${b}</code></div>`).join('')}</div><div class="actions"><button id="back">${step?'Back':'Exit'}</button><button class="main" id="next">${button}</button></div><p class="note"><a href="${repo}/blob/main/realm/recovery_filetest.gno">View the test trace ↗</a></p>`;
 $('#next').onclick=()=>{step=(step+1)%story.length;show()};$('#back').onclick=()=>{if(step){step--;show()}else location.hash='home'};
}
async function route(){
 const mode=location.hash.slice(1);$('main').className='';scrollTo(0,0);
 if(mode==='replay'){
 $('main').className='replay';panel.innerHTML='<p>Loading test trace…</p>';step=0;
 try{trace=await (await fetch('run.json')).json();if(location.hash==='#replay')show()}catch{panel.innerHTML='<p>Could not load the test trace. <a href="">Reload</a></p>'}return}
 if(mode==='onyx'){
 $('main').className='lookup';dial('Network','Onyx','Testnet only',0);
 panel.innerHTML=`<small>Onyx testnet</small><h1>Find a vault</h1><p>Use the address that created the vault, even after recovery. Never enter a seed phrase.</p><form><label for="addr">Creator address</label><input id="addr" autocomplete="off" required maxlength="40" pattern="g1[023456789acdefghjklmnpqrstuvwxyz]{38}" placeholder="g1…"><div class="actions"><button class="main">Check vault</button><button id="example" type="button">Use project address</button></div></form><div role="status" id="result" class="note">Check the network before signing. <a href="https://github.com/gnolang/gno/issues/6628">Activation request ↗</a></div><details><summary>How to create a vault</summary><p>Once enabled, open the realm in gnoweb. Choose Create, enter two or more trusted addresses separated by commas, then set the required votes. Sign with your Onyx account. Only Deposit accepts funds.</p><a href="${repo}#inspect-the-deployment">Read the call guide ↗</a></details>`;
 $('#example').onclick=()=>{$('#addr').value=realm.split('/')[4];$('form').requestSubmit()};$('form').onsubmit=lookup;return}
 dial('Recovery delay','30','blocks',.5);
 panel.innerHTML=`<small>Social recovery &nbsp; / &nbsp; Gno.land</small><h1>Lose the key.<br><span>Keep the vault.</span></h1><p>Choose who can help you recover your deposits. They vote for a new key. You get time to stop a mistake.</p><div class="actions"><a class="cta" href="#replay">Try recovery <span>→</span></a><button id="open">Find a vault</button></div><p class="note">No wallet needed. <a href="demo.mp4">Watch the GnoVM replay ↗</a></p><details><summary>What can guardians do?</summary><p>Enough guardians acting together can transfer control. You must watch the vault to veto a bad vote. Your regular wallet balance is not covered.</p></details>`;$('#open').onclick=()=>location.hash='onyx';
}
async function lookup(e){e.preventDefault();const result=$('#result'),id=$('#addr').value,form=e.target;result.textContent='Checking Onyx…';form.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{const r=await fetch('/api/vault?id='+encodeURIComponent(id),{signal:AbortSignal.timeout(10000)}),d=await r.json();if(!result.isConnected)return;
 if(d.state==='pending')result.innerHTML='Onyx has the upload. Network approval is pending. <a href="https://github.com/gnolang/gno/issues/6628">Track activation ↗</a>';
 else if(['active','missing'].includes(d.state)){result.textContent=d.state==='missing'?'No vault found.':d.page.replace(/[*#`]/g,'');result.style.whiteSpace='pre-line';result.style.overflowWrap='anywhere';const a=document.createElement('a');a.href=realm+':'+id;a.textContent=' Open gnoweb ↗';result.append(a)}else throw Error()
 }catch{result.textContent='Onyx did not respond. Try again or open the recovery demo.'}finally{form.querySelectorAll('button').forEach(b=>b.disabled=false)}}
window.addEventListener('hashchange',route);route();