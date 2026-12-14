const $=s=>document.querySelector(s), panel=$('section'), repo='https://github.com/itachi-exe/guardian-vault', realm='https://onyx.testnets.gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault';
// Only store validated public addresses and replay position in this tab.
function loadTab(key){try{return JSON.parse(sessionStorage.getItem('gv:'+key))}catch{return null}}
function saveTab(key,value){try{if(value===null)sessionStorage.removeItem('gv:'+key);else sessionStorage.setItem('gv:'+key,JSON.stringify(value))}catch{ /* Keep the in-memory state when storage is disabled. */ }}
let trace,step=loadTab('step'),draft=loadTab('draft'),nextAt=0;
if(!Number.isInteger(step)||step<0||step>9)step=0;
if(!Array.isArray(draft?.values)||draft.values.length<2||draft.values.length>10||!Number.isInteger(draft.k)||draft.k<2||draft.k>draft.values.length||draft.values.some(v=>typeof v!=='string'||(v&&addressError(v))))draft=null;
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
 <div class="hero">${icon(step>=8?'spark':yes===2?'post':'shield','friend')}<div class="label">Demo balance</div><div class="money">${(Number(balance)/1e6).toFixed(2)} <span>GNOT</span></div><button class="copy" title="${owner}" aria-label="Copy owner address"><span class="muted">Owner</span> ${short(owner)} <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V3H4Q2 3 2 5V15H5"/></svg></button></div>
 <div class="columns"><div class="card"><div class="row"><h2>Guardians</h2><small>${yes} of ${k} approved</small></div>${votes.map((v,i)=>{const [a,b]=v.split(':');return `<div class="person"><span class="avatar">${icon(i?'spark':'post')}</span><div>Guardian ${i?'B':'A'}<small title="${a}">${short(a)}</small></div><span class="status ${b?'yes':''}">${b?'✓ Approved':yes?'Waiting':'No vote'}</span></div>`}).join('')}<div class="row meta"><span>Round ${round}</span><span>Block ${h}</span></div></div>
 <div class="card journey"><div class="row"><small>Demo · ${step+1} / 10</small><small>${left>0?left+' blocks left':step===7?'Ready to claim':nominee?short(nominee):'30-block delay'}</small></div><div class="progress">${story.map((_,i)=>`<i class="${i<=step?'now':''}"></i>`).join('')}</div><div aria-live="polite"><h2>${heading}</h2><p>${text}</p></div><div class="actions">${step?'<button id="back" aria-label="Previous step">←</button>':''}<button id="next" class="primary">${button}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12H21M14 5L21 12 14 19"/></svg></button></div></div></div>`;
 const move=i=>{step=i;saveTab('step',step);show();$('#next').focus({preventScroll:true});$('#next').scrollIntoView({block:'nearest'})};const next=$('#next');
 const remaining=nextAt-performance.now();
 if(remaining>0){next.setAttribute('aria-disabled','true');setTimeout(()=>next.removeAttribute('aria-disabled'),Math.ceil(remaining))}
 next.onclick=()=>{if(performance.now()<nextAt)return;nextAt=performance.now()+500;move((step+1)%story.length)};
 if(step)$('#back').onclick=()=>move(step-1);$('.reset').onclick=()=>move(0);$('.copy').onclick=async e=>{const el=e.currentTarget;try{await navigator.clipboard.writeText(owner);el.textContent='Owner address copied'}catch{el.textContent=owner;el.style.overflowWrap='anywhere'}};
}
async function route(){
 landingEvents?.abort();const mode=location.hash.slice(1);$('main').className='';scrollTo(0,0);$('#demo').toggleAttribute('aria-current',mode==='replay');$('#live').toggleAttribute('aria-current',mode==='onyx');
closeMenu();
if(mode==='create'){setup();return}
if(!['onyx','replay'].includes(mode)){$('main').className='landing';panel.innerHTML=home();motion();if(mode==='guide')$('#guide').scrollIntoView();return}
$('main').className='workspace';
if(mode==='onyx'){
 $('main').className='lookup';
 panel.innerHTML=`<div class="card"><small>Onyx testnet</small><h1>Find a vault</h1><p>Use the address that created the vault, even after recovery. Never enter a seed phrase.</p><form novalidate><label for="addr">Creator address</label><input id="addr" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="problem" placeholder="g1…"><div id="problem" role="alert"></div><div class="actions"><button class="primary">Check vault</button><button id="example" type="button">View demo vault</button></div></form><div role="status" id="result" class="note">Read only. <a href="${realm}">Open the realm ↗</a></div><details><summary>How to create a vault</summary><p><a href="#create">Set up a vault</a> with your guardians, then sign on Onyx.</p><a href="${repo}#inspect-the-deployment">Read the call guide ↗</a></details></div>`;
 $('#example').onclick=()=>{$('#addr').value=realm.split('/')[4];$('form').requestSubmit()};$('form').onsubmit=lookup;$('#addr').oninput=()=>{clearError();$('#result').replaceChildren()};return}
 if(!trace)panel.textContent='Loading recovery…';try{trace=trace||await (await fetch('run.json')).json();if(location.hash==='#replay')show()}catch{if(location.hash!=='#replay')return;panel.innerHTML='<p>Could not load the replay. <a href="#replay" onclick="route();return false">Retry</a></p>'}}
