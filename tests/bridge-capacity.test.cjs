'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createBridge}=require('../desktop/bridge/server.cjs');
const {digest}=require('../desktop/bridge/core.cjs');
const net=require('node:net');
const os='chrome-extension://'+'a'.repeat(32),fake='2'.repeat(64);
const state={hostId:'test',profiles:[],clients:[digest(os+'\n'+fake)]};
test('completed jobs do not exhaust the 100 pending slots or break repolls',async()=>{
const s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));
const port=s.address().port;await new Promise(r=>s.close(r));
const b=await createBridge({port,vault:{load:async()=>state,save:async()=>{}},fetchImpl:async()=>{throw Error('No external service used')}});
let n=0;
try{
b.client.infer=async()=>{n++;return 'example'};
async function call(action,body={}){const resp=await fetch('http://127.0.0.1:'+port+'/rpc',{method:'POST',headers:{Origin:os,'Content-Type':'application/json','X-Chaoxing-Client':fake},body:JSON.stringify({action,...body})}); return {status:resp.status,...await resp.json()}}

let last;
for(let i=1;i<=205;i++){
  last=await call('solveStart',{accountId:'fixture'});
  assert.ok(last.jobId);
  const poll=await call('solvePoll',{jobId:last.jobId});
  assert.equal(poll.state,'done');
}
assert.equal(n,205);
assert.equal((await call('solvePoll',{jobId:last.jobId})).text,'example');
b.client.infer=()=>new Promise(()=>{});
const tasks=[];
for(let i=0;i<100;i++) {
  const job=await call('solveStart',{accountId:'fixture'});
  assert.ok(job.jobId);
  tasks.push(job.jobId);
}
assert.equal((await call('solveStart',{accountId:'fixture'})).status,429);
assert.equal((await call('solveCancel',{jobId:tasks[0]})).state,'cancelled');
assert.ok((await call('solveStart',{accountId:'fixture'})).jobId);
}finally{await b.close()}
});
