/* Elçi – Cloud Phone sürümü (KaiOS 2.1 koduyla aynı sunucu ve özellikler).
   Tuşlar: Sol tuş (Escape) = Seçenekler, Sağ tuş = tarayıcı 'geri' (history), Orta = Enter. */
(function(){
'use strict';
var C=CONFIG,LS=localStorage,D=document;
function $(i){return D.getElementById(i)}
function noop(){}
var DB=C.DB_URL.replace(/\/$/,'');
var IDT=C.IDT||'https://identitytoolkit.googleapis.com/v1/accounts:',STS=C.STS||'https://securetoken.googleapis.com/v1/token?key=',DBQ=C.DB_Q||'';
var S={uid:LS.getItem('uid'),rt:LS.getItem('rt'),tok:null,exp:0,name:LS.getItem('nm')||'',ph:LS.getItem('ph')||''};

/* ================= Simgeler ================= */
function ic(d,s){s=s||18;return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'}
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
 file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z',
 pin:'M16 9V4h1a1 1 0 0 0 0-2H7a1 1 0 0 0 0 2h1v5a3 3 0 0 1-3 3v2h6v7l1 1 1-1v-7h6v-2a3 3 0 0 1-3-3z',
 mute:'M16.5 12A4.5 4.5 0 0 0 14 8v2.2l2.5 2.5V12zM19 12c0 .9-.2 1.8-.5 2.6l1.5 1.5A8.8 8.8 0 0 0 21 12a9 9 0 0 0-7-8.8v2.1A7 7 0 0 1 19 12zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.7l4.3 4.3c-.7.5-1.4.9-2.3 1.2v2a9 9 0 0 0 3.7-1.8l2 2 1.3-1.3-9-9L4.3 3zM12 4 9.9 6.1 12 8.2V4z',
 group:'M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 2c-2.3 0-7 1.2-7 3.5V19h14v-2.5C15 14.2 10.3 13 8 13zm8 0c-.3 0-.6 0-1 .1 1.2.8 2 2 2 3.4V19h6v-2.5c0-2.3-4.7-3.5-7-3.5z'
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
function avatar(name,id,cls){var u=id&&picUrl(id);return '<div class="av'+(cls?' '+cls:'')+(u?' pic':'')+'" style="background:'+AVC[hash(id||name||'?')%AVC.length]+'">'+(u?'<img src="'+u+'" alt="">':esc((String(name||'?').trim().charAt(0)||'?').toUpperCase()))+'</div>'}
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
var rdT=0;function redraw(){clearTimeout(rdT);rdT=setTimeout(function(){if(ovl)return;if(scr=='home')drawHome();else if(scr=='chat'&&CH){drawAv();drawChat()}},100)}
function squarePic(file,cb){var i=new Image(),u=URL.createObjectURL(file);
 i.onload=function(){var s=Math.min(i.width,i.height),c=D.createElement('canvas');c.width=c.height=160;
  c.getContext('2d').drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,160,160);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',.75).split(',')[1])};
 i.onerror=function(){URL.revokeObjectURL(u);toast('Fotoğraf okunamadı')};i.src=u}
function ext(n){var m=/\.([A-Za-z0-9]{1,5})$/.exec(n||'');return m?m[1].toUpperCase():''}
function fsize(b){b=+b||0;return b<1024?b+' B':b<1048576?Math.round(b/1024)+' KB':(b/1048576).toFixed(1).replace('.',',')+' MB'}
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
function sk(l,c,r){$('skl').textContent=l||'';$('skc').textContent=c||'';$('skr').textContent=r||''}
function blurAll(){if(D.activeElement&&D.activeElement.blur)D.activeElement.blur()}
/* Seçili öğe görünsün. Konum listeye göre ölçülür (offsetTop başlık yüksekliğini de sayardı).
   snap: liste bütün satırlar halinde kayar, en üstteki satır hiç yarım görünmez (ana liste, arama, menü). */
function scrollTo(list,el,snap){var sp=list.querySelector('.sp');if(sp)list.removeChild(sp);
 if(!el){list.scrollTop=list.scrollHeight;return}
 var lt=list.getBoundingClientRect().top,top=el.getBoundingClientRect().top-lt+list.scrollTop,h=el.offsetHeight,ch=list.clientHeight,st=list.scrollTop,ns=st;
 if(!snap){if(top<st||h>ch)ns=Math.max(0,top-4);else if(top+h>st+ch)ns=top+h-ch+4;list.scrollTop=ns;return}
 if(top<st||h>ch)ns=top;else if(top+h>st+ch)ns=top+h-ch;
 var k=list.children,i,t;
 for(i=0;i<k.length;i++){t=k[i].getBoundingClientRect().top-lt+list.scrollTop;if(k[i].offsetHeight&&t>=ns-1){ns=t;break}}
 /* satır başına hizalamak için listenin sonunda boşluk gerekiyorsa ekle */
 var mx=list.scrollHeight-ch;if(ns>mx+1){sp=D.createElement('div');sp.className='sp';sp.style.height=Math.ceil(ns-mx)+'px';list.appendChild(sp)}
 list.scrollTop=Math.max(0,Math.round(ns))}

/* Sayfa ve ekran kapları hiç kaymamalı: odak/klavye kaydırırsa geri al */
D.addEventListener('scroll',function(e){var t=e.target;
 if(t===D||t===D.documentElement||t===D.body){if(window.scrollY||window.pageYOffset)window.scrollTo(0,0);return}
 if(t&&(t.id=='scr'||/(^|\s)scr(\s|$)/.test(t.className||''))&&t.scrollTop)t.scrollTop=0},true);

/* ---- 2.2: yerel tercihler (sabit, sessiz, gizlenen mesajlar, görünüm) ---- */
function jget(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function jset(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function inList(k,v){return jget(k,[]).indexOf(v)>=0}
function toggleList(k,v){var a=jget(k,[]),i=a.indexOf(v);if(i>=0)a.splice(i,1);else{a.push(v);if(a.length>500)a.shift()}jset(k,a);return i<0}
function muted(cid){return inList('mute',cid)}
function pinned(cid){return inList('pins',cid)}
function hiddenMsg(cid,id){var c=LS.getItem('clr_'+cid);return !!(c&&id<=c)||inList('hd_'+cid,id)}
function spd(){return +LS.getItem('spd')||1}
function look(){var b=D.body,fs=LS.getItem('fs')||'1';b.className=b.className.replace(/\s*(dark|fs0|fs2)/g,'')+(LS.getItem('dark')=='1'?' dark':'')+(fs!='1'?' fs'+fs:'')}
var CLIP=LS.getItem('clip')||'';
function copyText(t){CLIP=t;try{LS.setItem('clip',t)}catch(e){}
 try{var a=D.createElement('textarea');a.value=t;a.style.position='fixed';a.style.top='-50px';D.body.appendChild(a);a.select();D.execCommand('copy');D.body.removeChild(a)}catch(e){}
 toast('Kopyalandı')}
function nums(t){var r=[],m,re=/(\+?\d[\d \-().]{5,}\d)/g;t=String(t||'');while((m=re.exec(t))){var d=m[1].replace(/[^\d+]/g,'');if(d.length>=7&&d.length<=15&&r.indexOf(d)<0)r.push(d)}return r}
function links(t){return String(t||'').match(/https?:\/\/[^\s]+/g)||[]}
function qtext(m){return m.k=='a'?'Sesli mesaj'+(m.x?' ('+mmss(m.x)+')':''):m.k=='i'?'Fotoğraf'+(m.x?': '+m.x:''):m.k=='d'?'Dosya: '+(m.x||''):String(m.x||'')}
var EMO=['\ud83d\udc4d','\u2764\ufe0f','\ud83d\ude02','\ud83d\ude2e','\ud83d\ude22','\ud83d\ude4f'];

/* ================= Ağ (Firebase REST) ================= */
function xhr(m,u,body,cb,type,tmo,prog){var x=new XMLHttpRequest();x.open(m,u,true);x.timeout=tmo||60000;if(prog)x.onprogress=prog;
 if(type)x.setRequestHeader('Content-Type',type);
 x.onload=function(){var d=null;try{d=JSON.parse(x.responseText)}catch(e){}cb(x.status>=200&&x.status<300?0:(x.status||-1),d)};
 x.onerror=x.ontimeout=function(){cb(-1,null)};
 x.send(body==null?null:typeof body=='string'?body:JSON.stringify(body))}
var tokQ=null;
function setAuth(d){S.uid=d.localId||d.user_id;S.rt=d.refreshToken||d.refresh_token;S.tok=d.idToken||d.id_token;S.exp=Date.now()+(+(d.expiresIn||d.expires_in)||3600)*1000;LS.setItem('uid',S.uid);LS.setItem('rt',S.rt)}
function token(cb){if(S.tok&&Date.now()<S.exp-60000)return cb(S.tok);
 if(!S.rt)return cb(null);
 if(tokQ){tokQ.push(cb);return}tokQ=[cb];
 xhr('POST',STS+C.API_KEY,'grant_type=refresh_token&refresh_token='+encodeURIComponent(S.rt),function(e,d){
  var q=tokQ;tokQ=null;
  if(!e&&d&&d.id_token)setAuth(d);
  else if(e==400||e==401||e==403){if(scr&&scr!='auth'&&!D.hidden){toast('Oturum sona erdi, tekrar giriş yap');logout(true)}}
  for(var i=0;i<q.length;i++)q[i](e?null:S.tok)},'application/x-www-form-urlencoded')}
function db(m,path,body,cb,q,tmo,prog){cb=cb||noop;token(function(t){if(!t)return cb(401,null);xhr(m,DB+'/'+path+'.json?auth='+t+DBQ+(q||''),body,cb,null,tmo,prog)})}
var SV={'.sv':'timestamp'};

/* Canlı akış (EventSource) — veri ağacını günceller */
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

/* ================= Ekran / tuş yönetimi ================= */
var scr=null,ovl=null; // ovl: 'menu' | 'view' | 'page' | 'ask'
function show(id){var a=['auth','home','find','chat'];for(var i=0;i<a.length;i++)$('s-'+a[i]).className='scr'+(a[i]==id?'':' hide');scr=id;sync()}

/* ---- Menü (KaiOS seçenek listesi) ---- */
var MN=null;
function menu(title,items,done){MN={items:items,sel:0,done:done};blurAll();$('mt').textContent=title;ovl='menu';$('menu').className='ov dim';drawMenu()}
function drawMenu(){var h='',i,it;for(i=0;i<MN.items.length;i++){it=MN.items[i];h+='<div class="'+(i==MN.sel?'on':'')+(it.red?' red':'')+'">'+(MN.done?'<i class="ck'+(it.on?' y':'')+'"></i>':'')+esc(it.t)+'</div>'}
 $('ml').innerHTML=h;var on=$('ml').querySelector('.on');if(on)scrollTo($('ml'),on,true);sk(MN.done?'Tamam':'',MN.done?(MN.items[MN.sel]&&MN.items[MN.sel].on?'KALDIR':'SEÇ'):'SEÇ','Geri')}
function closeMenu(){$('menu').className='ov dim hide';ovl=null;MN=null;refresh()}
function menuKey(k){if(!MN.items.length){if(k=='LSK'||k=='Enter')closeMenu();return}
 if(k=='ArrowUp'||k=='ArrowDown'){MN.sel=(MN.sel+(k=='ArrowUp'?-1:1)+MN.items.length)%MN.items.length;drawMenu()}
 else if(MN.done){if(k=='Enter'){var x=MN.items[MN.sel];x.on=!x.on;drawMenu()}
  else if(k=='LSK'){var r=[],d=MN.done;for(var i=0;i<MN.items.length;i++)if(MN.items[i].on)r.push(MN.items[i]);closeMenu();d(r)}}
 else if(k=='Enter'){var f=MN.items[MN.sel].f;closeMenu();if(f)f()}
 else if(k=='LSK')closeMenu();
 else if(/^[1-9]$/.test(k)&&MN.items[k-1]){var g=MN.items[k-1].f;closeMenu();if(g)g()}}
function confirmBox(title,yes,fn){menu(title,[{t:yes,f:fn,red:true},{t:'Vazgeç'}])}

/* ---- Bilgi sayfası (hakkında, gizlilik, profil) ---- */
function page(title,html){blurAll();$('pt').textContent=title;$('pc').innerHTML=html;$('pc').scrollTop=0;$('page').className='ov';ovl='page';sk('','TAMAM','Geri')}
function closePage(){$('page').className='ov hide';ovl=null;refresh()}
function pageKey(k){var c=$('pc');if(k=='ArrowDown')c.scrollTop+=60;else if(k=='ArrowUp')c.scrollTop-=60;else if(k=='Enter'||k=='LSK')closePage()}
function about(){page('Hakkında','<div class="ab"><img src="icons/logo.svg" alt=""><h2>Elçi</h2><small>Sürüm '+esc(C.VERSION||'2.0.0')+'</small></div>'+
 '<p>Eskiden insanlar haberlerini güvercinlerle uzaklara ulaştırırdı. Elçi de bu geleneği tuşlu telefonuna taşıyor: sesini, yazını ve fotoğrafını sevdiklerine ulaştıran mavi güvercin.</p>'+
 '<h3>Kısa yollar</h3><p>Sol tuş: seçenekler (yanıtla, tepki, kopyala, düzenle, ilet, sil…)<br>Sağ tuş: geri<br>Sohbette alttaki mikrofon düğmesi: sesli mesaj kaydı<br>Yukarı/Aşağı: mesajlar arasında gez<br># tuşu: yeni sohbet</p>')}
function privacy(){page('Gizlilik',
 '<h3>Toplanan bilgiler</h3><p>Kayıtta adın ve telefon numaran alınır. Numaran yalnızca seni bulmak isteyenlerin numarayla arama yapabilmesi için kullanılır; diğer kullanıcılara maskeli gösterilir. Şifren Google Firebase Authentication tarafından şifrelenmiş olarak saklanır.</p>'+
 '<h3>Mesajlar</h3><p>Yazılı, sesli, fotoğraflı mesajların ve dosyaların yalnızca sohbetin taraflarının (grupta yalnızca grup üyelerinin) erişebildiği şekilde Google Firebase sunucularında saklanır. Kendi gönderdiğin mesajları silebilirsin; grubu kuran yönetici gruptaki mesajları ve grubu silebilir. Profil fotoğrafın, uygulamayı kullanan diğer kişilerce görülebilir.</p>'+
 '<h3>Hesabın silinmesi</h3><p>Seçenekler &gt; Profilim &gt; Hesabı sil ile hesabın, numaran ve sohbet listen silinir.</p>'+
 (C.PRIVACY_URL?'<p>Ayrıntılar: '+esc(C.PRIVACY_URL)+'</p>':''))}
function refresh(){if(scr=='home')drawHome();else if(scr=='chat')drawChat();else if(scr=='find')drawFind();else if(scr=='auth')drawAuth()}

/* ================= Kayıt / Giriş ================= */
var AU={reg:!LS.getItem('wasUser'),sel:0};
function authFields(){return AU.reg?['fname','fphone','fpass']:['fphone','fpass']}
function goAuth(){show('auth');AU.sel=0;drawAuth()}
/* Cloud Phone: yazı kutusundayken OK telefonun yazı ekranını açar; bu yüzden
   gönderme işi kutulardan ayrı, seçilebilir bir düğmede (#abtn). */
function drawAuth(){$('atitle').textContent=AU.reg?'Kayıt ol':'Giriş yap';
 $('lname').className=AU.reg?'':'hide';
 $('adesc').textContent=(AU.reg?'Adın ve numaranla kayıt ol.':'Kayıtlı numaran ve şifrenle giriş yap.')+' Kutuya gelip OK ile yaz; bitince aşağı inip düğmeye bas.';
 $('abtn').textContent=AU.reg?'Kayıt ol':'Giriş yap';
 var f=authFields(),labels=D.querySelectorAll('.form label');
 for(var i=0;i<labels.length;i++)labels[i].className=labels[i].className.replace(/\bon\b/,'').trim();
 if(AU.sel>f.length)AU.sel=f.length;var fm=D.querySelector('#s-auth .form');
 if(AU.sel==f.length){blurAll();$('abtn').className='abtn on';scrollTo(fm,$('abtn'));return sk('Seçenekler',AU.reg?'KAYIT OL':'GİRİŞ','Kapat')}
 $('abtn').className='abtn';
 var el=$(f[AU.sel]);el.parentNode.className=(el.parentNode.className+' on').trim();if(!ovl)el.focus();scrollTo(fm,el.parentNode);
 sk('Seçenekler','YAZ','Kapat')}
function authErr(m){m=String(m||'');
 if(m.indexOf('EMAIL_EXISTS')==0)return 'Bu numara zaten kayıtlı. Sol tuş > Giriş yap.';
 if(m.indexOf('INVALID_LOGIN')==0||m.indexOf('INVALID_PASSWORD')==0||m.indexOf('EMAIL_NOT_FOUND')==0)return 'Numara veya şifre hatalı.';
 if(m.indexOf('WEAK_PASSWORD')==0)return 'Şifre en az 6 karakter olmalı.';
 if(m.indexOf('TOO_MANY')==0)return 'Çok fazla deneme. Biraz sonra tekrar dene.';
 if(m.indexOf('OPERATION_NOT_ALLOWED')==0)return 'Sunucuda E-posta/Şifre girişi açık değil.';
 return 'Bağlantı hatası, tekrar dene.'}
function submitAuth(){var name=$('fname').value.replace(/\s+/g,' ').trim(),ph=normPhone($('fphone').value),pw=$('fpass').value;
 if(AU.reg&&name.length<2)return toast('Adını yaz');
 if(!ph)return toast('Geçerli bir telefon numarası yaz');
 if(pw.length<6)return toast('Şifre en az 6 karakter olmalı');
 busy(true);
 if(AU.needProfile&&S.uid&&S.rt)return saveProfile(name,ph);
 xhr('POST',IDT+(AU.reg?'signUp':'signInWithPassword')+'?key='+C.API_KEY,{email:'p'+ph+'@'+(C.EMAIL_DOMAIN||'elci.app'),password:pw,returnSecureToken:true},function(e,d){
  if(e||!d||!d.idToken){busy(false);return toast(authErr(d&&d.error&&d.error.message),3500)}
  setAuth(d);S.ph=ph;LS.setItem('ph',ph);LS.setItem('wasUser','1');
  if(AU.reg)saveProfile(name,ph);
  else db('GET','users/'+S.uid,null,function(e2,u){busy(false);
   if(!e2&&u&&u.n){S.name=u.n;LS.setItem('nm',u.n);$('fpass').value='';goHome(true)}
   else{ // profil yoksa (yarım kalmış kayıt) — yalnızca ad iste, hesabı yeniden açma
    AU.reg=true;AU.needProfile=true;drawAuth();toast('Adını yazıp tekrar onayla',3500)}})
 },'application/json')}
function saveProfile(name,ph){if(name.length<2){busy(false);return toast('Adını yaz')}
 var o={};o['users/'+S.uid]={n:name,k:fold(name),p:maskPhone(ph),t:SV};o['phones/'+ph]=S.uid;
 db('PATCH','',o,function(e2){busy(false);if(e2)return toast('Profil kaydedilemedi ('+e2+')');
  AU.needProfile=false;S.name=name;LS.setItem('nm',name);$('fpass').value='';goHome(true)})}
function authKey(k,e){var f=authFields();
 if(k=='ArrowDown'||k=='ArrowUp'){AU.sel=Math.max(0,Math.min(f.length,AU.sel+(k=='ArrowUp'?-1:1)));drawAuth();e.preventDefault()}
 else if(k=='Enter'){e.preventDefault();if(AU.sel<f.length){AU.sel++;drawAuth()}else submitAuth()}
 else if(k=='LSK'){e.preventDefault();menu('Seçenekler',[{t:AU.reg?'Kayıt ol (gönder)':'Giriş yap (gönder)',f:submitAuth},{t:AU.reg?'Hesabım var: Giriş yap':'Yeni hesap: Kayıt ol',f:function(){AU.reg=!AU.reg;AU.needProfile=false;AU.sel=0;drawAuth()}},{t:'Gizlilik',f:privacy},{t:'Hakkında',f:about}])}}

/* ================= Sohbet listesi ================= */
var H={st:null,items:[],sel:0,ad:null,adAt:-1,online:false,first:true},hb=null;
function goHome(fresh){closeChat();show('home');blurAll();if(fresh&&scr!='bg'){clearTimeout(toastT);$('toast').style.display='none'}
 if(fresh||!H.st)startHome();
 drawHome()}
function startHome(){ringBg(false);if(H.st)H.st.close();H.first=true;
 H.st=stream('uchats/'+S.uid,'',function(tree,p){var arr=[],k;ringSeen(tree&&tree.ring);
  for(k in tree)if(tree[k]&&tree[k].o){tree[k].cid=k;arr.push(tree[k])}
  var pins=jget('pins',[]);arr.sort(function(a,b){var pa=pins.indexOf(a.cid)>=0,pb=pins.indexOf(b.cid)>=0;if(pa!=pb)return pa?-1:1;return(b.t||0)-(a.t||0)});
  var curId=H.items[H.sel]&&H.items[H.sel].cid;H.items=arr;
  if(curId)for(var i=0;i<arr.length;i++)if(arr[i].cid==curId)H.sel=i+(H.adAt>=0&&i>=H.adAt?1:0);
  // yeni mesaj uyarısı (açık olmayan sohbetler)
  var nt=+LS.getItem('nt')||0,mx=nt;
  for(i=0;i<arr.length;i++){var c=arr[i];if(c.c>0&&c.i&&c.f!=S.uid&&(LS.getItem('rd_'+c.cid)||'')>=c.i)db('PATCH','uchats/'+S.uid+'/'+c.cid,{c:0}); /* son mesaj zaten okunduysa (sayaç sonradan arttıysa) rozeti sıfırla */
   if(c.f&&c.f!=S.uid&&c.t>nt){
    if(c.t>mx)mx=c.t;
    if(c.i)db('PATCH','chats/'+c.cid+'/s/'+S.uid,{d:c.i});
    if(!H.first&&!(CH&&CH.cid==c.cid)&&!muted(c.cid)){vib(c);if(scr!='home')toast(c.n+': '+who(c)+preview(c))}}}
  LS.setItem('nt',mx);H.first=false;
  if(scr=='home'&&!ovl)drawHome()},function(on){H.online=on;if(scr=='home')$('hst').textContent=on?S.name:'bağlanıyor…'});
 heartbeat()}
function heartbeat(){clearInterval(hb);if(!S.uid)return;var f=function(){if(!D.hidden)db('PATCH','users/'+S.uid,{t:SV})};f();hb=setInterval(f,60000)}
function preview(c){return c.k=='a'?'Sesli mesaj'+(c.d?' ('+mmss(c.d)+')':''):c.k=='i'?(c.l?'Fotoğraf: '+c.l:'Fotoğraf'):c.k=='d'?'Dosya: '+(c.l||''):(c.l||'')}
function who(c){return c.g&&c.i?(c.f==S.uid?'Sen: ':c.sn?c.sn+': ':''):''}
function homeRows(){H.adAt=-1;return H.items}
function drawHome(){var L=$('clist'),rows=homeRows(),h=[];
 $('hst').textContent=H.online?S.name:'bağlanıyor…';
 if(H.sel>=rows.length)H.sel=rows.length-1;if(H.sel<0)H.sel=0;
 if(!H.items.length)h.push('<div class="empty"><img src="icons/logo.svg" alt=""><b>Henüz sohbetin yok</b><br># tuşuna basıp ya da Seçenekler &gt;<br>Yeni sohbet ile arkadaşını bul.</div>');
 for(var i=0;i<rows.length;i++){var c=rows[i];
  var mine=c.f==S.uid,ico=c.k=='a'?ic(P.mic,14):c.k=='i'?ic(P.photo,14):c.k=='d'?ic(P.file,14):'',tk='';
  if(mine&&c.i)tk='<i>'+ticks(c.i,c.cid)+'</i>';picCheck(c.o,c.g);
  h.push('<div class="it'+(i==H.sel?' on':'')+(c.c>0?' new':'')+'">'+avatar(c.n,c.o)+'<div class="cb"><div class="r1">'+(c.g?'<span class="gi">'+ic(P.group,13)+'</span>':'')+'<b>'+esc(c.n)+'</b>'+(muted(c.cid)?'<span class="hi">'+ic(P.mute,12)+'</span>':'')+(pinned(c.cid)?'<span class="hi">'+ic(P.pin,12)+'</span>':'')+'<small>'+(c.t?short(c.t):'')+'</small></div><div class="r2"><span>'+tk+(LS.getItem('dr_'+c.cid)?'<i class="dr">Taslak:</i> '+esc(LS.getItem('dr_'+c.cid)):esc(who(c))+ico+esc(preview(c)))+'</span>'+(c.c>0?'<i class="bd">'+(c.c>99?'99+':c.c)+'</i>':'')+'</div></div></div>')}
 L.innerHTML=h.join('');
 var on=L.querySelector('.on');scrollTo(L,on||L.firstChild,true);if(!on)L.scrollTop=0;
 blurAll();sk('Seçenekler',H.items.length?'AÇ':'','Kapat')}
function homeKey(k,e){var rows=homeRows();
 if(k=='ArrowDown'||k=='ArrowUp'){if(rows.length){H.sel=(H.sel+(k=='ArrowUp'?-1:1)+rows.length)%rows.length;drawHome()}e.preventDefault()}
 else if(k=='Enter'){var r=rows[H.sel];e.preventDefault();if(r)openChat(r.o,r.n,r.g)}
 else if(k=='LSK'||k=='*'){e.preventDefault();homeMenu()}
 else if(k=='Call'||k=='#'){e.preventDefault();goFind()}}
function homeMenu(){var r=homeRows()[H.sel],it=[{t:'Yeni sohbet',f:goFind},{t:'Yeni grup',f:newGroup}];
 if(r){it.push({t:pinned(r.cid)?'Sabitlemeyi kaldır':'Sohbeti en üste sabitle',f:function(){toast(toggleList('pins',r.cid)?'Sabitlendi':'Sabitleme kaldırıldı');startHome()}},
  {t:muted(r.cid)?'Sesi aç':'Sessize al',f:function(){toast(toggleList('mute',r.cid)?'Sessize alındı':'Sesi açıldı');drawHome()}},
  {t:'Sohbeti listeden kaldır',red:true,f:function(){confirmBox(r.n+' sohbeti listeden kaldırılsın mı?','Kaldır',function(){db('DELETE','uchats/'+S.uid+'/'+r.cid)})}})}
 it.push({t:'Görünüm (yazı boyutu, koyu tema)',f:lookMenu},{t:'Profilim',f:profile},{t:'Hakkında',f:about},{t:'Gizlilik',f:privacy},{t:'Çıkış yap',f:function(){confirmBox('Çıkış yapılsın mı?','Çıkış yap',function(){logout()})}});
 menu('Seçenekler',it)}
function lookMenu(){var fs=LS.getItem('fs')||'1',fn={'0':'Küçük','1':'Normal','2':'Büyük'};
 menu('Görünüm',[{t:'Yazı boyutu: '+fn[fs]+' (değiştir)',f:function(){LS.setItem('fs',fs=='0'?'1':fs=='1'?'2':'0');look();lookMenu()}},
  {t:'Koyu tema: '+(LS.getItem('dark')=='1'?'Açık':'Kapalı')+' (değiştir)',f:function(){LS.setItem('dark',LS.getItem('dark')=='1'?'0':'1');look();lookMenu()}},
  {t:'Sesli mesaj hızı: '+spd()+'x (değiştir)',f:function(){cycleSpd();lookMenu()}}])}
function cycleSpd(){var v=spd(),n=v==1?1.5:v==1.5?2:1;LS.setItem('spd',n);if(playing)try{playing.a.playbackRate=n}catch(e){}toast('Oynatma hızı: '+n+'x')}
function profile(){var it=[{t:'Profil fotoğrafı seç',f:function(){pickPic(setMyPic)}}];
 if(picUrl(S.uid))it.push({t:'Profil fotoğrafını kaldır',f:function(){setMyPic(null)}});
 menu(S.name+' · '+(S.ph?maskPhone(S.ph):''),it.concat([
 {t:'Adımı değiştir',f:function(){ask('Yeni adın',S.name,function(n){n=n.replace(/\s+/g,' ').trim();if(n.length<2||n.length>40)return toast('Geçersiz ad');
  db('PATCH','users/'+S.uid,{n:n,k:fold(n)},function(e){if(e)return toast('Kaydedilemedi');S.name=n;LS.setItem('nm',n);toast('Adın güncellendi');refresh()})})}},
 {t:'Hesabı sil',red:true,f:function(){confirmBox('Hesabın ve sohbet listen silinsin mi?','Hesabı sil',deleteAccount)}}]))}
/* Cloud Phone: dosya seçici (<input type=file>) */
function pickFile(accept,cb){var i=D.createElement('input');i.type='file';i.accept=accept;i.style.display='none';D.body.appendChild(i);
 i.onchange=function(){var f=i.files&&i.files[0];if(i.parentNode)i.parentNode.removeChild(i);if(f)cb(f)};i.click()}
function pickPic(cb){pickFile('image/*',function(f){squarePic(f,cb)})}
function setMyPic(b64){var v=Date.now(),o={};o['pics/'+S.uid]=b64||null;o['users/'+S.uid+'/v']=b64?v:null;busy(true);
 db('PATCH','',o,function(e){busy(false);if(e)return toast('Kaydedilemedi ('+e+')');picSet(S.uid,b64,v);toast(b64?'Profil fotoğrafın güncellendi':'Profil fotoğrafı kaldırıldı');refresh()})}
function deleteAccount(){busy(true);var o={};o['users/'+S.uid]=null;o['pics/'+S.uid]=null;o['uchats/'+S.uid]=null;o['blocks/'+S.uid]=null;if(S.ph)o['phones/'+S.ph]=null;
 db('PATCH','',o,function(e){if(e){busy(false);return toast('Silinemedi ('+e+')')}
  token(function(t){xhr('POST',IDT+'delete?key='+C.API_KEY,{idToken:t},function(){busy(false);LS.removeItem('wasUser');toast('Hesabın silindi');logout(true)},'application/json')})})}
function logout(quiet){ringStop();closeChat();for(var dk=LS.length-1;dk>=0;dk--){var kn=LS.key(dk);if(kn&&kn.indexOf('dr_')==0)LS.removeItem(kn)}if(H.st)H.st.close();H.st=null;clearInterval(hb);H.items=[];
 ['uid','rt','nm','ph','nt'].forEach(function(k){LS.removeItem(k)});S={uid:null,rt:null,tok:null,exp:0,name:'',ph:''};
 AU.reg=!LS.getItem('wasUser');goAuth()}

/* ================= Kişi bul ================= */
var F={q:'',res:[],sel:-1,tm:0,n:0,msg:''};
function goFind(){show('find');F.q='';F.res=[];F.sel=-1;F.msg='';$('q').value='';drawFind();$('q').focus()}
function drawFind(){var h=[],i;
 for(i=0;i<F.res.length;i++){var u=F.res[i];picCheck(u.uid);h.push('<div class="it'+(i==F.sel?' on':'')+'">'+avatar(u.n,u.uid)+'<div class="cb"><div class="r1"><b>'+esc(u.n)+'</b></div><div class="r2"><span>'+esc(u.p||'')+'</span></div></div></div>')}
 if(!F.res.length)h.push('<p class="hint">'+esc(F.msg||'OK ile adını ya da numarasını yaz (ör. ayşe, 05321234567). Sonuç çıkınca aşağı inip seç.')+'</p>');
 $('rlist').innerHTML=h.join('');$('q').parentNode.className='sbox'+(F.sel<0?' on':'');
 var on=$('rlist').querySelector('.on');if(on)scrollTo($('rlist'),on,true);else $('rlist').scrollTop=0;
 if(F.sel<0){if(!ovl)$('q').focus()}else blurAll();
 sk('',F.sel>=0?'SOHBET':'YAZ','Geri')}
function search(q){q=q.trim();var n=++F.n;F.q=q;var ph=/^[+\d][\d\s()-]{6,}$/.test(q)?normPhone(q):'';
 if(!q){F.res=[];F.msg='';return drawFind()}
 if(ph){F.msg='Aranıyor…';drawFind();
  db('GET','phones/'+ph,null,function(e,uid){if(n!=F.n)return;
   if(e||!uid){F.res=[];F.msg=e?'Bağlantı hatası':'Bu numarayla kayıtlı kullanıcı yok. Elçi\'yi ona önerebilirsin!';return drawFind()}
   db('GET','users/'+uid,null,function(e2,u){if(n!=F.n)return;F.res=(!e2&&u&&uid!=S.uid)?[{uid:uid,n:u.n,p:u.p}]:[];F.msg=uid==S.uid?'Bu senin numaran.':'Bulunamadı';F.sel=F.res.length?0:-1;drawFind()})})}
 else{var k=fold(q);if(k.length<2){F.res=[];F.msg='En az 2 harf yaz';return drawFind()}
  F.msg='Aranıyor…';drawFind();
  db('GET','users',null,function(e,d){if(n!=F.n)return;var r=[];
   for(var id in d||{})if(id!=S.uid&&d[id]&&d[id].n)r.push({uid:id,n:d[id].n,p:d[id].p});
   r.sort(function(a,b){return fold(a.n)<fold(b.n)?-1:1});
   F.res=r;F.msg=e?'Bağlantı hatası':'Bu isimde kullanıcı bulunamadı';F.sel=-1;drawFind()},
   '&orderBy='+encodeURIComponent('"k"')+'&startAt='+encodeURIComponent(JSON.stringify(k))+'&endAt='+encodeURIComponent(JSON.stringify(k+''))+'&limitToFirst=20')}}
function findKey(k,e){
 if(k=='ArrowDown'||k=='ArrowUp'){e.preventDefault();if(!F.res.length)return;F.sel=Math.max(-1,Math.min(F.res.length-1,F.sel+(k=='ArrowUp'?-1:1)));drawFind()}
 else if(k=='Enter'){e.preventDefault();if(F.sel>=0){var u=F.res[F.sel];openChat(u.uid,u.n)}else{clearTimeout(F.tm);search($('q').value)}}
}

/* ================= Sohbet ================= */
var CH=null,rec=null,playing=null,cache={},recT=0;
function openChat(o,n,g,play){if(!o||o==S.uid)return;closeChat();g=!!g;
 CH={o:o,g:g,n:n||'',cid:g?o:cidOf(S.uid,o),msgs:{},order:[],known:{},sel:-2,limit:30,pend:[],peer:{},s:{},blocked:false,blockedMe:false,unreadFrom:null,first:true,lastSeen:0,grp:null,at:Date.now(),re:{},tw:{},all:0,mode:null};
 CH.autoplay=!!play;notifClose(CH.cid);
 show('chat');$('txt').value=LS.getItem('dr_'+CH.cid)||'';drawAv();drawMode();
 drawChat();
 chatStreams(CH);picCheck(o,g);
 if(!g){peerPoll();CH.pt=setInterval(peerPoll,40000);
  db('GET','blocks/'+S.uid+'/'+o,null,function(e,v){if(CH&&CH.o==o)CH.blocked=!!v})}}
function drawAv(){$('av').outerHTML=avatar(CH.n,CH.o).replace('class="av','id="av" class="av')}
function chatStreams(c){c.ms=msgStream();
 c.ss=stream('chats/'+c.cid+'/s','',function(t){if(CH!==c)return;c.s=t||{};var sg=sSig(c);seenTyping(c);
   if(sg!=c.sg){c.sg=sg;if(scr=='chat'&&!ovl)drawChat()}else drawTyping()},null,c.g?noop:null);
 c.rs=stream('chats/'+c.cid+'/re','',function(t){if(CH!==c)return;c.re=t||{};if(scr=='chat'&&!ovl)drawChat()},null,noop);
 if(c.g)c.gs=stream('groups/'+c.o,'',function(t){if(CH!==c)return;
   if(!t||!t.m||!t.m[S.uid]){c.gone=true;if(scr=='chat'&&!ovl)drawChat();return}
   c.gone=false;c.grp=t;if(t.n)c.n=t.n;picCheck(c.o,true,t.v||0);
   names(Object.keys(t.m),function(){if(CH===c&&scr=='chat'&&!ovl)drawChat()});
   if(scr=='chat'&&!ovl)drawChat()},null,function(){if(CH!==c)return;c.gone=true;if(scr=='chat'&&!ovl)drawChat()})}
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
 if(!!t!=was&&c.sel<0)L.scrollTop=L.scrollHeight}
/* Üye adları (grup) */
var UN={},NF={};
function nameOf(u){if(u==S.uid)return S.name;if(!UN[u]){var n=LS.getItem('un_'+u);if(n)UN[u]=n}return UN[u]||'…'}
function names(list,cb){var need=list.filter(function(u){return u!=S.uid&&!NF[u]}),left=need.length;if(!left)return cb&&cb();
 need.forEach(function(u){NF[u]=1;db('GET','users/'+u+'/n',null,function(e,n){if(e)NF[u]=0;else{UN[u]=n||'(silinmiş hesap)';try{LS.setItem('un_'+u,UN[u])}catch(x){}}if(--left==0&&cb)cb()})})}
function members(c){return c&&c.grp&&c.grp.m?Object.keys(c.grp.m).filter(function(u){return u!=S.uid}):[]}
function msgStream(){var c=CH;
 return stream('chats/'+c.cid+'/msgs','&orderBy='+encodeURIComponent('"$key"')+'&limitToLast='+c.limit,function(tree){
  if(CH!==c)return;c.msgs=tree||{};var all=Object.keys(c.msgs).sort(),neu=[],i;c.all=all.length;
  var ord=all.filter(function(id){return !hiddenMsg(c.cid,id)});
  for(i=0;i<ord.length;i++){var id=ord[i],m=c.msgs[id];m.id=id;if(!c.known[id]){c.known[id]=1;if(!c.first)neu.push(m)}}
  var curSel=c.order[c.sel];c.order=ord;c.sel=curSel?ord.indexOf(curSel):(c.sel<0?c.sel:-2);
  // bekleyenleri temizle
  c.pend=c.pend.filter(function(p){for(var j=0;j<ord.length;j++){var m=c.msgs[ord[j]];if(m.f==S.uid&&m.t==p.t)return false}return true});
  if(c.first){c.first=false;var rd=(c.s[S.uid]&&c.s[S.uid].r)||LS.getItem('rd_'+c.cid)||'';
   for(i=0;i<ord.length;i++)if(c.msgs[ord[i]].f!=S.uid&&ord[i]>rd){c.unreadFrom=i>0?ord[i]:null;break}
   if(c.autoplay){c.autoplay=false;var lm=c.msgs[ord[ord.length-1]];if(lm&&lm.f!=S.uid&&lm.k=='a'){c.sel=ord.length-1;setTimeout(function(){if(CH===c&&!ovl)openMsg(lm.id)},300)}}}
  for(i=0;i<neu.length;i++)if(neu[i].f!=S.uid&&!D.hidden&&navigator.vibrate&&!muted(c.cid))navigator.vibrate(120);
  if(playing&&!c.msgs[playing.id])stopPlay();
  markRead();if(scr=='chat'&&!ovl)drawChat()},function(on){c.online=on;if(CH===c&&scr=='chat')drawHead()},c.g?function(){if(CH!==c)return;c.gone=true;if(scr=='chat'&&!ovl)drawChat()}:null)}
/* Taslak: yarım kalan yazı sohbetten çıkınca saklanır */
function saveDraft(){if(!CH)return;var t=$('txt').value.trim();try{if(t)LS.setItem('dr_'+CH.cid,t.slice(0,2000));else LS.removeItem('dr_'+CH.cid)}catch(e){}}
function closeChat(){if(!CH)return;if(CH.mode&&CH.mode.t=='e')$('txt').value='';saveDraft();typing('');clearTimeout(CH.tyT);stopRec(false);stopPlay();closeStreams(CH);clearInterval(CH.pt);CH=null}
function peerPoll(){var c=CH;if(!c)return;db('GET','users/'+c.o,null,function(e,u){if(CH!==c||e)return;
 if(!u){c.gone=true}else{c.peer=u;if(u.n&&u.n!=c.n){c.n=u.n;db('PATCH','uchats/'+S.uid+'/'+c.cid,{n:u.n})}}
 if(scr=='chat')drawHead()})}
function markRead(){var c=CH;if(!c||D.hidden||!c.order.length)return;var last=c.order[c.order.length-1];
 if(c.readSent==last)return;c.readSent=last;LS.setItem('rd_'+c.cid,last);
 var o={},b='chats/'+c.cid+'/s/'+S.uid+'/';o[b+'r']=last;o[b+'d']=last;o['uchats/'+S.uid+'/'+c.cid+'/c']=0;db('PATCH','',o)}
function peerStatus(){var c=CH;if(!c.online)return 'bağlanıyor…';if(c.gone)return 'hesap silinmiş';
 var t=c.peer&&c.peer.t;if(!t)return c.peer&&c.peer.p||'';
 if(Date.now()-t<120000)return 'çevrimiçi';
 var n=dago(t);return 'son görülme '+(n==0?'bugün ':n==1?'dün ':short(t)+' ')+hm(t)}
function drawHead(){$('title').textContent=CH.n;$('st').textContent=typText()||(CH.g?grpStatus():peerStatus())}
function grpStatus(){var c=CH;if(c.gone)return 'Bu grubun üyesi değilsin';if(!c.grp||!c.online)return 'bağlanıyor…';
 var ks=members(c),a=[];for(var i=0;i<ks.length;i++)a.push(nameOf(ks[i]));a.sort();a.push('Sen');return a.join(', ')}
function ticks(id,cid){var st=0,i,s;
 if(id&&CH&&CH.cid==cid){
  if(CH.g){var ks=members(CH),r=1,d=1;for(i=0;i<ks.length;i++){s=CH.s[ks[i]];if(!(s&&s.r&&s.r>=id))r=0;if(!(s&&s.d&&s.d>=id))d=0}if(ks.length)st=r?2:d?1:0}
  else{s=CH.s[CH.o];st=s&&s.r&&s.r>=id?2:s&&s.d&&s.d>=id?1:0}}
 return st==2?ic(P.ticks,14).replace('<svg','<svg class="tk rd"'):st==1?ic(P.ticks,14).replace('<svg','<svg class="tk"'):ic(P.tick,14).replace('<svg','<svg class="tk"')}
function wave(m){var w=[],i;if(m.w&&/^[0-9]+$/.test(m.w)){for(i=0;i<m.w.length;i++)w.push(+m.w.charAt(i));return w}
 var h=hash(m.id||'x');for(i=0;i<24;i++){h=(h*1103515245+12345)&0x7fffffff;w.push(2+h%7)}return w}
function reHtml(id){var r=CH.re&&CH.re[id],k,n={},o=[],h='';if(!r)return '';
 for(k in r)if(r[k]){if(!n[r[k]]){n[r[k]]=0;o.push(r[k])}n[r[k]]++}
 for(k=0;k<o.length;k++)h+='<i'+(r[S.uid]==o[k]?' class="my"':'')+'>'+esc(o[k])+(n[o[k]]>1?n[o[k]]:'')+'</i>';return h?'<div class="rx">'+h+'</div>':''}
function bubble(m,sel,cont){var mine=m.f==S.uid,h='<div class="row '+(mine?'me':'you')+(sel?' sel':'')+(cont?' cont':'')+(m.pending?' pd':'')+'"><div class="bb">';
 if(CH.g&&!mine&&!cont)h+='<div class="snd" style="color:'+AVC[hash(m.f||'')%AVC.length]+'">'+esc(nameOf(m.f))+'</div>';
 if(m.fw)h+='<div class="fw">\u21aa İletildi</div>';
 if(m.q&&m.q.i)h+='<div class="q"><b>'+esc(m.q.f==S.uid?'Sen':CH.g?nameOf(m.q.f):CH.n)+'</b>'+esc(m.q.x||'')+'</div>';
 var meta='<span class="meta">'+(m.e?'düzenlendi ':'')+hm(m.t)+(mine?(m.pending?ic(P.clock,12).replace('<svg','<svg class="tk"'):ticks(m.id,CH.cid)):'')+'</span>';
 if(m.k=='a'){var p=playing&&playing.id==m.id,w=wave(m),pr=p?playing.pr:0,bars='';
  for(var i=0;i<w.length;i++)bars+='<b style="height:'+(4+w[i]*2)+'px"'+(p&&i/w.length<pr?' class="on"':'')+'></b>';
  h+='<div class="vc"><span class="pl">'+ic(p&&!playing.paused?P.pause:P.play,16)+'</span><span class="wv" data-id="'+esc(m.id)+'">'+bars+'</span></div><div class="vm"><span class="dur">'+mmss(p?playing.cur:m.x)+'</span>'+(p&&spd()!=1?'<span class="spd">'+spd()+'x</span>':'')+meta+'</div>'}
 else if(m.k=='i'){var src=cache[m.id]||thumb(m);
  h+='<div class="ph'+(cache[m.id]?'':' blur')+'">'+(src?'<img src="'+src+'" alt="">':'')+(cache[m.id]||m.pending?'':'<span class="ic">'+ic(P.down,22)+'</span>')+(m.x?'':meta)+'</div>'+(m.x?'<div class="cap tx">'+esc(m.x)+meta+'</div>':'')}
 else if(m.k=='d')h+='<div class="fl"><span class="fi">'+ic(P.file,26)+'<i>'+esc(ext(m.x))+'</i></span><span class="fn"><b>'+esc(m.x||'dosya')+'</b><small>'+fsize(m.s)+'</small></span></div>'+meta;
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
function kartHtml(c,g,sel){var i,h='<div class="kart'+(sel?' sel':'')+'"><div class="kh"><b>'+esc(g.d)+'</b>'+(g.s?'<small>\u00b7 '+esc(g.s)+'</small>':'')+'</div>';
 if(g.k.length){h+='<div class="kw">';for(i=0;i<g.k.length;i++)h+='<span class="kc">'+esc(g.k[i])+'</span>';h+='</div>'}
 if(g.p.length){var pos=kartPos(c,g),on=pos!=null,pr=on&&g.tot?pos/g.tot:0,w=kartWave(c,g,40),bars='';
  for(i=0;i<w.length;i++)bars+='<b style="height:'+(4+w[i]*2)+'px"'+(on&&i/w.length<pr?' class="on"':'')+'></b>';
  h+='<div class="oy"><span class="pl">'+ic(on&&!playing.paused?P.pause:P.play,16)+'</span><div class="om"><span class="wv" data-g="'+esc(g.id)+'">'+bars+'</span><div class="of"><span class="dur">'+hms(on?pos:g.tot)+'</span>'+(on&&spd()!=1?'<span class="spd">'+spd()+'x</span>':'')+'</div></div></div>'}
 return h+'</div>'}
function kSel(c,s,dir){var o=c.order;if(s<0||s>=o.length)return s;
 if(dir>0&&c.kG[o[s-1]]&&c.kG[o[s-1]].p.length&&c.kP[o[s]])s=c.kG[o[s-1]].e+1;
 if(s<o.length&&c.kP[o[s]])s=c.kG[c.kP[o[s]]].i;return s>=o.length?-2:s}
function kartItems(g,it){var c=CH,on=playing&&c.kP[playing.id]==g.id,lab=c.msgs[g.id];
 if(g.p.length)it.push({t:on&&!playing.paused?'Durdur':'Oynat',f:function(){kartPlay(g)}});
 if(on)it.push({t:'30 sn geri',f:function(){sar(-30)}},{t:'30 sn ileri',f:function(){sar(30)}},{t:'Başa sar',f:function(){kartSeek(g,0)}});
 it.push({t:'Oynatma hızı: '+spd()+'x (değiştir)',f:cycleSpd});
 if(g.k.length)it.push({t:'Konuları kopyala',f:function(){copyText(g.d+'\n'+g.k.join('\n'))}});
 if(lab&&(lab.f==S.uid||(c.g&&c.grp&&c.grp.a==S.uid)))it.push({t:'Sohbeti herkesten sil',red:true,f:function(){confirmBox(g.d+' sohbeti herkesten silinsin mi?','Sil',function(){if(on)stopPlay();delMsg(g.id);for(var i=0;i<g.p.length;i++)delMsg(g.p[i]);c.sel=-2})}})}
function sar(d){var c=CH,p=playing;if(!p)return;var gid=c.kP&&c.kP[p.id];
 if(gid){var g=c.kG[gid],pos=kartPos(c,g)+d;if(g.tot)kartSeek(g,pos/g.tot)}else try{p.a.currentTime=Math.max(0,p.a.currentTime+d)}catch(e){}updProg()}
var thc={};
function thumb(m){if(!m.th)return '';var k=m.id+'|'+m.th.length;if(!thc[k])try{thc[k]=URL.createObjectURL(b64blob(m.th,'image/jpeg'))}catch(e){return ''}return thc[k]}
function drawChat(){if(!CH)return;drawHead();var c=CH,L=$('list'),h=[],last='',prevF=null;
 if(c.all>=c.limit)h.push('<div class="more"><span>▲ Eski mesajlar için yukarı</span></div>');
 if(!c.order.length&&!c.pend.length)h.push('<div class="day"><span>'+(c.g?'Mesajlar yalnızca grup üyelerinin erişebildiği alanda saklanır.':'Mesajlar yalnızca ikinizin erişebildiği alanda saklanır.')+'</span></div>');
 kartlar(c);
 for(var i=0;i<c.order.length;i++){var m=c.msgs[c.order[i]],dk=dkey(m.t),kg=c.kG[m.id];if(c.kP[m.id])continue;
  if(dk!=last){h.push('<div class="day"><span>'+dlabel(m.t)+'</span></div>');last=dk;prevF=null}
  if(c.unreadFrom==m.id||(kg&&kg.p.indexOf(c.unreadFrom)>=0))h.push('<div class="unr">OKUNMAMIŞ MESAJLAR</div>');
  if(kg){h.push(kartHtml(c,kg,i==c.sel));prevF=null;continue}
  h.push(bubble(m,i==c.sel,prevF==m.f));prevF=m.f}
 for(i=0;i<c.pend.length;i++)h.push(bubble(c.pend[i],false,prevF==S.uid));
 if(c.g&&c.gone)h.push('<div class="day"><span>Bu grubun üyesi değilsin.</span></div>');
 L.innerHTML=h.join('');var ty=typText();$('typ').textContent=ty;$('typ').className=ty?'':'hide';scrollTo(L,L.querySelector('.sel'));
 var ro=!canWrite(c);$('ronote').className=ro?'':'hide';
 if(ro){$('bar').className='ro';$('recui').className=$('inp').className='hide';$('fab').innerHTML='';$('fab').className='hide';if(D.activeElement==$('txt'))blurAll()}
 else{$('bar').className=rec?'recording':'';$('recui').className=rec?'':'hide';$('inp').className=rec?'hide':'';
 var t=$('txt').value;$('fab').innerHTML=ic(rec||t||c.mode?P.send:P.mic,18);
 $('inp').className=rec?'hide':c.sel==-2?'on':'';$('fab').className=!rec&&c.sel==-1?'on':'';
 if(!ovl&&!rec&&c.sel==-2)$('txt').focus();else if(D.activeElement==$('txt'))blurAll()}
 chatSK()}
function chatSK(){var c=CH,m=c&&c.msgs[c.order[c.sel]],t='KAYDET',kg=m&&c.kG&&c.kG[m.id];
 if(rec)return sk('','GÖNDER','İptal');
 if(kg){var kon=playing&&c.kP[playing.id]==kg.id&&!playing.paused;return sk('Seçenekler',kg.p.length?(kon?'DURDUR':'OYNAT'):'SEÇENEK','Geri')}
 if(c&&c.sel<0&&!canWrite(c))t='';else if(c&&c.sel==-2)t='YAZ';else if(c.mode&&c.mode.t=='e'&&c.sel==-1)t='KAYDET';else if($('txt').value&&c.sel==-1)t='GÖNDER';else if(m)t=m.k=='a'?(playing&&playing.id==m.id&&!playing.paused?'DURDUR':'OYNAT'):m.k=='i'||m.k=='d'?'AÇ':'SEÇENEK';
 sk('Seçenekler',t,'Geri')}
/* Yanıt / düzenleme şeridi (yazı kutusunun üstünde) */
function setMode(m){if(!CH)return;CH.mode=m;drawMode();drawChat()}
function drawMode(){var c=CH,e=$('rp');if(!c||!c.mode){e.className='hide';return}
 e.className='';e.innerHTML='<b>'+(c.mode.t=='e'?'\u270e Düzenleniyor':'\u21a9 '+esc(c.mode.q.f==S.uid?'Sen':c.g?nameOf(c.mode.q.f):c.n))+'</b><span>'+esc(c.mode.t=='e'?(c.msgs[c.mode.id]?c.msgs[c.mode.id].x:''):c.mode.q.x)+'</span>'}
function replyTo(m){CH.sel=-2;setMode({t:'r',q:{i:m.id,f:m.f,x:qtext(m).slice(0,100),k:m.k}})}
function editStart(m){$('txt').value=m.x||'';CH.sel=-2;setMode({t:'e',id:m.id})}
function editSave(t){var c=CH,id=c.mode.id,m=c.msgs[id];c.mode=null;$('txt').value='';drawMode();if(!m)return drawChat();
 if(!t&&m.k=='x')return toast('Boş olamaz');if(t==m.x)return drawChat();
 var o={},b='chats/'+c.cid+'/msgs/'+id+'/';o[b+'x']=t;o[b+'e']=Date.now();
 var last=c.order[c.order.length-1]==id,to=c.g?members(c):[c.o],pre=m.k=='x'?t.slice(0,60):t;
 db('PATCH','',o,function(e){if(e)return toast('Düzenlenemedi ('+e+')');toast('Düzenlendi');
  if(last){var u={},j;u['uchats/'+S.uid+'/'+c.cid+'/l']=pre;for(j=0;j<to.length;j++)u['uchats/'+to[j]+'/'+c.cid+'/l']=pre;db('PATCH','',u)}});
 m.x=t;m.e=1;drawChat()}
function chatKey(k,e){var c=CH;
 if(rec){if(k=='LSK')stopRec(false);else if(k=='Enter')stopRec(true);e.preventDefault();return}
 /* alt çubuk: -1 = gönder/kayıt düğmesi, -2 = yazı kutusu (OK telefonun yazı ekranını açar) */
 if(c.sel<0&&(k=='ArrowLeft'||k=='ArrowRight')){e.preventDefault();c.sel=k=='ArrowLeft'?-2:-1;return drawChat()}
 if(k=='ArrowUp'||k=='ArrowDown'){e.preventDefault();
  if(c.sel==-1&&k=='ArrowDown')c.sel=-2;
  else if(c.sel<0){if(k=='ArrowUp'&&c.order.length)c.sel=kSel(c,c.order.length-1,-1);else if(k=='ArrowUp')c.sel=-1}
  else if(k=='ArrowUp'&&c.sel==0&&c.all>=c.limit){loadMore();return}
  else{c.sel+=k=='ArrowUp'?-1:1;if(c.sel<0)c.sel=0;if(c.sel>=c.order.length)c.sel=-2;else c.sel=kSel(c,c.sel,k=='ArrowUp'?-1:1)}
  return drawChat()}
 if(k=='Enter'){e.preventDefault();var t=$('txt').value.trim();
  if(e.repeat||Date.now()-(c.at||0)<900)return; /* sohbete girerken basılı kalan OK tuşu bir şey yapmasın */
  if(c.sel==-2)return; /* yazı kutusu: OK telefonun yazı ekranını açar */
  if(c.sel>=0){var sm=c.msgs[c.order[c.sel]],skg=sm&&c.kG&&c.kG[sm.id];if(skg){if(skg.p.length)kartPlay(skg);else chatMenu();return}if(sm&&sm.k=='x')chatMenu();else openMsg(c.order[c.sel]);return}
  if(c.mode&&c.mode.t=='e'){editSave(t.slice(0,2000));c.sel=-2;return drawChat()}
  if(t){if(t.length>2000)t=t.slice(0,2000);post('x',t);$('txt').value='';typing('');c.sel=-2;drawChat()}
  else startRec(); /* yalnızca mikrofon düğmesi seçiliyken */
  return}
 if(k=='LSK'){e.preventDefault();chatMenu()}}
function loadMore(){var c=CH;if(!c)return;c.limit+=30;c.ms.close();c.first=false;c.ms=msgStream();toast('Eski mesajlar yükleniyor…');c.sel=0}
function msgItems(m,it){var c=CH,mine=m.f==S.uid,i,ns=m.k=='x'||m.k=='i'?nums(m.x):[],ls=m.k=='x'?links(m.x):[];
 if(m.k=='a')it.push({t:playing&&playing.id==m.id&&!playing.paused?'Durdur':'Oynat',f:function(){openMsg(m.id)}});
 if(m.k=='i')it.push({t:'Fotoğrafı aç',f:function(){openMsg(m.id)}});
 it.push({t:'Yanıtla',f:function(){replyTo(m)}},{t:'Tepki ver',f:function(){reactMenu(m)}});
 if((m.k=='x'||m.k=='i')&&m.x)it.push({t:'Metni kopyala',f:function(){copyText(m.x)}});
 ns.forEach(function(n){it.push({t:'Numarayı kopyala: '+n,f:function(){copyText(n)}})});
 ls.forEach(function(u){it.push({t:'Bağlantıyı aç'+(/maps\.google/.test(u)?' (harita)':''),f:function(){openLink(u)}})});
 if(m.k=='a')it.push({t:'Oynatma hızı: '+spd()+'x (değiştir)',f:cycleSpd});
 it.push({t:'İlet',f:function(){fwd(m)}});
 if(mine&&(m.k=='x'||(m.k=='i'&&m.x)))it.push({t:'Düzenle',f:function(){editStart(m)}});
 it.push({t:'Mesaj bilgisi',f:function(){msgInfo(m)}});
 if(m.k=='d')it.push({t:'Dosyayı kaydet',f:function(){fileOpen(m.id,true)}});
 it.push({t:'Benden sil',f:function(){toggleList('hd_'+c.cid,m.id);c.sel=-2;refilter()}});
 if(mine||(c.g&&c.grp&&c.grp.a==S.uid))it.push({t:'Herkesten sil',red:true,f:function(){confirmBox(c.g?'Mesaj gruptaki herkesten silinsin mi?':'Mesaj iki taraftan da silinsin mi?','Sil',function(){delMsg(m.id)})}})}
function chatMenu(){var c=CH,m=c.msgs[c.order[c.sel]],it=[],kg=m&&c.kG&&c.kG[m.id];
 if(kg)kartItems(kg,it);else if(m)msgItems(m,it);
 if(!m&&canWrite(c)){it.push({t:'Sesli mesaj kaydet',f:startRec});if(CLIP)it.push({t:'Yapıştır',f:function(){var x=$('txt');x.value=(x.value+CLIP).slice(0,2000);drawChat()}})}
 if(!m&&$('txt').value.trim())it.unshift({t:'Mesajı gönder',f:function(){var t=$('txt').value.trim().slice(0,2000);if(!t)return;post('x',t);$('txt').value='';typing('');drawChat()}});
 if(!c.g)it.push({t:'Sesli ara',f:function(){callStart(0)}});
 it.push({t:'Fotoğraf gönder',f:function(){pickFile('image/*',shrink)}},{t:'Konum gönder',f:sendLoc},
  {t:'Sohbette ara',f:searchChat},
  {t:muted(c.cid)?'Sesi aç (bildirimler açık)':'Sessize al',f:function(){toast(toggleList('mute',c.cid)?'Sessize alındı':'Sesi açıldı')}},
  {t:'Sohbeti temizle (yalnız benden)',f:function(){confirmBox('Bu sohbetteki mesajlar yalnız bu telefonda gizlensin mi?','Temizle',function(){var a=Object.keys(c.msgs).sort();if(a.length)LS.setItem('clr_'+c.cid,a[a.length-1]);c.sel=-1;refilter()})}});
 if(c.g){it.push({t:'Grup bilgisi',f:groupInfo});return menu(m?'Mesaj':'Seçenekler',it)}
 it.push({t:'Kişi bilgisi',f:function(){page(c.n,'<div class="ab">'+avatar(c.n,c.o).replace('class="av','style="width:56px;height:56px;line-height:56px;font-size:26px;margin:0 auto;background:'+AVC[hash(c.o)%AVC.length]+'" class="av')+'<h2>'+esc(c.n)+'</h2><small>'+esc(c.peer.p||'')+'</small></div><p>'+esc(peerStatus())+'</p>')}});
 it.push(c.blocked?{t:'Engeli kaldır',f:function(){block(false)}}:{t:'Engelle',red:true,f:function(){confirmBox(c.n+' engellensin mi? Sana mesaj gönderemez.','Engelle',function(){block(true)})}});
 it.push({t:'Şikayet et',red:true,f:function(){confirmBox(c.n+' uygunsuz içerik için şikayet edilsin mi?','Şikayet et',report)}});
 menu(m?'Mesaj':'Seçenekler',it)}
function refilter(){var c=CH;if(!c)return;var ord=Object.keys(c.msgs).sort().filter(function(id){return !hiddenMsg(c.cid,id)});c.order=ord;if(c.sel>=ord.length)c.sel=-2;drawChat()}
function reactMenu(m){var c=CH,cur=c.re&&c.re[m.id]&&c.re[m.id][S.uid],it=EMO.map(function(e){return {t:e+(cur==e?'  (seçili)':''),f:function(){react(m.id,cur==e?null:e)}}});
 if(cur)it.push({t:'Tepkimi kaldır',f:function(){react(m.id,null)}});menu('Tepki',it)}
function react(id,e){var c=CH;db(e?'PUT':'DELETE','chats/'+c.cid+'/re/'+id+'/'+S.uid,e?JSON.stringify(e):null,function(x){if(x)toast('Olmadı ('+x+')')})}
function msgInfo(m){var c=CH,h='<p><b>Gönderildi:</b> '+esc(dlabel(m.t))+' '+hm(m.t)+'</p>'+(m.e?'<p><b>Düzenlendi:</b> '+esc(dlabel(m.e))+' '+hm(m.e)+'</p>':''),ks,i,s;
 if(m.f!=S.uid)h+='<p><b>Gönderen:</b> '+esc(c.g?nameOf(m.f):c.n)+'</p>';
 else{ks=c.g?members(c):[c.o];h+='<h3>Durum</h3>';for(i=0;i<ks.length;i++){s=c.s[ks[i]];h+='<p>'+esc(c.g?nameOf(ks[i]):c.n)+': <b>'+(s&&s.r&&s.r>=m.id?'Okudu':s&&s.d&&s.d>=m.id?'İletildi (okunmadı)':'Gönderildi')+'</b></p>'}}
 var r=c.re&&c.re[m.id];if(r){h+='<h3>Tepkiler</h3>';for(var u in r)h+='<p>'+esc(r[u])+' '+esc(u==S.uid?'Sen':c.g?nameOf(u):c.n)+'</p>'}
 page('Mesaj bilgisi',h)}
function searchChat(){var c=CH;ask('Sohbette ara','',function(q){if(!q||CH!==c)return;searchRun(c,q)})}
function searchRun(c,q){q=fold(q);var it=[],i,m;
 for(i=c.order.length-1;i>=0&&it.length<30;i--){m=c.msgs[c.order[i]];var t=m.k=='a'?'':String(m.x||'');if(t&&fold(t).indexOf(q)>=0)(function(ix,m){it.push({t:hm(m.t)+' '+(m.f==S.uid?'Sen':c.g?nameOf(m.f):c.n)+': '+t.slice(0,40),f:function(){c.sel=ix;drawChat()}})})(i,m)}
 if(!it.length)return toast('Bulunamadı (son '+c.order.length+' mesajda)',3000);menu(it.length+' sonuç',it)}
function fwd(m){var c=CH,it=[];for(var i=0;i<H.items.length;i++)(function(t){if(t.cid!=c.cid)it.push({t:t.n,f:function(){fwdTo(m,t)}})})(H.items[i]);
 if(!it.length)return toast('İletilecek başka sohbet yok');menu('Kime iletilsin?',it)}
function fwdTo(m,t){if(t.g)return db('GET','groups/'+t.o,null,function(e,g){var w=!g||!g.o||g.a==S.uid||(g.y&&g.y[S.uid]);if(!e&&!w)return toast('"'+t.n+'" grubunda yalnızca yönetici yazabilir',3500);fwdTo2(m,t)});fwdTo2(m,t)}
function fwdTo2(m,t){var src=CH,ex={fw:1},k;for(k in {m:1,th:1,w:1,s:1})if(m[k]!=null)ex[k]=m[k];
 if(m.k=='x'){openChat(t.o,t.n,t.g);post('x',m.x,ex);return toast('İletildi')}
 busy(true);db('GET','chats/'+src.cid+'/media/'+m.id,null,function(e,d){busy(false);if(e||!d)return toast('İletilemedi'+(e?' ('+e+')':''));
  openChat(t.o,t.n,t.g);post(m.k,m.x,ex,d);toast('İletildi')},null,240000)}
function dial(n){if(typeof MozActivity=='undefined')return copyText(n);new MozActivity({name:'dial',data:{type:'webtelephony/number',number:n}})}
function saveContact(n){if(typeof MozActivity=='undefined')return copyText(n);var a=new MozActivity({name:'new',data:{type:'webcontacts/contact',params:{tel:n}}});a.onerror=function(){copyText(n)}}
function openLink(u){if(typeof MozActivity=='undefined')return window.open(u);new MozActivity({name:'view',data:{type:'url',url:u}})}
function sendLoc(){var c=CH,g=navigator.geolocation;if(!g)return toast('Konum desteklenmiyor');toast('Konum alınıyor…',20000);
 g.getCurrentPosition(function(p){if(CH!==c)return;$('toast').style.display='none';var la=p.coords.latitude.toFixed(5),lo=p.coords.longitude.toFixed(5);
  post('x','\ud83d\udccd Konumum\nhttps://maps.google.com/?q='+la+','+lo)},function(e){toast(e&&e.code==1?'Konum izni verilmedi':'Konum alınamadı (GPS açık mı?)',3500)},{enableHighAccuracy:true,timeout:25000,maximumAge:60000})}
function block(on){var c=CH;db(on?'PUT':'DELETE','blocks/'+S.uid+'/'+c.o,on?true:null,function(e){if(e)return toast('Hata ('+e+')');c.blocked=on;toast(on?'Engellendi':'Engel kaldırıldı')})}
function report(){var c=CH;db('POST','reports',{by:S.uid,who:c.o,cid:c.cid,t:SV,last:c.order.slice(-5)},function(e){toast(e?'Gönderilemedi':'Şikayetin alındı, teşekkürler')})}
function delMsg(id){var c=CH,o={};o['chats/'+c.cid+'/msgs/'+id]=null;if(c.msgs[id]&&c.msgs[id].m)o['chats/'+c.cid+'/media/'+id]=null;
 db('PATCH','',o,function(e){if(e)toast('Silinemedi ('+e+')')})}

/* ---- Gönderme ---- */
function post(k,x,extra,b64,blob){var c=CH;if(!c)return;if(c.g&&c.gone)return toast('Bu grubun üyesi değilsin');if(!canWrite(c))return toast('Bu grupta yalnızca yönetici mesaj gönderebilir',3000);var m={f:S.uid,t:Date.now(),k:k,x:x},i;
 for(i in extra||{})m[i]=extra[i];
 if(c.mode&&c.mode.t=='r'){m.q=c.mode.q;c.mode=null;drawMode()}
 if(b64)typing(k=='i'?'i':k=='a'?'a':'f');
 var p={};for(i in m)p[i]=m[i];p.id='~'+m.t;p.pending=true;c.pend.push(p);if(c.sel>=0)c.sel=-2;c.unreadFrom=null;drawChat();
 function done(e){c.pend=c.pend.filter(function(q){return q!==p});if(b64&&CH===c)typing('');if(e)toast(e==401||e==403?'Gönderilemedi (engellenmiş olabilirsin)':'Gönderilemedi, bağlantını kontrol et'+(e>0?' ('+e+')':''),3000);if(CH===c)drawChat()}
 function after(id){if(c.g&&!c.grp)return db('GET','groups/'+c.o,null,function(e,g){if(g&&g.m)c.grp=g;fan(id)});fan(id)}
 function fan(id){var u={},pre=k=='x'?x.slice(0,60):k=='a'?'':(x||''),me={o:c.o,n:c.n,l:pre,k:k,d:k=='a'?x:0,t:SV,f:S.uid,i:id,c:0},to=c.g?members(c):[c.o],j,b;
  if(c.g){me.g=1;me.sn=S.name}u['uchats/'+S.uid+'/'+c.cid]=me;
  for(j=0;j<to.length;j++){b='uchats/'+to[j]+'/'+c.cid+'/';u[b+'o']=c.g?c.o:S.uid;u[b+'n']=c.g?c.n:S.name;u[b+'l']=pre;u[b+'k']=k;u[b+'d']=k=='a'?x:0;u[b+'t']=SV;u[b+'f']=S.uid;u[b+'i']=id;u[b+'c']={'.sv':{increment:1}};
   if(c.g){u[b+'g']=1;u[b+'sn']=S.name}}
  db('PATCH','',u,function(e){if(e){for(j=0;j<to.length;j++)u['uchats/'+to[j]+'/'+c.cid+'/c']=1;db('PATCH','',u)}})}
 if(!b64)return db('POST','chats/'+c.cid+'/msgs',m,function(e,d){done(e);if(!e&&d)after(d.name)});
 db('POST','chats/'+c.cid+'/media',JSON.stringify(b64),function(e,d){if(e||!d)return done(e||-1);
  if(blob)cache[d.name]=URL.createObjectURL(blob);
  db('PUT','chats/'+c.cid+'/msgs/'+d.name,m,function(e2){done(e2);if(!e2)after(d.name)})},null,180000)}

/* ---- Sesli mesaj (dalga formu ile) ---- */
function startRec(){if(CH&&!canWrite(CH))return toast('Bu grupta yalnızca yönetici mesaj gönderebilir',3000);var md=navigator.mediaDevices;if(!md||!window.MediaRecorder)return toast('Mikrofon desteklenmiyor');
 if(rec)return;stopPlay();
 md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){var ch=[],r;try{r=new MediaRecorder(s,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:32000})}catch(x){r=new MediaRecorder(s)}var o={r:r,s:s,t0:Date.now(),ok:false,lv:[]};rec=o;
  try{var AC=window.AudioContext||window.webkitAudioContext;o.ac=new AC();var an=o.ac.createAnalyser();an.fftSize=256;o.ac.createMediaStreamSource(s).connect(an);o.an=an;o.buf=new Uint8Array(an.fftSize)}catch(e){}
  r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
  r.onstop=function(){s.getTracks().forEach(function(t){t.stop()});clearInterval(recT);if(o.ac&&o.ac.close)try{o.ac.close()}catch(e){}
   rec=null;if(scr=='chat')drawChat();
   if(o.ok&&o.dur>0&&ch.length){var ty=String(ch[0].type||r.mimeType||'audio/webm').split(';')[0],b=new Blob(ch,{type:ty}),f=new FileReader();
    f.onload=function(){var ogg=null;try{if(ty=='audio/webm')ogg=webm2ogg(new Uint8Array(f.result))}catch(e){ogg=null}
     if(ogg){ty='audio/ogg';b=new Blob([ogg],{type:ty})}
     var g=new FileReader();g.onload=function(){post('a',o.dur,{m:ty,w:packWave(o.lv)},g.result.split(',')[1],b)};g.readAsDataURL(b)};
    f.readAsArrayBuffer(b)}};
  r.start();typing('a');drawChat();recTick();recT=setInterval(recTick,150)
 },function(){toast('Mikrofon izni verilmedi')})}
function recTick(){var o=rec;if(!o)return;var s=(Date.now()-o.t0)/1000,lv=0.15;
 if(o.an){o.an.getByteTimeDomainData(o.buf);var mx=0;for(var i=0;i<o.buf.length;i++){var v=Math.abs(o.buf[i]-128);if(v>mx)mx=v}lv=Math.min(1,mx/70)}
 o.lv.push(lv);$('sec').textContent=mmss(s);typing('a');
 var h='',a=o.lv.slice(-26);for(i=0;i<a.length;i++)h+='<b style="height:'+(3+a[i]*18)+'px"></b>';$('recwv').innerHTML=h;
 if(s>=(C.MAX_REC||60))stopRec(true)}
function packWave(lv){var n=24,out='',mx=0.05,v=[],i;if(!lv.length)return '';
 for(i=0;i<n;i++){var a=Math.floor(i*lv.length/n),b=Math.max(a+1,Math.floor((i+1)*lv.length/n)),s=0;for(var j=a;j<b&&j<lv.length;j++)s=Math.max(s,lv[j]);v.push(s);if(s>mx)mx=s}
 for(i=0;i<n;i++)out+=Math.min(9,Math.round(v[i]/mx*9));return out}
function stopRec(ok){var o=rec;if(!o||o.stopping)return;o.stopping=1;if(!ok)typing('');o.ok=ok;o.dur=Math.round((Date.now()-o.t0)/1000);if(o.dur<1&&ok){o.ok=false;toast('Çok kısa')}
 try{o.r.stop()}catch(e){rec=null}}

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
    if(p.pr>.75&&!p.pf){p.pf=1;var c=CH,ix=c?c.order.indexOf(id):-1,nx=ix>=0?c.msgs[c.order[ix+1]]:null;if(nx&&nx.k=='a'&&!cache[nx.id])media(nx.id,function(){},true)}};
   try{a.playbackRate=spd()}catch(e){}
   a.onended=function(){if(playing!==p)return;playing=null;var c=CH,ix=c?c.order.indexOf(id):-1,nx=ix>=0?c.msgs[c.order[ix+1]]:null;
    if(nx&&nx.k=='a'){if(c.sel==ix)c.sel=ix+1;openMsg(nx.id)}else drawChat()}; /* ardışık sesli mesajları sırayla çal */
   a.onerror=function(){if(playing===p){playing=null;toast('Bu ses oynatılamadı');drawChat()}};a.play();drawChat()})}
 else if(m.k=='i')media(id,function(u){showImg(u)});
 else if(m.k=='d')fileOpen(id)}
