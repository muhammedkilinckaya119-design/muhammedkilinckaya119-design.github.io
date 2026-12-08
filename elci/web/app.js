/* Elçi – Android / web (bilgisayar, iPhone) sürümü. KaiOS Elçi ile aynı Firebase verisini kullanır. */
(function(){
'use strict';
var C=CONFIG,D=document,WEB=!window.ElciNative;
/* Web'de aynı site adresindeki diğer sayfalarla karışmasın diye anahtarlara önek */
var LS=WEB?{getItem:function(k){return localStorage.getItem('elci_'+k)},setItem:function(k,v){localStorage.setItem('elci_'+k,v)},removeItem:function(k){localStorage.removeItem('elci_'+k)}}:localStorage;
function wide(){return WEB&&window.innerWidth>=900&&scr&&scr!='auth'}
function canPlay(t){try{return !!new Audio().canPlayType(t)}catch(e){return false}}
var NEEDOPUS=WEB&&!(window.MediaRecorder&&MediaRecorder.isTypeSupported&&(MediaRecorder.isTypeSupported('audio/webm;codecs=opus')||MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')));
function loadScript(src,cb){var e=document.createElement('script');e.src=src;e.onload=function(){if(cb)cb(true)};e.onerror=function(){if(cb)cb(false)};document.head.appendChild(e)}
function $(i){return D.getElementById(i)}
function noop(){}
function nat(fn){var N=window.ElciNative;if(!N||typeof N[fn]!='function')return null;try{return N[fn].apply(N,[].slice.call(arguments,1))}catch(e){return null}}
var DB=C.DB_URL.replace(/\/$/,'');
var IDT='https://identitytoolkit.googleapis.com/v1/accounts:',STS='https://securetoken.googleapis.com/v1/token?key=';
var S={uid:LS.getItem('uid'),rt:LS.getItem('rt'),tok:null,exp:0,name:LS.getItem('nm')||'',ph:LS.getItem('ph')||''};

/* ================= Simgeler ================= */
function ic(d,s){s=s||24;return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'}
var P={
 mic:'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z',
 send:'M3 20.5 21 12 3 3.5v6.6L15 12 3 13.9z',
 play:'M8 5v14l11-7z',pause:'M6 5h4v14H6zm8 0h4v14h-4z',
 tick:'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
 ticks:'M18 7l-1.4-1.4-6.3 6.3 1.4 1.4L18 7zm4.2-1.4L11.7 16.2 7.5 12l-1.4 1.4 5.6 5.6 12-12-1.5-1.4zM.4 13.4 6 19l1.4-1.4L1.8 12 .4 13.4z',
 clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7z',
 cam:'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM9 2 7.2 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3.2L15 2H9z',
 photo:'M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z',
 down:'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
 back:'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
 search:'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
 dots:'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
 chat:'M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z',
 trash:'M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
 close:'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z',
 flip:'M12 6V3L8 7l4 4V8a4 4 0 0 1 4 4h2a6 6 0 0 0-6-6zm0 10a4 4 0 0 1-4-4H6a6 6 0 0 0 6 6v3l4-4-4-4v3z'
};

/* ================= Yardımcılar ================= */
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function p2(n){return(n<10?'0':'')+n}
function hm(t){var d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())}
function dkey(t){var d=new Date(t);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
function dago(t){var a=new Date(),b=new Date(t);a.setHours(0,0,0,0);b.setHours(0,0,0,0);return Math.round((a-b)/864e5)}
function dlabel(t){var n=dago(t),d=new Date(t);return n==0?'Bugün':n==1?'Dün':p2(d.getDate())+'.'+p2(d.getMonth()+1)+'.'+d.getFullYear()}
function short(t){var n=dago(t),d=new Date(t);return n==0?hm(t):n==1?'Dün':p2(d.getDate())+'.'+p2(d.getMonth()+1)+'.'+String(d.getFullYear()).slice(2)}
function mmss(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+p2(s%60)}
function fold(s){return String(s||'').replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/\s+/g,' ').trim()}
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
var AVC=['#1E88E5','#1565C0','#0288D1','#00838F','#3949AB','#5E35B1','#00897B','#546E7A'];
function avatar(name,id,extra){return '<div class="av"'+(extra||'')+' style="background:'+AVC[hash(id||name||'?')%AVC.length]+'">'+esc((String(name||'?').trim().charAt(0)||'?').toUpperCase())+'</div>'}
function normPhone(s){s=String(s||'').trim();var plus=s.charAt(0)=='+',d=s.replace(/\D/g,'');
 if(!d)return '';
 if(d.slice(0,2)=='00'){d=d.slice(2);plus=true}
 if(!plus){var cc=C.COUNTRY_CODE||'90';
  if(d.charAt(0)=='0')d=cc+d.slice(1);
  else if(d.length==(C.LOCAL_LEN||10))d=cc+d}
 return d.length>=8&&d.length<=15?d:''}
function maskPhone(d){return '+'+d.slice(0,4)+new Array(Math.max(1,d.length-5)).join('•')+d.slice(-2)}
function cidOf(a,b){return a<b?a+'_'+b:b+'_'+a}
function b64blob(b64,type){var s=atob(b64),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:type})}
var toastT;
function toast(t,ms){var e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toastT);toastT=setTimeout(function(){e.style.display='none'},ms||2200)}
function busy(on){$('busy').className=on?'ov dim':'ov dim hide'}
function blurAll(){if(D.activeElement&&D.activeElement.blur)D.activeElement.blur()}
function vib(p){if(navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
/* uzun basma */
function longPress(root,sel,fn){var t=0,sx=0,sy=0,el=null;
 function clear(){clearTimeout(t);t=0}
 root.addEventListener('pointerdown',function(e){var x=e.target.closest(sel);if(!x||!root.contains(x))return;el=x;sx=e.clientX;sy=e.clientY;clear();
  t=setTimeout(function(){t=0;root._lp=Date.now();vib(25);fn(el)},480)});
 root.addEventListener('pointermove',function(e){if(t&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))clear()});
 root.addEventListener('pointerup',clear);root.addEventListener('pointercancel',clear);
 root.addEventListener('contextmenu',function(e){e.preventDefault();var x=e.target.closest(sel);if(x&&root.contains(x)&&!t&&!wasLong(root)){root._lp=Date.now();fn(x)}})}
function wasLong(root){return root._lp&&Date.now()-root._lp<600}

/* ================= Ağ (Firebase REST) ================= */
function xhr(m,u,body,cb,type){var x=new XMLHttpRequest({mozSystem:true});x.open(m,u,true);x.timeout=60000;
 if(type)x.setRequestHeader('Content-Type',type);
 x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}cb(x.status>=200&&x.status<300?0:(x.status||-1),d)};
 x.onerror=x.ontimeout=function(){cb(-1,null)};
 x.send(body==null?null:typeof body=='string'?body:JSON.stringify(body))}
var tokQ=null;
function setAuth(d){var old=S.rt;S.uid=d.localId||d.user_id;S.rt=d.refreshToken||d.refresh_token;S.tok=d.idToken||d.id_token;S.exp=Date.now()+(+(d.expiresIn||d.expires_in)||3600)*1000;LS.setItem('uid',S.uid);LS.setItem('rt',S.rt);
 if(old!=S.rt&&S.name)nat('setSession',S.uid,S.rt,S.name)}
function token(cb){if(S.tok&&Date.now()<S.exp-60000)return cb(S.tok);
 if(!S.rt)return cb(null);
 if(tokQ){tokQ.push(cb);return}tokQ=[cb];
 xhr('POST',STS+C.API_KEY,'grant_type=refresh_token&refresh_token='+encodeURIComponent(S.rt),function(e,d){
  var q=tokQ;tokQ=null;
  if(!e&&d&&d.id_token)setAuth(d);
  else if(e==400||e==401||e==403){if(scr&&scr!='auth'&&VIS){toast('Oturum sona erdi, tekrar giriş yap');logout(true)}}
  for(var i=0;i<q.length;i++)q[i](e?null:S.tok)},'application/x-www-form-urlencoded')}
