/* Sesli SMS – konuşarak SMS yaz, normal SMS olarak gönder (KaiOS 2.5). ES5.
   Ses kaydedilir, Google Gemini ile yazıya dökülür, metin düzenlenebilir.
   Gönderim telefonun kendi Mesajlar uygulamasıyla yapılır: normal SMS (fotoğraf, sesli mesaj yok).
   Tuşlar: OK = konuşarak yaz (Kime satırında: rehber), Sol tuş = Menü, Sağ tuş = Gönder,
   Yukarı/Aşağı = Kime satırı ile mesaj arası. */
(function(){
'use strict';
var D=document,LS=window.localStorage;
function $(i){return D.getElementById(i)}
var API=window.SMS_API||'https://generativelanguage.googleapis.com/v1beta/models/';
var MAXREC=60;
var DEF_MODEL='gemini-3.5-flash-lite',BIG='gemini-3.5-flash';
var MODELS=[DEF_MODEL,BIG,'gemini-flash-lite-latest','gemini-flash-latest'];
var SET={key:'',model:DEF_MODEL,sade:0};
try{var s0=JSON.parse(LS.getItem('sms.set')||'{}');for(var k0 in s0)SET[k0]=s0[k0]}catch(e){}
if(MODELS.indexOf(SET.model)<0)SET.model=DEF_MODEL;
function saveSet(){try{LS.setItem('sms.set',JSON.stringify(SET))}catch(e){}}
function lget(k,d){try{var v=LS.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function lset(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}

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



/* ---------- yardımcılar ---------- */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function trim(s){return String(s||'').replace(/^\s+|\s+$/g,'')}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+(s%60<10?'0':'')+s%60}
var tt=null;function toast(t,ms){var e=$('toast');e.textContent=t;e.className='';clearTimeout(tt);tt=setTimeout(function(){e.className='hide'},ms||2500)}

/* ---------- SMS sayacı ---------- */
var GSM='@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';
var GSMX='^{}\\[~]|€';
var SADE={'ğ':'g','Ğ':'G','ş':'s','Ş':'S','ı':'i','İ':'I','ç':'c','â':'a','Â':'A','î':'i','Î':'I','û':'u','Û':'U','’':'\'','‘':'\'','“':'"','”':'"','…':'...','–':'-','—':'-'};
function sadeles(t){return String(t).replace(/[ğĞşŞıİçâÂîÎûÛ’‘“”…–—]/g,function(c){return SADE[c]||c})}
function outText(){var t=trim($('msg').value);return SET.sade?sadeles(t):t}
function smsCount(t){var n=0,uni=false,i,c;
 for(i=0;i<t.length;i++){c=t.charAt(i);if(GSM.indexOf(c)>=0)n++;else if(GSMX.indexOf(c)>=0)n+=2;else{uni=true;break}}
 if(uni){n=t.length;return{n:n,parts:n<=70?1:Math.ceil(n/67),uni:true}}
 return{n:n,parts:n<=160?1:Math.ceil(n/153),uni:false}}
function count(){var t=outText(),c=smsCount(t);
 $('cnt').textContent=t?(c.parts+' SMS · '+c.n+(c.uni?' (Türkçe harf)':'')):'';
 lset('sms.draft',{to:TO,t:$('msg').value})}

/* ---------- alıcı ---------- */
var TO=null; // {n:ad, num:numara}
function drawTo(){$('tov').innerHTML=TO?('<b>'+esc(TO.n||TO.num)+'</b>'+(TO.n?' <small>'+esc(TO.num)+'</small>':'')):'<i>Rehberden seçin</i>'}

/* ---------- ana ekran ---------- */
var scr='home',ovl=null,FOC=1; // FOC 0: Kime, 1: mesaj
function focusHome(){if(scr!=='home'||ovl)return;
 $('to').className='row'+(FOC===0?' sel':'');
 if(FOC===1){try{$('msg').focus()}catch(e){}}else{try{$('msg').blur()}catch(e){}}
 sk()}
function sk(){var l='Menü',c='',r='';
 if(REC){l='';c='Bitir';r='İptal'}
 else if(ovl==='menu'||ovl==='list'){l='';c='Seç';r='Kapat'}
 else if(ovl==='sent'){l='';c='Temizle';r='Koru'}
 else if(scr==='home'){c=BUSY?'':(FOC===0?'Rehber':'Konuş');r='Gönder'}
 else if(scr==='rehber'){l='';c='Seç';r='Geri'}
 else if(scr==='sets'){l='';c=ST.edit?'Kaydet':'Değiştir';r='Geri'}
 else{l='';c='';r='Geri'}
 $('skl').textContent=l;$('skc').textContent=c;$('skr').textContent=r}
function show(id){var a=['home','rehber','sets','help'];for(var i=0;i<a.length;i++)$(a[i]).className='scr'+(a[i]===id?'':' hide');scr=id;
 if(id==='home'){focusHome();count()}sk()}

/* metne ekleme (imleç yerine) */
var LAST=null; // son sesli ekleme {a,b,old}
function insertText(t,remember){var m=$('msg'),v=m.value,a=m.selectionStart,b=m.selectionEnd;
 if(typeof a!=='number'||FOC!==1||D.activeElement!==m){a=b=v.length}
 var pre=v.slice(0,a),post=v.slice(b);
 if(pre&&!/\s$/.test(pre))t=' '+t;
 if(post&&!/^\s/.test(post))t=t+' ';
 if(remember)LAST={old:v,pos:a};
 m.value=pre+t+post;var p=(pre+t).length;try{m.setSelectionRange(p,p)}catch(e){}
 count()}

/* ---------- ses kaydı ---------- */
var REC=null,recT=null,BUSY=false;
function gum(c,ok,no){var md=navigator.mediaDevices;
 if(md&&md.getUserMedia)return md.getUserMedia(c).then(ok,no);
 var g=navigator.mozGetUserMedia||navigator.webkitGetUserMedia;if(g)return g.call(navigator,c,ok,no);no()}
function startRec(){if(REC||BUSY)return;if(!window.MediaRecorder)return toast('Bu telefonda ses kaydı desteklenmiyor',3500);
 if(!SET.key){toast('Önce Menü > Ayarlar\'dan Gemini anahtarını girin',3500);return}
 gum({audio:true},function(s){var ch=[],r;
  try{r=new MediaRecorder(s)}catch(y){stopS(s);return toast('Ses kaydı başlatılamadı')}
  var o={r:r,s:s,t0:Date.now(),ok:false};REC=o;
  r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
  r.onstop=function(){stopS(s);clearInterval(recT);REC=null;$('rec').className='hide';sk();
   if(!o.ok||!ch.length)return focusHome();var ty=String(ch[0].type||r.mimeType||'audio/ogg').split(';')[0]||'audio/ogg';
   var b=new Blob(ch,{type:ty});toB64(b,ty,function(mt,b64){if(!b64){toast('Ses okunamadı');return focusHome()}transcribe(mt,b64)})};
  r.start(1000);$('rec').className='';$('rsec').textContent='0:00';sk();
  recT=setInterval(function(){var t=(Date.now()-o.t0)/1000;$('rsec').textContent=mmss(t);if(t>=MAXREC)stopRec(true)},250)
 },function(){toast('Mikrofon izni verilmedi',3500)})}
function stopS(s){try{s.getTracks().forEach(function(t){t.stop()})}catch(e){}}
function stopRec(ok){var o=REC;if(!o||o.stopping)return;o.stopping=1;o.ok=ok;
 if(ok&&Date.now()-o.t0<800){o.ok=false;toast('Çok kısa. OK\'a basıp konuşun, bitince yine OK')}
 try{o.r.stop()}catch(e){REC=null;$('rec').className='hide';sk()}}
/* Kaydı base64'e çevir; WebM ise Ogg'a dönüştür (Gemini audio/ogg kabul eder) */
function toB64(b,ty,cb){function dataUrl(bl,mt){var g=new FileReader();g.onload=function(){cb(mt,String(g.result).split(',')[1])};g.onerror=function(){cb(mt,null)};g.readAsDataURL(bl)}
 if(ty!=='audio/webm')return dataUrl(b,ty==='video/webm'?'audio/webm':ty);
 var f=new FileReader();f.onload=function(){var o=null;try{o=webm2ogg(new Uint8Array(f.result))}catch(e){o=null}
  if(o)dataUrl(new Blob([o],{type:'audio/ogg'}),'audio/ogg');else dataUrl(b,'audio/webm')};f.readAsArrayBuffer(b)}

/* ---------- Gemini: sesi yazıya dök ---------- */
var SYS='Sen tuşlu telefonda SMS yazdıran bir sesli yazma (dikte) aracısın. Gelen Türkçe sesi dinle ve JSON döndür.\n'+
 '- "kisi": Kişi mesajın kime gideceğini söylediyse (ör. "Ahmet Kaya\'ya ... yaz", "anneme yaz", "Ali\'ye mesaj at") o ismi YALNIZCA yönelme ekini atarak yaz: "Ahmet Kaya\'ya" -> "Ahmet Kaya", "Ali\'ye" -> "Ali", "anneme" -> "Annem", "Mehmet abiye" -> "Mehmet abi". Kimse söylenmediyse boş bırak.\n'+
 '- "mesaj": Gönderilecek mesajın kendisi; söylendiği gibi, birinci ağızdan. "yaz", "gönder", "yolla", "mesaj at", "de ki", "diye" gibi komut sözlerini ve kişi adını mesaja katma. Sayıları rakamla yaz (3000 TL). Noktalama ve büyük harfi doğru koy. "virgül", "nokta", "soru işareti", "yeni satır" denirse işaretini koy.\n'+
 '- "gonder": Kişi "gönder", "yolla" ya da "at" dediyse true, yoksa false.\n'+
 '- "anlasilmadi": Ses boşsa ya da konuşma anlaşılmıyorsa true.\n'+
 'Örnek: "Ahmet Kaya\'ya 3000 TL harcadım yaz gönder" -> {"kisi":"Ahmet Kaya","mesaj":"3000 TL harcadım.","gonder":true,"anlasilmadi":false}. '+
 'Örnek: "akşam geliyorum" -> {"kisi":"","mesaj":"Akşam geliyorum.","gonder":false,"anlasilmadi":false}. Soruları yanıtlama, sadece yazıya dök.';
var SCHEMA={type:'OBJECT',properties:{kisi:{type:'STRING'},mesaj:{type:'STRING'},gonder:{type:'BOOLEAN'},anlasilmadi:{type:'BOOLEAN'}},required:['kisi','mesaj','gonder','anlasilmadi']};
function thinkCfg(m){if(/gemini-(3|flash-latest|flash-lite-latest)/.test(m))return{thinkingLevel:'minimal'};return null}
function xpost(url,body,cb){var x;try{x=new XMLHttpRequest({mozSystem:true})}catch(e){x=new XMLHttpRequest()}
 var done=false;function fin(e,v){if(done)return;done=true;cb(e,v)}
 x.open('POST',url,true);x.setRequestHeader('Content-Type','application/json');x.setRequestHeader('x-goog-api-key',SET.key);x.timeout=60000;
 x.onload=function(){var v=null;try{v=JSON.parse(x.responseText)}catch(e){}if(x.status===200&&v)fin(null,v);else fin({status:x.status,msg:v&&v.error&&v.error.message||'',reason:JSON.stringify(v&&v.error||'')},null)};
 x.onerror=function(){fin({status:0},null)};x.ontimeout=function(){fin({status:-1},null)};
 try{x.send(JSON.stringify(body))}catch(e){fin({status:0},null)}}
function errText(e){if(!e)return'Bilinmeyen hata';
 if(e.status===0)return'İnternete bağlanılamadı.';if(e.status===-1)return'Cevap çok gecikti, tekrar deneyin.';
 if(/API_KEY_INVALID|API key not valid/i.test(e.reason+e.msg)||e.status===401||e.status===403)return'Gemini anahtarı geçersiz. Menü > Ayarlar\'dan kontrol edin.';
 if(e.status===429)return'Ücretsiz kullanım sınırı doldu, biraz sonra tekrar deneyin.';
 return'Sunucu hatası ('+e.status+'). Biraz sonra tekrar deneyin.'}
function gemini(contents,cb){
 function run(m,tried){var gc={maxOutputTokens:800,temperature:0,responseMimeType:'application/json',responseSchema:SCHEMA},tc=thinkCfg(m);if(tc)gc.thinkingConfig=tc;
  var body={systemInstruction:{parts:[{text:SYS}]},contents:contents,generationConfig:gc},url=API+encodeURIComponent(m)+':generateContent';
  xpost(url,body,function(e,v){
   if(e&&e.status===400&&tc&&/thinking/i.test(e.msg)){delete gc.thinkingConfig;return xpost(url,body,after)}
   after(e,v)});
  function after(e,v){if(e&&!tried&&(e.status===500||e.status===503||e.status===404||/high demand|overloaded|no longer available|not found/i.test(e.msg||'')))return run(m===DEF_MODEL?BIG:DEF_MODEL,true);done(e,v)}}
 run(SET.model||DEF_MODEL,false);
 function done(e,v){if(e)return cb(errText(e));var t='';try{var p=v.candidates[0].content.parts;for(var i=0;i<p.length;i++)if(p[i].text&&!p[i].thought)t+=p[i].text}catch(x){}
  cb(null,t)}}
function busy(on){BUSY=on;$('wait').className=on?'':'hide';sk()}
function parseRes(t){var o=null;t=String(t||'');
 try{o=JSON.parse(t)}catch(e){var a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a){try{o=JSON.parse(t.slice(a,b+1))}catch(e2){o=null}}}
 if(!o||typeof o!=='object')o={kisi:'',mesaj:t,gonder:false,anlasilmadi:false};
 o.kisi=trim(o.kisi||'').replace(/['’]\s*$/,'');o.mesaj=trim(String(o.mesaj||'').replace(/^["“]|["”]$/g,''));
 if(/^\[?anlaşılmadı\]?\.?$/i.test(o.mesaj))o.anlasilmadi=true;
 return o}
function transcribe(mt,b64){busy(true);
 gemini([{role:'user',parts:[{inlineData:{mimeType:mt,data:b64}},{text:'Bu sesi yazıya dök.'}]}],function(err,t){busy(false);
  if(err){toast(err,4000);return focusHome()}
  var o=parseRes(t);
  if(o.anlasilmadi||(!o.mesaj&&!o.kisi)){toast('Ses anlaşılmadı, tekrar deneyin',3000);return focusHome()}
  if(o.kisi){LAST={old:$('msg').value};if(o.mesaj){$('msg').value=o.mesaj}FOC=1;count();return findPerson(o.kisi,o.gonder&&!!o.mesaj)}
  FOC=1;focusHome();insertText(o.mesaj,true);
  if(o.gonder&&TO)return send();
  toast('Eklendi. Düzeltmek için yazabilirsiniz.')})}

/* ---------- söylenen ismi rehberde bul ---------- */
function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length,i,j,p=[],c;for(j=0;j<=n;j++)p[j]=j;
 for(i=1;i<=m;i++){c=[i];for(j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));p=c}return p[n]}
function tokOk(q,c){if(c.indexOf(q)===0)return true;if(q.length>=4&&c.length>=3&&q.indexOf(c)===0&&q.length-c.length<=3)return true;
 return q.length>=4&&c.length>=4&&lev(q,c.slice(0,q.length+1))<=1||q.length>=4&&lev(q,c)<=1}
function matchName(spoken){var q=fold(spoken).replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(function(x){return x}),byName={},list=[],exact=[],i,k;
 if(!q.length)return[];
 for(i=0;i<CON.length;i++){var c=CON[i],key=fold(c.n);if(!byName[key]){byName[key]={n:c.n,nums:[]};list.push(byName[key])}byName[key].nums.push(c)}
 var res=[];
 for(i=0;i<list.length;i++){var ct=fold(list[i].n).replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(function(x){return x}),all=true;
  for(k=0;k<q.length;k++){var hit=false;for(var m=0;m<ct.length;m++)if(tokOk(q[k],ct[m])){hit=true;break}if(!hit){all=false;break}}
  if(all){res.push(list[i]);if(ct.join(' ')===q.join(' '))exact.push(list[i])}}
 return exact.length?exact:res}
function choose(c,thenSend){TO={n:c.n,num:c.num};drawTo();FOC=1;focusHome();count();
 if(thenSend)return send();
 toast((c.n||c.num)+' seçildi'+(trim($('msg').value)?'. Göndermek için Sağ tuş':'. Mesajı söyleyin'),3000)}
function findPerson(name,thenSend){loadContacts(function(){var r=matchName(name),i,j,it=[];
 if(!r.length){openRehber(thenSend,name,'“'+name+'” rehberde bulunamadı. Listeden seçin ya da numara yazın.');return}
 for(i=0;i<r.length;i++)for(j=0;j<r[i].nums.length;j++)(function(c){it.push([c.n,function(){choose(c,thenSend)},c.num+(c.ty?' · '+c.ty:'')])})(r[i].nums[j]);
 if(it.length===1)return choose(r[0].nums[0],thenSend);
 focusHome();openMenu(r.length>1?'Hangi '+name+'? ('+r.length+' kişi)':r[0].n+': hangi numara?',it)})}

/* ---------- pano (uygulama içi kopyala / yapıştır) ---------- */
function copyText(t){lset('sms.pano',t);
 try{var x=D.createElement('textarea');x.value=t;D.body.appendChild(x);x.select();D.execCommand('copy');D.body.removeChild(x)}catch(e){}
 toast('Kopyalandı ('+t.length+' harf)')}
function pasteText(){var t=lget('sms.pano','');if(!t)return toast('Pano boş');FOC=1;focusHome();insertText(t,false);toast('Yapıştırıldı')}

/* ---------- gönder ---------- */
var SENT=null;
function send(){var body=outText();
 if(!body)return toast('Önce mesajı yazın ya da OK ile söyleyin');
 if(!TO||!TO.num){toast('Kime gideceğini seçin');return openRehber(true)}
 var h=lget('sms.gid',[]);h.unshift({n:TO.n||'',num:TO.num,t:body,d:Date.now()});lset('sms.gid',h.slice(0,30));
 var r=lget('sms.son',[]),i;for(i=r.length-1;i>=0;i--)if(r[i].num===TO.num)r.splice(i,1);r.unshift({n:TO.n||'',num:TO.num});lset('sms.son',r.slice(0,8));
 SENT={at:Date.now()};
 try{var a=new window.MozActivity({name:'new',data:{type:'websms/sms',number:TO.num,body:body}});
  a.onerror=function(){if(a.error&&a.error.name!=='ActivityCanceled')toast('Mesajlar açılamadı')}}
 catch(e){try{location.href='sms:'+encodeURIComponent(TO.num)+'?body='+encodeURIComponent(body)}catch(e2){toast('Mesajlar açılamadı');SENT=null}}}
function askSent(){if(!SENT||scr!=='home')return;SENT=null;ovl='sent';$('sent').className='';sk()}
function closeSent(clear){ovl=null;$('sent').className='hide';if(clear){$('msg').value='';LAST=null;TO=null;drawTo();FOC=0}focusHome();count()}
D.addEventListener('visibilitychange',function(){if(!D.hidden&&SENT&&Date.now()-SENT.at>800)setTimeout(askSent,300)});

/* ---------- rehber ---------- */
var CON=null,RH={sel:0,items:[],thenSend:false};
function loadContacts(cb){if(CON)return cb();var mc=navigator.mozContacts;CON=[];
 if(!mc||!mc.getAll)return cb();
 var c;try{c=mc.getAll({sortBy:'givenName',sortOrder:'ascending'})}catch(e){return cb()}
 c.onsuccess=function(){var x=c.result;if(!x)return cb();
  var n=(x.name&&x.name[0])||trim(((x.givenName&&x.givenName[0])||'')+' '+((x.familyName&&x.familyName[0])||''))||'';
  var tel=x.tel||[];for(var i=0;i<tel.length;i++)if(tel[i]&&tel[i].value)CON.push({n:n||tel[i].value,num:tel[i].value,ty:(tel[i].type&&tel[i].type[0])||''});
  try{c.continue()}catch(e){cb()}};
 c.onerror=function(){toast('Rehbere erişilemedi');cb()}}
function fold(s){return String(s).toLowerCase().replace(/\u0307/g,'').replace(/ı/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c')}
function openRehber(thenSend,q,note){RH.thenSend=!!thenSend;show('rehber');$('rq').value=q||'';RH.sel=0;$('rnote').textContent=note||'';$('rnote').className=note?'':'hide';$('rlist').innerHTML='<div class="it">Rehber yükleniyor…</div>';
 loadContacts(function(){drawRehber();try{$('rq').focus()}catch(e){}})}
function drawRehber(){var q=trim($('rq').value),f=fold(q),dig=q.replace(/[^0-9+]/g,''),it=[],i,son=lget('sms.son',[]);
 if(dig.length>=3&&/^[0-9+\s()-]+$/.test(q))it.push({n:'',num:dig,lab:'Numara: '+dig});
 if(!q)for(i=0;i<son.length;i++)it.push({n:son[i].n,num:son[i].num,lab:(son[i].n||son[i].num),sm:son[i].n?son[i].num:'',son:1});
 for(i=0;i<CON.length&&it.length<200;i++){var c=CON[i];if(!q||fold(c.n).indexOf(f)>=0||(dig&&c.num.replace(/[^0-9+]/g,'').indexOf(dig)>=0))it.push({n:c.n,num:c.num,lab:c.n,sm:c.num})}
 RH.items=it;if(RH.sel>it.length)RH.sel=0;var h='';
 if(!it.length)h='<div class="hint">'+(CON.length?'Bulunamadı.':'Rehber boş ya da erişilemedi.')+' Numarayı yukarı yazabilirsiniz.</div>';
 for(i=0;i<it.length;i++){if(it[i].son&&(i===0||!it[i-1].son))h+='<div class="sec">Son kişiler</div>';
  if(!it[i].son&&i>0&&it[i-1].son)h+='<div class="sec">Rehber</div>';
  h+='<div class="it'+(i+1===RH.sel?' sel':'')+'" id="ri'+i+'">'+esc(it[i].lab)+(it[i].sm?'<small>'+esc(it[i].sm)+'</small>':'')+'</div>'}
 $('rlist').innerHTML=h;$('rq').className=RH.sel===0?'sel':'';
 var e=$('ri'+(RH.sel-1));if(e)scrollInto(e,$('rehber'))}
function scrollInto(e,box){var t=e.offsetTop,b=t+e.offsetHeight;if(t<box.scrollTop+30)box.scrollTop=Math.max(0,t-30);else if(b>box.scrollTop+box.clientHeight)box.scrollTop=b-box.clientHeight}
function pick(i){var x=RH.items[i];if(!x)return;TO={n:x.n,num:x.num};drawTo();FOC=1;show('home');count();if(RH.thenSend){RH.thenSend=false;send()}}
function rehberKey(k,e){var n=RH.items.length;
 if(k==='ArrowDown'){e.preventDefault();if(n){RH.sel=RH.sel>=n?0:RH.sel+1;if(RH.sel===0)$('rehber').scrollTop=0;else{try{$('rq').blur()}catch(x){}}drawRehber();if(RH.sel===0){try{$('rq').focus()}catch(x){}}}return}
 if(k==='ArrowUp'){e.preventDefault();if(n){RH.sel=RH.sel<=0?n:RH.sel-1;drawRehber();if(RH.sel===0){$('rehber').scrollTop=0;try{$('rq').focus()}catch(x){}}else{try{$('rq').blur()}catch(x){}}}return}
 if(k==='Enter'){e.preventDefault();pick(RH.sel===0?0:RH.sel-1);return}
 if(k==='SoftRight'){e.preventDefault();show('home');return}
 if(k==='Backspace'){if(RH.sel===0&&$('rq').value)return;e.preventDefault();show('home')}}

/* ---------- menü ve listeler ---------- */
var M={items:[],sel:0,title:''};
function openMenu(title,items){M.title=title;M.items=items;M.sel=0;ovl='menu';drawMenu();$('menu').className='';try{$('msg').blur()}catch(e){}sk()}
function drawMenu(){var h='<div class="mh">'+esc(M.title)+'</div>';for(var i=0;i<M.items.length;i++)h+='<div class="it'+(i===M.sel?' sel':'')+'" id="mi'+i+'">'+esc(M.items[i][0])+(M.items[i][2]?'<small>'+esc(M.items[i][2])+'</small>':'')+'</div>';
 $('mlist').innerHTML=h;var e=$('mi'+M.sel);if(e)scrollInto(e,$('menu'))}
function closeMenu(){ovl=null;$('menu').className='hide';focusHome()}
function menuKey(k,e){var n=M.items.length;e.preventDefault();
 if(k==='ArrowDown'){M.sel=(M.sel+1)%n;drawMenu()}else if(k==='ArrowUp'){M.sel=(M.sel+n-1)%n;drawMenu()}
 else if(k==='Enter'){var f=M.items[M.sel][1];closeMenu();f()}
 else if(k==='SoftRight'||k==='Backspace'||k==='SoftLeft')closeMenu()}
function mainMenu(){var t=trim($('msg').value);
 openMenu('Menü',[
  ['Kopyala (tüm mesaj)',function(){if(!t)return toast('Mesaj boş');copyText(t)}],
  ['Yapıştır',pasteText,lget('sms.pano','')?'':'pano boş'],
  ['Son söyleneni geri al',function(){if(!LAST)return toast('Geri alınacak bir şey yok');$('msg').value=LAST.old;LAST=null;FOC=1;focusHome();count();toast('Geri alındı')}],
  ['Mesajı temizle',function(){LAST={old:$('msg').value};$('msg').value='';FOC=1;focusHome();count()}],
  ['Kime: rehberden seç',function(){openRehber(false)}],
  ['Kayıtlı metinler',hazir],
  ['Gönderilenler',gidenler],
  ['Türkçe harfler: '+(SET.sade?'sadeleştir':'koru'),function(){SET.sade=SET.sade?0:1;saveSet();count();toast(SET.sade?'ğ ş ı ç → g s i c (daha çok harf sığar)':'Türkçe harfler korunuyor')},SET.sade?'1 SMS = 160 harf':'1 SMS = 70 harf'],
  ['Ayarlar (Gemini anahtarı)',openSets],
  ['Yardım',openHelp]])}
function hazir(){var h=lget('sms.hazir',[]),t=trim($('msg').value),it=[];
 if(t)it.push(['+ Bu mesajı kaydet',function(){h.unshift(t);lset('sms.hazir',h.slice(0,20));toast('Kaydedildi')}]);
 for(var i=0;i<h.length;i++)(function(x,j){it.push([x.length>40?x.slice(0,40)+'…':x,function(){openMenu(x.length>30?x.slice(0,30)+'…':x,[
   ['Mesaja ekle',function(){FOC=1;focusHome();insertText(x,false)}],
   ['Sil',function(){h.splice(j,1);lset('sms.hazir',h);toast('Silindi')}]])}])})(h[i],i);
 if(!it.length)return toast('Kayıtlı metin yok. Bir mesaj yazıp buradan kaydedin.',3500);
 openMenu('Kayıtlı metinler',it)}
function gidenler(){var h=lget('sms.gid',[]),it=[];
 for(var i=0;i<h.length;i++)(function(x){it.push([(x.n||x.num)+': '+(x.t.length>30?x.t.slice(0,30)+'…':x.t),function(){openMenu(x.n||x.num,[
   ['Metni tekrar kullan',function(){$('msg').value=x.t;FOC=1;focusHome();count()}],
   ['Aynı kişiye yaz',function(){TO={n:x.n,num:x.num};drawTo();FOC=1;focusHome();count()}],
   ['Metni kopyala',function(){copyText(x.t)}]])}])})(h[i]);
 if(!it.length)return toast('Henüz gönderilen yok');openMenu('Gönderilenler',it)}

/* ---------- ayarlar ---------- */
var ST={sel:0,rows:[],edit:null};
function openSets(){show('sets');ST.sel=0;ST.edit=null;drawSets()}
function mask(k){return k?k.slice(0,4)+'…'+k.slice(-4):'girilmedi'}
function drawSets(){ST.rows=[['key','Gemini anahtarı',mask(SET.key)],['model','Model',SET.model]];
 var h='';for(var i=0;i<ST.rows.length;i++)h+='<div class="it'+(i===ST.sel&&!ST.edit?' sel':'')+'">'+esc(ST.rows[i][1])+'<small>'+esc(ST.rows[i][2])+'</small></div>';
 $('slist').innerHTML=h;$('kin').className=ST.edit?'':'hide';
 $('shelp').innerHTML='Sesi yazıya dökmek için ücretsiz Google Gemini anahtarı gerekir: aistudio.google.com/apikey adresinden alın.<br><br>Ses internetle Google\'a gider; mesaj ise telefonunuzdan normal SMS olarak gider.';sk()}
function setsKey(k,e){if(ST.edit){if(k==='Enter'){e.preventDefault();saveKey()}else if(k==='SoftRight'){e.preventDefault();ST.edit=null;drawSets()}return}
 if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();ST.sel=(ST.sel+1)%ST.rows.length;drawSets()}
 else if(k==='Enter'){e.preventDefault();var key=ST.rows[ST.sel][0];
  if(key==='key'){ST.edit='key';$('kin').value=SET.key;drawSets();setTimeout(function(){try{$('kin').focus()}catch(x){}},50)}
  else{var i=MODELS.indexOf(SET.model);SET.model=MODELS[(i+1)%MODELS.length];saveSet();drawSets()}}
 else if(k==='SoftRight'||k==='Backspace'){e.preventDefault();show('home')}}
function saveKey(){SET.key=$('kin').value.replace(/\s+/g,'');saveSet();ST.edit=null;try{$('kin').blur()}catch(e){}drawSets();toast(SET.key?'Anahtar kaydedildi':'Anahtar silindi')}

/* ---------- yardım ---------- */
function openHelp(){$('htext').innerHTML='<p><b>Sesli SMS</b> 1.1 – konuşarak SMS yazın.</p>'+
 '<p><b>OK:</b> konuşmaya başla. Bitince yine <b>OK</b>. Söyledikleriniz yazıya dönüşüp mesaja eklenir. Sonra tuşlarla düzeltebilirsiniz.</p>'+
 '<p>"virgül", "nokta", "soru işareti", "yeni satır" diyerek işaret koyabilirsiniz.</p>'+
 '<p><b>Sağ tuş (Gönder):</b> telefonun Mesajlar uygulaması mesajla birlikte açılır, orada Gönder\'e basın. Mesaj normal SMS olarak gider, SMS paketinizden düşer. Fotoğraf ya da sesli mesaj gönderilmez.</p>'+
 '<p><b>Kime:</b> yukarı ok ile Kime satırına çıkıp OK\'a basın; rehberden seçin ya da numara yazın.</p>'+
 '<p><b>Sesle kişi seçme:</b> "Ahmet Kaya\'ya 3000 TL harcadım yaz gönder" deyin: Ahmet Kaya rehberden bulunur, mesaj "3000 TL harcadım." olur ve Mesajlar açılır. Aynı isimde birden çok kişi varsa liste çıkar, siz seçersiniz. "gönder" demezseniz sadece hazırlanır.</p>'+
 '<p><b>Kopyala/Yapıştır:</b> Menü\'den. Pano bu uygulamanın içindedir.</p>'+
 '<p><b>SMS sayısı:</b> ğ, ş, ı, ç gibi harfler varsa 1 SMS 70 harftir. Menü > Türkçe harfler: sadeleştir seçilirse 160 harf sığar.</p>';
 show('help');$('help').scrollTop=0}

/* ---------- tuşlar ---------- */
var KA={F1:'SoftLeft',F2:'SoftRight',Escape:'SoftLeft'};
D.addEventListener('keydown',function(e){var k=KA[e.key]||e.key;
 if(REC){if(k==='Enter'){e.preventDefault();stopRec(true)}else if(k==='SoftRight'||k==='Backspace'){e.preventDefault();stopRec(false)}else e.preventDefault();return}
 if(BUSY){if(k!=='EndCall')e.preventDefault();return}
 if(ovl==='menu')return menuKey(k,e);
 if(ovl==='sent'){e.preventDefault();if(k==='Enter')closeSent(true);else if(k==='SoftRight'||k==='Backspace')closeSent(false);return}
 if(scr==='rehber')return rehberKey(k,e);
 if(scr==='sets')return setsKey(k,e);
 if(scr==='help'){if(k==='SoftRight'||k==='Backspace'){e.preventDefault();show('home')}else if(k==='ArrowDown'){$('help').scrollTop+=60}else if(k==='ArrowUp'){$('help').scrollTop-=60}return}
 // ana ekran
 if(k==='SoftLeft'){e.preventDefault();mainMenu();return}
 if(k==='SoftRight'){e.preventDefault();send();return}
 if(FOC===0){
  if(k==='Enter'){e.preventDefault();openRehber(false)}
  else if(k==='ArrowDown'){e.preventDefault();FOC=1;focusHome()}
  else if(k==='Backspace'&&TO){e.preventDefault();TO=null;drawTo();count()}
  else if(/^[0-9]$/.test(k)){e.preventDefault();openRehber(false);$('rq').value=k;drawRehber()}
  return}
 var m=$('msg');
 if(k==='Enter'){e.preventDefault();startRec();return}
 if(k==='ArrowUp'&&(m.selectionStart===0||!m.value)){e.preventDefault();FOC=0;focusHome();return}
});
$('msg').addEventListener('input',function(){LAST=null;count()});
$('msg').addEventListener('focus',function(){if(scr==='home'&&!ovl&&FOC!==1){FOC=1;$('to').className='row';sk()}});
$('rq').addEventListener('input',function(){RH.sel=0;$('rnote').className='hide';drawRehber()});

/* ---------- başlat ---------- */
var dr=lget('sms.draft',null);if(dr){TO=dr.to||null;$('msg').value=dr.t||''}
drawTo();FOC=TO?1:0;if(!TO&&!$('msg').value)FOC=0;
show('home');
if(!SET.key)setTimeout(function(){toast('Önce Menü > Ayarlar\'dan Gemini anahtarını girin',4000)},600);
window.SMSAPP={smsCount:smsCount,sadeles:sadeles,insertText:insertText,state:function(){return{scr:scr,ovl:ovl,FOC:FOC,TO:TO,REC:!!REC,BUSY:BUSY}}};
})();