var dlT=0;
function dlProg(ev){var t=Date.now();if(t-dlT<400)return;dlT=t;var n=ev&&ev.loaded||0;toast('İndiriliyor… '+(ev&&ev.lengthComputable&&ev.total?Math.round(n*100/ev.total)+'%':fsize(n)),60000)}
var MQ={};
function media(id,cb0,q){if(cache[id])return cb0(cache[id]);if(!q)toast('İndiriliyor…',60000);if(MQ[id]){MQ[id].push(cb0);if(!q)MQ[id].v=1;return}MQ[id]=[cb0];MQ[id].v=!q;
 var c=CH,m=c.msgs[id],cb=function(u){var L=MQ[id]||[];delete MQ[id];for(var i=0;i<L.length;i++)L[i](u)};
 db('GET','chats/'+c.cid+'/media/'+id,null,function(e,d){var vis=MQ[id]&&MQ[id].v;if(CH!==c){delete MQ[id];return}if(e||!d){delete MQ[id];return vis?toast('Dosya alınamadı'+(e?' ('+e+')':''),3500):0}
  if(vis)$('toast').style.display='none';var bl=null;
  if(/^audio\/webm/.test(m.m||''))try{var s=atob(d),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);var o=webm2ogg(a);if(o)bl=new Blob([o],{type:'audio/ogg'})}catch(e){bl=null}
  cache[id]=URL.createObjectURL(bl||b64blob(d,m.m||'application/octet-stream'));cb(cache[id])},null,240000,function(ev){if(MQ[id]&&MQ[id].v)dlProg(ev)})}
