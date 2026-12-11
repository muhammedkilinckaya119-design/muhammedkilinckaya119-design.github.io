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
var IDT=C.IDT||'https://identitytoolkit.googleapis.com/v1/accounts:',STS=C.STS||'https://securetoken.googleapis.com/v1/token?key=',DBQ=C.DB_Q||'';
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
 flip:'M12 6V3L8 7l4 4V8a4 4 0 0 1 4 4h2a6 6 0 0 0-6-6zm0 10a4 4 0 0 1-4-4H6a6 6 0 0 0 6 6v3l4-4-4-4v3z',
 clip:'M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6h-1.5z',
 file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z',
 group:'M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z',
 pin:'M16 9V4h1a1 1 0 0 0 0-2H7a1 1 0 0 0 0 2h1v5a3 3 0 0 1-3 3v2h6v7l1 1 1-1v-7h6v-2a3 3 0 0 1-3-3z',
 mute:'M16.5 12A4.5 4.5 0 0 0 14 8v2.2l2.5 2.5V12zM19 12c0 .9-.2 1.8-.5 2.6l1.5 1.5A8.8 8.8 0 0 0 21 12a9 9 0 0 0-7-8.8v2.1A7 7 0 0 1 19 12zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.7l4.3 4.3c-.7.5-1.4.9-2.3 1.2v2a9 9 0 0 0 3.7-1.8l2 2 1.3-1.3-9-9L4.3 3zM12 4 9.9 6.1 12 8.2V4z',
 crown:'M5 16 3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-1h14v1z'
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
function avatar(name,id,extra){var u=id&&picUrl(id);return '<div class="av'+(u?' pic':'')+'"'+(extra||'')+' style="background:'+AVC[hash(id||name||'?')%AVC.length]+'">'+(u?'<img src="'+u+'" alt="">':esc((String(name||'?').trim().charAt(0)||'?').toUpperCase()))+'</div>'}
/* Profil / grup fotoğrafları: pics/uid, gpics/gid (160px JPEG). Sürüm users/uid/v, groups/gid/v */
var PICU={},PCHK={};
function picUrl(id){if(PICU[id]===undefined){var b=LS.getItem('pic_'+id);PICU[id]='';if(b)try{PICU[id]=URL.createObjectURL(b64blob(b,'image/jpeg'))}catch(e){}}return PICU[id]}
function picSet(id,b64,v){if(PICU[id])try{URL.revokeObjectURL(PICU[id])}catch(e){}PICU[id]=undefined;
 try{if(b64){LS.setItem('pic_'+id,b64);LS.setItem('pv_'+id,v||1)}else{LS.removeItem('pic_'+id);LS.removeItem('pv_'+id)}}catch(e){}}
function picCheck(id,g,v){if(!id||!S.uid)return;if(v===undefined){if(PCHK[id])return;PCHK[id]=1;
  return db('GET',(g?'groups/':'users/')+id+'/v',null,function(e,d){if(!e)picCheck(id,g,d||0);else PCHK[id]=0})}
 PCHK[id]=1;var have=+LS.getItem('pv_'+id)||0;v=+v||0;if(v==have)return;
 if(!v){picSet(id,null);return redraw()}
 db('GET',(g?'gpics/':'pics/')+id,null,function(e,d){if(e)return;picSet(id,typeof d=='string'?d:null,v);redraw()})}
var rdT=0;function redraw(){clearTimeout(rdT);rdT=setTimeout(function(){if(scr=='home'||wide())drawHome();if(scr=='chat'&&CH){$('av').outerHTML=avatar(CH.n,CH.o,' id="av"');drawChat()}},80)}
/* Kare kırp + küçült (profil/grup fotoğrafı) */
function squarePic(file,cb){var i=new Image(),u=URL.createObjectURL(file);
 i.onload=function(){var s=Math.min(i.width,i.height),c=D.createElement('canvas');c.width=c.height=160;
  c.getContext('2d').drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,160,160);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',.75).split(',')[1])};
 i.onerror=function(){URL.revokeObjectURL(u);toast('Fotoğraf okunamadı')};i.src=u}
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

