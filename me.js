/* 내 4타임: 로그인한 계정(gate.js)으로 4타임(14:00~15:30)에 내가 갈 활동과 장소를 보여 줘요.
   - 예전에는 학번을 넣었는데, 그러면 다른 사람 학번으로 그 사람 배정도 볼 수 있어서 로그인으로 바꿨어요.
   - 배정은 Firestore 의 me4/<학교 이메일> 문서에 있어요. 보안 규칙이 로그인한 본인 문서만 읽게 막아요.
     올리는 곳: me-tools/upload.html (명단 파일은 저장소에 올리지 않아요)
   - 로그아웃하면 이 기기에 남긴 것도 지워져요.
   - 주소 끝에 #me 를 붙이면 바로 열려요.
   - 미리 보기: ?me=demo 를 붙이면 가짜 계정과 가짜 배정으로 화면을 볼 수 있어요.
     ?me=demo-pending (배정표 전), ?me=demo-missing (명단에 없음), ?me=demo-error (못 불러옴) 도 있어요. */
(function(){
'use strict';

/* 활동 정보: 바뀌면 여기만 고치면 돼요. 모르는 값은 null 로 둬요.
   who 인원, line 한 줄 소개, how 진행 방법 [제목, 설명], keep 꼭 지킬 것. 참가자가 알아야 할 것만 적어요(진행자용 내용은 적지 않아요). */
var ACTS={
  war:   {name:'대학전쟁',          short:'대학전쟁', place:'강당',        meet:null,
    who:'참가 53명(6팀), 참관 50명. 내가 참가인지 참관인지, 몇 팀인지는 학생회가 나눠 준 배정표에서 확인해요',
    line:'팀이 함께 머리로 겨루는 두뇌 게임이에요. 60분 동안 세 라운드를 하고, 끝났을 때 코인이 가장 많은 팀이 이겨요. 중간에 탈락하는 팀은 없어요.',
    how:[
      ['1라운드 골든벨','퍼즐 7문제를 풀고 여섯 팀이 화이트보드를 동시에 들어요. 답은 숫자나 단어 하나예요. 틀려도 감점은 없어요. 1등은 위조, 2등은 힌트 아이템을 받아요.'],
      ['2라운드 암호 해독','알파벳 네 글자를 넣으면 다른 네 글자로 바꿔 주는 기계가 있어요. 7분 동안 글자를 넣어 보며 숨은 규칙을 알아내요. 1등은 일망타진, 2등은 면제권 아이템을 받아요.'],
      ['3라운드 코드 헌트','모든 팀이 100코인으로 시작해서, 팀마다 숨긴 숫자 5개를 서로 맞혀요. “3팀 2번은 7”처럼 말해요. 맞히면 20코인을 빼앗고, 틀리면 우리 팀 숫자를 하나 공개해요. 차례는 팀마다 세 번 와요.'],
      ['위조 아이템','숫자를 공개해야 할 때 가짜 숫자를 보여 줘요. 다른 팀이 위조인 것과 원래 숫자를 모두 맞히면 30코인을 빼앗겨요.'],
      ['힌트 아이템','“3팀 2번은 7 이상인가?” 같은 질문의 답을 우리 팀만 들어요.'],
      ['일망타진 아이템','숨은 숫자가 2개 이상 남은 팀을 골라, 그 숫자를 모두 맞히면 코인의 절반을 가져와요.'],
      ['면제권 아이템','틀려도 우리 팀 숫자를 공개하지 않아요.']],
    keep:['시작할 때 휴대폰을 걷어요. 노트북, 스마트워치, 계산기도 쓸 수 없어요.','1, 2라운드에서는 다른 팀과 답을 주고받을 수 없어요.','코드 헌트에서는 협상도 거짓말도 할 수 있어요. 카드를 실제로 보여 주는 것만 안 돼요.']},
  run:   {name:'런닝맨',            short:'런닝맨',   place:'우암관 2~4층', meet:'14:00, 모이는 곳은 따로 알려 드려요',
    who:'50명. A팀과 B팀 25명씩',
    line:'우암관에 숨은 열쇠를 찾고 상대 팀의 이름표를 뜯는 팀 대결이에요. 끝났을 때 총점이 높은 팀이 이겨요.',
    how:[
      ['시간','14:00에 출석을 확인하고 이름표를 붙여요. 이어서 규칙을 듣고 15:30까지 경기해요.'],
      ['출발','A팀은 수강 1, B팀은 수강 7에서 출발해요. 우리가 출발한 교실이 상대 팀의 감옥이에요.'],
      ['열쇠 찾기','지정된 강의실 16곳에 여섯 가지 색 열쇠가 8개씩 있어요. 같은 팀끼리는 주고받을 수 있어요.'],
      ['이름표 뜯기','상대의 이름표를 뜯으면 그 사람의 열쇠를 모두 받아요. 내 이름표가 뜯기면 열쇠를 모두 주고 감옥으로 가요. A팀은 수강 7, B팀은 수강 1이에요.'],
      ['구출','팀원이 갇힌 감옥에 들어가 교탁의 종을 치면 안에 있던 우리 팀이 모두 풀려나요.'],
      ['감옥의 검은 열쇠','갇힌 사람만 찾을 수 있어요. 찾아서 바로 담당자에게 내면 하나에 1점이에요.'],
      ['감옥지기','팀마다 한 명을 뽑아요. 상대 이름표를 뜯을 수 있고 내 이름표는 뜯기지 않아요. 대신 열쇠를 찾거나 가질 수 없어요.'],
      ['점수','색마다 모은 개수를 제곱해서 더하고, 검은 열쇠 점수를 더해요. 한 색을 4개 모으면 16점이라 같은 색을 많이 모을수록 좋아요. 끝날 때 들고 있는 열쇠만 세고, 숨겨 둔 열쇠는 세지 않아요.']],
    keep:['운동화와 활동하기 편한 옷이 좋아요.','계단에서는 걸어요. 계단과 감옥 안에서는 이름표를 뜯을 수 없어요.','옷이나 몸을 잡거나 밀지 않아요. 문이나 감옥 앞을 막지 않아요.','다치거나 판정이 다르면 바로 멈추고 스태프를 불러요.']},
  sin:   {name:'신서유기 게임 모음', short:'신서유기', place:'대회의실',    meet:null,
    who:'32명. 16명씩 두 조',
    line:'훈민정음 윷놀이와 미니 게임 네 가지를 해요. 25분이 지나면 두 조가 자리를 바꿔서 모두가 다 해 봐요.',
    how:[
      ['훈민정음 윷놀이','8명씩 2팀으로 겨루고, 한 명씩 돌아가며 윷을 던져요. 영어를 쓰면 판 위의 말이 전부 처음으로 돌아가요. 이미 완주한 말은 그대로예요.'],
      ['미니 게임','4명씩 4팀으로 겨루고, 네 게임의 점수를 더해 순위를 정해요.'],
      ['아이엠 그라운드 5분','팀에서 한 명씩 나와 4명이 겨뤄요. 박자에 맞춰 이름과 숫자를 부르면, 불린 사람은 그 숫자만큼 자기 이름을 말해요.'],
      ['네 글자 게임 5분','앞 두 글자를 듣고 뒤 두 글자를 바로 외쳐요. 한 명씩 돌아가며 해요.'],
      ['시대별 노래 맞추기 7분','노래를 듣고 손을 먼저 든 사람이 답해요.'],
      ['고깔 게임 5분','고깔의 작은 구멍으로만 보면서 바닥의 종이를 찾아요. 한 명씩 나와 모두 네 판을 해요.']],
    keep:['윷놀이 중에는 한국어만 써요.','시범은 한 번만 보여 줘요. 방법을 미리 읽고 오면 좋아요.']},
  movie: {name:'영화관',            short:'영화관',   place:'시청각실',    meet:null,
    who:'',
    line:'“팀 버튼의 크리스마스 악몽”(1993)을 봐요. 상영 전까지 시청각실에 와서 팝콘과 콜라를 받고 자리에 앉아요. 팝콘은 더 받을 수 있어요. 담당자가 퍼 드려요. 휴대폰은 무음으로 해 주세요.'},
  arcade:{name:'오락실',            short:'오락실',   place:'융합과학실 등', meet:null,   /* 배정표에는 '남궁준 부스'로 적힌 활동이에요 */
    who:'45명',
    line:'비디오 게임, 보드게임, 몸으로 하는 게임을 골라서 즐기는 곳이에요.',
    how:[
      ['여는 곳','융합과학실, 소회의실, 역사관 앞 예지관 공터예요. 상상토의실도 열 수 있어요.'],
      ['날씨에 따라','아람관 위쪽 야외나 예지관과 의행관 사이 통로에서도 해요.'],
      ['비디오 게임','마리오 카트 월드, 슈퍼 마리오 파티 잼버리, 스노우 브라더스, 피카츄 배구, e스포츠'],
      ['머리 쓰는 게임','지뢰찾기, 틀린그림찾기(학교 사진), 사과 게임'],
      ['보드게임','크로키놀, 클라스크와 여러 보드게임'],
      ['몸으로 하는 게임','뽈링(대형 볼링), 두더지 게임, 농구 게임']]}
};
var ORDER=['war','run','sin','movie','arcade'];
var TIME='14:00 ~ 15:30';
var LIVE=window.LIVE,DEMO=!!(LIVE&&LIVE.demo),SCHOOL=LIVE?LIVE.school:'';   /* 로그인과 읽기는 live-core.js 를 같이 써요 */
var KEY='cny26.me';           /* 이 기기에 남기는 것: 로그인한 이메일과 내 활동 (버튼에 바로 보여 주려고) */
var DEMO_M=/[?&]me=demo-(pending|missing|error)(?:&|$)/.exec(location.search);


function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function readCache(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&o.email?o:null}catch(e){return null}}
function writeCache(o){try{if(o) localStorage.setItem(KEY,JSON.stringify(o));else localStorage.removeItem(KEY)}catch(e){}}
function emailOf(u){return String((u&&(u.email||(u.providerData&&u.providerData[0]&&u.providerData[0].email)))||'').toLowerCase()}
function isSchool(email){return email.slice(-SCHOOL.length-1)==='@'+SCHOOL}

/* ---------- 로그인과 배정 읽기 ---------- */
/* 결과: {act:'run'} / {pending:true} 배정표가 아직 없음 / {missing:true} 명단에 없음 / {error:'net'|'denied'} */

function demoMine(){
  var k=DEMO_M&&DEMO_M[1],r=k==='pending'?{pending:true}:k==='missing'?{missing:true}:k==='error'?{error:'net'}:{act:'run'};
  return new Promise(function(res){setTimeout(function(){res(r)},350)});
}
function realMine(email){
  return LIVE.read('me4/'+email).then(function(d){
    if(d&&ACTS[d.act]) return {act:d.act};
    return LIVE.read('meta/me4').then(function(m){return m?{missing:true}:{pending:true}});
  }).catch(function(e){return {error:e&&e.code==='permission-denied'?'denied':'net'}});
}
var B=LIVE?{watch:LIVE.onUser,signOut:LIVE.signOut,mine:DEMO?demoMine:realMine}:null;

/* ---------- 상태 ---------- */
var S={
  known:false,     /* 로그인 여부를 확인했나 */
  email:'',        /* 로그인한 학교 이메일 */
  res:null,        /* 배정 결과 */
  fail:false       /* 인터넷이 끊겨 확인하지 못했나 */
};
var cache=DEMO?null:readCache();
var watching=false;

function start(){
  if(watching||!B) return;
  watching=true;
  B.watch(function(u){
    var email=emailOf(u);
    if(u&&!isSchool(email)) return;                /* 학교 계정이 아니면 gate.js 가 내보내요 */
    S.known=true;S.fail=false;
    if(!u){
      S.email='';S.res=null;
      if(cache){cache=null;writeCache(null)}
      setMine(null);render();return;
    }
    S.email=email;
    if(cache&&cache.email===email&&cache.act) S.res={act:cache.act};   /* 기억해 둔 걸 먼저 보여 주고 */
    else S.res=null;
    render();
    refresh();                                                          /* 최신 배정으로 바꿔요 */
  },function(){
    /* 로그인 도구를 못 불러왔어요 (인터넷 끊김). 로그아웃하지 않고 기억해 둔 걸 보여 줘요. */
    watching=false;S.known=true;S.fail=true;
    if(cache){S.email=cache.email;S.res=cache.act?{act:cache.act}:{error:'net'}}
    render();
  });
}
function refresh(){
  var email=S.email;
  if(!email) return;
  B.mine(email).then(function(r){
    if(S.email!==email) return;
    if(r.error&&S.res&&S.res.act) return;          /* 잠깐 끊겼으면 기억해 둔 걸 그대로 둬요 */
    S.res=r;
    if(r.act){cache={email:email,act:r.act};if(!DEMO) writeCache(cache)}
    else if(!r.error){cache={email:email};if(!DEMO) writeCache(cache)}
    setMine(r.act||null);render();
  });
}

/* 내 활동이 바뀌면 'cny:me4' 이벤트를 보내요. 하루 일정과 지도의 4타임이 window.ME4 로 읽어 가요 */
var mineAct=null;
function setMine(act){
  act=act&&ACTS[act]?act:null;
  if(mineAct===act) return;
  mineAct=act;document.dispatchEvent(new CustomEvent('cny:me4'));
}

/* ---------- 창 ---------- */
var dlg=document.createElement('dialog');
dlg.className='me-dlg';
dlg.setAttribute('aria-labelledby','meTitle');
document.body.appendChild(dlg);

function shell(inner){
  return '<button class="me-x" type="button" data-me="close" aria-label="닫기">✕</button>'+
    (DEMO?'<p class="me-demo">미리 보기예요. 실제 배정이 아니에요.</p>':'')+inner;
}
var WHEN='<p class="me-when">4타임 <b>'+TIME+'</b></p>';

/* 로그인 안 한 사람에게: 배정 대신 로그인 버튼 */
function loginHTML(){
  return shell(WHEN+
    '<h2 class="me-h" id="meTitle">내가 갈 활동을 보려면 로그인해 주세요</h2>'+
    '<div class="me-actions"><button class="me-alt" type="button" data-me="login">학교 계정으로 로그인</button></div>');
}
function waitHTML(){
  return shell(WHEN+
    '<h2 class="me-h" id="meTitle">내 배정을 찾고 있어요</h2>'+
    '<div class="me-wait" aria-hidden="true"><i></i><i></i></div>');
}
/* 로그아웃은 배정을 못 찾았을 때만 보여요. 다른 학교 계정으로 들어온 사람이 계정을 바꿀 수 있게요 */
function footHTML(){
  return '<div class="me-foot"><span class="me-who">'+esc(DEMO?'미리 보기 계정':(S.email||(cache&&cache.email)||''))+'</span>'+
    '<button type="button" class="me-edit" data-me="out">로그아웃</button></div>';
}
/* 활동 설명: 내 4타임 카드와 활동 목록(index.html)이 같이 써요 */
function infoHTML(a){
  return '<div class="ac">'+(a.who?'<p class="ac-w"><b>인원</b>'+esc(a.who)+'</p>':'')+
    (a.how?'<dl class="ac-h">'+a.how.map(function(x){return '<div><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl>':'')+
    (a.keep?'<div class="ac-k"><b>꼭 지켜요</b><ul>'+a.keep.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':'')+'</div>';
}
/* 활동 목록 한 줄: 접혀 있으면 이름과 장소만, 누르면 소개와 진행 방법이 펼쳐져요. 펼친 것은 다시 그려도 그대로예요 */
var opened={};
/* 활동 그림: img/four-<활동 키>.webp (4:3) */
function picHTML(k){return '<img class="ac-img" src="img/four-'+k+'.webp" width="960" height="720" alt="'+esc(ACTS[k].name)+' 그림" loading="lazy" decoding="async">'}
function rowHTML(k,mine){
  var a=ACTS[k],top='<b class="ac-t">'+esc(a.name)+'</b>'+(a.place?'<span class="ac-p">'+esc(a.place)+'</span>':'');
  if(!a.line&&!a.how) return '<div class="f4-row ac-one'+(mine?' mine':'')+'">'+top+'</div>';
  return '<details class="f4-row ac-d'+(mine?' mine':'')+'" data-ac="'+k+'"'+(opened[k]?' open':'')+'><summary class="ac-one">'+top+'</summary>'+picHTML(k)+(a.line?'<p class="ac-lead">'+esc(a.line)+'</p>':'')+(a.how?infoHTML(a):'')+'</details>';
}
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.ac) opened[d.dataset.ac]=d.open},true);

function resultHTML(r){
  if(r.act){
    var a=ACTS[r.act];
    return shell(WHEN+
      '<h2 class="me-act" id="meTitle">'+esc(a.name)+'</h2>'+picHTML(r.act)+
      (a.place||a.meet?'<dl class="me-dl">'+
        (a.place?'<div><dt>장소</dt><dd>'+esc(a.place)+'</dd></div>':'')+
        (a.meet?'<div><dt>모이는 시간</dt><dd>'+esc(a.meet)+'</dd></div>':'')+
      '</dl>':'')+(a.line?'<p class="ac-lead">'+esc(a.line)+'</p>':'')+(a.how?infoHTML(a):''));
  }
  if(r.pending) return shell(WHEN+
    '<h2 class="me-h" id="meTitle">배정표가 아직 안 올라왔어요</h2>'+
    '<p class="me-p">올라오면 여기에 바로 나와요.</p>');
  if(r.missing) return shell(WHEN+
    '<h2 class="me-h" id="meTitle">배정 명단에 내 계정이 없어요</h2>'+
    '<p class="me-p">학생회에 물어봐 주세요. 다른 학교 계정으로 들어왔다면 로그아웃하고 다시 로그인해 주세요.</p>'+footHTML());
  return shell(WHEN+
    '<h2 class="me-h" id="meTitle">배정을 불러오지 못했어요</h2>'+
    '<p class="me-p">'+(r.error==='denied'?'이 계정으로는 배정을 볼 수 없어요. 로그아웃하고 학교 계정으로 다시 로그인해 주세요.':'인터넷 연결을 확인하고 다시 불러와 주세요.')+'</p>'+
    '<div class="me-actions"><button class="me-alt" type="button" data-me="retry">다시 불러오기</button></div>'+footHTML());
}

function current(){
  if(document.documentElement.classList.contains('anon')) return loginHTML();
  if(!S.known){
    if(cache&&cache.act) return resultHTML({act:cache.act});   /* 자동 로그인: 기억해 둔 배정을 바로 보여 줘요 */
    return waitHTML();
  }
  if(!S.email) return S.fail?resultHTML({error:'net'}):waitHTML();
  return S.res?resultHTML(S.res):waitHTML();
}
var lastView='';
/* 4타임 탭(index.html 의 #me4In)에도 같은 내용을 닫기 버튼 없이 그려요 */
function paintInline(){
  var el=document.getElementById('me4In');if(!el) return;
  var h=current().replace(/<button class="me-x"[^>]*>[^<]*<\/button>/,'').replace('id="meTitle"','id="meTitleT"');
  if(el.innerHTML!==h) el.innerHTML=h;
}
function render(){
  paintInline();
  if(!dlg.open) return;
  var html=current();
  if(html===lastView) return;
  lastView=html;
  dlg.innerHTML=html;
  var h=dlg.querySelector('#meTitle');
  if(h){h.setAttribute('tabindex','-1');h.focus()}            /* 제목을 먼저 읽어 줘요 */
}

function signOut(){
  cache=null;writeCache(null);
  S.email='';S.res=null;
  setMine(null);close();paintInline();
  B.signOut().catch(function(){});
}

function open(){
  if(document.documentElement.classList.contains('gated')) return;   /* 아직 로그인 전이에요. 로그인하면 열려요 */
  if(!dlg.open){
    if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  }
  lastView='';
  start();
  render();
}
function close(){
  if(dlg.close) dlg.close(); else dlg.removeAttribute('open');
}

dlg.addEventListener('close',function(){
  if(location.hash==='#me') history.replaceState(null,'',location.pathname+location.search);
});
dlg.addEventListener('click',function(e){
  if(e.target===dlg){close();return}            /* 바깥 어두운 곳을 누르면 닫혀요 */
  var t=e.target.closest('[data-me]');if(!t) return;
  var k=t.getAttribute('data-me');
  if(k==='close') close();
  else if(k==='out') signOut();
  else if(k==='login') login();
  else if(k==='retry'){S.res=null;render();if(watching) refresh();else start()}
});
function login(){document.getElementById('loginB').click()}

var inl=document.getElementById('me4In');
if(inl) inl.addEventListener('click',function(e){
  var t=e.target.closest('[data-me]');if(!t) return;
  var k=t.getAttribute('data-me');
  if(k==='out') signOut();
  else if(k==='login') login();
  else if(k==='retry'){S.res=null;render();if(watching) refresh();else start()}
});
function byHash(){if(location.hash==='#me') open()}
window.addEventListener('hashchange',byHash);
document.addEventListener('cny:in',byHash);          /* 로그인을 마쳤을 때 (gate.js) */

window.ME4={acts:ACTS,order:ORDER,row:rowHTML,time:TIME,demo:DEMO,
  mine:function(){return mineAct},           /* 내 활동 키 ('run' 같은 것) 또는 null */
  paint:paintInline,
  open:open};
/* 처음: 사이트에 들어올 때 로그인한 계정으로 바로 확인해서 내 활동을 알려 줘요 */
if(cache&&cache.act) setMine(cache.act);
start();
paintInline();
byHash();
try{document.dispatchEvent(new CustomEvent('cny:me4'))}catch(e){}   /* 사이트에 ME4 가 생겼다고 알려요 */
})();