/* ---- Dosya (Cloud Phone: resim ve ses açılır; diğerleri telefona kaydedilemez) ---- */
function showImg(u){var b=$('big');b.onerror=function(){toast('Fotoğraf gösterilemedi');closeView()};b.src=u;$('view').className='ov';ovl='view';blurAll();sk('','KAPAT','Geri');sync()}
function closeView(){$('view').className='ov hide';ovl=null;drawChat()}
function viewKey(k){if(k=='Enter'||k=='LSK')closeView()}
function fileOpen(id){var c=CH,m=c&&c.msgs[id];if(!m)return;var mt=m.m||'';
 if(/^image\//.test(mt))return media(id,showImg);
 if(/^audio\//.test(mt))return media(id,function(u){stopPlay();var a=new Audio(u);a.onerror=function(){toast('Bu ses oynatılamadı')};a.play();playing={id:id,a:a,pr:0,cur:0,paused:false};toast('Çalıyor: '+(m.x||'ses'),2500)});
 toast('Bu dosya ('+(ext(m.x)||'dosya')+') bu telefonda açılamıyor. Android ya da bilgisayardan açabilirsin.',4500)}

/* ---- Fotoğraf ---- */
function shrink(b){var i=new Image(),u=URL.createObjectURL(b);
 i.onload=function(){function cv(max,q){var s=Math.min(1,max/Math.max(i.width,i.height)),c=D.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q).split(',')[1]}
  var full=cv(C.PHOTO_PX||640,.65),th=cv(96,.5);URL.revokeObjectURL(u);
  var cap=$('txt').value.trim().slice(0,500);$('txt').value='';
  post('i',cap,{m:'image/jpeg',th:th},full,b64blob(full,'image/jpeg'))};
 i.onerror=function(){toast('Fotoğraf okunamadı')};i.src=u}

/* ================= Gruplar ================= */
function contacts(ex){var r=[],i;for(i=0;i<H.items.length;i++){var c=H.items[i];if(!c.g&&c.o&&!(ex&&ex[c.o]))r.push({uid:c.o,t:c.n})}
 r.sort(function(a,b){return fold(a.t)<fold(b.t)?-1:1});return r}
function grpEntry(gid,n,l,me){return {o:gid,g:1,n:n,l:l,k:'x',d:0,t:SV,f:S.uid,i:'',c:me?0:1,sn:S.name}}
function gpatch(o,ok,msg){busy(true);db('PATCH','',o,function(e){busy(false);if(e)return toast(msg+' ('+e+')',3000);ok()})}
function newGroup(){var L=contacts();if(!L.length)return toast('Önce gruba katacağın kişilerle birer sohbet başlat',3500);
 ask('Grup adı','',function(n){n=n.replace(/\s+/g,' ').trim();if(!n||n.length>40)return toast('Grup adı 1-40 harf olmalı');
 menu('Üyeleri seç: '+n,L,function(sel){if(!sel.length)return toast('En az bir kişi seç');
  var gid='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),m={},o={},i,u;m[S.uid]=true;for(i=0;i<sel.length;i++)m[sel[i].uid]=true;
  o['groups/'+gid]={n:n,a:S.uid,t:SV,m:m};
  for(u in m)o['uchats/'+u+'/'+gid]=grpEntry(gid,n,u==S.uid?'Grubu oluşturdun':S.name+' seni gruba ekledi',u==S.uid);
  gpatch(o,function(){openChat(gid,n,true);toast('Grup kuruldu')},'Grup kurulamadı')})})}
function groupInfo(){var c=CH;if(!c||!c.g)return;var g=c.grp;if(!g)return toast(c.gone?'Bu grubun üyesi değilsin':'Grup bilgisi yükleniyor…');
 var adm=g.a==S.uid,ks=Object.keys(g.m),it=[{t:'Üyeler ('+ks.length+')',f:grpMembers}];
 if(adm)it.push({t:'Üye ekle',f:grpAdd},{t:'Üye çıkar',f:grpRemove},{t:'Grup adını değiştir',f:grpRename},{t:'Grup fotoğrafı seç',f:function(){pickPic(function(b){grpPic(c,b)})}});
 if(adm&&picUrl(c.o))it.push({t:'Grup fotoğrafını kaldır',f:function(){grpPic(c,null)}});
 if(adm){it.push({t:'Mesaj gönderme: '+(g.o?'Yalnızca yönetici':'Herkes'),f:grpRO});if(g.o&&ks.length>1)it.push({t:'Yazabilecek üyeler',f:grpWriters})}
 it.push(adm?{t:'Grubu sil',red:true,f:grpDelete}:{t:'Gruptan çık',red:true,f:grpLeave});
 menu(c.n,it)}
function grpMembers(){var c=CH,g=c.grp,ks=Object.keys(g.m),h='<div class="ab">'+avatar(c.n,c.o).replace('class="av','style="width:56px;height:56px;line-height:56px;font-size:26px;margin:0 auto" class="av')+'<h2>'+esc(c.n)+'</h2><small>Grup · '+ks.length+' üye</small></div>';
 ks.sort(function(a,b){return a==g.a?-1:b==g.a?1:fold(nameOf(a))<fold(nameOf(b))?-1:1});
 for(var i=0;i<ks.length;i++)h+='<p class="gm">'+esc(ks[i]==S.uid?'Sen':nameOf(ks[i]))+(ks[i]==g.a?' <small>(yönetici)</small>':g.o&&g.y&&g.y[ks[i]]?' <small>(yazabilir)</small>':'')+'</p>';
 if(g.o)h+='<p class="gm"><small>Bu grupta yalnızca yönetici'+(g.y&&Object.keys(g.y).length?' ve izinli üyeler':'')+' mesaj gönderebilir.</small></p>';
 page('Grup bilgisi',h)}
function grpRO(){var c=CH,on=!(c.grp&&c.grp.o);
 confirmBox(on?'Yalnızca sen ve izin verdiğin üyeler mesaj gönderebilsin mi?':'Herkes yeniden mesaj gönderebilsin mi?',on?'Yalnızca yönetici':'Herkese aç',function(){busy(true);
  db(on?'PUT':'DELETE','groups/'+c.o+'/o',on?true:null,function(e){busy(false);if(e)return toast('Kaydedilemedi ('+e+')'+(e==401||e==403?' Firebase kuralları güncel değil':''),4000);
   c.grp.o=on||undefined;toast(on?'Artık yalnızca yönetici yazabilir':'Herkes yazabilir',3000);refresh()})})}
function grpWriters(){var c=CH,y=c.grp.y||{},L=members(c).map(function(u){return {uid:u,t:nameOf(u),on:!!y[u]}});
 menu('Yazabilecek üyeler',L,function(sel){var o={},i;for(i=0;i<sel.length;i++)o[sel[i].uid]=true;busy(true);
  db(sel.length?'PUT':'DELETE','groups/'+c.o+'/y',sel.length?o:null,function(e){busy(false);if(e)return toast('Kaydedilemedi ('+e+')',3000);c.grp.y=sel.length?o:undefined;toast(sel.length?sel.length+' üye yazabilir':'Yalnızca sen yazabilirsin');refresh()})})}
function grpAdd(){var c=CH,L=contacts(c.grp.m);if(!L.length)return toast('Sohbet listende eklenecek başka kişi yok',3000);
 menu('Eklenecekleri seç',L,function(sel){if(!sel.length)return;var o={},i;
  for(i=0;i<sel.length;i++){o['groups/'+c.o+'/m/'+sel[i].uid]=true;o['uchats/'+sel[i].uid+'/'+c.o]=grpEntry(c.o,c.n,S.name+' seni gruba ekledi',false)}
  gpatch(o,function(){for(i=0;i<sel.length;i++)c.grp.m[sel[i].uid]=true;toast(sel.length+' kişi eklendi');refresh()},'Eklenemedi')})}
function grpRemove(){var c=CH,L=members(c).map(function(u){return {uid:u,t:nameOf(u)}});if(!L.length)return toast('Grupta senden başka üye yok');
 menu('Çıkarılacakları seç',L,function(sel){if(!sel.length)return;var o={},i;
  for(i=0;i<sel.length;i++){o['groups/'+c.o+'/m/'+sel[i].uid]=null;o['groups/'+c.o+'/y/'+sel[i].uid]=null;o['uchats/'+sel[i].uid+'/'+c.o]=null}
  gpatch(o,function(){for(i=0;i<sel.length;i++)delete c.grp.m[sel[i].uid];toast(sel.length+' kişi çıkarıldı');refresh()},'Çıkarılamadı')})}
function grpRename(){var c=CH;ask('Grup adı',c.n,function(n){n=n.replace(/\s+/g,' ').trim();if(!n||n.length>40)return toast('Geçersiz ad');
 var o={},ks=Object.keys(c.grp.m);o['groups/'+c.o+'/n']=n;for(var i=0;i<ks.length;i++)o['uchats/'+ks[i]+'/'+c.o+'/n']=n;
 gpatch(o,function(){c.n=n;c.grp.n=n;toast('Grup adı değişti');refresh()},'Kaydedilemedi')})}
function grpPic(c,b64){var v=Date.now(),o={};o['gpics/'+c.o]=b64||null;o['groups/'+c.o+'/v']=b64?v:null;
 gpatch(o,function(){picSet(c.o,b64,v);if(CH===c)drawAv();toast(b64?'Grup fotoğrafı güncellendi':'Grup fotoğrafı kaldırıldı');refresh()},'Kaydedilemedi')}
function grpLeave(){var c=CH;confirmBox('"'+c.n+'" grubundan çıkılsın mı?','Gruptan çık',function(){var o={};o['groups/'+c.o+'/m/'+S.uid]=null;o['uchats/'+S.uid+'/'+c.o]=null;
 gpatch(o,function(){goHome();toast('Gruptan çıktın')},'Çıkılamadı')})}
function grpDelete(){var c=CH;confirmBox('"'+c.n+'" grubu ve tüm mesajları herkes için silinsin mi?','Grubu sil',function(){
 var o={},ks=Object.keys(c.grp.m);o['groups/'+c.o]=null;o['chats/'+c.o]=null;o['gpics/'+c.o]=null;for(var i=0;i<ks.length;i++)o['uchats/'+ks[i]+'/'+c.o]=null;
 gpatch(o,function(){picSet(c.o,null);goHome();toast('Grup silindi')},'Silinemedi')})}

/* ================= Titreşim ================= */
function vib(c){if(navigator.vibrate)navigator.vibrate(c.k=='x'?200:[200,100,200])}
function notifClose(){} /* Cloud Phone: bildirim yok */

/* ================= Yazı sorma (prompt() yerine) ================= */
var ASK=null;
function ask(title,val,cb){ASK={cb:cb,sel:0};blurAll();$('aqt').textContent=title;$('ain').value=val||'';$('ask').className='ov dim';ovl='ask';drawAsk();sync()}
function drawAsk(){var b=ASK.sel==1;$('abt').className='abtn'+(b?' on':'');$('ask').querySelector('.sbox').className='sbox'+(b?'':' on');
 if(b)blurAll();else $('ain').focus();sk('Kaydet',b?'KAYDET':'YAZ','Geri')}
function closeAsk(){$('ask').className='ov dim hide';ovl=null;ASK=null;refresh()}
function askDone(){var cb=ASK&&ASK.cb,v=$('ain').value;closeAsk();if(cb)cb(v)}
function askKey(k,e){if(k=='ArrowDown'||k=='ArrowUp'){e.preventDefault();ASK.sel=k=='ArrowDown'?1:0;drawAsk()}
 else if(k=='Enter'||k=='LSK'){e.preventDefault();askDone()}}

/* ================= Sağ tuş = geri (Cloud Phone) =================
   Sağ tuş tuş olayı göndermez; tarayıcının "geri"si gibi çalışır.
   Ana ekranda değilsek geçmişe tek bir kayıt ekleriz (arm). Sağ tuşa basılınca
   popstate gelir: bir adım geri gideriz. Ana ekrandaysak kayıt yoktur ve
   sağ tuş uygulamayı kapatır. */
var NAV={armed:false,skip:0};window.ELCI_NAV=NAV;
function atRoot(){return !ovl&&(scr=='home'||scr=='auth')}
function arm(){if(NAV.armed)return;try{history.pushState({elci:1},'');NAV.armed=true}catch(e){}}
function disarm(){if(!NAV.armed)return;NAV.armed=false;NAV.skip++;try{history.back()}catch(e){NAV.skip--}}
function sync(){if(!scr)return;if(atRoot())disarm();else arm()}
function goBack(){
 if(ovl=='call')return callKey('RSK');
 if(ovl=='menu')return closeMenu();
 if(ovl=='page')return closePage();
 if(ovl=='view')return closeView();
 if(ovl=='ask')return closeAsk();
 if(scr=='chat'){if(rec)return stopRec(false);if(CH&&CH.sel>=0){CH.sel=-2;return drawChat()}if(CH&&CH.mode){if(CH.mode.t=='e')$('txt').value='';return setMode(null)}return goHome()}
 if(scr=='find'){if(F.sel>=0){F.sel=-1;return drawFind()}return goHome()}}
addEventListener('popstate',function(){if(NAV.skip){NAV.skip--;return}NAV.armed=false;
 if($('busy').className.indexOf('hide')<0)return sync();goBack();sync()});

/* ================= Tuşlar ================= */
addEventListener('keydown',function(e){var k=e.key;
 if(k=='Escape'||k=='SoftLeft'||k=='F1')k='LSK';      // Cloud Phone sol tuş = Escape
 else if(k=='SoftRight'||k=='F2')k='RSK';             // KaiOS / masaüstü testi
 if(e.repeat&&(k=='Enter'||k=='LSK'||k=='RSK')){e.preventDefault();return} // basılı kalan tuş tekrar tetiklemesin
 if(!scr){e.preventDefault();return}
 if($('busy').className.indexOf('hide')<0)return e.preventDefault();
 if(ovl=='call'){callKey(k);e.preventDefault();return sync()}
 if(k=='RSK'||k=='Backspace'){var a=D.activeElement;
  if(k=='Backspace'&&a&&a.tagName=='INPUT'&&a.value)return; // yazı siliniyor
  e.preventDefault();goBack();return sync()}
 if(ovl=='menu'){menuKey(k);e.preventDefault()}
 else if(ovl=='page'){pageKey(k);e.preventDefault()}
 else if(ovl=='view'){viewKey(k);e.preventDefault()}
 else if(ovl=='ask')askKey(k,e);
 else if(scr=='auth')authKey(k,e);
 else if(scr=='home')homeKey(k,e);
 else if(scr=='find')findKey(k,e);
 else if(scr=='chat')chatKey(k,e);
 sync()});
$('txt').addEventListener('input',function(){if(CH){var v=$('txt').value;$('fab').innerHTML=ic(v||CH.mode?P.send:P.mic,18);if(v&&CH.sel>=0){CH.sel=-2;drawChat()}chatSK();if(!(CH.mode&&CH.mode.t=='e'))typing(v?'x':'')}});
/* Cloud Phone yazı ekranı onaylanınca 'change' gelir: gönderme düğmesine geç */
['fname','fphone','fpass'].forEach(function(id){$(id).addEventListener('change',function(){var f=authFields();if(scr=='auth'&&!ovl&&f[AU.sel]==id&&$(id).value){AU.sel++;drawAuth()}})});
$('txt').addEventListener('change',function(){if(CH&&scr=='chat'&&!ovl&&CH.sel==-2&&$('txt').value.trim()){CH.sel=-1;drawChat()}});
$('ain').addEventListener('change',function(){if(ovl=='ask'&&ASK&&ASK.sel==0&&$('ain').value.trim()){ASK.sel=1;drawAsk()}});
$('q').addEventListener('input',function(){F.sel=-1;clearTimeout(F.tm);var v=$('q').value;F.tm=setTimeout(function(){search(v)},700)});
D.addEventListener('visibilitychange',function(){if(!S.uid||!scr)return;
 if(D.hidden){if(H.st){H.st.close();H.st=null}if(CH){saveDraft();closeStreams(CH);CH.paused=true}clearInterval(hb);stopRec(false)}
 else{startHome();if(CH&&CH.paused&&!CALL){CH.paused=false;CH.readSent=null;chatStreams(CH)}
  refresh()}});
/* ================= Başlat ================= */
function boot(){look();
 if(!C.DB_URL||!C.API_KEY||/BURAYA/.test(C.API_KEY)){show('auth');$('splash').style.display='none';return page('Kurulum gerekli','<p>config.js içindeki DB_URL ve API_KEY alanlarını doldur.</p>')}
 if(S.uid&&S.rt)goHome(true);else goAuth()}
setTimeout(function(){$('splash').style.display='none';boot()},900);

var PF='c',CAN_VIDEO=false,CN=null;
function callHidden(){return false}
function callPrep(){if(rec)stopRec(false);stopPlay();chatPause();if(ovl=='menu')closeMenu();if(ovl=='page')closePage();if(ovl=='view')closeView();if(ovl=='ask')closeAsk();blurAll()}
function callOpen(){$('call').style.display='block';ovl='call';sync()}
function callClose(){$('call').style.display='none';$('call').removeAttribute('data-id');ovl=null;chatResume();refresh();sync()}
function callBtns(c){if(!c)return sk('','','');if(!c.out&&c.st=='ring')return sk('Cevapla','CEVAPLA','Reddet');
 if(c.st=='ring')return sk('','','İptal');sk(c.muted?'Sesi aç':'Sessiz','',c.st=='on'?'Kapat':'İptal')}
function callNative(){}
function callNotify(on){if(CN){try{CN.close()}catch(e){}CN=null}
 if(on&&D.hidden&&CALL&&window.Notification){try{CN=new Notification(CALL.n||'Elçi',{body:(CALL.v?'Görüntülü':'Sesli')+' arama… Cevaplamak için dokun',tag:'elci-call',icon:'icons/112.png',data:{cid:''}})}catch(e){}}}
function callKey(k){var c=CALL;if(!c){callClose();return}
 if(!c.out&&c.st=='ring'){if(k=='Enter'||k=='Call'||k=='SoftLeft'||k=='LSK')callAccept();else if(k=='SoftRight'||k=='RSK'||k=='EndCall'||k=='Backspace')callHang();return}
 if(k=='SoftRight'||k=='RSK'||k=='EndCall')callHang();else if((k=='SoftLeft'||k=='LSK')&&c.st!='ring')callMute();else if(k=='Backspace')toast(c.st=='ring'?'İptal için Sağ tuş':'Kapatmak için Sağ tuş')}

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

})();