function db(m,path,body,cb,q){cb=cb||noop;token(function(t){if(!t)return cb(401,null);xhr(m,DB+'/'+path+'.json?auth='+t+(q||''),body,cb)})}
var SV={'.sv':'timestamp'};

/* Canlı akış (EventSource) */
function apply(o,path,val){var ps=path.split('/').filter(function(x){return x});if(!ps.length)return val==null?{}:val;
 if(!o||typeof o!='object')o={};var c=o;for(var i=0;i<ps.length-1;i++){if(!c[ps[i]]||typeof c[ps[i]]!='object')c[ps[i]]={};c=c[ps[i]]}
 if(val==null)delete c[ps[ps.length-1]];else c[ps[ps.length-1]]=val;return o}
function stream(path,q,onChange,onState){var st={tree:{},closed:false,es:null,tm:0};
 function open(){token(function(t){if(st.closed)return;if(!t){st.tm=setTimeout(open,8000);return}
  var es=st.es=new EventSource(DB+'/'+path+'.json?auth='+t+(q||''));
  es.onopen=function(){if(onState)onState(true)};
  es.onerror=function(){if(onState)onState(false);if(es.readyState===2&&!st.closed){S.exp=0;st.tm=setTimeout(open,5000)}};
  es.addEventListener('put',function(e){var p=JSON.parse(e.data);st.tree=apply(st.tree,p.path,p.data);onChange(st.tree,p)});
  es.addEventListener('patch',function(e){var p=JSON.parse(e.data);for(var k in p.data)st.tree=apply(st.tree,p.path+'/'+k,p.data[k]);onChange(st.tree,p)});
  es.addEventListener('auth_revoked',function(){es.close();S.exp=0;open()});
  es.addEventListener('cancel',function(){es.close();if(!st.closed)st.tm=setTimeout(open,15000)});
 })}
 st.close=function(){st.closed=true;clearTimeout(st.tm);if(st.es)st.es.close()};
 open();return st}

/* ================= Ekranlar ================= */
var scr=null,ovl=null,VIS=!D.hidden; // ovl: 'menu' | 'view' | 'page' | 'cam'
function show(id){var a=['auth','home','find','chat'];for(var i=0;i<a.length;i++)$('s-'+a[i]).className='scr'+(a[i]==id?'':' hide');scr=id;D.body.className=(id=='auth'?'':'in')+(WEB?' web':'')}

/* ---- Alt menü ---- */
var MN=null;
function menu(title,items){MN={items:items};blurAll();$('mt').textContent=title;$('mt').className=title?'':'hide';
 var h='';for(var i=0;i<items.length;i++)h+='<div data-i="'+i+'"'+(items[i].red?' class="red"':'')+'>'+esc(items[i].t)+'</div>';
 $('ml').innerHTML=h;$('menu').className='ov dim';ovl='menu'}
function closeMenu(){$('menu').className='ov dim hide';ovl=null;MN=null}
function confirmBox(title,yes,fn){menu(title,[{t:yes,f:fn,red:true},{t:'Vazgeç'}])}
function ask(title,val,fn){menu(title,[]);$('ml').innerHTML='<input id="askv" maxlength="40"><div class="acts"><button data-a="0">Vazgeç</button><button data-a="1" class="pri">Kaydet</button></div>';
 var i=$('askv');i.value=val||'';MN.ask=fn;setTimeout(function(){i.focus();i.select()},50)}
$('menu').addEventListener('click',function(e){if(!MN)return;
 if(e.target===$('menu'))return closeMenu();
 var a=e.target.closest('[data-a]');if(a){var f=MN.ask,v=$('askv').value;closeMenu();if(a.getAttribute('data-a')=='1'&&f)f(v);return}
 var it=e.target.closest('[data-i]');if(!it)return;var g=MN.items[+it.getAttribute('data-i')].f;closeMenu();if(g)g()});

/* ---- Bilgi sayfası ---- */
function page(title,html){blurAll();$('pt').textContent=title;$('pc').innerHTML=html;$('pc').scrollTop=0;$('page').className='ov';ovl='page'}
function closePage(){$('page').className='ov hide';ovl=null}
$('page').querySelector('.back').onclick=closePage;
$('pc').addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b)return;var a=b.getAttribute('data-act');
 if(a=='bat'){nat('battery');closePage()}else if(a=='ntf'){closePage();try{var r=Notification.requestPermission(function(x){toast(x=='granted'?'Bildirimler açıldı':'Bildirim izni verilmedi')});if(r&&r.then)r.then(function(x){toast(x=='granted'?'Bildirimler açıldı':'Bildirim izni verilmedi')})}catch(e){}}else if(a=='close')closePage()});
function about(){page('Hakkında','<div class="ab"><img src="logo.svg" alt=""><h2>Elçi</h2><small>'+(WEB?'Web':'Android')+' sürümü '+esc(C.VERSION||'1.0')+'</small></div>'+
 '<p>Eskiden insanlar haberlerini güvercinlerle uzaklara ulaştırırdı. Elçi de bu geleneği sürdürüyor: sesini, yazını ve fotoğrafını sevdiklerine ulaştıran mavi güvercin.</p>'+
 '<p>Bu uygulama, KaiOS tuşlu telefonlardaki Elçi ile aynı hesapları ve sohbetleri kullanır. Tuşlu telefondan gelen sesli mesajlar burada, buradan gönderilenler orada dinlenebilir.</p>'+
 '<h3>Kullanım</h3><p>Mikrofon düğmesine dokun: kayıt başlar. Gönder düğmesiyle yolla, çöp kutusuyla iptal et.<br>Bir mesaja uzun bas: kopyala / sil.<br>Sohbeti uzun bas: listeden kaldır.</p>')}
function privacy(){page('Gizlilik',
 '<h3>Toplanan bilgiler</h3><p>Kayıtta adın ve telefon numaran alınır. Numaran yalnızca seni bulmak isteyenlerin numarayla arama yapabilmesi için kullanılır; diğer kullanıcılara maskeli gösterilir. Şifren Google Firebase Authentication tarafından şifrelenmiş olarak saklanır.</p>'+
 '<h3>Mesajlar</h3><p>Yazılı, sesli ve fotoğraflı mesajların yalnızca sohbetin iki tarafının erişebildiği şekilde Google Firebase sunucularında saklanır. Kendi gönderdiğin mesajları silebilirsin.</p>'+
 '<h3>Hesabın silinmesi</h3><p>Menü &gt; Profilim &gt; Hesabı sil ile hesabın, numaran ve sohbet listen silinir.</p>'+
 (C.PRIVACY_URL?'<p>Ayrıntılar: '+esc(C.PRIVACY_URL)+'</p>':''))}
