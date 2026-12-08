/* TEST SÜRÜMÜ: sahte Firebase sunucusu + örnek veriler. Gerçek sürümde index.html'den çıkarılacak. */
(function(){
var DB={},ACC={},T0=Date.now();
function pushId(){var c='-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz',t=Date.now()+(pushId.n=(pushId.n||0)+1),s='';
 for(var i=0;i<8;i++){s=c.charAt(t%64)+s;t=Math.floor(t/64)}for(i=0;i<12;i++)s+=c.charAt(Math.floor(Math.random()*64));return s}
function parts(p){return p.split('/').filter(function(x){return x})}
function get(p){var o=DB,a=parts(p);for(var i=0;i<a.length;i++){if(o==null||typeof o!='object')return null;o=o[a[i]]}return o===undefined?null:o}
function sv(v,old){if(v&&typeof v=='object'){if(v['.sv']=='timestamp')return Date.now();if(v['.sv']&&v['.sv'].increment)return(+old||0)+v['.sv'].increment;
 var r={};for(var k in v)r[k]=sv(v[k],old&&old[k]);return r}return v}
function set(p,v){var a=parts(p);v=sv(v,get(p));if(!a.length){DB=v||{};return}var o=DB;
 for(var i=0;i<a.length-1;i++){if(!o[a[i]]||typeof o[a[i]]!='object')o[a[i]]={};o=o[a[i]]}
 if(v==null)delete o[a[a.length-1]];else o[a[a.length-1]]=JSON.parse(JSON.stringify(v));clean(DB)}
function clean(o){for(var k in o)if(o[k]&&typeof o[k]=='object'){clean(o[k]);if(!Object.keys(o[k]).length)delete o[k]}}
function patch(p,v){for(var k in v)set(p+'/'+k,v[k])}
function query(p,qs){var d=get(p);if(!qs.orderBy||!d||typeof d!='object')return d;
 var ob=JSON.parse(qs.orderBy),ks=Object.keys(d);
 var val=function(k){return ob=='$key'?k:(d[k]&&d[k][ob])};
 ks.sort(function(a,b){var x=val(a),y=val(b);return x<y?-1:x>y?1:0});
 if(qs.startAt)ks=ks.filter(function(k){return val(k)>=JSON.parse(qs.startAt)});
 if(qs.endAt)ks=ks.filter(function(k){return val(k)<=JSON.parse(qs.endAt)});
 if(qs.limitToFirst)ks=ks.slice(0,+qs.limitToFirst);
 if(qs.limitToLast)ks=ks.slice(-qs.limitToLast);
 var r={};ks.forEach(function(k){r[k]=d[k]});return r}
function parse(u){var m=u.match(/^https?:\/\/[^\/]+\/(.*?)\.json(\?(.*))?$/),qs={};
 if(!m)return null;(m[3]||'').split('&').forEach(function(x){var i=x.indexOf('=');if(i>0)qs[x.slice(0,i)]=decodeURIComponent(x.slice(i+1))});
 return{path:m[1],qs:qs,uid:(qs.auth||'').replace('tok_','')}}

/* ---- Akışlar ---- */
var ES=[];
function FakeES(u){var s=this;s.u=parse(u);s.readyState=0;s.L={};ES.push(s);
 setTimeout(function(){s.readyState=1;if(s.onopen)s.onopen();s.emit()},120)}
FakeES.prototype.addEventListener=function(t,f){(this.L[t]=this.L[t]||[]).push(f)};
FakeES.prototype.close=function(){this.readyState=2;ES.splice(ES.indexOf(this),1)};
FakeES.prototype.emit=function(){if(this.readyState!=1)return;var d=JSON.stringify({path:'/',data:query(this.u.path,this.u.qs)});
 if(d==this.last)return;this.last=d;(this.L.put||[]).forEach(function(f){f({data:d})})};
function fire(){setTimeout(function(){ES.slice().forEach(function(s){s.emit()})},60)}
window.EventSource=FakeES;

/* ---- HTTP ---- */
function FakeXHR(){this.status=0;this.responseText=''}
FakeXHR.prototype.open=function(m,u){this.m=m;this.u=u};
FakeXHR.prototype.setRequestHeader=function(){};
FakeXHR.prototype.send=function(b){var x=this;setTimeout(function(){var r=handle(x.m,x.u,b);x.status=r[0];x.response=r[1];x.responseText=JSON.stringify(r[1]);if(x.onload)x.onload()},150+Math.random()*150)};
var RealXHR=window.XMLHttpRequest;
window.XMLHttpRequest=function(){return new FakeXHR()};
function auth(d){return{idToken:'tok_'+d.uid,refreshToken:'ref_'+d.uid,expiresIn:'3600',localId:d.uid}}
function handle(m,u,b){var body=null;try{body=b?JSON.parse(b):null}catch(e){body=b}
 if(u.indexOf('accounts:signUp')>0){if(ACC[body.email])return[400,{error:{message:'EMAIL_EXISTS'}}];var uid='U'+pushId().replace(/[^A-Za-z0-9]/g,'x').slice(0,27);ACC[body.email]={pw:body.password,uid:uid};return[200,auth(ACC[body.email])]}
 if(u.indexOf('accounts:signInWithPassword')>0){var a=ACC[body.email];if(!a||a.pw!=body.password)return[400,{error:{message:'INVALID_LOGIN_CREDENTIALS'}}];return[200,auth(a)]}
 if(u.indexOf('accounts:delete')>0)return[200,{}];
 if(u.indexOf('securetoken')>0){var uid=decodeURIComponent(b.split('refresh_token=')[1]).replace('ref_','');return[200,{id_token:'tok_'+uid,refresh_token:'ref_'+uid,expires_in:'3600',user_id:uid}]}
 var q=parse(u);if(!q)return[404,null];
 if(m=='GET')return[200,query(q.path,q.qs)];
 if(m=='PUT'){set(q.path,body);fire();onWrite(q.path,body,q.uid);return[200,body]}
 if(m=='PATCH'){patch(q.path,body);fire();onWrite(q.path,body,q.uid);return[200,body]}
 if(m=='POST'){var id=pushId();set(q.path+'/'+id,body);fire();onWrite(q.path+'/'+id,body,q.uid);return[200,{name:id}]}
 if(m=='DELETE'){set(q.path,null);fire();return[200,null]}
 return[400,null]}

/* ---- Örnek veriler ve otomatik cevap veren arkadaş ---- */
var A='Uaysexxxxxxxxxxxxxxxxxxxxxxx',M='Umehmetxxxxxxxxxxxxxxxxxxxxx',Z='Uzeynepxxxxxxxxxxxxxxxxxxxxx';
function cid(a,b){return a<b?a+'_'+b:b+'_'+a}
function wav(sec,f0){var sr=8000,n=sr*sec,b=new Uint8Array(44+n),v=new DataView(b.buffer),i;
 function str(o,t){for(var j=0;j<t.length;j++)b[o+j]=t.charCodeAt(j)}
 str(0,'RIFF');v.setUint32(4,36+n,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr,true);v.setUint16(32,1,true);v.setUint16(34,8,true);str(36,'data');v.setUint32(40,n,true);
 for(i=0;i<n;i++){var t=i/sr,env=Math.abs(Math.sin(t*Math.PI*1.3))*0.5,f=f0*(1+0.25*Math.sin(t*3));b[44+i]=128+Math.round(90*env*Math.sin(2*Math.PI*f*t))}
 var s='';for(i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)}
function img(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c.toDataURL('image/jpeg',.6).split(',')[1]}
function scene(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#64B5F6');gr.addColorStop(1,'#FFE0B2');g.fillStyle=gr;g.fillRect(0,0,w,h);
 g.fillStyle='#FFB300';g.beginPath();g.arc(w*.75,h*.3,h*.13,0,7);g.fill();g.fillStyle='#2E7D32';g.beginPath();g.moveTo(0,h);g.lineTo(w*.3,h*.55);g.lineTo(w*.55,h*.8);g.lineTo(w*.8,h*.5);g.lineTo(w,h*.75);g.lineTo(w,h);g.fill();
 g.fillStyle='#1565C0';g.fillRect(0,h*.88,w,h*.12)}
window.MOCK={
 seed:function(me){var now=Date.now(),mn=60000;
  ACC['p905321234567@elci.app']={pw:'123456',uid:A};
  set('users/'+A,{n:'Ayşe Yılmaz',k:'ayse yilmaz',p:'+9053•••••••67',t:now-30000});
  set('users/'+M,{n:'Mehmet Demir',k:'mehmet demir',p:'+9054•••••••11',t:now-3*3600000});
  set('users/'+Z,{n:'Zeynep Kaya',k:'zeynep kaya',p:'+9050•••••••90',t:now-86400000});
  set('phones/905321234567',A);
  if(!me)return;
  var c=cid(me,A),c2=cid(me,M),c3=cid(me,Z),th=img(96,72,scene),full=img(480,360,scene);
  var ms=[[A,'x','Günaydın! Pazar günü köye gidiyor muyuz?',-95],[me,'x','Günaydın, evet inşallah. Annem de gelecek.',-92],
   [A,'a',9,-60,{w:'246897531357986421357642',m:'audio/wav'}],[me,'i','Bahçeden bugün',-40,{th:th,m:'image/jpeg'}],
   [me,'x','Çok güzel olmuş değil mi?',-39],[A,'x','Maşallah çok güzel! Domatesler de olmuş mu?',-8],[A,'a',14,-7,{w:'135797531246897642135798',m:'audio/wav'}]];
  var last;ms.forEach(function(r,i){var id=pushId(),m={f:r[0],k:r[1],x:r[2],t:now+r[3]*mn};for(var k in r[4]||{})m[k]=r[4][k];set('chats/'+c+'/msgs/'+id,m);last=id;if(r[1]=='i')set('chats/'+c+'/media/'+id,full);if(r[1]=='a')set('chats/'+c+'/media/'+id,wav(r[2],r[2]==9?220:180));if(i==4)set('chats/'+c+'/s/'+A,{r:id,d:id})});
  set('uchats/'+me+'/'+c,{o:A,n:'Ayşe Yılmaz',l:'',k:'a',d:14,t:now-7*mn,f:A,i:last,c:2});
  var id2=pushId();set('chats/'+c2+'/msgs/'+id2,{f:me,k:'x',x:'Tamam abi akşam ararım',t:now-26*3600000});set('chats/'+c2+'/s/'+M,{r:id2,d:id2});
  set('uchats/'+me+'/'+c2,{o:M,n:'Mehmet Demir',l:'Tamam abi akşam ararım',k:'x',t:now-26*3600000,f:me,i:id2,c:0});
  var id3=pushId();set('chats/'+c3+'/msgs/'+id3,{f:Z,k:'i',x:'Bayram fotoğrafı',t:now-4*86400000,th:th,m:'image/jpeg'});
  set('uchats/'+me+'/'+c3,{o:Z,n:'Zeynep Kaya',l:'Bayram fotoğrafı',k:'i',t:now-4*86400000,f:Z,i:id3,c:0});
 },
 login:function(name,phone){var uid='Umexxxxxxxxxxxxxxxxxxxxxxxxx';ACC['p'+phone+'@elci.app']={pw:'123456',uid:uid};
  set('users/'+uid,{n:name,k:name.toLowerCase(),p:'+9055•••••••00',t:Date.now()});set('phones/'+phone,uid);
  localStorage.setItem('uid',uid);localStorage.setItem('rt','ref_'+uid);localStorage.setItem('nm',name);localStorage.setItem('ph',phone);localStorage.setItem('wasUser','1');return uid},
 db:function(){return DB}
};
var replies=['Tamamdır','Sesini duymak ne güzel!','Akşam konuşuruz inşallah','Fotoğraf çok güzel çıkmış','Annene selam söyle'];
function onWrite(path,body,uid){var m=path.match(/^chats\/([^\/]+)\/msgs\/([^\/]+)$/);if(!m||!body||body.f==A||m[1].indexOf(A)<0)return;
 var c=m[1],id=m[2];
 setTimeout(function(){set('chats/'+c+'/s/'+A,{r:id,d:id});set('users/'+A+'/t',Date.now());fire()},900);
 setTimeout(function(){var rid=pushId(),t=Date.now(),x=replies[Math.floor(Math.random()*replies.length)];set('chats/'+c+'/msgs/'+rid,{f:A,k:'x',x:x,t:t});
  patch('uchats/'+body.f+'/'+c,{o:A,n:'Ayşe Yılmaz',l:x,k:'x',t:t,f:A,i:rid,c:{'.sv':{increment:1}}});fire()},2600)}

/* ---- Fotoğraf seçme (yalnızca masaüstü önizlemesinde: dosya penceresi açılamıyorsa örnek resim) ---- */
if(window.parent!==window){var oc=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){var inp=this;if(inp.type!='file')return oc.call(inp);
 var c=document.createElement('canvas');c.width=640;c.height=480;scene(c.getContext('2d'),640,480);
 c.toBlob(function(b){try{var dt=new DataTransfer();dt.items.add(new File([b],'foto.jpg',{type:'image/jpeg'}));inp.files=dt.files;inp.dispatchEvent(new Event('change'))}catch(e){}},'image/jpeg',.8)}}

/* ---- Önizleme çerçevesinden gelen tuşlar ---- */
addEventListener('message',function(ev){var d=ev.data||{};
 if(d.elciReset){localStorage.clear();location.href=location.pathname;return}
 var k=d.elciKey;if(!k)return;
 if(k=='RSK'){if(window.ELCI_NAV&&ELCI_NAV.armed)history.back();else parent.postMessage({elciClosed:1},'*');return}
 var map={LSK:'Escape'},a=document.activeElement;
 var e=new KeyboardEvent('keydown',{key:map[k]||k,bubbles:true,cancelable:true});(a||document.body).dispatchEvent(e);
 if(e.defaultPrevented||!a||a.tagName!='INPUT')return;
 if(/^[0-9*#]$/.test(k))a.value+=k;else if(k=='Backspace'&&a.value)a.value=a.value.slice(0,-1);else return;
 a.dispatchEvent(new Event('input',{bubbles:true}))});

})();