/* ---- 2.2: yerel tercihler (sabit, sessiz, gizlenen mesajlar, görünüm) ---- */
function jget(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function jset(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function inList(k,v){return jget(k,[]).indexOf(v)>=0}
function toggleList(k,v){var a=jget(k,[]),i=a.indexOf(v);if(i>=0)a.splice(i,1);else{a.push(v);if(a.length>500)a.shift()}jset(k,a);if(k=='mute')nat('setMute',JSON.stringify(a));return i<0}
function muted(cid){return inList('mute',cid)}
function pinned(cid){return inList('pins',cid)}
function hiddenMsg(cid,id){var c=LS.getItem('clr_'+cid);return !!(c&&id<=c)||inList('hd_'+cid,id)}
function spd(){return +LS.getItem('spd')||1}
/* Ses seviyesi 1-10 (3 = normal). Telefonun kendi sesi yetmediğinde sesli mesajları yükseltir; limitleyici cızırtıyı önler. */
var VOLG=[0.4,0.7,1,1.4,1.8,2.3,2.8,3.4,4,4.8],AC=null,AG=null;
function vol(){var v=+LS.getItem('vol');return v>=1&&v<=10?v:3}
function volRoute(a){var g=VOLG[vol()-1];if(g==1&&!AC)return;
 try{var K=window.AudioContext||window.webkitAudioContext;if(!K)return;
  if(!AC){AC=new K();AG=AC.createGain();var l=AC.createDynamicsCompressor();l.threshold.value=-2;l.knee.value=0;l.ratio.value=20;l.attack.value=0.002;l.release.value=0.2;AG.connect(l);l.connect(AC.destination)}
  AG.gain.value=g;if(AC.state=='suspended'&&AC.resume)AC.resume();if(!a._vr){AC.createMediaElementSource(a).connect(AG);a._vr=1}}catch(e){}}
/* Çalarken # tuşu sesi bir kademe yükseltir, * tuşu kısar (ekranda bir şey çıkmaz, ses kesilmez) */
function volStep(d){var n=Math.max(1,Math.min(10,vol()+d));LS.setItem('vol',n);if(playing)volRoute(playing.a);else if(AC)AG.gain.value=VOLG[n-1];}
function volMenu(back){var v=vol(),it=[];
 for(var i=1;i<=10;i++)(function(n){it.push({t:(n==v?'\u25cf ':'\u25cb ')+n+(n==1?' — en kısık':n==3?' — normal':n==10?' — en yüksek':''),f:function(){LS.setItem('vol',n);
  if(playing)volRoute(playing.a);else if(AC)AG.gain.value=VOLG[n-1];toast('Ses seviyesi: '+n+'/10',2000);if(back)back()}})})(i);
 menu('Ses seviyesi (şu an '+v+'/10)',it)}
function look(){var b=D.body,fs=LS.getItem('fs')||'1';b.className=b.className.replace(/\s*(dark|fs0|fs2)\b/g,'')+(LS.getItem('dark')=='1'?' dark':'')+(fs!='1'?' fs'+fs:'')}
function copyText(t){if(nat('copy',t)=='ok')return toast('Kopyalandı');copy(t)}
function nums(t){var r=[],m,re=/(\+?\d[\d \-().]{5,}\d)/g;t=String(t||'');while((m=re.exec(t))){var d=m[1].replace(/[^\d+]/g,'');if(d.length>=7&&d.length<=15&&r.indexOf(d)<0)r.push(d)}return r}
function links(t){return String(t||'').match(/https?:\/\/[^\s]+/g)||[]}
function qtext(m){return m.k=='a'?'Sesli mesaj'+(m.x?' ('+mmss(m.x)+')':''):m.k=='i'?'Fotoğraf'+(m.x?': '+m.x:''):m.k=='d'?'Dosya: '+(m.x||''):String(m.x||'')}
var EMO=['\ud83d\udc4d','\u2764\ufe0f','\ud83d\ude02','\ud83d\ude2e','\ud83d\ude22','\ud83d\ude4f'];
function dial(n){if(nat('dial',n)=='ok')return;location.href='tel:'+n}
function saveContact(n){if(nat('addContact',n)=='ok')return;copyText(n);toast('Numara kopyalandı; rehberine yapıştırabilirsin',3500)}
function openLink(u){if(nat('openUrl',u)=='ok')return;window.open(u,'_blank')}

/* ================= Ağ (Firebase REST) ================= */
function xhr(m,u,body,cb,type,tmo){var x=new XMLHttpRequest({mozSystem:true});x.open(m,u,true);x.timeout=tmo||60000;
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
function db(m,path,body,cb,q,tmo){cb=cb||noop;token(function(t){if(!t)return cb(401,null);xhr(m,DB+'/'+path+'.json?auth='+t+DBQ+(q||''),body,cb,null,tmo)})}
var SV={'.sv':'timestamp'};

/* Canlı akış (EventSource) */
function apply(o,path,val){var ps=path.split('/').filter(function(x){return x});if(!ps.length)return val==null?{}:val;
 if(!o||typeof o!='object')o={};var c=o;for(var i=0;i<ps.length-1;i++){if(!c[ps[i]]||typeof c[ps[i]]!='object')c[ps[i]]={};c=c[ps[i]]}
 if(val==null)delete c[ps[ps.length-1]];else c[ps[ps.length-1]]=val;return o}
function stream(path,q,onChange,onState,onCancel){var st={tree:{},closed:false,es:null,tm:0};
 function open(){token(function(t){if(st.closed)return;if(!t){st.tm=setTimeout(open,8000);return}
  var es=st.es=new EventSource(DB+'/'+path+'.json?auth='+t+DBQ+(q||''));
  es.onopen=function(){if(onState)onState(true)};
  es.onerror=function(){if(onState)onState(false);if(es.readyState===2&&!st.closed){S.exp=0;st.tm=setTimeout(open,5000)}};
  es.addEventListener('put',function(e){var p=JSON.parse(e.data);st.tree=apply(st.tree,p.path,p.data);onChange(st.tree,p)});
  es.addEventListener('patch',function(e){var p=JSON.parse(e.data);for(var k in p.data)st.tree=apply(st.tree,p.path+'/'+k,p.data[k]);onChange(st.tree,p)});
  es.addEventListener('auth_revoked',function(){es.close();S.exp=0;open()});
  es.addEventListener('cancel',function(){es.close();if(st.closed)return;if(onCancel){st.closed=true;onCancel()}else st.tm=setTimeout(open,15000)});
 })}
 st.close=function(){st.closed=true;clearTimeout(st.tm);if(st.es)st.es.close()};
 open();return st}

/* ================= Ekranlar ================= */
var scr=null,ovl=null,VIS=!D.hidden; // ovl: 'menu' | 'view' | 'page' | 'cam'
function show(id){var a=['auth','home','find','chat'];for(var i=0;i<a.length;i++)$('s-'+a[i]).className='scr'+(a[i]==id?'':' hide');scr=id;D.body.className=(id=='auth'?'':'in')+(WEB?' web':'')}

/* ---- Alt menü ---- */
var MN=null;
function menu(title,items){items=items.filter(function(x){return!!x});MN={items:items};blurAll();$('mt').textContent=title;$('mt').className=title?'':'hide';
 var h='';for(var i=0;i<items.length;i++)h+='<div data-i="'+i+'"'+(items[i].red?' class="red"':'')+'>'+esc(items[i].t)+'</div>';
 $('ml').innerHTML=h;$('menu').className='ov dim';ovl='menu'}
function closeMenu(){$('menu').className='ov dim hide';ovl=$('page').className=='ov'?'page':$('view').className=='ov'?'view':null;MN=null}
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
$('pc').addEventListener('click',function(e){var k=e.target.closest('[data-pk]');if(k){k.classList.toggle('on');return}
 k=e.target.closest('[data-gm]');if(k)return grpMember(k.getAttribute('data-gm'));
 var b=e.target.closest('[data-act]');if(!b)return;var a=b.getAttribute('data-act');
 if(GA[a])return GA[a]();
 if(a=='bat'){nat('battery');closePage()}else if(a=='ntf'){closePage();try{var r=Notification.requestPermission(function(x){toast(x=='granted'?'Bildirimler açıldı':'Bildirim izni verilmedi')});if(r&&r.then)r.then(function(x){toast(x=='granted'?'Bildirimler açıldı':'Bildirim izni verilmedi')})}catch(e){}}else if(a=='close')closePage()});
/* ================= Sohbet aktarımı (tablet, yalnız Android) ================= */
var AKT={t:null};
function aktarPage(){aktGA();var j={};try{j=JSON.parse(nat('aktarDurum')||'{}')}catch(e){}
 var gs=H.items.filter(function(c){return c.g}),gn='',i,gb='';
 for(i=0;i<gs.length;i++){if(gs[i].cid==j.gid)gn=gs[i].n;
  (function(c,k){GA['aktG'+k]=function(){nat('aktarAyar',JSON.stringify({gid:c.cid}));toast('Grup: '+c.n);aktarPage()}})(gs[i],i);
  gb+='<button class="pbtn'+(gs[i].cid==j.gid?' pri':'')+'" data-act="aktG'+i+'">'+esc(gs[i].n)+(gs[i].cid==j.gid?' ✓':'')+'</button>'}
 var mn=Math.round((j.min||1200)/60),ready=j.hasTree&&gn;
 page('Sohbet aktarımı',
  '<p>Bu tablette seçtiğin klasöre yeni inen <b>'+mn+' dakikadan uzun</b> ses kayıtları <b>saatte bir</b> kontrol edilir, küçültülür ve seçtiğin Elçi grubuna sesli mesaj olarak gönderilir. Yeni kayıt yoksa hiçbir şey gönderilmez, aynı kayıt iki kez gönderilmez. Gönderilenler '+(j.keep||10)+' gün sonra sunucudan silinir.</p>'+
  (j.opus?'':'<p><b>Uyarı:</b> Bu cihazda Android 10 veya üstü yok; yalnızca WhatsApp sesli mesajları (.opus) küçültülmeden gönderilebilir.</p>')+
  '<h3>1. Klasör</h3><p>'+(j.hasTree?'<b>'+esc(j.tree||'seçildi')+'</b> ✓':'Seçilmedi')+'</p>'+
  '<button class="pbtn" data-act="aktKl">'+(j.hasTree?'Klasörü değiştir':'Klasör seç')+'</button>'+
  '<p style="font-size:13.5px;color:#6b7f93">Açılan pencerede <b>WhatsApp › Media</b> klasörüne gir, alttaki <b>Bu klasörü kullan</b>\'a dokun, sonra <b>İzin ver</b> de. Alt klasörler (WhatsApp Audio, Voice Notes) de taranır; kendi gönderdiklerin (Sent) taranmaz.</p>'+
  '<h3>2. Grup</h3>'+(gs.length?gb:'<p>Henüz grubun yok. Menü › Yeni grup ile "Sohbetler" adında bir grup kur ve dinleyecek herkesi ekle.</p>')+
  '<h3>3. Kısa kayıtlar</h3><button class="pbtn" data-act="aktMin">'+mn+' dakikadan kısalar gönderilmez (değiştir)</button>'+
  '<h3>4. Eski kayıtlar</h3><p>'+(j.since>1?'<b>'+esc(new Date(j.since).toLocaleDateString('tr-TR'))+'</b> tarihinden sonra inen kayıtlar gönderilir.':j.since==1?'Klasördeki <b>bütün</b> kayıtlar gönderilir.':'Aktarım açıldığı andan sonra inenler gönderilir.')+'</p>'+
  '<button class="pbtn" data-act="aktB3">Son 3 günü gönder</button><button class="pbtn" data-act="aktB10">Son 10 günü gönder</button><button class="pbtn" data-act="aktBA">Hepsini gönder</button>'+
  '<p style="font-size:13.5px;color:#6b7f93">Önceden gönderilenler tekrar gitmez. Her sohbet birkaç dakikada hazırlanır; çoksa sırayla gider (elle kontrol ettiğinde hepsi, saatlik kontrolde 6 tane). Uygulama açık ve tablet şarjda kalsın.</p>'+
  '<h3>5. Tarih ve konular</h3><p>Her sohbetin üstüne tarihi yazılır.'+(j.gkey?' <b>Konular da çıkarılır ✓</b> (Gemini anahtarı …'+esc(j.gkeyEnd||'')+')':' Konuların da yazılması için Gemini anahtarı girin.')+'</p>'+
  '<input id="aktKey" type="password" autocomplete="off" placeholder="Gemini API anahtarı" style="width:100%;box-sizing:border-box;padding:10px;font-size:15px;margin:4px 0">'+
  '<button class="pbtn" data-act="aktKey">Anahtarı kaydet</button>'+(j.gkey?'<button class="pbtn" data-act="aktKeyDel">Anahtarı sil (yalnız tarih)</button>':'')+
  '<p style="font-size:13.5px;color:#6b7f93">Anahtar yalnız bu tablette saklanır. Ses kaydı konuları çıkarmak için Google Gemini\'ye gönderilir; konular otomatik çıkarılır, hata olabilir.</p>'+
  '<h3>Durum</h3><p>'+(j.on?'<b>Açık ✓</b> Saatte bir kontrol ediliyor.':'Kapalı')+(j.run?'<br><b>Şu an çalışıyor:</b> '+esc(j.step||'…'):'')+'</p>'+
  '<p style="font-size:13.5px;color:#6b7f93">'+(j.logs?esc(j.logs).replace(/\n/g,'<br>'):'Son: '+esc(j.log||'henüz çalışmadı'))+'</p>'+'<p style="font-size:13.5px;color:#6b7f93">Grupta duran kayıt: '+(j.np||0)+(j.lp?' · son gönderim '+esc(new Date(j.lp).toLocaleString('tr-TR'))+'':'')+(j.ver?' · sürüm '+esc(j.ver):'')+'</p>'+
  (j.on?'<button class="pbtn" data-act="aktOff">Aktarımı kapat</button>':'<button class="pbtn pri" data-act="aktOn">Aktarımı aç</button>')+
  (ready?'<button class="pbtn" data-act="aktNow">Şimdi kontrol et</button>':'')+
  '<p style="font-size:13.5px;color:#6b7f93">Dikkat: Klasördeki '+mn+' dakikadan uzun <b>her</b> ses kaydı gönderilir. Pil ayarlarında Elçi için kısıtlama olmamalı.</p>'+
  '<button class="pbtn" data-act="close">Kapat</button>');
 clearTimeout(AKT.t);if(j.run)AKT.t=setTimeout(function re(){if(ovl!='page'||$('pt').textContent!='Sohbet aktarımı')return;var k=$('aktKey');if(k&&(D.activeElement===k||k.value)){AKT.t=setTimeout(re,3000);return}aktarPage()},3000)}
function aktGA(){GA.aktKey=function(){var e=$('aktKey'),v=e&&e.value.replace(/\s+/g,'');if(!v||v.length<20)return toast('Anahtarı yapıştırın',3000);nat('aktarAyar',JSON.stringify({gkey:v}));toast('Anahtar kaydedildi. Yeni sohbetlere konular eklenecek.',3500);aktarPage()};GA.aktKeyDel=function(){nat('aktarAyar',JSON.stringify({gkey:''}));toast('Anahtar silindi');aktarPage()};GA.aktB3=function(){aktBack(3)};GA.aktB10=function(){aktBack(10)};GA.aktBA=function(){aktBack(-1)};GA.aktKl=aktGA_aktKl;GA.aktMin=aktGA_aktMin;GA.aktOn=aktGA_aktOn;GA.aktOff=aktGA_aktOff;GA.aktNow=aktGA_aktNow}
window.elciAktar=function(m){if(m)toast(m,3000);if(ovl=='page'&&$('pt').textContent=='Sohbet aktarımı')aktarPage()};
function aktBack(d){var j={};try{j=JSON.parse(nat('aktarDurum')||'{}')}catch(e){}
 nat('aktarAyar',JSON.stringify({back:d}));if(j.on){nat('aktarSimdi');toast((d<0?'Bütün':'Son '+d+' günün')+' kayıtları sırayla gönderiliyor…',3500)}else toast('Kaydedildi. Aktarımı açınca gönderilir.',3500);setTimeout(aktarPage,800)}
function aktGA_aktKl(){nat('aktarKlasor')};
function aktGA_aktMin(){var j={};try{j=JSON.parse(nat('aktarDurum')||'{}')}catch(e){}var m=Math.round((j.min||1200)/60),n=m==20?30:m==30?10:20;nat('aktarAyar',JSON.stringify({min:n*60}));aktarPage()};
function aktGA_aktOn(){var j={};try{j=JSON.parse(nat('aktarDurum')||'{}')}catch(e){}
 if(!j.hasTree)return toast('Önce klasör seç',3000);if(!j.gid)return toast('Önce grup seç',3000);
 nat('aktarAyar',JSON.stringify({on:true}));nat('aktarSimdi');toast('Aktarım açıldı, kontrol ediliyor…',3000);setTimeout(aktarPage,800)};
function aktGA_aktOff(){nat('aktarAyar',JSON.stringify({on:false}));toast('Aktarım kapatıldı');aktarPage()};
function aktGA_aktNow(){var j={};try{j=JSON.parse(nat('aktarDurum')||'{}')}catch(e){}if(!j.on)return toast('Önce aktarımı aç',3000);nat('aktarSimdi');toast('Kontrol ediliyor…');setTimeout(aktarPage,800)};
function about(){page('Hakkında','<div class="ab"><img src="logo.svg" alt=""><h2>Elçi</h2><small>'+(WEB?'Web':'Android')+' sürümü '+esc(C.VERSION||'1.0')+(nat('appVersion')?' · uygulama '+esc(nat('appVersion')):'')+'</small></div>'+
 '<p>Eskiden insanlar haberlerini güvercinlerle uzaklara ulaştırırdı. Elçi de bu geleneği sürdürüyor: sesini, yazını ve fotoğrafını sevdiklerine ulaştıran mavi güvercin.</p>'+
 '<p>Bu uygulama, KaiOS tuşlu telefonlardaki Elçi ile aynı hesapları ve sohbetleri kullanır. Tuşlu telefondan gelen sesli mesajlar burada, buradan gönderilenler orada dinlenebilir.</p>'+
 '<h3>Kullanım</h3><p>Mikrofon düğmesine dokun: kayıt başlar. Gönder düğmesiyle yolla, çöp kutusuyla iptal et.<br>Bir mesaja uzun bas: yanıtla, tepki ver, kopyala, düzenle, ilet, sil, numarayı ara/kaydet.<br>Sohbete uzun bas: sabitle, sessize al, listeden kaldır.<br>Ataç düğmesi: fotoğraf, dosya, konum, <b>konuşarak yaz</b> (söylediğin yazıya dökülür).<br>Arka arkaya gelen sesli mesajlar sırayla çalar.</p>')}
function privacy(){page('Gizlilik',
 '<h3>Toplanan bilgiler</h3><p>Kayıtta adın ve telefon numaran alınır. Numaran yalnızca seni bulmak isteyenlerin numarayla arama yapabilmesi için kullanılır; diğer kullanıcılara maskeli gösterilir. Şifren Google Firebase Authentication tarafından şifrelenmiş olarak saklanır.</p>'+
 '<h3>Mesajlar</h3><p>Yazılı, sesli, fotoğraflı mesajların ve dosyaların yalnızca sohbetin taraflarının (grupta yalnızca grup üyelerinin) erişebildiği şekilde Google Firebase sunucularında saklanır. Kendi gönderdiğin mesajları silebilirsin; grubu kuran yönetici gruptaki mesajları ve grubu silebilir. Profil fotoğrafın, uygulamayı kullanan diğer kişilerce görülebilir.</p>'+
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
function loggedIn(){nat('setSession',S.uid,S.rt,S.name);goHome(true);setTimeout(function(){notifHelp(false)},800);setTimeout(function(){checkUpdate(false)},5000)}
$('asub').onclick=submitAuth;
$('aswap').onclick=function(){AU.reg=!AU.reg;AU.needProfile=false;drawAuth()};
$('fpass').addEventListener('keydown',function(e){if(e.key=='Enter'){e.preventDefault();submitAuth()}});

/* ================= Sohbet listesi ================= */
var H={st:null,items:[],online:false,first:true},hb=null;
function goHome(fresh){closeChat();show('home');blurAll();nat('setActive','');if(RELOAD)return reloadIfIdle();
 if(fresh||!H.st)startHome();
 drawHome()}
function startHome(){ringBg(false);if(H.st)H.st.close();H.first=true;
 H.st=stream('uchats/'+S.uid,'',function(tree){var arr=[],k,i;ringSeen(tree&&tree.ring);
  for(k in tree)if(tree[k]&&tree[k].o){tree[k].cid=k;arr.push(tree[k])}
  var pins=jget('pins',[]);arr.sort(function(a,b){var pa=pins.indexOf(a.cid)>=0,pb=pins.indexOf(b.cid)>=0;if(pa!=pb)return pa?-1:1;return(b.t||0)-(a.t||0)});H.items=arr;
  var nt=+LS.getItem('nt')||0,mx=nt;
  for(i=0;i<arr.length;i++){var c=arr[i];if(c.c>0&&c.i&&c.f!=S.uid&&(LS.getItem('rd_'+c.cid)||'')>=c.i)db('PATCH','uchats/'+S.uid+'/'+c.cid,{c:0}); /* son mesaj zaten okunduysa (sayaç sonradan arttıysa) rozeti sıfırla */
   if(c.f&&c.f!=S.uid&&c.t>nt){
    if(c.t>mx)mx=c.t;
    if(c.i)db('PATCH','chats/'+c.cid+'/s/'+S.uid,{d:c.i});
    if(!H.first&&!muted(c.cid)){if(VIS){if(!(CH&&CH.cid==c.cid)){vib(c.k=='x'?200:[200,100,200]);if(scr!='home'&&!wide())toast(c.n+': '+(c.g&&c.sn?c.sn+': ':'')+preview(c),3000)}}else if(WEB)webNotify(c)}}}
  LS.setItem('nt',mx);H.first=false;
  if(scr=='home'||wide())drawHome()},function(on){H.online=on;if(scr=='home'||wide())$('hst').textContent=on?S.name:'bağlanıyor…'});
 heartbeat()}
function webNotify(c){if(!('Notification' in window)||Notification.permission!='granted')return;var o={body:(c.g&&c.sn?c.sn+': ':'')+preview(c),icon:'icon-192.png',tag:c.cid};
 try{var n=new Notification(c.n||'Elçi',o);n.onclick=function(){window.focus();gotoCid(c.cid,true);n.close()}}
 catch(e){if(navigator.serviceWorker)navigator.serviceWorker.ready.then(function(r){o.data={cid:c.cid};r.showNotification(c.n||'Elçi',o)})}}
function heartbeat(){clearInterval(hb);if(!S.uid)return;var f=function(){if(VIS)db('PATCH','users/'+S.uid,{t:SV})};f();hb=setInterval(f,60000)}
function preview(c){return c.k=='a'?'Sesli mesaj'+(c.d?' ('+mmss(c.d)+')':''):c.k=='i'?(c.l?'Fotoğraf: '+c.l:'Fotoğraf'):c.k=='d'?'Dosya: '+(c.l||''):(c.l||'')}
function drawHome(){var L=$('clist'),h=[],un=0;for(var j=0;j<H.items.length;j++)un+=H.items[j].c>0?1:0;if(WEB)D.title=(un?'('+un+') ':'')+'Elçi';
 $('hst').textContent=H.online?S.name:'bağlanıyor…';
 if(!H.items.length)h.push('<div class="empty"><img src="logo.svg" alt=""><b>Henüz sohbetin yok</b><br>Sağ alttaki düğmeye dokun,<br>arkadaşını adı veya numarasıyla bul.</div>');
 for(var i=0;i<H.items.length;i++){var c=H.items[i];
  var mine=c.f==S.uid,ico=c.k=='a'?ic(P.mic,16):c.k=='i'?ic(P.photo,16):c.k=='d'?ic(P.file,16):'',tk=mine&&c.i?ticks(c.i,c.cid,16):'';
  picCheck(c.o,c.g);var who=c.g&&c.i?(mine?'Sen: ':c.sn?c.sn+': ':''):'';
  h.push('<div class="it'+(c.c>0?' new':'')+(CH&&CH.cid==c.cid?' cur':'')+'" data-cid="'+esc(c.cid)+'">'+avatar(c.n,c.o)+'<div class="cb"><div class="r1">'+(c.g?'<span class="gi">'+ic(P.group,15)+'</span>':'')+'<b>'+esc(c.n)+'</b>'+(muted(c.cid)?'<span class="hi">'+ic(P.mute,16)+'</span>':'')+(pinned(c.cid)?'<span class="hi">'+ic(P.pin,16)+'</span>':'')+'<small>'+(c.t?short(c.t):'')+'</small></div><div class="r2"><span>'+tk+'<em>'+esc(who)+'</em>'+ico+'<em>'+esc(preview(c))+'</em></span>'+(c.c>0?'<i class="bd">'+(c.c>99?'99+':c.c)+'</i>':'')+'</div></div></div>')}
 L.innerHTML=h.join('')}
function itemOf(cid){for(var i=0;i<H.items.length;i++)if(H.items[i].cid==cid)return H.items[i];return null}
$('clist').addEventListener('click',function(e){if(wasLong(this))return;var r=e.target.closest('.it');if(!r)return;var c=itemOf(r.getAttribute('data-cid'));if(c)openChat(c.o,c.n,c.g)});
longPress($('clist'),'.it',function(r){var c=itemOf(r.getAttribute('data-cid'));if(!c)return;
 menu(c.n,[{t:'Sohbeti aç',f:function(){openChat(c.o,c.n,c.g)}},
  {t:pinned(c.cid)?'Sabitlemeyi kaldır':'En üste sabitle',f:function(){toast(toggleList('pins',c.cid)?'Sabitlendi':'Sabitleme kaldırıldı');startHome()}},
  {t:muted(c.cid)?'Sesi aç (bildirimler açık)':'Sessize al (bildirim yok)',f:function(){toast(toggleList('mute',c.cid)?'Sessize alındı':'Sesi açıldı');drawHome()}},
  {t:'Listeden kaldır',red:true,f:function(){confirmBox(c.n+' sohbeti listeden kaldırılsın mı? (Mesajlar silinmez)','Kaldır',function(){db('DELETE','uchats/'+S.uid+'/'+c.cid)})}}])});
$('newc').onclick=$('hfind').onclick=function(){goFind()};
$('hmenu').onclick=function(){menu('',[{t:'Yeni sohbet',f:goFind},{t:'Yeni grup',f:newGroup},{t:'Profilim',f:profile},{t:'Görünüm (yazı boyutu, koyu tema)',f:lookMenu},{t:'Ses seviyesi: '+vol()+'/10',f:function(){volMenu()}},{t:'Bildirim ayarları',f:function(){notifHelp(true)}},
 (!WEB&&nat('aktarDurum')?{t:'Sohbet aktarımı (tablet)',f:function(){aktarPage()}}:null),{t:'Güncellemeleri denetle',f:function(){nat('codeCheck');checkUpdate(true)}},{t:'Hakkında',f:about},{t:'Gizlilik',f:privacy},
 {t:'Çıkış yap',red:true,f:function(){confirmBox('Çıkış yapılsın mı?','Çıkış yap',function(){logout()})}}])};
function lookMenu(){var fs=LS.getItem('fs')||'1',fn={'0':'Küçük','1':'Normal','2':'Büyük'};
 menu('Görünüm',[{t:'Yazı boyutu: '+fn[fs]+' (değiştir)',f:function(){LS.setItem('fs',fs=='0'?'1':fs=='1'?'2':'0');look();lookMenu()}},
  {t:'Koyu tema: '+(LS.getItem('dark')=='1'?'Açık':'Kapalı')+' (değiştir)',f:function(){LS.setItem('dark',LS.getItem('dark')=='1'?'0':'1');look();lookMenu()}},
  {t:'Sesli mesaj hızı: '+spd()+'x (değiştir)',f:function(){cycleSpd();lookMenu()}},
  {t:'Ses seviyesi: '+vol()+'/10 (değiştir)',f:function(){volMenu(lookMenu)}}])}
function cycleSpd(){var v=spd(),n=v==1?1.5:v==1.5?2:1;LS.setItem('spd',n);if(playing)try{playing.a.playbackRate=n}catch(e){}toast('Oynatma hızı: '+n+'x');if(CH&&scr=='chat')drawChat()}
function profile(){var it=[{t:'Profil fotoğrafı seç',f:function(){pickPic(setMyPic)}}];
 if(picUrl(S.uid))it.push({t:'Profil fotoğrafını kaldır',f:function(){setMyPic(null)}});
 menu(S.name+' · '+(S.ph?maskPhone(S.ph):''),it.concat([
 {t:'Adımı değiştir',f:function(){ask('Yeni adın',S.name,function(n){n=n.replace(/\s+/g,' ').trim();if(n.length<2||n.length>40)return toast('Geçersiz ad');
  db('PATCH','users/'+S.uid,{n:n,k:fold(n)},function(e){if(e)return toast('Kaydedilemedi');S.name=n;LS.setItem('nm',n);nat('setSession',S.uid,S.rt,S.name);toast('Adın güncellendi');drawHome()})})}},
 {t:'Hesabı sil',red:true,f:function(){confirmBox('Hesabın ve sohbet listen kalıcı olarak silinsin mi?','Hesabı sil',deleteAccount)}}]))}
var picCb=null;
function pickPic(cb){picCb=cb;$('pfile').click()}
$('pfile').onchange=function(){var f=this.files&&this.files[0],cb=picCb;this.value='';picCb=null;if(f&&cb)squarePic(f,cb)};
function setMyPic(b64){var v=Date.now(),o={};o['pics/'+S.uid]=b64||null;o['users/'+S.uid+'/v']=b64?v:null;busy(true);
 db('PATCH','',o,function(e){busy(false);if(e)return toast('Kaydedilemedi ('+e+')');picSet(S.uid,b64,v);toast(b64?'Profil fotoğrafın güncellendi':'Profil fotoğrafı kaldırıldı');redraw()})}
function deleteAccount(){busy(true);var o={};o['users/'+S.uid]=null;o['pics/'+S.uid]=null;o['uchats/'+S.uid]=null;o['blocks/'+S.uid]=null;if(S.ph)o['phones/'+S.ph]=null;
 db('PATCH','',o,function(e){if(e){busy(false);return toast('Silinemedi ('+e+')')}
  token(function(t){xhr('POST',IDT+'delete?key='+C.API_KEY,{idToken:t},function(){busy(false);LS.removeItem('wasUser');toast('Hesabın silindi');logout(true)},'application/json')})})}
function logout(quiet){ringStop();closeChat();if(H.st)H.st.close();H.st=null;clearInterval(hb);H.items=[];nat('clearSession');
 ['uid','rt','nm','ph','nt'].forEach(function(k){LS.removeItem(k)});S={uid:null,rt:null,tok:null,exp:0,name:'',ph:''};
 AU.reg=!LS.getItem('wasUser');goAuth()}

/* ================= Kişi bul ================= */
var F={q:'',res:[],tm:0,n:0,msg:''};
function goFind(){show('find');F.q='';F.res=[];F.msg='';$('q').value='';drawFind();setTimeout(function(){$('q').focus()},60)}
function drawFind(){var h=[],i;
 for(i=0;i<F.res.length;i++){var u=F.res[i];picCheck(u.uid);h.push('<div class="it" data-i="'+i+'">'+avatar(u.n,u.uid)+'<div class="cb"><div class="r1"><b>'+esc(u.n)+'</b></div><div class="r2"><span>'+esc(u.p||'')+'</span></div></div></div>')}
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
function openChat(o,n,g,play){if(!o||o==S.uid)return;closeChat();g=!!g;
 CH={o:o,g:g,n:n||'',cid:g?o:cidOf(S.uid,o),msgs:{},order:[],known:{},limit:40,pend:[],peer:{},s:{},blocked:false,unreadFrom:null,first:true,jump:true,stick:true,grp:null,re:{},tw:{},all:0,mode:null,autoplay:!!play};
 show('chat');if(wide())drawHome();$('txt').value='';txtSize();drawMode();$('av').outerHTML=avatar(CH.n,o,' id="av"');nat('setActive',CH.cid);$('bcall').style.display=$('bvid').style.display=g?'none':'';
 drawChat();chatStreams(CH);picCheck(o,g);
 if(!g){peerPoll();CH.pt=setInterval(peerPoll,40000);
  db('GET','blocks/'+S.uid+'/'+o,null,function(e,v){if(CH&&CH.o==o)CH.blocked=!!v})}}
function chatStreams(c){c.ms=msgStream();
 c.ss=stream('chats/'+c.cid+'/s','',function(t){if(CH!==c)return;c.s=t||{};var sg=sSig(c);seenTyping(c);
   if(sg!=c.sg){c.sg=sg;if(scr=='chat')drawChat()}else drawTyping()},null,c.g?function(){}:null);
 c.rs=stream('chats/'+c.cid+'/re','',function(t){if(CH!==c)return;c.re=t||{};if(scr=='chat')drawChat()},null,function(){});
 if(c.g)c.gs=stream('groups/'+c.o,'',function(t){if(CH!==c)return;
   if(!t||!t.m||!t.m[S.uid]){c.gone=true;if(scr=='chat')drawChat();return}
   c.gone=false;c.grp=t;if(t.n)c.n=t.n;picCheck(c.o,true,t.v||0);
   names(Object.keys(t.m),function(){if(CH===c&&scr=='chat')drawChat()});
   if(scr=='chat')drawChat();if(ovl=='page'&&$('pc').querySelector('.ginfo'))groupInfo()},null,function(){if(CH!==c)return;c.gone=true;if(scr=='chat')drawChat()})}
/* Üye adları (grup) */
var UN={},NF={};
function nameOf(u){if(u==S.uid)return S.name;if(!UN[u]){var n=LS.getItem('un_'+u);if(n)UN[u]=n}return UN[u]||'…'}
function names(list,cb){var need=list.filter(function(u){return u!=S.uid&&!NF[u]}),left=need.length;if(!left)return cb&&cb();
 need.forEach(function(u){NF[u]=1;db('GET','users/'+u+'/n',null,function(e,n){if(e)NF[u]=0;else{UN[u]=n||'(silinmiş hesap)';try{LS.setItem('un_'+u,UN[u])}catch(x){}}if(--left==0&&cb)cb()})})}
function msgStream(){var c=CH;
 return stream('chats/'+c.cid+'/msgs','&orderBy='+encodeURIComponent('"$key"')+'&limitToLast='+c.limit,function(tree){
  if(CH!==c)return;c.msgs=tree||{};var all=Object.keys(c.msgs).sort(),neu=[],i;c.all=all.length;
  var ord=all.filter(function(id){return !hiddenMsg(c.cid,id)});
  for(i=0;i<ord.length;i++){var id=ord[i],m=c.msgs[id];m.id=id;if(!c.known[id]){c.known[id]=1;if(!c.first)neu.push(m)}}
  c.order=ord;
  c.pend=c.pend.filter(function(p){for(var j=0;j<ord.length;j++){var m=c.msgs[ord[j]];if(m.f==S.uid&&m.t==p.t)return false}return true});
  if(c.first){c.first=false;var rd=(c.s[S.uid]&&c.s[S.uid].r)||LS.getItem('rd_'+c.cid)||'';
   for(i=0;i<ord.length;i++)if(c.msgs[ord[i]].f!=S.uid&&ord[i]>rd){c.unreadFrom=i>0?ord[i]:null;break}
   if(c.autoplay){c.autoplay=false;var lm=c.msgs[ord[ord.length-1]];if(lm&&lm.f!=S.uid&&lm.k=='a')setTimeout(function(){if(CH===c)openMsg(lm.id)},300)}}
  for(i=0;i<neu.length;i++)if(neu[i].f!=S.uid&&VIS&&!muted(c.cid))vib(80);
  if(playing&&!c.msgs[playing.id])stopPlay();
  markRead();if(scr=='chat')drawChat()},function(on){c.online=on;if(CH===c&&scr=='chat')drawHead()},c.g?function(){if(CH!==c)return;c.gone=true;if(scr=='chat')drawChat()}:null)}
function closeStreams(c){if(c.ms)c.ms.close();if(c.ss)c.ss.close();if(c.gs)c.gs.close();if(c.rs)c.rs.close()}
/* ---- Yazıyor / ses kaydediyor / dosya gönderiyor ---- */
var TY={a:'',t:0,cid:''};
/* Grupta yalnızca yönetici (ve izin verdiği üyeler) yazabilir mi */
function canWrite(c){var g=c&&c.g&&c.grp;return !g||!g.o||g.a==S.uid||!!(g.y&&g.y[S.uid])}
function typing(a){var c=CH;if(!c||(c.g&&c.gone)||!S.uid||!canWrite(c))return;var now=Date.now();
 if(a){if(TY.a==a&&TY.cid==c.cid&&now-TY.t<3000)return;TY={a:a,t:now,cid:c.cid};db('PUT','chats/'+c.cid+'/s/'+S.uid+'/w',{a:a,t:now})}
 else if(TY.a&&TY.cid==c.cid){TY={a:'',t:0,cid:''};db('DELETE','chats/'+c.cid+'/s/'+S.uid+'/w')}}
function sSig(c){var r='',k;for(k in c.s)if(c.s[k])r+=k+':'+(c.s[k].r||'')+','+(c.s[k].d||'')+';';return r}
function seenTyping(c){var k,now=Date.now(),w;for(k in c.tw)if(!c.s[k]||!c.s[k].w)delete c.tw[k];
 for(k in c.s){if(k==S.uid||!c.s[k])continue;w=c.s[k].w;if(w&&w.t&&Math.abs(now-w.t)<120000&&(!c.tw[k]||c.tw[k].t!=w.t))c.tw[k]={a:w.a,t:w.t,at:now}}}
function typText(){var c=CH,r=[],k,now=Date.now();if(!c)return '';for(k in c.tw)if(now-c.tw[k].at<6500)r.push(k);if(!r.length)return '';
 var a=c.tw[r[0]].a,v=a=='a'?'ses kaydediyor…':a=='i'?'fotoğraf gönderiyor…':a=='f'?'dosya gönderiyor…':'yazıyor…';
 return(c.g?(r.length>1?r.length+' kişi ':nameOf(r[0])+' '):'')+v}
function drawTyping(){var c=CH;if(!c||scr!='chat')return;var t=typText(),e=$('typ'),L=$('list'),was=e.className!='hide';
 e.textContent=t;e.className=t?'':'hide';drawHead();clearTimeout(c.tyT);if(t)c.tyT=setTimeout(drawTyping,1500);
 if(!!t!=was&&c.stick)L.scrollTop=L.scrollHeight}
function closeChat(){if(!CH)return;typing('');clearTimeout(CH.tyT);stopRec(false);stopPlay();closeStreams(CH);clearInterval(CH.pt);CH=null}
function peerPoll(){var c=CH;if(!c)return;db('GET','users/'+c.o,null,function(e,u){if(CH!==c||e)return;
 if(!u){c.gone=true}else{c.peer=u;if(u.n&&u.n!=c.n){c.n=u.n;db('PATCH','uchats/'+S.uid+'/'+c.cid,{n:u.n})}}
 if(scr=='chat')drawHead()})}
function markRead(){var c=CH;if(!c||!VIS||!c.order.length)return;var last=c.order[c.order.length-1];
 if(c.readSent==last)return;c.readSent=last;LS.setItem('rd_'+c.cid,last);
 var o={},b='chats/'+c.cid+'/s/'+S.uid+'/';o[b+'r']=last;o[b+'d']=last;o['uchats/'+S.uid+'/'+c.cid+'/c']=0;db('PATCH','',o)}
function peerStatus(){var c=CH;if(!c.online)return 'bağlanıyor…';if(c.gone)return 'hesap silinmiş';
 var t=c.peer&&c.peer.t;if(!t)return c.peer&&c.peer.p||'';
 if(Date.now()-t<120000)return 'çevrimiçi';
 var n=dago(t);return 'son görülme '+(n==0?'bugün ':n==1?'dün ':short(t)+' ')+hm(t)}
function drawHead(){$('title').textContent=CH.n;var ty=typText();$('st').textContent=ty||(CH.g?grpStatus():peerStatus());$('st').className=ty?'ty':''}
function grpStatus(){var c=CH;if(c.gone)return 'Bu grubun üyesi değilsin';if(!c.grp||!c.online)return 'bağlanıyor…';
 var ks=Object.keys(c.grp.m),a=[];for(var i=0;i<ks.length;i++)if(ks[i]!=S.uid)a.push(nameOf(ks[i]));a.sort();a.push('Sen');return a.join(', ')}
function members(c){return c&&c.grp&&c.grp.m?Object.keys(c.grp.m).filter(function(u){return u!=S.uid}):[]}
function ticks(id,cid,sz){sz=sz||16;var st=0,i,s;
 if(id&&CH&&CH.cid==cid){
  if(CH.g){var ks=members(CH),r=1,d=1;for(i=0;i<ks.length;i++){s=CH.s[ks[i]];if(!(s&&s.r&&s.r>=id))r=0;if(!(s&&s.d&&s.d>=id))d=0}if(ks.length)st=r?2:d?1:0}
  else{s=CH.s[CH.o];st=s&&s.r&&s.r>=id?2:s&&s.d&&s.d>=id?1:0}}
 return st==2?ic(P.ticks,sz).replace('<svg','<svg class="tk rd"'):st==1?ic(P.ticks,sz).replace('<svg','<svg class="tk"'):ic(P.tick,sz).replace('<svg','<svg class="tk"')}
function ext(n){var m=/\.([A-Za-z0-9]{1,5})$/.exec(n||'');return m?m[1].toUpperCase():''}
function fsize(b){b=+b||0;return b<1024?b+' B':b<1048576?Math.round(b/1024)+' KB':(b/1048576).toFixed(1).replace('.',',')+' MB'}
function wave(m){var w=[],i;if(m.w&&/^[0-9]+$/.test(m.w)){for(i=0;i<m.w.length;i++)w.push(+m.w.charAt(i));return w}
 var h=hash(m.id||'x');for(i=0;i<24;i++){h=(h*1103515245+12345)&0x7fffffff;w.push(2+h%7)}return w}
function reHtml(id){var r=CH.re&&CH.re[id],k,n={},o=[],h='';if(!r)return '';
 for(k in r)if(r[k]){if(!n[r[k]]){n[r[k]]=0;o.push(r[k])}n[r[k]]++}
 for(k=0;k<o.length;k++)h+='<i'+(r[S.uid]==o[k]?' class="my"':'')+'>'+esc(o[k])+(n[o[k]]>1?n[o[k]]:'')+'</i>';return h?'<div class="rx">'+h+'</div>':''}
function bubble(m,cont){var mine=m.f==S.uid,h='<div class="row '+(mine?'me':'you')+(cont?' cont':'')+(m.pending?' pd':'')+'" data-id="'+esc(m.id)+'"><div class="bb">';
 if(CH.g&&!mine&&!cont)h+='<div class="snd" style="color:'+AVC[hash(m.f||'')%AVC.length]+'">'+esc(nameOf(m.f))+'</div>';
 if(m.fw)h+='<div class="fw">\u21aa İletildi</div>';
 if(m.q&&m.q.i)h+='<div class="q" data-q="'+esc(m.q.i)+'"><b>'+esc(m.q.f==S.uid?'Sen':CH.g?nameOf(m.q.f):CH.n)+'</b>'+esc(m.q.x||'')+'</div>';
 var meta='<span class="meta">'+(m.e?'düzenlendi ':'')+hm(m.t)+(mine?(m.pending?ic(P.clock,14).replace('<svg','<svg class="tk"'):ticks(m.id,CH.cid,16)):'')+'</span>';
 if(m.k=='a'){var p=playing&&playing.id==m.id,w=wave(m),pr=p?playing.pr:0,bars='';
  for(var i=0;i<w.length;i++)bars+='<b style="height:'+(5+w[i]*2.5)+'px"'+(p&&i/w.length<pr?' class="on"':'')+'></b>';
  h+='<div class="vc"><span class="pl">'+ic(p&&!playing.paused?P.pause:P.play,24)+'</span><span class="wv" data-id="'+esc(m.id)+'">'+bars+'</span></div><div class="vm"><span class="dur">'+mmss(p?playing.cur:m.x)+'</span>'+(p?'<span class="spd">'+spd()+'x</span>':'')+meta+'</div>'}
 else if(m.k=='i'){var src=cache[m.id]||thumb(m);
  h+='<div class="ph'+(cache[m.id]?'':' blur')+'">'+(src?'<img src="'+src+'" alt="">':'')+(cache[m.id]||m.pending?'':'<span class="ic">'+ic(P.down,28)+'</span>')+(m.x?'':meta)+'</div>'+(m.x?'<div class="cap tx">'+esc(m.x)+meta+'</div>':'')}
 else if(m.k=='d')h+='<div class="fl"><span class="fi">'+ic(P.file,34)+'<i>'+esc(ext(m.x))+'</i></span><span class="fn"><b>'+esc(m.x||'dosya')+'</b><small>'+fsize(m.s)+'</small></span></div>'+meta;
 else h+='<span class="tx">'+esc(m.x)+'</span>'+meta;
 return h+reHtml(m.id)+'</div></div>'}
/* ---- Sohbet kartı (Sohbet aktarımı): tarih + konu kutucukları + parçaları tek ses gibi çalan oynatıcı ---- */
var KF=/sal[aâ]t|salav[aâ]t|sel[aâ]m[uü]n|e[uû]z[uü]|besmele/i;
function kartAyir(x){if(typeof x!='string'||x.indexOf('Sohbet tarihi: ')!=0)return null;
 var ls=x.split('\n'),h=ls[0].slice(15),k=h.indexOf(' · '),r={d:k>0?h.slice(0,k):h,s:k>0?h.slice(k+3):'',k:[]},i,t;
 for(i=1;i<ls.length;i++){t=ls[i].replace(/^\s*[•\-]\s*/,'').replace(/^\d{1,2}:\d{2}(:\d{2})?\s+/,'').replace(/\s*\(\d+\. parça\)\s*$/,'').replace(/^\s+|\s+$/g,'');
  if(t&&t!='Konular:'&&!/^\(Konular otomatik/.test(t))r.k.push(t)}
 while(r.k.length&&KF.test(r.k[0]))r.k.shift();while(r.k.length&&KF.test(r.k[r.k.length-1]))r.k.pop(); /* açılış/kapanış (salât-selâm, eûzü-besmele) konu değil */
 return r}
function kartlar(c){var G={},P={},i,j,m,n,g;
 for(i=0;i<c.order.length;i++){m=c.msgs[c.order[i]];if(!m||m.k!='x'||!(g=kartAyir(m.x)))continue;
  g.id=m.id;g.i=i;g.p=[];g.tot=0;
  for(j=i+1;j<c.order.length;j++){n=c.msgs[c.order[j]];if(!n||n.k!='a'||n.f!=m.f)break;g.p.push(n.id);g.tot+=+n.x||0;P[n.id]=m.id}
  g.e=j-1;G[m.id]=g;i=j-1}
 c.kG=G;c.kP=P;return G}
function hms(s){s=Math.max(0,Math.round(s||0));var h=Math.floor(s/3600);return h?h+':'+p2(Math.floor(s%3600/60))+':'+p2(s%60):mmss(s)}
function kartPos(c,g){if(!playing||!c.kP||c.kP[playing.id]!=g.id)return null;var off=0,i;
 for(i=0;i<g.p.length&&g.p[i]!=playing.id;i++)off+=+c.msgs[g.p[i]].x||0;return off+(playing.cur||0)}
function kartWave(c,g,n){var a=[],i,r=[];for(i=0;i<g.p.length;i++)a=a.concat(wave(c.msgs[g.p[i]]));if(!a.length)return a;
 for(i=0;i<n;i++)r.push(a[Math.floor(i*a.length/n)]);return r}
function kartPlay(g){if(!g.p.length)return;if(playing&&CH.kP[playing.id]==g.id)openMsg(playing.id);else openMsg(g.p[0])}
function kartSeek(g,fr){var t=Math.max(0,Math.min(.999,fr))*g.tot,i,x;
 for(i=0;i<g.p.length;i++){x=+CH.msgs[g.p[i]].x||0;if(t<x||i==g.p.length-1)break;t-=x}
 if(playing&&playing.id==g.p[i]){try{playing.a.currentTime=t}catch(e){}if(playing.paused){playing.a.play();playing.paused=false}drawChat()}else openMsg(g.p[i],t)}
function kartHtml(c,g){var i,h='<div class="kart" data-k="'+esc(g.id)+'"><div class="kh"><b>'+esc(g.d)+'</b>'+(g.s?'<small>\u00b7 '+esc(g.s)+' sohbet</small>':'')+'</div>';
 if(g.k.length){h+='<div class="kw">';for(i=0;i<g.k.length;i++)h+='<span class="kc">'+esc(g.k[i])+'</span>';h+='</div>'}
 if(g.p.length){var pos=kartPos(c,g),on=pos!=null,pr=on&&g.tot?pos/g.tot:0,w=kartWave(c,g,64),bars='';
  for(i=0;i<w.length;i++)bars+='<b style="height:'+(5+w[i]*2.5)+'px"'+(on&&i/w.length<pr?' class="on"':'')+'></b>';
  h+='<div class="oy"><span class="pl">'+ic(on&&!playing.paused?P.pause:P.play,24)+'</span><div class="om"><span class="wv" data-g="'+esc(g.id)+'">'+bars+'</span><div class="of"><span class="dur">'+hms(on?pos:g.tot)+'</span>'+(on?'<span class="spd">'+spd()+'x</span>':'')+'<small>'+hm(c.msgs[g.p[0]].t)+'</small></div></div></div>'}
 return h+'</div>'}
function kartMenu(k){var c=CH,g=c&&c.kG&&c.kG[k.getAttribute('data-k')];if(!g)return;var on=playing&&c.kP[playing.id]==g.id,lab=c.msgs[g.id],it=[];
 if(g.p.length)it.push({t:on&&!playing.paused?'Durdur':'Oynat',f:function(){kartPlay(g)}});
 it.push({t:'Ses seviyesi: '+vol()+'/10 (değiştir)',f:function(){volMenu()}},{t:'Oynatma hızı: '+spd()+'x (değiştir)',f:cycleSpd});
 if(g.k.length)it.push({t:'Konuları kopyala',f:function(){copyText(g.d+'\n'+g.k.join('\n'))}});
 if(lab&&(lab.f==S.uid||(c.g&&c.grp&&c.grp.a==S.uid)))it.push({t:'Sohbeti herkesten sil',red:true,f:function(){confirmBox(g.d+' sohbeti herkesten silinsin mi?','Sil',function(){if(on)stopPlay();delMsg(g.id);for(var i=0;i<g.p.length;i++)delMsg(g.p[i])})}});
 menu(g.d,it)}
var thc={};
function thumb(m){if(!m.th)return '';var k=m.id+'|'+m.th.length;if(!thc[k])try{thc[k]=URL.createObjectURL(b64blob(m.th,'image/jpeg'))}catch(e){return ''}return thc[k]}
function drawChat(){if(!CH)return;drawHead();var c=CH,L=$('list'),h=[],last='',prevF=null;
 var fromBottom=L.scrollHeight-L.scrollTop;
 if(c.all>=c.limit)h.push('<div class="more"><button>Eski mesajları göster</button></div>');
 if(!c.order.length&&!c.pend.length)h.push('<div class="day"><span>'+(c.g?'Mesajlar yalnızca grup üyelerinin erişebildiği alanda saklanır.':'Mesajlar yalnızca ikinizin erişebildiği alanda saklanır.')+'</span></div>');
 kartlar(c);
 for(var i=0;i<c.order.length;i++){var m=c.msgs[c.order[i]],dk=dkey(m.t),kg=c.kG[m.id];if(c.kP[m.id])continue;
  if(dk!=last){h.push('<div class="day"><span>'+dlabel(m.t)+'</span></div>');last=dk;prevF=null}
  if(c.unreadFrom==m.id||(kg&&kg.p.indexOf(c.unreadFrom)>=0))h.push('<div class="unr">OKUNMAMIŞ MESAJLAR</div>');
  if(kg){h.push(kartHtml(c,kg));prevF=null;continue}
  h.push(bubble(m,prevF==m.f));prevF=m.f}
 for(i=0;i<c.pend.length;i++)h.push(bubble(c.pend[i],prevF==S.uid));
 if(c.g&&c.gone)h.push('<div class="day"><span>Bu grubun üyesi değilsin (grup silinmiş ya da çıkarılmış olabilirsin).</span></div>');
 L.innerHTML=h.join('');var ty=typText();$('typ').textContent=ty;$('typ').className=ty?'':'hide';
 if(c.jump&&c.order.length){c.jump=false;var u=L.querySelector('.unr');if(u){L.scrollTop=u.offsetTop-80;c.stick=false}else{L.scrollTop=L.scrollHeight;c.stick=true}}
 else if(c.stick)L.scrollTop=L.scrollHeight;
 else L.scrollTop=L.scrollHeight-fromBottom;
 drawBar()}
function drawBar(){var ro=CH&&!canWrite(CH);$('ronote').className=ro?'':'hide';$('fab').style.display=ro?'none':'';if(ro){if(rec)stopRec(false);$('inp').className=$('recui').className='hide';return}
 $('recui').className=rec?'':'hide';$('inp').className=rec?'hide':'';
 $('fab').innerHTML=ic(rec||$('txt').value.trim()||(CH&&CH.mode&&CH.mode.t=='e')?P.send:P.mic,26)}
/* Yanıt / düzenleme şeridi */
function setMode(m){if(!CH)return;if(!m&&CH.mode&&CH.mode.t=='e'){$('txt').value='';txtSize()}CH.mode=m;drawMode();drawBar()}
function drawMode(){var c=CH,e=$('rp');if(!c||!c.mode){e.className='hide';return}
 e.className='';e.innerHTML='<div><b>'+(c.mode.t=='e'?'\u270e Mesajı düzenle':'\u21a9 '+esc(c.mode.q.f==S.uid?'Sen':c.g?nameOf(c.mode.q.f):c.n))+'</b><span>'+esc(c.mode.t=='e'?(c.msgs[c.mode.id]?c.msgs[c.mode.id].x:''):c.mode.q.x)+'</span></div><button class="ib" id="rpx" aria-label="Kapat">'+ic(P.close,20)+'</button>';
 $('rpx').onclick=function(){setMode(null)}}
function replyTo(m){setMode({t:'r',q:{i:m.id,f:m.f,x:qtext(m).slice(0,100),k:m.k}});$('txt').focus()}
function editStart(m){$('txt').value=m.x||'';txtSize();setMode({t:'e',id:m.id});$('txt').focus()}
function editSave(t){var c=CH,id=c.mode.id,m=c.msgs[id];c.mode=null;$('txt').value='';txtSize();drawMode();drawBar();if(!m)return;
 if(!t&&m.k=='x')return toast('Boş olamaz');if(t==m.x)return;
 var o={},b='chats/'+c.cid+'/msgs/'+id+'/';o[b+'x']=t;o[b+'e']=Date.now();
 var last=c.order[c.order.length-1]==id,to=c.g?members(c):[c.o],pre=m.k=='x'?t.slice(0,60):t;
 db('PATCH','',o,function(e){if(e)return toast('Düzenlenemedi ('+e+')');toast('Düzenlendi');
  if(last){var u={},j;u['uchats/'+S.uid+'/'+c.cid+'/l']=pre;for(j=0;j<to.length;j++)u['uchats/'+to[j]+'/'+c.cid+'/l']=pre;db('PATCH','',u)}});
 m.x=t;m.e=1;drawChat()}
function txtSize(){var t=$('txt');t.style.height='44px';t.style.height=Math.min(132,Math.max(44,t.scrollHeight))+'px'}
$('list').addEventListener('scroll',function(){if(CH)CH.stick=this.scrollHeight-this.scrollTop-this.clientHeight<80});
$('list').addEventListener('load',function(){if(CH&&CH.stick)this.scrollTop=this.scrollHeight},true);
$('list').addEventListener('click',function(e){if(!CH||wasLong(this))return;
 if(e.target.closest('.more'))return loadMore();
 if(e.target.closest('.spd'))return cycleSpd();
 var q=e.target.closest('.q');if(q){var qi=q.getAttribute('data-q'),qe=$('list').querySelector('.row[data-id="'+qi+'"]');if(qe){CH.stick=false;qe.scrollIntoView();qe.className+=' hl';setTimeout(function(){qe.className=qe.className.replace(' hl','')},1200)}else toast('Alıntılanan mesaj yüklü değil');return}
 var kd=e.target.closest('.kart');if(kd){var g=CH.kG&&CH.kG[kd.getAttribute('data-k')];if(!g)return;var wv=e.target.closest('.wv');
  if(wv){var rc=wv.getBoundingClientRect();kartSeek(g,(e.clientX-rc.left)/rc.width)}else if(e.target.closest('.oy'))kartPlay(g);return}
 var r=e.target.closest('.row');if(!r)return;var id=r.getAttribute('data-id'),m=CH.msgs[id];if(!m)return;
 if(m.k=='a'&&e.target.closest('.vc,.vm'))openMsg(id);else if(m.k=='i'&&e.target.closest('.ph'))openMsg(id);else if(m.k=='d'&&e.target.closest('.fl'))openMsg(id)});
longPress($('list'),'.kart',kartMenu);
longPress($('list'),'.row',function(r){var c=CH;if(!c)return;var m=c.msgs[r.getAttribute('data-id')];if(!m)return;
 r.className+=' hl';var it=[],mine=m.f==S.uid,ns=m.k=='x'||m.k=='i'?nums(m.x):[],ls=m.k=='x'?links(m.x):[];
 it.push({t:'Yanıtla',f:function(){replyTo(m)}},{t:'Tepki ver',f:function(){reactMenu(m)}});
 if(m.k=='x'||(m.k=='i'&&m.x))it.push({t:'Metni kopyala',f:function(){copyText(m.x)}});
 ns.forEach(function(n){it.push({t:'Ara: '+n,f:function(){dial(n)}},{t:'Rehbere kaydet: '+n,f:function(){saveContact(n)}})});
 ls.forEach(function(u){it.push({t:'Bağlantıyı aç'+(/maps\.google/.test(u)?' (harita)':''),f:function(){openLink(u)}})});
 if(m.k=='a')it.push({t:'Oynat',f:function(){openMsg(m.id)}},{t:'Oynatma hızı: '+spd()+'x (değiştir)',f:cycleSpd},{t:'Ses seviyesi: '+vol()+'/10 (değiştir)',f:function(){volMenu()}});
 if(m.k=='i')it.push({t:'Fotoğrafı aç',f:function(){openMsg(m.id)}},{t:'Galeriye kaydet',f:function(){media(m.id,function(){saveImg(m.id)})}});
 if(m.k=='d')it.push({t:WEB?'Dosyayı indir':'Dosyayı aç / kaydet',f:function(){openMsg(m.id)}});
 it.push({t:'İlet',f:function(){fwd(m)}});
 if(mine&&(m.k=='x'||(m.k=='i'&&m.x)))it.push({t:'Düzenle',f:function(){editStart(m)}});
 it.push({t:'Mesaj bilgisi',f:function(){msgInfo(m)}},{t:'Benden sil',f:function(){toggleList('hd_'+c.cid,m.id);refilter()}});
 if(mine||(c.g&&c.grp&&c.grp.a==S.uid))it.push({t:'Herkesten sil',red:true,f:function(){confirmBox(c.g?'Mesaj gruptaki herkesten silinsin mi?':'Mesaj iki taraftan da silinsin mi?','Sil',function(){delMsg(m.id)})}});
 menu(hm(m.t)+' · '+(m.f==S.uid?'Sen':c.g?nameOf(m.f):c.n),it);
 var clr=function(){r.className=r.className.replace(' hl','')};setTimeout(function(){if(!MN)clr();else{var iv=setInterval(function(){if(!MN){clr();clearInterval(iv)}},200)}},50)});
function copy(t){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast('Kopyalandı')},fb);else fb();
 function fb(){var a=D.createElement('textarea');a.value=t;D.body.appendChild(a);a.select();try{D.execCommand('copy');toast('Kopyalandı')}catch(e){}a.remove()}}
function refilter(){var c=CH;if(!c)return;c.order=Object.keys(c.msgs).sort().filter(function(id){return !hiddenMsg(c.cid,id)});drawChat()}
function reactMenu(m){var c=CH,cur=c.re&&c.re[m.id]&&c.re[m.id][S.uid],it=EMO.map(function(e){return {t:e+(cur==e?'  (seçili)':''),f:function(){react(m.id,cur==e?null:e)}}});
 if(cur)it.push({t:'Tepkimi kaldır',f:function(){react(m.id,null)}});menu('Tepki',it)}
function react(id,e){var c=CH;db(e?'PUT':'DELETE','chats/'+c.cid+'/re/'+id+'/'+S.uid,e?JSON.stringify(e):null,function(x){if(x)toast('Olmadı ('+x+')')})}
function msgInfo(m){var c=CH,h='<p><b>Gönderildi:</b> '+esc(dlabel(m.t))+' '+hm(m.t)+'</p>'+(m.e?'<p><b>Düzenlendi:</b> '+esc(dlabel(m.e))+' '+hm(m.e)+'</p>':''),ks,i,s;
 if(m.f!=S.uid)h+='<p><b>Gönderen:</b> '+esc(c.g?nameOf(m.f):c.n)+'</p>';
 else{ks=c.g?members(c):[c.o];h+='<h3>Durum</h3>';for(i=0;i<ks.length;i++){s=c.s[ks[i]];h+='<p>'+esc(c.g?nameOf(ks[i]):c.n)+': <b>'+(s&&s.r&&s.r>=m.id?'Okudu':s&&s.d&&s.d>=m.id?'İletildi (okunmadı)':'Gönderildi')+'</b></p>'}}
 var r=c.re&&c.re[m.id];if(r){h+='<h3>Tepkiler</h3>';for(var u in r)h+='<p>'+esc(r[u])+' '+esc(u==S.uid?'Sen':c.g?nameOf(u):c.n)+'</p>'}
 page('Mesaj bilgisi',h)}
function searchChat(){var c=CH;ask('Sohbette ara','',function(q){if(!q||CH!==c)return;q=fold(q);var it=[],i,m;
 for(i=c.order.length-1;i>=0&&it.length<30;i--){m=c.msgs[c.order[i]];var t=m.k=='a'?'':String(m.x||'');if(t&&fold(t).indexOf(q)>=0)(function(m,t){it.push({t:hm(m.t)+' '+(m.f==S.uid?'Sen':c.g?nameOf(m.f):c.n)+': '+t.slice(0,50),f:function(){var e=$('list').querySelector('.row[data-id="'+m.id+'"]');if(e){c.stick=false;e.scrollIntoView();e.className+=' hl';setTimeout(function(){e.className=e.className.replace(' hl','')},1500)}}})})(m,t)}
 if(!it.length)return toast('Bulunamadı (son '+c.order.length+' mesajda)',3000);menu(it.length+' sonuç',it)})}
function fwd(m){var c=CH,it=[];for(var i=0;i<H.items.length;i++)(function(t){if(t.cid!=c.cid)it.push({t:t.n,f:function(){fwdTo(m,t)}})})(H.items[i]);
 if(!it.length)return toast('İletilecek başka sohbet yok');menu('Kime iletilsin?',it)}
function fwdTo(m,t){if(t.g)return db('GET','groups/'+t.o,null,function(e,g){var w=!g||!g.o||g.a==S.uid||(g.y&&g.y[S.uid]);if(!e&&!w)return toast('"'+t.n+'" grubunda yalnızca yönetici mesaj gönderebilir',3500);fwdTo2(m,t)});fwdTo2(m,t)}
function fwdTo2(m,t){var src=CH,ex={fw:1},k;for(k in {m:1,th:1,w:1,s:1})if(m[k]!=null)ex[k]=m[k];
 if(m.k=='x'){openChat(t.o,t.n,t.g);post('x',m.x,ex);return toast('İletildi')}
 busy(true);db('GET','chats/'+src.cid+'/media/'+m.id,null,function(e,d){busy(false);if(e||!d)return toast('İletilemedi'+(e?' ('+e+')':''));
  openChat(t.o,t.n,t.g);post(m.k,m.x,ex,d);toast('İletildi')},null,240000)}
function sendLoc(){var c=CH,g=navigator.geolocation;if(!g)return toast('Konum desteklenmiyor');toast('Konum alınıyor…',20000);
 g.getCurrentPosition(function(p){if(CH!==c)return;$('toast').style.display='none';var la=p.coords.latitude.toFixed(5),lo=p.coords.longitude.toFixed(5);
  post('x','\ud83d\udccd Konumum\nhttps://maps.google.com/?q='+la+','+lo)},function(e){toast(e&&e.code==1?'Konum izni verilmedi':'Konum alınamadı (konum açık mı?)',3500)},{enableHighAccuracy:true,timeout:25000,maximumAge:60000})}
/* Konuşarak yaz: söylediğin yazıya dökülür, kutuya gelir; Gönder'e basınca yazı olarak gider */
var SRX=null;
function dictate(){if(!CH)return;if(!WEB){var r=nat('dictate');if(r=='ok')return;return toast(r=='perm'?'Mikrofon izni ver ve tekrar dene':'Bu telefonda konuşarak yazma yok (Google uygulaması gerekli)',3500)}
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('Bu tarayıcı konuşarak yazmayı desteklemiyor (Chrome ya da Safari kullan)',3500);
 try{if(SRX)SRX.abort()}catch(e){}var r2=SRX=new SR();r2.lang='tr-TR';r2.interimResults=false;r2.maxAlternatives=1;
 r2.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;window.elciDictated(t)};
 r2.onerror=function(e){toast(e&&e.error=='not-allowed'?'Mikrofon izni verilmedi':'Anlaşılamadı, tekrar dene',3000)};r2.onend=function(){SRX=null};
 try{r2.start();toast('Konuş… (bitince bekle)',4000)}catch(e){toast('Başlatılamadı')}}
window.elciDictated=function(t){t=String(t||'').trim();if(!CH||!t){if(CH)toast('Anlaşılamadı, tekrar dene');return}$('toast').style.display='none';
 var x=$('txt');x.value=(x.value.trim()?x.value.trim()+' ':'')+t;txtSize();drawBar();typing('x');toast('Yazıya döküldü. Kontrol et, sonra Gönder',3000)};
function loadMore(){var c=CH;c.limit+=40;c.ms.close();c.first=false;c.stick=false;c.ms=msgStream();toast('Eski mesajlar yükleniyor…')}
$('s-chat').querySelector('.back').onclick=function(){goHome()};
$('cmenu').onclick=function(){var c=CH;if(!c)return;
 var it=[{t:'Sohbette ara',f:searchChat},{t:'Konuşarak yaz (sesi yazıya dök)',f:dictate},{t:'Konum gönder',f:sendLoc},
  {t:muted(c.cid)?'Sesi aç (bildirimler açık)':'Sessize al',f:function(){toast(toggleList('mute',c.cid)?'Sessize alındı':'Sesi açıldı')}},
  {t:'Sohbeti temizle (yalnız benden)',f:function(){confirmBox('Bu sohbetteki mesajlar yalnız bu cihazda gizlensin mi?','Temizle',function(){var a=Object.keys(c.msgs).sort();if(a.length)LS.setItem('clr_'+c.cid,a[a.length-1]);refilter()})}}];
 if(c.g)it.push({t:'Grup bilgisi',f:groupInfo});
 else it.push({t:'Kişi bilgisi',f:contactInfo},
  c.blocked?{t:'Engeli kaldır',f:function(){block(false)}}:{t:'Engelle',red:true,f:function(){confirmBox(c.n+' engellensin mi? Sana mesaj gönderemez.','Engelle',function(){block(true)})}});
 menu(c.n,it)};
$('hdt').addEventListener('click',function(){if(CH){if(CH.g)groupInfo();else contactInfo()}});
$('av').parentNode.addEventListener('click',function(e){if(CH&&e.target.closest('#av')){if(CH.g)groupInfo();else contactInfo()}});
function contactInfo(){var c=CH;page(c.n,'<div class="ab">'+avatar(c.n,c.o)+'<h2>'+esc(c.n)+'</h2><small>'+esc(c.peer.p||'')+'</small></div><p style="text-align:center">'+esc(peerStatus())+'</p>')}
function block(on){var c=CH;db(on?'PUT':'DELETE','blocks/'+S.uid+'/'+c.o,on?true:null,function(e){if(e)return toast('Hata ('+e+')');c.blocked=on;toast(on?'Engellendi':'Engel kaldırıldı')})}
function delMsg(id){var c=CH,o={};o['chats/'+c.cid+'/msgs/'+id]=null;if(c.msgs[id]&&c.msgs[id].m)o['chats/'+c.cid+'/media/'+id]=null;
 db('PATCH','',o,function(e){if(e)toast('Silinemedi ('+e+')')})}

/* ---- Gönderme ---- */
function post(k,x,extra,b64,blob){var c=CH;if(!c)return;if(c.g&&c.gone)return toast('Bu grubun üyesi değilsin');if(!canWrite(c))return toast('Bu grupta yalnızca yönetici mesaj gönderebilir',3000);var m={f:S.uid,t:Date.now(),k:k,x:x},i;
 for(i in extra||{})m[i]=extra[i];
 if(c.mode&&c.mode.t=='r'){m.q=c.mode.q;c.mode=null;drawMode()}
 if(b64)typing(k=='i'?'i':k=='a'?'a':'f');
 var p={};for(i in m)p[i]=m[i];p.id='~'+m.t;p.pending=true;c.pend.push(p);c.unreadFrom=null;c.stick=true;drawChat();
 function done(e){c.pend=c.pend.filter(function(q){return q!==p});if(b64&&CH===c)typing('');if(e)toast(e==401||e==403?'Gönderilemedi (engellenmiş olabilirsin)':'Gönderilemedi, bağlantını kontrol et'+(e>0?' ('+e+')':''),3000);if(CH===c)drawChat()}
 function after(id){if(c.g&&!c.grp)return db('GET','groups/'+c.o,null,function(e,g){if(g&&g.m)c.grp=g;fan(id)});fan(id)}
 function fan(id){var u={},pre=k=='x'?x.slice(0,60):k=='a'?'':(x||''),me={o:c.o,n:c.n,l:pre,k:k,d:k=='a'?x:0,t:SV,f:S.uid,i:id,c:0},to=c.g?members(c):[c.o],j,b;
  if(c.g){me.g=1;me.sn=S.name}u['uchats/'+S.uid+'/'+c.cid]=me;
  for(j=0;j<to.length;j++){b='uchats/'+to[j]+'/'+c.cid+'/';u[b+'o']=c.g?c.o:S.uid;u[b+'n']=c.g?c.n:S.name;u[b+'l']=pre;u[b+'k']=k;u[b+'d']=k=='a'?x:0;u[b+'t']=SV;u[b+'f']=S.uid;u[b+'i']=id;u[b+'c']={'.sv':{increment:1}};
   if(c.g){u[b+'g']=1;u[b+'sn']=S.name}}
  db('PATCH','',u,function(e){if(e){for(j=0;j<to.length;j++)u['uchats/'+to[j]+'/'+c.cid+'/c']=1;db('PATCH','',u)}})}
 if(!b64)return db('POST','chats/'+c.cid+'/msgs',m,function(e,d){done(e);if(!e&&d)after(d.name)});
 db('POST','chats/'+c.cid+'/media',JSON.stringify(b64),function(e,d){if(e||!d)return done(e||-1);
  if(blob&&!(WEB&&k=='a'&&!canPlay(blob.type+'; codecs="opus"')))cache[d.name]=URL.createObjectURL(blob);
  db('PUT','chats/'+c.cid+'/msgs/'+d.name,m,function(e2){done(e2);if(!e2)after(d.name)})},null,300000)}
$('fab').onclick=function(){if(!CH)return;if(rec)return stopRec(true);if(!canWrite(CH))return toast('Bu grupta yalnızca yönetici mesaj gönderebilir',3000);
 var t=$('txt').value.trim();if(CH.mode&&CH.mode.t=='e')return editSave(t.slice(0,2000));
 if(t){if(t.length>2000)t=t.slice(0,2000);post('x',t);$('txt').value='';txtSize();drawBar();typing('');$('txt').focus()}else startRec()};
$('txt').addEventListener('input',function(){txtSize();drawBar();if(CH&&!(CH.mode&&CH.mode.t=='e'))typing($('txt').value.trim()?'x':'')});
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
  r.start().then(function(){o.t0=Date.now();vib(40);typing('a');drawBar();recTick();recT=setInterval(recTick,120)},function(){end();toast('Kayıt başlatılamadı')})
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
  r.start(1000);vib(40);typing('a');drawBar();recTick();recT=setInterval(recTick,120)
 },function(){rec=null;drawBar();toast('Mikrofon izni verilmedi',3000)})}
function recTick(){var o=rec;if(!o||!o.r)return;var s=(Date.now()-o.t0)/1000,lv=0.15,i;
 if(o.an){o.an.getByteTimeDomainData(o.buf);var mx=0;for(i=0;i<o.buf.length;i++){var v=Math.abs(o.buf[i]-128);if(v>mx)mx=v}lv=Math.min(1,mx/70)}
 o.lv.push(lv);$('sec').textContent=mmss(s);typing('a');
 var h='',a=o.lv.slice(-40);for(i=0;i<a.length;i++)h+='<b style="height:'+(3+a[i]*26)+'px"></b>';$('recwv').innerHTML=h;
 if(s>=(C.MAX_REC||120))stopRec(true)}
function packWave(lv){var n=24,out='',mx=0.05,v=[],i;if(!lv.length)return '';
 for(i=0;i<n;i++){var a=Math.floor(i*lv.length/n),b=Math.max(a+1,Math.floor((i+1)*lv.length/n)),s=0;for(var j=a;j<b&&j<lv.length;j++)s=Math.max(s,lv[j]);v.push(s);if(s>mx)mx=s}
 for(i=0;i<n;i++)out+=Math.min(9,Math.round(v[i]/mx*9));return out}
function stopRec(ok){var o=rec;if(!o)return;if(o.wait){rec=null;drawBar();return}if(o.stopping)return;o.stopping=1;o.ok=ok;o.dur=Math.round((Date.now()-o.t0)/1000);if(o.dur<1&&ok){o.ok=false;toast('Çok kısa')}if(!o.ok)typing('');
 try{o.r.stop()}catch(e){rec=null;drawBar()}}

/* ---- Oynatma ---- */
function stopPlay(){if(playing){try{playing.a.pause()}catch(e){}playing=null}}
function updProg(){if(!playing||scr!='chat')return;var kc=CH,kid=kc&&kc.kP&&kc.kP[playing.id];
 if(kid){var kg=kc.kG[kid],ke=D.querySelector('.wv[data-g="'+kid+'"]');if(!ke)return;var pos=kartPos(kc,kg),kp=kg.tot?pos/kg.tot:0,kb=ke.getElementsByTagName('b');
  for(var j=0;j<kb.length;j++)kb[j].className=j/kb.length<kp?'on':'';var kd=ke.parentNode.querySelector('.dur');if(kd)kd.textContent=hms(pos);return}
 var el=D.querySelector('.wv[data-id="'+playing.id+'"]');if(!el)return;
 var bs=el.getElementsByTagName('b');for(var i=0;i<bs.length;i++)bs[i].className=i/bs.length<playing.pr?'on':'';
 var d=el.parentNode.parentNode.querySelector('.dur');if(d)d.textContent=mmss(playing.cur)}
function openMsg(id,at){var m=CH.msgs[id];if(!m)return;
 if(m.k=='a'){if(playing&&playing.id==id){if(playing.paused){playing.a.play();playing.paused=false}else{playing.a.pause();playing.paused=true}return drawChat()}
  stopPlay();media(id,function(u){var a=new Audio(u),p={id:id,a:a,pr:0,cur:0,paused:false};playing=p;
   if(at)a.addEventListener('loadedmetadata',function(){try{a.currentTime=at}catch(e){}});
   a.ontimeupdate=function(){if(playing!==p)return;p.cur=a.currentTime;p.pr=a.duration&&isFinite(a.duration)?a.currentTime/a.duration:a.currentTime/(m.x||1);updProg();
    if(p.pr>.75&&!p.pf){p.pf=1;var c=CH,ix=c?c.order.indexOf(id):-1,nx=ix>=0?c.msgs[c.order[ix+1]]:null;if(nx&&nx.k=='a'&&!cache[nx.id])media(nx.id,function(){},true)}}; /* sonraki parça kesintisiz başlasın */
   try{a.playbackRate=spd()}catch(e){}volRoute(a);
   a.onended=function(){if(playing!==p)return;playing=null;var c=CH,ix=c?c.order.indexOf(id):-1,nx=ix>=0?c.msgs[c.order[ix+1]]:null;
    if(nx&&nx.k=='a')openMsg(nx.id);else drawChat()}; /* ardışık sesli mesajları sırayla çal */
   a.onerror=function(){if(playing===p){playing=null;toast('Bu ses dosyası oynatılamadı');drawChat()}};
   var pr=a.play();if(pr&&pr.catch)pr.catch(function(){});drawChat()})}
 else if(m.k=='d')fileOpen(id);
 else if(m.k=='i')media(id,function(u){$('big').src=u;$('view').className='ov';$('view').setAttribute('data-id',id);ovl='view';blurAll();drawChat()})}
var MQ={};
function media(id,cb0,q){if(cache[id])return cb0(cache[id]);if(!q)toast('İndiriliyor…',60000);if(MQ[id]){MQ[id].push(cb0);return}MQ[id]=[cb0];
 var c=CH,m=c.msgs[id],cb=function(u){var L=MQ[id]||[];delete MQ[id];if(!q||L.length>1)$('toast').style.display='none';for(var i=0;i<L.length;i++)L[i](u)};
 db('GET','chats/'+c.cid+'/media/'+id,null,function(e,d){var w=MQ[id]&&MQ[id].length>1;if(CH!==c){delete MQ[id];return}if(e||!d){delete MQ[id];return q&&!w?0:toast('Dosya alınamadı'+(e?' ('+e+')':''),3000)}
  if(!q)$('toast').style.display='none';var mt=m.m||'application/octet-stream';
  if(WEB&&m.k=='a'&&/ogg|webm/.test(mt)){var bytes=b64bytes(d);
   if(/webm/.test(mt)&&!canPlay('audio/webm; codecs="opus"')){var og=null;try{og=webm2ogg(bytes)}catch(e){}if(og){bytes=og;mt='audio/ogg'}}
   if(/ogg/.test(mt)&&!canPlay('audio/ogg; codecs="opus"'))return oggToWav(bytes,function(w){if(!w){delete MQ[id];return toast('Bu ses dosyası oynatılamadı')}cache[id]=URL.createObjectURL(w);cb(cache[id])});
   cache[id]=URL.createObjectURL(new Blob([bytes],{type:mt}));return cb(cache[id])}
  cache[id]=URL.createObjectURL(b64blob(d,mt));cb(cache[id])},null,180000)}
/* ---- Dosya ---- */
function fileOpen(id){var c=CH,m=c&&c.msgs[id];if(!m)return;
 if(WEB)return media(id,function(u){var a=D.createElement('a');a.href=u;a.download=m.x||'dosya';D.body.appendChild(a);a.click();a.remove()});
 toast('İndiriliyor…',60000);
 db('GET','chats/'+c.cid+'/media/'+id,null,function(e,d){if(e||!d)return toast('Dosya alınamadı'+(e?' ('+e+')':''),3000);
  var r=nat('saveFile',d,m.x||'dosya',m.m||'application/octet-stream');
  toast(r=='ok'?'İndirilenler/Elci klasörüne kaydedildi':r=='noapp'?'İndirilenler/Elci klasörüne kaydedildi (açacak uygulama yok)':r=='perm'?'Depolama izni verip tekrar dene':'Kaydedilemedi',3500)},null,180000)}
$('fil').onchange=function(){var f=this.files&&this.files[0];this.value='';if(f)sendFile(f)};
function sendFile(f){if(!CH)return;if(!f.size)return toast('Dosya boş');if(f.size>5*1048576)return toast('Dosya en fazla 5 MB olabilir',3000);
 var r=new FileReader();r.onload=function(){var b=String(r.result),i=b.indexOf(',');
  post('d',String(f.name||'dosya').slice(0,120),{m:String(f.type||'application/octet-stream').slice(0,100),s:f.size},b.slice(i+1),f)};
 r.onerror=function(){toast('Dosya okunamadı')};r.readAsDataURL(f)}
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
$('bgal').onclick=function(){menu('Gönder',[{t:'Galeriden fotoğraf',f:function(){$('gal').click()}},{t:'Kamera ile çek',f:camOpen},{t:'Dosya (belge, PDF, ses…)',f:function(){$('fil').click()}},{t:'Konuşarak yaz (sesi yazıya dök)',f:dictate},{t:'Konum gönder',f:sendLoc}])};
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
  var full=cv(C.PHOTO_PX||800,.7),th=cv(96,.5);URL.revokeObjectURL(u);
  if(full.length>400000)full=cv(640,.6);
  var cap=$('txt').value.trim().slice(0,500);$('txt').value='';txtSize();
  post('i',cap,{m:'image/jpeg',th:th},full,b64blob(full,'image/jpeg'))};
 i.onerror=function(){toast('Fotoğraf okunamadı')};i.src=u}