function notifHelp(force){
 if(WEB){if(!('Notification' in window))return force?toast('Bu tarayıcı bildirim desteklemiyor',3000):null;
  if(!force&&(LS.getItem('ntAsked')||Notification.permission!='default'))return;LS.setItem('ntAsked','1');
  return page('Bildirimler','<div class="ab"><img src="logo.svg" alt=""><h2>Yeni mesajdan haberin olsun</h2></div>'+
  '<p>Elçi sayfası açıkken (başka pencerede çalışsan bile) yeni mesaj gelince bildirim gösterebilir.</p>'+
  (Notification.permission=='granted'?'<p><b>Bildirimler açık ✓</b></p>':Notification.permission=='denied'?'<p>Bildirimler bu tarayıcıda engellenmiş. Adres çubuğundaki kilit simgesinden açabilirsin.</p>':'<button class="pbtn" data-act="ntf">Bildirimlere izin ver</button>')+
  '<p style="font-size:13.5px;color:#6b7f93">Tarayıcı tamamen kapalıyken bildirim gelmez.</p><button class="pbtn" data-act="close">Tamam</button>')}
 if(!force&&(LS.getItem('batAsked')||!window.ElciNative))return;LS.setItem('batAsked','1');
 var ok=nat('batteryOk');
 page('Bildirimler','<div class="ab"><img src="logo.svg" alt=""><h2>Mesajları kaçırma</h2></div>'+
 '<p>Elçi kapalıyken de yeni mesaj gelince bildirim gösterir. Bunun için telefonun Elçi\'yi uyutmaması gerekir.</p>'+
 (ok=='1'?'<p><b>Pil ayarı tamam ✓</b></p>':'<p>Aşağıdaki düğmeye dokun ve açılan pencerede <b>İzin ver</b> de.</p><button class="pbtn" data-act="bat">Pil kısıtlamasını kaldır</button>')+
 '<p style="font-size:13.5px;color:#6b7f93">Xiaomi, Huawei, Oppo gibi telefonlarda ayrıca: Ayarlar &gt; Uygulamalar &gt; Elçi &gt; <b>Otomatik başlatma</b> açık, Pil &gt; <b>Kısıtlama yok</b> seç.</p>'+
 '<button class="pbtn" data-act="close">Tamam</button>')}

/* ================= Kayıt / Giriş ================= */
var AU={reg:!LS.getItem('wasUser')};
function goAuth(){show('auth');drawAuth()}
function drawAuth(){$('atitle').textContent=AU.reg?'Kayıt ol':'Giriş yap';
 $('lname').className=AU.reg?'':'hide';
 $('adesc').textContent=AU.needProfile?'Hesabın var ama profilin eksik. Adını yazıp onayla.':AU.reg?'Adın ve numaranla kayıt ol; arkadaşların seni bulsun.':'Daha önce kayıt olduğun numara ve şifrenle giriş yap.';
 $('asub').textContent=AU.reg?'KAYIT OL':'GİRİŞ YAP';
 $('aswap').textContent=AU.reg?'Zaten hesabın var mı? Giriş yap':'Hesabın yok mu? Kayıt ol'}
function authErr(m){m=String(m||'');
 if(m.indexOf('EMAIL_EXISTS')==0)return 'Bu numara zaten kayıtlı. "Giriş yap"a dokun.';
 if(m.indexOf('INVALID_LOGIN')==0||m.indexOf('INVALID_PASSWORD')==0||m.indexOf('EMAIL_NOT_FOUND')==0)return 'Numara veya şifre hatalı.';
 if(m.indexOf('WEAK_PASSWORD')==0)return 'Şifre en az 6 karakter olmalı.';
 if(m.indexOf('TOO_MANY')==0)return 'Çok fazla deneme. Biraz sonra tekrar dene.';
 if(m.indexOf('OPERATION_NOT_ALLOWED')==0)return 'Sunucuda E-posta/Şifre girişi açık değil.';
 return 'Bağlantı hatası, internetini kontrol et.'}
function submitAuth(){var name=$('fname').value.replace(/\s+/g,' ').trim(),ph=normPhone($('fphone').value),pw=$('fpass').value;
 if(AU.reg&&name.length<2)return toast('Adını yaz');
 if(!ph)return toast('Geçerli bir telefon numarası yaz');
 if(pw.length<6)return toast('Şifre en az 6 karakter olmalı');
 blurAll();busy(true);
 if(AU.needProfile&&S.uid&&S.rt)return saveProfile(name,ph);
 xhr('POST',IDT+(AU.reg?'signUp':'signInWithPassword')+'?key='+C.API_KEY,{email:'p'+ph+'@'+(C.EMAIL_DOMAIN||'elci.app'),password:pw,returnSecureToken:true},function(e,d){
  if(e||!d||!d.idToken){busy(false);return toast(authErr(d&&d.error&&d.error.message),3500)}
  setAuth(d);S.ph=ph;LS.setItem('ph',ph);LS.setItem('wasUser','1');
  if(AU.reg)saveProfile(name,ph);
  else db('GET','users/'+S.uid,null,function(e2,u){busy(false);
   if(!e2&&u&&u.n){S.name=u.n;LS.setItem('nm',u.n);$('fpass').value='';loggedIn()}
   else{AU.reg=true;AU.needProfile=true;drawAuth();toast('Adını yazıp tekrar onayla',3500)}})
 },'application/json')}
function saveProfile(name,ph){if(name.length<2){busy(false);return toast('Adını yaz')}
 var o={};o['users/'+S.uid]={n:name,k:fold(name),p:maskPhone(ph),t:SV};o['phones/'+ph]=S.uid;
 db('PATCH','',o,function(e2){busy(false);if(e2)return toast('Profil kaydedilemedi ('+e2+')');
  AU.needProfile=false;S.name=name;LS.setItem('nm',name);$('fpass').value='';loggedIn()})}
function loggedIn(){nat('setSession',S.uid,S.rt,S.name);goHome(true);setTimeout(function(){notifHelp(false)},800)}
$('asub').onclick=submitAuth;
$('aswap').onclick=function(){AU.reg=!AU.reg;AU.needProfile=false;drawAuth()};
$('fpass').addEventListener('keydown',function(e){if(e.key=='Enter'){e.preventDefault();submitAuth()}});

/* ================= Sohbet listesi ================= */
var H={st:null,items:[],online:false,first:true},hb=null;
function goHome(fresh){closeChat();show('home');blurAll();nat('setActive','');
 if(fresh||!H.st)startHome();
 drawHome()}
function startHome(){if(H.st)H.st.close();H.first=true;
 H.st=stream('uchats/'+S.uid,'',function(tree){var arr=[],k,i;
  for(k in tree)if(tree[k]&&tree[k].o){tree[k].cid=k;arr.push(tree[k])}
  arr.sort(function(a,b){return(b.t||0)-(a.t||0)});H.items=arr;
  var nt=+LS.getItem('nt')||0,mx=nt;
  for(i=0;i<arr.length;i++){var c=arr[i];if(c.f&&c.f!=S.uid&&c.t>nt){
    if(c.t>mx)mx=c.t;
    if(c.i)db('PATCH','chats/'+c.cid+'/s/'+S.uid,{d:c.i});
    if(!H.first){if(VIS){if(!(CH&&CH.cid==c.cid)){vib(c.k=='x'?200:[200,100,200]);if(scr!='home'&&!wide())toast(c.n+': '+preview(c),3000)}}else if(WEB)webNotify(c)}}}
  LS.setItem('nt',mx);H.first=false;
  if(scr=='home'||wide())drawHome()},function(on){H.online=on;if(scr=='home'||wide())$('hst').textContent=on?S.name:'bağlanıyor…'});
 heartbeat()}
function webNotify(c){if(!('Notification' in window)||Notification.permission!='granted')return;var o={body:preview(c),icon:'icon-192.png',tag:c.cid};
 try{var n=new Notification(c.n||'Elçi',o);n.onclick=function(){window.focus();gotoCid(c.cid);n.close()}}
 catch(e){if(navigator.serviceWorker)navigator.serviceWorker.ready.then(function(r){o.data={cid:c.cid};r.showNotification(c.n||'Elçi',o)})}}
