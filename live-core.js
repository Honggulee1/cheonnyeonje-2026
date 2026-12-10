/* 공연 데이터를 주고받는 부분이에요. 사이트(live.js, perf.js)와 공연 탭의 진행 화면(stage.js)이 같이 써요.
   Firestore 문서
     show/state   {part, idx, updatedAt, open}   누구나 읽어요. 지금 몇 부 몇 번째 팀인지, 끝나서 공개된 ??? 공연의 이름
                  idx -1 = 그 부가 아직 시작 전, idx = 팀 수 = 그 부가 끝남
     show/list    {p1:[팀], p2:[팀]}             누구나 읽어요. 공개해도 되는 순서. 비공개 공연은 {h:1}만 있어요
     stage/times  {p1:[초], p2:[초], gap, q1?, q2?}  공연자와 진행 담당만 읽어요. 팀별 예상 시간, q 는 팀별 준비 시간(초, -1 은 gap)
     stage/names  {'1-3':{title,who,genre}}      진행 담당만 읽어요. ??? 공연의 진짜 이름
     perf/<학교 이메일> {t:[{p,i,n,s}]}           본인만 읽어요. 내가 서는 공연
     admins/<학교 이메일> {role,name}             role: 'owner' 모든 권한, 'stage' 진행 버튼만, 없으면 예전 관리자
     asks/<학교 이메일> {name,at}                 진행 권한을 달라는 요청
   누가 무엇을 읽고 쓰는지는 firestore.rules 가 막아요.
   주소에 ?live=demo 가 있으면 서버 없이 이 브라우저 안에서만 주고받아요 (탭 두 개로 미리 보기). */
