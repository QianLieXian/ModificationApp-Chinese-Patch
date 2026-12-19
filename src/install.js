'use strict'
const fs=require('fs'),path=require('path'),z=require('zlib'),crypto=require('crypto')
const game=path.resolve(process.argv[2]||'.'),exe="ModificationApp.exe",source=path.join(game,"ModificationApp.pck")
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
if(!fs.existsSync(source)||!fs.existsSync(path.join(game,exe)))throw Error('请把补丁放在原版 '+exe+' 旁运行。')
const d=fs.readFileSync(source)
if(hash(d)!=='bea81b05c8f8ba92c096f77368239e2afdf1a7bb7d4d82be3ff3c5796ddceed8')throw Error('原版文件与适配版本不一致，已停止。')
const out=path.join(game,'CN-Patch')
if(fs.existsSync(out))throw Error('CN-Patch 已存在。请先备份并移走旧目录。')
const temp=fs.mkdtempSync(path.join(game,'CN-build-'))
console.log('原版校验通过，正在生成中文副本……')
const base=0,u=i=>d.readUInt32LE(i),q=i=>Number(d.readBigUInt64LE(i))
let pos=base+q(base+32),n=u(pos),files={};pos+=4
for(let i=0;i<n;i++){let l=u(pos),name=d.toString('utf8',pos+4,pos+4+l).replace(/\0/g,'');pos+=4+l;let off=base+112+q(pos),size=q(pos+8);files[name]=d.subarray(off,off+size);pos+=36}
const {pack,int,pad}=require('./write'),{dialogue,ui}=require('./zh-CN.json')
const lookup=(table,s)=>table[hash(s)]
let count=0,extra=0
for(let [k,v] of Object.entries(files)){
 if(k.includes('.dialogue-')&&k.endsWith('.tres')){
  files[k]=Buffer.from(v.toString().replaceAll("DropdownInput=He/Him;She/Her;They/Them","DropdownInput=他;她;TA（中性）").replace(/(&?"text": )"((?:[^"\\]|\\.)*)"/g,(m,p,s)=>{
   let t=lookup(dialogue,s);if(!t)return m
   count++;return p+JSON.stringify(t)
  }))
 }else if(k.endsWith('.tscn')&&!k.startsWith('addons/')){
  files[k]=Buffer.from(v.toString().replace(/^((?:text|placeholder_text|tooltip_text|title|button_text|[^\n]*\/text) = )"((?:[^"\\]|\\.)*)"/gm,(m,p,s)=>{
   let t=lookup(ui,s);if(!t)return m
   extra++;return p+JSON.stringify(t)
  }))
 }else if(k.endsWith('.gdc')&&!k.includes('addons/')){
  let {b,cs}=require('./script')(v),arr=[],pos=0
  for(let {a,t,val,end} of cs)if(t===4){
   if(['DEFAULT','SFX','Settings','Fullscreen','MIA','CLOSE','GIFT','Save Manager','ERROR','OUIJA','RESET','GAME OVER','NO PATH','MINIGAME TELEPORT'].includes(val))continue
   let x=lookup(ui,val)
   if(k.endsWith('VisualController.gdc'))x=({Morning:'早晨',Afternoon:'下午',Evening:'傍晚',Night:'夜晚'})[val]||x
   if(k.endsWith('GameData.gdc')&&['roomate','roomie'].includes(val))x='室友'
   if(!x||typeof x!=='string')continue
   let s=Buffer.from(x);arr.push(b.subarray(pos,a),int(4),int(s.length),s,pad(s.length));pos=end;extra++
  }
  if(pos)files[k]=Buffer.concat([v.subarray(0,8),int(0),...arr,b.subarray(pos)])
 }else if(['Features/Console/MiaBackseating.json','Features/Items/Items.json','Story/StoryFlow.json'].includes(k)){
  let obj=JSON.parse(v)
  for(let item of Object.values(obj))for(let key of ['Name','Description','Text','TEXT'])if(typeof item[key]==='string'&&lookup(ui,item[key])){item[key]=lookup(ui,item[key]);extra++}
  files[k]=Buffer.from(JSON.stringify(obj))
 }
}
console.log('Chinese dialogue:',count,'UI:',extra)
let fonts=Object.keys(files).filter(k=>k.startsWith('Features/Fonts/')&&k.endsWith('.ttf.import')&&!k.includes('Emoji')).map(k=>'res://'+k.slice(0,-7))
fonts.push('res://Features/Fonts/DefaultFont.tres')
files['cn.gd']=Buffer.from('extends Node\nvar keep = []\nfunc _enter_tree():\n\tvar cn = SystemFont.new()\n\tcn.font_names = PackedStringArray(["Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","SimSun","Droid Sans Fallback","sans-serif"])\n\tkeep.append(cn)\n\tif OS.get_name() == "Android":\n\t\tvar local = FontFile.new()\n\t\tif local.load_dynamic_font("/system/fonts/NotoSansCJK-Regular.ttc") == OK:\n\t\t\tcn.fallbacks = [local]\n\t\t\tkeep.append(local)\n\tfor path in '+JSON.stringify(fonts)+':\n\t\tvar face = load(path)\n\t\tif face is FontFile:\n\t\t\tface.fallbacks = [cn] + face.fallbacks\n\t\t\tkeep.append(face)\n')
let pr=files['project.binary'],key=Buffer.from('autoload/ChineseSupport'),s=Buffer.from('*res://cn.gd'),value=Buffer.concat([int(4),int(s.length),s,pad(s.length)])
files['project.binary']=Buffer.concat([pr.subarray(0,4),int(pr.readUInt32LE(4)+1),pr.subarray(8),int(key.length),key,int(value.length),value])
if(process.argv[3]==='android'){require('./android')(files,game,temp);return}
fs.copyFileSync(path.join(game,exe),path.join(temp,exe))
pack(files,d,path.join(temp,'ModificationApp.pck'))
fs.writeFileSync(path.join(temp,'Play-CN.bat'),'@echo off\r\ncd /d "%~dp0" || exit /b 1\r\nstart "" "ModificationApp.exe"\r\n')
fs.renameSync(temp,out)
console.log('OK',out)

