/* 공연 탭 안의 화면 고르기: "공연 순서"와 "공연자"는 누구에게나 있고, 진행 권한이 있으면 버튼이 더 생겨요.
   - 공연 순서: 누가 봐도 똑같은 순서표예요. 목록은 live.js 가 그려요. 여기서는 아무것도 더하지 않아요.
   - 공연자(perf/<학교 이메일>): 내 차례까지 남은 시간을 크게, 그 아래에 내 공연을 모두 보여 줘요. 탭 글자 옆에도 내 차례까지.
     팀별 예상 시간(stage/times)과 지금 순서(show/state)로 계산해요. 예상 시간은 Firestore 규칙이 공연자와 진행 담당에게만 줘요.
   - 진행 권한(admins/<학교 이메일>): "진행", "담당자", "순서 수정" 버튼. stage.js 를 그때 내려받아요.
   - 주소 끝에 #perf 를 붙여 들어오면 진행 권한을 요청할 수 있어요. 미리 보기: ?live=demo#show */
(function(){
'use strict';
var LIVE=window.LIVE,tab=document.getElementById('showTab'),view=document.getElementById('vShow'),sec=document.getElementById('setsec');
if(!LIVE||!tab||!view||!sec) return;

var KEY=LIVE.demo?'cny26.mine.demo':'cny26.mine';   /* 이 기기에 남기는 것: 로그인한 이메일과 내 순서 */
/* mine, role: undefined 는 아직 확인 중, null 은 없음 */
var S={started:false,known:false,user:null,email:'',role:undefined,mine:undefined,asked:null,sub:'',list:null,times:null,st:null,err:''};
try{S.sub=localStorage.getItem('cny26.sub')||''}catch(e){}
if(window.CNY_ASK) S.sub='me';        /* #perf 주소로 들어오면 권한 요청 버튼이 있는 공연자 탭부터 */
var offs=[],feed=[],timer=0;
var cache=read();
function add(tag,cls,parent,before){var e=document.createElement(tag);e.className=cls;e.hidden=true;parent.insertBefore(e,before);return e}
var navEl=add('nav','pf-tabs',view,sec),sgEl=add('div','sg',view,sec),meEl=add('div','pf',view,sec);
navEl.setAttribute('aria-label','공연 화면 고르기');

function read(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&o.email&&Array.isArray(o.t)?o:null}catch(e){return null}}
function save(o){cache=o;try{if(o) localStorage.setItem(KEY,JSON.stringify(o));else localStorage.removeItem(KEY)}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function now(){return window.SITE_NOW?window.SITE_NOW():Date.now()}

/* ---------- 남은 시간 계산 ---------- */
function count(p){return S.list&&S.list[p]?S.list[p].length:S.times?S.times[p].length:0}
function dur(p,i){return ((S.times&&S.times[p][i])||0)*1000}
function gap(){return ((S.times&&S.times.gap)||0)*1000}
/* i번째 팀이 무대에 오르기 전 준비 시간. 순서표에 안 적었으면 팀 사이 준비 시간 */
function prep(p,i){var q=S.times&&S.times.q&&S.times.q[p],v=q&&q[i];return v!=null&&v>=0?v*1000:gap()}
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
  /* 내 앞 팀들(준비 + 공연)과 내 준비 시간을 다 더해요. 부의 첫 팀은 준비 없이 바로 시작해요 */
  a.forEach(function(j){at+=(j?prep(p,j):0)+dur(p,j);if(!dur(p,j)) ok=false});
  if(i) at+=prep(p,i);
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

/* 내 공연 줄 오른쪽에 쓸 말. 공연 중에는 남은 시간, 시작 전에는 시작 시각 */
function leftText(m,r){
  var p=m.p,i=m.i,d;
  if(r.k==='done') return '끝';
  if(r.k==='now') return !dur(p,i)||(d=leftNow())<60000?'지금 무대':'약 '+long(d)+' 남음';
  if(!r.live) return r.ok&&dur(p,i)?clock(r.at)+'쯤':p+'부';
  if(r.ok) return (d=r.at-now())<60000?'곧 시작해요':'약 '+long(d)+' 뒤';
  return r.k==='next'?'바로 다음':r.ahead+'팀 뒤';          /* 예상 시간이 아직 비어 있어요 */
}

/* ---------- 탭 글자 ---------- */
function nextMine(){
  var L=S.mine||[];
  for(var i=0;i<L.length;i++){var r=look(L[i]);if(r.k!=='done') return {m:L[i],r:r}}
  return null;
}
/* 탭 옆에 붙이는 짧은 말: 내 차례가 가까울 때만 */
function tabText(){
  var x=S.times&&S.mine?nextMine():null;
  if(!x) return '';
  return x.r.k==='now'?'지금 무대':!x.r.ok?(x.r.k==='next'?'다음 차례':x.r.live?x.r.ahead+'팀 뒤':''):soon(x.r.at)?(x.r.at-now()<60000?'곧 차례':long(x.r.at-now())+' 뒤'):'';
}
function drawTab(){
  var x=S.times&&S.mine?nextMine():null,t=tabText();
  var h='공연'+(t?'<b>'+esc(t)+'</b>':'');
  if(tab.innerHTML!==h) tab.innerHTML=h;
  tab.classList.toggle('pf-hot',!!x&&(x.r.k==='now'||x.r.k==='next'));
}

/* ---------- 화면 ---------- */
/* 노래 이름이 위, 동아리나 단체 이름이 아래예요 */
function lines(m){return LIVE.two({title:m.n,who:(m.s||[]).map(function(x){return x.n}).filter(Boolean).join(', ')})}
function nameOf(p,i){
  var me=(S.mine||[]).filter(function(m){return m.p===p&&m.i===i})[0];if(me&&me.n) return lines(me)[0];
  var t=S.list&&S.list[p]&&S.list[p][i];if(!t) return (i+1)+'번째 팀';
  if(t.h) t=S.st&&S.st.open&&S.st.open[p+'-'+i]||{title:'???'};
  return LIVE.two(t)[0];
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
  return '<div class="pf-card pf-'+r.k+'"><p class="pf-no">'+m.p+'부 '+(m.i+1)+'번째</p><h2 class="pf-team">'+esc(nameOf(m.p,m.i))+'</h2>'+(lines(m)[1]?'<p class="pf-by">'+esc(lines(m)[1])+'</p>':'')+
    '<p class="pf-big"><small>'+small+'</small><b>'+esc(big)+'</b></p><p class="pf-sub">'+esc(sub)+'</p></div>';
}
function mineHTML(){
  var x=nextMine();
  return (x?bigHTML(x.m,x.r):'<div class="pf-card pf-done"><p class="pf-no">내 공연</p><h2 class="pf-team">공연이 끝났어요</h2><p class="pf-sub">수고했어요! 남은 공연도 즐겨 주세요.</p></div>')+rowsHTML();
}
/* 내 공연을 순서대로 모두: 몇 부 몇 번째인지, 언제쯤인지 */
function rowsHTML(){
  var L=S.mine||[];if(!L.length) return '';
  return '<h3 class="pf-h">내 공연 '+L.length+'개</h3><ol class="pf-rows">'+L.map(function(m){
    var r=look(m),d=lines(m);
    return '<li class="pf-row pf-r-'+r.k+'"><span class="pf-rn">'+m.p+'부<b>'+(m.i+1)+'</b></span><span class="pf-rt"><b>'+esc(nameOf(m.p,m.i))+'</b>'+(d[1]?'<span>'+esc(d[1])+'</span>':'')+'</span><span class="pf-rl">'+esc(leftText(m,r))+'</span></li>';
  }).join('')+'</ol>';
}
/* 공연자가 아닌 계정이 공연자 탭을 열었을 때 */
function noneHTML(){
  return '<div class="pf-none"><h2 class="pf-t1">공연자로 등록된 계정이 아니에요</h2><p class="pf-p">공연에 나가는 사람이 로그인하면 이 탭에 내 차례까지 남은 시간이 크게 보여요. 순서표에 내 교번이 빠졌다면 진행 담당에게 알려 주세요.</p><button class="me-alt" type="button" data-pf="sub" data-sub="order">공연 순서 보기</button></div>';
}

/* ---------- 진행 권한 요청: #perf 주소로 들어온 사람에게만 보여요 ---------- */
function waitHTML(){return '<h2 class="pf-t1">확인하고 있어요</h2><div class="me-wait" aria-hidden="true"><i></i><i></i></div>'}
function askHTML(){
  return '<div class="pf-ask">'+(S.asked?'<p class="pf-ok">진행 권한을 요청했어요. 허락을 받으면 이 화면이 바로 바뀌어요.</p>':'<p class="pf-p">공연 진행을 맡았나요?</p><button class="me-alt" type="button" data-pf="ask">진행 권한 요청하기</button>')+
    '<p class="me-err" role="alert">'+esc(S.err)+'</p></div>';
}

/* ---------- 그리기 ---------- */
/* 공연자 탭은 공연자로 등록된 계정(perf/<학교 이메일>)에만 보여요. 아닌 사람은 버튼 줄 없이 공연 순서만 봐요.
   (#perf 주소로 진행 권한을 요청하러 온 사람은 요청 버튼이 그 탭에 있어서 예외) */
function hasMe(){return !!(S.mine&&S.mine.length)||!!(window.CNY_ASK&&S.user&&S.role===null)}
function subs(){
  var T=[['order','공연 순서']];
  if(hasMe()) T.push(['me','공연자',tabText()]);
  if(S.role) T=T.concat(window.STAGE&&stageOn?window.STAGE.tabs():[['run','진행']]);
  return T.length>1?T:[];
}
function cur(T){return T.some(function(t){return t[0]===S.sub})?S.sub:'order'}
function put(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
function render(){
  drawTab();
  if(view.hidden) return;
  askOn();
  var T=subs(),c=cur(T),me=c==='me',stage=c!=='order'&&!me,h='';
  navEl.hidden=!T.length;navEl.classList.toggle('pf-many',T.length>4);
  put(navEl,T.map(function(t){return '<button type="button" data-pf="sub" data-sub="'+t[0]+'" aria-pressed="'+(t[0]===c)+'">'+t[1]+(t[2]?'<i'+(t[2]>0?' aria-label="새 요청 '+t[2]+'개"':' class="pf-txt"')+'>'+esc(t[2])+'</i>':'')+'</button>'}).join(''));
  /* 공연 순서가 아닌 화면에서는 순서표와 하루 일정을 감춰요 */
  view.classList.toggle('pf-stage',c!=='order');sgEl.hidden=!stage;meEl.hidden=!me;
  if(stageOn) window.STAGE.show(stage?c:'');
  else if(stage&&!sgEl.innerHTML) sgEl.innerHTML=waitHTML();
  if(c==='order'&&window.SITE_FIT) window.SITE_FIT();
  if(!me) return;
  if(S.mine&&S.list) h=mineHTML();
  else if(S.mine||S.mine===undefined) h=waitHTML();
  else h=noneHTML();
  if(window.CNY_ASK&&S.user&&S.role===null) h+=askHTML();
  put(meEl,(LIVE.demo?'<p class="me-demo">미리 보기예요. 실제 공연이 아니에요.</p>':'')+h);
}
function go(k){
  S.sub=k;try{localStorage.setItem('cny26.sub',k)}catch(e){}
  render();window.scrollTo(0,0);
  if(window.SITE_FIT) window.SITE_FIT();        /* 공연 순서로 돌아오면 줄 높이를 다시 맞춰요 */
}

/* ---------- 진행 화면(stage.js): 권한이 있는 사람만 내려받아요 ---------- */
var stageP=null,stageOn=false;
function loadStage(){
  if(window.STAGE) return Promise.resolve();
  if(!stageP) stageP=Promise.all([['link','stage.css?v=1'],['script','stage.js?v=5']].map(function(f){return new Promise(function(ok,no){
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

/* ---------- 로그인 상태와 데이터 ---------- */
/* 권한 요청을 보냈는지는 #perf 주소로 들어온 사람만 확인해요 */
function askOn(){
  if(S.asked!==null||!window.CNY_ASK||!S.user||S.role!==null) return;
  S.asked=false;offs.push(LIVE.watchAsk(S.user,function(v){S.asked=v;render()}));
}
function feedOn(){
  if(feed.length) return;
  function bad(){render()}
  feed=[
    LIVE.watchList(function(l){S.list=l;render()},bad),
    LIVE.watchTimes(function(t){S.times=t;render()},bad),
    LIVE.watch(function(s){if(s&&LIVE.demo) s.at+=now()-Date.now();S.st=s;render()},bad)   /* 미리 보기는 ?now= 로 바꾼 시각에 맞춰요 */
  ];
  timer=setInterval(render,5000);
}
function feedOff(){feed.forEach(function(f){f()});feed=[];clearInterval(timer);S.list=S.times=S.st=null}
function setMine(t){
  S.mine=t;
  if(t) feedOn();else feedOff();
  render();
}
function drop(){offs.forEach(function(f){f()});offs=[]}
function start(){
  if(S.started) return;S.started=true;
  LIVE.onUser(function(u){
    var e=LIVE.emailOf(u);
    if(u&&!LIVE.isSchool(e)) return;              /* 학교 계정이 아니면 gate.js 가 내보내요 */
    S.known=true;S.user=u;S.asked=null;drop();setRole(null);S.role=undefined;
    if(!u){S.email='';save(null);setMine(null);S.mine=undefined;render();return}
    S.err='';S.email=e;S.mine=cache&&cache.email===e?cache.t:undefined;
    if(S.mine) setMine(S.mine);
    offs.push(LIVE.watchPerf(e,function(t){
      save(t?{email:e,t:t}:null);setMine(t||null);
    },function(){if(S.mine===undefined) setMine(null)}));
    offs.push(LIVE.watchRole(u,setRole));
    render();
  },function(){S.started=false;render()});   /* 인터넷이 끊겨 확인 못 했으면 기억해 둔 화면을 그대로 둬요 */
}

view.addEventListener('click',function(e){
  var b=e.target.closest('[data-pf]');if(!b||b.disabled) return;
  var k=b.getAttribute('data-pf');
  if(k==='sub') go(b.getAttribute('data-sub'));
  else if(k==='ask'){b.disabled=true;LIVE.ask(S.user).then(null,function(){b.disabled=false;S.err='요청을 보내지 못했어요. 다시 눌러 주세요.';render()})}
});
/* 공연자인지는 공연 탭을 열 때 확인해요. 부스 지도만 보는 사람은 확인하지 않아서 빨라요 */
function sync(){if(!view.hidden) start();render()}
new MutationObserver(sync).observe(view,{attributes:true,attributeFilter:['hidden']});
window.addEventListener('hashchange',function(){setTimeout(sync,0)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='hidden') render()});

/* 이 기기가 공연자 것이면 탭에 남은 시간이 바로 나오게 처음부터 확인해요 */
if(cache){S.email=cache.email;S.mine=cache.t;start()}
sync();
})();
