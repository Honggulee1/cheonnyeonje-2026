/* 내 4타임: 사이트에 들어올 때 로그인한 계정(gate.js)으로 4타임(14:15~15:30)에 내가 갈 활동과 장소를 보여 줘요.
   - 예전에는 학번을 넣었는데, 그러면 다른 사람 학번으로 그 사람 배정도 볼 수 있어서 로그인으로 바꿨어요.
   - 배정은 Firestore 의 me4/<학교 이메일> 문서에 있어요. 보안 규칙이 로그인한 본인 문서만 읽게 막아요.
     올리는 곳: me-tools/upload.html (명단 파일은 저장소에 올리지 않아요)
   - 로그아웃하면 이 기기에 남긴 것도 지워져요.
   - 주소 끝에 #me 를 붙이면 바로 열려요.
   - 미리 보기: ?me=demo 를 붙이면 가짜 계정과 가짜 배정으로 화면을 볼 수 있어요.
     ?me=demo-pending (배정표 전), ?me=demo-missing (명단에 없음), ?me=demo-error (못 불러옴) 도 있어요. */
(function(){
'use strict';

/* 활동 정보: 장소나 모이는 시간이 정해지면 여기만 고치면 돼요. 모르는 값은 null 로 둬요. */
var ACTS={
  war:   {name:'대학전쟁',          short:'대학전쟁', place:'강당',        meet:null},
  run:   {name:'런닝맨',            short:'런닝맨',   place:'우암관 2~4층', meet:null},
  sin:   {name:'신서유기 게임 모음', short:'신서유기', place:'대회의실',    meet:null},
  movie: {name:'영화관',            short:'영화관',   place:'시청각실',    meet:null},
  arcade:{name:'남궁준 부스',       short:'남궁준 부스', place:null,        meet:null}
};
var ORDER=['war','run','sin','movie','arcade'];
var TIME='14:15 ~ 15:30';
var V='10.14.1', BASE='https://www.gstatic.com/firebasejs/'+V+'/';   /* live-core.js 와 같은 판이어야 같은 로그인을 나눠 써요 */
var CFG=window.ME_CONFIG||{};
var SCHOOL=String(CFG.school||'sshs.hs.kr').toLowerCase();
var KEY='cny26.me';           /* 이 기기에 남기는 것: 로그인한 이메일과 내 활동 (버튼에 바로 보여 주려고) */
var DEMO_M=/[?&]me=demo-(pending|missing|error)(?:&|$)/.exec(location.search);
var LIVE=window.LIVE,DEMO=!!(LIVE&&LIVE.demo);

var btn=document.getElementById('meBtn');
if(!btn) return;
try{localStorage.removeItem('cny26.sid')}catch(e){}   /* 예전 학번 방식이 남긴 값 */

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function readCache(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');return o&&o.email?o:null}catch(e){return null}}
function writeCache(o){try{if(o) localStorage.setItem(KEY,JSON.stringify(o));else localStorage.removeItem(KEY)}catch(e){}}
function emailOf(u){return String((u&&(u.email||(u.providerData&&u.providerData[0]&&u.providerData[0].email)))||'').toLowerCase()}
function isSchool(email){return email.slice(-SCHOOL.length-1)==='@'+SCHOOL}

/* ---------- 로그인과 배정 읽기 ---------- */
/* 결과: {act:'run'} / {pending:true} 배정표가 아직 없음 / {missing:true} 명단에 없음 / {error:'net'|'denied'} */

function demoBackend(){
  return {
    watch:LIVE.onUser,signOut:LIVE.signOut,
    mine:function(){
      var k=DEMO_M&&DEMO_M[1],r=k==='pending'?{pending:true}:k==='missing'?{missing:true}:k==='error'?{error:'net'}:{act:'run'};
      return new Promise(function(res){setTimeout(function(){res(r)},350)});
    }
  };
}

function fbBackend(){
  var p=null,now=null;
  function load(){
    if(!p) p=Promise.all([
      import(BASE+'firebase-app.js'),
      import(BASE+'firebase-auth.js'),
      import(BASE+'firebase-firestore.js')
    ]).then(function(m){
      var A=m[0];
      /* 공연 진행(live-core.js)이 먼저 켰으면 그 연결을 같이 써요 */
      var app=A.getApps().length?A.getApp():A.initializeApp(CFG.firebase);
      now={a:m[1],fs:m[2],auth:m[1].getAuth(app),db:m[2].getFirestore(app)};
      return now;
    },function(e){p=null;throw e});     /* 인터넷이 끊겨 못 불러왔으면 다음에 다시 시도해요 */
    return p;
  }
  return {
    watch:function(cb,onFail){load().then(function(o){o.a.onAuthStateChanged(o.auth,cb)},onFail)},
    signOut:function(){return load().then(function(o){return o.a.signOut(o.auth)})},
    mine:function(email){
      return load().then(function(o){
        return Promise.all([
          o.fs.getDoc(o.fs.doc(o.db,'me4',email)),
          o.fs.getDoc(o.fs.doc(o.db,'meta','me4'))
        ]).then(function(r){
          var d=r[0].exists()?r[0].data():null;
          if(d&&ACTS[d.act]) return {act:d.act};
          return r[1].exists()?{missing:true}:{pending:true};
        });
      }).catch(function(e){
        return {error:(e&&e.code==='permission-denied')?'denied':'net'};
      });
    }
  };
}

var B=DEMO?demoBackend():(CFG.firebase&&CFG.firebase.apiKey?fbBackend():null);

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
      setBtn(null);if(dlg.open) close();return;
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
    setBtn(r.act||null);render();
  });
}