async function lookup(e){e.preventDefault();const result=$('#result'),id=$('#addr').value.trim(),form=e.target;clearError();result.replaceChildren();const msg=addressError(id);if(msg)return invalid($('#addr'),msg);result.textContent='Checking Onyx…';form.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{const r=await fetch('/api/vault?id='+encodeURIComponent(id),{signal:AbortSignal.timeout(10000)}),d=await r.json();if(!result.isConnected||$('#addr').value.trim()!==id)return;
 if(d.state==='pending')result.innerHTML='Onyx has the upload. Network approval is pending. <a href="https://github.com/gnolang/gno/issues/6628">Track activation ↗</a>';
 else if(['active','missing'].includes(d.state)){result.replaceChildren();if(d.state==='missing'){result.textContent='No vault found.'}else{
const lines=d.page.replace(/[*#`]/g,'').split('\n').map(l=>l.trim()).filter(Boolean);
for(const line of lines.slice(1)){
 const row=document.createElement('div');row.className='ledger';
 for(const part of line.split(/(g1[a-z0-9]{38})/g)){
  if(!part)continue;
  if(addressError(part)){row.append(part);continue}
  const wrap=document.createElement('div'),code=document.createElement('code'),copy=document.createElement('button');
  wrap.className='publicAddress';code.textContent=part;copy.type='button';copy.textContent='Copy';copy.setAttribute('aria-label','Copy address ending in '+part.slice(-6));
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(part);copy.textContent='Copied'}
   catch{const selection=getSelection();selection.selectAllChildren(code);copy.textContent='Selected'}
   setTimeout(()=>copy.textContent='Copy',1800)
  };
  wrap.append(code,copy);row.append(wrap);
 }
 if(line.startsWith('Balance:'))row.textContent='Balance: '+Number(line.split(' ')[1])/1e6+' GNOT';
 result.append(row)
}
Onyx.controls(result,id,d.page);
}
const a=document.createElement('a');a.href=realm+':'+id;a.textContent=' Open gnoweb ↗';result.append(a)}else throw Error()
 }catch{if(result.isConnected&&$('#addr').value.trim()===id)result.textContent='Onyx did not respond. Try again or open the recovery demo.'}finally{form.querySelectorAll('button').forEach(b=>b.disabled=false)}}