/* ================= Güncelleme ================= */
var UPD=null;
function vnum(v){var p=String(v||'0').split('.');return(+p[0]||0)*1e6+(+p[1]||0)*1e3+(+p[2]||0)}
function checkUpdate(force){if(!C.UPDATE_URL)return;var now=Date.now();if(!force&&now-(+LS.getItem('updT')||0)<6*3600000)return;
 xhr('GET',C.UPDATE_URL+'?t='+now,null,function(e,d){if(e||!d){if(force)toast('Denetlenemedi, internetini kontrol et',3000);return}
  var x=WEB?d.web:d.android,code=+nat('appCode')||0;
  if(!x||(code&&x.kod?x.kod<=code:vnum(x.surum)<=vnum(C.VERSION))){LS.setItem('updT',now);if(force)toast('Elçi güncel (sürüm '+C.VERSION+')',3000);return}
  if(!force&&(scr!='home'||ovl||(wide()&&CH)))return; /* sohbet ortasında rahatsız etme; sonra tekrar dener */
  LS.setItem('updT',now);showUpdate(x)})}
function showUpdate(x){UPD=x;
 page('Güncelleme var','<div class="ab"><img src="logo.svg" alt=""><h2>Elçi '+esc(x.surum)+'</h2><small>Yüklü sürüm: '+esc(C.VERSION)+'</small></div>'+
  (x.notlar?'<h3>Yenilikler</h3><p>'+esc(x.notlar).replace(/\n/g,'<br>')+'</p>':'')+
  (WEB?'<button class="pbtn pri" data-act="upd">Şimdi yenile</button>':
  '<button class="pbtn pri" data-act="upd">Güncellemeyi indir</button><p style="font-size:13.5px;color:#6b7f93">İnen dosyaya dokun ve <b>Güncelle</b> de. Mesajların, grupların ve hesabın silinmez.</p>')+
  '<button class="pbtn" data-act="close">Sonra</button>')}

