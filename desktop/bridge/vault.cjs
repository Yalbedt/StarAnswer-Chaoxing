'use strict';
const fs=require('node:fs/promises');const path=require('node:path');const {spawn}=require('node:child_process');
function protect(value, mode) {
  return new Promise((resolve,reject)=>{
    const exe=path.join(__dirname,'protect-helper.exe');
    const proc=spawn(exe,[mode],{windowsHide:true,stdio:['pipe','pipe','pipe']});
    let output='';proc.stdout.setEncoding('utf8');proc.stdout.on('data',s=>output+=s);proc.stderr.resume();
    const timer=setTimeout(()=>{proc.kill();reject(new Error('Windows 凭证保护超时。'));},20000);
    proc.on('error',()=>{clearTimeout(timer);reject(new Error('无法启动 Windows 凭证保护。'));});
    proc.on('close',code=>{clearTimeout(timer);if(code===0)resolve(output.trim());else reject(new Error('Windows 凭证保护失败；不会将登录凭证明文保存。'));});
    proc.stdin.on('error',()=>{});proc.stdin.end(value);
  });
}
class WindowsVault {
  constructor(directory){this.directory=directory;this.file=path.join(directory,'credentials.dpapi');}
  async load(){try{const bytes=await fs.readFile(this.file,'utf8');const plain=await protect(bytes,'Unprotect');return JSON.parse(Buffer.from(plain,'base64').toString('utf8'));}catch(error){if(error.code==='ENOENT')return null;throw error;}}
  async save(data){await fs.mkdir(this.directory,{recursive:true});const encrypted=await protect(Buffer.from(JSON.stringify(data),'utf8').toString('base64'),'Protect');const temp=this.file+'.tmp';await fs.writeFile(temp,encrypted,{mode:0o600});await fs.rename(temp,this.file);}
}
module.exports={WindowsVault,protect};
