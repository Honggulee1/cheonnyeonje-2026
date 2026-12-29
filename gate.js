/* 로그인 화면: 부스, 공연, 일정은 누구나 보고, 내 것(내 4타임, 내 공연, 진행)만 학교 계정으로 로그인해서 봐요.
   - 위쪽 "로그인" 버튼을 누르면 주소에 ?login=1 을 붙여 새로 열고, 그때 이 화면이 떠요. 로그인은 여기서만 해요. 내 4타임(me.js), 공연 탭(perf.js, stage.js)은 이 로그인을 그대로 써요.
   - 로그인한 기기는 다음부터 자동으로 로그인돼요.
   - 처음 그릴 때 깜빡이지 않도록, 보여 줄지는 index.html 맨 위에서 먼저 정해요 (html.gated). 로그인 안 한 기기는 html.anon.
   - 연결 설정(live-config.js)이 없으면 막지 않아요. */
(function(){
'use strict';
var LIVE=window.LIVE,root=document.documentElement,el=document.getElementById('gate');
if(!LIVE||!el){root.classList.remove('gated');return}

var KEY='cny26.in';            /* 이 기기에서 로그인했다는 표시만 남겨요. 이메일은 적지 않아요 */
var UA=navigator.userAgent,KAKAO=/KAKAOTALK/i.test(UA)&&!LIVE.demo,INAPP=/NAVER|Instagram|FBAN|FBAV|Line\//i.test(UA);
var box=el.querySelector('.gate-a'),errEl=el.querySelector('.me-err'),busy=false,off=false,startGated=root.classList.contains('gated'),had=!root.classList.contains('anon');
var MS='<svg class="me-ms" viewBox="0 0 21 21" aria-hidden="true"><path fill="#F25022" d="M0 0h10v10H0z"/><path fill="#7FBA00" d="M11 0h10v10H11z"/><path fill="#00A4EF" d="M0 11h10v10H0z"/><path fill="#FFB900" d="M11 11h10v10H11z"/></svg>';

function remember(v){if(!LIVE.demo) try{if(v) localStorage.setItem(KEY,'1');else localStorage.removeItem(KEY)}catch(e){}}
/* 주소에서 로그인 표시를 지워요. leave 면 개인 주소(#me, #perf)도 지워요 */
function clean(leave){
  var q=location.search.replace(/([?&])login=1(&|$)/,function(m,a,b){return b?a:''}).replace(/\?$/,''),h=leave&&/^#(me|perf)$/.test(location.hash)?'':location.hash;
  history.replaceState(null,'',location.pathname+q+h);
}
function openLogin(){clean();location.replace(location.pathname+(location.search?location.search+'&':'?')+'login=1'+location.hash)}
function say(t){errEl.textContent=t||''}
function draw(){
  var h='<button class="'+(KAKAO?'me-alt':'me-login')+'" type="button"'+(busy?' disabled aria-busy="true"':'')+'>'+MS+'<span>'+(busy?'로그인하는 중이에요':'학교 계정으로 로그인')+'</span></button>';
  /* 카카오톡 안의 브라우저는 로그인 창이 잘 안 떠요. 기본 브라우저로 넘겨요 */
  if(KAKAO) h='<p class="me-tip">카카오톡 안에서는 로그인 창이 잘 안 열려요. 브라우저로 열어 주세요.</p><a class="me-login me-login--kakao" href="kakaotalk://web/openExternal?url='+encodeURIComponent(location.href)+'">브라우저로 열기</a>'+h;
  else if(INAPP) h='<p class="me-tip">앱 안의 브라우저에서는 로그인이 잘 안 돼요. 사파리나 크롬으로 열어 주세요.</p>'+h;
  box.innerHTML=h;
}
/* 로그인 화면이 떠 있는 동안 뒤의 사이트는 누르거나 읽을 수 없어요 */
function gate(on){
  root.classList.toggle('gated',on);
  [].forEach.call(document.body.children,function(c){if(c!==el&&!/^(SCRIPT|STYLE|LINK)$/.test(c.tagName)) c.inert=on});
  if(on){
    [].forEach.call(document.querySelectorAll('dialog[open]'),function(d){d.close()});
    draw();
  }
}
function signIn(){
  if(busy) return;
  busy=true;say('');draw();
  LIVE.signIn().then(function(){busy=false;draw();if(off) start()},fail);
}
function fail(e){
    var c=(e&&e.code)||'';busy=false;draw();
    /* 로그인 창이 처음 정보를 잃으면(missing initial state) 창에 영어 오류만 떠요. 다시 누르면 대개 돼요 */
    say(/popup-closed|cancelled|user-cancelled/.test(c)?'로그인이 끝나지 않았어요. 창에 영어 오류가 떴다면 버튼을 한 번 더 눌러 주세요.':/popup-blocked/.test(c)?'로그인 창이 막혔어요. 버튼을 한 번 더 눌러 주세요.':
      /network/.test(c)?'인터넷 연결을 확인해 주세요.':/not-supported|web-storage/.test(c)?'이 브라우저에서는 로그인이 안 돼요. 사파리나 크롬으로 열어 주세요.':'로그인하지 못했어요. 잠시 뒤 다시 해 주세요.');
    var b=box.querySelector('button');if(b) b.focus();
}
function start(){
  off=false;
  LIVE.onUser(function(u){
    if(u&&!LIVE.isSchool(LIVE.emailOf(u))){say('학교 계정(@'+LIVE.school+')으로 로그인해 주세요.');LIVE.signOut();return}
    remember(!!u);
    if(!u){
      root.classList.add('anon');
      /* 로그아웃했으면 새로 열어요. 그래야 앞사람 화면이 남지 않아요 */
      if(!LIVE.demo&&had){had=false;try{['cny26.me','cny26.mine','cny26.sub'].forEach(function(k){localStorage.removeItem(k)});location.reload();return}catch(e){}}
      if(root.classList.contains('gated')) draw();
      return;
    }
    had=true;root.classList.remove('anon');clean();
    var was=root.classList.contains('gated');
    say('');gate(false);
    if(was) document.dispatchEvent(new CustomEvent('cny:in'));
  },function(){off=true});     /* 인터넷이 끊겼어요. 들어와 있던 기기는 그대로 두고, 아니면 버튼을 누를 때 다시 해요 */
}
el.querySelector('.gate-x').addEventListener('click',function(){say('');clean(true);gate(false)});
var btn=document.getElementById('loginB');
btn.addEventListener('click',openLogin);
/* 열려 있는 사이트에서 #perf 주소로 옮겨 왔을 때 */
window.addEventListener('hashchange',function(){if(location.hash==='#perf'&&root.classList.contains('anon')) openLogin()});
box.addEventListener('click',function(e){if(e.target.closest('button')) signIn()});
gate(root.classList.contains('gated'));
start();
if(startGated) LIVE.back().catch(fail);
/* 로그인 화면으로 갔다가 뒤로 가기로 돌아오면 버튼을 다시 누를 수 있게 해요 */
window.addEventListener('pageshow',function(e){if(e.persisted&&busy){busy=false;draw()}});
})();
