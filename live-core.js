/* 공연 진행 상태를 주고받는 부분이에요. 사이트(live.js)와 무대 담당 페이지(admin.html)가 같이 써요.
   상태는 {part: 1 또는 2, idx: 지금 공연 중인 팀 순서(0부터)} 하나예요.
     idx -1 = 그 부가 아직 시작 전, idx = 팀 수 = 그 부가 끝남
   - Firebase 설정(live-config.js)이 있으면 Firestore 의 show/state 문서를 써요.
   - 주소에 ?live=demo 가 있으면 서버 없이 이 브라우저 안에서만 주고받아요 (탭 두 개로 미리 보기). */
(function(){
'use strict';
var V='10.14.1', BASE='https://www.gstatic.com/firebasejs/'+V+'/';
var CFG=window.LIVE_CONFIG||{};
var DEMO=/[?&]live=demo(&|$)/.test(location.search);

function clean(s){
  if(!s) return null;
  var p=+s.part,i=+s.idx;
  if(!(p===1||p===2)||!(i>=-1&&i<=99)||i!==Math.floor(i)) return null;
  return {part:p,idx:i};
}

/* ---------- 미리 보기: localStorage 로 같은 브라우저의 탭끼리 ---------- */
function demoBackend(){
  var KEY='cny26.live.demo',subs=[];
  function read(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){return null}}
  addEventListener('storage',function(e){if(e.key===KEY){var s=read();subs.forEach(function(f){f(s)})}});
  return {
    demo:true,
    watch:function(cb){subs.push(cb);setTimeout(function(){cb(read())},0);return function(){subs=subs.filter(function(f){return f!==cb})}},
    write:function(s){
      s=clean(s);if(!s) return Promise.reject(new Error('bad'));
      localStorage.setItem(KEY,JSON.stringify(s));
      subs.forEach(function(f){f(s)});         /* 같은 탭에는 storage 이벤트가 안 와요 */
      return Promise.resolve();
    },
    onUser:function(cb){setTimeout(function(){cb({email:'미리 보기'})},0)},
    isAdmin:function(){return Promise.resolve(true)},
    signIn:function(){return Promise.resolve()},
    signOut:function(){return Promise.resolve()}
  };
}

/* ---------- Firebase (Firestore + 학교 마이크로소프트 로그인) ---------- */
function fbBackend(){
  var base=null,authP=null,authNow=null;  /* authNow: 다 불러온 로그인 도구 (사파리 팝업 차단을 피하려고 바로 써요) */
  function load(){
    if(!base) base=Promise.all([import(BASE+'firebase-app.js'),import(BASE+'firebase-firestore.js')]).then(function(m){
      /* 내 4타임(me.js)이 먼저 켰으면 그 앱을 같이 써요 (같은 로그인, 같은 연결) */
      var app=m[0].getApps().length?m[0].getApp():m[0].initializeApp(CFG.firebase);
      return {app:app,fs:m[1],db:m[1].getFirestore(app)};
    });
    return base;
  }
  function auth(){
    if(!authP) authP=load().then(function(x){
      return import(BASE+'firebase-auth.js').then(function(a){authNow={x:x,a:a,auth:a.getAuth(x.app)};return authNow});
    });
    return authP;
  }
  function ref(x){return x.fs.doc(x.db,'show','state')}
  return {
    demo:false,
    watch:function(cb,onErr){
      var stop=null,dead=false;
      load().then(function(x){
        if(dead) return;
        stop=x.fs.onSnapshot(ref(x),function(snap){cb(snap.exists()?clean(snap.data()):null)},function(e){if(onErr) onErr(e)});
      },function(e){if(onErr) onErr(e)});
      return function(){dead=true;if(stop) stop()};
    },
    write:function(s){
      s=clean(s);if(!s) return Promise.reject(new Error('bad'));
      return load().then(function(x){return x.fs.setDoc(ref(x),{part:s.part,idx:s.idx,updatedAt:x.fs.serverTimestamp()})});
    },
    onUser:function(cb){auth().then(function(o){o.a.onAuthStateChanged(o.auth,cb)},function(){cb(null)})},
    /* 무대 담당 = Firestore 의 admins/<학교 이메일> 문서가 있는 계정 (콘솔에서 만들어요) */
    isAdmin:function(user){
      if(!user||!user.email) return Promise.resolve(false);
      return load().then(function(x){return x.fs.getDoc(x.fs.doc(x.db,'admins',user.email.toLowerCase()))}).then(function(d){return d.exists()},function(){return false});
    },
    /* 학교 마이크로소프트 365 계정으로 로그인해요.
       앱 ID와 비밀 값은 코드가 아니라 Firebase 콘솔(Authentication → Microsoft)에 들어가요.
       누른 순간에 팝업을 열어야 휴대폰 사파리가 막지 않아요. onUser 로 미리 불러 둬요. */
    signIn:function(){
      function go(o){
        var p=new o.a.OAuthProvider('microsoft.com');
        p.addScope('email');p.addScope('profile');
        p.setCustomParameters({tenant:CFG.school||'organizations',prompt:'select_account'});
        return o.a.signInWithPopup(o.auth,p);
      }
      return authNow?go(authNow):auth().then(go);
    },
    signOut:function(){return auth().then(function(o){return o.a.signOut(o.auth)})}
  };
}

window.LIVE=DEMO?demoBackend():(CFG.firebase&&CFG.firebase.apiKey?fbBackend():null);
})();
