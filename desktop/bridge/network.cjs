'use strict';
const path=require('node:path');const {spawnSync}=require('node:child_process');
function systemProxy(){
  if(process.platform!=='win32')return '';
  const exe=path.join(process.env.SystemRoot || 'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
  const command="$ErrorActionPreference='Stop'; $taskTarget=[Uri]'https://auth.openai.com'; $taskProxy=[System.Net.WebRequest]::DefaultWebProxy.GetProxy($taskTarget); if($taskProxy.Host -ne $taskTarget.Host){[Console]::Out.Write($taskProxy.AbsoluteUri)}";
  const result=spawnSync(exe,['-NoProfile','-NonInteractive','-WindowStyle','Hidden','-Command',command],{encoding:'utf8',windowsHide:true,timeout:5000});
  const value=result.status===0?result.stdout.trim():'';
  if(!value)return '';
  try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.toString():'';}catch{return '';}
}
function proxyEnvironment(env=process.env,proxy=systemProxy()){
  const result={...env};
  if(proxy && !result.HTTPS_PROXY && !result.https_proxy)result.HTTPS_PROXY=proxy;
  if(proxy && !result.HTTP_PROXY && !result.http_proxy)result.HTTP_PROXY=proxy;
  const exclusions=new Set((result.NO_PROXY || result.no_proxy || '').split(',').map(x=>x.trim()).filter(Boolean));
  exclusions.add('127.0.0.1');exclusions.add('localhost');result.NO_PROXY=[...exclusions].join(',');
  return result;
}
module.exports={systemProxy,proxyEnvironment};
