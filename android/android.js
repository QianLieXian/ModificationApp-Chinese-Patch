const fs=require('fs'),z=require('zlib'),crypto=require('crypto'),path=require('path')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
module.exports=(files,game,temp)=>{
const output=path.join(__dirname,"raw.apk"),d=fs.readFileSync(process.argv[4])
if(hash(d)!=="375b713772348a51fd1549f15398c64ea5d5e2210e5a438f42af82ce93037172")throw Error("Wrong original Android APK")
let end=d.lastIndexOf(Buffer.from('504b0506','hex')),n=d.readUInt16LE(end+10),p=d.readUInt32LE(end+16)
const list=new Map(),original={}
for(let j=0;j<n;j++){
 if(d.readUInt32LE(p)!==0x02014b50)throw Error('ZIP directory')
 let l=d.readUInt16LE(p+28),next=p+46+l+d.readUInt16LE(p+30)+d.readUInt16LE(p+32)
 let name=d.toString('utf8',p+46,p+46+l),off=d.readUInt32LE(p+42),len=d.readUInt32LE(p+20),method=d.readUInt16LE(p+10)
 let b=off+30+d.readUInt16LE(off+26)+d.readUInt16LE(off+28)
 if(!/^META-INF\/(?:MANIFEST\.MF|[^/]+\.(SF|RSA|DSA|EC))$/i.test(name)){
 if(!name.startsWith("assets/")||name.startsWith("assets/dexopt/"))list.set(name,{c:Buffer.from(d.subarray(p,next)),raw:d.subarray(b,b+len)})
}
p=next
}
const {int,pad}=require('./write')
function putFile(name,v){
 let c=Buffer.alloc(46+Buffer.byteLength(name))
 c.writeUInt32LE(0x02014b50);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt16LE(33,14)
 c.writeUInt32LE(z.crc32(v),16);c.writeUInt32LE(v.length,20);c.writeUInt32LE(v.length,24)
 c.writeUInt16LE(c.length-46,28);c.write(name,46);list.set(name,{c,raw:v})
}
const header=Buffer.alloc(104);header.write('GDPC');header.writeUInt32LE(4,4);header.writeUInt32LE(4,8);header.writeUInt32LE(7,12);header.writeUInt32LE(1,16);header.writeUInt32LE(6,20);header.writeUInt32LE(104,32)
let table=[header,int(Object.keys(files).length)]
for(let [k,v] of Object.entries(files)){
 const name=Buffer.from(k),fill=pad(name.length)
 table.push(int(name.length+fill.length),name,fill,Buffer.alloc(8),int(v.length),int(0),crypto.createHash('md5').update(v).digest(),int(0))
 putFile('assets/'+k,v)
}
putFile('assets/assets.sparsepck',Buffer.concat(table))
const args=['--xr_mode_regular','--xr-mode','off','--fullscreen','--background_color','#000000','--rendering-method','gl_compatibility','--rendering-driver','opengl3']
putFile('assets/_cl_',Buffer.concat([int(args.length),...args.flatMap(a=>[int(a.length),Buffer.from(a)])]))
let fd=fs.openSync(output,'wx'),pos=0
function put(b){for(let j=0;j<b.length;){let m=fs.writeSync(fd,b,j,b.length-j);j+=m;pos+=m}}
for(let {c,raw} of list.values()){
 c.writeUInt32LE(pos,42);c.writeUInt16LE(c.readUInt16LE(8)&~8,8)
 let h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50);c.copy(h,4,6,30)
 put(h);put(c.subarray(46,46+c.readUInt16LE(28)));put(raw)
}
let start=pos
for(let {c} of list.values())put(c)
let e=Buffer.alloc(22);e.writeUInt32LE(0x06054b50);e.writeUInt16LE(list.size,8);e.writeUInt16LE(list.size,10);e.writeUInt32LE(pos-start,12);e.writeUInt32LE(start,16);put(e);fs.closeSync(fd)


}