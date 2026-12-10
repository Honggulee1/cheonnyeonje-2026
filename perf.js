/* 내 공연: 공연하는 사람만 보는 탭이에요.
   - 공연 순서 화면의 "공연자 로그인"에서 학교 계정으로 로그인하면, 공연자 명단(perf/<학교 이메일>)에 있는 사람에게만 탭이 생겨요.
   - 내 차례까지 몇 분 남았는지는 팀별 예상 시간(stage/times)과 지금 순서(show/state)로 계산해요.
     예상 시간은 Firestore 규칙이 공연자와 진행 담당에게만 줘서, 다른 사람은 주소를 알아도 못 읽어요.
   - 진행 권한이 있는 계정에는 "공연 진행하기" 버튼도 보여요.
   - 미리 보기: ?live=demo */
(function(){
'use strict';
var LIVE=window.LIVE,tab=document.getElementById('mineTab'),view=document.getElementById('vMine'),row=document.getElementById('showMe');
if(!LIVE||!tab||!view||!row||!window.SITE_MODE) return;

var KEY=LIVE.demo?'cny26.mine.demo':'cny26.mine';   /* 이 기기에 남기는 것: 로그인한 이메일과 내 순서 */
var KAKAO=/KAKAOTALK/i.test(navigator.userAgent);
var S={started:false,known:false,email:'',role:null,mine:undefined,list:null,times:null,st:null,busy:false,err:'',go:false};
var offs=[],feed=[],timer=0;
var cache=read();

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
  var x=S.times?nextMine():null,t='';
  if(x) t=x.r.k==='now'?'지금 무대':!x.r.ok?(x.r.k==='next'?'다음 차례':x.r.live?x.r.ahead+'팀 뒤':''):soon(x.r.at)?(x.r.at-now()<60000?'곧 차례':long(x.r.at-now())+' 뒤'):'';
  var h='내 공연'+(t?'<b>'+esc(t)+'</b>':'');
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
var last='';
function render(){
  if(tab.hidden) return;
  drawTab();
  if(view.hidden) return;
  var h='';
  if(!S.mine||!S.times) h='<div class="pf-card pf-wait"><p class="pf-no">내 공연</p><h2 class="pf-team">'+esc(S.mine&&S.mine[0]?S.mine[0].n:'불러오고 있어요')+'</h2><p class="pf-sub">'+(S.err?esc(S.err):'예상 시간을 받고 있어요.')+'</p></div>';
  else{
    var x=nextMine();
    if(!x) h='<div class="pf-card pf-done"><p class="pf-no">내 공연</p><h2 class="pf-team">공연이 끝났어요</h2><p class="pf-sub">수고했어요! 남은 공연도 즐겨 주세요.</p></div>';
    else{
      h=bigHTML(x.m,x.r);
      var more=S.mine.filter(function(m){return m!==x.m&&look(m).k!=='done'});
      if(more.length) h+='<h3 class="pf-h">그다음 내 공연</h3><ul class="pf-more">'+more.map(function(m){return '<li><span>'+m.p+'부 '+(m.i+1)+'번째</span><b>'+esc(m.n||nameOf(m.p,m.i))+'</b>'+(look(m).ok?'<em>'+clock(look(m).at)+'쯤</em>':'')+'</li>'}).join('')+'</ul>';
      h+=lineHTML(x.m,x.r)+songsHTML(x.m);
    }
  }
  h+='<p class="pf-note">예상 시간이라 실제와 조금 다를 수 있어요. 이 화면은 공연하는 사람에게만 보여요.</p>'+
    '<div class="me-foot"><span class="me-who">'+esc(LIVE.demo?'미리 보기 계정':S.email)+'</span><button type="button" class="me-edit" data-pf="out">로그아웃</button></div>';
  if(h===last) return;
  last=h;view.querySelector('.pf').innerHTML=h;
}

/* ---------- 공연 순서 화면의 안내 줄 ---------- */
function drawRow(){
  var h='';
  if(S.role) h='<a class="pf-staff" href="admin.html'+(LIVE.demo?'?live=demo':'')+'">공연 진행하기</a>';
  else if(S.known?!S.email:!loggedBefore()) h='<button class="pf-in" type="button" data-pf="open">공연자 로그인</button><span>내 차례까지 남은 시간을 볼 수 있어요.</span>';
  if(row.innerHTML!==h) row.innerHTML=h;
  row.hidden=!h;
}

/* ---------- 로그인 창 (내 4타임 창과 같은 모양) ---------- */
var dlg=document.createElement('dialog');
dlg.className='me-dlg';dlg.setAttribute('aria-labelledby','pfTitle');document.body.appendChild(dlg);
var MS='<svg class="me-ms" viewBox="0 0 21 21" aria-hidden="true"><path fill="#F25022" d="M0 0h10v10H0z"/><path fill="#7FBA00" d="M11 0h10v10H11z"/><path fill="#00A4EF" d="M0 11h10v10H0z"/><path fill="#FFB900" d="M11 11h10v10H11z"/></svg>';
function drawDlg(){
  if(!dlg.open) return;
  var h='<button class="me-x" type="button" data-pf="close" aria-label="닫기">✕</button>'+(LIVE.demo?'<p class="me-demo">미리 보기예요. 실제 공연이 아니에요.</p>':'');
  if(S.email&&S.mine===undefined) h+='<h2 class="me-h" id="pfTitle">내 공연을 찾고 있어요</h2><div class="me-wait" aria-hidden="true"><i></i><i></i></div>';
  else if(S.email) h+='<h2 class="me-h" id="pfTitle">공연자 명단에 내 계정이 없어요</h2><p class="me-p">공연하는데 이 화면이 보이면 공연 담당에게 알려 주세요. 명단에 들어가면 다시 로그인하지 않아도 바로 나와요.</p>'+
    '<div class="me-foot"><span class="me-who">'+esc(S.email)+'</span><button type="button" class="me-edit" data-pf="out">로그아웃</button></div>';
  else{
    var b='<button class="me-login" type="button" data-pf="login"'+(S.busy?' disabled aria-busy="true"':'')+'>'+MS+'<span>'+(S.busy?'로그인하는 중이에요':'학교 계정으로 로그인')+'</span></button>',k='';
    if(KAKAO&&!LIVE.demo){
      k='<p class="me-tip">카카오톡 안에서는 로그인 창이 잘 안 열려요. 브라우저로 열어 주세요.</p><a class="me-login me-login--kakao" href="kakaotalk://web/openExternal?url='+encodeURIComponent(location.href.split('#')[0]+'#show')+'">브라우저로 열기</a>';
      b=b.replace('class="me-login"','class="me-alt"');
    }
    h+='<h2 class="me-h" id="pfTitle">내 차례까지 남은 시간</h2><p class="me-p">공연하는 사람은 학교 계정으로 로그인하면 내 순서와 남은 시간을 볼 수 있어요. 한 번 로그인하면 다음부터 자동으로 들어가요.</p>'+
      '<div class="me-actions">'+k+b+'</div><p class="me-err" role="alert">'+esc(S.err)+'</p><p class="me-note">@'+esc(LIVE.school)+' 계정만 돼요. 예상 시간은 공연하는 사람만 볼 수 있어요.</p>';
  }
  if(dlg.innerHTML!==h) dlg.innerHTML=h;
}
function openDlg(){
  S.err='';if(!dlg.open){if(dlg.showModal) dlg.showModal();else dlg.setAttribute('open','')}
  start();LIVE.ready().catch(function(){S.err='인터넷 연결을 확인해 주세요.';drawDlg()});   /* 버튼을 누르기 전에 로그인 도구를 미리 불러 둬요 */
  drawDlg();
}
function closeDlg(){if(dlg.open){if(dlg.close) dlg.close();else dlg.removeAttribute('open')}}
function signIn(){
  if(S.busy) return;
  S.busy=true;S.err='';S.go=true;drawDlg();
  LIVE.signIn().then(function(){S.busy=false;drawDlg()},function(e){
    var c=(e&&e.code)||'';S.busy=false;S.go=false;
    S.err=/popup-closed|cancelled|user-cancelled/.test(c)?'':/popup-blocked/.test(c)?'로그인 창이 막혔어요. 버튼을 한 번 더 눌러 주세요.':
      /network/.test(c)?'인터넷 연결을 확인해 주세요.':/not-supported|web-storage/.test(c)?'이 브라우저에서는 로그인이 안 돼요. 사파리나 크롬으로 열어 주세요.':'로그인하지 못했어요. 잠시 뒤 다시 해 주세요.';
    drawDlg();
  });
}

/* ---------- 로그인 상태와 데이터 ---------- */
function tell(){window.CNY_MINE=S.mine||[];document.dispatchEvent(new CustomEvent('cny:mine'))}
function feedOn(){
  if(feed.length) return;
  function bad(){S.err='예상 시간을 받지 못했어요. 인터넷 연결을 확인해 주세요.';render()}
  feed=[
    LIVE.watchList(function(l){S.list=l;render()},bad),
    LIVE.watchTimes(function(t){S.times=t;S.err=t?'':'예상 시간이 아직 안 올라왔어요.';render()},bad),
    LIVE.watch(function(s){if(s&&LIVE.demo) s.at+=now()-Date.now();S.st=s;render()},bad)   /* 미리 보기는 ?now= 로 바꾼 시각에 맞춰요 */
  ];
  timer=setInterval(render,5000);
}
function feedOff(){feed.forEach(function(f){f()});feed=[];clearInterval(timer);S.list=S.times=S.st=null}
function setMine(t){
  S.mine=t;
  tab.hidden=!t;
  if(t) feedOn();
  else{feedOff();if(!view.hidden) window.SITE_MODE('show')}
  tell();render();drawRow();drawDlg();
  if(t&&S.go){S.go=false;closeDlg();window.SITE_MODE('mine')}   /* 방금 로그인했으면 바로 보여 줘요 */
}
function drop(){offs.forEach(function(f){f()});offs=[]}
function start(){
  if(S.started) return;S.started=true;
  LIVE.onUser(function(u){
    var e=LIVE.emailOf(u);
    if(u&&!LIVE.isSchool(e)){S.err='학교 계정(@'+LIVE.school+')으로 로그인해 주세요.';S.go=false;LIVE.signOut();return}
    S.known=true;S.busy=false;drop();
    if(!u){S.email='';S.role=null;save(null);setMine(null);S.mine=undefined;return}
    S.email=e;S.mine=cache&&cache.email===e?cache.t:undefined;
    if(S.mine) setMine(S.mine);
    offs.push(LIVE.watchPerf(e,function(t){
      save(t?{email:e,t:t}:null);setMine(t);
    },function(){if(S.mine===undefined){S.mine=null;drawDlg()}}));
    offs.push(LIVE.watchRole(u,function(r){S.role=r;drawRow()}));
    drawRow();drawDlg();
  },function(){S.started=false});                  /* 인터넷이 끊겨 확인 못 했으면 기억해 둔 탭을 그대로 둬요 */
}

document.addEventListener('click',function(e){
  if(e.target===dlg){closeDlg();return}
  var b=e.target.closest&&e.target.closest('[data-pf]');if(!b) return;
  var k=b.getAttribute('data-pf');
  if(k==='open') openDlg();
  else if(k==='close') closeDlg();
  else if(k==='login') signIn();
  else if(k==='out'){closeDlg();LIVE.signOut()}
});
new MutationObserver(function(){last='';render()}).observe(view,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='hidden') render()});

/* 로그인한 적이 있는 기기만 바로 확인해요. 다른 사람은 로그인 도구를 내려받지 않아요 */
if(cache){S.email=cache.email;S.mine=cache.t;tab.hidden=false;tell();drawTab()}
if(loggedBefore()||LIVE.demo) start();
drawRow();
})();