function heartbeat(){clearInterval(hb);if(!S.uid)return;var f=function(){if(VIS)db('PATCH','users/'+S.uid,{t:SV})};f();hb=setInterval(f,60000)}
function preview(c){return c.k=='a'?'Sesli mesaj'+(c.d?' ('+mmss(c.d)+')':''):c.k=='i'?(c.l?'Fotoğraf: '+c.l:'Fotoğraf'):(c.l||'')}
function drawHome(){var L=$('clist'),h=[],un=0;for(var j=0;j<H.items.length;j++)un+=H.items[j].c>0?1:0;if(WEB)D.title=(un?'('+un+') ':'')+'Elçi';
 $('hst').textContent=H.online?S.name:'bağlanıyor…';
 if(!H.items.length)h.push('<div class="empty"><img src="logo.svg" alt=""><b>Henüz sohbetin yok</b><br>Sağ alttaki düğmeye dokun,<br>arkadaşını adı veya numarasıyla bul.</div>');
 for(var i=0;i<H.items.length;i++){var c=H.items[i];
  var mine=c.f==S.uid,ico=c.k=='a'?ic(P.mic,16):c.k=='i'?ic(P.photo,16):'',tk=mine?ticks(c.i,c.cid,16):'';
  h.push('<div class="it'+(c.c>0?' new':'')+(CH&&CH.cid==c.cid?' cur':'')+'" data-cid="'+esc(c.cid)+'">'+avatar(c.n,c.o)+'<div class="cb"><div class="r1"><b>'+esc(c.n)+'</b><small>'+(c.t?short(c.t):'')+'</small></div><div class="r2"><span>'+tk+ico+'<em>'+esc(preview(c))+'</em></span>'+(c.c>0?'<i class="bd">'+(c.c>99?'99+':c.c)+'</i>':'')+'</div></div></div>')}
 L.innerHTML=h.join('')}
function itemOf(cid){for(var i=0;i<H.items.length;i++)if(H.items[i].cid==cid)return H.items[i];return null}
$('clist').addEventListener('click',function(e){if(wasLong(this))return;var r=e.target.closest('.it');if(!r)return;var c=itemOf(r.getAttribute('data-cid'));if(c)openChat(c.o,c.n)});
longPress($('clist'),'.it',function(r){var c=itemOf(r.getAttribute('data-cid'));if(!c)return;
 menu(c.n,[{t:'Sohbeti aç',f:function(){openChat(c.o,c.n)}},{t:'Listeden kaldır',red:true,f:function(){confirmBox(c.n+' sohbeti listeden kaldırılsın mı? (Mesajlar silinmez)','Kaldır',function(){db('DELETE','uchats/'+S.uid+'/'+c.cid)})}}])});
$('newc').onclick=$('hfind').onclick=function(){goFind()};
$('hmenu').onclick=function(){menu('',[{t:'Yeni sohbet',f:goFind},{t:'Profilim',f:profile},{t:'Bildirim ayarları',f:function(){notifHelp(true)}},{t:'Hakkında',f:about},{t:'Gizlilik',f:privacy},
 {t:'Çıkış yap',red:true,f:function(){confirmBox('Çıkış yapılsın mı?','Çıkış yap',function(){logout()})}}])};
function profile(){menu(S.name+' · '+(S.ph?maskPhone(S.ph):''),[
 {t:'Adımı değiştir',f:function(){ask('Yeni adın',S.name,function(n){n=n.replace(/\s+/g,' ').trim();if(n.length<2||n.length>40)return toast('Geçersiz ad');
  db('PATCH','users/'+S.uid,{n:n,k:fold(n)},function(e){if(e)return toast('Kaydedilemedi');S.name=n;LS.setItem('nm',n);nat('setSession',S.uid,S.rt,S.name);toast('Adın güncellendi');drawHome()})})}},
 {t:'Hesabı sil',red:true,f:function(){confirmBox('Hesabın ve sohbet listen kalıcı olarak silinsin mi?','Hesabı sil',deleteAccount)}}])}
function deleteAccount(){busy(true);var o={};o['users/'+S.uid]=null;o['uchats/'+S.uid]=null;o['blocks/'+S.uid]=null;if(S.ph)o['phones/'+S.ph]=null;
 db('PATCH','',o,function(e){if(e){busy(false);return toast('Silinemedi ('+e+')')}
  token(function(t){xhr('POST',IDT+'delete?key='+C.API_KEY,{idToken:t},function(){busy(false);LS.removeItem('wasUser');toast('Hesabın silindi');logout(true)},'application/json')})})}
function logout(quiet){closeChat();if(H.st)H.st.close();H.st=null;clearInterval(hb);H.items=[];nat('clearSession');
 ['uid','rt','nm','ph','nt'].forEach(function(k){LS.removeItem(k)});S={uid:null,rt:null,tok:null,exp:0,name:'',ph:''};
 AU.reg=!LS.getItem('wasUser');goAuth()}

/* ================= Kişi bul ================= */
var F={q:'',res:[],tm:0,n:0,msg:''};
function goFind(){show('find');F.q='';F.res=[];F.msg='';$('q').value='';drawFind();setTimeout(function(){$('q').focus()},60)}
function drawFind(){var h=[],i;
 for(i=0;i<F.res.length;i++){var u=F.res[i];h.push('<div class="it" data-i="'+i+'">'+avatar(u.n,u.uid)+'<div class="cb"><div class="r1"><b>'+esc(u.n)+'</b></div><div class="r2"><span>'+esc(u.p||'')+'</span></div></div></div>')}
 if(!F.res.length)h.push('<p class="hint">'+esc(F.msg||'Arkadaşının adını ya da telefon numarasını yaz.')+'</p>');
 $('rlist').innerHTML=h.join('')}
function search(q){q=q.trim();var n=++F.n;F.q=q;var ph=/^[+\d][\d\s()-]{6,}$/.test(q)?normPhone(q):'';
 if(!q){F.res=[];F.msg='';return drawFind()}
 if(ph){F.msg='Aranıyor…';F.res=[];drawFind();
  db('GET','phones/'+ph,null,function(e,uid){if(n!=F.n)return;
   if(e||!uid){F.res=[];F.msg=e?'Bağlantı hatası':'Bu numarayla kayıtlı kullanıcı yok.';return drawFind()}
   db('GET','users/'+uid,null,function(e2,u){if(n!=F.n)return;F.res=(!e2&&u&&uid!=S.uid)?[{uid:uid,n:u.n,p:u.p}]:[];F.msg=uid==S.uid?'Bu senin numaran.':'Bulunamadı';drawFind()})})}
 else{var k=fold(q);if(k.length<2){F.res=[];F.msg='En az 2 harf yaz';return drawFind()}
  F.msg='Aranıyor…';F.res=[];drawFind();
  db('GET','users',null,function(e,d){if(n!=F.n)return;var r=[];
   for(var id in d||{})if(id!=S.uid&&d[id]&&d[id].n)r.push({uid:id,n:d[id].n,p:d[id].p});
   r.sort(function(a,b){return fold(a.n)<fold(b.n)?-1:1});
   F.res=r;F.msg=e?'Bağlantı hatası':'Bu isimde kullanıcı bulunamadı';drawFind()},
   '&orderBy='+encodeURIComponent('"k"')+'&startAt='+encodeURIComponent(JSON.stringify(k))+'&endAt='+encodeURIComponent(JSON.stringify(k+''))+'&limitToFirst=20')}}
$('q').addEventListener('input',function(){clearTimeout(F.tm);var v=$('q').value;F.tm=setTimeout(function(){search(v)},600)});
$('q').addEventListener('keydown',function(e){if(e.key=='Enter'){e.preventDefault();clearTimeout(F.tm);search($('q').value);blurAll()}});
$('rlist').addEventListener('click',function(e){var r=e.target.closest('.it');if(!r)return;var u=F.res[+r.getAttribute('data-i')];if(u)openChat(u.uid,u.n)});
$('s-find').querySelector('.back').onclick=function(){goHome()};

