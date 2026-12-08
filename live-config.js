/* 공연 진행 연결 설정이에요.
   Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹)의 firebaseConfig 값을 firebase 에 넣으면 켜져요.
   이 값은 공개돼도 괜찮아요. 누가 쓸 수 있는지는 Firestore 보안 규칙(firestore.rules)이 막아요.
   apiKey 가 비어 있으면 공연 진행 표시는 꺼져 있고, 사이트는 지금처럼 동작해요. */
window.LIVE_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyADZK-jdkxlR0Y1Oe3OwEIXS4MJLDB67pk',
    authDomain: 'cheonnyeonje-2026.firebaseapp.com',
    projectId: 'cheonnyeonje-2026',
    storageBucket: 'cheonnyeonje-2026.firebasestorage.app',
    messagingSenderId: '256701113094',
    appId: '1:256701113094:web:1bd358b1dd9e23e2c3f487'
  },
  /* 무대 담당은 학교 마이크로소프트 365 계정으로 로그인해요.
     이 도메인의 학교 계정만 로그인 창에 받아요. 학교 테넌트 ID(숫자와 글자로 된 긴 값)로 바꿔도 돼요. */
  school: 'sshs.hs.kr'
};
