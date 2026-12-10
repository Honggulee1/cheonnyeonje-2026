/* 공연자 탭: 학교 계정으로 로그인하면 그 계정의 권한에 맞는 화면이 나와요.
   - 공연자 명단(perf/<학교 이메일>)에 있으면 "내 공연": 내 차례까지 몇 분 남았는지.
     팀별 예상 시간(stage/times)과 지금 순서(show/state)로 계산해요. 예상 시간은 Firestore 규칙이 공연자와 진행 담당에게만 줘요.
   - 진행 권한(admins/<학교 이메일>)이 있으면 "진행", "담당자", "순서표": stage.js 를 그때 내려받아요.
   - 둘 다 없으면 권한을 요청할 수 있어요.
   - 주소 끝에 #perf 를 붙이면 바로 이 탭이 열려요. 미리 보기: ?live=demo#perf */
(function(){
'use strict';
var LIVE=window.LIVE,tab=document.getElementById('mineTab'),view=document.getElementById('vMine');
if(!LIVE||!tab||!view||!window.SITE_MODE) return;

var KEY=LIVE.demo?'cny26.mine.demo':'cny26.mine';   /* 이 기기에 남기는 것: 로그인한 이메일과 내 순서 */
var KAKAO=/KAKAOTALK/i.test(navigator.userAgent),INAPP=/NAVER|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);
/* mine, role: undefined 는 아직 확인 중, null 은 없음 */
var S={started:false,known:false,user:null,email:'',role:undefined,mine:undefined,asked:false,sub:'',list:null,times:null,st:null,busy:false,err:'',terr:''};
try{S.sub=localStorage.getItem('cny26.sub')||''}catch(e){}
var offs=[],feed=[],timer=0;
var cache=read();
view.innerHTML='<nav class="pf-tabs" hidden aria-label="공연자 화면 고르기"></nav><div class="pf"></div><div class="sg" hidden></div><div class="pf-foot" hidden></div>';
var navEl=view.children[0],meEl=view.children[1],sgEl=view.children[2],footEl=view.children[3];

function read(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&o.email&&Array.isArray(o.t)?o:null}catch(e){return null}}
function save(o){cache=o;try{if(o) localStorage.setItem(KEY,JSON.stringify(o));else localStorage.removeItem(KEY)}catch(e){}}
function loggedBefore(){try{return !!(cache||localStorage.getItem('cny26.me'))}catch(e){return !!cache}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function now(){return window.SITE_NOW?window.SITE_NOW():Date.now()}

/* ---------- 남은 시간 계산 ---------- */
function count(p){return S.list&&S.list[p]?S.list[p].length:S.times?S.times[p].length:0}
function dur(p,i){return ((S.times&&S.times[p][i])||0)*1000}
function gap(){return ((S.times&&S.times.gap)||0)*1000}
function running(p){return !!S.st&&S.st.part===p&&S.st.idx>=0&&S.st.idx<count(p)}
/* 그 부가 시작하는 시각. 아직 시작 전이면 정해진 시각, 그 시각이 지났는데 시작 안 했으면 지금 */
function startOf(p){return Math.max((window.SITE_START||{})[p]||0,now())}
/* 지금 무대에 있는 팀의 남은 시간. 예상보다 길어지면 0에서 멈춰요 */
function leftNow(){var s=S.st;return Math.max(0,dur(s.part,s.idx)-Math.max(0,now()-(s.at||now())))}
function look(m){
  var p=m.p,i=m.i,s=S.st,n=count(p);
  if(LIVE.isDone(s,p,i,n)) return {k:'done'};
  if(running(p)&&s.idx===i) return {k:'now'};
  var from=running(p)?s.idx:-1,at=running(p)?now()+leftNow():startOf(p),a=[],k,ok=from<0||!!dur(p,from);
  for(k=Math.max(from+1,0);k<i;k++) a.push(k);
  if(from>=0) at+=gap();                          /* 지금 팀 다음 준비 시간 */
  a.forEach(function(j){at+=dur(p,j)+gap();if(!dur(p,j)) ok=false});
  /* ok: 내 앞의 팀들 예상 시간이 다 있어요. 하나라도 비어 있으면 시간 대신 남은 팀 수를 보여 줘요 */
  return {k:from>=0&&i===from+1?'next':'wait',at:at,ok:ok,ahead:i-Math.max(from,0),live:from>=0};
}
function day(ms){return Math.floor((ms+9*3600e3)/864e5)}
function clock(ms){
  var d=new Date(ms+9*3600e3),h=d.getUTCHours(),m=d.getUTCMinutes();
  return (h<12?'오전 ':'오후 ')+(h%12||12)+':'+(m<10?'0':'')+m;
}
function mins(ms){return Math.max(1,Math.round(ms/60000))}
function long(ms){var m=mins(ms);return m<60?m+'분':Math.floor(m/60)+'시간'+(m%60?' '+m%60+'분':'')}
function soon(at){return day(at)===day(now())&&at-now()<3*3600e3}

/* ---------- 탭 글자 ---------- */
function nextMine(){
  var L=S.mine||[];
  for(var i=0;i<L.length;i++){var r=look(L[i]);if(r.k!=='done') return {m:L[i],r:r}}
  return null;
}
function drawTab(){
  var x=S.times&&S.mine?nextMine():null,t='';
  if(x) t=x.r.k==='now'?'지금 무대':!x.r.ok?(x.r.k==='next'?'다음 차례':x.r.live?x.r.ahead+'팀 뒤':''):soon(x.r.at)?(x.r.at-now()<60000?'곧 차례':long(x.r.at-now())+' 뒤'):'';
  var h='공연자'+(t?'<b>'+esc(t)+'</b>':'');
  if(tab.innerHTML!==h) tab.innerHTML=h;
  tab.classList.toggle('pf-hot',!!x&&(x.r.k==='now'||x.r.k==='next'));
}

/* ---------- 화면 ---------- */
function nameOf(p,i){
  var me=(S.mine||[]).filter(function(m){return m.p===p&&m.i===i})[0];if(me&&me.n) return me.n;
  var t=S.list&&S.list[p]&&S.list[p][i];if(!t) return (i+1)+'번째 팀';
  if(t.h){var o=S.st&&S.st.open&&S.st.open[p+'-'+i];return o?o.title:'???'}
  return t.title||t.who;
}
function bigHTML(m,r){
  var small,big,sub;
  if(r.k==='now'){small='지금';big='무대 위예요';sub=(dur(m.p,m.i)?'예상 시간은 '+long(dur(m.p,m.i))+'이에요. ':'')+'멋지게 하고 와요!'}
  else if(!r.ok&&r.live){
    small='내 차례까지';big=r.k==='next'?'바로 다음':r.ahead+'팀 남았어요';
    sub=r.k==='next'?'무대 옆에서 준비해 주세요.':'예상 시간이 올라오면 몇 분 남았는지도 알려 드려요.';
  }else if(!r.ok){
    var t0=(window.SITE_START||{})[m.p]||0;small=m.p+'부 시작';big=now()>=t0?'곧 시작해요':clock(t0);
    sub='앞에 '+r.ahead+'팀이 있어요. 예상 시간이 올라오면 내 차례가 몇 시쯤인지 알려 드려요.';
  }
  else if(!soon(r.at)){
    small=day(r.at)===day(now())?'오늘':'12월 29일';big=clock(r.at)+'쯤';
    sub=m.p+'부의 '+(m.i+1)+'번째 순서예요. 공연이 시작되면 남은 시간으로 바뀌어요.';
  }else{
    var left=r.at-now();
    small='내 차례까지';big=left<60000?'곧 시작해요':'약 '+long(left);
    sub=r.k==='next'?'다음이 내 차례예요. 무대 옆에서 준비해 주세요.':
      (r.live?'앞에 '+r.ahead+'팀 남았어요. ':(r.ahead?'앞에 '+r.ahead+'팀이 있어요. ':'첫 번째 순서예요. '))+clock(r.at)+'쯤 시작해요.';
  }
  return '<div class="pf-card pf-'+r.k+'"><p class="pf-no">'+m.p+'부 '+(m.i+1)+'번째</p><h2 class="pf-team">'+esc(m.n||nameOf(m.p,m.i))+'</h2>'+
    '<p class="pf-big"><small>'+small+'</small><b>'+esc(big)+'</b></p><p class="pf-sub">'+esc(sub)+'</p></div>';
}
/* 지금부터 내 차례까지: 시각, 팀, 예상 시간 */
function lineHTML(m,r){
  if(r.k==='now'&&!dur(m.p,m.i)) return '';
  var p=m.p,s=S.st,run=running(p),i=run?s.idx:0,at=run?now():startOf(p),h='',ok=true;
  for(;i<=m.i;i++){
    var on=run&&i===s.idx,me=i===m.i,d=on?leftNow():dur(p,i);
    h+='<li class="'+(on?'on':'')+(me?' me':'')+'"><span class="pf-t">'+(on?'지금':ok?clock(at):(i+1)+'번째')+'</span><span class="pf-n">'+esc(nameOf(p,i))+(me?'<i>나</i>':'')+'</span>'+
      '<span class="pf-d">'+(on&&dur(p,i)?(d<60000?'곧 끝나요':long(d)+' 남음'):dur(p,i)?long(d):'')+'</span></li>';
    at+=d+gap();if(!dur(p,i)) ok=false;
  }
  return '<h3 class="pf-h">'+(m.i===(run?s.idx:0)?'예상 시간':'내 차례까지')+'</h3><ol class="pf-line">'+h+'</ol>';
}
function songsHTML(m){
  var L=(m.s||[]).filter(function(x){return x.n});if(!L.length) return '';
  return '<h3 class="pf-h">내 곡</h3><ul class="pf-songs">'+L.map(function(x){return '<li><span>'+esc(x.n||'곡')+'</span>'+(x.t?'<b>'+Math.floor(x.t/60)+':'+('0'+x.t%60).slice(-2)+'</b>':'')+'</li>'}).join('')+'</ul>';
}
function mineHTML(){
  if(!S.times) return '<div class="pf-card pf-wait"><p class="pf-no">내 공연</p><h2 class="pf-team">'+esc(S.mine[0]?S.mine[0].n:'')+'</h2><p class="pf-sub">'+esc(S.terr||'예상 시간을 받고 있어요.')+'</p></div>';
  var x=nextMine(),h='';
  if(!x) h='<div class="pf-card pf-done"><p class="pf-no">내 공연</p><h2 class="pf-team">공연이 끝났어요</h2><p class="pf-sub">수고했어요! 남은 공연도 즐겨 주세요.</p></div>';
  else{
    h=bigHTML(x.m,x.r);
    var more=S.mine.filter(function(m){return m!==x.m&&look(m).k!=='done'});
    if(more.length) h+='<h3 class="pf-h">그다음 내 공연</h3><ul class="pf-more">'+more.map(function(m){return '<li><span>'+m.p+'부 '+(m.i+1)+'번째</span><b>'+esc(m.n||nameOf(m.p,m.i))+'</b>'+(look(m).ok?'<em>'+clock(look(m).at)+'쯤</em>':'')+'</li>'}).join('')+'</ul>';
    h+=lineHTML(x.m,x.r)+songsHTML(x.m);
  }
  return h+'<p class="pf-note">예상 시간이라 실제와 조금 다를 수 있어요. 이 화면은 공연하는 사람에게만 보여요.</p>';
}

/* ---------- 로그인 화면 ---------- */
var MS='<svg class="me-ms" viewBox="0 0 21 21" aria-hidden="true"><path fill="#F25022" d="M0 0h10v10H0z"/><path fill="#7FBA00" d="M11 0h10v10H11z"/><path fill="#00A4EF" d="M0 11h10v10H0z"/><path fill="#FFB900" d="M11 11h10v10H11z"/></svg>';
function loginHTML(){
  var b='<button class="me-login" type="button" data-pf="login"'+(S.busy?' disabled aria-busy="true"':'')+'>'+MS+'<span>'+(S.busy?'로그인하는 중이에요':'학교 계정으로 로그인')+'</span></button>',k='';
  if(KAKAO&&!LIVE.demo){
    k='<p class="me-tip">카카오톡 안에서는 로그인 창이 잘 안 열려요. 브라우저로 열어 주세요.</p><a class="me-login me-login--kakao" href="kakaotalk://web/openExternal?url='+encodeURIComponent(location.href.split('#')[0]+'#perf')+'">브라우저로 열기</a>';
    b=b.replace('class="me-login"','class="me-alt"');
  }else if(INAPP) k='<p class="me-tip">앱 안의 브라우저에서는 로그인이 잘 안 돼요. 사파리나 크롬으로 열어 주세요.</p>';
  return '<h2 class="pf-t1">공연자 로그인</h2><p class="pf-p">공연하거나 공연 진행을 맡은 사람만 볼 수 있어요. 한 번 로그인하면 다음부터 자동으로 들어가요.</p>'+
    '<div class="me-actions">'+k+b+'</div><p class="me-err" role="alert">'+esc(S.err)+'</p><p class="me-note">@'+esc(LIVE.school)+' 계정만 돼요.</p>';
}
function waitHTML(){return '<h2 class="pf-t1">확인하고 있어요</h2><div class="me-wait" aria-hidden="true"><i></i><i></i></div>'}
function noneHTML(){
  return '<h2 class="pf-t1">아직 볼 수 있는 화면이 없어요</h2><p class="pf-p">공연하는데 이 화면이 보이면 공연 담당에게 교번을 알려 주세요. 명단에 들어가면 다시 로그인하지 않아도 바로 나와요.</p>'+
    (S.asked?'<p class="pf-ok">진행 권한을 요청했어요. 허락을 받으면 이 화면이 바로 바뀌어요.</p>':'<p class="pf-p">공연 진행을 맡았나요?</p><button class="me-alt" type="button" data-pf="ask">진행 권한 요청하기</button>')+
    '<p class="me-err" role="alert">'+esc(S.err)+'</p>';
}

/* ---------- 그리기 ---------- */
function subs(){
  var T=S.mine?[['me','내 공연']]:[];
  if(S.role) T=T.concat(window.STAGE&&stageOn?window.STAGE.tabs():[['run','진행']]);
  return T;
}
function cur(T){return T.some(function(t){return t[0]===S.sub})?S.sub:T[0]?T[0][0]:''}
function put(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
function render(){
  drawTab();
  if(view.hidden) return;
  var T=subs(),c=cur(T),stage=!!c&&c!=='me',wait=S.known?!!S.email&&(S.mine===undefined||S.role===undefined):loggedBefore()&&!S.err;
  navEl.hidden=T.length<2;
  put(navEl,T.length<2?'':T.map(function(t){return '<button type="button" data-pf="sub" data-sub="'+t[0]+'" aria-pressed="'+(t[0]===c)+'">'+t[1]+(t[2]?'<i aria-label="새 요청 '+t[2]+'개">'+t[2]+'</i>':'')+'</button>'}).join(''));
  meEl.hidden=stage;sgEl.hidden=!stage;
  if(stage){if(stageOn) window.STAGE.show(c);else if(!sgEl.innerHTML) sgEl.innerHTML=waitHTML()}
  else{
    if(stageOn) window.STAGE.show('');
    put(meEl,(LIVE.demo?'<p class="me-demo">미리 보기예요. 실제 공연이 아니에요.</p>':'')+(c==='me'?mineHTML():S.email&&!wait?noneHTML():wait||S.email?waitHTML():loginHTML()));
  }
  footEl.hidden=!S.email;
  put(footEl,S.email?'<div class="me-foot"><span class="me-who">'+esc(LIVE.demo?'미리 보기 계정':S.email)+'</span><button type="button" class="me-edit" data-pf="out">로그아웃</button></div>':'');
}
function go(k){
  S.sub=k;try{localStorage.setItem('cny26.sub',k)}catch(e){}
  render();window.scrollTo(0,0);
}

/* ---------- 진행 화면(stage.js): 권한이 있는 사람만 내려받아요 ---------- */
var stageP=null,stageOn=false;
function loadStage(){
  if(window.STAGE) return Promise.resolve();
  if(!stageP) stageP=Promise.all([['link','stage.css?v=1'],['script','stage.js?v=1']].map(function(f){return new Promise(function(ok,no){
    var e=document.createElement(f[0]);
    if(f[0]==='link'){e.rel='stylesheet';e.href=f[1]}else e.src=f[1];
    e.onload=ok;e.onerror=no;document.head.appendChild(e);
  })})).catch(function(e){stageP=null;throw e});
  return stageP;
}
function setRole(r){
  r=r||null;if(r===S.role) return;
  S.role=r;
  if(window.STAGE) window.STAGE.stop();
  stageOn=false;sgEl.innerHTML='';
  if(r) loadStage().then(function(){
    if(S.role!==r) return;
    stageOn=true;sgEl.innerHTML='';
    window.STAGE.start({el:sgEl,user:S.user,role:r,page:'',changed:changed,go:go});
    render();
  },function(){if(S.role===r) sgEl.innerHTML='<h2 class="pf-t1">진행 화면을 불러오지 못했어요</h2><p class="pf-p">인터넷 연결을 확인하고 새로 고쳐 주세요.</p>'});
  render();
}
/* stage.js 가 다시 그릴 때 탭의 숫자(새 요청)도 맞춰요 */
var inside=false;
function changed(){if(inside) return;inside=true;try{render()}finally{inside=false}}

function signIn(){
  if(S.busy) return;
  S.busy=true;S.err='';render();
  LIVE.signIn().then(function(){S.busy=false;render()},function(e){
    var c=(e&&e.code)||'';S.busy=false;
    S.err=/popup-closed|cancelled|user-cancelled/.test(c)?'':/popup-blocked/.test(c)?'로그인 창이 막혔어요. 버튼을 한 번 더 눌러 주세요.':
      /network/.test(c)?'인터넷 연결을 확인해 주세요.':/not-supported|web-storage/.test(c)?'이 브라우저에서는 로그인이 안 돼요. 사파리나 크롬으로 열어 주세요.':'로그인하지 못했어요. 잠시 뒤 다시 해 주세요.';
    render();
  });
}

/* ---------- 로그인 상태와 데이터 ---------- */
function tell(){window.CNY_MINE=S.mine||[];document.dispatchEvent(new CustomEvent('cny:mine'))}
function feedOn(){
  if(feed.length) return;
  function bad(){S.terr='예상 시간을 받지 못했어요. 인터넷 연결을 확인해 주세요.';render()}
  feed=[
    LIVE.watchList(function(l){S.list=l;render()},bad),
    LIVE.watchTimes(function(t){S.times=t;S.terr=t?'':'예상 시간이 아직 안 올라왔어요.';render()},bad),
    LIVE.watch(function(s){if(s&&LIVE.demo) s.at+=now()-Date.now();S.st=s;render()},bad)   /* 미리 보기는 ?now= 로 바꾼 시각에 맞춰요 */
  ];
  timer=setInterval(render,5000);
}
function feedOff(){feed.forEach(function(f){f()});feed=[];clearInterval(timer);S.list=S.times=S.st=null}
function setMine(t){
  S.mine=t;
  if(t) feedOn();else feedOff();
  tell();render();
}
function drop(){offs.forEach(function(f){f()});offs=[]}
function start(){
  if(S.started) return;S.started=true;
  LIVE.onUser(function(u){
    var e=LIVE.emailOf(u);
    if(u&&!LIVE.isSchool(e)){S.err='학교 계정(@'+LIVE.school+')으로 로그인해 주세요.';LIVE.signOut();return}
    S.known=true;S.busy=false;S.user=u;S.asked=false;drop();setRole(null);S.role=undefined;
    if(!u){S.email='';save(null);setMine(null);S.mine=undefined;render();return}
    S.err='';S.email=e;S.mine=cache&&cache.email===e?cache.t:undefined;
    if(S.mine) setMine(S.mine);
    offs.push(LIVE.watchPerf(e,function(t){
      save(t?{email:e,t:t}:null);setMine(t||null);
    },function(){if(S.mine===undefined) setMine(null)}));
    offs.push(LIVE.watchRole(u,setRole));
    offs.push(LIVE.watchAsk(u,function(v){S.asked=v;render()}));
    render();
  },function(){S.started=false;if(!S.email) S.err='인터넷 연결을 확인해 주세요.';render()});   /* 인터넷이 끊겨 확인 못 했으면 기억해 둔 화면을 그대로 둬요 */
}

view.addEventListener('click',function(e){
  var b=e.target.closest('[data-pf]');if(!b||b.disabled) return;
  var k=b.getAttribute('data-pf');
  if(k==='login') signIn();
  else if(k==='sub') go(b.getAttribute('data-sub'));
  else if(k==='out') LIVE.signOut();
  else if(k==='ask'){b.disabled=true;LIVE.ask(S.user).then(null,function(){b.disabled=false;S.err='요청을 보내지 못했어요. 다시 눌러 주세요.';render()})}
});
/* 탭을 처음 열 때 로그인 도구를 불러와요. 버튼을 누른 순간 로그인 창이 바로 떠야 휴대폰이 막지 않아요 */
new MutationObserver(function(){if(!view.hidden){start();LIVE.ready().catch(function(){})}render()}).observe(view,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='hidden') render()});

/* 로그인한 적이 있는 기기만 바로 확인해요. 다른 사람은 로그인 도구를 내려받지 않아요 */
if(cache){S.email=cache.email;S.mine=cache.t;tell()}
if(loggedBefore()||!view.hidden) start();
render();
})();