/* ---------- 위쪽 버튼 ---------- */
function setBtn(act){
  var a=act&&ACTS[act];
  btn.classList.toggle('has',!!a);
  btn.innerHTML=a?'<small>내 4타임</small><b>'+esc(a.short)+'</b>':'내 4타임';
  btn.setAttribute('aria-label',a?'내 4타임: '+a.name:'내 4타임 보기');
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

function waitHTML(){
  return shell(WHEN+
    '<h2 class="me-h" id="meTitle">내 배정을 찾고 있어요</h2>'+
    '<div class="me-wait" aria-hidden="true"><i></i><i></i></div>');
}
function footHTML(){
  return '<div class="me-foot"><span class="me-who">'+esc(DEMO?'미리 보기 계정':(S.email||(cache&&cache.email)||''))+'</span>'+
    '<button type="button" class="me-edit" data-me="out">로그아웃</button></div>';
}
function resultHTML(r){
  if(r.act){
    var a=ACTS[r.act];
    return shell(WHEN+
      '<h2 class="me-act" id="meTitle">'+esc(a.name)+'</h2>'+
      '<dl class="me-dl">'+
        '<div><dt>장소</dt><dd'+(a.place?'':' class="tbd"')+'>'+esc(a.place||'정해지면 알려 드려요')+'</dd></div>'+
        '<div><dt>모이는 시간</dt><dd'+(a.meet?'':' class="tbd"')+'>'+esc(a.meet||'정해지면 알려 드려요')+'</dd></div>'+
      '</dl>'+footHTML());
  }
  if(r.pending) return shell(WHEN+
    '<h2 class="me-h" id="meTitle">배정표가 아직 안 올라왔어요</h2>'+
    '<p class="me-p">올라오면 여기에 바로 나와요.</p>'+footHTML());
  if(r.missing) return shell(WHEN+
    '<h2 class="me-h" id="meTitle">배정 명단에 내 계정이 없어요</h2>'+
    '<p class="me-p">학생회에 물어봐 주세요. 다른 학교 계정으로 들어왔다면 로그아웃하고 다시 로그인해 주세요.</p>'+footHTML());
  return shell(WHEN+
    '<h2 class="me-h" id="meTitle">배정을 불러오지 못했어요</h2>'+
    '<p class="me-p">'+(r.error==='denied'?'이 계정으로는 배정을 볼 수 없어요. 로그아웃하고 학교 계정으로 다시 로그인해 주세요.':'인터넷 연결을 확인하고 다시 불러와 주세요.')+'</p>'+
    '<div class="me-actions"><button class="me-alt" type="button" data-me="retry">다시 불러오기</button></div>'+footHTML());
}

function current(){
  if(!B) return shell(WHEN+'<h2 class="me-h" id="meTitle">내 4타임을 준비하고 있어요</h2><p class="me-p">곧 열려요.</p>');
  if(!S.known){
    if(cache&&cache.act) return resultHTML({act:cache.act});   /* 자동 로그인: 기억해 둔 배정을 바로 보여 줘요 */
    return waitHTML();
  }
  if(!S.email) return S.fail?resultHTML({error:'net'}):waitHTML();
  return S.res?resultHTML(S.res):waitHTML();
}
var lastView='';
function render(){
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
  setBtn(null);close();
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
  btn.focus();
});
dlg.addEventListener('click',function(e){
  if(e.target===dlg){close();return}            /* 바깥 어두운 곳을 누르면 닫혀요 */
  var t=e.target.closest('[data-me]');if(!t) return;
  var k=t.getAttribute('data-me');
  if(k==='close') close();
  else if(k==='out') signOut();
  else if(k==='retry'){S.res=null;render();if(watching) refresh();else start()}
});

btn.addEventListener('click',open);
function byHash(){if(location.hash==='#me') open()}
window.addEventListener('hashchange',byHash);
document.addEventListener('cny:in',byHash);          /* 로그인을 마쳤을 때 (gate.js) */

/* 처음: 사이트에 들어올 때 로그인한 계정으로 바로 확인해서 버튼에 내 활동을 보여 줘요 */
if(cache&&cache.act) setBtn(cache.act);
start();
btn.hidden=false;
byHash();
})();