(function(){
'use strict';
var V='10.14.1', BASE='https://www.gstatic.com/firebasejs/'+V+'/';   /* me.js 와 같은 판이어야 로그인을 나눠 써요 */
var CFG=window.LIVE_CONFIG||{};
var SCHOOL=String(CFG.school||'sshs.hs.kr').toLowerCase();
var DEMO=/[?&](live=demo|me=demo(-[a-z]+)?)(&|$)/.test(location.search);
var TS={ts:1};                                   /* "서버 시각으로 적어 주세요" 표시 */

/* ---------- 저장소 1: 미리 보기. 같은 브라우저의 탭끼리 ---------- */
function demoStore(){
  var P='cny26.demo:',UK='cny26.demo.user',subs=[],users=[];
  function raw(path){try{return JSON.parse(localStorage.getItem(P+path))}catch(e){return null}}
  function ids(col){var r=[],k;for(var i=0;i<localStorage.length;i++){k=localStorage.key(i);if(k.indexOf(P+col+'/')===0) r.push(k.slice((P+col+'/').length))}return r.sort()}
  function all(col){return ids(col).map(function(id){return {id:id,d:raw(col+'/'+id)}})}
  function emit(path){subs.slice().forEach(function(s){if(s.path===path||path.indexOf(s.path+'/')===0) s.run()})}
  function set(path,d){
    if(d===null) localStorage.removeItem(P+path);
    else{var o={};Object.keys(d).forEach(function(k){o[k]=d[k]===TS?Date.now():d[k]});localStorage.setItem(P+path,JSON.stringify(o))}
    emit(path);                                  /* 같은 탭에는 storage 이벤트가 안 와요 */
  }
  function sub(path,run){var s={path:path,run:run};subs.push(s);setTimeout(run,0);return function(){subs=subs.filter(function(x){return x!==s})}}
  function user(){try{return sessionStorage.getItem(UK)?{email:'24001@'+SCHOOL,displayName:'미리 보기'}:null}catch(e){return null}}
  function setUser(v){try{if(v) sessionStorage.setItem(UK,'1');else sessionStorage.removeItem(UK)}catch(e){}users.forEach(function(f){f(user())})}
  addEventListener('storage',function(e){if(e.key&&e.key.indexOf(P)===0) emit(e.key.slice(P.length))});
  /* 가짜 공연: 처음 한 번만 넣어요 */
  if(!raw('show/list')){
    var kind=['밴드','댄스','노래','마술'],n={1:9,2:8},secret={'1-4':['비공개 공연 하나','가짜 이름이에요'],'2-5':['비공개 공연 둘','가짜 이름이에요']};
    var list={},times={gap:60,q1:[-1,-1,-1,180],q2:[]},names={};
    [1,2].forEach(function(p){
      var L=[],M=[];
      for(var i=0;i<n[p];i++){
        var s=secret[p+'-'+i];
        if(s){L.push({h:1});names[p+'-'+i]={title:s[0],who:s[1],genre:kind[i%4]}}
        else L.push({title:'미리 보기 팀 '+((p-1)*n[1]+i+1),who:i%3?'노래 하나':'노래 하나, 노래 둘',genre:kind[i%4]});
        M.push(i%3?240:480);
      }
      list['p'+p]=L;times['p'+p]=M;
    });
    set('show/list',list);set('stage/times',times);set('stage/names',names);
    set('perf/24001@'+SCHOOL,{t:[{p:1,i:6,n:'미리 보기 팀 7',s:[{n:'노래 하나',t:240},{n:'노래 둘',t:240}]},{p:2,i:3,n:'미리 보기 팀 13',s:[{n:'노래 하나',t:480}]}]});
    set('admins/24001@'+SCHOOL,{role:'owner',name:'미리 보기'});
    set('admins/24002@'+SCHOOL,{role:'stage',name:'가짜 담당자'});
    set('asks/24003@'+SCHOOL,{name:'가짜 요청',at:TS});
  }
  return {
    get:function(path){return Promise.resolve(raw(path))},
    read:function(path){return Promise.resolve(raw(path))},
    all:function(col){return Promise.resolve(all(col))},
    watch:function(path,cb){return sub(path,function(){cb(raw(path))})},
    watchAll:function(col,cb){return sub(col,function(){cb(all(col))})},
    commit:function(ops){return new Promise(function(r){setTimeout(function(){ops.forEach(function(o){set(o[0],o[1])});r()},120)})},
    onUser:function(cb){users.push(cb);setTimeout(function(){cb(user())},0)},
    ready:function(){return Promise.resolve()},
    signIn:function(){return new Promise(function(r){setTimeout(function(){setUser(true);r()},300)})},
    signOut:function(){setUser(false);return Promise.resolve()}
  };
}

/* ---------- 저장소 2: Firebase (Firestore + 학교 마이크로소프트 로그인) ---------- */
function fbStore(){
  var appP=null,base=null,authP=null,authNow=null;  /* authNow: 다 불러온 로그인 도구 (사파리 팝업 차단을 피하려고 바로 써요) */
  /* 로그인 화면이 떠 있을 때만 로그인 창 도구까지 미리 불러요. 이미 로그인한 기기는 필요 없어서 빨리 열려요 */
  var fresh=document.documentElement.classList.contains('gated');
  function app(){
    if(!appP) appP=import(BASE+'firebase-app.js').then(function(m){
      return m.getApps().length?m.getApp():m.initializeApp(CFG.firebase);
    }).catch(function(e){appP=null;throw e});     /* 인터넷이 끊겨 못 불러왔으면 다음에 다시 시도해요 */
    return appP;
  }
  /* 실시간으로 받는 도구. 공연 순서나 공연 탭처럼 꼭 필요할 때만 불러요 */
  function load(){
    if(!base) base=Promise.all([app(),import(BASE+'firebase-firestore.js')]).then(function(m){
      return {fs:m[1],db:m[1].getFirestore(m[0])};
    }).catch(function(e){base=null;throw e});
    return base;
  }
  function auth(){
    if(!authP) authP=Promise.all([app(),import(BASE+'firebase-auth.js')]).then(function(m){
      var a=m[1];
      authNow={a:a,auth:fresh?a.getAuth(m[0]):a.initializeAuth(m[0],{persistence:[a.indexedDBLocalPersistence,a.browserLocalPersistence,a.browserSessionPersistence]})};
      return authNow;
    }).catch(function(e){authP=null;throw e});
    return authP;
  }
  function out(s){
    if(!s.exists()) return null;
    var d=s.data({serverTimestamps:'estimate'}),o={};
    Object.keys(d).forEach(function(k){o[k]=d[k]&&typeof d[k].toMillis==='function'?d[k].toMillis():d[k]});
    return o;
  }
  function doc(x,path){var a=path.split('/');return x.fs.doc(x.db,a[0],a[1])}
  function listen(make,cb,onErr){
    var stop=null,dead=false;
    load().then(function(x){if(!dead) stop=x.fs.onSnapshot(make(x),function(s){if(!dead) cb(s)},function(e){if(!dead&&onErr) onErr(e)})},
      function(e){if(!dead&&onErr) onErr(e)});
    return function(){dead=true;if(stop) stop()};
  }
  function rows(s){return s.docs.map(function(d){return {id:d.id,d:out(d)}})}
  return {
    get:function(path){return load().then(function(x){return x.fs.getDoc(doc(x,path))}).then(out)},
    /* 로그인한 사람이 문서 하나를 한 번만 읽을 때. 실시간 도구 없이 바로 받아요. 글자 값만 돌려줘요 */
    read:function(path){
      return auth().then(function(o){return o.auth.currentUser?o.auth.currentUser.getIdToken():''}).then(function(t){
        return fetch('https://firestore.googleapis.com/v1/projects/'+CFG.firebase.projectId+'/databases/(default)/documents/'+path.split('/').map(encodeURIComponent).join('/'),
          {headers:t?{Authorization:'Bearer '+t}:{},cache:'no-store'});
      }).then(function(r){
        if(r.status===404) return null;
        if(!r.ok){var e=new Error('read '+r.status);e.code=r.status===403?'permission-denied':'unavailable';throw e}
        return r.json().then(function(j){var f=j.fields||{},d={};Object.keys(f).forEach(function(k){if('stringValue' in f[k]) d[k]=f[k].stringValue});return d});
      });
    },
    all:function(col){return load().then(function(x){return x.fs.getDocs(x.fs.collection(x.db,col))}).then(rows)},
    watch:function(path,cb,onErr){return listen(function(x){return doc(x,path)},function(s){cb(out(s))},onErr)},
    watchAll:function(col,cb,onErr){return listen(function(x){return x.fs.collection(x.db,col)},function(s){cb(rows(s))},onErr)},
    commit:function(ops){return load().then(function(x){
      var b=x.fs.writeBatch(x.db);
      ops.forEach(function(o){
        if(o[1]===null){b.delete(doc(x,o[0]));return}
        var d={};Object.keys(o[1]).forEach(function(k){d[k]=o[1][k]===TS?x.fs.serverTimestamp():o[1][k]});
        b.set(doc(x,o[0]),d);
      });
      return b.commit();
    })},
    onUser:function(cb,onErr){auth().then(function(o){o.a.onAuthStateChanged(o.auth,cb)},function(e){if(onErr) onErr(e);else cb(null)})},
    ready:function(){return auth().then(function(){})},
    /* 학교 마이크로소프트 365 계정으로 로그인해요.
       앱 ID와 비밀 값은 코드가 아니라 Firebase 콘솔(Authentication → Microsoft)에 들어가요.
       누른 순간에 팝업을 열어야 휴대폰 사파리가 막지 않아요. ready 나 onUser 로 미리 불러 둬요. */
    signIn:function(){
      function go(o){
        var p=new o.a.OAuthProvider('microsoft.com');
        p.addScope('email');p.addScope('profile');
        p.setCustomParameters({tenant:SCHOOL,prompt:'select_account'});
        return o.a.signInWithPopup(o.auth,p,o.a.browserPopupRedirectResolver);
      }
      return authNow?go(authNow):auth().then(go);
    },
    signOut:function(){return auth().then(function(o){return o.a.signOut(o.auth)})}
  };
}

/* 화면에 보일 두 줄: 위는 노래 이름, 아래는 동아리나 단체 이름. 순서표에 팀만 적었으면 그게 노래 이름이에요 */
function two(t){
  var g=str(t&&t.title),s=str(t&&t.who,160);
  return s&&s!==g?[s,g]:[g||s,''];
}

/* ---------- 값 다듬기 ---------- */
function str(v,n){return String(v==null?'':v).trim().slice(0,n||80)}
function cleanState(s){
  if(!s) return null;
  var p=+s.part,i=+s.idx,o={};
  if(!(p===1||p===2)||!(i>=-1&&i<=99)||i!==Math.floor(i)) return null;
  if(s.open&&typeof s.open==='object') Object.keys(s.open).forEach(function(k){if(/^[12]-\d{1,2}$/.test(k)&&s.open[k]) o[k]=cleanTeam(s.open[k])});
  return {part:p,idx:i,at:+s.updatedAt||0,open:o};
}
function cleanTeam(t){
  if(t&&t.h) return {h:1};
  var r={title:str(t&&t.title),who:str(t&&t.who,160),genre:str(t&&t.genre,20)};
  if(t&&Array.isArray(t.mv)) r.mv=t.mv.slice(0,8).map(cleanMv).filter(function(m){return m.n});
  return r;
}
/* 곡 하나: n 곡 이름, v 유튜브 영상 id(11자리, 없으면 '') */
function cleanMv(m){return {n:str(m&&m.n,60),v:ytId(m&&m.v)}}
/* 유튜브 주소나 id → id. youtu.be/ID, watch?v=ID, /shorts/ID, /embed/ID, music.youtube.com 모두 */
function ytId(v){
  v=String(v==null?'':v).trim();
  if(/^[\w-]{11}$/.test(v)) return v;
  var m=/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live|v)\/)([\w-]{11})(?![\w-])/.exec(v);
  return m?m[1]:'';
}
function cleanList(d){
  if(!d) return null;
  var r={};[1,2].forEach(function(p){r[p]=(Array.isArray(d['p'+p])?d['p'+p]:[]).slice(0,99).map(cleanTeam)});
  return r;
}
function cleanTimes(d){
  if(!d) return null;
  var r={gap:Math.max(0,+d.gap||0),q:null};[1,2].forEach(function(p){r[p]=(Array.isArray(d['p'+p])?d['p'+p]:[]).map(function(n){return Math.max(0,+n||0)})});
  /* q1, q2: 팀마다 무대에 오르기 전 준비 시간(초). -1 이면 gap 을 써요 */
  if(Array.isArray(d.q1)||Array.isArray(d.q2)){r.q={};[1,2].forEach(function(p){r.q[p]=(Array.isArray(d['q'+p])?d['q'+p]:[]).map(function(n){n=+n;return isFinite(n)&&n>=0?n:-1})})}
  return r;
}
/* 준비 시간을 하나라도 적었을 때만 q1, q2 를 넣어요. 안 적었으면 예전 규칙 그대로 올라가요 */
function stageTimes(t){
  var o={p1:t[1],p2:t[2],gap:t.gap||0,updatedAt:TS},q=t.q;
  if(q&&[1,2].some(function(p){return (q[p]||[]).some(function(n){return n>=0})})){o.q1=q[1];o.q2=q[2]}
  return o;
}
function emailOf(u){return String((u&&(u.email||(u.providerData&&u.providerData[0]&&u.providerData[0].email)))||'').toLowerCase()}
function isSchool(e){return !!e&&e.slice(-SCHOOL.length-1)==='@'+SCHOOL}

