'use strict';
const path=require('node:path');const {spawn}=require('node:child_process');
const {proxyEnvironment}=require('./network.cjs');
async function ready(){try{const r=await fetch('http://127.0.0.1:17361/health',{signal:AbortSignal.timeout(1000)});return (await r.json()).name==='chaoxing-chatgpt-bridge';}catch{return false;}}
(async()=>{
  if(!await ready()){
    const child=spawn(process.execPath,['--use-env-proxy',path.join(__dirname,'server.cjs')],{cwd:path.dirname(__dirname),env:proxyEnvironment(),windowsHide:true,detached:true,stdio:'ignore'});child.unref();
    for(let i=0;i<75;i++){if(await ready())break;await new Promise(resolve=>setTimeout(resolve,400));}
    if(!await ready())throw new Error('ChatGPT local bridge could not start. Please check port 17361.');
  }
  if(!process.argv.includes('--no-open')){const browser=spawn('explorer.exe',['http://127.0.0.1:17361/'],{windowsHide:true,detached:true,stdio:'ignore'});browser.unref();}
  console.log('ChatGPT local bridge is ready at http://127.0.0.1:17361/');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