/* ================= Gruplar ================= */
function contacts(ex){var r=[],i;for(i=0;i<H.items.length;i++){var c=H.items[i];if(!c.g&&c.o&&!(ex&&ex[c.o]))r.push({uid:c.o,n:c.n})}
 r.sort(function(a,b){return fold(a.n)<fold(b.n)?-1:1});return r}
function pickList(list){var h='';for(var i=0;i<list.length;i++){picCheck(list[i].uid);
  h+='<div class="it pk" data-pk="'+esc(list[i].uid)+'">'+avatar(list[i].n,list[i].uid)+'<div class="cb"><div class="r1"><b>'+esc(list[i].n)+'</b></div></div><i class="ck"></i></div>'}
 return h}
function picked(){var r=[],a=$('pc').querySelectorAll('.pk.on');for(var i=0;i<a.length;i++)r.push(a[i].getAttribute('data-pk'));return r}
function newGroup(){var L=contacts();
 page('Yeni grup','<div class="gnew">'+avatar('?','',' id="gav"').replace('?',ic(P.group,40))+'<input id="gname" maxlength="40" placeholder="Grup adı"></div>'+
  (L.length?'<h3>Üyeleri seç</h3><div class="plist">'+pickList(L)+'</div><button class="pbtn pri" data-act="mkgrp">Grubu oluştur</button>':
  '<p>Sohbet listende kişi yok. Önce gruba katmak istediğin kişilerle birer sohbet başlat, sonra grubu kur.</p>'));
 setTimeout(function(){var g=$('gname');if(g&&!(window.matchMedia&&matchMedia('(pointer:coarse)').matches))g.focus()},80)}
