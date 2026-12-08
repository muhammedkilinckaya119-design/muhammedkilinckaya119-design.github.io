/* Elçi – Cloud Phone TEST sürümü (KaiOS sürümünden uyarlandı).
   Tuşlar: Sol tuş (Escape) = Seçenekler, Sağ tuş = tarayıcı 'geri' (history), Orta = Enter. */
(function(){
'use strict';
var C=CONFIG,LS=localStorage,D=document;
function $(i){return D.getElementById(i)}
function noop(){}
var DB=C.DB_URL.replace(/\/$/,'');
var IDT='https://identitytoolkit.googleapis.com/v1/accounts:',STS='https://securetoken.googleapis.com/v1/token?key=';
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
 down:'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z'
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
function avatar(name,id,cls){return '<div class="av'+(cls?' '+cls:'')+'" style="background:'+AVC[hash(id||name||'?')%AVC.length]+'">'+esc((String(name||'?').trim().charAt(0)||'?').toUpperCase())+'</div>'}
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
function scrollTo(list,el){if(!el){list.scrollTop=list.scrollHeight;return}
 if(el.offsetTop<list.scrollTop)list.scrollTop=el.offsetTop-4;
 else if(el.offsetTop+el.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=el.offsetTop+el.offsetHeight-list.clientHeight+4}

/* ================= Ağ (Firebase REST) ================= */
function xhr(m,u,body,cb,type){var x=new XMLHttpRequest();x.open(m,u,true);x.timeout=60000;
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
function db(m,path,body,cb,q){cb=cb||noop;token(function(t){if(!t)return cb(401,null);xhr(m,DB+'/'+path+'.json?auth='+t+(q||''),body,cb)})}
var SV={'.sv':'timestamp'};

/* Canlı akış (EventSource) — veri ağacını günceller */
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

/* ================= Ekran / tuş yönetimi ================= */
var scr=null,ovl=null; // ovl: 'menu' | 'view' | 'page' | 'ad'
function show(id){var a=['auth','home','find','chat'];for(var i=0;i<a.length;i++)$('s-'+a[i]).className='scr'+(a[i]==id?'':' hide');scr=id;sync()}

/* ---- Menü (KaiOS seçenek listesi) ---- */
var MN=null;
function menu(title,items){MN={items:items,sel:0};blurAll();$('mt').textContent=title;ovl='menu';$('menu').className='ov dim';drawMenu()}
function drawMenu(){var h='';for(var i=0;i<MN.items.length;i++)h+='<div class="'+(i==MN.sel?'on':'')+(MN.items[i].red?' red':'')+'">'+esc(MN.items[i].t)+'</div>';$('ml').innerHTML=h;sk('','SEÇ','Geri')}
function closeMenu(){$('menu').className='ov dim hide';ovl=null;MN=null;refresh()}
function menuKey(k){if(k=='ArrowUp'||k=='ArrowDown'){MN.sel=(MN.sel+(k=='ArrowUp'?-1:1)+MN.items.length)%MN.items.length;drawMenu()}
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
 '<h3>Kısa yollar</h3><p>Sol tuş: seçenekler<br>Sağ tuş: geri<br>OK (boşken): sesli mesaj kaydı<br>Yukarı/Aşağı: mesajlar arasında gez<br># tuşu: yeni sohbet</p><p class="hint">Cloud Phone test sürümü — sahte sunucu ve örnek verilerle çalışır.</p>')}
function privacy(){page('Gizlilik',
 '<h3>Toplanan bilgiler</h3><p>Kayıtta adın ve telefon numaran alınır. Numaran yalnızca seni bulmak isteyenlerin numarayla arama yapabilmesi için kullanılır; diğer kullanıcılara maskeli gösterilir. Şifren Google Firebase Authentication tarafından şifrelenmiş olarak saklanır.</p>'+
 '<h3>Mesajlar</h3><p>Yazılı, sesli ve fotoğraflı mesajların yalnızca sohbetin iki tarafının erişebildiği şekilde Google Firebase sunucularında saklanır. Kendi gönderdiğin mesajları silebilirsin.</p>'+
 '<h3>Test sürümü</h3><p>Bu sürüm denemedir: mesajlar yalnızca sahte bir sunucuda, uygulama açıkken tutulur ve kimseye gönderilmez.</p>'+
 '<h3>Hesabın silinmesi</h3><p>Seçenekler &gt; Profilim &gt; Hesabı sil ile hesabın, numaran ve sohbet listen silinir.</p>'+
 (C.PRIVACY_URL?'<p>Ayrıntılar: '+esc(C.PRIVACY_URL)+'</p>':''))}
function refresh(){if(scr=='home')drawHome();else if(scr=='chat')drawChat();else if(scr=='find')drawFind();else if(scr=='auth')drawAuth()}

/* ================= Kayıt / Giriş ================= */
var AU={reg:!LS.getItem('wasUser'),sel:0};
function authFields(){return AU.reg?['fname','fphone','fpass']:['fphone','fpass']}
function goAuth(){show('auth');AU.sel=0;drawAuth()}
function drawAuth(){$('atitle').textContent=AU.reg?'Kayıt ol':'Giriş yap';
 $('lname').className=AU.reg?'':'hide';
 $('adesc').textContent=AU.reg?'Adın ve numaranla kayıt ol; arkadaşların seni bulsun.':'Daha önce kayıt olduğun numara ve şifrenle giriş yap.';
 var f=authFields(),labels=D.querySelectorAll('.form label');
 for(var i=0;i<labels.length;i++)labels[i].className=labels[i].className.replace(/\bon\b/,'').trim();
 if(AU.sel>=f.length)AU.sel=f.length-1;
 var el=$(f[AU.sel]);el.parentNode.className=(el.parentNode.className+' on').trim();if(!ovl)el.focus();
 sk('Seçenekler',AU.reg?'KAYIT OL':'GİRİŞ','Kapat')}
function authErr(m){m=String(m||'');
 if(m.indexOf('EMAIL_EXISTS')==0)return 'Bu numara zaten kayıtlı. Sol tuşla giriş yap.';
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
 xhr('POST',IDT+(AU.reg?'signUp':'signInWithPassword')+'?key='+C.API_KEY,{email:'p'+ph+'@'+(C.EMAIL_DOMAIN||'elci.app'),password:pw,returnSecureToken:true},function(e,d){
  if(e||!d||!d.idToken){busy(false);return toast(authErr(d&&d.error&&d.error.message),3500)}
  setAuth(d);S.ph=ph;LS.setItem('ph',ph);LS.setItem('wasUser','1');
  if(AU.reg){
   db('PATCH','',(function(){var o={};o['users/'+S.uid]={n:name,k:fold(name),p:maskPhone(ph),t:SV};o['phones/'+ph]=S.uid;return o})(),function(e2){
    busy(false);if(e2)return toast('Profil kaydedilemedi ('+e2+')');
    S.name=name;LS.setItem('nm',name);$('fpass').value='';goHome(true)})
  }else db('GET','users/'+S.uid,null,function(e2,u){busy(false);
   if(!e2&&u&&u.n){S.name=u.n;LS.setItem('nm',u.n);$('fpass').value='';goHome(true)}
   else{ // profil yoksa (eski/yarım kayıt) — ad iste
    AU.reg=true;drawAuth();toast('Adını yazıp tekrar onayla')}})
 },'application/json')}
function authKey(k,e){var f=authFields();
 if(k=='ArrowDown'||k=='ArrowUp'){AU.sel=Math.max(0,Math.min(f.length-1,AU.sel+(k=='ArrowUp'?-1:1)));drawAuth();e.preventDefault()}
 else if(k=='Enter'){e.preventDefault();if(AU.sel<f.length-1){AU.sel++;drawAuth()}else submitAuth()}
 else if(k=='LSK')menu('Seçenekler',[{t:AU.reg?'Hesabım var: Giriş yap':'Yeni hesap: Kayıt ol',f:function(){AU.reg=!AU.reg;AU.sel=0;drawAuth()}},{t:'Gizlilik',f:privacy},{t:'Hakkında',f:about}])}

/* ================= Sohbet listesi ================= */
var H={st:null,items:[],sel:0,ad:null,adAt:-1,online:false,first:true},hb=null;
function goHome(fresh){closeChat();show('home');blurAll();
 if(fresh||!H.st)startHome();
 drawHome()}
function startHome(){if(H.st)H.st.close();H.first=true;
 H.st=stream('uchats/'+S.uid,'',function(tree,p){var arr=[],k;
  for(k in tree)if(tree[k]&&tree[k].o){tree[k].cid=k;arr.push(tree[k])}
  arr.sort(function(a,b){return(b.t||0)-(a.t||0)});
  var curId=H.items[H.sel]&&H.items[H.sel].cid;H.items=arr;
  if(curId)for(var i=0;i<arr.length;i++)if(arr[i].cid==curId)H.sel=i+(H.adAt>=0&&i>=H.adAt?1:0);
  // yeni mesaj uyarısı (açık olmayan sohbetler)
  var nt=+LS.getItem('nt')||0,mx=nt;
  for(i=0;i<arr.length;i++){var c=arr[i];if(c.f&&c.f!=S.uid&&c.t>nt){
    if(c.t>mx)mx=c.t;
    if(c.i)db('PATCH','chats/'+c.cid+'/s/'+S.uid,{d:c.i});
    if(!H.first&&!(CH&&CH.cid==c.cid)){vib(c);if(scr!='home')toast(c.n+': '+preview(c))}}}
  LS.setItem('nt',mx);H.first=false;
  if(scr=='home'&&!ovl)drawHome()},function(on){H.online=on;if(scr=='home')$('hst').textContent=on?S.name:'bağlanıyor…'});
 heartbeat()}
function heartbeat(){clearInterval(hb);if(!S.uid)return;var f=function(){if(!D.hidden)db('PATCH','users/'+S.uid,{t:SV})};f();hb=setInterval(f,60000)}
function preview(c){return c.k=='a'?'Sesli mesaj'+(c.d?' ('+mmss(c.d)+')':''):c.k=='i'?(c.l?'Fotoğraf: '+c.l:'Fotoğraf'):(c.l||'')}
function homeRows(){var r=H.items.slice(0);H.adAt=-1;
 if(H.ad){H.adAt=Math.min(r.length,C.KAIADS.listPos==null?3:C.KAIADS.listPos);r.splice(H.adAt,0,{ad:1})}
 return r}
function drawHome(){var L=$('clist'),rows=homeRows(),h=[];
 $('hst').textContent=H.online?S.name:'bağlanıyor…';
 if(H.sel>=rows.length)H.sel=rows.length-1;if(H.sel<0)H.sel=0;
 if(!H.items.length)h.push('<div class="empty"><img src="icons/logo.svg" alt=""><b>Henüz sohbetin yok</b><br># tuşuna basıp ya da Seçenekler &gt;<br>Yeni sohbet ile arkadaşını bul.</div>');
 for(var i=0;i<rows.length;i++){var c=rows[i];
  if(c.ad){h.push('<div class="adw'+(i==H.sel?' on':'')+'"><div class="adl">Reklam</div><div id="adslot"></div></div>');continue}
  var mine=c.f==S.uid,ico=c.k=='a'?ic(P.mic,14):c.k=='i'?ic(P.photo,14):'',tk='';
  if(mine)tk='<i>'+ticks(c.i,c.cid)+'</i>';
  h.push('<div class="it'+(i==H.sel?' on':'')+(c.c>0?' new':'')+'">'+avatar(c.n,c.o)+'<div class="cb"><div class="r1"><b>'+esc(c.n)+'</b><small>'+(c.t?short(c.t):'')+'</small></div><div class="r2"><span>'+tk+ico+esc(preview(c))+'</span>'+(c.c>0?'<i class="bd">'+(c.c>99?'99+':c.c)+'</i>':'')+'</div></div></div>')}
 L.innerHTML=h.join('');
 if(H.ad&&$('adslot')){$('adslot').appendChild(H.adEl);showBanner()}
 var on=L.querySelector('.on');scrollTo(L,on||L.firstChild);if(!on)L.scrollTop=0;
 if(rows[H.sel]&&rows[H.sel].ad){var a=H.adEl.querySelector('[tabindex]')||H.adEl.firstChild;if(a&&a.focus&&!ovl)a.focus();sk('Seçenekler','AÇ','Kapat')}
 else{blurAll();sk('Seçenekler',H.items.length?'AÇ':'','Kapat')}}
function homeKey(k,e){var rows=homeRows();
 if(k=='ArrowDown'||k=='ArrowUp'){if(rows.length){H.sel=(H.sel+(k=='ArrowUp'?-1:1)+rows.length)%rows.length;drawHome()}e.preventDefault()}
 else if(k=='Enter'){var r=rows[H.sel];if(r&&r.ad)return; /* reklamı SDK açar */ e.preventDefault();if(r)openChat(r.o,r.n)}
 else if(k=='LSK'||k=='*'){e.preventDefault();homeMenu()}
 else if(k=='Call'||k=='#'){e.preventDefault();goFind()}}
function homeMenu(){var r=homeRows()[H.sel],it=[{t:'Yeni sohbet',f:goFind}];
 if(r&&!r.ad)it.push({t:'Sohbeti listeden kaldır',red:true,f:function(){confirmBox(r.n+' sohbeti listeden kaldırılsın mı?','Kaldır',function(){db('DELETE','uchats/'+S.uid+'/'+r.cid)})}});
 it.push({t:'Profilim',f:profile},{t:'Hakkında',f:about},{t:'Gizlilik',f:privacy},{t:'Çıkış yap',f:function(){confirmBox('Çıkış yapılsın mı?','Çıkış yap',function(){logout()})}});
 menu('Seçenekler',it)}
function profile(){menu(S.name+' · '+(S.ph?maskPhone(S.ph):''),[
 {t:'Adımı değiştir',f:function(){ask('Yeni adın',S.name,function(n){n=n.replace(/\s+/g,' ').trim();if(n.length<2||n.length>40)return toast('Geçersiz ad');
  db('PATCH','users/'+S.uid,{n:n,k:fold(n)},function(e){if(e)return toast('Kaydedilemedi');S.name=n;LS.setItem('nm',n);toast('Adın güncellendi');refresh()})})}},
 {t:'Hesabı sil',red:true,f:function(){confirmBox('Hesabın ve sohbet listen silinsin mi?','Hesabı sil',deleteAccount)}}])}
function deleteAccount(){busy(true);var o={};o['users/'+S.uid]=null;o['uchats/'+S.uid]=null;o['blocks/'+S.uid]=null;if(S.ph)o['phones/'+S.ph]=null;
 db('PATCH','',o,function(e){if(e){busy(false);return toast('Silinemedi ('+e+')')}
  token(function(t){xhr('POST',IDT+'delete?key='+C.API_KEY,{idToken:t},function(){busy(false);LS.removeItem('wasUser');toast('Hesabın silindi');logout(true)},'application/json')})})}
function logout(quiet){closeChat();if(H.st)H.st.close();H.st=null;clearInterval(hb);H.items=[];
 ['uid','rt','nm','ph','nt'].forEach(function(k){LS.removeItem(k)});S={uid:null,rt:null,tok:null,exp:0,name:'',ph:''};
 AU.reg=!LS.getItem('wasUser');goAuth()}

/* ================= Kişi bul ================= */
var F={q:'',res:[],sel:-1,tm:0,n:0,msg:''};
function goFind(){show('find');F.q='';F.res=[];F.sel=-1;F.msg='';$('q').value='';drawFind();$('q').focus()}
function drawFind(){var h=[],i;
 for(i=0;i<F.res.length;i++){var u=F.res[i];h.push('<div class="it'+(i==F.sel?' on':'')+'">'+avatar(u.n,u.uid)+'<div class="cb"><div class="r1"><b>'+esc(u.n)+'</b></div><div class="r2"><span>'+esc(u.p||'')+'</span></div></div></div>')}
 if(!F.res.length)h.push('<p class="hint">'+esc(F.msg||'Arkadaşının adını ya da telefon numarasını yaz. (Örnek: zey ya da 05321234567)')+'</p>');
 $('rlist').innerHTML=h.join('');$('q').parentNode.className='sbox'+(F.sel<0?' on':'');
 var on=$('rlist').querySelector('.on');if(on)scrollTo($('rlist'),on);else $('rlist').scrollTop=0;
 if(F.sel<0){if(!ovl)$('q').focus()}else blurAll();
 sk('',F.sel>=0?'SOHBET':'ARA','Geri')}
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
function openChat(o,n){if(!o||o==S.uid)return;closeChat();
 CH={o:o,n:n||'',cid:cidOf(S.uid,o),msgs:{},order:[],known:{},sel:-1,limit:30,pend:[],peer:{},s:{},blocked:false,blockedMe:false,unreadFrom:null,first:true,lastSeen:0};
 show('chat');$('txt').value='';$('av').outerHTML=avatar(n,o).replace('class="av"','id="av" class="av"');
 drawChat();$('txt').focus();
 // akışlar
 CH.ms=msgStream();
 CH.ss=stream('chats/'+CH.cid+'/s','',function(t){CH.s=t||{};if(scr=='chat')drawChat()});
 peerPoll();CH.pt=setInterval(peerPoll,40000);
 db('GET','blocks/'+S.uid+'/'+o,null,function(e,v){if(CH&&CH.o==o)CH.blocked=!!v});
}
function msgStream(){var c=CH;
 return stream('chats/'+c.cid+'/msgs','&orderBy='+encodeURIComponent('"$key"')+'&limitToLast='+c.limit,function(tree){
  if(CH!==c)return;c.msgs=tree||{};var ord=Object.keys(c.msgs).sort(),neu=[],i;
  for(i=0;i<ord.length;i++){var id=ord[i],m=c.msgs[id];m.id=id;if(!c.known[id]){c.known[id]=1;if(!c.first)neu.push(m)}}
  var curSel=c.order[c.sel];c.order=ord;c.sel=curSel?ord.indexOf(curSel):-1;
  // bekleyenleri temizle
  c.pend=c.pend.filter(function(p){for(var j=0;j<ord.length;j++){var m=c.msgs[ord[j]];if(m.f==S.uid&&m.t==p.t)return false}return true});
  if(c.first){c.first=false;var rd=(c.s[S.uid]&&c.s[S.uid].r)||LS.getItem('rd_'+c.cid)||'';
   for(i=0;i<ord.length;i++)if(c.msgs[ord[i]].f!=S.uid&&ord[i]>rd){c.unreadFrom=i>0?ord[i]:null;break}}
  for(i=0;i<neu.length;i++)if(neu[i].f!=S.uid&&!D.hidden&&navigator.vibrate)navigator.vibrate(120);
  if(playing&&!c.msgs[playing.id])stopPlay();
  markRead();if(scr=='chat'&&!ovl)drawChat()},function(on){c.online=on;if(CH===c&&scr=='chat')drawHead()})}
function closeChat(){if(!CH)return;stopRec(false);stopPlay();if(CH.ms)CH.ms.close();if(CH.ss)CH.ss.close();clearInterval(CH.pt);CH=null}
function peerPoll(){var c=CH;if(!c)return;db('GET','users/'+c.o,null,function(e,u){if(CH!==c||e)return;
 if(!u){c.gone=true}else{c.peer=u;if(u.n&&u.n!=c.n){c.n=u.n;db('PATCH','uchats/'+S.uid+'/'+c.cid,{n:u.n})}}
 if(scr=='chat')drawHead()})}
function markRead(){var c=CH;if(!c||D.hidden||!c.order.length)return;var last=c.order[c.order.length-1];
 if(c.readSent==last)return;c.readSent=last;LS.setItem('rd_'+c.cid,last);
 var o={};o['chats/'+c.cid+'/s/'+S.uid]={r:last,d:last};o['uchats/'+S.uid+'/'+c.cid+'/c']=0;db('PATCH','',o)}
function peerStatus(){var c=CH;if(!c.online)return 'bağlanıyor…';if(c.gone)return 'hesap silinmiş';
 var t=c.peer&&c.peer.t;if(!t)return c.peer&&c.peer.p||'';
 if(Date.now()-t<120000)return 'çevrimiçi';
 var n=dago(t);return 'son görülme '+(n==0?'bugün ':n==1?'dün ':short(t)+' ')+hm(t)}
function drawHead(){$('title').textContent=CH.n;$('st').textContent=peerStatus()}
function ticks(id,cid){var s=CH&&CH.cid==cid?CH.s[CH.o]:null;
 if(!id)return ic(P.tick,14).replace('<svg','<svg class="tk"');
 if(s&&s.r&&s.r>=id)return ic(P.ticks,14).replace('<svg','<svg class="tk rd"');
 if(s&&s.d&&s.d>=id)return ic(P.ticks,14).replace('<svg','<svg class="tk"');
 return ic(P.tick,14).replace('<svg','<svg class="tk"')}
function wave(m){var w=[],i;if(m.w&&/^[0-9]+$/.test(m.w)){for(i=0;i<m.w.length;i++)w.push(+m.w.charAt(i));return w}
 var h=hash(m.id||'x');for(i=0;i<24;i++){h=(h*1103515245+12345)&0x7fffffff;w.push(2+h%7)}return w}
function bubble(m,sel,cont){var mine=m.f==S.uid,h='<div class="row '+(mine?'me':'you')+(sel?' sel':'')+(cont?' cont':'')+(m.pending?' pd':'')+'"><div class="bb">';
 var meta='<span class="meta">'+hm(m.t)+(mine?(m.pending?ic(P.clock,12).replace('<svg','<svg class="tk"'):ticks(m.id,CH.cid)):'')+'</span>';
 if(m.k=='a'){var p=playing&&playing.id==m.id,w=wave(m),pr=p?playing.pr:0,bars='';
  for(var i=0;i<w.length;i++)bars+='<b style="height:'+(4+w[i]*2)+'px"'+(p&&i/w.length<pr?' class="on"':'')+'></b>';
  h+='<div class="vc"><span class="pl">'+ic(p&&!playing.paused?P.pause:P.play,16)+'</span><span class="wv" data-id="'+esc(m.id)+'">'+bars+'</span></div><div class="vm"><span class="dur">'+mmss(p?playing.cur:m.x)+'</span>'+meta+'</div>'}
 else if(m.k=='i'){var src=cache[m.id]||thumb(m);
  h+='<div class="ph'+(cache[m.id]?'':' blur')+'">'+(src?'<img src="'+src+'" alt="">':'')+(cache[m.id]||m.pending?'':'<span class="ic">'+ic(P.down,22)+'</span>')+(m.x?'':meta)+'</div>'+(m.x?'<div class="cap tx">'+esc(m.x)+meta+'</div>':'')}
 else h+='<span class="tx">'+esc(m.x)+'</span>'+meta;
 return h+'</div></div>'}
var thc={};
function thumb(m){if(!m.th)return '';var k=m.id+'|'+m.th.length;if(!thc[k])try{thc[k]=URL.createObjectURL(b64blob(m.th,'image/jpeg'))}catch(e){return ''}return thc[k]}
function drawChat(){if(!CH)return;drawHead();var c=CH,L=$('list'),h=[],last='',prevF=null;
 if(c.order.length>=c.limit)h.push('<div class="more"><span>▲ Eski mesajlar için yukarı</span></div>');
 if(!c.order.length&&!c.pend.length)h.push('<div class="day"><span>Mesajlar yalnızca ikinizin erişebildiği alanda saklanır.</span></div>');
 for(var i=0;i<c.order.length;i++){var m=c.msgs[c.order[i]],dk=dkey(m.t);
  if(dk!=last){h.push('<div class="day"><span>'+dlabel(m.t)+'</span></div>');last=dk;prevF=null}
  if(c.unreadFrom==m.id)h.push('<div class="unr">OKUNMAMIŞ MESAJLAR</div>');
  h.push(bubble(m,i==c.sel,prevF==m.f));prevF=m.f}
 for(i=0;i<c.pend.length;i++)h.push(bubble(c.pend[i],false,prevF==S.uid));
 L.innerHTML=h.join('');scrollTo(L,L.querySelector('.sel'));
 $('bar').className=rec?'recording':'';$('recui').className=rec?'':'hide';$('inp').className=rec?'hide':'';
 var t=$('txt').value;$('fab').innerHTML=ic(rec||t?P.send:P.mic,18);
 if(!ovl&&!rec)$('txt').focus();
 chatSK()}
function chatSK(){var c=CH,m=c&&c.msgs[c.order[c.sel]],t='KAYDET';
 if(rec)return sk('','GÖNDER','İptal');
 if($('txt').value)t='GÖNDER';else if(m)t=m.k=='a'?(playing&&playing.id==m.id&&!playing.paused?'DURDUR':'OYNAT'):m.k=='i'?'AÇ':'';
 sk('Seçenekler',t,'Geri')}
function chatKey(k,e){var c=CH;
 if(rec){if(k=='LSK')stopRec(false);else if(k=='Enter')stopRec(true);e.preventDefault();return}
 if(k=='ArrowUp'||k=='ArrowDown'){e.preventDefault();
  if(c.sel<0){if(k=='ArrowUp'&&c.order.length)c.sel=c.order.length-1}
  else if(k=='ArrowUp'&&c.sel==0&&c.order.length>=c.limit){loadMore();return}
  else{c.sel+=k=='ArrowUp'?-1:1;if(c.sel<0)c.sel=0;if(c.sel>=c.order.length)c.sel=-1}
  return drawChat()}
 if(k=='Enter'){e.preventDefault();var t=$('txt').value.trim();
  if(t){if(t.length>2000)t=t.slice(0,2000);post('x',t);$('txt').value=''}
  else if(c.sel>=0)openMsg(c.order[c.sel]);else startRec();return}
 if(k=='LSK')chatMenu()}
function loadMore(){var c=CH;c.limit+=30;c.ms.close();c.first=false;c.ms=msgStream();toast('Eski mesajlar yükleniyor…');c.sel=0}
function chatMenu(){var c=CH,m=c.msgs[c.order[c.sel]],it=[{t:'Fotoğraf gönder',f:pickPhoto}];
 if(m&&m.f==S.uid)it.push({t:'Mesajı herkesten sil',red:true,f:function(){confirmBox('Mesaj silinsin mi?','Sil',function(){delMsg(m.id)})}});
 it.push({t:'Kişi bilgisi',f:function(){page(c.n,'<div class="ab">'+avatar(c.n,c.o).replace('class="av"','class="av" style="width:56px;height:56px;line-height:56px;font-size:26px;margin:0 auto;background:'+AVC[hash(c.o)%AVC.length]+'"')+'<h2>'+esc(c.n)+'</h2><small>'+esc(c.peer.p||'')+'</small></div><p>'+esc(peerStatus())+'</p>')}});
 it.push(c.blocked?{t:'Engeli kaldır',f:function(){block(false)}}:{t:'Engelle',red:true,f:function(){confirmBox(c.n+' engellensin mi? Sana mesaj gönderemez.','Engelle',function(){block(true)})}});
 it.push({t:'Şikayet et',red:true,f:function(){confirmBox(c.n+' uygunsuz içerik için şikayet edilsin mi?','Şikayet et',report)}});
 menu('Seçenekler',it)}
function block(on){var c=CH;db(on?'PUT':'DELETE','blocks/'+S.uid+'/'+c.o,on?true:null,function(e){if(e)return toast('Hata ('+e+')');c.blocked=on;toast(on?'Engellendi':'Engel kaldırıldı')})}
function report(){var c=CH;db('POST','reports',{by:S.uid,who:c.o,cid:c.cid,t:SV,last:c.order.slice(-5)},function(e){toast(e?'Gönderilemedi':'Şikayetin alındı, teşekkürler')})}
function delMsg(id){var c=CH,o={};o['chats/'+c.cid+'/msgs/'+id]=null;if(c.msgs[id]&&c.msgs[id].m)o['chats/'+c.cid+'/media/'+id]=null;
 db('PATCH','',o,function(e){if(e)toast('Silinemedi ('+e+')')})}

/* ---- Gönderme ---- */
function post(k,x,extra,b64,blob){var c=CH;if(!c)return;var m={f:S.uid,t:Date.now(),k:k,x:x},i;
 for(i in extra||{})m[i]=extra[i];
 var p={};for(i in m)p[i]=m[i];p.id='~'+m.t;p.pending=true;c.pend.push(p);c.sel=-1;c.unreadFrom=null;drawChat();
 function done(e){c.pend=c.pend.filter(function(q){return q!==p});if(e)toast(e==401||e==403?'Gönderilemedi (engellenmiş olabilirsin)':'Gönderilemedi, bağlantını kontrol et',3000);if(CH===c)drawChat()}
 function after(id){var u={},pre=k=='x'?x.slice(0,60):(x||'');
  u['uchats/'+S.uid+'/'+c.cid]={o:c.o,n:c.n,l:pre,k:k,d:k=='a'?x:0,t:SV,f:S.uid,i:id,c:0};
  var b='uchats/'+c.o+'/'+c.cid+'/';u[b+'o']=S.uid;u[b+'n']=S.name;u[b+'l']=pre;u[b+'k']=k;u[b+'d']=k=='a'?x:0;u[b+'t']=SV;u[b+'f']=S.uid;u[b+'i']=id;u[b+'c']={'.sv':{increment:1}};
  db('PATCH','',u,function(e){if(e){u[b+'c']=1;db('PATCH','',u)}})}
 if(!b64)return db('POST','chats/'+c.cid+'/msgs',m,function(e,d){done(e);if(!e&&d)after(d.name)});
 db('POST','chats/'+c.cid+'/media',b64,function(e,d){if(e||!d)return done(e||-1);
  if(blob)cache[d.name]=URL.createObjectURL(blob);
  db('PUT','chats/'+c.cid+'/msgs/'+d.name,m,function(e2){done(e2);if(!e2)after(d.name)})})}

/* ---- Sesli mesaj (dalga formu ile) ---- */
function startRec(){var md=navigator.mediaDevices;if(!md||!window.MediaRecorder)return toast('Mikrofon desteklenmiyor');
 if(rec)return;stopPlay();
 md.getUserMedia({audio:true}).then(function(s){var ch=[],r=new MediaRecorder(s),o={r:r,s:s,t0:Date.now(),ok:false,lv:[]};rec=o;
  try{var AC=window.AudioContext||window.webkitAudioContext;o.ac=new AC();var an=o.ac.createAnalyser();an.fftSize=256;o.ac.createMediaStreamSource(s).connect(an);o.an=an;o.buf=new Uint8Array(an.fftSize)}catch(e){}
  r.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
  r.onstop=function(){s.getTracks().forEach(function(t){t.stop()});clearInterval(recT);if(o.ac&&o.ac.close)try{o.ac.close()}catch(e){}
   rec=null;if(scr=='chat')drawChat();
   if(o.ok&&o.dur>0&&ch.length){var b=new Blob(ch,{type:ch[0].type||r.mimeType||'audio/ogg'}),f=new FileReader();
    f.onload=function(){post('a',o.dur,{m:b.type,w:packWave(o.lv)},f.result.split(',')[1],b)};f.readAsDataURL(b)}};
  r.start();drawChat();recTick();recT=setInterval(recTick,150)
 },function(){toast('Mikrofon izni verilmedi')})}
function recTick(){var o=rec;if(!o)return;var s=(Date.now()-o.t0)/1000,lv=0.15;
 if(o.an){o.an.getByteTimeDomainData(o.buf);var mx=0;for(var i=0;i<o.buf.length;i++){var v=Math.abs(o.buf[i]-128);if(v>mx)mx=v}lv=Math.min(1,mx/70)}
 o.lv.push(lv);$('sec').textContent=mmss(s);
 var h='',a=o.lv.slice(-26);for(i=0;i<a.length;i++)h+='<b style="height:'+(3+a[i]*18)+'px"></b>';$('recwv').innerHTML=h;
 if(s>=(C.MAX_REC||60))stopRec(true)}
function packWave(lv){var n=24,out='',mx=0.05,v=[],i;if(!lv.length)return '';
 for(i=0;i<n;i++){var a=Math.floor(i*lv.length/n),b=Math.max(a+1,Math.floor((i+1)*lv.length/n)),s=0;for(var j=a;j<b&&j<lv.length;j++)s=Math.max(s,lv[j]);v.push(s);if(s>mx)mx=s}
 for(i=0;i<n;i++)out+=Math.min(9,Math.round(v[i]/mx*9));return out}
function stopRec(ok){var o=rec;if(!o||o.stopping)return;o.stopping=1;o.ok=ok;o.dur=Math.round((Date.now()-o.t0)/1000);if(o.dur<1&&ok){o.ok=false;toast('Çok kısa')}
 try{o.r.stop()}catch(e){rec=null}}

/* ---- Oynatma ---- */
function stopPlay(){if(playing){try{playing.a.pause()}catch(e){}playing=null}}
function updProg(){if(!playing||scr!='chat')return;var el=D.querySelector('.wv[data-id="'+playing.id+'"]');if(!el)return;
 var bs=el.getElementsByTagName('b');for(var i=0;i<bs.length;i++)bs[i].className=i/bs.length<playing.pr?'on':'';
 var d=el.parentNode.parentNode.querySelector('.dur');if(d)d.textContent=mmss(playing.cur)}
function openMsg(id){var m=CH.msgs[id];if(!m)return;
 if(m.k=='a'){if(playing&&playing.id==id){if(playing.paused){playing.a.play();playing.paused=false}else{playing.a.pause();playing.paused=true}return drawChat()}
  stopPlay();media(id,function(u){var a=new Audio(u),p={id:id,a:a,pr:0,cur:0,paused:false};playing=p;
   a.ontimeupdate=function(){if(playing!==p)return;p.cur=a.currentTime;p.pr=a.duration&&isFinite(a.duration)?a.currentTime/a.duration:a.currentTime/(m.x||1);updProg()};
   a.onended=function(){if(playing===p){playing=null;drawChat()}};a.play();drawChat()})}
 else if(m.k=='i')media(id,function(u){$('big').src=u;$('view').className='ov';ovl='view';blurAll();sk('','KAPAT','Geri')})}
function media(id,cb){if(cache[id])return cb(cache[id]);var c=CH,m=c.msgs[id];toast('İndiriliyor…',8000);
 db('GET','chats/'+c.cid+'/media/'+id,null,function(e,d){if(e||!d)return toast('Dosya alınamadı'+(e?' ('+e+')':''));
  $('toast').style.display='none';cache[id]=URL.createObjectURL(b64blob(d,m.m||'application/octet-stream'));cb(cache[id])})}
function closeView(){$('view').className='ov hide';ovl=null;drawChat()}
function viewKey(k){if(k=='Enter'||k=='LSK')closeView()}

/* ---- Fotoğraf ---- */
function pickPhoto(){var i=D.createElement('input');i.type='file';i.accept='image/*';i.style.display='none';D.body.appendChild(i);
 i.onchange=function(){var f=i.files&&i.files[0];if(i.parentNode)i.parentNode.removeChild(i);if(f)shrink(f)};i.click()}
function shrink(b){var i=new Image(),u=URL.createObjectURL(b);
 i.onload=function(){function cv(max,q){var s=Math.min(1,max/Math.max(i.width,i.height)),c=D.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q).split(',')[1]}
  var full=cv(C.PHOTO_PX||640,.65),th=cv(96,.5);URL.revokeObjectURL(u);
  var cap=$('txt').value.trim().slice(0,500);$('txt').value='';
  post('i',cap,{m:'image/jpeg',th:th},full,b64blob(full,'image/jpeg'))};
 i.onerror=function(){toast('Fotoğraf okunamadı')};i.src=u}

/* ================= Titreşim ================= */
function vib(c){if(navigator.vibrate)navigator.vibrate(c.k=='x'?200:[200,100,200])}

/* ================= Yeni ad sorma (prompt() yerine) ================= */
var ASK=null;
function ask(title,val,cb){ASK={cb:cb};blurAll();$('aqt').textContent=title;$('ain').value=val||'';$('ask').className='ov dim';ovl='ask';$('ain').focus();sk('','KAYDET','Vazgeç')}
function closeAsk(){$('ask').className='ov dim hide';ovl=null;ASK=null;refresh()}
function askKey(k,e){if(k=='Enter'){e.preventDefault();var cb=ASK&&ASK.cb,v=$('ain').value;closeAsk();if(cb)cb(v)}else if(k=='LSK'){e.preventDefault();closeAsk()}}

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
 if(ovl=='menu')return closeMenu();
 if(ovl=='page')return closePage();
 if(ovl=='view')return closeView();
 if(ovl=='ask')return closeAsk();
 if(scr=='chat'){if(rec)return stopRec(false);if(CH&&CH.sel>=0){CH.sel=-1;return drawChat()}return goHome()}
 if(scr=='find'){if(F.sel>=0){F.sel=-1;return drawFind()}return goHome()}}
addEventListener('popstate',function(){if(NAV.skip){NAV.skip--;return}NAV.armed=false;
 if($('busy').className.indexOf('hide')<0)return sync();goBack();sync()});

/* ================= Tuşlar ================= */
addEventListener('keydown',function(e){var k=e.key;
 if(k=='Escape'||k=='SoftLeft'||k=='F1')k='LSK';      // Cloud Phone sol tuş = Escape
 else if(k=='SoftRight'||k=='F2')k='RSK';             // KaiOS / masaüstü testi
 if(!scr){e.preventDefault();return}
 if($('busy').className.indexOf('hide')<0)return e.preventDefault();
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
$('txt').addEventListener('input',function(){if(CH){$('fab').innerHTML=ic($('txt').value?P.send:P.mic,18);chatSK()}});
$('q').addEventListener('input',function(){F.sel=-1;clearTimeout(F.tm);var v=$('q').value;F.tm=setTimeout(function(){search(v)},700)});
D.addEventListener('visibilitychange',function(){if(!S.uid||!scr)return;
 if(D.hidden){if(H.st){H.st.close();H.st=null}if(CH){CH.ms.close();CH.ss.close();CH.paused=true}clearInterval(hb);stopRec(false)}
 else{startHome();if(CH&&CH.paused){CH.paused=false;CH.ms=msgStream();CH.ss=stream('chats/'+CH.cid+'/s','',function(t){CH.s=t||{};if(scr=='chat')drawChat()})}refresh()}});

/* ================= Başlat ================= */
function boot(){
 if(!C.DB_URL||!C.API_KEY||/BURAYA/.test(C.API_KEY)){show('auth');$('splash').style.display='none';return page('Kurulum gerekli','<p>config.js içindeki DB_URL ve API_KEY alanlarını doldur.</p>')}
 if(S.uid&&S.rt)goHome(true);else goAuth()}
setTimeout(function(){$('splash').style.display='none';boot()},900);
})();
