const pkg='gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault';
async function read(path,data){
 const q=new URLSearchParams({path:JSON.stringify('vm/'+path),data:'0x'+Buffer.from(data).toString('hex')});
 return Promise.any(['onyx','latest'].map(async name=>{
 const base='https://rpc.'+name+'.testnets.gno.land/';
 const signal=AbortSignal.timeout(4400);
 if(name==='latest'){await new Promise(resolve=>setTimeout(resolve,750));if((await (await fetch(base+'status',{signal})).json()).result.node_info.network!=='onyx-1')throw Error('wrong chain')}
 const r=await fetch(base+'abci_query?'+q,{signal});
 const b=(await r.json()).result.response.ResponseBase;
 if(b.Error)throw Error('query failed');return Buffer.from(b.Data||'','base64').toString().trim();
 }));
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');const id=req.query.id;
 if(!/^g1[023456789acdefghjklmnpqrstuvwxyz]{38}$/.test(id))return res.status(400).json({state:'invalid'});
 try{
 if((await read('qinertpaths',pkg.slice(0,pkg.lastIndexOf('/')))).split('\n').includes(pkg))return res.json({state:'pending'});
 const page=await read('qrender',pkg+':'+id);
 if(!page.startsWith('# Guardian Vault'))throw Error();
 res.json({state:page.includes('Owner:')?'active':'missing',page});
 }catch{res.status(503).json({state:'unavailable'})}
};