function grpEntry(gid,n,l,me){return {o:gid,g:1,n:n,l:l,k:'x',d:0,t:SV,f:S.uid,i:'',c:me?0:1,sn:S.name}}
function grpMember(u){var c=CH;if(!c||!c.grp||c.grp.a!=S.uid||u==S.uid)return;var g=c.grp,yz=!!(g.y&&g.y[u]),it=[];
 if(g.o)it.push({t:yz?'Mesaj yazma iznini kaldır':'Mesaj yazabilsin',f:function(){db(yz?'DELETE':'PUT','groups/'+c.o+'/y/'+u,yz?null:true,function(e){if(e)return toast('Kaydedilemedi ('+e+')');
  if(!g.y)g.y={};if(yz)delete g.y[u];else g.y[u]=true;toast(yz?nameOf(u)+' artık mesaj gönderemez':nameOf(u)+' mesaj gönderebilir');if(ovl=='page')groupInfo()})}});
 it.push({t:'Gruptan çıkar',red:true,f:function(){confirmBox(nameOf(u)+' gruptan çıkarılsın mı?','Çıkar',function(){
  var o={};o['groups/'+c.o+'/m/'+u]=null;o['groups/'+c.o+'/y/'+u]=null;o['uchats/'+u+'/'+c.o]=null;
  db('PATCH','',o,function(e){if(e)return toast('Çıkarılamadı ('+e+')');if(c.grp&&c.grp.m)delete c.grp.m[u];toast('Üye çıkarıldı');if(ovl=='page')groupInfo();drawHead()})})}});
 menu(nameOf(u),it)}