/* ================= Sohbet ================= */
var CH=null,rec=null,playing=null,cache={},recT=0;
function openChat(o,n){if(!o||o==S.uid)return;closeChat();
 CH={o:o,n:n||'',cid:cidOf(S.uid,o),msgs:{},order:[],known:{},limit:40,pend:[],peer:{},s:{},blocked:false,unreadFrom:null,first:true,jump:true,stick:true};
 show('chat');if(wide())drawHome();$('txt').value='';txtSize();$('av').outerHTML=avatar(n,o,' id="av"');nat('setActive',CH.cid);
 drawChat();
 CH.ms=msgStream();
 CH.ss=stream('chats/'+CH.cid+'/s','',function(t){if(!CH)return;CH.s=t||{};if(scr=='chat')drawChat()});
 peerPoll();CH.pt=setInterval(peerPoll,40000);
 db('GET','blocks/'+S.uid+'/'+o,null,function(e,v){if(CH&&CH.o==o)CH.blocked=!!v})}
function msgStream(){var c=CH;
 return stream('chats/'+c.cid+'/msgs','&orderBy='+encodeURIComponent('"$key"')+'&limitToLast='+c.limit,function(tree){
  if(CH!==c)return;c.msgs=tree||{};var ord=Object.keys(c.msgs).sort(),neu=[],i;
  for(i=0;i<ord.length;i++){var id=ord[i],m=c.msgs[id];m.id=id;if(!c.known[id]){c.known[id]=1;if(!c.first)neu.push(m)}}
  c.order=ord;
  c.pend=c.pend.filter(function(p){for(var j=0;j<ord.length;j++){var m=c.msgs[ord[j]];if(m.f==S.uid&&m.t==p.t)return false}return true});
  if(c.first){c.first=false;var rd=(c.s[S.uid]&&c.s[S.uid].r)||LS.getItem('rd_'+c.cid)||'';
   for(i=0;i<ord.length;i++)if(c.msgs[ord[i]].f!=S.uid&&ord[i]>rd){c.unreadFrom=i>0?ord[i]:null;break}}
  for(i=0;i<neu.length;i++)if(neu[i].f!=S.uid&&VIS)vib(80);
  if(playing&&!c.msgs[playing.id])stopPlay();
  markRead();if(scr=='chat')drawChat()},function(on){c.online=on;if(CH===c&&scr=='chat')drawHead()})}
function closeChat(){if(!CH)return;stopRec(false);stopPlay();if(CH.ms)CH.ms.close();if(CH.ss)CH.ss.close();clearInterval(CH.pt);CH=null}
function peerPoll(){var c=CH;if(!c)return;db('GET','users/'+c.o,null,function(e,u){if(CH!==c||e)return;
 if(!u){c.gone=true}else{c.peer=u;if(u.n&&u.n!=c.n){c.n=u.n;db('PATCH','uchats/'+S.uid+'/'+c.cid,{n:u.n})}}
 if(scr=='chat')drawHead()})}
function markRead(){var c=CH;if(!c||!VIS||!c.order.length)return;var last=c.order[c.order.length-1];
 if(c.readSent==last)return;c.readSent=last;LS.setItem('rd_'+c.cid,last);
 var o={};o['chats/'+c.cid+'/s/'+S.uid]={r:last,d:last};o['uchats/'+S.uid+'/'+c.cid+'/c']=0;db('PATCH','',o)}
function peerStatus(){var c=CH;if(!c.online)return 'bağlanıyor…';if(c.gone)return 'hesap silinmiş';
 var t=c.peer&&c.peer.t;if(!t)return c.peer&&c.peer.p||'';
 if(Date.now()-t<120000)return 'çevrimiçi';
 var n=dago(t);return 'son görülme '+(n==0?'bugün ':n==1?'dün ':short(t)+' ')+hm(t)}
function drawHead(){$('title').textContent=CH.n;$('st').textContent=peerStatus()}
function ticks(id,cid,sz){sz=sz||16;var s=CH&&CH.cid==cid?CH.s[CH.o]:null;
 if(!id)return ic(P.tick,sz).replace('<svg','<svg class="tk"');
 if(s&&s.r&&s.r>=id)return ic(P.ticks,sz).replace('<svg','<svg class="tk rd"');
 if(s&&s.d&&s.d>=id)return ic(P.ticks,sz).replace('<svg','<svg class="tk"');
 return ic(P.tick,sz).replace('<svg','<svg class="tk"')}
function wave(m){var w=[],i;if(m.w&&/^[0-9]+$/.test(m.w)){for(i=0;i<m.w.length;i++)w.push(+m.w.charAt(i));return w}
 var h=hash(m.id||'x');for(i=0;i<24;i++){h=(h*1103515245+12345)&0x7fffffff;w.push(2+h%7)}return w}
function bubble(m,cont){var mine=m.f==S.uid,h='<div class="row '+(mine?'me':'you')+(cont?' cont':'')+(m.pending?' pd':'')+'" data-id="'+esc(m.id)+'"><div class="bb">';
 var meta='<span class="meta">'+hm(m.t)+(mine?(m.pending?ic(P.clock,14).replace('<svg','<svg class="tk"'):ticks(m.id,CH.cid,16)):'')+'</span>';
 if(m.k=='a'){var p=playing&&playing.id==m.id,w=wave(m),pr=p?playing.pr:0,bars='';
  for(var i=0;i<w.length;i++)bars+='<b style="height:'+(5+w[i]*2.5)+'px"'+(p&&i/w.length<pr?' class="on"':'')+'></b>';
  h+='<div class="vc"><span class="pl">'+ic(p&&!playing.paused?P.pause:P.play,24)+'</span><span class="wv" data-id="'+esc(m.id)+'">'+bars+'</span></div><div class="vm"><span class="dur">'+mmss(p?playing.cur:m.x)+'</span>'+meta+'</div>'}
 else if(m.k=='i'){var src=cache[m.id]||thumb(m);
  h+='<div class="ph'+(cache[m.id]?'':' blur')+'">'+(src?'<img src="'+src+'" alt="">':'')+(cache[m.id]||m.pending?'':'<span class="ic">'+ic(P.down,28)+'</span>')+(m.x?'':meta)+'</div>'+(m.x?'<div class="cap tx">'+esc(m.x)+meta+'</div>':'')}
 else h+='<span class="tx">'+esc(m.x)+'</span>'+meta;
 return h+'</div></div>'}
var thc={};
function thumb(m){if(!m.th)return '';var k=m.id+'|'+m.th.length;if(!thc[k])try{thc[k]=URL.createObjectURL(b64blob(m.th,'image/jpeg'))}catch(e){return ''}return thc[k]}
function drawChat(){if(!CH)return;drawHead();var c=CH,L=$('list'),h=[],last='',prevF=null;
 var fromBottom=L.scrollHeight-L.scrollTop;
 if(c.order.length>=c.limit)h.push('<div class="more"><button>Eski mesajları göster</button></div>');
 if(!c.order.length&&!c.pend.length)h.push('<div class="day"><span>Mesajlar yalnızca ikinizin erişebildiği alanda saklanır.</span></div>');
 for(var i=0;i<c.order.length;i++){var m=c.msgs[c.order[i]],dk=dkey(m.t);
  if(dk!=last){h.push('<div class="day"><span>'+dlabel(m.t)+'</span></div>');last=dk;prevF=null}
  if(c.unreadFrom==m.id)h.push('<div class="unr">OKUNMAMIŞ MESAJLAR</div>');
  h.push(bubble(m,prevF==m.f));prevF=m.f}
 for(i=0;i<c.pend.length;i++)h.push(bubble(c.pend[i],prevF==S.uid));
 L.innerHTML=h.join('');
 if(c.jump&&c.order.length){c.jump=false;var u=L.querySelector('.unr');if(u){L.scrollTop=u.offsetTop-80;c.stick=false}else{L.scrollTop=L.scrollHeight;c.stick=true}}
 else if(c.stick)L.scrollTop=L.scrollHeight;
 else L.scrollTop=L.scrollHeight-fromBottom;
 drawBar()}
function drawBar(){$('recui').className=rec?'':'hide';$('inp').className=rec?'hide':'';
 $('fab').innerHTML=ic(rec||$('txt').value.trim()?P.send:P.mic,26)}
