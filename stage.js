/* 공연 진행, 담당자, 순서표: 공연 탭(perf.js)에서 진행 권한이 있는 계정에만 불러와요.
   - 진행 담당(stage): 진행만.  관리자(admin): 진행, 순서표.  모든 권한(owner): 담당자까지.
   - 화면에 보이는 버튼을 숨겨도 막는 건 Firestore 규칙(firestore.rules)이에요. */
(function(){
'use strict';
var LIVE=window.LIVE,app=null,hook=null,toastEl=document.createElement('div');
toastEl.className='sg-toast';toastEl.setAttribute('role','status');toastEl.hidden=true;document.body.appendChild(toastEl);
var user=null,role=null,page='',state=null,list=null,names=null,times=null,staff=null,asks=null;
var script=null,at=null,atKey='',local=readLocal();   /* 대본, 지금 펼친 대본 자리, 이 휴대폰에만 있는 대본 */
var view=null,busy=false,toastT=null,offs=[],got={};

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(t,err){
  toastEl.textContent=t;toastEl.classList.toggle('sg-err',!!err);toastEl.hidden=false;
  clearTimeout(toastT);toastT=setTimeout(function(){toastEl.hidden=true},err?5000:2200);
}
function why(e){return e&&/permission/i.test(e.code||e.message||'')?'이 계정에는 권한이 없어요':'반영하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요'}

function teams(p){return list&&list[p]||[]}
function team(p,i){var t=teams(p)[i];if(!t) return null;return t.h?(names&&names[p+'-'+i]||{title:'이름이 없는 공연'}):t}
function secret(p,i){var t=teams(p)[i];return !!(t&&t.h)}
function name(p,i){return LIVE.two(team(p,i))[0]}
function canEdit(){return role==='owner'||role==='admin'}
/* 보고 있는 부의 지금 순서: -1 시작 전, 팀 수 이상이면 끝 */
function curOf(p){
  if(!state) return -1;
  if(state.part===p) return state.idx;
  return state.part>p?teams(p).length:-1;
}

/* ---------- 탭: 권한에 따라 달라요. 그리는 건 perf.js 가 해요 ---------- */
function tabs(){
  var T=[['run','진행']];
  if(role==='owner') T.push(['staff','담당자',asks&&asks.length]);
  return T;
}
function render(){
  if(!role||!app) return;
  hook.changed();
  if(!page) return;   /* 내 공연을 보고 있어요 */
  var keep=document.activeElement&&document.activeElement.id,h=page==='staff'?staffHTML():runHTML();
  if(LIVE.demo) h='<p class="sg-demo">미리 보기예요. 이 브라우저 안에서만 바뀌어요.</p>'+h;
  if(app.innerHTML!==h) app.innerHTML=h;
  if(keep&&document.getElementById(keep)&&document.activeElement.id!==keep) document.getElementById(keep).focus();
}

/* ---------- 진행자 대본 ----------
   팀마다 그 팀을 부르기 전에 읽을 말이 하나씩, 부마다 끝인사가 하나 있어요.
   자리는 순서 번호가 아니라 곡 이름으로 기억해서, 순서가 바뀌어도 대본이 그 팀을 따라가요.
   저장 권한이 없는 계정이 쓴 대본은 그 휴대폰에만 남겨요. */
function readLocal(){try{return JSON.parse(localStorage.getItem('cny26.script')||'{}')||{}}catch(e){return {}}}
function setLocal(k,v){
  if(v) local[k]=v;else delete local[k];
  try{localStorage.setItem('cny26.script',JSON.stringify(local));return true}catch(e){return false}
}
function slotKey(p,i){return p+':'+(i<teams(p).length?name(p,i):'끝인사')}
function slotName(p,i){return i<teams(p).length?(i+1)+'번 '+name(p,i)+' 부르기 전':p+'부 끝인사'}
function textOf(k){return local[k]||script&&script[k]||''}
function scriptHTML(p,c){
  var n=teams(p).length,k=p+'/'+c;
  if(atKey!==k){atKey=k;at=Math.min(Math.max(c,0),n)}      /* 순서가 넘어가면 그 팀 대본으로 가요 */
  var key=slotKey(p,at),t=textOf(key);
  return '<section class="sg-sc"><div class="sg-sch"><h3>대본</h3><button class="sg-btn2" id="sg-sprev" type="button"'+(at<1?' disabled':'')+'>이전</button><button class="sg-btn2" id="sg-snext" type="button"'+(at>=n?' disabled':'')+'>다음</button></div>'+
    '<p class="sg-scn">'+esc(slotName(p,at))+'</p>'+
    (t?'<div class="sg-sct">'+esc(t)+'</div>':'<p class="sg-hint">아직 대본이 없어요.</p>')+
    (local[key]?'<p class="sg-scl">이 휴대폰에만 저장돼 있어요.</p>':'')+
    '<button class="sg-btn2 sg-sce" id="sg-sedit" type="button">'+(t?'대본 고치기':'대본 쓰기')+'</button></section>';
}
/* 쓰는 창은 화면 밖에 따로 둬요. 쓰는 동안 순서가 넘어가 화면이 다시 그려져도 글이 지워지지 않아요 */
var dlg=document.createElement('dialog'),edit=null;
dlg.className='sg sg-dlg';dlg.setAttribute('aria-labelledby','sg-dt');document.body.appendChild(dlg);
function openEdit(p,i){
  edit={key:slotKey(p,i),was:textOf(slotKey(p,i))};
  dlg.innerHTML='<form><h2 id="sg-dt">'+esc(slotName(p,i))+'</h2><textarea id="sg-ta" maxlength="5000" aria-labelledby="sg-dt" placeholder="무대에서 읽을 말을 써 주세요"></textarea><div class="sg-row"><button class="sg-btn2" type="button" id="sg-dx">취소</button><button class="sg-btn2 sg-ok" type="submit" id="sg-ds">저장</button></div></form>';
  dlg.querySelector('textarea').value=edit.was;
  if(dlg.showModal) dlg.showModal();else dlg.setAttribute('open','');
  dlg.querySelector('textarea').focus();
}
function closeEdit(ask){
  if(ask&&edit&&dlg.querySelector('textarea').value.trim()!==edit.was&&!confirm('저장하지 않고 닫을까요?')) return;
  edit=null;if(dlg.close) dlg.close();else dlg.removeAttribute('open');
}
dlg.addEventListener('cancel',function(e){e.preventDefault();closeEdit(true)});
dlg.addEventListener('click',function(e){if(e.target.id==='sg-dx') closeEdit(true)});
dlg.addEventListener('submit',function(e){
  e.preventDefault();if(!edit) return;
  var k=edit.key,v=dlg.querySelector('textarea').value.trim(),b=dlg.querySelector('#sg-ds');b.disabled=true;
  LIVE.saveScript(k,v).then(function(){
    setLocal(k,'');if(script) script[k]=v;closeEdit();toast('대본을 저장했어요');render();
  },function(err){
    b.disabled=false;
    if(!/permission/i.test(err&&(err.code||err.message)||'')||!setLocal(k,v)){toast('저장하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요',true);return}
    closeEdit();toast('이 휴대폰에만 저장했어요');render();
  });
});

/* ---------- 진행 ---------- */
function runHTML(){
  if(!got.list||!got.state||!got.names) return '<div class="sg-msg"><h2>불러오는 중이에요</h2></div>';
  if(view==null) view=state?state.part:1;
  var p=view,L=teams(p),n=L.length,c=curOf(p),livePart=state&&state.idx>=0&&state.idx<teams(state.part).length?state.part:0;
  var h='<div class="sg-seg" role="group" aria-label="1부 2부 선택">'+[1,2].map(function(k){
    return '<button type="button" data-part="'+k+'" aria-pressed="'+(k===p)+'">'+k+'부'+(livePart===k?'<span class="sg-dot" aria-label="진행 중"></span>':'')+'</button>';
  }).join('')+'</div>';
  if(!n) return h+'<div class="sg-msg"><h2>'+p+'부 순서표가 아직 없어요</h2><p>'+'순서표가 올라오면 여기에 바로 나와요.'+'</p></div>';
  function tag(i){return secret(p,i)?' <em class="sg-q">???</em>':''}
  if(c>=0&&c<n){
    var t=team(p,c);
    h+='<section class="sg-now sg-on"><p class="sg-lbl">지금 공연 중</p><p class="sg-no">'+p+'부 '+(c+1)+'번째</p><h2>'+esc(LIVE.two(t)[0])+'</h2>'+(LIVE.two(t)[1]?'<p class="sg-who">'+esc(LIVE.two(t)[1])+'</p>':'')+
      (secret(p,c)?'<p class="sg-qn">다른 사람에게는 ???로 보여요. 끝났다고 누르면 이름이 공개돼요.</p>':'')+'</section>';
    h+='<p class="sg-next">'+(c+1<n?'다음 차례: <b>'+(c+2)+'번 '+esc(name(p,c+1))+'</b>'+tag(c+1):'마지막 팀이에요')+'</p>';
  }else if(c<0) h+='<section class="sg-now"><p class="sg-lbl sg-off">시작 전</p><h2>'+p+'부가 아직 시작 전이에요</h2><p class="sg-who">첫 팀: '+esc(name(p,0))+tag(0)+'</p></section>';
  else h+='<section class="sg-now"><p class="sg-lbl sg-off">끝</p><h2>'+p+'부 공연이 끝났어요</h2></section>';
  h+=scriptHTML(p,c);
  var go=c<0?{t:p+'부 시작',s:'1번 '+name(p,0)+' 공연 시작'}:c<n-1?{t:(c+1)+'번째 팀 끝났어요',s:'다음: '+(c+2)+'번 '+name(p,c+1)}:c===n-1?{t:'마지막 팀 끝났어요',s:p+'부를 끝내요'}:null;
  h+='<button class="sg-big" id="sg-go" type="button"'+(go&&!busy?'':' disabled')+'>'+(go?esc(go.t)+'<small>'+esc(go.s)+'</small>':p+'부가 끝났어요')+'</button>';
  h+='<div class="sg-row"><button class="sg-btn2" id="sg-undo" type="button"'+(c<0||busy?' disabled':'')+'>되돌리기</button>'+
    (canEdit()?'<button class="sg-btn2" id="sg-reset" type="button"'+(!state||state.part===1&&state.idx<0||busy?' disabled':'')+'>연습 끝, 처음으로</button>':'')+'</div>';
  h+='<h3>순서 고치기</h3><p class="sg-hint">잘못 눌렀다면, 지금 실제로 공연 중인 팀을 눌러 주세요.</p><ol class="sg-list">'+L.map(function(_,i){
    var t=team(p,i),cls=i===c?'sg-on':(i<c?'sg-done':''),st=i===c?'<span class="sg-st">지금</span>':i<c?'<span class="sg-st">끝</span>':'';
    return '<li class="'+cls+'"><button type="button" data-i="'+i+'"><span class="sg-n">'+(i+1)+'</span><span class="sg-t"><b>'+esc(LIVE.two(t)[0])+tag(i)+'</b>'+(LIVE.two(t)[1]?'<span>'+esc(LIVE.two(t)[1])+'</span>':'')+'</span>'+st+'</button></li>';
  }).join('')+'</ol>';
  return h;
}
function write(part,idx,okText){
  if(busy) return;
  /* 다른 부가 진행 중이면 한 번 물어봐요 */
  if(state&&state.part!==part&&state.idx>=0&&state.idx<teams(state.part).length&&!confirm(state.part+'부가 아직 진행 중이에요. '+part+'부로 넘어갈까요?')) return;
  busy=true;render();
  var t0=Date.now();
  LIVE.write({part:part,idx:idx},list,names).then(function(){toast(okText||'모든 화면에 반영했어요')},function(e){toast(why(e),true)}).then(function(){
    /* 두 번 눌러 두 팀이 넘어가지 않게 잠깐 쉬어요 */
    setTimeout(function(){busy=false;render()},Math.max(0,1200-(Date.now()-t0)));
  });
}

/* ---------- 담당자 ---------- */
function idOf(e){return e.split('@')[0]}
function staffHTML(){
  if(!staff||!asks) return '<div class="sg-msg"><h2>불러오는 중이에요</h2></div>';
  var me=LIVE.emailOf(user),h='<h3 class="sg-first">권한 요청</h3>';
  h+=asks.length?'<ul class="sg-ppl">'+asks.map(function(a){
    return '<li><span class="sg-t"><b>'+esc(a.d&&a.d.name||idOf(a.id))+'</b><span>'+esc(idOf(a.id))+'</span></span><button class="sg-btn2" type="button" data-deny="'+esc(a.id)+'">거절</button><button class="sg-btn2 sg-ok" type="button" data-grant="'+esc(a.id)+'" data-name="'+esc(a.d&&a.d.name||'')+'">허락</button></li>';
  }).join('')+'</ul>':'<p class="sg-hint">새 요청이 없어요. 담당자에게 권한 요청 주소를 보내면, 로그인하고 권한을 요청할 수 있어요.</p>';
  h+='<div class="sg-row"><button class="sg-btn2" type="button" id="sg-copy">권한 요청 주소 복사</button></div>';
  h+='<h3>직접 넣기</h3><form class="sg-add" id="sg-addF"><input id="sg-addId" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="교번 5자리" aria-label="담당자 교번 5자리"><button class="sg-btn2 sg-ok" type="submit">담당자로 넣기</button></form>';
  h+='<h3>지금 담당자</h3><p class="sg-hint">진행 담당은 공연 순서만 넘길 수 있어요. 다른 사람에게 권한을 주거나 순서표를 바꿀 수는 없어요.</p><ul class="sg-ppl">'+staff.slice().sort(function(a,b){return (b.id===me)-(a.id===me)||(a.id<b.id?-1:1)}).map(function(a){
    var r=a.d&&a.d.role;
    return '<li><span class="sg-t"><b>'+esc(a.d&&a.d.name||idOf(a.id))+'</b><span>'+esc(idOf(a.id))+', '+(r==='owner'?'모든 권한':r==='stage'?'진행 담당':'진행과 순서표')+'</span></span>'+(a.id===me?'<span class="sg-st">나</span>':r==='owner'?'':'<button class="sg-btn2" type="button" data-revoke="'+esc(a.id)+'">빼기</button>')+'</li>';
  }).join('')+'</ul>';
  return h;
}
function act(pr,ok){pr.then(function(){toast(ok)},function(e){toast(why(e),true)})}

/* 순서표 올리기(순서 수정) 화면은 2026-12-10 사용자 요청으로 지웠어요. 순서표는 Firestore 콘솔에서 직접 고쳐요 */

/* ---------- 누르기 ---------- */
function onClick(e){
  var b=e.target.closest('button');if(!b||b.disabled) return;
  var d=b.dataset;
  if(d.page){hook.go(d.page);return}
  if(d.part){view=+d.part;render();return}
  if(d.grant){act(LIVE.grant(d.grant,d.name),'진행 담당으로 넣었어요');return}
  if(d.deny){act(LIVE.deny(d.deny),'요청을 지웠어요');return}
  if(d.revoke){if(confirm(idOf(d.revoke)+' 계정의 권한을 뺄까요?')) act(LIVE.revoke(d.revoke),'권한을 뺐어요');return}
  var c=role?curOf(view):0;
  if(b.id==='sg-go') write(view,c+1,c+1>=teams(view).length?view+'부를 끝냈어요':null);
  else if(b.id==='sg-sprev'||b.id==='sg-snext'){at+=b.id==='sg-snext'?1:-1;render()}
  else if(b.id==='sg-sedit') openEdit(view,at);
  else if(b.id==='sg-undo') write(view,Math.max(-1,c-1),'한 팀 되돌렸어요');
  else if(b.id==='sg-reset'){if(confirm('1부 시작 전으로 되돌릴까요? 모든 화면이 처음으로 돌아가요.')){busy=false;state=null;view=1;write(1,-1,'처음으로 되돌렸어요')}}
  else if(b.id==='sg-copy') navigator.clipboard.writeText(location.href.split(/[?#]/)[0]+'#perf').then(function(){toast('주소를 복사했어요')},function(){toast('복사하지 못했어요. 주소창의 주소를 보내 주세요',true)});
  else if(d.i!=null){
    var i=+d.i;if(i===c) return;
    if(confirm((i+1)+'번 '+name(view,i)+' 팀을 지금 공연 중으로 바꿀까요?')) write(view,i,(i+1)+'번 팀으로 바꿨어요');
  }
}
function onSubmit(e){
  e.preventDefault();if(e.target.id!=='sg-addF') return;
  var v=document.getElementById('sg-addId').value.trim();
  if(!/^\d{5}$/.test(v)){toast('교번 5자리를 넣어 주세요',true);return}
  if(v+'@'+LIVE.school===LIVE.emailOf(user)){toast('이미 모든 권한이 있어요');return}
  document.getElementById('sg-addId').value='';act(LIVE.grant(v+'@'+LIVE.school,''),v+' 계정을 진행 담당으로 넣었어요');
}
/* ---------- 켜고 끄기 ---------- */
function stop(){offs.forEach(function(f){f()});offs=[];got={};user=role=null;state=list=names=times=staff=asks=script=null;page='';atKey='';if(edit) closeEdit();if(app) app.innerHTML=''}
function bad(e){toast(/permission/i.test(e&&e.code||'')?'이 계정에는 권한이 없어요':'연결이 끊겼어요. 새로 고쳐 주세요',true)}
function start(o){
  stop();
  if(app!==o.el){
    app=o.el;
    app.addEventListener('click',onClick);app.addEventListener('submit',onSubmit);
  }
  hook=o;user=o.user;role=o.role;page=o.page||'';
  offs.push(LIVE.watch(function(s){state=s;got.state=1;render()},bad),LIVE.watchList(function(l){list=l;got.list=1;render()},bad),LIVE.watchNames(function(n){names=n;got.names=1;render()},bad),LIVE.watchScript(function(s){script=s;render()},bad));
  if(role==='owner') offs.push(LIVE.watchStaff(function(a){staff=a;render()},bad),LIVE.watchAsks(function(a){asks=a;render()},bad));
  render();
}
/* 다른 탭으로 옮겨요. 빈 값이면 쉬어요 */
function show(p){if(p===page) return;page=p;render()}
window.STAGE={start:start,stop:stop,tabs:tabs,show:show};
})();