var GA={
 mkgrp:function(){var n=($('gname').value||'').replace(/\s+/g,' ').trim(),us=picked(),i;
  if(!n)return toast('Grup adını yaz');if(!us.length)return toast('En az bir kişi seç');
  var gid='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),m={},o={};m[S.uid]=true;for(i=0;i<us.length;i++)m[us[i]]=true;
  o['groups/'+gid]={n:n,a:S.uid,t:SV,m:m};
  for(var u in m)o['uchats/'+u+'/'+gid]=grpEntry(gid,n,u==S.uid?'Grubu oluşturdun':S.name+' seni gruba ekledi',u==S.uid);
  busy(true);db('PATCH','',o,function(e){busy(false);if(e)return toast('Grup kurulamadı ('+e+')');closePage();openChat(gid,n,true);toast('Grup kuruldu')})},
 gren:function(){var c=CH;ask('Grup adı',c.n,function(n){n=n.replace(/\s+/g,' ').trim();if(!n||n.length>40)return toast('Geçersiz ad');
  var o={},ks=Object.keys(c.grp.m);o['groups/'+c.o+'/n']=n;for(var i=0;i<ks.length;i++)o['uchats/'+ks[i]+'/'+c.o+'/n']=n;
  db('PATCH','',o,function(e){if(e)return toast('Kaydedilemedi ('+e+')');c.n=n;c.grp.n=n;toast('Grup adı değişti');if(ovl=='page')groupInfo();drawHead()})})},
 gro:function(){var c=CH,on=!(c.grp&&c.grp.o);
  confirmBox(on?'Bu grupta yalnızca sen (yönetici) ve izin verdiğin üyeler mesaj gönderebilsin mi? Diğer üyeler sadece okuyup dinleyebilir.':'Gruptaki herkes yeniden mesaj gönderebilsin mi?',on?'Yalnızca yönetici':'Herkese aç',function(){
  db(on?'PUT':'DELETE','groups/'+c.o+'/o',on?true:null,function(e){if(e)return toast('Kaydedilemedi ('+e+')'+(e==401||e==403?' — Firebase kuralları güncel değil':''),5000);
   c.grp.o=on||undefined;toast(on?'Artık yalnızca yönetici mesaj gönderebilir':'Herkes mesaj gönderebilir',3000);groupInfo();drawChat()})})},
 gpic:function(){var c=CH;pickPic(function(b){grpPic(c,b)})},
 gpicx:function(){grpPic(CH,null)},
 gadd:function(){var c=CH,L=contacts(c.grp.m);
  if(!L.length)return toast('Sohbet listende eklenecek başka kişi yok',3000);
  page('Üye ekle','<div class="plist">'+pickList(L)+'</div><button class="pbtn pri" data-act="addm">Seçilenleri ekle</button>')},
 addm:function(){var c=CH,us=picked(),o={},i;if(!us.length)return toast('En az bir kişi seç');
  for(i=0;i<us.length;i++){o['groups/'+c.o+'/m/'+us[i]]=true;o['uchats/'+us[i]+'/'+c.o]=grpEntry(c.o,c.n,S.name+' seni gruba ekledi',false)}
  busy(true);db('PATCH','',o,function(e){busy(false);if(e)return toast('Eklenemedi ('+e+')');for(i=0;i<us.length;i++)c.grp.m[us[i]]=true;
   names(us,function(){drawHead()});toast(us.length+' kişi eklendi');groupInfo()})},
 gleave:function(){var c=CH;confirmBox('"'+c.n+'" grubundan çıkılsın mı?','Gruptan çık',function(){var o={};o['groups/'+c.o+'/m/'+S.uid]=null;o['uchats/'+S.uid+'/'+c.o]=null;
  db('PATCH','',o,function(e){if(e)return toast('Çıkılamadı ('+e+')');closePage();goHome();toast('Gruptan çıktın')})})},
 upd:function(){var x=UPD;closePage();if(!x)return;if(WEB){location.reload();return}
  if(nat('installApk',x.url)=='ok')return toast('İndiriliyor… Bitince kurulum ekranı kendiliğinden açılır, Güncelle de',6000);
  if(nat('openUrl',x.url)!='ok'&&x.url)location.href=x.url;toast('İndiriliyor… Bitince dosyaya dokunup Güncelle de',5000)},
 gdel:function(){var c=CH;confirmBox('"'+c.n+'" grubu ve tüm mesajları herkes için silinsin mi?','Grubu sil',function(){
  var o={},ks=Object.keys(c.grp.m);o['groups/'+c.o]=null;o['chats/'+c.o]=null;o['gpics/'+c.o]=null;for(var i=0;i<ks.length;i++)o['uchats/'+ks[i]+'/'+c.o]=null;
  busy(true);db('PATCH','',o,function(e){busy(false);if(e)return toast('Silinemedi ('+e+')');picSet(c.o,null);closePage();goHome();toast('Grup silindi')})})}};
function grpPic(c,b64){var v=Date.now(),o={};o['gpics/'+c.o]=b64||null;o['groups/'+c.o+'/v']=b64?v:null;busy(true);
 db('PATCH','',o,function(e){busy(false);if(e)return toast('Kaydedilemedi ('+e+')');picSet(c.o,b64,v);redraw();if(ovl=='page')groupInfo();toast(b64?'Grup fotoğrafı güncellendi':'Grup fotoğrafı kaldırıldı')})}
function groupInfo(){var c=CH;if(!c||!c.g)return;var g=c.grp;if(!g)return toast(c.gone?'Bu grubun üyesi değilsin':'Grup bilgisi yükleniyor…');
 var adm=g.a==S.uid,ks=Object.keys(g.m),i,st=$('pc').scrollTop,h='<div class="ab ginfo">'+avatar(c.n,c.o)+'<h2>'+esc(c.n)+'</h2><small>Grup · '+ks.length+' üye</small></div>';
 if(adm)h+='<button class="pbtn" data-act="gadd">Üye ekle</button><button class="pbtn" data-act="gren">Grup adını değiştir</button><button class="pbtn" data-act="gpic">Grup fotoğrafı seç</button>'+(picUrl(c.o)?'<button class="pbtn" data-act="gpicx">Grup fotoğrafını kaldır</button>':'')+'<button class="pbtn" data-act="gro">Mesaj gönderme: <b>'+(g.o?'Yalnızca yönetici':'Herkes')+'</b> (değiştir)</button>';
 else if(g.o)h+='<p class="hint">Bu grupta yalnızca yönetici'+(g.y&&g.y[S.uid]?' ve sen':'')+' mesaj gönderebilir.</p>';
 ks.sort(function(a,b){return a==g.a?-1:b==g.a?1:fold(nameOf(a))<fold(nameOf(b))?-1:1});
 h+='<h3>Üyeler</h3><div class="plist">';
 for(i=0;i<ks.length;i++){var u=ks[i];picCheck(u);h+='<div class="it gm" data-gm="'+esc(u)+'">'+avatar(nameOf(u),u)+'<div class="cb"><div class="r1"><b>'+esc(u==S.uid?'Sen':nameOf(u))+'</b>'+(u==g.a?'<small class="adm">'+ic(P.crown,14)+'Yönetici</small>':g.o&&g.y&&g.y[u]?'<small class="adm">Yazabilir</small>':'')+'</div></div></div>'}
 h+='</div>'+(adm?(ks.length>1?'<p class="hint">'+(g.o?'Bir üyeye mesaj yazma izni vermek ya da onu çıkarmak için adına dokun.':'Bir üyeyi çıkarmak için adına dokun.')+'</p>':'')+'<button class="pbtn red" data-act="gdel">Grubu sil</button>':'<button class="pbtn red" data-act="gleave">Gruptan çık</button>');
 var re=ovl=='page'&&$('pt').textContent=='Grup bilgisi';page('Grup bilgisi',h);if(re)$('pc').scrollTop=st}

/* ================= Geri tuşu / görünürlük (Android köprüsü) ================= */
window.elciBack=function(){
 if(ovl=='call'){if(!CALL)callClose();else toast(CALL.st=='on'?'Kapatmak için kırmızı düğmeye bas':'Kırmızı düğme: reddet / iptal');return true}
 if(!$('busy').classList.contains('hide'))return true;
 if(ovl=='menu'){closeMenu();return true}
 if(ovl=='view'){closeView();return true}
 if(ovl=='cam'){camClose();return true}
 if(ovl=='page'){closePage();return true}
 if(rec){stopRec(false);return true}
 if(scr=='chat'&&CH&&CH.mode){setMode(null);return true}
 if(scr=='chat'||scr=='find'){goHome();return true}
 return false};
