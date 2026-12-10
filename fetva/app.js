/* Fetva Arşivi – fetvaarsivi.pythonanywhere.com için uygulama (KaiOS 2.5, Cloud Phone, Android). ES5.
   Soru sunucuya gönderilir; sunucu arşivdeki video kayıtlarından cevap verir.
   Cevaplar ve sorular bu cihazdaki Geçmiş'te saklanır.
   Tuşlar: OK = seç / sor, Sol tuş = Menü, Sağ tuş = geri, Yukarı/Aşağı = gezin / kaydır. */
(function(){
'use strict';
var D=document,LS=window.localStorage;
function $(i){return D.getElementById(i)}
var NATIVE=window.FetvaNative||null;                       // Android kabuğu
var KAI=!NATIVE&&(/KAIOS/i.test(navigator.userAgent)||!!navigator.mozApps&&!!navigator.mozSetMessageHandler);
var TOUCH=!!NATIVE;
var VER='1.0.1';
var DEF_SRV='https://fetvaarsivi.pythonanywhere.com';
var MAXH=300,TIMEOUT=120000;
var ERR_RE=/^(Gemini (hatası|şu an çok yoğun|API anahtarı)|Bugünkü ücretsiz Gemini hakkı|Gemini'ye bağlanılamadı|Sunucu Gemini'ye bağlanamadı|Boş cevap geldi|Bu soruya cevap verilemedi)/;
var FOOT='Kaynak video kayıtlarıdır; kesin hüküm için hocaya danışın.';

/* ---------- kayıt ---------- */
function lget(k,d){try{var v=LS.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}}
function lset(k,v){try{LS.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
var SET={kod:'',srv:DEF_SRV,fs:1,say:''};
var s0=lget('fv.set',{});for(var k0 in s0)if(s0.hasOwnProperty(k0))SET[k0]=s0[k0];
function saveSet(){lset('fv.set',SET)}
var H=lget('fv.gec',[]);if(!(H instanceof Array))H=[];
function saveH(){while(H.length>MAXH)H.pop();
 while(!lset('fv.gec',H)&&H.length>10)H.splice(H.length-Math.max(5,Math.floor(H.length/5)))}

/* ---------- yardımcılar ---------- */
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function trim(s){return String(s==null?'':s).replace(/^\s+|\s+$/g,'')}
function enc(s){return encodeURIComponent(s)}
function two(n){return(n<10?'0':'')+n}
var AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
function tarih(t,uzun){var d=new Date(t),n=new Date();
 var saat=two(d.getHours())+':'+two(d.getMinutes());
 if(d.toDateString()===n.toDateString())return uzun?'Bugün '+saat:saat;
 var g=d.getDate()+' '+AY[d.getMonth()];if(d.getFullYear()!==n.getFullYear())g+=' '+d.getFullYear();
 return uzun?g+' '+saat:g}
function fold(s){return String(s||'').replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase()
 .replace(/[ıîì]/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/[üûù]/g,'u').replace(/ö/g,'o').replace(/ç/g,'c').replace(/[âà]/g,'a').replace(/̇/g,'')}
var tt=null;function toast(t,ms){var e=$('toast');e.textContent=t;e.className='';clearTimeout(tt);tt=setTimeout(function(){e.className='hide'},ms||2500)}
function srv(){return String(SET.srv||DEF_SRV).replace(/\/+$/,'')}
function host(){return srv().replace(/^https?:\/\//,'')}

/* ---------- sunucu cevabını ayrıştır ---------- */
function txt(el){var c=el.cloneNode(true),b=c.getElementsByTagName('br');
 for(var i=b.length-1;i>=0;i--)b[i].parentNode.replaceChild(c.ownerDocument.createTextNode('\n'),b[i]);
 return trim(c.textContent||'')}
function inForm(el){while(el){if(el.tagName&&el.tagName.toLowerCase()==='form')return true;el=el.parentNode}return false}
function absUrl(h){h=trim(h);if(/^https?:\/\//i.test(h))return h;if(h.charAt(0)==='/')return srv()+h;return''}
function parse(html){
 var r={soru:'',cevap:'',oc:'',kay:[],not:[],hata:'',say:''},doc=null,i;
 try{doc=new DOMParser().parseFromString(String(html||''),'text/html')}catch(e){}
 if(!doc||!doc.body){r.hata='Sunucudan anlaşılmayan bir cevap geldi.';return r}
 var oc=doc.querySelector('input[name="oc"]');if(oc)r.oc=oc.value||oc.getAttribute('value')||'';
 var cs=doc.querySelectorAll('.c'),p=[];
 for(i=0;i<cs.length;i++)if(!inForm(cs[i])){var t=txt(cs[i]);if(t)p.push(t)}
 r.cevap=p.join('\n\n')||trim(r.oc);
 var ss=doc.querySelectorAll('.s'),m=[];
 for(i=0;i<ss.length;i++){var s=txt(ss[i]);if(!s)continue;
  if(/^Soru\s*:/i.test(s))r.soru=trim(s.replace(/^Soru\s*:/i,''));else m.push(s)}
 var ks=doc.querySelectorAll('.k');
 for(i=0;i<ks.length;i++){var k=txt(ks[i]),sm=/(\d+)\s+video\s+arşiv/i.exec(k);
  if(sm)r.say=sm[1];
  if(k&&!(sm&&/danış/i.test(k))&&!inForm(ks[i]))r.not.push(k)}
 if(!r.say){var bm=/(\d+)\s+video\s+arşiv/i.exec(doc.body.textContent||'');if(bm)r.say=bm[1]}
 var seen={},as=doc.querySelectorAll('a[href]');
 function add(u,t){u=absUrl(u);if(!u||seen[u])return;seen[u]=1;var k={u:u,t:trim(t)||''};if(isSrc(k))r.kay.push(k)}
 for(i=0;i<as.length;i++)if(!inForm(as[i]))add(as[i].getAttribute('href'),txt(as[i]));
 var um=(r.cevap+'\n'+r.not.join('\n')).match(/https?:\/\/[^\s<>"')\]]+/g)||[];
 for(i=0;i<um.length;i++)add(um[i].replace(/[.,;:]+$/,''),'');
 if(!r.cevap)r.hata=m.join('\n')||'Sunucudan cevap alınamadı.';
 else if(ERR_RE.test(r.cevap)&&r.cevap.length<200){r.hata=r.cevap;r.cevap=''}
 return r}
/* sitenin kendi linkleri (Yeni konu vb.) kaynak değildir */
function isSrc(k){var h=String(k.u).replace(/^https?:\/\//i,'').split(/[\/?#]/)[0].toLowerCase();
 return h!==host().split('/')[0].toLowerCase()&&!/^(yeni konu|yeni soru|ana sayfa|geri)$/i.test(trim(k.t))}
/* kaynak bağlantısına okunur ad: "YouTube · 12:34" */
function linkAd(k){var u=k.u,t=k.t;
 var tm=/[?&#]t=(\d+)/.exec(u),z='';if(tm){var n=+tm[1];z=Math.floor(n/3600)?Math.floor(n/3600)+':'+two(Math.floor(n%3600/60))+':'+two(n%60):Math.floor(n/60)+':'+two(n%60)}
 if(!t||t===u||/^https?:/.test(t))t=/youtu\.?be/.test(u)?'YouTube videosu':u.replace(/^https?:\/\/(www\.)?/,'').slice(0,40);
 return t+(z&&t.indexOf(z)<0?' · '+z:'')}

/* ---------- ağ ---------- */
var REQ=null,rid=0;
window.FETVA_cb=function(id,st,body){var o=REQ;if(!o||String(o.id)!==String(id))return;done(o,+st,body)};
function post(o,body){var url=srv()+'/';
 if(NATIVE){try{NATIVE.post(String(o.id),url,body,TIMEOUT);return}catch(e){}}
 var x;try{x=KAI?new XMLHttpRequest({mozSystem:true}):new XMLHttpRequest()}catch(e){x=new XMLHttpRequest()}
 o.x=x;x.open('POST',url,true);x.timeout=TIMEOUT;
 x.setRequestHeader('Content-Type','application/x-www-form-urlencoded');
 x.onload=function(){done(o,x.status,x.responseText)};
 x.onerror=function(){done(o,0,'')};x.ontimeout=function(){done(o,-1,'')};
 x.send(body)}
function ask(q,ctx){
 if(!SET.kod){PEND={q:q,ctx:ctx};toast('Önce erişim kodunu girin',3000);openSets('kod');return}
 var o={id:++rid,q:q,ctx:ctx,t0:Date.now()};REQ=o;W.err='';$('wbox').firstChild.className='spin';
 $('wq').textContent=q;show('wait');tick();
 post(o,'kod='+enc(SET.kod)+'&q='+enc(q)+'&oq='+enc(ctx?ctx.q:'')+'&oc='+enc(ctx?(ctx.oc||ctx.a):''))}
var PEND=null,W={err:'',t:null};
function tick(){clearInterval(W.t);function f(){if(!REQ||W.err)return;var s=Math.round((Date.now()-REQ.t0)/1000);
  $('wt').textContent='Arşivde aranıyor… '+s+' sn'+(s>=15?'\nCevap bazen 30 saniyeyi bulur.':'')}
 f();W.t=setInterval(f,1000)}
function done(o,st,body){if(REQ!==o)return;clearInterval(W.t);
 var e='';
 if(st===-1)e='Sunucu zamanında cevap vermedi. Tekrar deneyin.';
 else if(!st)e='Sunucuya bağlanılamadı. İnternet bağlantısını kontrol edin.'+(!KAI&&!NATIVE?'\n(Sunucunun bu uygulamaya izin vermesi de gerekir; Hakkında bölümüne bakın.)':'');
 else if(st>=500)e='Sunucu hatası ('+st+'). Biraz sonra tekrar deneyin.';
 else if(st!==200)e='Sunucu '+st+' hatası verdi.';
 var r=e?null:parse(body);
 if(r&&r.say&&r.say!==SET.say){SET.say=r.say;saveSet();hdr()}
 if(r&&r.hata)e=r.hata;
 if(e){W.err=e;if(/erişim kodu/i.test(e))e+='\nAyarlar\'dan doğru kodu girin.';
  $('wt').textContent='';$('wq').innerHTML=esc(o.q)+'<div class="err">'+esc(e)+'</div>';$('wbox').firstChild.className='hide';sk();bildir('Soru cevaplanamadı');return}
 REQ=null;
 var h={id:Date.now(),t:Date.now(),q:o.q,a:r.cevap,oc:r.oc,k:r.kay,n:r.not};
 if(o.ctx)h.dq=o.ctx.q;
 H.unshift(h);saveH();CTX=null;$('q').value='';
 bildir(o.q);openAns(h,'home')}
function cancelReq(){var o=REQ;REQ=null;clearInterval(W.t);if(o&&o.x)try{o.x.abort()}catch(e){}}
function retry(){var o=REQ;if(!o)return;ask(o.q,o.ctx)}
function bildir(q){if(!D.hidden)return;try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}
 if(KAI&&window.Notification)try{var n=new Notification('Fetva Arşivi',{body:q.slice(0,120),icon:'/icons/56.png',tag:'cevap'});n.onclick=function(){try{window.focus();n.close()}catch(e){}}}catch(e){}}
function sayiAl(){if(!KAI)return; // diğerlerinde sayı ilk soruyla gelir
 try{var x=new XMLHttpRequest({mozSystem:true});x.open('GET',srv()+'/',true);x.timeout=20000;
  x.onload=function(){if(x.status===200){var r=parse(x.responseText);if(r.say&&r.say!==SET.say){SET.say=r.say;saveSet();hdr()}}};x.send()}catch(e){}}

/* ---------- sesli okuma ---------- */
var SPK=false;
function trVoice(){try{var v=speechSynthesis.getVoices();for(var i=0;i<v.length;i++)if(/^tr/i.test(v[i].lang))return v[i]}catch(e){}return null}
function canSpeak(){if(NATIVE)try{return!!NATIVE.ttsOk()}catch(e){return false}
 return!!(window.speechSynthesis&&window.SpeechSynthesisUtterance)}
function okunur(h){return('Soru: '+h.q+'. Cevap: '+h.a).replace(/https?:\/\/\S+/g,'').replace(/[*#_>`]/g,'').replace(/\s+/g,' ')}
function speak(h){stopSpeak();var t=okunur(h);
 if(NATIVE){try{NATIVE.speak(t);SPK=true}catch(e){}return}
 var v=trVoice();if(!v){toast('Bu telefonda Türkçe sesli okuma yok',3000);return}
 try{var u=new SpeechSynthesisUtterance(t);u.lang='tr-TR';u.voice=v;u.onend=u.onerror=function(){SPK=false;sk()};speechSynthesis.speak(u);SPK=true}catch(e){toast('Sesli okuma başlatılamadı')}}
function stopSpeak(){if(!SPK)return;SPK=false;try{if(NATIVE)NATIVE.stopSpeak();else speechSynthesis.cancel()}catch(e){}}
window.FETVA_ttsDone=function(){SPK=false;sk()};
/* Android: sesle soru */
window.FETVA_heard=function(t){t=trim(t);if(!t)return toast('Ses anlaşılamadı, tekrar deneyin');$('q').value=t;submit()};

/* ---------- ekranlar ---------- */
var scr='home',ovl=null,CTX=null,from='home';
function show(id){var a=['home','wait','ans','hist','sets','help'];for(var i=0;i<a.length;i++)$(a[i]).className='scr'+(a[i]===id?'':' hide');
 if(id!=='ans')stopSpeak();scr=id;if(id==='home')drawHome();sk()}
function hdr(){$('hst').textContent=SET.say?SET.say+' video':''}
function fsz(){D.body.className=(TOUCH?'touch ':'')+'f'+SET.fs}

/* ana ekran: odak sırası q, sor, (mic), son sorular */
var HM={f:0,list:[]};
function hItems(){var a=['q','sor'];if(NATIVE)a.push('mic');for(var i=0;i<Math.min(H.length,5);i++)a.push(i);return a}
function drawHome(){hdr();var it=hItems();HM.list=it;if(HM.f>=it.length)HM.f=it.length-1;
 var d=$('devam');if(CTX){d.innerHTML='<b>Devam sorusu:</b> '+esc(CTX.q.slice(0,90))+'<br><small>İptal: '+(TOUCH?'Geri':'Sağ tuş')+'</small>';d.className=''}else d.className='hide';
 var cur=it[HM.f];
 $('q').className=cur==='q'?'sel':'';$('bsor').className='b'+(cur==='sor'?' sel':'');
 $('bmic').className='b'+(NATIVE?'':' hide')+(cur==='mic'?' sel':'');
 $('q').placeholder=CTX?'Devam sorunuzu yazın':'Sorunuzu yazın';
 var h='';for(var i=0;i<Math.min(H.length,5);i++)h+='<div class="it'+(cur===i?' sel':'')+'" data-i="'+i+'"><small>'+tarih(H[i].t)+'</small>'+esc(H[i].q)+'</div>';
 if(!H.length)h='<div class="none">Henüz soru sormadınız. Sorduğunuz sorular ve cevaplar burada ve Geçmiş\'te saklanır.</div>';
 else if(H.length>5)h+='<div class="none">Tümü için: Menü &gt; Geçmiş</div>';
 $('recent').innerHTML=h;
 if(cur==='q'){if(KAI)try{$('q').focus()}catch(e){}}else try{$('q').blur()}catch(e){}
 var se=$('recent').querySelector('.sel');if(se&&se.scrollIntoView)try{se.scrollIntoView(false)}catch(e){}
 if(cur==='q'||cur==='sor')$('home').scrollTop=0;sk()}
function submit(){var q=trim($('q').value).replace(/\s+/g,' ');
 if(q.length<3){toast('Önce sorunuzu yazın');HM.f=0;drawHome();if(!KAI)try{$('q').focus()}catch(e){}return}
 try{$('q').blur()}catch(e){}ask(q.slice(0,600),CTX)}
function homeKey(k,e){var it=HM.list,cur=it[HM.f],ta=$('q');
 if(k==='ArrowDown'){if(cur==='q'&&KAI&&D.activeElement===ta&&ta.selectionStart<ta.value.length)return;
  e.preventDefault();if(HM.f<it.length-1){HM.f++;drawHome()}return}
 if(k==='ArrowUp'){if(cur==='q')return;e.preventDefault();HM.f--;drawHome();return}
 if(k==='Enter'){
  if(cur==='q'){if(KAI){if(trim(ta.value)){e.preventDefault();submit()}return}
   if(TOUCH){e.preventDefault();submit()}return} // Cloud Phone: OK yazı ekranını açar
  e.preventDefault();
  if(cur==='sor')submit();else if(cur==='mic')listen();else openAns(H[cur],'home')}}
function listen(){if(!NATIVE)return;try{NATIVE.listen()}catch(e){toast('Sesle sorma açılamadı')}}

/* cevap ekranı */
var AN={h:null,sel:-1};
function openAns(h,fr){if(!h)return;if(h.k&&h.k.length){var kk=[];for(var j=0;j<h.k.length;j++)if(isSrc(h.k[j]))kk.push(h.k[j]);if(kk.length!==h.k.length){h.k=kk;saveH()}}from=fr||'home';AN.h=h;AN.sel=-1;stopSpeak();
 var x='';if(h.dq)x+='<div class="small">Devam: '+esc(h.dq)+'</div>';
 x+='<div class="aq">'+esc(h.q)+'</div><div class="ac">'+esc(h.a)+'</div>';
 if(h.k&&h.k.length){x+='<div class="ah">Kaynaklar</div>';
  for(var i=0;i<h.k.length;i++)x+='<a class="src" href="#" data-i="'+i+'">▶ '+esc(linkAd(h.k[i]))+'</a>'}
 if(h.n&&h.n.length)x+='<div class="ak">'+esc(h.n.join('\n')).replace(/\n/g,'<br>')+'</div>';
 x+='<div class="ak">'+FOOT+'</div>';
 $('abody').innerHTML=x;$('adate').textContent=tarih(h.t,true);show('ans');$('ans').scrollTop=0}
function srcSel(){var s=$('abody').querySelectorAll('.src');for(var i=0;i<s.length;i++)s[i].className='src'+(i===AN.sel?' sel':'');
 if(AN.sel>=0&&s[AN.sel]&&s[AN.sel].scrollIntoView)try{s[AN.sel].scrollIntoView(false)}catch(e){}sk()}
function ansKey(k,e){var a=$('ans'),n=AN.h&&AN.h.k?AN.h.k.length:0,bot=a.scrollTop+a.clientHeight>=a.scrollHeight-4;
 if(k==='ArrowDown'){e.preventDefault();if(AN.sel>=0||bot&&n){if(AN.sel<n-1){AN.sel++;srcSel()}else a.scrollTop+=40}else a.scrollTop+=Math.round(a.clientHeight*0.6);return}
 if(k==='ArrowUp'){e.preventDefault();if(AN.sel>0){AN.sel--;srcSel()}else if(AN.sel===0){AN.sel=-1;srcSel();a.scrollTop-=40}else a.scrollTop-=Math.round(a.clientHeight*0.6);return}
 if(k==='Enter'){e.preventDefault();if(AN.sel>=0)openLink(AN.h.k[AN.sel].u);else devamSor()}}
function devamSor(){var h=AN.h;if(!h)return;CTX={q:h.q,a:h.a,oc:h.oc};$('q').value='';HM.f=0;show('home');
 if(TOUCH)try{$('q').focus()}catch(e){}}
function openLink(u){
 if(NATIVE){try{NATIVE.open(u)}catch(e){toast('Açılamadı')}return}
 if(KAI){try{new window.MozActivity({name:'view',data:{type:'url',url:u}})}catch(e){toast('Açılamadı')}return}
 var w=null;try{w=window.open(u,'_blank')}catch(e){}if(!w)toast(u,5000)}
function share(h){var t=h.q+'\n\n'+h.a;
 if(NATIVE){try{NATIVE.share(t)}catch(e){}return}
 if(KAI)try{new window.MozActivity({name:'new',data:{type:'websms/sms',number:'',body:t.slice(0,600)}})}catch(e){toast('SMS açılamadı')}}

/* geçmiş */
var HS={sel:-1,rows:[]};
function openHist(){HS.sel=H.length?0:-1;$('hq').value='';show('hist');drawHist()}
function drawHist(){var f=fold(trim($('hq').value)),r=[],i;
 for(i=0;i<H.length;i++)if(!f||fold(H[i].q+' '+H[i].a).indexOf(f)>=0)r.push(i);
 HS.rows=r;if(HS.sel>=r.length)HS.sel=r.length-1;
 $('hcnt').textContent=f?r.length+'/'+H.length:H.length?H.length+' kayıt':'';
 $('hq').className=HS.sel<0?'sel':'';
 var h='';for(i=0;i<r.length;i++){var x=H[r[i]];h+='<div class="it'+(i===HS.sel?' sel':'')+'" data-i="'+i+'"><small>'+tarih(x.t)+'</small>'+(x.dq?'↳ ':'')+esc(x.q)+'</div>'}
 if(!r.length)h='<div class="none">'+(H.length?'Bu aramaya uyan kayıt yok.':'Geçmiş boş. Sorduğunuz sorular ve cevaplar burada saklanır.')+'</div>';
 $('hlist').innerHTML=h;
 if(HS.sel<0){if(KAI)try{$('hq').focus()}catch(e){}}else{try{$('hq').blur()}catch(e){}var s=$('hlist').querySelector('.sel');if(s&&s.scrollIntoView)try{s.scrollIntoView(false)}catch(e){}}
 sk()}
function histKey(k,e){var n=HS.rows.length;
 if(k==='ArrowDown'){e.preventDefault();if(HS.sel<n-1){HS.sel++;drawHist()}return}
 if(k==='ArrowUp'){if(HS.sel<0)return;e.preventDefault();HS.sel--;drawHist();return}
 if(k==='Enter'){if(HS.sel<0){if(KAI){e.preventDefault();if(n){HS.sel=0;drawHist()}}return}
  e.preventDefault();openAns(H[HS.rows[HS.sel]],'hist')}}
function delEntry(h){var i=H.indexOf(h);if(i<0)return;H.splice(i,1);saveH();toast('Silindi')}

/* ayarlar */
var ST={sel:0,rows:[],edit:null,sil:0};
var FS=['Küçük','Normal','Büyük'];
function openSets(edit){show('sets');ST.sel=0;ST.edit=null;drawSets();if(edit)startEdit(edit)}
function drawSets(){ST.rows=[['kod','Erişim kodu',SET.kod?'••••••'.slice(0,Math.min(6,SET.kod.length)):'girilmedi'],['fs','Yazı boyutu',FS[SET.fs]],
  ['srv','Sunucu',host()],['sil','Geçmişi temizle',H.length+' kayıt'],['help','Hakkında','']];
 var h='';for(var i=0;i<ST.rows.length;i++)h+='<div class="it'+(i===ST.sel&&!ST.edit?' sel':'')+'" data-i="'+i+'">'+ST.rows[i][1]+' <small>'+esc(ST.rows[i][2])+'</small></div>';
 $('slist').innerHTML=h;$('kin').className=ST.edit?'':'hide';
 $('shelp').innerHTML=ST.edit==='kod'?'Sitenin erişim kodunu yazın, sonra '+(KAI?'OK':'onaylayın')+'. Kod yalnızca bu cihazda saklanır.':
  ST.edit==='srv'?'Sunucu adresi. Bilmiyorsanız değiştirmeyin.':
  'Erişim kodunu sitenin sahibinden alın. Sorular <b>'+esc(host())+'</b> sunucusuna gider; geçmiş yalnızca bu cihazda saklanır.';sk()}
function startEdit(w){ST.edit=w;var i=$('kin');i.value=w==='kod'?SET.kod:srv();i.type=w==='kod'&&!KAI?'password':'text';
 drawSets();setTimeout(function(){try{i.focus()}catch(x){}},50)}
function saveEdit(){var w=ST.edit,v=trim($('kin').value);ST.edit=null;try{$('kin').blur()}catch(e){}
 if(w==='kod'){SET.kod=v.replace(/\s+/g,'');saveSet();toast(SET.kod?'Kod kaydedildi':'Kod silindi')}
 else if(w==='srv'){if(!v)v=DEF_SRV;if(!/^https?:\/\//i.test(v))v='https://'+v;SET.srv=v.replace(/\/+$/,'');saveSet();toast('Sunucu kaydedildi')}
 drawSets();
 if(w==='kod'&&SET.kod&&PEND){var p=PEND;PEND=null;setTimeout(function(){ask(p.q,p.ctx)},300)}}
function setsKey(k,e){if(ST.edit){if(k==='Enter'){e.preventDefault();saveEdit()}return}
 var n=ST.rows.length;if(k==='ArrowDown'){ST.sel=(ST.sel+1)%n;ST.sil=0;drawSets();e.preventDefault()}else if(k==='ArrowUp'){ST.sel=(ST.sel+n-1)%n;ST.sil=0;drawSets();e.preventDefault()}
 else if(k==='Enter'){e.preventDefault();setsAct(ST.rows[ST.sel][0])}}
function setsAct(w){
 if(w==='kod'||w==='srv')startEdit(w);
 else if(w==='fs'){SET.fs=(SET.fs+1)%3;saveSet();fsz();drawSets()}
 else if(w==='sil'){if(!H.length)return toast('Geçmiş zaten boş');
  if(!ST.sil){ST.sil=1;return toast('Silmek için tekrar '+(TOUCH?'dokunun':'OK\'a basın'),3000)}
  ST.sil=0;H=[];saveH();drawSets();toast('Geçmiş temizlendi')}
 else if(w==='help')openHelp()}
$('kin').addEventListener('change',function(){if(ST.edit&&!KAI)saveEdit()});

/* hakkında */
function openHelp(){$('htext').innerHTML='<p><b>Fetva Arşivi</b> '+VER+'</p>'+
 '<p>Sorunuzu yazın, <b>Sor</b>\'a basın. Sunucu, hocaların video kayıtlarından oluşan arşivde arar ve bulduğu kayıtlara dayanarak cevap verir. Cevabın altında kaynak videolar listelenir.</p>'+
 '<p><b>Devam sorusu:</b> Cevap ekranında '+(TOUCH?'"Devam sor"a dokunun':'OK\'a basın')+'; yeni sorunuz önceki soruyla birlikte gönderilir.</p>'+
 '<p><b>Geçmiş:</b> Sorduğunuz her soru ve cevabı bu cihazda saklanır (en çok '+MAXH+'). Menü &gt; Geçmiş\'ten arayıp tekrar açabilir, silebilirsiniz.</p>'+
 (canSpeak()||NATIVE?'<p><b>Sesli okuma:</b> Cevap ekranında Menü &gt; Sesli oku.</p>':'')+
 (NATIVE?'<p><b>Sesle sorma:</b> Ana ekranda 🎤 düğmesi.</p>':'')+
 '<p><b>Erişim kodu:</b> Site kodla korunur. Kodu Ayarlar\'a bir kez yazmanız yeterli.</p>'+
 '<p><b>Önemli:</b> Cevaplar yapay zekâ ile video kayıtlarından derlenir ve hata içerebilir. Kesin hüküm için bir hocaya ya da müftülüğe danışın.</p>'+
 (!KAI&&!NATIVE?'<p class="small">Bağlanamıyorsa: sunucu bu uygulamaya izin vermiyor olabilir. Site sahibinin sunucu ayarına izin satırını eklemesi gerekir.</p>':'')+
 '<p class="small">Sunucu: '+esc(host())+'</p>';show('help');$('help').scrollTop=0}

/* ---------- menü ---------- */
var M={items:[],sel:0};
function openMenu(){var a=[];
 if(scr==='ans'){if(canSpeak())a.push(SPK?['dur','Okumayı durdur']:['oku','Sesli oku']);
  a.push(['devam','Bu konuda devam sor'],['yeni','Yeni soru']);
  if(KAI||NATIVE)a.push(['paylas',KAI?'SMS ile gönder':'Paylaş']);
  a.push(['sil1','Geçmişten sil'],['hist','Geçmiş'])}
 else if(scr==='hist'){if(HS.sel>=0)a.push(['silh','Bu kaydı sil']);a.push(['yeni','Yeni soru']);if(H.length)a.push(['silt','Tüm geçmişi sil'])}
 else{a.push(['yeni','Yeni soru']);if(CTX)a.push(['ctx','Devam sorusunu iptal et']);a.push(['hist','Geçmiş ('+H.length+')'],['sets','Ayarlar'],['help','Hakkında'])}
 M.items=a;M.sel=0;ovl='menu';drawMenu();$('menu').className='';sk()}
function drawMenu(){var h='';for(var i=0;i<M.items.length;i++)h+='<div class="it'+(i===M.sel?' sel':'')+'" data-i="'+i+'">'+M.items[i][1]+'</div>';$('mlist').innerHTML=h}
function closeMenu(){ovl=null;$('menu').className='hide';sk()}
function menuKey(k){var n=M.items.length;if(k==='ArrowDown'){M.sel=(M.sel+1)%n;drawMenu()}else if(k==='ArrowUp'){M.sel=(M.sel+n-1)%n;drawMenu()}
 else if(k==='Enter'){var a=M.items[M.sel][0];closeMenu();act(a)}else if(k==='LSK')closeMenu()}
var silt=0;
function act(a){
 if(a==='yeni'){CTX=null;$('q').value='';HM.f=0;show('home');if(TOUCH)try{$('q').focus()}catch(e){}}
 else if(a==='ctx'){CTX=null;drawHome()}
 else if(a==='hist')openHist();
 else if(a==='sets')openSets();
 else if(a==='help')openHelp();
 else if(a==='oku')speak(AN.h);
 else if(a==='dur'){stopSpeak();sk()}
 else if(a==='devam')devamSor();
 else if(a==='paylas')share(AN.h);
 else if(a==='sil1'){delEntry(AN.h);goBack()}
 else if(a==='silh'){delEntry(H[HS.rows[HS.sel]]);drawHist()}
 else if(a==='silt'){if(!silt){silt=1;setTimeout(function(){silt=0},4000);toast('Emin misiniz? Menü > Tüm geçmişi sil\'i tekrar seçin',4000);return}
  silt=0;H=[];saveH();drawHist();toast('Geçmiş temizlendi')}}

/* ---------- yazılım tuşları ---------- */
function sk(){var l='Menü',c='',r=KAI?'':'Çıkış';
 if(ovl==='menu'){l='';c='SEÇ';r='Kapat'}
 else if(scr==='home'){var cur=HM.list[HM.f];
  c=cur==='q'?(KAI?(trim($('q').value)?'SOR':''):TOUCH?'SOR':'YAZ'):cur==='sor'?'SOR':cur==='mic'?'KONUŞ':'AÇ';
  if(CTX)r='İptal';else if(TOUCH)r=''}
 else if(scr==='wait'){l='';c=W.err?'TEKRAR':'';r=W.err?'Geri':'İptal'}
 else if(scr==='ans'){c=AN.sel>=0?'AÇ':'DEVAM SOR';r='Geri'}
 else if(scr==='hist'){c=HS.sel<0?(KAI?(HS.rows.length?'LİSTE':''):TOUCH?'':'ARA'):'AÇ';r='Geri'}
 else if(scr==='sets'){l='';c=ST.edit?'KAYDET':'SEÇ';r=ST.edit?'Vazgeç':'Geri'}
 else{l='';r='Geri'}
 $('skl').textContent=l;$('skc').textContent=c;$('skr').textContent=r}

/* ---------- geri ---------- */
var NAV={armed:false,skip:0};
function atRoot(){return!ovl&&scr==='home'&&!CTX}
function arm(){if(NAV.armed||KAI||NATIVE)return;try{history.pushState({fv:1},'');NAV.armed=true}catch(e){}}
function disarm(){if(!NAV.armed)return;NAV.armed=false;NAV.skip++;try{history.back()}catch(e){NAV.skip--}}
function sync(){if(atRoot())disarm();else arm()}
function goBack(){if(ovl==='menu')return closeMenu();
 if(scr==='sets'&&ST.edit){ST.edit=null;try{$('kin').blur()}catch(e){}return drawSets()}
 if(scr==='wait'){cancelReq();return show('home')}
 if(scr==='ans'){if(from==='hist'){show('hist');return drawHist()}return show('home')}
 if(scr!=='home')return show('home');
 if(CTX){CTX=null;drawHome()}}
/* Android geri tuşu: işlendiyse true */
window.FETVA_back=function(){if(atRoot())return false;goBack();return true};
addEventListener('popstate',function(){if(NAV.skip){NAV.skip--;return}NAV.armed=false;goBack();sync()});

/* ---------- tuşlar ---------- */
addEventListener('keydown',function(e){var k=e.key;
 if(k==='Escape'||k==='SoftLeft'||k==='F1')k='LSK';else if(k==='SoftRight'||k==='F2')k='RSK';
 if(e.repeat&&(k==='Enter'||k==='LSK'||k==='RSK')){e.preventDefault();return}
 if(k==='RSK'||k==='Backspace'){var a=D.activeElement;
  if(k==='Backspace'&&a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&a.value)return;
  if(atRoot())return; // KaiOS: Geri ana ekranda uygulamayı kapatır
  e.preventDefault();goBack();sync();return}
 if(ovl==='menu'){menuKey(k);e.preventDefault();sync();return}
 if(k==='LSK'){e.preventDefault();if(scr!=='wait'&&!(scr==='sets'&&ST.edit))openMenu();sync();return}
 if(scr==='home')homeKey(k,e);
 else if(scr==='wait'){if(k==='Enter'&&W.err){e.preventDefault();retry()}}
 else if(scr==='ans')ansKey(k,e);
 else if(scr==='hist')histKey(k,e);
 else if(scr==='sets')setsKey(k,e);
 else if(scr==='help'){if(k==='ArrowDown'){$('help').scrollTop+=40;e.preventDefault()}else if(k==='ArrowUp'){$('help').scrollTop-=40;e.preventDefault()}}
 sync()});
function key(k){var ev={key:k,repeat:false,preventDefault:function(){}};
 if(k==='RSK'){if(!atRoot()){goBack();sync()}return}
 if(ovl==='menu'){menuKey(k);sync();return}
 if(k==='LSK'){if(scr!=='wait'&&!(scr==='sets'&&ST.edit))openMenu();sync();return}
 if(scr==='home'){if(k==='Enter'){var c=HM.list[HM.f];if(c==='q'||c==='sor')submit();else if(c==='mic')listen();else openAns(H[c],'home')}}
 else if(scr==='wait'){if(W.err)retry()}
 else if(scr==='ans')ansKey(k,ev);
 else if(scr==='hist'){if(HS.sel>=0)openAns(H[HS.rows[HS.sel]],'hist')}
 else if(scr==='sets'){if(ST.edit)saveEdit();else setsAct(ST.rows[ST.sel][0])}
 sync()}

/* ---------- dokunma / fare ---------- */
function idx(e,cls){var t=e.target;while(t&&t!==D.body){if(t.className&&String(t.className).indexOf(cls)>=0&&t.getAttribute('data-i')!==null)return+t.getAttribute('data-i');t=t.parentNode}return-1}
$('skl').onclick=function(){if($('skl').textContent)key('LSK')};
$('skc').onclick=function(){if($('skc').textContent)key('Enter')};
$('skr').onclick=function(){if($('skr').textContent)key('RSK')};
$('bsor').onclick=function(){HM.f=HM.list.indexOf('sor');submit()};
$('bmic').onclick=function(){listen()};
$('q').addEventListener('focus',function(){if(scr==='home'&&HM.list[HM.f]!=='q'){HM.f=0;drawHome()}});
$('q').addEventListener('input',function(){sk()});
/* Cloud Phone yazı ekranı onaylanınca 'change' gelir: Sor düğmesine geç */
$('q').addEventListener('change',function(){if(!KAI&&!TOUCH&&trim($('q').value)){HM.f=1;drawHome()}});
$('recent').onclick=function(e){var i=idx(e,'it');if(i>=0)openAns(H[i],'home');sync()};
$('hlist').onclick=function(e){var i=idx(e,'it');if(i>=0){HS.sel=i;openAns(H[HS.rows[i]],'hist')}sync()};
$('hq').addEventListener('input',function(){HS.sel=-1;drawHist()});
$('hq').addEventListener('change',function(){if(!KAI&&!TOUCH&&HS.rows.length){HS.sel=0;drawHist()}});
$('hq').addEventListener('focus',function(){if(HS.sel>=0){HS.sel=-1;drawHist()}});
$('slist').onclick=function(e){var i=idx(e,'it');if(i>=0&&!ST.edit){ST.sel=i;drawSets();setsAct(ST.rows[i][0])}sync()};
$('mlist').onclick=function(e){var i=idx(e,'it');if(i>=0){var a=M.items[i][0];closeMenu();act(a)}sync()};
$('abody').onclick=function(e){var i=idx(e,'src');if(e.preventDefault)e.preventDefault();if(i>=0&&AN.h)openLink(AN.h.k[i].u)};

window.FETVA={parse:parse,linkAd:linkAd,get H(){return H},SET:SET,fold:fold,KAI:KAI,
 state:function(){return{scr:scr,ovl:ovl,f:HM.list[HM.f],ctx:CTX,sel:AN.sel,hs:HS.sel,err:W.err,req:!!REQ}}};
fsz();show('home');sayiAl();
if(!SET.kod)setTimeout(function(){toast('İlk kullanım: Menü > Ayarlar\'dan erişim kodunu girin',4000)},700);
})();