/* 끝난 공연인가: 진행 상태만 보고 알 수 있어요 */
function isDone(st,p,i,n){return !!st&&(st.part>p||st.part===p&&(i<st.idx||st.idx>=n))}

var S=DEMO?demoStore():(CFG.firebase&&CFG.firebase.apiKey?fbStore():null);
if(!S){window.LIVE=null;return}

window.LIVE={
  demo:DEMO,school:SCHOOL,ytId:ytId,emailOf:emailOf,isSchool:isSchool,isDone:isDone,two:two,
  /* 누구나 */
  watch:function(cb,onErr){return S.watch('show/state',function(d){cb(cleanState(d))},onErr)},
  watchList:function(cb,onErr){return S.watch('show/list',function(d){cb(cleanList(d))},onErr)},
  /* 로그인 */
  read:S.read,onUser:S.onUser,ready:S.ready,signIn:S.signIn,signOut:S.signOut,
  /* 내 권한: 'owner' | 'admin' | 'stage' | null. 허락을 받으면 바로 바뀌어요 */
  watchRole:function(user,cb){
    var e=emailOf(user);if(!isSchool(e)){cb(null);return function(){}}
    return S.watch('admins/'+e,function(d){cb(d?(d.role==='owner'||d.role==='stage'?d.role:'admin'):null)},function(){cb(null)});
  },
  /* 공연자 */
  watchPerf:function(email,cb,onErr){return S.watch('perf/'+email,function(d){
    cb(d&&Array.isArray(d.t)&&d.t.length?d.t.map(function(t){
      return {p:+t.p===2?2:1,i:+t.i||0,n:str(t.n),s:Array.isArray(t.s)?t.s.map(function(x){return {n:str(x.n),t:+x.t||0}}):[]};
    }).sort(function(a,b){return a.p-b.p||a.i-b.i}):null);
  },onErr)},
  watchTimes:function(cb,onErr){return S.watch('stage/times',function(d){cb(cleanTimes(d))},onErr)},
  /* 진행 담당 */
  watchNames:function(cb,onErr){return S.watch('stage/names',function(d){
    var r={};if(d) Object.keys(d).forEach(function(k){if(/^[12]-\d{1,2}$/.test(k)) r[k]=cleanTeam(d[k])});cb(r);
  },onErr)},
  /* 순서를 넘겨요. 끝난 ??? 공연은 진짜 이름을 같이 공개하고, 되돌리면 다시 가려요 */
  write:function(s,list,names){
    var st=cleanState(s);if(!st) return Promise.reject(new Error('bad'));
    var d={part:st.part,idx:st.idx,updatedAt:TS},open={};
    Object.keys(names||{}).forEach(function(k){
      var a=k.split('-'),p=+a[0],i=+a[1];
      if(list&&list[p]&&list[p][i]&&list[p][i].h&&isDone(st,p,i,list[p].length)) open[k]=names[k];
    });
    if(Object.keys(open).length) d.open=open;
    return S.commit([['show/state',d]]);
  },
  /* 권한 요청과 허락 */
  ask:function(user){return S.commit([['asks/'+emailOf(user),{name:str(user.displayName,40),at:TS}]])},
  watchAsk:function(user,cb){return S.watch('asks/'+emailOf(user),function(d){cb(!!d)},function(){cb(false)})},
  watchAsks:function(cb,onErr){return S.watchAll('asks',cb,onErr)},
  watchStaff:function(cb,onErr){return S.watchAll('admins',cb,onErr)},
  grant:function(email,name){return S.commit([['admins/'+email,{role:'stage',name:str(name,40),at:TS}],['asks/'+email,null]])},
  deny:function(email){return S.commit([['asks/'+email,null]])},
  revoke:function(email){return S.commit([['admins/'+email,null]])},
  /* 순서표 올리기. plan = {list:{1,2}, times:{1,2,gap}, names:{}, perf:{이메일:[{p,i,n,s:[{n,t}]}]}} */
  upload:function(plan,step){
    return S.all('perf').then(function(old){
      var have={},ops=[];
      function tidy(t){return (Array.isArray(t)?t:[]).map(function(x){return {p:x.p,i:x.i,n:x.n,s:(x.s||[]).map(function(y){return {n:y.n,t:y.t}})}})}
      old.forEach(function(o){have[o.id]=JSON.stringify(tidy(o.d&&o.d.t))});
      Object.keys(plan.perf).forEach(function(e){
        var t=tidy(plan.perf[e]);
        if(have[e]!==JSON.stringify(t)) ops.push(['perf/'+e,{t:t}]);   /* 바뀐 사람만 써요 */
      });
      old.forEach(function(o){if(!(o.id in plan.perf)) ops.push(['perf/'+o.id,null])});
      var packs=[];for(var i=0;i<ops.length;i+=8) packs.push(ops.slice(i,i+8));   /* 규칙이 한 번에 확인할 수 있는 수에 한도가 있어서 나눠요 */
      packs.push([
        ['show/list',{p1:plan.list[1],p2:plan.list[2],updatedAt:TS}],
        ['stage/times',stageTimes(plan.times)],
        ['stage/names',plan.names]
      ]);
      var k=0;
      return packs.reduce(function(pr,pk){return pr.then(function(){return S.commit(pk)}).then(function(){k++;if(step) step(k,packs.length)})},Promise.resolve());
    });
  }
};
})();
