/* 공연 진행, 담당자, 순서표: 공연 탭(perf.js)에서 진행 권한이 있는 계정에만 불러와요.
   - 진행 담당(stage): 진행만.  관리자(admin): 진행, 순서표.  모든 권한(owner): 담당자까지.
   - 화면에 보이는 버튼을 숨겨도 막는 건 Firestore 규칙(firestore.rules)이에요. */
(function(){
'use strict';
var LIVE=window.LIVE,app=null,hook=null,toastEl=document.createElement('div');
toastEl.className='sg-toast';toastEl.setAttribute('role','status');toastEl.hidden=true;document.body.appendChild(toastEl);
var user=null,role=null,page='',state=null,list=null,names=null,times=null,staff=null,asks=null;
var view=null,busy=false,toastT=null,offs=[],got={};
var plan=null,planErr=[],planText='',sending='';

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
  if(canEdit()) T.push(['list','순서 수정']);
  return T;
}
function render(){
  if(!role||!app) return;
  hook.changed();
  if(!page) return;   /* 내 공연을 보고 있어요 */
  var keep=document.activeElement&&document.activeElement.id,h=page==='staff'?staffHTML():page==='list'?listHTML():runHTML();
  if(LIVE.demo) h='<p class="sg-demo">미리 보기예요. 이 브라우저 안에서만 바뀌어요.</p>'+h;
  if(app.innerHTML!==h) app.innerHTML=h;
  if(keep&&document.getElementById(keep)&&document.activeElement.id!==keep) document.getElementById(keep).focus();
}

/* ---------- 진행 ---------- */
function runHTML(){
  if(!got.list||!got.state||!got.names) return '<div class="sg-msg"><h2>불러오는 중이에요</h2></div>';
  if(view==null) view=state?state.part:1;
  var p=view,L=teams(p),n=L.length,c=curOf(p),livePart=state&&state.idx>=0&&state.idx<teams(state.part).length?state.part:0;
  var h='<div class="sg-seg" role="group" aria-label="1부 2부 선택">'+[1,2].map(function(k){
    return '<button type="button" data-part="'+k+'" aria-pressed="'+(k===p)+'">'+k+'부'+(livePart===k?'<span class="sg-dot" aria-label="진행 중"></span>':'')+'</button>';
  }).join('')+'</div>';
  if(!n) return h+'<div class="sg-msg"><h2>'+p+'부 순서표가 아직 없어요</h2><p>'+(canEdit()?'순서표를 올리면 여기에 나와요.':'순서표가 올라오면 여기에 바로 나와요.')+'</p></div>'+(canEdit()?'<button class="sg-big" type="button" data-page="list">순서표 올리기</button>':'');
  function tag(i){return secret(p,i)?' <em class="sg-q">???</em>':''}
  if(c>=0&&c<n){
    var t=team(p,c);
    h+='<section class="sg-now sg-on"><p class="sg-lbl">지금 공연 중</p><p class="sg-no">'+p+'부 '+(c+1)+'번째</p><h2>'+esc(LIVE.two(t)[0])+'</h2>'+(LIVE.two(t)[1]?'<p class="sg-who">'+esc(LIVE.two(t)[1])+'</p>':'')+
      (secret(p,c)?'<p class="sg-qn">다른 사람에게는 ???로 보여요. 끝났다고 누르면 이름이 공개돼요.</p>':'')+'</section>';
    h+='<p class="sg-next">'+(c+1<n?'다음 차례: <b>'+(c+2)+'번 '+esc(name(p,c+1))+'</b>'+tag(c+1):'마지막 팀이에요')+'</p>';
  }else if(c<0) h+='<section class="sg-now"><p class="sg-lbl sg-off">시작 전</p><h2>'+p+'부가 아직 시작 전이에요</h2><p class="sg-who">첫 팀: '+esc(name(p,0))+tag(0)+'</p></section>';
  else h+='<section class="sg-now"><p class="sg-lbl sg-off">끝</p><h2>'+p+'부 공연이 끝났어요</h2></section>';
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

/* ---------- 순서표 올리기 ---------- */
var COLS=[['part',/^(몇 ?)?부$/,'부'],['mv',/뮤직|뮤비|MV|유튜브|youtube|링크|영상/i,'뮤직비디오'],['team',/팀|공연 ?이름/,'팀'],['song',/곡|노래/,'곡'],['prep',/준비|세팅|셋팅/,'준비 시간'],['time',/시간|길이|^분$/,'시간'],['genre',/종류|장르/,'종류'],['hide',/비공개|숨/,'비공개'],['who',/공연자|교번|계정/,'공연자 교번']];
var SAMPLE=[['부','팀','곡','뮤직비디오','시간','준비 시간','종류','비공개','공연자 교번'],['1','가나다 밴드','첫 번째 노래','https://youtu.be/...','4:30','3:00','밴드','','24001 24002'],['1','가나다 밴드','두 번째 노래','','3:50','','','',''],['1','라마바 댄스부','','','6:00','','댄스','O','24003']];
function cells(text){
  var sep=text.split(/\r?\n/)[0].indexOf('\t')>=0?'\t':',',rows=[],row=[],f='',q=false;
  for(var i=0;i<text.length;i++){
    var c=text.charAt(i);
    if(q){if(c==='"'){if(text.charAt(i+1)==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&!f) q=true;
    else if(c===sep){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text.charAt(i+1)==='\n') i++;row.push(f);rows.push(row);row=[];f=''}
    else f+=c;
  }
  if(f!==''||row.length){row.push(f);rows.push(row)}
  return rows.map(function(r){return r.map(function(x){return x.trim()})});
}
/* 4:30, 4분 30초, 4.5, 4, 0:04:30 → 초 */
function secs(v){
  v=String(v||'').replace(/\s/g,'');var m;
  if((m=/^(\d+):(\d{1,2})$/.exec(v))) return +m[1]*60+ +m[2];
  if((m=/^(\d+):(\d{1,2}):(\d{1,2})$/.exec(v))) return +m[1]&&!+m[3]?+m[1]*60+ +m[2]:+m[1]*3600+ +m[2]*60+ +m[3];
  if((m=/^(?:(\d+(?:\.\d+)?)분)?(?:(\d+)초)?$/.exec(v))&&(m[1]||m[2])) return Math.round((+m[1]||0)*60)+(+m[2]||0);
  if(/^\d+(\.\d+)?$/.test(v)) return Math.round(+v*60);
  return 0;
}
function readPlan(text){
  var rows=cells(text.replace(/^\uFEFF/,'')),head=-1,at={},bad=[];
  for(var r=0;r<Math.min(rows.length,10);r++){
    var f={};rows[r].forEach(function(c,i){COLS.some(function(k){if(f[k[0]]==null&&k[1].test(c)){f[k[0]]=i;return true}return false})});
    if(f.part!=null&&f.team!=null){head=r;at=f;break}
  }
  if(head<0) return {bad:['제목 줄을 찾지 못했어요. 첫 줄에 부, 팀, 곡, 시간, 준비 시간, 종류, 비공개, 공연자 교번이 있어야 해요. (준비 시간은 없어도 돼요)']};
  ['time','who'].forEach(function(k){if(at[k]==null) bad.push('"'+COLS.filter(function(c){return c[0]===k})[0][2]+'" 열이 없어요.')});
  var T={1:[],2:[]},part=0,cur=null;
  rows.slice(head+1).forEach(function(row,x){
    function g(k){return at[k]==null?'':row[at[k]]||''}
    if(!row.some(function(c){return c})) return;
    var line=head+x+2,pp=g('part').replace(/[^\d]/g,''),tn=g('team');
    if(pp){if(pp!=='1'&&pp!=='2'){bad.push(line+'번째 줄: 부는 1이나 2여야 해요');return}if(+pp!==part) cur=null;part=+pp}
    if(!part){bad.push(line+'번째 줄: 몇 부인지 비어 있어요');return}
    if(tn&&(!cur||cur.n!==tn)){cur={n:tn,g:'',h:false,s:[],e:[],q:-1};T[part].push(cur)}   /* 같은 팀이 이어지면 곡만 더해요 */
    if(!cur){bad.push(line+'번째 줄: 팀 이름이 비어 있어요');return}
    if(g('genre')) cur.g=g('genre');
    if(/^(o|ㅇ|y|yes|예|네|v|1|true|비공개|숨김|\?+)$/i.test(g('hide'))) cur.h=true;
    /* 준비 시간: 이 팀이 무대에 오르기 전 세팅 시간. 팀의 첫 줄에만 쓰면 돼요. 비우면 아래 '팀 사이 준비 시간'을 써요 */
    if(g('prep')&&cur.q<0){var q=secs(g('prep'));if(q||/^0+([:.]0+)?(분)?$/.test(g('prep').replace(/\s/g,''))) cur.q=q;else bad.push(line+'번째 줄: 준비 시간을 알 수 없어요 ('+g('prep')+')')}
    var t=secs(g('time'));
    var v=LIVE.ytId(g('mv'));if(g('mv')&&!v) bad.push(line+'번째 줄: 유튜브 주소가 아니에요 ('+g('mv').slice(0,40)+')');
    if(g('song')||g('time')){cur.s.push({n:g('song'),t:t,v:v});if(!t&&g('time')) bad.push(line+'번째 줄: 시간을 알 수 없어요 ('+g('time')+')')}
    g('who').split(/[\s,;\/]+/).filter(Boolean).forEach(function(w){
      w=w.toLowerCase();var e=/^\d{5}$/.test(w)?w+'@'+LIVE.school:LIVE.isSchool(w)?w:'';
      if(!e) bad.push(line+'번째 줄: 교번 5자리가 아니에요 ('+w+')');else if(cur.e.indexOf(e)<0) cur.e.push(e);
    });
  });
  var out={list:{1:[],2:[]},times:{1:[],2:[],q:{1:[],2:[]},gap:0},names:{},perf:{},teams:T,bad:bad,late:0};
  [1,2].forEach(function(p){T[p].forEach(function(t,i){
    var songs=t.s.map(function(x){return x.n}).filter(Boolean).join(', '),pub={title:t.n.slice(0,80),who:songs.slice(0,160),genre:t.g.slice(0,20),mv:t.s.filter(function(x){return x.n}).slice(0,8).map(function(x){return {n:x.n.slice(0,60),v:x.v||''}})},sum=t.s.reduce(function(a,x){return a+x.t},0);
    if(!sum||t.s.some(function(x){return !x.t})){out.late++;sum=0}   /* 곡 하나라도 시간이 비면 그 팀은 아직 모르는 걸로 둬요 */
    if(t.h){out.list[p].push({h:1});out.names[p+'-'+i]=pub}else out.list[p].push(pub);
    out.times[p].push(sum);out.times.q[p].push(t.q);
    t.e.forEach(function(e){(out.perf[e]=out.perf[e]||[]).push({p:p,i:i,n:pub.title,s:t.s.map(function(x){return {n:x.n,t:x.t}})})});
  })});
  if(!T[1].length&&!T[2].length) bad.push('팀이 하나도 없어요.');
  return out;
}
function ms(s){return Math.floor(s/60)+'분'+(s%60?' '+s%60+'초':'')}
function prepOf(p,i){var q=plan.times.q[p][i];return q>=0?q:gapSec()}
function total(p){var a=plan.times[p],s=0;a.forEach(function(t,i){s+=t+(i?prepOf(p,i):0)});return s}
function sumText(p){var n=plan.times[p].filter(function(t){return !t}).length;return n===plan.times[p].length?'예상 시간이 아직 없어요.':(n?'시간이 있는 팀만 합치면 약 ':'모두 합쳐 약 ')+ms(total(p))+' 걸려요.'}
var gapVal=null;
function gapSec(){return Math.round((gapVal==null?(times?times.gap/60:0):gapVal)*60)}
function listHTML(){
  var has=teams(1).length+teams(2).length,h='<h3 class="sg-first">순서표 올리기</h3><p class="sg-hint">'+(has?'지금 1부 '+teams(1).length+'팀, 2부 '+teams(2).length+'팀이 올라가 있어요. 새로 올리면 통째로 바뀌어요.':'아직 올린 순서표가 없어요.')+' 엑셀에서 표를 제목 줄까지 복사해 붙여 넣거나, CSV 파일을 골라 주세요.</p>';
  h+='<div class="sg-tw"><table><thead><tr>'+SAMPLE[0].map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr></thead><tbody>'+SAMPLE.slice(1).map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
  h+='<ul class="sg-tips"><li>위에서 아래로 공연하는 순서예요. 곡이 여러 개면 같은 팀을 여러 줄로 써요.</li><li>곡 이름이 위에, 동아리나 단체 이름(팀)이 아래에 보여요. 곡을 비우면 팀에 적은 이름이 위에 보여요.</li><li>비공개에 O를 쓰면 끝날 때까지 ???로 보여요.</li><li>예상 시간과 공연자 교번은 공개되지 않아요. 예상 시간은 공연자에게만 보여요.</li></ul>';
  h+='<textarea id="sg-paste" rows="5" spellcheck="false" placeholder="여기에 붙여 넣어 주세요" aria-label="순서표 붙여 넣기">'+esc(planText)+'</textarea>';
  h+='<div class="sg-row"><label class="sg-btn2 sg-file">CSV 파일 고르기<input type="file" id="sg-file" accept=".csv,.tsv,.txt,text/csv"></label><button class="sg-btn2" type="button" id="sg-blank">빈 표 받기</button></div>';
  if(planErr.length) h+='<ul class="sg-probs">'+planErr.slice(0,20).map(function(b){return '<li>'+esc(b)+'</li>'}).join('')+(planErr.length>20?'<li>그 밖에 '+(planErr.length-20)+'곳</li>':'')+'</ul>';
  if(plan){
    if(plan.late) h+='<p class="sg-late">예상 시간이 빈 팀이 '+plan.late+'팀이에요. 지금 올려도 돼요. 시간을 채워 다시 올릴 때까지 공연자에게는 몇 분 대신 몇 팀 남았는지 보여요.</p>';
    h+='<label class="sg-gap">표에 준비 시간이 없는 팀의 준비 시간 <input id="sg-gap" type="number" min="0" max="30" step="0.5" inputmode="decimal" value="'+gapSec()/60+'"> 분</label>';
    [1,2].forEach(function(p){if(!plan.teams[p].length) return;
      h+='<h3>'+p+'부, '+plan.teams[p].length+'팀</h3><p class="sg-hint" id="sg-sum'+p+'">'+sumText(p)+'</p><ol class="sg-pv">'+plan.teams[p].map(function(t,i){
        var d=LIVE.two({title:t.n,who:t.s.filter(function(x){return x.n}).map(function(x){return x.n+(x.t?' '+ms(x.t):'')}).join(', ')});
        if(!d[1]&&t.s[0]&&t.s[0].t&&!t.s[0].n) d[1]=ms(t.s[0].t);
        if(i&&t.q>=0) d[1]=(d[1]?d[1]+' · ':'')+'준비 '+ms(t.q);
        return '<li><span class="sg-n">'+(i+1)+'</span><span class="sg-t"><b>'+esc(d[0])+(t.h?' <em class="sg-q">???</em>':'')+'</b>'+(d[1]?'<span>'+esc(d[1])+'</span>':'')+'</span><span class="sg-pc">'+(t.e.length?t.e.length+'명':'<b>공연자 없음</b>')+'</span></li>';
      }).join('')+'</ol>';
    });
    h+='<button class="sg-big" id="sg-send" type="button"'+(sending?' disabled':'')+'>'+(sending||'이 순서표 올리기<small>공연자 '+Object.keys(plan.perf).length+'명이 내 공연을 볼 수 있어요</small>')+'</button>';
  }
  h+='<p class="sg-hint sg-foot">4타임 배정표는 <a href="me-tools/upload.html">4타임 배정 올리기</a>에서 올려요.</p>';
  return h;
}
function take(text){
  planText=text;plan=null;planErr=[];
  if(text.trim()){var r=readPlan(text);planErr=r.bad;if(!r.bad.length) plan=r}
  render();
  var go=document.getElementById(plan?'sg-send':'sg-paste');if(text.trim()&&go) go.scrollIntoView({block:plan?'end':'center'});
}
function decode(buf){
  try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('euc-kr').decode(buf)}   /* 한국어 엑셀의 "CSV (쉼표로 분리)" */
}
function send(){
  if(!plan||sending) return;
  if(teams(1).length+teams(2).length&&!confirm('지금 올라가 있는 순서표를 이 순서표로 바꿀까요?')) return;
  var pl=plan;pl.times.gap=gapSec();sending='올리는 중이에요';render();
  LIVE.upload(pl,function(d,t){var b=document.getElementById('sg-send');if(b) b.textContent='올리는 중이에요 ('+d+'/'+t+')'}).then(function(){
    /* 이미 진행 중이었다면, 새 순서표에 맞춰 공개된 이름을 다시 정해요 */
    if(state&&state.idx>=0&&(Object.keys(pl.names).length||Object.keys(state.open).length)) return LIVE.write({part:state.part,idx:Math.min(state.idx,pl.list[state.part].length)},pl.list,pl.names);
  }).then(function(){
    sending='';plan=null;planText='';view=null;hook.go('run');toast('순서표를 올렸어요');
  },function(e){sending='';render();toast(/permission/i.test(e&&(e.code||e.message)||'')?'이 계정에는 권한이 없어요':'올리지 못했어요. 같은 표로 다시 올려 주세요',true)});
}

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
  else if(b.id==='sg-undo') write(view,Math.max(-1,c-1),'한 팀 되돌렸어요');
  else if(b.id==='sg-reset'){if(confirm('1부 시작 전으로 되돌릴까요? 모든 화면이 처음으로 돌아가요.')){busy=false;state=null;view=1;write(1,-1,'처음으로 되돌렸어요')}}
  else if(b.id==='sg-send') send();
  else if(b.id==='sg-blank'){
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+SAMPLE[0].join(',')+'\r\n'],{type:'text/csv'}));a.download='공연 순서표.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000);
  }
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
function onChange(e){
  if(e.target.id==='sg-paste'&&e.target.value!==planText) take(e.target.value);
  if(e.target.id==='sg-file'&&e.target.files[0]) e.target.files[0].arrayBuffer().then(function(b){take(decode(b))});
}
function onInput(e){
  if(e.target.id==='sg-paste'&&/paste|drop/i.test(e.inputType||'')) take(e.target.value);   /* 직접 고칠 때는 칸을 벗어나면 확인해요 */
  if(e.target.id==='sg-gap'){gapVal=Math.min(30,Math.max(0,+e.target.value||0));[1,2].forEach(function(p){var s=document.getElementById('sg-sum'+p);if(s) s.textContent=sumText(p)})}
}

