/* 내 4타임 로그인 설정이에요. me.js 와 me-tools/upload.html 이 같이 써요.
   Firebase 값은 live-config.js 와 같아요. 공개돼도 괜찮아요.
   누가 무엇을 읽고 쓸 수 있는지는 Firestore 보안 규칙(firestore.rules)이 막아요. */
window.ME_CONFIG = {
  firebase: {
    apiKey: 'AIzaSyADZK-jdkxlR0Y1Oe3OwEIXS4MJLDB67pk',
    authDomain: 'cheonnyeonje-2026.firebaseapp.com',
    projectId: 'cheonnyeonje-2026',
    storageBucket: 'cheonnyeonje-2026.firebasestorage.app',
    messagingSenderId: '256701113094',
    appId: '1:256701113094:web:1bd358b1dd9e23e2c3f487'
  },
  /* 학교 마이크로소프트 365 계정으로 로그인해요. 이 도메인의 학교 계정만 받아요. */
  school: 'sshs.hs.kr'
};