function txtSize(){var t=$('txt');t.style.height='44px';t.style.height=Math.min(132,Math.max(44,t.scrollHeight))+'px'}
$('list').addEventListener('scroll',function(){if(CH)CH.stick=this.scrollHeight-this.scrollTop-this.clientHeight<80});
$('list').addEventListener('load',function(){if(CH&&CH.stick)this.scrollTop=this.scrollHeight},true);
$('list').addEventListener('click',function(e){if(!CH||wasLong(this))return;
 if(e.target.closest('.more'))return loadMore();
 var r=e.target.closest('.row');if(!r)return;var id=r.getAttribute('data-id'),m=CH.msgs[id];if(!m)return;
 if(m.k=='a'&&e.target.closest('.vc,.vm'))openMsg(id);else if(m.k=='i'&&e.target.closest('.ph'))openMsg(id)});
longPress($('list'),'.row',function(r){var c=CH;if(!c)return;var m=c.msgs[r.getAttribute('data-id')];if(!m)return;
 r.className+=' hl';var it=[];
 if(m.k=='x'||(m.k=='i'&&m.x))it.push({t:'Metni kopyala',f:function(){copy(m.x)}});
 if(m.k=='a')it.push({t:'Oynat',f:function(){openMsg(m.id)}});
 if(m.k=='i')it.push({t:'Fotoğrafı aç',f:function(){openMsg(m.id)}},{t:'Galeriye kaydet',f:function(){media(m.id,function(){saveImg(m.id)})}});
 if(m.f==S.uid)it.push({t:'Herkesten sil',red:true,f:function(){confirmBox('Mesaj iki taraftan da silinsin mi?','Sil',function(){delMsg(m.id)})}});
 menu(hm(m.t)+' · '+(m.f==S.uid?'Sen':c.n),it);
 var clr=function(){r.className=r.className.replace(' hl','')};setTimeout(function(){if(!MN)clr();else{var iv=setInterval(function(){if(!MN){clr();clearInterval(iv)}},200)}},50)});
function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast('Kopyalandı')},fb);else fb();
 function fb(){var a=D.createElement('textarea');a.value=t;D.body.appendChild(a);a.select();try{D.execCommand('copy');toast('Kopyalandı')}catch(e){}a.remove()}}
function loadMore(){var c=CH;c.limit+=40;c.ms.close();c.first=false;c.stick=false;c.ms=msgStream();toast('Eski mesajlar yükleniyor…')}
$('s-chat').querySelector('.back').onclick=function(){goHome()};
$('cmenu').onclick=function(){var c=CH;if(!c)return;
 menu(c.n,[{t:'Galeriden fotoğraf',f:function(){$('gal').click()}},{t:'Kamera ile çek',f:camOpen},
  {t:'Kişi bilgisi',f:contactInfo},
  c.blocked?{t:'Engeli kaldır',f:function(){block(false)}}:{t:'Engelle',red:true,f:function(){confirmBox(c.n+' engellensin mi? Sana mesaj gönderemez.','Engelle',function(){block(true)})}}])};
$('hdt').addEventListener('click',function(){if(CH)contactInfo()});
function contactInfo(){var c=CH;page(c.n,'<div class="ab">'+avatar(c.n,c.o)+'<h2>'+esc(c.n)+'</h2><small>'+esc(c.peer.p||'')+'</small></div><p style="text-align:center">'+esc(peerStatus())+'</p>')}
function block(on){var c=CH;db(on?'PUT':'DELETE','blocks/'+S.uid+'/'+c.o,on?true:null,function(e){if(e)return toast('Hata ('+e+')');c.blocked=on;toast(on?'Engellendi':'Engel kaldırıldı')})}
function delMsg(id){var c=CH,o={};o['chats/'+c.cid+'/msgs/'+id]=null;if(c.msgs[id]&&c.msgs[id].m)o['chats/'+c.cid+'/media/'+id]=null;
 db('PATCH','',o,function(e){if(e)toast('Silinemedi ('+e+')')})}

/* ---- Gönderme ---- */
function post(k,x,extra,b64,blob){var c=CH;if(!c)return;var m={f:S.uid,t:Date.now(),k:k,x:x},i;
 for(i in extra||{})m[i]=extra[i];
 var p={};for(i in m)p[i]=m[i];p.id='~'+m.t;p.pending=true;c.pend.push(p);c.unreadFrom=null;c.stick=true;drawChat();
 function done(e){c.pend=c.pend.filter(function(q){return q!==p});if(e)toast(e==401||e==403?'Gönderilemedi (engellenmiş olabilirsin)':'Gönderilemedi, bağlantını kontrol et'+(e>0?' ('+e+')':''),3000);if(CH===c)drawChat()}
 function after(id){var u={},pre=k=='x'?x.slice(0,60):(x||'');
  u['uchats/'+S.uid+'/'+c.cid]={o:c.o,n:c.n,l:pre,k:k,d:k=='a'?x:0,t:SV,f:S.uid,i:id,c:0};
  var b='uchats/'+c.o+'/'+c.cid+'/';u[b+'o']=S.uid;u[b+'n']=S.name;u[b+'l']=pre;u[b+'k']=k;u[b+'d']=k=='a'?x:0;u[b+'t']=SV;u[b+'f']=S.uid;u[b+'i']=id;u[b+'c']={'.sv':{increment:1}};
  db('PATCH','',u,function(e){if(e){u[b+'c']=1;db('PATCH','',u)}})}
 if(!b64)return db('POST','chats/'+c.cid+'/msgs',m,function(e,d){done(e);if(!e&&d)after(d.name)});
 db('POST','chats/'+c.cid+'/media',JSON.stringify(b64),function(e,d){if(e||!d)return done(e||-1);
  if(blob&&!(WEB&&k=='a'&&!canPlay(blob.type+'; codecs="opus"')))cache[d.name]=URL.createObjectURL(blob);
  db('PUT','chats/'+c.cid+'/msgs/'+d.name,m,function(e2){done(e2);if(!e2)after(d.name)})})}
$('fab').onclick=function(){if(!CH)return;if(rec)return stopRec(true);
 var t=$('txt').value.trim();if(t){if(t.length>2000)t=t.slice(0,2000);post('x',t);$('txt').value='';txtSize();drawBar();$('txt').focus()}else startRec()};
$('txt').addEventListener('input',function(){txtSize();drawBar()});
$('txt').addEventListener('focus',function(){if(CH){CH.stick=true;setTimeout(function(){var L=$('list');L.scrollTop=L.scrollHeight},300)}});
$('rdel').onclick=function(){stopRec(false)};

/* ---- Sesli mesaj ---- */
function recMime(){var a=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/webm'];for(var i=0;i<a.length;i++)if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(a[i]))return a[i];return ''}
function startRecOpus(){var md=navigator.mediaDevices;if(!md||!window.Recorder)return toast('Mikrofon desteklenmiyor');
 if(rec)return;stopPlay();var AC=window.AudioContext||window.webkitAudioContext,ac;try{ac=new AC()}catch(e){return toast('Mikrofon desteklenmiyor')}
 rec={wait:1};drawBar();
 md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){
  if(!rec||!rec.wait||!CH){s.getTracks().forEach(function(t){t.stop()});try{ac.close()}catch(e){}rec=null;drawBar();return}
  if(ac.resume)ac.resume();
  var src=ac.createMediaStreamSource(s),an=ac.createAnalyser();an.fftSize=256;src.connect(an);
  var r=new Recorder({sourceNode:src,encoderPath:'encoderWorker.min.js',numberOfChannels:1,encoderApplication:2048,encoderBitRate:32000,encoderSampleRate:48000});
  var o={r:r,s:s,ac:ac,an:an,buf:new Uint8Array(256),t0:Date.now(),ok:false,lv:[]};rec=o;
  var end=function(){s.getTracks().forEach(function(t){t.stop()});clearInterval(recT);try{ac.close()}catch(e){}if(rec===o)rec=null;if(scr=='chat')drawBar()};
  r.ondataavailable=function(ab){end();if(o.ok&&o.dur>0&&ab&&ab.byteLength){var b=new Blob([ab],{type:'audio/ogg'}),g=new FileReader();
   g.onload=function(){post('a',o.dur,{m:'audio/ogg',w:packWave(o.lv)},g.result.split(',')[1],b)};g.readAsDataURL(b)}};
  r.start().then(function(){o.t0=Date.now();vib(40);drawBar();recTick();recT=setInterval(recTick,120)},function(){end();toast('Kayıt başlatılamadı')})
 },function(){try{ac.close()}catch(e){}rec=null;drawBar();toast('Mikrofon izni verilmedi',3000)})}
