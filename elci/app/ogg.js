/* WebM/Opus -> Ogg/Opus dönüştürücü (yeniden kodlama yok, sadece paket kabını değiştirir). ES5.
   Android (Chrome) sesi WebM kaydeder; KaiOS (Gecko 48) Ogg/Opus'u sorunsuz çalar. */
function webm2ogg(src){
 var d=src instanceof Uint8Array?src:new Uint8Array(src),p=0,n=d.length,head=null,ch=1,pk=[],track=0;
 function vint(keep){if(p>=n)return -1;var b=d[p],l=1,m=0x80;while(l<=8&&!(b&m)){m>>=1;l++}if(l>8)return -1;
  var v=keep?b:(b&(m-1)),allOnes=(b&(m-1))==m-1;for(var i=1;i<l;i++){v=v*256+d[p+i];if(d[p+i]!=255)allOnes=false}p+=l;return(!keep&&allOnes)?-2:v}
 var MASTER={0x18538067:1,0x1654AE6B:1,0xAE:1,0x1F43B675:1,0xA0:1,0xE1:1};
 while(p<n){var id=vint(true),sz=vint(false);if(id<0||sz==-1)break;
  if(MASTER[id])continue; // içine gir (boyutu bilinmese de)
  if(sz==-2)break;var s=p,e=p+sz;if(e>n)e=n;
  if(id==0x63A2)head=d.subarray(s,e);
  else if(id==0x9F){ch=d[s]||1}
  else if(id==0x86){var cid='';for(var i=s;i<e;i++)cid+=String.fromCharCode(d[i]);if(cid!='A_OPUS')return null}
  else if(id==0xA3||id==0xA1){p=s;var tn=vint(false);p+=3;var fl=d[p-1];if(!track)track=tn;
   if(tn==track){if(fl&0x06)return null;pk.push(d.subarray(p,e))}}
  p=e}
 if(!pk.length)return null;
 if(!head||head.length<19||String.fromCharCode(head[0],head[1],head[2],head[3])!='Opus'){
  head=new Uint8Array(19);var hs='OpusHead';for(i=0;i<8;i++)head[i]=hs.charCodeAt(i);head[8]=1;head[9]=ch;head[10]=0x38;head[11]=0x01;
  head[12]=0x80;head[13]=0xBB;head[14]=0;head[15]=0}
 var tags=new Uint8Array(8+4+4+4),ts='OpusTags';for(i=0;i<8;i++)tags[i]=ts.charCodeAt(i);tags[8]=4;tags.set([101,108,99,105],12);
 var crcT=webm2ogg.T;if(!crcT){crcT=webm2ogg.T=[];for(i=0;i<256;i++){var r=i<<24;for(var j=0;j<8;j++)r=r&0x80000000?(r<<1)^0x04C11DB7:r<<1;crcT[i]=r>>>0}}
 var out=[],seq=0,serial=(Math.random()*0xffffffff)>>>0,total=0;
 function samples(x){if(!x.length)return 0;var t=x[0],c=t>>3,fs,cnt;
  fs=c<12?[480,960,1920,2880][c&3]:c<16?[480,960][c&1]:[120,240,480,960][c&3];
  cnt=(t&3)==0?1:(t&3)==3?(x.length>1?x[1]&0x3F:1):2;return fs*cnt}
 function page(list,gran,type){var segs=[],len=0,k,q;
  for(k=0;k<list.length;k++){var L=list[k].length;while(L>=255){segs.push(255);L-=255}segs.push(L);len+=list[k].length}
  var b=new Uint8Array(27+segs.length+len),o=27+segs.length;
  b.set([79,103,103,83,0,type],0);
  var lo=gran%4294967296,hi=Math.floor(gran/4294967296);
  for(k=0;k<4;k++){b[6+k]=(lo>>>(8*k))&255;b[10+k]=(hi>>>(8*k))&255;b[14+k]=(serial>>>(8*k))&255;b[18+k]=(seq>>>(8*k))&255}
  b[26]=segs.length;for(k=0;k<segs.length;k++)b[27+k]=segs[k];
  for(k=0;k<list.length;k++){b.set(list[k],o);o+=list[k].length}
  var crc=0;for(q=0;q<b.length;q++)crc=((crc<<8)^crcT[((crc>>>24)^b[q])&255])>>>0;
  for(k=0;k<4;k++)b[22+k]=(crc>>>(8*k))&255;seq++;out.push(b)}
 page([head],0,2);page([tags],0,0);
 var cur=[],nseg=0;
 for(i=0;i<pk.length;i++){var sg=Math.floor(pk[i].length/255)+1;
  if(cur.length&&(nseg+sg>255||cur.length>=50)){page(cur,total,0);cur=[];nseg=0}
  cur.push(pk[i]);nseg+=sg;total+=samples(pk[i])}
 page(cur,total,4);
 var size=0;for(i=0;i<out.length;i++)size+=out[i].length;var res=new Uint8Array(size),off=0;
 for(i=0;i<out.length;i++){res.set(out[i],off);off+=out[i].length}
 return res}
