'use strict';
const Onyx=(()=>{
 const pkg='gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault';
 const networkInfo={chainId:'onyx-1',rpcUrl:'https://rpc.onyx.testnets.gno.land'};
 const keys={Create:['guardians','threshold'],Configure:['id','guardians','threshold'],Approve:['id','nominee','round'],Deposit:['id'],Withdraw:['id','amount'],Cancel:['id','round'],Finalize:['id','round'],Expire:['id','round']};
 function parse(page){
  const text=page.replace(/[*#`]/g,'');
  const owner=text.match(/Owner: (g1\w{38})/)?.[1],round=text.match(/Recovery round (\d+)/)?.[1],height=Number(text.match(/Block (\d+)/)?.[1]);
  const guardians=[...text.matchAll(/^\s*(g1\w{38})(?: voted for (g1\w{38}))?$/gm)].map(m=>[m[1],m[2]||'']);
  const target=text.match(/Proposed owner: (g1\w{38})/)?.[1]||'';
  const balance=text.match(/Balance: (\d+) ugnot/)?.[1];
  const status=text.includes('Expired.')?'expired':text.includes('can finalize')?'ready':target?'quorum':text.includes('Waiting for approvals')?'voting':text.includes('No recovery pending')?'idle':'';
  if(!owner||!round||!height||guardians.length<2||!balance||!status)throw Error('Unrecognized vault. Refresh before signing.');
  return {owner,round,height,guardians,target,balance,status};
 }
 const fingerprint=s=>JSON.stringify([s.owner,s.round,s.guardians,s.target,s.status,s.balance]);
 function amount(s){if(!/^[1-9]\d{0,18}$/.test(s)||BigInt(s)>9223372036854775807n)throw Error('Enter a positive whole number of ugnot.');return s}
 function build(func,args,send=''){
  if(!Object.hasOwn(keys,func)||args.length!==keys[func].length||args.some(a=>typeof a!=='string'||!a))throw Error('Incomplete action.');
  if(func==='Deposit')send=amount(send)+'ugnot';else if(send)throw Error('Only deposits accept funds.');
  if(func==='Withdraw')amount(args[1]);
  const query=new URLSearchParams({func});keys[func].forEach((key,i)=>query.set(key,args[i]));
  return {func,args,send,link:'https://onyx.testnets.'+pkg+'$help&'+query+'#func-'+func};
 }
 async function read(id){const response=await fetch('/api/vault?id='+encodeURIComponent(id),{cache:'no-store',signal:AbortSignal.timeout(10000)});const d=await response.json();if(d.state==='missing')return null;if(!response.ok||d.state!=='active')throw Error('Onyx is unavailable. Check again before signing.');return parse(d.page)}
 async function account(wallet){const a=await wallet.GetAccount();if(a.status!=='success'||a.data?.chainId!==networkInfo.chainId||addressError(a.data.address))throw Error('Select your Onyx account (onyx-1) in Adena.');return a.data.address}
 function review(node,call,original){
  node.replaceChildren();const info=document.createElement('p'),sign=document.createElement('button'),feedback=document.createElement('p');
  info.className='callInfo';info.textContent=['Onyx testnet · '+call.func,...keys[call.func].map((k,i)=>k+': '+call.args[i]),'Attached: '+(call.send||'0 ugnot')+' plus network fees.'].join('\n');
  sign.type='button';sign.className='primary';sign.textContent='Review in Adena';feedback.role='status';node.append(info,sign,feedback);
  if(call.func!=='Create'){
   const link=document.createElement('a');link.textContent=call.send?'Use gnoweb (set Send manually) ↗':'Open in gnoweb ↗';link.href=call.link;link.target='_blank';link.rel='noopener noreferrer';node.append(link);
  }
  sign.onclick=async()=>{
   const wallet=window.adena;if(!wallet){feedback.textContent='Adena is not connected in this browser. Use gnoweb or open this site in an Adena-enabled browser.';return}
   sign.disabled=true;let submitted=false;
   try{
    const connection=await wallet.AddEstablish('Guardian Vault',['onyx-1']);if(connection.status!=='success'&&connection.type!=='ALREADY_CONNECTED')throw Error('Adena did not connect. Check wallet permissions.');
    const caller=await account(wallet),{func,args,send}=call,id=func==='Create'?caller:args[0],fresh=await read(id);
    if(func==='Create'){if(fresh)throw Error('This address already has a vault.');if(args[0].split(',').includes(caller))throw Error('The creator cannot be a guardian.')}
    else{
     if(!fresh||fingerprint(fresh)!==fingerprint(original))throw Error('Vault changed. Check the vault again.');
     if(['Cancel','Withdraw','Configure','Deposit'].includes(func)&&caller!==fresh.owner)throw Error('Select the current owner account.');
     if(func==='Approve'&&!fresh.guardians.some(([g])=>g===caller))throw Error('Select a guardian account.');
     if(func==='Finalize'&&fresh.target!==caller)throw Error('Select the replacement key.');
    }
    if(!node.isConnected||!node.contains(sign)||await account(wallet)!==caller)throw Error('Review the account and try again.');
    if(!sign.isConnected)return;
    submitted=true;feedback.textContent='Check the network, arguments and fees in Adena.';
    const result=await wallet.DoContract({networkInfo,messages:[{type:'/vm.m_call',value:{caller,send,pkg_path:pkg,func,args}}]});
    if(result.status!=='success'||!result.data?.hash)throw Error();
    feedback.textContent='Wallet returned '+result.data.hash+'. Check the vault before taking another action. Creator: '+id;
   }catch(e){feedback.textContent=submitted?'No confirmed result. Check Onyx and wallet history before trying again.':e.message||'Unable to connect to Adena.';if(!submitted)sign.disabled=false}
  };
 }
 function controls(parent,id,page){
  const s=parse(page),box=document.createElement('section');box.className='manage';parent.append(box);
  box.innerHTML=`<h2>Manage vault</h2><label>Onyx action<select></select></label><div class="params"></div><button type="button" class="primary prepare">Review action</button><div class="review"></div><hr><button type="button" class="watch">Watch for changes</button><small>Checks every 15 seconds while this page stays open. Background tabs can pause. Not a guaranteed alert.</small><p role="status" class="notice"></p>`;
  const pick=x=>box.querySelector(x),select=pick('select'),params=pick('.params'),output=pick('.review');
  const available=['Deposit','Withdraw','Configure'];if(['idle','voting'].includes(s.status))available.unshift('Approve');if(s.status!=='idle')available.unshift('Cancel');if(s.status==='ready')available.unshift('Finalize');if(s.status==='expired')available.unshift('Expire');
  for(const name of available)select.add(new Option(({Approve:'Vote for a new owner',Cancel:'Cancel recovery',Configure:'Change guardians',Finalize:'Claim with new key',Expire:'Clear expired votes'})[name]||name,name));
  const update=()=>{output.replaceChildren();params.replaceChildren();const f=select.value;
   const labels=f==='Configure'?['Guardian addresses, separated by commas','Votes required']:f==='Approve'?['Replacement address']:['Deposit','Withdraw'].includes(f)?['Amount in ugnot (1 GNOT = 1,000,000 ugnot)']:[];
   for(const text of labels){const label=document.createElement('label'),input=document.createElement('input');label.textContent=text;input.autocomplete='off';input.spellcheck=false;input.autocapitalize='none';label.append(input);params.append(label)}
  };select.onchange=update;params.oninput=()=>output.replaceChildren();update();
  pick('.prepare').onclick=()=>{
   const f=select.value,[v,k]=Array.from(params.querySelectorAll('input'),e=>e.value.trim());let args=[id,s.round],send='';
   try{
    if(f==='Approve'){if(addressError(v)||v===s.owner||s.guardians.some(([g])=>g===v))throw Error('Enter a valid replacement address outside the current owner and guardians.');args=[id,v,s.round]}
    if(f==='Configure'){const list=v.split(',').map(g=>g.trim());if(list.length>10||list.some(g=>addressError(g)||g===s.owner)||new Set(list).size!==list.length||!/^([2-9]|10)$/.test(k)||Number(k)>list.length)throw Error('Use 2 to 10 different guardian addresses, not the owner, and a valid vote count.');args=[id,list.join(','),k]}
    if(f==='Deposit'){args=[id];send=amount(v)}
    if(f==='Withdraw'){if(BigInt(amount(v))>BigInt(s.balance))throw Error('Amount exceeds the vault balance.');args=[id,v]}
    review(output,build(f,args,send),s);
   }catch(e){output.textContent=e.message}
  };
  const watch=pick('.watch'),notice=pick('.notice');let timer,prior=s,watching=false;
  function stop(){watching=false;clearTimeout(timer);watch.textContent='Watch for changes'}
  async function poll(){if(!box.isConnected||!watching)return stop();
   try{const current=await read(id);if(!watching||!box.isConnected)return;if(!current||current.height<prior.height)throw Error();
    if(fingerprint(current)!==fingerprint(prior)){
     notice.textContent=`Vault changed: round ${current.round}, ${current.status}. Check the vault again before acting.`;
     prior=current;output.replaceChildren();pick('.prepare').disabled=true;
     if(window.Notification?.permission==='granted')try{new Notification('Guardian Vault',{body:notice.textContent,tag:id})}catch{}
    }else if(!pick('.prepare').disabled)notice.textContent=`Watching block ${current.height}: ${current.status}.`;
   }catch{notice.textContent='Onyx check failed. Retrying in 15 seconds.'}
   if(watching&&box.isConnected)timer=setTimeout(poll,15000);
  }
  watch.onclick=()=>{if(watching){stop();notice.textContent='Watching stopped.';return}watching=true;watch.textContent='Stop watching';if(window.Notification?.permission==='default')Notification.requestPermission().catch(()=>{});poll()};
 }
 return {parse,build,review,controls,fingerprint};
})();
if(typeof module!=='undefined')module.exports=Onyx;