function startRec(){if(NEEDOPUS)return startRecOpus();var md=navigator.mediaDevices;if(!md||!window.MediaRecorder)return toast('Mikrofon desteklenmiyor');
 if(rec)return;stopPlay();rec={wait:1};drawBar();
 md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){
  if(!rec||!rec.wait||!CH){s.getTracks().forEach(function(t){t.stop()});rec=null;drawBar();return}
  var ch=[],mt=recMime(),opt={audioBitsPerSecond:32000},r;if(mt)opt.mimeType=mt;
  try{r=new MediaRecorder(s,opt)}catch(e){r=new MediaRecorder(s)}
  var o={r:r,s:s,t0:Date.now(),ok:false,lv:[]};rec=o;
  try{var AC=window.AudioContext||window.webkitAudioContext;o.ac=new AC();var an=o.ac.createAnalyser();an.fftSize=256;o.ac.createMediaStreamSource(s).connect(an);o.an=an;o.buf=new Uint8Array(an.fftSize)}catch(e){}
  r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
  r.onstop=function(){s.getTracks().forEach(function(t){t.stop()});clearInterval(recT);if(o.ac&&o.ac.close)try{o.ac.close()}catch(e){}
   rec=null;if(scr=='chat')drawBar();
   if(o.ok&&o.dur>0&&ch.length){var ty=String(ch[0].type||r.mimeType||'audio/webm').split(';')[0],b=new Blob(ch,{type:ty}),f=new FileReader();
    f.onload=function(){var ogg=null;try{if(ty=='audio/webm'&&window.webm2ogg)ogg=webm2ogg(new Uint8Array(f.result))}catch(e){ogg=null}
     if(ogg){ty='audio/ogg';b=new Blob([ogg],{type:ty})}
     var g=new FileReader();g.onload=function(){post('a',o.dur,{m:ty,w:packWave(o.lv)},g.result.split(',')[1],b)};g.readAsDataURL(b)};
    f.readAsArrayBuffer(b)}};
  r.start(1000);vib(40);drawBar();recTick();recT=setInterval(recTick,120)
 },function(){rec=null;drawBar();toast('Mikrofon izni verilmedi',3000)})}
function recTick(){var o=rec;if(!o||!o.r)return;var s=(Date.now()-o.t0)/1000,lv=0.15,i;
 if(o.an){o.an.getByteTimeDomainData(o.buf);var mx=0;for(i=0;i<o.buf.length;i++){var v=Math.abs(o.buf[i]-128);if(v>mx)mx=v}lv=Math.min(1,mx/70)}
 o.lv.push(lv);$('sec').textContent=mmss(s);
 var h='',a=o.lv.slice(-40);for(i=0;i<a.length;i++)h+='<b style="height:'+(3+a[i]*26)+'px"></b>';$('recwv').innerHTML=h;
 if(s>=(C.MAX_REC||120))stopRec(true)}
function packWave(lv){var n=24,out='',mx=0.05,v=[],i;if(!lv.length)return '';
 for(i=0;i<n;i++){var a=Math.floor(i*lv.length/n),b=Math.max(a+1,Math.floor((i+1)*lv.length/n)),s=0;for(var j=a;j<b&&j<lv.length;j++)s=Math.max(s,lv[j]);v.push(s);if(s>mx)mx=s}
 for(i=0;i<n;i++)out+=Math.min(9,Math.round(v[i]/mx*9));return out}
function stopRec(ok){var o=rec;if(!o)return;if(o.wait){rec=null;drawBar();return}if(o.stopping)return;o.stopping=1;o.ok=ok;o.dur=Math.round((Date.now()-o.t0)/1000);if(o.dur<1&&ok){o.ok=false;toast('Çok kısa')}
 try{o.r.stop()}catch(e){rec=null;drawBar()}}

/* ---- Oynatma ---- */
function stopPlay(){if(playing){try{playing.a.pause()}catch(e){}playing=null}}
function updProg(){if(!playing||scr!='chat')return;var el=D.querySelector('.wv[data-id="'+playing.id+'"]');if(!el)return;
 var bs=el.getElementsByTagName('b');for(var i=0;i<bs.length;i++)bs[i].className=i/bs.length<playing.pr?'on':'';
 var d=el.parentNode.parentNode.querySelector('.dur');if(d)d.textContent=mmss(playing.cur)}
function openMsg(id){var m=CH.msgs[id];if(!m)return;
 if(m.k=='a'){if(playing&&playing.id==id){if(playing.paused){playing.a.play();playing.paused=false}else{playing.a.pause();playing.paused=true}return drawChat()}
  stopPlay();media(id,function(u){var a=new Audio(u),p={id:id,a:a,pr:0,cur:0,paused:false};playing=p;
   a.ontimeupdate=function(){if(playing!==p)return;p.cur=a.currentTime;p.pr=a.duration&&isFinite(a.duration)?a.currentTime/a.duration:a.currentTime/(m.x||1);updProg()};
   a.onended=function(){if(playing===p){playing=null;drawChat()}};
   a.onerror=function(){if(playing===p){playing=null;toast('Bu ses dosyası oynatılamadı');drawChat()}};
   var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});drawChat()})}
 else if(m.k=='i')media(id,function(u){$('big').src=u;$('view').className='ov';$('view').setAttribute('data-id',id);ovl='view';blurAll();drawChat()})}
function media(id,cb){if(cache[id])return cb(cache[id]);var c=CH,m=c.msgs[id];toast('İndiriliyor…',8000);
 db('GET','chats/'+c.cid+'/media/'+id,null,function(e,d){if(e||!d)return toast('Dosya alınamadı'+(e?' ('+e+')':''));
  $('toast').style.display='none';var mt=m.m||'application/octet-stream';
  if(WEB&&m.k=='a'&&/ogg|webm/.test(mt)){var bytes=b64bytes(d);
   if(/webm/.test(mt)&&!canPlay('audio/webm; codecs="opus"')){var og=null;try{og=webm2ogg(bytes)}catch(e){}if(og){bytes=og;mt='audio/ogg'}}
   if(/ogg/.test(mt)&&!canPlay('audio/ogg; codecs="opus"'))return oggToWav(bytes,function(w){if(!w)return toast('Bu ses dosyası oynatılamadı');cache[id]=URL.createObjectURL(w);cb(cache[id])});
   cache[id]=URL.createObjectURL(new Blob([bytes],{type:mt}));return cb(cache[id])}
  cache[id]=URL.createObjectURL(b64blob(d,mt));cb(cache[id])})}
