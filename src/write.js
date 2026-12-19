const fs=require('fs'),int=n=>{let b=Buffer.alloc(4);b.writeUInt32LE(n);return b},long=n=>Buffer.concat([int(n),int(0)]),pad=(n,m=4)=>Buffer.alloc((m-n%m)%m)
function pack(files,d,out){let head=Buffer.from(d.subarray(0,112)),parts=[head],dir=[int(Object.keys(files).length)],offset=0
let pos=d.readUInt32LE(32),n=d.readUInt32LE(pos),opaque={};pos+=4
for(let i=0;i<n;i++){let l=d.readUInt32LE(pos),k=d.toString('utf8',pos+4,pos+4+l).replaceAll('\0','');pos+=4+l;if(d.readUInt32LE(pos+32))opaque[k]={meta:d.subarray(pos+8,pos+36),start:d.readUInt32LE(pos)+112};pos+=36}
for(let [k,v] of Object.entries(files)){if(opaque[k]){let {meta,start}=opaque[k],name=Buffer.from(k),np=pad(name.length),len=Math.ceil(v.length/16)*16+48;parts.push(d.subarray(start,start+len));dir.push(int(name.length+np.length),name,np,long(offset),meta);offset+=len;continue}let name=Buffer.from(k),np=pad(name.length),vp=pad(v.length,16);parts.push(v,vp);dir.push(int(name.length+np.length),name,np,long(offset),long(v.length),require('crypto').createHash('md5').update(v).digest(),int(0));offset+=v.length+vp.length}
head.writeUInt32LE(offset+112,32);fs.writeFileSync(out,Buffer.concat([...parts,...dir]))}
module.exports={int,pack,pad}
