/* Sesli Asistan – Google Gemini ile sesli ve yazılı soru-cevap (KaiOS 2.5 + Cloud Phone). ES5.
   Ses: MediaRecorder ile kaydedilir. KaiOS Ogg/Opus kaydeder; Cloud Phone (Chromium) WebM/Opus
   kaydeder, webm2ogg ile yeniden kodlamadan Ogg/Opus'a çevrilir. Gemini'ye audio/ogg gönderilir.
   Tuşlar: OK = konuş (yazı varsa gönder), Sol tuş = Menü, Sağ tuş = geri / kaydı iptal,
   Sol/Sağ ok = mikrofon düğmesi ile yazı kutusu arası, Yukarı/Aşağı = sohbeti kaydır. */
(function(){
'use strict';
var D=document,LS=window.localStorage;
function $(i){return D.getElementById(i)}
var KAI=/KAIOS/i.test(navigator.userAgent)||!!navigator.mozApps&&!!navigator.mozSetMessageHandler;
var API=window.ASISTAN_API||'https://generativelanguage.googleapis.com/v1beta/models/';
var MAXREC=60,CTX=12;
var IC={mic:'<svg width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z"/></svg>',
 send:'<svg width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>'};

/* ---------- ayarlar ve sohbet ---------- */
var DEF_MODEL='gemini-3.5-flash-lite',BIG='gemini-3.5-flash';
var MODELS=[DEF_MODEL,BIG,'gemini-flash-latest','gemini-flash-lite-latest','gemini-pro-latest'];
var SET={key:'',model:DEF_MODEL,kisa:1};
try{var s0=JSON.parse(LS.getItem('as.set')||'{}');for(var k0 in s0)SET[k0]=s0[k0]}catch(e){}
function saveSet(){LS.setItem('as.set',JSON.stringify(SET))}
/* eski/kapanan model kayıtlıysa yeni varsayılana geç */
if(MODELS.indexOf(SET.model)<0||SET.model==='gemini-flash-latest'){SET.model=DEF_MODEL;saveSet()}
/* anahtar adresle gelebilir: .../asistan/#k=ANAHTAR -> cihaza kaydedilir, adres temizlenir */
try{var hm=/[#&]k=([A-Za-z0-9._\-]+)/.exec(location.hash||'');if(hm){SET.key=decodeURIComponent(hm[1]);saveSet();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}}catch(e){}
var MSG=[];try{MSG=JSON.parse(LS.getItem('as.chat')||'[]')}catch(e){MSG=[]}
function saveChat(){var a=MSG.filter(function(m){return m.r!=='t'}).slice(-40);try{LS.setItem('as.chat',JSON.stringify(a))}catch(e){}}
var busy=null; // bekleyen istek {id}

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


/* ---------- sohbet ekranı ---------- */
var scr='home',ovl=null,BAR=-1; // -1 mikrofon/gönder düğmesi, -2 yazı kutusu
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function clean(t){return String(t||'').replace(/\r/g,'').replace(/^#{1,6}\s*/gm,'').replace(/\*\*(.+?)\*\*/g,'$1').replace(/__(.+?)__/g,'$1').replace(/^\s*[\*•]\s+/gm,'- ').replace(/`{1,3}/g,'').replace(/\n{3,}/g,'\n\n').replace(/^\s+|\s+$/g,'')}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+(s%60<10?'0':'')+s%60}
function draw(stay){var c=$('chat'),h='',at=c.scrollTop,bottom=c.scrollHeight-c.clientHeight-at<30;
 if(!MSG.length)h='<div class="hello">Merhaba! Sorunu <b>OK</b> tuşuna basıp sesli sorabilir ya da yazabilirsin.'+(SET.key?'':'<br><br><b>Önce Sol tuş &gt; Ayarlar\'dan Gemini API anahtarını gir.</b>')+'</div>';
 for(var i=0;i<MSG.length;i++){var m=MSG[i],cls=m.r==='u'?'u':m.r==='e'?'e':m.r==='t'?'t':'a';
  var tx=m.r==='t'?'Düşünüyor<span class="dots"><span>.</span><span>.</span><span>.</span></span>':esc(m.t||'');
  if(m.r==='u'&&m.v)tx=(m.t?esc(m.t):'Sesli soru')+'<small>Sesli · '+mmss(m.v)+'</small>';
  h+='<div class="m '+cls+'">'+tx+'</div>'}
 c.innerHTML=h;if(stay&&!bottom)c.scrollTop=at;else c.scrollTop=c.scrollHeight;bar()}
function bar(){var t=$('txt').value.replace(/^\s+|\s+$/g,'');$('btn').innerHTML=t?IC.send:IC.mic;
 $('btn').className='b'+(BAR===-1?' sel':'');$('txt').className=BAR===-2?'sel':'';
 if(BAR===-2&&KAI)try{$('txt').focus()}catch(e){}
 if(BAR===-1)try{$('txt').blur()}catch(e){}
 $('hst').textContent=busy?'cevap bekleniyor…':'';sk()}
function sk(){var l='Menü',c='',r=KAI?'':'Çıkış';
 if(ovl==='menu'){l='';c='SEÇ';r='Kapat'}
 else if(REC){l='';c='GÖNDER';r='İptal'}
 else if(scr==='home'){var t=$('txt').value.replace(/\s/g,'');c=BAR===-2&&!KAI?'YAZ':t?'GÖNDER':'KONUŞ'}
 else if(scr==='sets'){l='';c=ST.edit?'KAYDET':'SEÇ';r='Geri'}
 else{l='';r='Geri'}
 $('skl').textContent=l;$('skc').textContent=c;$('skr').textContent=r}
var tt=null;function toast(t,ms){var e=$('toast');e.textContent=t;e.className='';clearTimeout(tt);tt=setTimeout(function(){e.className='hide'},ms||2500)}
function show(id){var a=['home','sets','help'];for(var i=0;i<a.length;i++)$(a[i]).className='scr'+(a[i]===id?'':' hide');scr=id;if(id==='home')draw();sk()}

/* ---------- ses kaydı ---------- */
var REC=null,recT=null;
function gum(c,ok,no){var md=navigator.mediaDevices;
 if(md&&md.getUserMedia)return md.getUserMedia(c).then(ok,no);
 var g=navigator.mozGetUserMedia||navigator.webkitGetUserMedia;if(g)return g.call(navigator,c,ok,no);no()}
function startRec(){if(REC)return;if(!window.MediaRecorder)return toast('Bu telefonda ses kaydı desteklenmiyor',3500);
 if(!SET.key){toast('Önce Ayarlar\'dan API anahtarını gir',3500);return}
 gum({audio:true},function(s){var ch=[],r;
  try{r=new MediaRecorder(s,KAI?undefined:{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:24000})}catch(x){try{r=new MediaRecorder(s)}catch(y){stopS(s);return toast('Ses kaydı başlatılamadı')}}
  var o={r:r,s:s,t0:Date.now(),ok:false};REC=o;
  r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
  r.onstop=function(){stopS(s);clearInterval(recT);REC=null;$('rec').className='hide';sk();sync();
   if(!o.ok||!ch.length)return;var ty=String(ch[0].type||r.mimeType||'audio/ogg').split(';')[0]||'audio/ogg';
   var b=new Blob(ch,{type:ty});toB64(b,ty,function(mt,b64){if(!b64)return toast('Ses okunamadı');askVoice(mt,b64,o.dur)})};
  r.start(1000);$('rec').className='';$('rsec').textContent='0:00';sk();sync();
  recT=setInterval(function(){var t=(Date.now()-o.t0)/1000;$('rsec').textContent=mmss(t);if(t>=MAXREC)stopRec(true)},250)
 },function(){toast('Mikrofon izni verilmedi',3500)})}
function stopS(s){try{s.getTracks().forEach(function(t){t.stop()})}catch(e){}}
function stopRec(ok){var o=REC;if(!o||o.stopping)return;o.stopping=1;o.ok=ok;o.dur=Math.round((Date.now()-o.t0)/1000);
 if(ok&&Date.now()-o.t0<800){o.ok=false;toast('Çok kısa, OK\'a basıp konuşun')}
 try{o.r.stop()}catch(e){REC=null;$('rec').className='hide'}}
/* Kaydı base64'e çevir; WebM ise Ogg'a dönüştür (Gemini audio/ogg kabul eder) */
function toB64(b,ty,cb){function dataUrl(bl,mt){var g=new FileReader();g.onload=function(){cb(mt,String(g.result).split(',')[1])};g.onerror=function(){cb(mt,null)};g.readAsDataURL(bl)}
 if(ty!=='audio/webm')return dataUrl(b,ty==='video/webm'?'audio/webm':ty);
 var f=new FileReader();f.onload=function(){var o=null;try{o=webm2ogg(new Uint8Array(f.result))}catch(e){o=null}
  if(o)dataUrl(new Blob([o],{type:'audio/ogg'}),'audio/ogg');else dataUrl(b,'audio/webm')};f.readAsArrayBuffer(b)}

/* ---------- Gemini ---------- */
function sysPrompt(){return 'Sen tuşlu telefonda çalışan, Türkçe konuşan yardımcı bir asistansın. Cevaplarını küçük ekranda okunacak düz metin olarak yaz; markdown, tablo ve kod bloğu kullanma, gerekirse "-" ile basit madde yaz. '+
 (SET.kisa?'Kısa ve öz cevap ver: en fazla 4-5 cümle. ':'')+
 'Kullanıcı sesli soru gönderirse cevabının İLK satırına "Soru: " yazıp söylediğini aynen yazıya dök; cevabı ikinci satırdan başlat. Ses anlaşılmıyorsa bunu kısaca söyle.'}
function hist(){var c=[],a=MSG.filter(function(m){return(m.r==='u'||m.r==='a')&&m.t}).slice(-CTX);
 for(var i=0;i<a.length;i++){var role=a[i].r==='u'?'user':'model';
  if(c.length&&c[c.length-1].role===role)c[c.length-1].parts[0].text+='\n'+a[i].t;else c.push({role:role,parts:[{text:a[i].t}]})}
 while(c.length&&c[0].role!=='user')c.shift();return c}
function thinkCfg(m){if(/gemini-(3|flash-latest|flash-lite-latest)/.test(m))return{thinkingLevel:'minimal'};if(/2\.5-flash/.test(m))return{thinkingBudget:0};return null}
function xpost(url,body,cb){var x;try{x=new XMLHttpRequest({mozSystem:true})}catch(e){x=new XMLHttpRequest()}
 var done=false;function fin(e,v){if(done)return;done=true;cb(e,v)}
 x.open('POST',url,true);x.setRequestHeader('Content-Type','application/json');x.setRequestHeader('x-goog-api-key',SET.key);x.timeout=90000;
 x.onload=function(){var v=null;try{v=JSON.parse(x.responseText)}catch(e){}if(x.status===200&&v)fin(null,v);else fin({status:x.status,msg:v&&v.error&&v.error.message||'',reason:JSON.stringify(v&&v.error||'')},null)};
 x.onerror=function(){fin({status:0},null)};x.ontimeout=function(){fin({status:-1},null)};
 try{x.send(JSON.stringify(body))}catch(e){fin({status:0},null)}}
function errText(e){if(!e)return'Bilinmeyen hata';
 if(e.status===0)return'İnternete bağlanılamadı.';if(e.status===-1)return'Cevap çok gecikti, tekrar dene.';
 if(/API_KEY_INVALID|API key not valid/i.test(e.reason+e.msg)||e.status===401||e.status===403)return'API anahtarı geçersiz. Sol tuş > Ayarlar\'dan kontrol et.';
 if(e.status===429)return'Ücretsiz kullanım sınırı doldu, biraz sonra tekrar dene.';
 if(e.status===404)return'Model bulunamadı. Ayarlar\'dan modeli değiştir.';
 if(e.status===400)return'İstek kabul edilmedi: '+(e.msg||'').slice(0,160);
 return'Sunucu hatası ('+e.status+'). Biraz sonra tekrar dene.'}
function gemini(contents,cb){
 /* model yoğunsa/kapandıysa bir kez diğer modelle tekrar dene */
 function run(m,tried){var gc={maxOutputTokens:SET.kisa?600:2048},tc=thinkCfg(m);if(tc)gc.thinkingConfig=tc;
  var body={systemInstruction:{parts:[{text:sysPrompt()}]},contents:contents,generationConfig:gc},url=API+encodeURIComponent(m)+':generateContent';
  xpost(url,body,function(e,v){
   if(e&&e.status===400&&tc&&/thinking/i.test(e.msg)){delete gc.thinkingConfig;return xpost(url,body,after)}
   after(e,v)});
  function after(e,v){if(e&&!tried&&(e.status===500||e.status===503||e.status===404||/high demand|overloaded|no longer available|not found/i.test(e.msg||'')))return run(m===DEF_MODEL?BIG:DEF_MODEL,true);done(e,v)}}
 run(SET.model||DEF_MODEL,false);
 function done(e,v){if(e)return cb(errText(e));var t='';try{var p=v.candidates[0].content.parts;for(var i=0;i<p.length;i++)if(p[i].text&&!p[i].thought)t+=p[i].text}catch(x){}
  if(!t){var fr=v&&v.candidates&&v.candidates[0]&&v.candidates[0].finishReason;return cb(fr==='SAFETY'?'Bu soruya cevap verilemedi.':'Boş cevap geldi, tekrar dene.')}
  cb(null,t)}}
function ask(contents,um){if(busy)return toast('Önceki cevap bekleniyor');var id=Date.now();busy={id:id};
 MSG.push({r:'t'});draw();
 gemini(contents,function(err,t){if(!busy||busy.id!==id)return;busy=null;MSG=MSG.filter(function(m){return m.r!=='t'});
  if(err){MSG.push({r:'e',t:err})}
  else{t=clean(t);if(um&&um.v){var mm=/^\s*Soru\s*:\s*(.+)\n+([\s\S]*)$/i.exec(t);if(mm){um.t=mm[1].replace(/^["“]|["”]$/g,'');t=clean(mm[2])||'…'}}
   MSG.push({r:'a',t:t});notify(t)}
  saveChat();if(scr==='home')draw(true);else bar()})}
function askText(q){if(!SET.key)return toast('Önce Ayarlar\'dan API anahtarını gir',3500);if(busy)return toast('Önceki cevap bekleniyor');
 var c=hist();MSG.push({r:'u',t:q});saveChat();c.push({role:'user',parts:[{text:q}]});ask(c,null)}
function askVoice(mt,b64,dur){if(busy)return toast('Önceki cevap bekleniyor');var c=hist(),um={r:'u',t:'',v:Math.max(1,dur)};MSG.push(um);saveChat();
 c.push({role:'user',parts:[{inlineData:{mimeType:mt,data:b64}},{text:'(Sesli soru)'}]});ask(c,um)}
function notify(t){if(!D.hidden)return;try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}
 try{var n=new Notification('Sesli Asistan cevap verdi',{body:t.slice(0,120),icon:KAI?'/icons/56.png':'icons/112.png',tag:'cevap'});n.onclick=function(){try{window.focus();n.close()}catch(e){}}}catch(e){}}
if(window.Notification&&Notification.permission==='default'&&!KAI)try{Notification.requestPermission()}catch(e){}

/* ---------- menü ---------- */
var M={items:[],sel:0};
function openMenu(){M.items=[['new','Yeni sohbet'],['kisa','Kısa cevap: '+(SET.kisa?'Açık':'Kapalı')],['sets','Ayarlar (API anahtarı)'],['help','Yardım']];
 if(KAI&&MSG.length)M.items.splice(1,0,['sms','Son cevabı SMS ile gönder']);
 M.sel=0;ovl='menu';drawMenu();$('menu').className='';sk()}
function drawMenu(){var h='';for(var i=0;i<M.items.length;i++)h+='<div class="it'+(i===M.sel?' sel':'')+'">'+M.items[i][1]+'</div>';$('mlist').innerHTML=h}
function closeMenu(){ovl=null;$('menu').className='hide';sk()}
function menuKey(k){var n=M.items.length;if(k==='ArrowDown'){M.sel=(M.sel+1)%n;drawMenu()}else if(k==='ArrowUp'){M.sel=(M.sel+n-1)%n;drawMenu()}
 else if(k==='Enter'){var a=M.items[M.sel][0];closeMenu();act(a)}else if(k==='LSK')closeMenu()}
function act(a){if(a==='new'){MSG=[];busy=null;saveChat();draw();toast('Yeni sohbet')}
 else if(a==='kisa'){SET.kisa=SET.kisa?0:1;saveSet();toast('Kısa cevap '+(SET.kisa?'açık':'kapalı'))}
 else if(a==='sets')openSets();
 else if(a==='help')openHelp();
 else if(a==='sms'){var l=null;for(var i=MSG.length-1;i>=0;i--)if(MSG[i].r==='a'){l=MSG[i].t;break}
  if(!l)return toast('Henüz cevap yok');try{new window.MozActivity({name:'new',data:{type:'websms/sms',number:'',body:l.slice(0,600)}})}catch(e){toast('SMS açılamadı')}}}

/* ---------- ayarlar ---------- */
var ST={sel:0,rows:[],edit:null};
function openSets(){show('sets');ST.sel=0;ST.edit=null;drawSets()}
function mask(k){return k?k.slice(0,4)+'…'+k.slice(-4):'girilmedi'}
function drawSets(){ST.rows=[['key','API anahtarı',mask(SET.key)],['model','Model',SET.model],['kisa','Kısa cevap',SET.kisa?'Açık':'Kapalı']];
 var h='';for(var i=0;i<ST.rows.length;i++)h+='<div class="it'+(i===ST.sel&&!ST.edit?' sel':'')+'">'+ST.rows[i][1]+' <small>'+esc(ST.rows[i][2])+'</small></div>';$('slist').innerHTML=h;
 $('kin').className=ST.edit?'':'hide';
 $('shelp').innerHTML=ST.edit?'Anahtarı yazın, sonra '+(KAI?'OK':'onaylayın')+'. Silmek için boş bırakın.':'Ücretsiz Gemini API anahtarı: bilgisayardan <b>aistudio.google.com</b> &gt; Get API key. Anahtar yalnızca bu telefonda saklanır.';sk()}
function setsKey(k,e){if(ST.edit){if(k==='Enter'){e.preventDefault();saveKey()}return}
 var n=ST.rows.length;if(k==='ArrowDown'){ST.sel=(ST.sel+1)%n;drawSets();e.preventDefault()}else if(k==='ArrowUp'){ST.sel=(ST.sel+n-1)%n;drawSets();e.preventDefault()}
 else if(k==='Enter'){e.preventDefault();var key=ST.rows[ST.sel][0];
  if(key==='key'){ST.edit='key';$('kin').value=SET.key;drawSets();setTimeout(function(){try{$('kin').focus()}catch(x){}},50)}
  else if(key==='model'){var i=MODELS.indexOf(SET.model);SET.model=MODELS[(i+1)%MODELS.length];saveSet();drawSets()}
  else if(key==='kisa'){SET.kisa=SET.kisa?0:1;saveSet();drawSets()}}}
function saveKey(){SET.key=$('kin').value.replace(/\s+/g,'');saveSet();ST.edit=null;try{$('kin').blur()}catch(e){}drawSets();toast(SET.key?'Anahtar kaydedildi':'Anahtar silindi')}
$('kin').addEventListener('change',function(){if(ST.edit&&!KAI)saveKey()});

/* ---------- yardım ---------- */
function openHelp(){$('htext').innerHTML='<p><b>Sesli Asistan</b> 1.0 – Google Gemini ile soru-cevap.</p>'+
 '<p><b>Sesli sor:</b> OK\'a bas, konuş, bitince yine OK. Ses Gemini\'ye gider; söylediğin yazıya dökülür ve cevap gelir.</p>'+
 '<p><b>Yazarak sor:</b> Sağ ok ile yazı kutusuna geç, yaz, sonra OK.</p>'+
 '<p>Cevap beklerken çıkabilirsin; cevap gelince sohbette görünür'+(KAI?' ve bildirim gelir':'')+'.</p>'+
 '<p><b>API anahtarı:</b> Bilgisayar ya da akıllı telefondan aistudio.google.com adresine Google hesabınla gir, "Get API key" ile ücretsiz anahtar al ve Ayarlar\'a yaz.</p>'+
 '<p>Sorular ve sesler yalnızca Google Gemini\'ye gönderilir; sohbet geçmişi bu telefonda saklanır.</p>';show('help');$('help').scrollTop=0}

/* ---------- geri tuşu (Cloud Phone: sağ tuş = tarayıcı geri) ---------- */
var NAV={armed:false,skip:0};
function atRoot(){return!ovl&&!REC&&scr==='home'&&BAR===-1}
function arm(){if(NAV.armed||KAI)return;try{history.pushState({as:1},'');NAV.armed=true}catch(e){}}
function disarm(){if(!NAV.armed)return;NAV.armed=false;NAV.skip++;try{history.back()}catch(e){NAV.skip--}}
function sync(){if(atRoot())disarm();else arm()}
function goBack(){if(REC)return stopRec(false);if(ovl==='menu')return closeMenu();
 if(scr==='sets'&&ST.edit){ST.edit=null;try{$('kin').blur()}catch(e){}return drawSets()}
 if(scr!=='home')return show('home');if(BAR===-2){BAR=-1;bar()}}
addEventListener('popstate',function(){if(NAV.skip){NAV.skip--;return}NAV.armed=false;goBack();sync()});

/* ---------- tuşlar ---------- */
addEventListener('keydown',function(e){var k=e.key;
 if(k==='Escape'||k==='SoftLeft'||k==='F1')k='LSK';else if(k==='SoftRight'||k==='F2')k='RSK';
 if(e.repeat&&(k==='Enter'||k==='LSK'||k==='RSK')){e.preventDefault();return}
 if(REC){if(k==='Enter'){e.preventDefault();stopRec(true)}else if(k==='RSK'||k==='Backspace'||k==='LSK'){e.preventDefault();stopRec(false)}sync();return}
 if(k==='RSK'||k==='Backspace'){var a=D.activeElement;if(k==='Backspace'&&a&&a.tagName==='INPUT'&&a.value)return;
  if(atRoot())return; // KaiOS: Geri ana ekranda uygulamayı kapatır
  e.preventDefault();goBack();sync();return}
 if(ovl==='menu'){menuKey(k);e.preventDefault();sync();return}
 if(k==='LSK'){e.preventDefault();if(!(scr==='sets'&&ST.edit))openMenu();sync();return}
 if(scr==='home')homeKey(k,e);else if(scr==='sets')setsKey(k,e);
 else if(scr==='help'){if(k==='ArrowDown'){$('help').scrollTop+=40;e.preventDefault()}else if(k==='ArrowUp'){$('help').scrollTop-=40;e.preventDefault()}}
 sync()});
function homeKey(k,e){var t=$('txt').value.replace(/^\s+|\s+$/g,'');
 if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();$('chat').scrollTop+=(k==='ArrowDown'?50:-50);return}
 if((k==='ArrowLeft'||k==='ArrowRight')&&!(BAR===-2&&t)){e.preventDefault();BAR=k==='ArrowRight'?-2:-1;return bar()}
 if(k==='Enter'){if(BAR===-2&&!KAI&&!t)return; // Cloud Phone: OK yazı ekranını açar
  e.preventDefault();if(t){$('txt').value='';BAR=-1;askText(t.slice(0,2000));return}
  if(BAR===-1)startRec()}}
$('txt').addEventListener('input',function(){bar()});
/* Cloud Phone yazı ekranı onaylanınca 'change' gelir: gönder düğmesine geç */
$('txt').addEventListener('change',function(){if(!KAI&&$('txt').value){BAR=-1;bar()}});

window.ASISTAN={get MSG(){return MSG},SET:SET,webm2ogg:webm2ogg,clean:clean,hist:hist};
draw();if(!SET.key)setTimeout(function(){toast('Önce Sol tuş > Ayarlar\'dan Gemini API anahtarını gir',4000)},600);
})();
