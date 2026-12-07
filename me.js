/* 내 4타임: 학번을 넣으면 4타임(14:15~15:30)에 내가 갈 활동과 장소를 보여 줘요.
   - 배정은 me-data.js 에 있어요. 학번은 넣지 않고 해시만 넣어요 (me-tools/make_me_data.py).
   - 학번은 이 휴대폰에만 저장돼요 (localStorage).
   - 주소 끝에 #me 를 붙이면 바로 열려요.
   - 미리 보기: ?me=demo 를 붙이면 가짜 배정으로 화면을 볼 수 있어요. */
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
var KEY='cny26.sid';
var DEMO=/[?&]me=demo(&|$)/.test(location.search);
var DATA=window.ME_DATA||{salt:'',map:{}};

var btn=document.getElementById('meBtn');
if(!btn) return;

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(v){return String(v||'').replace(/[\s-]/g,'')}
/* 학번 4자리: 학년 1자리, 반 1자리, 번호 2자리 (2학년 1반 5번 → 2105) */
function valid(v){return /^[1-3][1-9](0[1-9]|[1-9]\d)$/.test(v)}
function load(){try{return localStorage.getItem(KEY)||''}catch(e){return ''}}
function save(v){try{if(v) localStorage.setItem(KEY,v);else localStorage.removeItem(KEY)}catch(e){}}
function hasData(){for(var k in DATA.map) if(Object.prototype.hasOwnProperty.call(DATA.map,k)) return true;return false}

/* me-tools/make_me_data.py 와 같은 방법이어야 해요: sha256(salt + ':' + 학번) 앞 12자리 */
function hash(sid){
  if(!(window.crypto&&crypto.subtle&&window.TextEncoder)) return Promise.reject(new Error('nocrypto'));
  return crypto.subtle.digest('SHA-256',new TextEncoder().encode(DATA.salt+':'+sid)).then(function(buf){
    var a=new Uint8Array(buf),h='';
    for(var i=0;i<6;i++) h+=(a[i]<16?'0':'')+a[i].toString(16);
    return h;
  });
}
/* 결과: {act:'run'} / {pending:true} 배정표 없음 / {missing:true} 못 찾음 / {broken:true} 브라우저 문제 */
function lookup(sid){
  if(DEMO){var s=0;for(var i=0;i<sid.length;i++) s+=+sid.charAt(i);return Promise.resolve({act:ORDER[s%ORDER.length]})}
  if(!hasData()) return Promise.resolve({pending:true});
  return hash(sid).then(function(h){
    var c=DATA.map[h];
    return (c&&ACTS[c])?{act:c}:{missing:true};
  },function(){return {broken:true}});
}

/* ---------- 위쪽 버튼 ---------- */
function setBtn(r){
  var a=r&&r.act&&ACTS[r.act];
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
function askHTML(val,err){
  return shell(
    '<h2 class="me-h" id="meTitle">4타임에 내가 할 일</h2>'+
    '<p class="me-p">학번을 넣으면 내 활동과 장소가 나와요. 한 번 넣으면 이 휴대폰이 기억해요.</p>'+
    '<form class="me-form" novalidate>'+
      '<label class="me-lb" for="meSid">학번</label>'+
      '<div class="me-row"><input id="meSid" name="sid" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="예: 2105" value="'+esc(val||'')+'"'+(err?' aria-invalid="true" aria-describedby="meErr"':'')+'>'+
      '<button class="me-go" type="submit">확인</button></div>'+
      '<p class="me-err" id="meErr" role="alert">'+(err?esc(err):'')+'</p>'+
    '</form>');
}
function sidLine(sid){
  return '<div class="me-foot"><span>학번 '+esc(sid)+'</span><button type="button" class="me-edit" data-me="edit">학번 바꾸기</button></div>';
}
function resultHTML(sid,r){
  var when='<p class="me-when">4타임 <b>'+TIME+'</b></p>';
  if(r.act){
    var a=ACTS[r.act];
    return shell(when+
      '<h2 class="me-act" id="meTitle">'+esc(a.name)+'</h2>'+
      '<dl class="me-dl">'+
        '<div><dt>장소</dt><dd'+(a.place?'':' class="tbd"')+'>'+esc(a.place||'정해지면 알려 드려요')+'</dd></div>'+
        '<div><dt>모이는 시간</dt><dd'+(a.meet?'':' class="tbd"')+'>'+esc(a.meet||'정해지면 알려 드려요')+'</dd></div>'+
      '</dl>'+sidLine(sid));
  }
  if(r.pending) return shell(when+
    '<h2 class="me-h" id="meTitle">배정표가 아직 안 올라왔어요</h2>'+
    '<p class="me-p">학번을 기억해 둘게요. 배정이 올라오면 여기에 바로 나와요.</p>'+sidLine(sid));
  if(r.broken) return shell(
    '<h2 class="me-h" id="meTitle">이 브라우저에서는 찾을 수 없어요</h2>'+
    '<p class="me-p">사파리나 크롬 같은 다른 브라우저로 열어 주세요.</p>'+sidLine(sid));
  return askHTML(sid,'학번 '+sid+'의 배정을 찾지 못했어요. 학번이 맞는지 확인해 주세요.');
}

function show(html){
  dlg.innerHTML=html;
  var inp=dlg.querySelector('#meSid');
  if(inp){inp.focus();var n=inp.value.length;try{inp.setSelectionRange(n,n)}catch(e){}}
  else{var h=dlg.querySelector('#meTitle');if(h){h.setAttribute('tabindex','-1');h.focus()}}  /* 결과 제목을 먼저 읽어 줘요 */
}
function render(sid){
  if(!sid){show(askHTML(''));return}
  lookup(sid).then(function(r){setBtn(r);show(resultHTML(sid,r))});
}
function open(){
  /* 창을 먼저 열어야 학번 칸에 커서가 들어가요 */
  if(!dlg.open){
    if(dlg.showModal) dlg.showModal(); else dlg.setAttribute('open','');
  }
  render(load());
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
  if(t.dataset.me==='close') close();
  if(t.dataset.me==='edit') show(askHTML(load()));
});
dlg.addEventListener('submit',function(e){
  e.preventDefault();
  var sid=norm(dlg.querySelector('#meSid').value);
  if(!valid(sid)){show(askHTML(sid,'학번 4자리를 넣어 주세요. 2학년 1반 5번이면 2105예요.'));return}
  lookup(sid).then(function(r){
    if(r.missing){show(resultHTML(sid,r));return}  /* 못 찾으면 저장하지 않고 다시 물어봐요 */
    save(sid);setBtn(r);show(resultHTML(sid,r));
  });
});

btn.addEventListener('click',open);
window.addEventListener('hashchange',function(){if(location.hash==='#me') open()});

/* 처음: 저장된 학번이 있으면 버튼에 내 활동을 바로 보여 줘요 */
var saved=load();
if(saved) lookup(saved).then(setBtn);
btn.hidden=false;
if(location.hash==='#me') open();
})();
