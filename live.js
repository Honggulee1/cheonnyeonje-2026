/* 공연 진행 표시 (공연 순서 화면)
   - 무대 담당이 admin.html 에서 "이 팀 끝났어요"를 누르면, 모든 화면의 공연 순서에 지금 팀과 다음 팀이 표시돼요.
   - 공연하는 사람은 목록에서 내 팀을 눌러 정해 두면, 내 차례까지 남은 팀 수가 떠요 (이 휴대폰에만 저장).
   - 연결 설정(live-config.js)이 없으면 아무것도 하지 않아요. */
(function(){
'use strict';
var LIVE=window.LIVE,SL=window.SETLIST;
var slist=document.getElementById('slist'),notice=document.getElementById('setNotice'),vShow=document.getElementById('vShow');
if(!LIVE||!SL||!slist||!notice||!vShow) return;

var MKEY='cny26.myteam';
var state=null,stop=null,userPicked=false,dlgFor=null;

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function teams(p){return SL[p]||[]}
function selPart(){var b=document.querySelector('.seg button[aria-pressed="true"]');return b?+b.dataset.part:1}
function segBtn(p){return document.querySelector('.seg button[data-part="'+p+'"]')}
function key(t){return (t.who||'')+'|'+(t.title||'')}
function name(t){return t.who||t.title||''}

/* 내 팀: 순서가 바뀌어도 찾을 수 있게 팀 이름과 제목으로 기억해요 */
function myTeam(){
  try{
    var m=JSON.parse(localStorage.getItem(MKEY));if(!m) return null;
    var L=teams(m.part);
    for(var i=0;i<L.length;i++) if(key(L[i])===m.key) return {part:m.part,i:i};
  }catch(e){}
  return null;
}
function setMy(p,i){try{if(p) localStorage.setItem(MKEY,JSON.stringify({part:p,key:key(teams(p)[i])}));else localStorage.removeItem(MKEY)}catch(e){}}

/* 내 팀 기준 문장: 없으면 '' */
function myLine(p,idx){
  var m=myTeam();
  if(!m||m.part!==p) return '';
  if(idx>=teams(p).length||m.i<idx) return '';
  if(m.i===idx) return '지금 내 차례예요';
  if(m.i===idx+1) return '다음이 내 차례예요';
  if(idx<0) return '내 팀은 '+(m.i+1)+'번째예요';
  return '내 차례까지 '+(m.i-idx)+'팀 남았어요';
}

/* ---------- 목록 위 띠: 지금 공연 중인 팀 ---------- */
var strip=document.createElement('button');
strip.type='button';strip.className='lv-strip';strip.hidden=true;
notice.parentNode.insertBefore(strip,notice.nextSibling);

function renderStrip(){
  var s=state;
  if(!s||!teams(s.part).length){strip.hidden=true;return}
  var L=teams(s.part),n=L.length,p=s.part,mine=myLine(p,s.idx),left,right='';
  strip.classList.toggle('mine-now',mine==='지금 내 차례예요'||mine==='다음이 내 차례예요');
  if(s.idx<0){
    left='<span class="lv-pill soon">곧 시작</span><span class="lv-cur">'+p+'부 공연이 곧 시작돼요</span>';
    right=mine;
  }else if(s.idx>=n){
    left='<span class="lv-pill end">끝</span><span class="lv-cur">'+p+'부 공연이 끝났어요</span>';
  }else{
    left='<span class="lv-pill"><i></i>지금</span><span class="lv-cur">'+(s.idx+1)+'. '+esc(name(L[s.idx]))+'</span>';
    right=mine||(s.idx+1<n?'다음 '+esc(name(L[s.idx+1])):'마지막 팀이에요');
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

/* ---------- 카드: 지금 / 다음 / 끝남 / 내 팀 ---------- */
function decorate(){
  var p=selPart(),L=teams(p),cards=slist.querySelectorAll('.scard'),m=myTeam(),s=state;
  for(var i=0;i<cards.length;i++){
    var c=cards[i];
    c.classList.remove('lv-now','lv-next','lv-done','lv-mine');
    var old=c.querySelectorAll('.lv-tag');for(var k=0;k<old.length;k++) old[k].remove();
    if(!L.length) continue;                       /* 명단이 없을 때의 빈 카드 */
    c.classList.add('lv-tap');c.tabIndex=0;c.setAttribute('role','button');c.dataset.i=i;
    var now=false,next=false,done=false;
    if(s&&s.part===p){now=i===s.idx;next=i===s.idx+1;done=i<s.idx||s.idx>=L.length}
    else if(s&&s.part>p) done=true;               /* 2부 중이면 1부는 끝났어요 */
    var mine=!!(m&&m.part===p&&m.i===i);
    c.classList.toggle('lv-now',now);c.classList.toggle('lv-next',next);c.classList.toggle('lv-done',done);c.classList.toggle('lv-mine',mine);
    var tag=now?'<span class="lv-tag now">지금</span>':next?'<span class="lv-tag next">다음</span>':'';
    if(mine) tag+='<span class="lv-tag mine">내 팀</span>';
    var t=c.querySelector('.s-title');
    if(tag&&t) t.insertAdjacentHTML('afterbegin',tag);
    c.setAttribute('aria-label',(i+1)+'번 '+name(L[i])+(now?', 지금 공연 중':next?', 다음 차례':done?', 끝남':'')+(mine?', 내 팀':''));
  }
}
new MutationObserver(function(){decorate();renderStrip()}).observe(slist,{childList:true});

/* ---------- 카드를 누르면: 내 팀으로 정하기 ---------- */
var dlg=document.createElement('dialog');
dlg.className='lv-dlg';dlg.setAttribute('aria-labelledby','lvTitle');
document.body.appendChild(dlg);
function openTeam(p,i){
  var t=teams(p)[i];if(!t) return;
  var m=myTeam(),mine=!!(m&&m.part===p&&m.i===i),st='';
  if(state&&state.part===p){
    if(i===state.idx) st='지금 공연 중이에요';
    else if(i<state.idx||state.idx>=teams(p).length) st='공연이 끝났어요';
    else if(state.idx>=0) st=(i===state.idx+1?'다음 차례예요':'앞으로 '+(i-state.idx)+'팀 남았어요');
  }
  dlgFor={p:p,i:i};
  dlg.innerHTML='<button class="lv-x" type="button" data-lv="close" aria-label="닫기">✕</button>'+
    '<p class="lv-dno">'+p+'부 '+(i+1)+'번째</p>'+
    '<h2 class="lv-dt" id="lvTitle" tabindex="-1">'+esc(t.title||t.who||'')+'</h2>'+
    (t.title&&t.who?'<p class="lv-dw">'+esc(t.who)+'</p>':'')+
    (st?'<p class="lv-dst">'+st+'</p>':'')+
    '<button class="lv-mybtn'+(mine?' on':'')+'" type="button" data-lv="mine">'+(mine?'내 팀에서 빼기':'내 팀으로 정하기')+'</button>'+
    '<p class="lv-dhint">'+(mine?'공연 순서 위에 내 차례까지 남은 팀 수가 떠요.':'공연하는 팀이라면 내 팀으로 정해 두세요. 내 차례까지 남은 팀 수를 알려 드려요.')+'</p>';
  if(!dlg.open){if(dlg.showModal) dlg.showModal();else dlg.setAttribute('open','')}
  dlg.querySelector('#lvTitle').focus();
}
function closeDlg(){if(dlg.close) dlg.close();else dlg.removeAttribute('open')}
dlg.addEventListener('click',function(e){
  if(e.target===dlg){closeDlg();return}
  var b=e.target.closest('[data-lv]');if(!b) return;
  if(b.dataset.lv==='close') closeDlg();
  if(b.dataset.lv==='mine'&&dlgFor){
    var m=myTeam(),mine=!!(m&&m.part===dlgFor.p&&m.i===dlgFor.i);
    setMy(mine?0:dlgFor.p,dlgFor.i);
    decorate();renderStrip();closeDlg();
  }
});
slist.addEventListener('click',function(e){var c=e.target.closest('.scard.lv-tap');if(c) openTeam(selPart(),+c.dataset.i)});
slist.addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' ') return;
  var c=e.target.closest('.scard.lv-tap');if(!c) return;
  e.preventDefault();openTeam(selPart(),+c.dataset.i);
});

/* ---------- 상태 받기: 공연 순서 화면이 보일 때만 연결해요 ---------- */
document.addEventListener('click',function(e){if(e.isTrusted&&e.target.closest('.seg button')) userPicked=true},true);
function onState(s){
  state=s;
  /* 진행 중인 부를 따라가요. 1부·2부를 직접 고른 사람은 고른 대로 둬요 */
  if(s&&s.idx>=0&&!userPicked&&selPart()!==s.part){var b=segBtn(s.part);if(b){b.click();return}}
  decorate();renderStrip();
}
function sync(){
  var want=!vShow.hidden&&document.visibilityState!=='hidden';
  if(want&&!stop) stop=LIVE.watch(onState,function(e){if(window.console) console.warn('공연 진행 연결 실패',e);state=null;decorate();renderStrip()});
  if(!want&&stop){stop();stop=null}
}
new MutationObserver(sync).observe(vShow,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',sync);
decorate();
sync();
})();