function b64bytes(b64){var s=atob(b64),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function oggToWav(bytes,cb){var w,bufs=[],done=false;try{w=new Worker('decoderWorker.min.js')}catch(e){return cb(null)}
 var to=setTimeout(function(){if(!done){done=true;w.terminate();cb(null)}},20000);
 w.onerror=function(){if(!done){done=true;clearTimeout(to);w.terminate();cb(null)}};
 w.onmessage=function(e){if(done)return;if(e.data!==null){bufs.push(e.data);return}done=true;clearTimeout(to);w.terminate();
  var n=0,i,j,k;for(i=0;i<bufs.length;i++)n+=bufs[i][0].length;var half=Math.floor(n/2),pcm=new Int16Array(half),p=0,acc=0,cnt=0;
  for(i=0;i<bufs.length;i++){var chs=bufs[i],len=chs[0].length;for(j=0;j<len;j++){var v=0;for(k=0;k<chs.length;k++)v+=chs[k][j];acc+=v/chs.length;cnt++;
   if(cnt==2){var x=Math.max(-1,Math.min(1,acc/2));if(p<half)pcm[p++]=x*32767;acc=0;cnt=0}}}
  var hd=new DataView(new ArrayBuffer(44)),sr=24000,str=function(o,t){for(var q=0;q<t.length;q++)hd.setUint8(o+q,t.charCodeAt(q))};
  str(0,'RIFF');hd.setUint32(4,36+half*2,true);str(8,'WAVEfmt ');hd.setUint32(16,16,true);hd.setUint16(20,1,true);hd.setUint16(22,1,true);hd.setUint32(24,sr,true);hd.setUint32(28,sr*2,true);hd.setUint16(32,2,true);hd.setUint16(34,16,true);str(36,'data');hd.setUint32(40,half*2,true);
  cb(new Blob([hd.buffer,pcm.buffer],{type:'audio/wav'}))};
 w.postMessage({command:'init',decoderSampleRate:48000,outputBufferSampleRate:48000});
 w.postMessage({command:'decode',pages:bytes});w.postMessage({command:'done'})}
function closeView(){$('view').className='ov hide';ovl=null}
$('vclose').onclick=closeView;
$('vsave').onclick=function(){saveImg($('view').getAttribute('data-id'))};
function saveImg(id){if(!cache[id])return;if(WEB){var a=D.createElement('a');a.href=cache[id];a.download='elci_'+Date.now()+'.jpg';D.body.appendChild(a);a.click();a.remove();return}
 var x=new XMLHttpRequest();x.open('GET',cache[id]);x.responseType='blob';
 x.onload=function(){var f=new FileReader();f.onload=function(){var r=nat('saveImage',f.result.split(',')[1]);
  toast(r=='ok'?'Galeriye kaydedildi':r=='perm'?'İzin verip tekrar dene':'Kaydedilemedi')};f.readAsDataURL(x.response)};x.send()}

/* ---- Fotoğraf ---- */
$('bgal').onclick=function(){$('gal').click()};
$('gal').onchange=function(){var f=this.files&&this.files[0];this.value='';if(f)shrink(f)};
$('bcam').onclick=camOpen;
var CAM={s:null,face:'environment'};
function camOpen(){var md=navigator.mediaDevices;if(!md)return toast('Kamera desteklenmiyor');
 stopPlay();blurAll();$('camv').className='ov';ovl='cam';camStart()}
function camStart(){camStop(true);navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:CAM.face},width:{ideal:1920},height:{ideal:1440}},audio:false}).then(function(s){
  if(ovl!='cam'){s.getTracks().forEach(function(t){t.stop()});return}CAM.s=s;var v=$('vid');v.srcObject=s;var p=v.play();if(p&&p.catch)p.catch(function(){})},
 function(){camClose();toast('Kamera izni verilmedi',3000)})}
function camStop(keep){if(CAM.s){CAM.s.getTracks().forEach(function(t){t.stop()});CAM.s=null}if(!keep)$('vid').srcObject=null}
function camClose(){camStop();$('camv').className='ov hide';ovl=null}
$('cclose').onclick=camClose;
$('cflip').onclick=function(){CAM.face=CAM.face=='environment'?'user':'environment';camStart()};
$('shut').onclick=function(){var v=$('vid');if(!CAM.s||!v.videoWidth)return;var c=D.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;
 var g=c.getContext('2d');if(CAM.face=='user'){g.translate(c.width,0);g.scale(-1,1)}g.drawImage(v,0,0);vib(30);camClose();
 c.toBlob(function(b){if(b)shrink(b)},'image/jpeg',.92)};
function shrink(b){if(!CH)return;var i=new Image(),u=URL.createObjectURL(b);
 i.onload=function(){function cv(max,q){var s=Math.min(1,max/Math.max(i.width,i.height)),c=D.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q).split(',')[1]}
  var full=cv(C.PHOTO_PX||1024,.72),th=cv(96,.5);URL.revokeObjectURL(u);
  if(full.length>1100000)full=cv(800,.6);
  var cap=$('txt').value.trim().slice(0,500);$('txt').value='';txtSize();
  post('i',cap,{m:'image/jpeg',th:th},full,b64blob(full,'image/jpeg'))};
 i.onerror=function(){toast('Fotoğraf okunamadı')};i.src=u}

/* ================= Geri tuşu / görünürlük (Android köprüsü) ================= */
window.elciBack=function(){
 if(!$('busy').classList.contains('hide'))return true;
 if(ovl=='menu'){closeMenu();return true}
 if(ovl=='view'){closeView();return true}
 if(ovl=='cam'){camClose();return true}
 if(ovl=='page'){closePage();return true}
 if(rec){stopRec(false);return true}
 if(scr=='chat'||scr=='find'){goHome();return true}
 return false};
D.addEventListener('keydown',function(e){if(e.key=='Escape'&&window.elciBack())e.preventDefault()});
$('txt').addEventListener('keydown',function(e){if(e.key=='Enter'&&!e.shiftKey&&WEB&&window.matchMedia&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('fab').click()}});
window.addEventListener('resize',function(){if(wide())drawHome()});
window.elciOpen=function(cid){if(S.uid&&cid)gotoCid(cid)};
function setVis(v){if(v==VIS)return;VIS=v;if(!S.uid||!scr||scr=='auth')return;
 if(WEB){if(v){heartbeat();markRead();if(scr=='home'||wide())drawHome()}else{stopRec(false);if(ovl=='cam')camClose()}return}
 if(!v){if(H.st){H.st.close();H.st=null}if(CH){CH.ms.close();CH.ss.close();CH.paused=true}clearInterval(hb);stopRec(false);if(ovl=='cam')camClose()}
 else{startHome();if(CH&&CH.paused){var c=CH;c.paused=false;c.readSent=null;c.ms=msgStream();c.ss=stream('chats/'+c.cid+'/s','',function(t){if(CH!==c)return;c.s=t||{};if(scr=='chat')drawChat()})}
  if(scr=='home')drawHome()}}
window.elciVis=setVis;
D.addEventListener('visibilitychange',function(){setVis(!D.hidden)});
function gotoCid(cid){var o=cid.replace(S.uid,'').replace('_','');if(!o||o==S.uid)return;if(CH&&CH.cid==cid)return;
 var it=itemOf(cid);if(ovl=='menu')closeMenu();if(ovl=='page')closePage();if(ovl=='view')closeView();openChat(o,it?it.n:'')}

/* ================= Başlat ================= */
(function(){var I={hfind:P.search,hmenu:P.dots,newc:P.chat,cmenu:P.dots,bgal:P.photo,bcam:P.cam,rdel:P.trash,vclose:P.close,vsave:P.down,cclose:P.close,cflip:P.flip};
 for(var k in I)$(k).innerHTML=ic(I[k],k=='newc'?28:24);
 var b=D.querySelectorAll('.back');for(var i=0;i<b.length;i++)b[i].innerHTML=ic(P.back,24)})();
function boot(){$('splash').style.display='none';if(NEEDOPUS)loadScript('recorder.min.js');
 if(WEB&&'serviceWorker' in navigator&&location.protocol=='https:'){try{navigator.serviceWorker.register('sw.js');navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.cid)gotoCid(e.data.cid)})}catch(e){}}
 if(S.uid&&S.rt){nat('setSession',S.uid,S.rt,S.name);goHome(true);var g=nat('pending');if(g)gotoCid(g)}
 else goAuth()}
setTimeout(boot,500);
})();
