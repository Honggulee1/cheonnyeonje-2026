/* 공연 순서 화면 (누구나 봐요)
   - 순서표는 Firestore 의 show/list 에서 받아요. 공연 탭의 순서 수정에서 올리고, 공개하지 않는 공연은 ??? 로 와요.
   - 진행 담당이 "이 팀 끝났어요"를 누르면 모든 화면에 지금 팀과 다음 팀이 표시되고, 끝난 팀은 회색이 돼요.
     ??? 였던 공연은 끝나는 순간 진짜 이름이 나와요.
   - 예상 시간은 여기서 받지 않아요. 공연자만 보는 화면은 perf.js 예요.
   - 연결 설정(live-config.js)이 없으면 아무것도 하지 않아요. */
(function(){
'use strict';
var LIVE=window.LIVE,SL=window.SETLIST;
var slist=document.getElementById('slist'),notice=document.getElementById('setNotice'),vShow=document.getElementById('vShow');
if(!LIVE||!SL||!slist||!notice||!vShow) return;

var LKEY=LIVE.demo?'cny26.list.demo':'cny26.list';   /* 지난번 순서표: 인터넷이 느려도 바로 보여 줘요 */
var state=null,stops=null,userPicked=false,shown='';

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function teams(p){return SL[p]||[]}
function selPart(){var b=document.querySelector('#vShow .seg button[aria-pressed="true"]');return b?+b.dataset.part:1}
function segBtn(p){return document.querySelector('#vShow .seg button[data-part="'+p+'"]')}
/* 화면에 보일 이름: ??? 공연은 끝나서 공개됐을 때만 진짜 이름이에요 */
function face(p,i){
  var t=teams(p)[i]||{};
  if(!t.h) return t;
  var o=state&&state.open&&state.open[p+'-'+i];
  return o||{title:'???',secret:true};      /* 힌트가 될 만한 건 아무것도 안 보여 줘요 */
}
function name(p,i){return LIVE.two(face(p,i))[0]}
/* "곧 시작"과 첫 팀의 "다음"은 시작 1시간 전부터만 보여요. 며칠 전에 연습하고 처음으로 되돌려도 뜨지 않아요 */
function early(s){
  var t0=(window.SITE_START||{})[s.part],t=window.SITE_NOW?window.SITE_NOW():Date.now();
  return s.idx<0&&!!t0&&t<t0-3600e3;
}
function mine(p,i){return (window.CNY_MINE||[]).some(function(m){return m.p===p&&m.i===i})}

/* ---------- 순서표 ---------- */
function setList(l){
  var s=JSON.stringify(l&&{1:l[1],2:l[2]});
  if(s===shown) return;
  shown=s;
  SL[1]=l?l[1]:[];SL[2]=l?l[2]:[];
  try{if(l) localStorage.setItem(LKEY,s);else localStorage.removeItem(LKEY)}catch(e){}
  if(window.SITE_SHOW) window.SITE_SHOW();       /* 카드를 다시 그려요. 그러면 아래 관찰기가 꾸며요 */
}

/* ---------- 목록 위 띠: 지금 공연 중인 팀 ---------- */
var strip=document.createElement('button');
strip.type='button';strip.className='lv-strip';strip.hidden=true;
notice.parentNode.insertBefore(strip,notice.nextSibling);
function renderStrip(){
  var s=state;
  if(!s||!teams(s.part).length){strip.hidden=true;return}
  if(early(s)){strip.hidden=true;return}
  var n=teams(s.part).length,p=s.part,left,right='';
  if(s.idx<0) left='<span class="lv-pill soon">곧 시작</span><span class="lv-cur">'+p+'부 공연이 곧 시작돼요</span>';
  else if(s.idx>=n) left='<span class="lv-pill end">끝</span><span class="lv-cur">'+p+'부 공연이 끝났어요</span>';
  else{
    left='<span class="lv-pill"><i></i>지금</span><span class="lv-cur">'+(s.idx+1)+'. '+esc(name(p,s.idx))+'</span>';
    right=s.idx+1<n?'다음 '+esc(name(p,s.idx+1)):'마지막 팀이에요';
  }
  strip.innerHTML=left+(right?'<span class="lv-side">'+right+'</span>':'');
  strip.setAttribute('aria-label',strip.textContent+'. 누르면 지금 순서로 가요');
  strip.hidden=false;
}
strip.addEventListener('click',function(){
  if(!state) return;
  if(selPart()!==state.part){var b=segBtn(state.part);if(b) b.click()}
  var c=slist.querySelectorAll('.scard')[Math.max(0,Math.min(state.idx,teams(state.part).length-1))];
  if(c) c.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});

/* ---------- 카드: 지금 / 다음 / 끝남 / ??? / 내 팀 ---------- */
function decorate(){
  var p=selPart(),L=teams(p),cards=slist.querySelectorAll('.scard'),s=state;
  if(!L.length) return;                           /* 순서표가 없을 때의 빈 카드 */
  for(var i=0;i<cards.length;i++){
    var c=cards[i],t=face(p,i),d=LIVE.two(t),now=!!s&&s.part===p&&i===s.idx,next=!!s&&s.part===p&&i===s.idx+1&&!early(s),done=LIVE.isDone(s,p,i,L.length),me=mine(p,i);
    c.classList.toggle('lv-now',now);c.classList.toggle('lv-next',next);c.classList.toggle('lv-done',done);
    c.classList.toggle('lv-mine',me);c.classList.toggle('lv-secret',!!t.secret);
    var tag=now?'<span class="lv-tag now">지금</span>':next?'<span class="lv-tag next">다음</span>':'';
    if(me) tag+='<span class="lv-tag mine">내 팀</span>';
    var tt=c.querySelector('.s-title'),w=c.querySelector('.s-who'),g=c.querySelector('.s-genre'),h=tag+esc(d[0]);
    if(tt&&tt.innerHTML!==h) tt.innerHTML=h;
    if(w&&w.textContent!==d[1]) w.textContent=d[1];
    var left=!done&&window.CNY_LEFT?window.CNY_LEFT(p,i):'';   /* 공연자에게만 와요: 이 팀까지 몇 분 남았는지 (perf.js) */
    var gt=done?'끝':left||t.genre||'';            /* 끝난 팀은 색만이 아니라 글자로도 알려요 */
    if(gt&&!g){g=document.createElement('span');g.className='s-genre';c.appendChild(g)}
    if(g){if(gt){if(g.textContent!==gt) g.textContent=gt;g.classList.toggle('s-left',!!left)}else g.remove()}
    c.setAttribute('aria-label',(i+1)+'번 '+d[0]+(d[1]?', '+d[1]:'')+(now?', 지금 공연 중':next?', 다음 차례':done?', 끝남':'')+(me?', 내 팀':'')+(left?', '+left:''));
  }
}
function paint(){decorate();renderStrip()}
new MutationObserver(function(ms){if(ms.some(function(m){return m.target===slist})) paint()}).observe(slist,{childList:true});
document.addEventListener('cny:mine',paint);       /* 공연자에게는 내 팀과 남은 시간을 표시해요 (perf.js) */

/* ---------- 받기: 공연 순서 화면이 보일 때만 연결해요 ---------- */
document.addEventListener('click',function(e){if(e.isTrusted&&e.target.closest('#vShow .seg button')) userPicked=true},true);
function onState(s){
  state=s;
  /* 진행 중인 부를 따라가요. 1부·2부를 직접 고른 사람은 고른 대로 둬요 */
  if(s&&s.idx>=0&&!userPicked&&selPart()!==s.part){var b=segBtn(s.part);if(b){b.click();return}}
  paint();
}
function sync(){
  var want=!vShow.hidden&&document.visibilityState!=='hidden';
  if(want&&!stops) stops=[
    LIVE.watchList(setList,function(e){if(window.console) console.warn('공연 순서를 받지 못했어요',e)}),
    LIVE.watch(onState,function(e){if(window.console) console.warn('공연 진행 연결 실패',e);state=null;paint()})
  ];
  if(!want&&stops){stops.forEach(function(f){f()});stops=null}
}
try{var old=JSON.parse(localStorage.getItem(LKEY)||'null');if(old&&old[1]&&old[2]) setList(old)}catch(e){}
new MutationObserver(sync).observe(vShow,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',sync);
paint();
sync();
})();
