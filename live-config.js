/* 공연 진행 연결 설정이에요.
   Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹)의 firebaseConfig 값을 firebase 에 넣으면 켜져요.
   이 값은 공개돼도 괜찮아요. 누가 쓸 수 있는지는 Firestore 보안 규칙(firestore.rules)이 막아요.
   firebase 가 null 이면 공연 진행 표시는 꺼져 있고, 사이트는 지금처럼 동작해요. */
window.LIVE_CONFIG = {
  firebase: null,
  /* 무대 담당 로그인 창에서 이 도메인의 학교 계정을 먼저 보여 줘요 */
  adminDomain: 'shss.hs.kr'
};
