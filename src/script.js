const fs=require('fs')
function parse(k){
const b=k.readUInt32LE(8)?require("zlib").zstdDecompressSync(k.subarray(12)):k.subarray(12),u=i=>b.readUInt32LE(i);let p=16,ids=[],cs=[]
for(let i=0;i<u(0);i++){let l=u(p);p+=4;let s='';while(l--){s+=String.fromCodePoint((u(p)^0xb6b6b6b6)>>>0);p+=4}ids.push(s)}
for(let i=0;i<u(4);i++){let a=p,t=u(p);p+=4;let val
if([4,21].includes(t)){let l=u(p);p+=4;val=b.toString('utf8',p,p+l);p+=(l+3)&~3}
else if([1,2,3,65538,65539].includes(t)){val=(t&255)==3?(t>65535?b.readDoubleLE(p):b.readFloatLE(p)):(t>65535?Number(b.readBigInt64LE(p)):b.readInt32LE(p));p+=t>65535?8:4}
else if(t)throw Error(k+' '+t)
cs.push({a,t,val,end:p})}
return {ids,cs,b,p}}
module.exports=parse