D.addEventListener('keydown',function(e){if(e.key=='Escape'&&window.elciBack())e.preventDefault()});
/* Çalarken # sesi aç, * kıs (tuşlu Android telefonlar) */
D.addEventListener('keydown',function(e){if((e.key=='#'||e.key=='*')&&playing&&!playing.paused&&scr=='chat'&&!ovl&&D.activeElement!=$('txt')){e.preventDefault();volStep(e.key=='#'?1:-1)}});
$('txt').addEventListener('keydown',function(e){if(e.key=='Enter'&&!e.shiftKey&&WEB&&window.matchMedia&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('fab').click()}});
window.addEventListener('resize',function(){if(wide())drawHome()});
/* Siteden yeni kod indi: ana ekrandayken sessizce yenile */
var RELOAD=false;
window.elciCodeUpdated=function(v){RELOAD=true;toast('Elçi '+v+' indirildi, yenileniyor…',3000);setTimeout(reloadIfIdle,1500)};
function reloadIfIdle(){if(RELOAD&&(scr=='home'||scr=='auth')&&!ovl&&!rec&&!(CH&&scr=='chat'))location.reload()}
window.elciOpen=function(cid){if(S.uid&&cid){if(!booted){pendingGo=cid;return}gotoCid(cid,true)}};
var booted=false,pendingGo=null;
function setVis(v){if(v==VIS)return;VIS=v;if(!S.uid||!scr||scr=='auth')return;
 if(WEB){if(v){heartbeat();markRead();if(scr=='home'||wide())drawHome()}else{stopRec(false);if(ovl=='cam')camClose()}return}
 if(!v){if(H.st){H.st.close();H.st=null}ringBg(!NATIVE_RING);if(CH){closeStreams(CH);CH.paused=true}clearInterval(hb);stopRec(false);if(ovl=='cam')camClose()}
 else{startHome();if(PENDRING){var pr=PENDRING;PENDRING=null;onRing(pr)}if(CH&&CH.paused&&!CALL){var c=CH;c.paused=false;c.readSent=null;chatStreams(c)}
  if(scr=='home')drawHome()}}
window.elciVis=setVis;
D.addEventListener('visibilitychange',function(){setVis(!D.hidden)});
function gotoCid(cid,play){if(!cid||!S.uid)return;var g=cid.indexOf('_')<0,o=g?cid:cid.replace(S.uid,'').replace('_','');if(!o||o==S.uid)return;
 if(ovl=='menu')closeMenu();if(ovl=='page')closePage();if(ovl=='view')closeView();if(ovl=='cam')camClose();
 if(CH&&CH.cid==cid){if(scr!='chat')show('chat');if(play){var m=CH.msgs[CH.order[CH.order.length-1]];if(m&&m.k=='a'&&m.f!=S.uid&&!(playing&&playing.id==m.id))openMsg(m.id)}return}
 var it=itemOf(cid);openChat(o,it?it.n:'',g,play)}


var PF=WEB?'w':'a',CAN_VIDEO=true,CN=null,NATIVE_RING=!WEB&&(+nat('appCode')||0)>=6,MOBILE=/Android|iPhone|iPad|Mobile/.test(navigator.userAgent);
function callHidden(){return NATIVE_RING&&!VIS}
function callPrep(){if(rec)stopRec(false);stopPlay();chatPause();if(ovl=='menu')closeMenu();if(ovl=='page')closePage();if(ovl=='view')closeView();if(ovl=='cam')camClose();blurAll()}
function callOpen(){$('call').style.display='flex';ovl='call'}
function callClose(){$('call').style.display='none';$('call').removeAttribute('data-id');ovl=null;chatResume()}
function cbtn(a,i,cls,l){return '<button class="cb'+(cls?' '+cls:'')+'" data-a="'+a+'" aria-label="'+l+'">'+ic(CP[i],28)+'<span>'+l+'</span></button>'}
function callBtns(c){var h='';
 if(c){if(!c.out&&c.st=='ring')h=cbtn('hang','end','red','Reddet')+cbtn('acc',c.v&&CAN_VIDEO?'cam':'call','green','Cevapla');
  else{h=cbtn('mute',c.muted?'micOff':'mic',c.muted?'on':'',c.muted?'Sesi aç':'Sessiz');
   if(NATIVE_RING)h+=cbtn('spk','spk',c.spk?'on':'','Hoparlör');
   if(c.camOn){h+=cbtn('cam',c.camOff?'camOff':'cam',c.camOff?'on':'','Kamera');if(MOBILE)h+=cbtn('flip','flip','','Çevir')}
   h+=cbtn('hang','end','red',c.st=='on'?'Kapat':'İptal')}}
 $('cbtn').innerHTML=h}
function callNative(c){nat('callState',c?JSON.stringify({v:c.v?1:0,spk:c.spk?1:0}):'')}
function callNotify(on){if(CN){try{CN.close()}catch(e){}CN=null}
 if(on&&WEB&&D.hidden&&CALL&&window.Notification&&Notification.permission=='granted'){var t=(CALL.v?'Görüntülü':'Sesli')+' arama… Cevaplamak için dokun';
  try{CN=new Notification(CALL.n||'Elçi',{body:t,tag:'elci-call',requireInteraction:true,icon:'icon-192.png'});CN.onclick=function(){try{window.focus()}catch(e){}CN.close()}}catch(e){}}}
$('cbtn').onclick=function(e){var b=e.target;while(b&&b!==this&&!b.getAttribute('data-a'))b=b.parentNode;if(!b||b===this)return;var a=b.getAttribute('data-a');
 if(a=='acc')callAccept();else if(a=='hang')callHang();else if(a=='mute')callMute();else if(a=='spk')callSpk();else if(a=='cam')callCam();else if(a=='flip')callFlip()};
$('bcall').onclick=function(){callStart(0)};$('bvid').onclick=function(){callStart(1)};
ANSWER_ID=String(nat('pendingAnswer')||'');
window.elciAnswer=function(id){ANSWER_ID=String(id||'');if(CALL&&CALL.id==ANSWER_ID){ANSWER_ID='';callAccept()}};

/* ================= Sesli / görüntülü arama =================
   Android, web ve KaiOS birbirine doğrudan (WebRTC) bağlanır.
   Cloud Phone WebRTC desteklemediği için onunla görüşmede ses 1 saniyelik parçalar hâlinde,
   görüntü de sık güncellenen fotoğraflar olarak Firebase üzerinden aktarılır (gecikmeli). */
var CALL=null,RW=null,HANDLED={},ANSWER_ID='',PENDRING=null,CTONE='',CTONEK='';
var ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}];
var CP={call:'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
 end:'M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z',
 cam:'M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z',
 camOff:'M21 6.5l-4 4V7c0-.55-.45-1-1-1H9.82L21 17.18V6.5zM3.27 2L2 3.27 4.73 6H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.21 0 .39-.08.54-.18L19.73 21 21 19.73 3.27 2z',
 mic:'M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z',
 micOff:'M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18l5.98 5.99zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5.3-2.1-5.3-5.1H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c.91-.13 1.77-.45 2.54-.9L19.73 21 21 19.73 4.27 3z',
 spk:'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
 flip:'M20 4h-3.17L15 2H9L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-5 11.5V13H9v2.5L5.5 12 9 8.5V11h6V8.5l3.5 3.5-3.5 3.5z'};