function closeMenu(){$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',String($('#links').classList.toggle('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))closeMenu()});
// Gno addresses use Bech32 with a fixed g prefix and a 20-byte payload.
function addressError(value){
 if(!value)return 'Paste a public Gno address starting with g1.';
 if(!/^g1[023456789acdefghjklmnpqrstuvwxyz]{38}$/.test(value))return 'Use a 40-character Gno address starting with g1. Copy the full address from your wallet.';
 let check=1;
 const generators=[0x3b6a57b2,0x26508e6d,0x1ea119fa,0x3d4233dd,0x2a1462b3];
 for(const v of [3,0,7,...Array.from(value.slice(2),c=>'qpzry9x8gf2tvdw0s3jn54khce6mua7l'.indexOf(c))]){
  const top=check>>>25;check=((check&0x1ffffff)<<5)^v;
  generators.forEach((g,i)=>{if((top>>>i)&1)check^=g});
 }
 return check===1?'':'This address has a typo. Copy it again from the wallet.';
}
function invalid(field,message){field.setAttribute('aria-invalid','true');$('#problem').textContent=message;field.focus()}
function clearError(){panel.querySelectorAll('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));$('#problem').textContent=''}
function setup(){
 $('main').className='lookup';
 panel.innerHTML=`<div class="card setup"><small>Onyx testnet</small><h1>Create a vault</h1><p>Choose 2 to 10 people you trust. Their public addresses will be visible on Onyx. Never enter private keys or seed phrases.</p><form novalidate><div id="people"></div><button type="button" id="add">+ Add guardian</button><label for="threshold">Votes needed to recover</label><select id="threshold"></select><p id="policy"></p><div id="problem" role="alert"></div><button class="primary">Review setup</button><button type="button" id="clearDraft">Clear draft</button></form><div id="review" hidden></div></div>`;
 const people=$('#people'),votes=$('#threshold'),form=$('form');
 function policy(){const n=people.children.length;$('#policy').textContent=`${votes.value} of ${n} guardians can approve a new key. You have 30 blocks to cancel after approval.`}
 function remember(){
  const values=entries().map(v=>addressError(v)?'':v);
  draft={values,k:Number(votes.value)};
  const empty=values.length===2&&!values.some(Boolean);
  saveTab('draft',empty?null:draft);$('#clearDraft').hidden=empty&&!entries().some(Boolean);
 }
 function render(values,k=Math.min(+votes.value||2,values.length)){
  people.innerHTML=values.map((_,i)=>`<label for="g${i}">Guardian ${i+1}</label><div class="field"><input id="g${i}" placeholder="g1…" spellcheck="false" autocomplete="off" autocapitalize="none" aria-describedby="problem">${values.length>2?`<button type="button" aria-label="Remove guardian ${i+1}">×</button>`:''}</div>`).join('');
  values.forEach((v,i)=>$('#g'+i).value=v);
  people.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>render(entries().filter((_,j)=>j!==i)));
  $('#add').hidden=values.length>=10;votes.innerHTML=values.slice(1).map((_,i)=>`<option value="${i+2}">${i+2} of ${values.length}</option>`).join('');votes.value=k;clearError();policy();remember();
 }
 const fields=()=>Array.from(people.querySelectorAll('input')),entries=()=>fields().map(x=>x.value.trim());
 render(draft?.values||['',''],draft?.k||2);$('#clearDraft').onclick=()=>{render(['',''],2);fields()[0].focus()};$('#add').onclick=()=>{render([...entries(),'']);fields().at(-1).focus()};votes.onchange=()=>{policy();remember()};form.oninput=()=>{clearError();remember()};
 form.onsubmit=e=>{
  e.preventDefault();clearError();remember();const list=entries();
  for(const [i,v] of list.entries()){
   const msg=addressError(v)||(list.indexOf(v)!==i?'Each guardian must have a different address.':'');
   if(msg)return invalid(fields()[i],`Guardian ${i+1}: ${msg}`);
  }
  const review=$('#review');form.hidden=true;review.hidden=false;
  // List entries passed the fixed Bech32 alphabet check. Threshold is numeric.
  review.innerHTML=`<h2>${Number(votes.value)} of ${list.length} votes</h2>${list.map((v,i)=>`<div class="ledger">Guardian ${i+1}<code>${v}</code></div>`).join('')}<p>Sign with your own Onyx account, not a guardian address. Only one vault per creator. Check the addresses and network fee before signing. No funds are deposited by this step.</p><div class="actions"><a class="primary" target="_blank" rel="noopener noreferrer" id="sign">Use gnoweb ↗</a><button type="button" id="edit">Edit</button></div><p>In gnoweb, review Create and choose Execute. Use one signing route only. After signing, <a href="#onyx">check your vault</a> using the signing address.</p>`;
  $('#sign').href=realm+'$help&'+new URLSearchParams({func:'Create',guardians:list.join(','),threshold:votes.value})+'#func-Create';
  const walletPanel=document.createElement('div');review.insertBefore(walletPanel,review.querySelector('.actions'));Onyx.review(walletPanel,Onyx.build('Create',[list.join(','),votes.value]));
  $('#edit').onclick=()=>{walletPanel.replaceChildren();review.hidden=true;form.hidden=false;fields()[0].focus()};$('#sign').focus();
 };
}
let landingEvents;
function motion(){
 const controller=landingEvents=new AbortController(),signal=controller.signal;
 const stage=$('.stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0;
 function paint(){frame=0;const offset=Math.min(1,Math.max(0,scrollY/stage.offsetHeight));stage.style.setProperty('--shift',reduced.matches?'0px':`${offset*54}px`);document.querySelector('header').classList.toggle('scrolled',scrollY>45)}
 function refresh(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',refresh,{passive:true,signal});reduced.addEventListener('change',refresh,{signal});paint();
 const observer=new IntersectionObserver(items=>items.forEach(item=>item.target.classList.toggle('seen',item.isIntersecting)),{threshold:.12});
 for(const el of panel.querySelectorAll('.feature,.stage,.features h2'))observer.observe(el);
 const video=$('.film video');let started=false;
 const playback=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)video.pause();
  else if(!reduced.matches&&!started&&video.paused){started=true;video.play().catch(()=>{})}
 },{threshold:.48});playback.observe(video);
 reduced.addEventListener('change',()=>{if(reduced.matches)video.pause()},{signal});
 signal.addEventListener('abort',()=>{playback.disconnect();video.pause();cancelAnimationFrame(frame);observer.disconnect();document.querySelector('header').classList.remove('scrolled')});
}
window.addEventListener('hashchange',route);route();