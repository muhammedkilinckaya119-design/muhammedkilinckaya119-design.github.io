/* Ezan Vakti Türkiye – namaz vakitleri (KaiOS 2.5 + Cloud Phone). ES5.
   Veri: Diyanet İşleri Başkanlığı yıllık namaz vakti tabloları; sunucudaki ilçe dosyası
   yılda bir kez indirilir (bkz. needFetch). Bütün saatler Türkiye saatiyle (UTC+3) hesaplanır,
   telefonun saat dilimi ne olursa olsun.
   Tuşlar: Sol tuş (KaiOS SoftLeft / Cloud Phone Escape) = Menü, Orta = seç,
   Sağ tuş = geri (KaiOS SoftRight / Cloud Phone tarayıcı geri), Yukarı/Aşağı = kaydır. */
(function(){
'use strict';
var D=document,LS=window.localStorage;
function $(i){return D.getElementById(i)}
var KAI=/KAIOS/i.test(navigator.userAgent)||!!navigator.mozApps&&!!navigator.mozSetMessageHandler;
var ORIGIN='https://muhammedkilinckaya119-design.github.io/ezan/';
var BASE=(window.EZAN_BASE||LS.getItem('ezan.base')||(location.protocol.indexOf('http')===0&&/github\.io$/.test(location.hostname)?'':ORIGIN))+'veri/';
var VN=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'];
var VNE=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'];
var VND=['İmsak vaktine','Güneş doğuşuna','Öğle vaktine','İkindi vaktine','Akşam vaktine','Yatsı vaktine'];
var AYLAR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var AYK=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
var GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
var HAY=['Muharrem','Safer','Rebîülevvel','Rebîülâhir','Cemâziyelevvel','Cemâziyelâhir','Recep','Şaban','Ramazan','Şevval','Zilkade','Zilhicce'];
var TZ=3*36e5;

/* ---------- ayarlar ---------- */
var SET={ogle:45,ikindi:45,gunes:30,bildir:1,uyari:0};
try{var s0=JSON.parse(LS.getItem('ezan.set')||'{}');for(var k0 in s0)SET[k0]=s0[k0]}catch(e){}
function saveSet(){LS.setItem('ezan.set',JSON.stringify(SET))}

/* ---------- zaman ---------- */
function nowMs(){return Date.now()+(window.EZAN_SHIFT||0)}
function trd(ms){return new Date((ms===undefined?nowMs():ms)+TZ)}           // UTC getter'ları = TR saati
function dayNo(ms){return Math.floor(((ms===undefined?nowMs():ms)+TZ)/864e5)} // TR gün numarası
function isoDn(s){var p=s.split('-');return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
function dnDate(dn){return new Date(dn*864e5)}
function p2(n){return(n<10?'0':'')+n}
function hm(min){min=Math.round(min);var h=Math.floor(min/60)%24;return p2(h)+':'+p2(min%60)}
function dur(sec,short){sec=Math.max(0,Math.ceil(sec));var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
 if(short){if(h)return h+' sa '+m+' dk';if(m)return m+' dk '+(m<10?s+' sn':'');return s+' sn'}
 return p2(h)+':'+p2(m)+':'+p2(s)}
function dur2(sec){var t=dur(sec,1);return t.replace(/\s+$/,'')}

/* ---------- veri ---------- */
var LOC=null,DATA=null;
try{LOC=JSON.parse(LS.getItem('ezan.loc')||'null')}catch(e){}
try{DATA=JSON.parse(LS.getItem('ezan.data')||'null')}catch(e){}
if(DATA&&(!LOC||DATA.id!==LOC.id))DATA=null;
function dataRange(){if(!DATA)return null;var a=isoDn(DATA.a);return[a,a+DATA.d.length/24-1]}
function dayTimes(dn){var r=dataRange();if(!r)return null;
 if(dn<r[0]||dn>r[1]){if(DATA.p&&dn>r[1]&&dn<r[1]+3700)return calcDay(dn,DATA.p);return null}
 var s=DATA.d.substr((dn-r[0])*24,24),t=[];
 for(var i=0;i<6;i++)t.push(+s.substr(i*4,2)*60+ +s.substr(i*4+2,2));return t}
function isCalc(dn){var r=dataRange();return!!r&&(dn>r[1]||!!DATA.c&&dn>=isoDn(DATA.c))}
/* --- Yedek hesap: veri dosyası biterse (internet yoksa) vakitler telefonda hesaplanır.
   Her ilçe dosyasındaki katsayılar (p) Diyanet'in tablosuna uydurulmuştur; sonuç Diyanet ile
   çoğunlukla aynı, en fazla 1 dk farklıdır. Güneş konumu: NOAA/Meeus. */
var RD=Math.PI/180;
function sunp(j){var T=(j-2451545)/36525,L0=(280.46646+T*(36000.76983+0.0003032*T))%360,M=357.52911+T*(35999.05029-0.0001537*T),
 e=0.016708634-T*(0.000042037+0.0000001267*T),
 C=(1.914602-T*(0.004817+0.000014*T))*Math.sin(M*RD)+(0.019993-0.000101*T)*Math.sin(2*M*RD)+0.000289*Math.sin(3*M*RD),
 om=125.04-1934.136*T,lam=L0+C-0.00569-0.00478*Math.sin(om*RD),
 eps=23+(26+(21.448-T*(46.815+T*(0.00059-T*0.001813)))/60)/60+0.00256*Math.cos(om*RD),
 dec=Math.asin(Math.sin(eps*RD)*Math.sin(lam*RD))/RD,y=Math.pow(Math.tan(eps*RD/2),2),
 eq=4*(y*Math.sin(2*L0*RD)-2*e*Math.sin(M*RD)+4*e*y*Math.sin(M*RD)*Math.cos(2*L0*RD)-0.5*y*y*Math.sin(4*L0*RD)-1.25*e*e*Math.sin(2*M*RD))/RD;
 return[dec,eq]}
function calcDay(dn,P){var s=sunp(dn+2440587.5),d=s[0]*RD,nn=12-33/15-s[1]/60,out=[];
 for(var k=0;k<6;k++){var p=P[k],la=p[0]*RD,a=p[2]||0,t,h;
  if(k===2)t=nn;else{h=k===0?-(18+a):k===5?-(17+a):k===3?Math.atan(1/(1+Math.tan(Math.abs(la-d))))/RD:-(0.833+a);
   var c=(Math.sin(h*RD)-Math.sin(la)*Math.sin(d))/(Math.cos(la)*Math.cos(d)),H=Math.acos(Math.max(-1,Math.min(1,c)))/RD/15;
   t=k<2?nn-H:nn+H}
  out.push(Math.floor((t+3)*60+p[1]+0.5))}
 return out}
/* Yeni ay (Meeus, böl. 49), UT. Diyanet kuralı: kavuşum 12:00 UT'den önceyse ertesi gün,
   sonra ise iki gün sonra yeni hicrî ay başlar (2026-2027 Diyanet takvimiyle doğrulandı). */
function newMoon(k){var T=k/1236.85,T2=T*T,T3=T2*T,E=1-0.002516*T-0.0000074*T2,S=Math.sin,
 M=(2.5534+29.1053567*k-0.0000014*T2-0.00000011*T3)*RD,
 Mp=(201.5643+385.81693528*k+0.0107582*T2+0.00001238*T3-0.000000058*T3*T)*RD,
 F=(160.7108+390.67050284*k-0.0016118*T2-0.00000227*T3+0.000000011*T3*T)*RD,
 Om=(124.7746-1.56375588*k+0.0020672*T2+0.00000215*T3)*RD;
 return 2451550.09766+29.530588861*k+0.00015437*T2-0.00000015*T3+0.00000000073*T3*T
 -0.40720*S(Mp)+0.17241*E*S(M)+0.01608*S(2*Mp)+0.01039*S(2*F)+0.00739*E*S(Mp-M)-0.00514*E*S(Mp+M)+0.00208*E*E*S(2*M)
 -0.00111*S(Mp-2*F)-0.00057*S(Mp+2*F)+0.00056*E*S(2*Mp+M)-0.00042*S(3*Mp)+0.00042*E*S(M+2*F)+0.00038*E*S(M-2*F)
 -0.00024*E*S(2*Mp-M)-0.00017*S(Om)-0.00007*S(Mp+2*M)+0.00004*S(2*Mp-2*F)+0.00004*S(3*M)+0.00003*S(Mp+M-2*F)
 +0.00003*S(2*Mp+2*F)-0.00003*S(Mp+M+2*F)+0.00003*S(Mp-M+2*F)-0.00002*S(Mp-M-2*F)-0.00002*S(3*Mp+M)+0.00002*S(4*Mp)-70/86400}
var HS=null,HSD=null;
function hStarts(){if(HSD===DATA&&HS)return HS;HSD=DATA;HS=[];if(!DATA||!DATA.h||!DATA.h.length)return HS;
 for(var i=0;i<DATA.h.length;i++)HS.push([isoDn(DATA.h[i][0]),DATA.h[i][1],DATA.h[i][2]]);
 var l=HS[HS.length-1],k=Math.round((l[0]+2440587.5-2451550.09766)/29.530588861)+1,m=l[1],y=l[2];
 for(var n=0;n<130;n++,k++){var j=newMoon(k)-2440587.5,dd=Math.floor(j),hr=(j-dd)*24,st=dd+(hr<12?1:2);
  if(st<=HS[HS.length-1][0]+25)continue;m++;if(m===12){m=0;y++}HS.push([st,m,y])}
 return HS}
function hijri(dn){var h=hStarts(),b=null;
 for(var i=0;i<h.length;i++){if(h[i][0]<=dn)b=h[i];else break}
 if(!b||dn-b[0]>29)return null;return{d:dn-b[0]+1,m:b[1],y:b[2]}}
function xget(url,cb){var x;try{x=new XMLHttpRequest({mozSystem:true})}catch(e){x=new XMLHttpRequest()}
 var done=false;function fin(e,v){if(done)return;done=true;cb(e,v)}
 x.open('GET',url,true);x.timeout=30000;
 x.onload=function(){if(x.status===200){var v;try{v=JSON.parse(x.responseText)}catch(e){return fin('bozuk veri')}fin(null,v)}else fin('sunucu '+x.status)};
 x.onerror=function(){fin('bağlantı yok')};x.ontimeout=function(){fin('zaman aşımı')};
 try{x.send()}catch(e){fin('bağlantı yok')}}
/* Yılda bir indirme: veri bitmesine 25 gün kala ya da hesaplanmış günlerin resmî hali
   yayımlandıktan sonra (hesap başlangıcından 14 gün sonra) bir kez. Günde en fazla bir deneme. */
function needFetch(){if(!LOC)return false;if(!DATA)return true;var t=dayNo(),r=dataRange();
 if(t<+(LS.getItem('ezan.next')||0))return false;
 if(r[1]-t<25)return true;
 if(DATA.c&&t>=isoDn(DATA.c)+14&&LS.getItem('ezan.cfix')!==DATA.c)return true;return false}
function fetchData(manual,cb){if(!LOC)return;var t=dayNo();
 if(!manual&&DATA&&LS.getItem('ezan.try')===String(t))return cb&&cb('bugün denendi');
 LS.setItem('ezan.try',String(t));
 if(manual||!DATA)busy('Vakitler indiriliyor…\n'+LOC.n);
 var oldc=DATA&&DATA.c;
 xget(BASE+'v/'+LOC.id+'.json?y='+t,function(e,v){busy(false);
  if(e||!v||!v.d){if(manual||!DATA)toast('İndirilemedi ('+(e||'veri')+'). İnternet bağlantısını kontrol edin.',4000);return cb&&cb(e||'veri')}
  if(oldc)LS.setItem('ezan.cfix',oldc);
  var oe=DATA&&DATA.id===(v.id||LOC.id)?dataRange()[1]:-1,na=isoDn(v.a)+v.d.length/24-1;
  if(oe>=0&&na<=oe)LS.setItem('ezan.next',String(t+30));else LS.removeItem('ezan.next'); // sunucuda yeni yıl yoksa 30 gün bekle
  v.id=v.id||LOC.id;DATA=v;LS.setItem('ezan.data',JSON.stringify(v));LS.setItem('ezan.got',String(t));
  if(manual)toast('Vakitler güncellendi.',2500);
  render(true);schedule();cb&&cb(null)})}

/* ---------- günlük içerik ---------- */
function daily(dn){var S=window.SOZ||[],A=window.AYET||[],H=window.HADIS||[];
 return{s:S.length?S[dn%S.length]:'',a:A.length?A[(dn*7+3)%A.length]:null,h:H.length?H[(dn*11+5)%H.length]:null}}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

/* ---------- ana ekran ---------- */
var lastDn=-1,cardsDn=-1;
function state(){var ms=nowMs(),dn=dayNo(ms),T=dayTimes(dn);if(!T)return null;
 var d=trd(ms),cur=d.getUTCHours()*3600+d.getUTCMinutes()*60+d.getUTCSeconds();
 var nx=-1;for(var i=0;i<6;i++)if(T[i]*60>cur){nx=i;break}
 var nsec,nlab,nidx;
 if(nx<0){var T2=dayTimes(dn+1);nidx=0;nsec=T2?(T2[0]*60+86400-cur):null;nlab=VND[0]}else{nidx=nx;nsec=T[nx]*60-cur;nlab=VND[nx]}
 var now=nx<0?5:nx-1; // içinde bulunulan vakit (-1: imsaktan önce = yatsı)
 return{dn:dn,T:T,cur:cur,nidx:nidx,nsec:nsec,nlab:nlab,now:now}}
function kerahat(S){var T=S.T,c=S.cur/60,g=T[1],o=T[2],a=T[4];
 var ge=g+SET.gunes,os=o-SET.ogle,as=a-SET.ikindi;
 if(c>=g&&c<ge)return{on:1,t:'Kerahat vakti · bitişine '+dur2((ge-c)*60)+' ('+hm(ge)+')'};
 if(c>=ge&&c<os)return{on:0,t:'Öğle kerahatine '+dur2((os-c)*60)+' ('+hm(os)+')'};
 if(c>=os&&c<o)return{on:1,t:'Kerahat vakti · Öğle\'ye '+dur2((o-c)*60)};
 if(c>=o&&c<as)return{on:0,t:'İkindi kerahatine '+dur2((as-c)*60)+' ('+hm(as)+')'};
 if(c>=as&&c<a)return{on:1,t:'Kerahat vakti · Akşam\'a '+dur2((a-c)*60)};
 if(c>=T[0]&&c<g)return{on:0,t:'Güneş doğunca '+SET.gunes+' dk kerahat ('+hm(g)+'–'+hm(ge)+')'};
 return null}
function render(full){if(scr!=='home')return;var S=state();
 if(!LOC){$('loc').textContent='Konum seçilmedi';$('nlab').textContent='Sol tuş > Konum';$('cd').textContent='--:--:--';$('ker').className='ker hide';$('vl').innerHTML='';drawCards(dayNo());return}
 $('loc').textContent=LOC.n===LOC.il?LOC.il:LOC.il+' · '+LOC.n;
 if(!S){$('nlab').textContent=DATA?'Bu tarih için veri yok':'Vakitler indirilmedi';$('cd').textContent='--:--:--';
  $('ker').className='ker';$('ker').textContent='Menü > Vakitleri yenile (internet gerekir)';$('vl').innerHTML='';drawCards(dayNo());return}
 $('nlab').textContent=S.nlab;$('cd').textContent=S.nsec===null?'--:--:--':dur(S.nsec);
 var k=kerahat(S);if(k){$('ker').className='ker'+(k.on?' on':'');$('ker').textContent=k.t}else $('ker').className='ker hide';
 if(full||S.dn!==lastDn||S.now!==lastNow){lastDn=S.dn;lastNow=S.now;drawList(S);drawCards(S.dn)}}
var lastNow=-9;
function drawList(S){var T=S.T,h='';
 for(var i=0;i<6;i++){var cls='vr'+(i===S.now?' now':'')+(i===S.nidx&&S.now!==5?' next':'');
  h+='<div class="'+cls+'"><span>'+VN[i]+'</span><b>'+hm(T[i])+'</b></div>';
  if(i===1)h+='<div class="vr sub"><span>Kerahat bitişi</span><span>'+hm(T[1]+SET.gunes)+'</span></div>'}
 $('vl').innerHTML=h;
 var d=dnDate(S.dn),hj=hijri(S.dn);
 $('mil').textContent=d.getUTCDate()+' '+AYLAR[d.getUTCMonth()]+' '+d.getUTCFullYear()+' '+GUN[d.getUTCDay()];
 $('hic').textContent=hj?hj.d+' '+HAY[hj.m]+' '+hj.y:'';
 var r=dataRange(),e=dnDate(r[1]);
 $('dst').textContent='Kaynak: Diyanet İşleri Başkanlığı · Veri sonu: '+e.getUTCDate()+' '+AYK[e.getUTCMonth()]+' '+e.getUTCFullYear()+(isCalc(S.dn)?' · bugünkü vakitler hesaplanmış':'')}
function drawCards(dn){if(cardsDn===dn)return;cardsDn=dn;var x=daily(dn),h='';
 if(x.s)h+='<div class="card"><h3>Mahmud Efendi Hazretleri</h3><p>'+esc(x.s)+'</p></div>';
 if(x.a)h+='<div class="card"><h3>Günün Âyeti</h3><p>'+esc(x.a[0])+'</p><div class="ref">'+esc(x.a[1])+'</div></div>';
 if(x.h)h+='<div class="card"><h3>Günün Hadisi</h3><p>'+esc(x.h[0])+'</p><div class="ref">'+esc(x.h[1])+'</div></div>';
 $('cards').innerHTML=h}

/* ---------- ekranlar ---------- */
var scr='home',ovl=null;
function show(id){var a=['home','pick','imsak','sets','about'];for(var i=0;i<a.length;i++)$(a[i]).className='scr'+(a[i]===id?'':' hide');scr=id;sk();
 if(id==='home'){cardsDn=-1;render(true)}}
function sk(){var l='Menü',c='',r=KAI?'':'Çıkış';
 if(ovl==='menu'){l='';c='SEÇ';r='Kapat'}
 else if(scr==='home'){c='İmsakiye';r=KAI?'':'Çıkış'}
 else if(scr==='pick'){l='';c='SEÇ';r=LOC||P.step===2?'Geri':''}
 else if(scr==='sets'){l='';c='DEĞİŞTİR';r='Geri'}
 else{l='';c='';r='Geri'}
 $('skl').textContent=l;$('skc').textContent=c;$('skr').textContent=r}
var tt=null;
function toast(t,ms){var e=$('toast');e.textContent=t;e.className='';clearTimeout(tt);tt=setTimeout(function(){e.className='hide'},ms||2500)}
function busy(t){if(t===false){$('busy').className='hide';return}$('btext').textContent=t;$('busy').className=''}

/* ---------- menü ---------- */
var M={items:[],sel:0};
function openMenu(){var it=[['loc','Konum değiştir'],['imsak','İmsakiye (30 gün)'],['sets','Ayarlar'],['yenile','Vakitleri yenile']];
 if(KAI&&window.MozActivity)it.push(['sms','Günün sözünü SMS ile gönder']);
 it.push(['about','Hakkında']);
 M.items=it;M.sel=0;ovl='menu';drawMenu();$('menu').className='';sk()}
function drawMenu(){var h='';for(var i=0;i<M.items.length;i++)h+='<div class="it'+(i===M.sel?' sel':'')+'">'+M.items[i][1]+'</div>';$('mlist').innerHTML=h;
 var s=$('mlist').children[M.sel];if(s&&s.scrollIntoView)s.scrollIntoView(false)}
function closeMenu(){ovl=null;$('menu').className='hide';sk()}
function menuKey(k){if(k==='ArrowDown'){M.sel=(M.sel+1)%M.items.length;drawMenu()}else if(k==='ArrowUp'){M.sel=(M.sel+M.items.length-1)%M.items.length;drawMenu()}
 else if(k==='Enter'){var a=M.items[M.sel][0];closeMenu();act(a)}
 else if(k==='LSK')closeMenu()}
function act(a){
 if(a==='loc')openPick();
 else if(a==='imsak')openImsak();
 else if(a==='sets')openSets();
 else if(a==='yenile'){if(!LOC)return openPick();fetchData(true)}
 else if(a==='sms'){var x=daily(dayNo());try{new window.MozActivity({name:'new',data:{type:'websms/sms',number:'',body:x.s+' (Mahmud Efendi Hz.)'}})}catch(e){toast('SMS açılamadı')}}
 else if(a==='about')openAbout()}

/* ---------- konum seçimi ---------- */
var P={step:1,all:[],list:[],sel:0,il:null};
function trl(s){return String(s).replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/ı/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u')}
function openPick(){P.step=1;$('ptitle').textContent='İl seçin';busy('İller yükleniyor…');
 xget(BASE+'iller.json',function(e,v){busy(false);if(e||!v||!v.iller){toast('İl listesi indirilemedi ('+(e||'veri')+')',4000);if(!LOC)show('home');return}
  P.all=v.iller.map(function(x){return{n:x[0],id:x[1],c:x[2]}});P.il=null;$('q').value='';filt();show('pick');focusQ()})}
function pickIl(il){busy(il.n+' ilçeleri…');xget(BASE+'il/'+il.id+'.json',function(e,v){busy(false);if(e||!v){toast('İlçe listesi indirilemedi ('+(e||'veri')+')',4000);return}
 P.step=2;P.il=il;P.all=v.map(function(x){return{n:x[0],id:x[1]}});$('ptitle').textContent=il.n+' · ilçe seçin';$('q').value='';filt();sk();focusQ()})}
function focusQ(){try{$('q').focus()}catch(e){}}
function filt(){var q=trl($('q').value.replace(/^\s+|\s+$/g,''));P.list=P.all.filter(function(x){return!q||trl(x.n).indexOf(q)===0||trl(x.n).indexOf(' '+q)>=0});
 if(q&&!P.list.length)P.list=P.all.filter(function(x){return trl(x.n).indexOf(q)>=0});P.sel=-1;drawPick()}
function drawPick(){var h='';for(var i=0;i<P.list.length;i++){var x=P.list[i];h+='<div class="it'+(i===P.sel?' sel':'')+'">'+esc(x.n)+(P.step===2&&P.il&&x.n===P.il.n?' <small>merkez</small>':'')+'</div>'}
 if(!P.list.length)h='<div class="it">Bulunamadı</div>';$('plist').innerHTML=h;var s=$('plist').children[P.sel];if(s&&s.scrollIntoView&&P.sel>0)s.scrollIntoView(false);if(P.sel<=0)$('pick').scrollTop=0}
function pickKey(k,e){if(k==='ArrowDown'){if(P.sel<P.list.length-1)P.sel++;if(P.sel===0)try{$('q').blur()}catch(er){}drawPick();e.preventDefault()}
 else if(k==='ArrowUp'){if(P.sel>-1)P.sel--;if(P.sel===-1)focusQ();drawPick();e.preventDefault()}
 else if(k==='Enter'){if(P.sel<0){if(P.list.length&&$('q').value){P.sel=0;try{$('q').blur()}catch(er){}drawPick();e.preventDefault()}return}
  e.preventDefault();var x=P.list[P.sel];if(!x)return;
  if(P.step===1)return pickIl(x);
  LOC={id:x.id,n:x.n,il:P.il.n};LS.setItem('ezan.loc',JSON.stringify(LOC));DATA=null;LS.removeItem('ezan.data');LS.removeItem('ezan.try');
  try{$('q').blur()}catch(er){}show('home');fetchData(true)}}

/* ---------- imsakiye ---------- */
var I={sel:0};
function openImsak(){if(!DATA)return toast('Önce vakitleri indirin');show('imsak');I.sel=0;drawImsak();$('imsak').scrollTop=0}
function drawImsak(){var t=dayNo(),h='<table><tr><th>Gün</th><th>İms</th><th>Gün.</th><th>Öğl</th><th>İkn</th><th>Akş</th><th>Yat</th></tr>',r=dataRange();
 $('ititle').textContent='İmsakiye · '+(LOC?LOC.n:'');
 for(var i=0;i<30;i++){var dn=t+i,T=dayTimes(dn);if(!T)break;var d=dnDate(dn),hj=hijri(dn);
  h+='<tr class="'+(i===0?'tod':'')+(hj&&hj.m===8?' rmz':'')+(i===I.sel?' sel':'')+'"><td>'+d.getUTCDate()+' '+AYK[d.getUTCMonth()]+'</td>';
  for(var j=0;j<6;j++)h+='<td>'+hm(T[j])+'</td>';h+='</tr>'}
 $('itab').innerHTML=h+'</table>'}
function scrollKey(id,k,e){var el=$(id);if(k==='ArrowDown'){el.scrollTop+=40;e.preventDefault()}else if(k==='ArrowUp'){el.scrollTop-=40;e.preventDefault()}}

/* ---------- ayarlar ---------- */
var ST={sel:0,rows:[]};
var OPT={ogle:[0,10,15,20,30,45,60],ikindi:[15,20,30,40,45,50,60],gunes:[15,20,30,40,45,50],bildir:[1,0],uyari:[0,5,10,15,30]};
function openSets(){show('sets');ST.sel=0;drawSets()}
function drawSets(){var r=[['gunes','Güneş kerahati süresi',SET.gunes+' dk'],['ogle','Öğle kerahati (öğleden önce)',SET.ogle+' dk'],['ikindi','İkindi kerahati (akşamdan önce)',SET.ikindi+' dk']];
 if(KAI){r.push(['bildir','Vakit girince bildir',SET.bildir?'Açık':'Kapalı']);r.push(['uyari','Vakitten önce uyar',SET.uyari?SET.uyari+' dk önce':'Kapalı'])}
 ST.rows=r;var h='';for(var i=0;i<r.length;i++)h+='<div class="it'+(i===ST.sel?' sel':'')+'">'+r[i][1]+' <small>'+r[i][2]+'</small></div>';$('slist').innerHTML=h}
function setsKey(k,e){var n=ST.rows.length;if(k==='ArrowDown'){ST.sel=(ST.sel+1)%n;drawSets();e.preventDefault()}else if(k==='ArrowUp'){ST.sel=(ST.sel+n-1)%n;drawSets();e.preventDefault()}
 else if(k==='Enter'||k==='ArrowRight'||k==='ArrowLeft'){var key=ST.rows[ST.sel][0],o=OPT[key],i=o.indexOf(SET[key]);i=(i+(k==='ArrowLeft'?o.length-1:1))%o.length;SET[key]=o[i];saveSet();drawSets();schedule();e.preventDefault()}}

/* ---------- hakkında ---------- */
function openAbout(){var r=dataRange();
 $('atext').innerHTML='<p><b>Ezan Vakti Türkiye</b> 1.0.1 – namaz vakitleri, imsakiye ve kerahat vakitleri.</p>'+
 '<p>Vakitler: Diyanet İşleri Başkanlığı\'nın ilçe ilçe yayımladığı yıllık namaz vakti tabloları. Telefona yılda bir kez indirilir; internet olmadan da çalışır.</p>'+
 '<p>Henüz yayımlanmamış yılın vakitleri Diyanet\'in tablosuna göre hesaplanır (en fazla 1 dk fark olabilir); resmî tablo yayımlanınca bir kez yenilenir.</p>'+
 '<p>Kerahat: güneş doğduktan sonra '+SET.gunes+' dk, öğleden önce '+SET.ogle+' dk, akşamdan önce '+SET.ikindi+' dk (Ayarlar\'dan değişir).</p>'+
 '<p>Sözler: Mahmud Ustaosmanoğlu Efendi Hazretleri (ismailaga.org.tr). Âyet mealleri: Diyanet İşleri Başkanlığı meali. Hadisler: HadeethEnc.com Hadis Ansiklopedisi.</p>'+
 (r?'<p>İndirilen veri: '+DATA.a+' – '+dnDate(r[1]).toISOString().substr(0,10)+'</p>':'')+
 '<p>muhammedkilinckaya119-design.github.io/ezan</p>';show('about');$('about').scrollTop=0}

/* ---------- KaiOS bildirimleri (mozAlarms) ---------- */
function nextEvents(){var out=[],t=dayNo(),now=nowMs();
 for(var d=0;d<3&&out.length<4;d++){var T=dayTimes(t+d);if(!T)break;
  for(var i=0;i<6;i++){var at=(t+d)*864e5+T[i]*6e4-TZ;
   if(SET.uyari){var w=at-SET.uyari*6e4;if(w>now+5e3)out.push({at:w,i:i,w:SET.uyari,loc:LOC&&LOC.id})}
   if(SET.bildir&&at>now+5e3)out.push({at:at,i:i,w:0,loc:LOC&&LOC.id})}}
 out.sort(function(a,b){return a.at-b.at});return out.slice(0,4)}
/* Alarmları sırayla kur: aynı anda iki schedule() çalışırsa (ayar art arda değişince, uygulama
   alarmla açılınca) biri ötekinin kurduğu alarmları göremeyip sahipsiz bırakıyordu; o alarmlar
   ayar kapalıyken de çalıyordu. Kurulan alarm numaraları ayrıca saklanır, getAll başarısız olsa
   da silinir. */
var SCH={run:false,again:false};
function schedule(){var A=navigator.mozAlarms;if(!A||!KAI)return;
 if(SCH.run){SCH.again=true;return}SCH.run=true;
 var over=false,guard=setTimeout(fin,15000);
 function fin(){if(over)return;over=true;clearTimeout(guard);SCH.run=false;if(SCH.again){SCH.again=false;schedule()}}
 function clear(l){var seen={},old=[];try{old=JSON.parse(LS.getItem('ezan.alarms')||'[]')}catch(e){}
  for(var i=0;i<l.length;i++)old.push(l[i].id);
  for(var j=0;j<old.length;j++){var id=old[j];if(id===undefined||id===null||seen[id])continue;seen[id]=1;try{A.remove(id)}catch(e){}}
  LS.setItem('ezan.alarms','[]')}
 function add(){var ev=nextEvents(),left=ev.length,ids=[];if(!left)return fin();
  function one(){if(--left>0)return;LS.setItem('ezan.alarms',JSON.stringify(ids));fin()}
  for(var j=0;j<ev.length;j++)(function(e){try{var r=A.add(new Date(e.at+(window.EZAN_SHIFT?-window.EZAN_SHIFT:0)),'honorTimezone',e);
   r.onsuccess=function(){if(r.result!==undefined)ids.push(r.result);one()};r.onerror=one}catch(er){one()}})(ev[j])}
 function go(l){if(over)return;clear(l);add()}
 try{var rq=A.getAll();rq.onsuccess=function(){go(rq.result||[])};rq.onerror=function(){go([])}}catch(e){go([])}}
/* Çalan alarm şu anki ayarlara uyuyor mu? Kapalı ayar, değişmiş uyarı süresi, başka ilçe ya da
   saati çoktan geçmiş (eski) alarm sessizce yok sayılır. */
function alarmOk(d){if(d.w){if(!SET.uyari||SET.uyari!==d.w)return false}else if(!SET.bildir)return false;
 if(d.loc&&LOC&&d.loc!==LOC.id)return false;
 if(d.at&&Math.abs(nowMs()-d.at)>15*6e4)return false;return true}
var toneU=null;
function tone(){if(toneU)return toneU;var sr=8000,n=sr*1.2,b=new ArrayBuffer(44+n*2),v=new DataView(b);
 function w(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var t=i/sr,f=t<0.4?660:t<0.8?880:660,env=Math.min(1,(0.4-t%0.4)*20)*Math.min(1,(t%0.4)*40);v.setInt16(44+i*2,Math.sin(2*Math.PI*f*t)*12000*env,true)}
 toneU=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));return toneU}
function onAlarm(m){var d=m&&m.data||{},T=dayTimes(dayNo()),title,body;var i=d.i||0;
 if(!alarmOk(d))return schedule();
 if(d.w){title=VN[i]+' vaktine '+d.w+' dk';body=(LOC?LOC.n+' · ':'')+VN[i]+' '+(T?hm(T[i]):'')}
 else{title=VN[i]+(i===1?' doğdu':' vakti girdi');body=(LOC?LOC.n+' · ':'')+(T?hm(T[i]):'')+(i===1?' · '+SET.gunes+' dk kerahat':'')}
 try{var n=new Notification(title,{body:body,icon:'/icons/56.png',tag:'vakit'});n.onclick=function(){try{n.close()}catch(e){}}}catch(e){}
 try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}
 try{var a=new Audio();a.mozAudioChannelType='notification';a.src=tone();a.play()}catch(e){}
 schedule()}
if(KAI&&navigator.mozSetMessageHandler){try{navigator.mozSetMessageHandler('alarm',onAlarm)}catch(e){}}

/* ---------- geri tuşu (Cloud Phone: sağ tuş = tarayıcı geri) ---------- */
var NAV={armed:false,skip:0};window.EZAN_NAV=NAV;
function atRoot(){return!ovl&&scr==='home'}
function arm(){if(NAV.armed||KAI)return;try{history.pushState({ez:1},'');NAV.armed=true}catch(e){}}
function disarm(){if(!NAV.armed)return;NAV.armed=false;NAV.skip++;try{history.back()}catch(e){NAV.skip--}}
function sync(){if(atRoot())disarm();else arm()}
function goBack(){if(ovl==='menu')return closeMenu();
 if(scr==='pick'){if(P.step===2){P.step=1;openPick();return}if(LOC)show('home');return}
 if(scr!=='home')show('home')}
addEventListener('popstate',function(){if(NAV.skip){NAV.skip--;return}NAV.armed=false;goBack();sync()});

/* ---------- tuşlar ---------- */
addEventListener('keydown',function(e){var k=e.key;
 if(k==='Escape'||k==='SoftLeft'||k==='F1')k='LSK';else if(k==='SoftRight'||k==='F2')k='RSK';
 if(e.repeat&&(k==='Enter'||k==='LSK'||k==='RSK')){e.preventDefault();return}
 if($('busy').className!=='hide'){if(k!=='EndCall')e.preventDefault();return}
 if(k==='RSK'||k==='Backspace'){var a=D.activeElement;if(k==='Backspace'&&a&&a.tagName==='INPUT'&&a.value)return;
  if(atRoot()){if(k==='RSK'&&!KAI){try{window.close()}catch(er){}}return} // KaiOS: Geri ana ekranda uygulamayı kapatır
  e.preventDefault();goBack();sync();return}
 if(ovl==='menu'){menuKey(k);e.preventDefault();sync();return}
 if(k==='LSK'){e.preventDefault();if(scr==='pick'&&!LOC)return;if(scr==='home'||scr==='imsak'||scr==='about'||scr==='sets')openMenu();sync();return}
 if(scr==='home'){if(k==='Enter'){e.preventDefault();openImsak()}else scrollKey('home',k,e)}
 else if(scr==='pick')pickKey(k,e);
 else if(scr==='imsak')scrollKey('imsak',k,e);
 else if(scr==='about')scrollKey('about',k,e);
 else if(scr==='sets')setsKey(k,e);
 sync()});
$('q').addEventListener('input',filt);
$('q').addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp')e.preventDefault()});
/* Cloud Phone yazı ekranı onaylanınca 'change' gelir */
$('q').addEventListener('change',function(){filt();if(P.list.length&&$('q').value){P.sel=0;try{$('q').blur()}catch(e){}drawPick()}});

/* ---------- başlat ---------- */
window.EZAN={calcDay:calcDay,hStarts:hStarts,isCalc:isCalc,state:state,kerahat:kerahat,dayTimes:dayTimes,hijri:hijri,needFetch:needFetch,fetchData:fetchData,nextEvents:nextEvents,daily:daily,render:render,SET:SET,get LOC(){return LOC},get DATA(){return DATA}};
show('home');
if(!LOC)openPick();else if(needFetch())fetchData(false);
setInterval(function(){render(false);if(LOC&&DATA&&dayNo()!==lastDn)render(true)},1000);
var lastCheck=dayNo();setInterval(function(){var t=dayNo();if(t!==lastCheck){lastCheck=t;if(needFetch())fetchData(false);schedule()}},60000);
schedule();
D.addEventListener('visibilitychange',function(){if(!D.hidden)render(true)});
})();