function rtcOK(){return !!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
function relayOK(){return !!(window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
function stopS(s){try{s.getTracks().forEach(function(t){t.stop()})}catch(e){}}
function peerPF(c){return c.out?(c.i&&c.i.bp)||'':c.ap||''}

/* ---- Gelen aramalar: zil kaydı uchats/<ben>/ring altında durur; sohbet listesi akışı onu zaten getirir
   (ayrı bağlantı açmayız: tarayıcı aynı sunucuya en fazla 6 bağlantı açar). Liste akışı kapalıyken
   (KaiOS arka planda) yalnız zil için küçük bir akış açılır. ---- */
function ringPath(u){return 'uchats/'+u+'/ring'}
function ringSeen(r){if(r&&r.id)onRing(r)}
function ringBg(on){if(RW){RW.close();RW=null}if(on&&S.uid)RW=stream(ringPath(S.uid),'',function(t){if(t&&t.id)onRing(t)})}
function ringStop(){ringBg(false);if(CALL)callHang()}
function chatPause(){if(CH&&!CH.paused){closeStreams(CH);CH.paused=true;CH.cpause=1}}
function chatResume(){if(CH&&CH.cpause){CH.cpause=0;if(!D.hidden&&CH.paused){CH.paused=false;CH.readSent=null;chatStreams(CH)}}}
function onRing(r){if(HANDLED[r.id]||(CALL&&CALL.id==r.id))return;
 if(CALL){HANDLED[r.id]=1;db('PATCH','calls/'+r.id+'/i',{st:'busy'});db('DELETE',ringPath(S.uid));return}
 if(callHidden()){PENDRING=r;return}
 HANDLED[r.id]=1;
 /* "Telefona ulaştı" işareti; aynı zamanda aramanın eskimiş olup olmadığını sunucu saatiyle anlarız */
 db('PATCH','calls/'+r.id+'/i',{rr:SV},function(e){
  db('GET','calls/'+r.id+'/i',null,function(e2,i){
   if(e||e2||!i||i.st!='ring'||i.b!=S.uid||!i.t||!i.rr||i.rr-i.t>40000){db('DELETE',ringPath(S.uid));return}
   if(CALL)return db('PATCH','calls/'+r.id+'/i',{st:'busy'});
   callIncoming(r.id,i)})})}
function callIncoming(id,i){var n=i.n||'?',k;for(k=0;k<H.items.length;k++)if(H.items[k].cid==i.cid&&!H.items[k].g)n=H.items[k].n||n;
 var c=CALL={id:id,o:i.a,n:n,cid:i.cid,out:false,v:i.v?1:0,st:'ring',ap:i.ap||'',i:i};
 callPrep();callUI();ringTone('in');callInfo(c);callNotify(true);
 c.tmo=setTimeout(function(){if(CALL===c&&c.st=='ring')callFinish("miss")},((C.RING_SEC||45)+5)*1000);
 if(ANSWER_ID==id){ANSWER_ID='';callAccept()}}

/* ---- Arama başlat ---- */
function callStart(v){var h=CH;if(!h||h.g)return;if(CALL)return toast('Zaten bir görüşmedesin');
 if(h.blocked)return toast('Engellediğin kişiyi arayamazsın');
 if(!rtcOK()&&!relayOK())return toast('Bu telefon arama desteklemiyor',3000);
 v=v&&CAN_VIDEO?1:0;
 var id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),c=CALL={id:id,o:h.o,n:h.n,cid:h.cid,out:true,v:v,st:'ring'};
 callPrep();callUI();callStatus('Aranıyor…');
 getMedia(v,function(s){if(CALL!==c)return stopS(s);c.ls=s;showLocal();
   if(c.pendO){var o=c.pendO;c.pendO=null;p2pAnswer(o)}if(c.rl&&!c.rl.r)relayRec()},
  function(){if(CALL===c){toast('Mikrofon izni verilmedi',3000);callHang()}});
 db('PUT','calls/'+id+'/i',{a:S.uid,b:c.o,cid:c.cid,n:S.name||'',v:v,st:'ring',ap:PF,t:SV},function(e){if(CALL!==c)return;
  if(e)return callFinish('fail','Arama yapılamıyor');
  callInfo(c);
  db('PUT',ringPath(c.o),{id:id,f:S.uid,n:S.name||'',cid:c.cid,pf:PF,v:v,t:SV},function(e2){if(CALL!==c)return;
   if(e2){db('PATCH','calls/'+id+'/i',{st:'busy'});return callFinish('busy')}
   if(c.st=='ring')ringTone('out');
   c.tmo=setTimeout(function(){if(CALL===c&&c.st=='ring'){db('PATCH','calls/'+id+'/i',{st:'no'});callFinish('no')}},(C.RING_SEC||45)*1000)})})}
function callInfo(c){c.is=stream('calls/'+c.id+'/i','',function(t){onInfo(c,t)},null,function(){if(CALL===c)callFinish(c.st=='ring'&&!c.out?'miss':'end')})}
function onInfo(c,t){if(CALL!==c)return;
 if(!t||!t.st){if(c.seen)callFinish(c.st=='ring'&&!c.out?'miss':'end');return}
 c.seen=1;c.i=t;
 if(t.st=='end'||t.st=='red'||t.st=='busy'||t.st=='no')return callFinish(c.st=='ring'&&!c.out?'miss':t.st);
 if(c.out){
  if(t.rr&&c.st=='ring'&&!c.rang){c.rang=1;callStatus('Çalıyor…')}
  if(t.st=='acc'&&c.st=='ring'){c.st='conn';c.m=t.m||'p';clearTimeout(c.tmo);ringTone('');callStatus('Bağlanıyor…');callUI();connTimeout(c);if(c.m=='r')relayStart()}
  if(c.m=='p'&&t.o&&!c.answered){c.answered=1;if(c.ls)p2pAnswer(t.o);else c.pendO=t.o}}
 else{
  if(t.st=='acc'&&c.st=='ring')return callFinish('other');
  if(c.m=='p'&&t.s&&!c.gotAns&&c.pc){c.gotAns=1;c.pc.setRemoteDescription(new RTCSessionDescription({type:'answer',sdp:t.s})).then(null,function(){callFail('Bağlantı kurulamadı')})}}}

/* ---- Cevapla / reddet / kapat ---- */
function callAccept(){var c=CALL;if(!c||c.out||c.st!='ring')return;c.st='conn';clearTimeout(c.tmo);ringTone('');callNotify(false);
 db('DELETE',ringPath(S.uid));
 c.m=(PF=='c'||c.ap=='c'||!rtcOK())?'r':'p';
 callStatus('Bağlanıyor…');callUI();connTimeout(c);
 getMedia(c.v&&CAN_VIDEO,function(s){if(CALL!==c)return stopS(s);c.ls=s;showLocal();
   db('PATCH','calls/'+c.id+'/i',{st:'acc',m:c.m,bp:PF,at:SV},function(e){if(e&&CALL===c)callFail('Bağlantı kurulamadı')});
   if(c.m=='r')relayStart();else p2pOffer(c)},
  function(){if(CALL===c){toast('Mikrofon izni verilmedi',3000);callHang()}})}
function callHang(){var c=CALL;if(!c)return;
 if(!c.out&&c.st=='ring'){db('PATCH','calls/'+c.id+'/i',{st:'red'});db('DELETE',ringPath(S.uid));return callFinish('red_me')}
 db('PATCH','calls/'+c.id+'/i',{st:'end'});callFinish('end_me')}
function callFail(m){var c=CALL;if(!c)return;db('PATCH','calls/'+c.id+'/i',{st:'end'});callFinish('fail',m)}
function connTimeout(c){c.ct=setTimeout(function(){if(CALL===c&&c.st!='on')callFail('Bağlantı kurulamadı. İnternetini kontrol et.')},30000)}
function callFinish(why,msg){var c=CALL;if(!c)return;CALL=null;HANDLED[c.id]=1;
 clearTimeout(c.tmo);clearTimeout(c.ct);clearTimeout(c.dt);clearInterval(c.ti);clearInterval(c.ft);
 if(c.rl){clearTimeout(c.rl.tm);try{if(c.rl.r&&c.rl.r.state!='inactive')c.rl.r.stop()}catch(e){}c.rl.q=[]}
 if(c.is)c.is.close();if(c.xs)c.xs.close();if(c.fs)c.fs.close();
 if(c.pc)try{c.pc.close()}catch(e){}
 if(c.ls)stopS(c.ls);
 ringTone('');callNotify(false);callNative(null);
 if(c.wl)try{c.wl.unlock()}catch(e){}
 var rv=$('rv'),ra=$('cra');try{rv.pause();rv.srcObject=null}catch(e){}try{ra.pause();ra.removeAttribute('src')}catch(e){}
 try{$('lv').srcObject=null}catch(e){}
 var dur=c.t0?Math.round((Date.now()-c.t0)/1000):0,kind=c.v?'Görüntülü arama':'Sesli arama';
 if(c.out){
  if(c.st=='ring')db('DELETE',ringPath(c.o));
  callLog(c,dur?'📞 '+kind+' · '+mmss(dur):why=='red'?'📞 '+kind+' · reddedildi':why=='busy'?'📞 '+kind+' · meşgul':'📞 Cevapsız '+kind.toLowerCase());
  setTimeout(function(){db('DELETE','calls/'+c.id)},5000)}
 var t=msg||(dur?'Arama bitti · '+mmss(dur):why=='red'?'Arama reddedildi':why=='busy'?'Şu an başka bir görüşmede':why=='no'?'Cevap vermedi':why=='miss'?'Cevapsız arama':why=='other'?'Başka cihazda cevaplandı':why=='red_me'?'Reddedildi':'Arama bitti');
 callStatus(t);$('call').className='end';callBtns(null);
 setTimeout(function(){if(!CALL)callClose()},why=='red_me'||why=='other'?600:1600)}
function callLog(c,txt){var o=c.o,cid=c.cid,pre=txt.slice(0,60);if(!cid)return;
 db('POST','chats/'+cid+'/msgs',{f:S.uid,t:Date.now(),k:'x',x:txt},function(e,d){if(e||!d)return;var id=d.name,u={},b='uchats/'+o+'/'+cid+'/';
  u['uchats/'+S.uid+'/'+cid]={o:o,n:c.n||'',l:pre,k:'x',d:0,t:SV,f:S.uid,i:id,c:0};
  u[b+'o']=S.uid;u[b+'n']=S.name||'';u[b+'l']=pre;u[b+'k']='x';u[b+'d']=0;u[b+'t']=SV;u[b+'f']=S.uid;u[b+'i']=id;u[b+'c']={'.sv':{increment:1}};
  db('PATCH','',u,function(e2){if(e2){u[b+'c']=1;db('PATCH','',u)}})})}

/* ---- Medya ---- */
function getMedia(v,ok,fail){var md=navigator.mediaDevices;if(!md||!md.getUserMedia)return fail();
 var a={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
 md.getUserMedia({audio:a,video:v?{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:15,max:20}}:false}).then(ok,function(){
  if(v)md.getUserMedia({audio:a}).then(function(s){toast('Kamera açılamadı, yalnız ses',3000);ok(s)},fail);else fail()})}
function attach(el,s){try{if('srcObject' in el)el.srcObject=s;else if('mozSrcObject' in el)el.mozSrcObject=s;else el.src=URL.createObjectURL(s)}catch(e){}
 try{var p=el.play();if(p&&p.then)p.then(null,function(){})}catch(e){}}
function showLocal(){var c=CALL,lv=$('lv');if(!c||!c.ls)return;var has=c.ls.getVideoTracks().length>0;c.camOn=has;
 if(has)attach(lv,c.ls);callUI()}
function showRemote(s){var c=CALL;if(!c)return;c.rs=s;attach($('rv'),s);if(s.getVideoTracks&&s.getVideoTracks().length)c.vin=1;callUI()}

/* ---- Doğrudan bağlantı (WebRTC) ---- */
function mkPC(c){var pc=new RTCPeerConnection({iceServers:ICE});c.pc=pc;
 if(pc.addTrack)c.ls.getTracks().forEach(function(t){pc.addTrack(t,c.ls)});else pc.addStream(c.ls);
 if('ontrack' in pc)pc.ontrack=function(e){var s=e.streams&&e.streams[0];if(!s){if(!c.rsx)c.rsx=new MediaStream();c.rsx.addTrack(e.track);s=c.rsx}if(CALL===c)showRemote(s)};
 else pc.onaddstream=function(e){if(CALL===c)showRemote(e.stream)};
 pc.oniceconnectionstatechange=function(){if(CALL!==c)return;var s=pc.iceConnectionState;
  if(s=='connected'||s=='completed'){clearTimeout(c.dt);callOn(c)}
  else if(s=='failed')callFail('Bağlantı kurulamadı');
  else if(s=='disconnected'){clearTimeout(c.dt);callStatus('Bağlantı zayıf…');c.dt=setTimeout(function(){if(CALL===c&&pc.iceConnectionState!='connected'&&pc.iceConnectionState!='completed')callFail('Bağlantı koptu')},12000)}};
 return pc}
function gather(pc,cb){var done=false,t,t2;function fin(){if(done)return;done=true;clearTimeout(t);clearTimeout(t2);cb(pc.localDescription.sdp)}
 t=setTimeout(fin,4000);
 pc.onicecandidate=function(e){if(!e.candidate)return fin();if(/ typ (srflx|relay)/.test(e.candidate.candidate||'')&&!t2)t2=setTimeout(fin,600)}}
function p2pOffer(c){var pc;try{pc=mkPC(c)}catch(e){return callFail('Bu cihazda görüşme başlatılamadı')}
 gather(pc,function(sdp){if(CALL===c)db('PATCH','calls/'+c.id+'/i',{o:sdp})});
 pc.createOffer({offerToReceiveAudio:true,offerToReceiveVideo:!!c.v}).then(function(o){return pc.setLocalDescription(o)}).then(null,function(){callFail('Bağlantı kurulamadı')})}
function p2pAnswer(sdp){var c=CALL,pc;if(!c)return;try{pc=mkPC(c)}catch(e){return callFail('Bu cihazda görüşme başlatılamadı')}
 gather(pc,function(s){if(CALL===c)db('PATCH','calls/'+c.id+'/i',{s:s})});
 pc.setRemoteDescription(new RTCSessionDescription({type:'offer',sdp:sdp})).then(function(){return pc.createAnswer()}).then(function(a){return pc.setLocalDescription(a)}).then(null,function(){callFail('Bağlantı kurulamadı')})}
function callOn(c){if(c.st=='on')return;c.st='on';c.t0=Date.now();clearTimeout(c.ct);ringTone('');
 if(!c.spkSet){c.spkSet=1;c.spk=!!c.v}callNative(c);
 try{if(navigator.requestWakeLock)c.wl=navigator.requestWakeLock('cpu')}catch(e){}
 c.ti=setInterval(function(){if(CALL===c)callStatus(mmss((Date.now()-c.t0)/1000)+(c.m=='r'?' · gecikmeli':''))},1000);
 callStatus('0:00'+(c.m=='r'?' · gecikmeli':''));callUI()}

/* ---- Cloud Phone için aktarma (ses parçaları + görüntü kareleri) ---- */
function relayStart(){var c=CALL;if(!c||c.rl)return;c.rl={n:0,q:[],busy:false,last:-1,pend:0};
 c.xs=stream('calls/'+c.id+'/x/'+c.o,'',function(t,p){relayIn(c,p)});
 var pp=peerPF(c);
 if(c.v&&(pp=='a'||pp=='w'))c.fs=stream('calls/'+c.id+'/f/'+c.o,'',function(t,p){if(CALL===c&&p&&p.path=='/'&&typeof p.data=='string'){$('rimg').src=p.data;if(!c.vin){c.vin=1;callUI()}}});
 if(c.ls)relayRec();
 if(c.v&&CAN_VIDEO)relayFrames(c);
 callOn(c)}
function relayRec(){var c=CALL;if(!c||!c.rl||!c.ls)return;var rl=c.rl,ms,r,ch=[],as=c.ls.getAudioTracks();if(!as.length||!window.MediaRecorder)return;
 try{ms=new MediaStream(as)}catch(e){ms=c.ls}
 try{r=new MediaRecorder(ms,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:24000})}catch(e){try{r=new MediaRecorder(ms)}catch(e2){return}}
 r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
 r.onstop=function(){if(CALL!==c||!ch.length||c.muted)return;relaySend(c,new Blob(ch,{type:String(ch[0].type||r.mimeType||'audio/ogg').split(';')[0]||'audio/ogg'}))};
 try{r.start()}catch(e){return}rl.r=r;
 rl.tm=setTimeout(function(){if(CALL!==c)return;relayRec();try{r.stop()}catch(e){}},1000)}
function relaySend(c,b){var rl=c.rl;if(rl.pend>3)return; /* ağ yetişmiyorsa eski parçayı at, gecikme birikmesin */
 rl.pend++;
 function up(blob){var f=new FileReader();f.onload=function(){var k='k'+(1000000+(++rl.n));
  db('PUT','calls/'+c.id+'/x/'+S.uid+'/'+k,JSON.stringify(f.result),function(){rl.pend--})};f.onerror=function(){rl.pend--};f.readAsDataURL(blob)}
 if(b.type=='audio/webm'&&typeof webm2ogg=='function'){var g=new FileReader();g.onload=function(){var o=null;try{o=webm2ogg(new Uint8Array(g.result))}catch(e){o=null}
   up(o?new Blob([o],{type:'audio/ogg'}):b)};g.onerror=function(){rl.pend--};g.readAsArrayBuffer(b)}
 else up(b)}
function relayIn(c,p){if(CALL!==c||!p)return;var d=p.data,k;
 if(p.path=='/'){if(d&&typeof d=='object'){var ks=Object.keys(d).sort();for(k=0;k<ks.length;k++)relayChunk(c,ks[k],d[ks[k]])}}
 else if(typeof d=='string')relayChunk(c,p.path.replace(/^\//,''),d)}
function relayChunk(c,k,s){var rl=c.rl,n=parseInt(k.slice(1),10)||0;db('DELETE','calls/'+c.id+'/x/'+c.o+'/'+k);
 if(n<=rl.last||typeof s!='string'||s.indexOf('data:')!=0)return;rl.last=n;
 var i=s.indexOf(','),ty=s.slice(5,i).split(';')[0]||'audio/ogg',bin=atob(s.slice(i+1)),u=new Uint8Array(bin.length),j;
 for(j=0;j<bin.length;j++)u[j]=bin.charCodeAt(j);
 rl.q.push(new Blob([u],{type:ty}));while(rl.q.length>4)rl.q.shift();relayPlay(c)}
function relayPlay(c){var rl=c.rl,a=$('cra');if(CALL!==c||rl.busy||!rl.q.length)return;rl.busy=true;
 var u=URL.createObjectURL(rl.q.shift());function nx(){a.onended=a.onerror=null;URL.revokeObjectURL(u);rl.busy=false;relayPlay(c)}
 a.onended=nx;a.onerror=nx;a.src=u;try{var p=a.play();if(p&&p.then)p.then(null,nx)}catch(e){nx()}}
function relayFrames(c){var cv=D.createElement('canvas'),lv=$('lv'),busy=false;
 c.ft=setInterval(function(){if(CALL!==c||busy||!c.camOn||c.camOff)return;var vw=lv.videoWidth,vh=lv.videoHeight;if(!vw||!vh)return;
  var w=176,h=Math.round(w*vh/vw);if(h>240){h=240;w=Math.round(h*vw/vh)}cv.width=w;cv.height=h;
  try{cv.getContext('2d').drawImage(lv,0,0,w,h)}catch(e){return}var d=cv.toDataURL('image/jpeg',0.5);busy=true;
  db('PUT','calls/'+c.id+'/f/'+S.uid,JSON.stringify(d),function(){busy=false})},450)}

/* ---- Görüşme sırasında ---- */
function callMute(){var c=CALL;if(!c||!c.ls)return;c.muted=!c.muted;c.ls.getAudioTracks().forEach(function(t){t.enabled=!c.muted});toast(c.muted?'Mikrofon kapalı':'Mikrofon açık');callUI()}
function callCam(){var c=CALL;if(!c||!c.ls)return;var vt=c.ls.getVideoTracks()[0];if(!vt)return;c.camOff=!c.camOff;vt.enabled=!c.camOff;callUI()}
function callSpk(){var c=CALL;if(!c)return;c.spk=!c.spk;callNative(c);toast(c.spk?'Hoparlör açık':'Kulaklık');callUI()}
function callFlip(){var c=CALL;if(!c||!c.ls)return;var vt=c.ls.getVideoTracks()[0];if(!vt)return;c.face=c.face=='environment'?'user':'environment';vt.stop();
 navigator.mediaDevices.getUserMedia({video:{facingMode:c.face,width:{ideal:640},height:{ideal:480}}}).then(function(s){if(CALL!==c)return stopS(s);var nt=s.getVideoTracks()[0];
  if(c.pc&&c.pc.getSenders){var sn=c.pc.getSenders().filter(function(x){return x.track&&x.track.kind=='video'})[0];if(sn&&sn.replaceTrack)sn.replaceTrack(nt)}
  c.ls.removeTrack(vt);c.ls.addTrack(nt);nt.enabled=!c.camOff;attach($('lv'),c.ls)},function(){toast('Kamera değiştirilemedi')})}
function callStatus(t){$('cst').textContent=t}

/* ---- Zil sesleri (kod içinde üretilen kısa WAV) ---- */
function toneUrl(k){var sr=8000,sec=k=='in'?2:4,n=sr*sec,b=new ArrayBuffer(44+n*2),v=new DataView(b),i;
 function ws(o,s){for(var j=0;j<s.length;j++)v.setUint8(o+j,s.charCodeAt(j))}
 ws(0,'RIFF');v.setUint32(4,36+n*2,true);ws(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,n*2,true);
 for(i=0;i<n;i++){var t=i/sr,a=0;
  if(k=='out'){if(t<1)a=Math.sin(2*Math.PI*425*t)*0.3}
  else if(t<0.35)a=(Math.sin(2*Math.PI*660*t)+Math.sin(2*Math.PI*990*t))*0.22;
  else if(t>0.45&&t<0.8)a=(Math.sin(2*Math.PI*784*t)+Math.sin(2*Math.PI*1175*t))*0.22;
  var e=Math.min(1,(t%1)*60,Math.abs((t%1)-(k=='out'?1:t<0.4?0.35:0.8))*60);v.setInt16(44+i*2,Math.round(a*e*32767),true)}
 return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}
function ringTone(k){var a=$('ctone');clearInterval(ringTone.vt);if(navigator.vibrate)try{navigator.vibrate(0)}catch(e){}
 if(!k){try{a.pause()}catch(e){}CTONEK='';return}
 if(CTONEK==k)return;CTONEK=k;if(!ringTone[k])ringTone[k]=toneUrl(k);a.loop=true;a.src=ringTone[k];
 try{var p=a.play();if(p&&p.then)p.then(null,function(){})}catch(e){}
 if(k=='in'&&navigator.vibrate){var vb=function(){try{navigator.vibrate([700,500,700])}catch(e){}};vb();ringTone.vt=setInterval(vb,2400)}}

/* ---- Ekran ---- */
function callUI(){var c=CALL,e=$('call');if(!c)return;callOpen();
 if(!callUI.ch){callUI.ch=1;['rv','cra','ctone'].forEach(function(i){try{var m=$(i);if('mozAudioChannelType' in m)m.mozAudioChannelType='content'}catch(x){}})} /* KaiOS: ekran kapanınca da duyulsun */
 var vid=c.v&&(c.vin||(c.camOn&&!c.camOff&&c.st!='ring'))&&c.st!='ring';
 e.className=(vid?'vid':'')+(c.vin?' rin':'')+(c.m=='r'?' rly':'')+(c.camOn&&!c.camOff?' lon':'');
 if(!e.getAttribute('data-id')||e.getAttribute('data-id')!=c.id){e.setAttribute('data-id',c.id);$('cav').innerHTML=avatar(c.n,c.o);$('cname').textContent=c.n;$('rimg').removeAttribute('src')}
 $('ckind').textContent=c.v?'Görüntülü arama':'Sesli arama';
 callBtns(c)}

/* Uygulama kapanırken (KaiOS kırmızı tuş vb.) karşı tarafa "bitti" de */
function callUnload(){var c=CALL;if(!c||!S.tok)return;var u=DB+'/calls/'+c.id+'/i.json?auth='+S.tok+DBQ,b='{"st":"'+(!c.out&&c.st=='ring'?'red':'end')+'"}';
 try{if(window.fetch)fetch(u,{method:'PATCH',body:b,keepalive:true})}catch(e){}
 try{var x=new XMLHttpRequest();x.open('PATCH',u,false);x.send(b)}catch(e){}}
addEventListener('pagehide',callUnload);addEventListener('beforeunload',callUnload);

/* ================= Başlat ================= */
(function(){var I={hfind:P.search,hmenu:P.dots,newc:P.chat,cmenu:P.dots,bcall:CP.call,bvid:CP.cam,bgal:P.clip,bcam:P.cam,rdel:P.trash,vclose:P.close,vsave:P.down,cclose:P.close,cflip:P.flip};
 for(var k in I)$(k).innerHTML=ic(I[k],k=='newc'?28:24);
 var b=D.querySelectorAll('.back');for(var i=0;i<b.length;i++)b[i].innerHTML=ic(P.back,24)})();
function boot(){look();$('splash').style.display='none';if(NEEDOPUS)loadScript('recorder.min.js');booted=true;window.elciReady=true;
 if(WEB&&'serviceWorker' in navigator&&location.protocol=='https:'){try{navigator.serviceWorker.register('sw.js');navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.cid)gotoCid(e.data.cid,true)})}catch(e){}}
 if(S.uid&&S.rt){nat('setSession',S.uid,S.rt,S.name);goHome(true);var g=nat('pending')||pendingGo;pendingGo=null;if(g)gotoCid(g,true);nat('setMute',JSON.stringify(jget('mute',[])));setTimeout(function(){checkUpdate(false)},4000)}
 else goAuth()}
setTimeout(boot,WEB?300:150);
})();