/* ---------- 켜고 끄기 ---------- */
function stop(){offs.forEach(function(f){f()});offs=[];got={};user=role=null;state=list=names=times=staff=asks=null;page='';if(app) app.innerHTML=''}
function bad(e){toast(/permission/i.test(e&&e.code||'')?'이 계정에는 권한이 없어요':'연결이 끊겼어요. 새로 고쳐 주세요',true)}
function start(o){
  stop();
  if(app!==o.el){
    app=o.el;
    app.addEventListener('click',onClick);app.addEventListener('submit',onSubmit);app.addEventListener('change',onChange);app.addEventListener('input',onInput);
  }
  hook=o;user=o.user;role=o.role;page=o.page||'';
  offs.push(LIVE.watch(function(s){state=s;got.state=1;render()},bad),LIVE.watchList(function(l){list=l;got.list=1;render()},bad),LIVE.watchNames(function(n){names=n;got.names=1;render()},bad));
  if(canEdit()) offs.push(LIVE.watchTimes(function(t){times=t;if(page==='list'&&!plan) render()},bad));
  if(role==='owner') offs.push(LIVE.watchStaff(function(a){staff=a;render()},bad),LIVE.watchAsks(function(a){asks=a;render()},bad));
  render();
}
/* 다른 탭으로 옮겨요. 빈 값이면 쉬어요 */
function show(p){if(p===page) return;page=p;render()}
window.STAGE={start:start,stop:stop,tabs:tabs,show:show};
})();
