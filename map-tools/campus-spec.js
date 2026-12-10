/* 학교 건물 설명서예요. 건물이 어떻게 생겼는지를 글자(숫자와 낱말)로만 적어 두고, campus.html 이 이걸 읽어서 입체 그림을 그려요.
   새 사진을 받으면 이 파일의 숫자와 낱말만 고치고 그림을 다시 그리면 돼요 (README "학교 입체 그림 다시 그리기").
   코드(campus.html)는 건드리지 않아도 돼요. 새 모양이 필요할 때만 campus.html 의 PART 목록에 하나 더해요.

   좌표: 부스 지도 좌표예요. x 는 동쪽, y 는 남쪽으로 커져요. 1 은 대략 0.3m, 한 층 높이는 16, 1층 바닥은 3.
   건물 한 채:
     x,y,w,d   돌리기 전 왼쪽 위(북서) 모서리와 가로(긴 쪽), 세로.  rot 돌린 각도(도, 시계 반대가 +).  fl 층수.
     e         땅 높이. 언덕 위면 hillE.  사이트(index.html)의 BLD 와 x,y,w,d,rot,fl 이 같아야 핀이 제자리에 서요.
     wall      벽 재료.  band  층마다 두르는 얇은 띠.  glass  창 유리.  roof  옥상 바닥(green 초록 방수, 없으면 눈).
     bay       창 한 칸 너비.  lit  불 켜진 창 비율(0~1).
     재료 이름: brick 붉은 벽돌, brick2 조금 어두운 벽돌, cream 밝은 돌띠, beige 베이지 타일, panel 밝은 회색 판,
               green 초록 방수 옥상, terra 붉은 기와, slate 짙은 청회색 지붕, brown 갈색 처마, glassD 짙은 유리
     parts     건물에 붙는 것들. side 는 붙는 면(S 남, N 북, E 동, W 서: 돌리기 전 기준), at 은 그 면에서의 자리(0 서쪽·북쪽 끝 ~ 1).
       gable   박공 탑 (w 너비, out 튀어나온 길이, rise 지붕 위로 솟은 높이, arch 1 이면 가운데 세로 유리창)
       canopy  현관 처마 (w, out, y 높이, curved 1 이면 둥근 처마, c 재료)
       steps   현관 앞 낮은 계단 (w, out, n 단 수)
       door    불 켜진 유리문 (w, fl 몇 층 바닥에 있는지: 0 이 1층, h 높이)
       dome    옥상 천문대 돔 (at 가로 자리, z 세로 자리 0 북 ~ 1 남, r 반지름)
       tank    옥상 둥근 통 (at, z, r, h)
       pent    옥상 위 작은 집 (at [시작,끝], z [시작,끝], h, roof 'slate' 처럼 재료를 주면 박공지붕)
       unit    옥상 기계 상자 (at [시작,끝], z [시작,끝], h)
       link    옆 건물로 이어지는 통로 (side, at, w, out, fl 몇 층까지)
   확실하지 않은 곳에는 "TODO" 를 적어 뒀어요. 사진이 오면 거기부터 고쳐요. */
window.SPEC={
  /* 우암관이 선 언덕 높이 = 예지관 2층 바닥(3 + 16). 그래서 다리가 평평하게 이어져요 */
  hillE:19,
  blds:{
    /* 예지관: 붉은 벽돌에 층마다 밝은 띠, 초록 옥상. 서쪽 옥상에 흰 돔 둘(천문대), 남쪽 가운데 아치 유리창 박공 탑과 둥근 갈색 처마.
       사진: 운동장에서 본 남쪽 면, 남동쪽 하늘에서 본 사진. 도면: 돔은 서쪽 1/4 안에 있어요. */
    yj:{name:'예지관',x:380,y:408,w:460,d:104,fl:4,rot:0,wall:'brick',band:'cream',glass:'glassD',roof:'green',bay:11.5,lit:.12,
      parts:[
        {k:'gable',side:'S',at:.5,w:38,out:6,rise:18,arch:1},
        {k:'canopy',side:'S',at:.5,w:34,out:14,y:16,curved:1,c:'brown'},
        {k:'steps',side:'S',at:.5,w:52,out:12,n:3},
        {k:'dome',at:.11,z:.55,r:13},{k:'dome',at:.235,z:.5,r:16},{k:'tank',at:.3,z:.3,r:5.5,h:8},
        {k:'pent',at:[.32,.43],z:[.5,.82],h:12,roof:'slate'},
        {k:'pent',at:[.48,.53],z:[.08,.4],h:14},
        {k:'unit',at:[.6,.66],z:[.2,.36],h:5},{k:'unit',at:[.72,.76],z:[.55,.7],h:4},{k:'unit',at:[.82,.9],z:[.18,.4],h:6},
        {k:'door',side:'W',at:.36,w:12,fl:1,h:12},            /* 다리가 닿는 2층 서쪽 문 */
        {k:'link',side:'E',at:.5,w:20,out:13,fl:2}
      ]},
    /* 융합인재관: 예지관 동쪽. TODO 사진 없음. 지금은 밝은 베이지 타일에 큰 유리창으로 그려요 */
    yh:{name:'융합인재관',x:852,y:330,w:118,d:248,fl:5,rot:0,wall:'beige',band:'cream',glass:'glass',roof:'',bay:10.4,lit:.14,
      parts:[
        {k:'pent',at:[.55,.84],z:[.34,.47],h:13},
        {k:'unit',at:[.2,.46],z:[.1,.19],h:6},{k:'unit',at:[.58,.84],z:[.74,.84],h:6},{k:'unit',at:[.16,.32],z:[.58,.7],h:4.5},
        {k:'door',side:'S',at:.5,w:30,fl:0,h:11},{k:'canopy',side:'S',at:.5,w:44,out:11,y:14.5,c:'cream'}
      ]},
    /* 우암관: 언덕 위에 꺾인 모양으로 서 있어요. 두 날개(wa, wa2)와 꺾이는 모서리(gate.hub).
       TODO 바깥 사진을 아직 못 받아서 벽 색, 창 모양, 층수는 다른 건물과 같은 붉은 벽돌로 짐작했어요. */
    wa:{name:'우암관',x:162,y:122,w:272,d:52,fl:4,rot:-25,e:'hill',wall:'brick',band:'cream',glass:'glassD',roof:'',bay:12.2,lit:.12,
      parts:[{k:'unit',at:[.08,.17],z:[.25,.6],h:5},{k:'unit',at:[.74,.81],z:[.2,.7],h:6}]},
    wa2:{name:'우암관',x:-6,y:258,w:215,d:52,fl:4,rot:-47,e:'hill',wall:'brick',band:'cream',glass:'glassD',roof:'',bay:12.2,lit:.12,
      parts:[{k:'unit',at:[.1,.2],z:[.25,.6],h:5},{k:'unit',at:[.67,.75],z:[.2,.7],h:6}]},
    /* 아람관: 운동장 서쪽의 작은 건물. TODO 사진 없음 */
    ar:{name:'아람관',x:338,y:640,w:56,d:60,fl:2,rot:0,wall:'brick',band:'cream',glass:'glassD',roof:'',bay:10.5,lit:.2,
      parts:[{k:'door',side:'E',at:.5,w:12,fl:0,h:11}]}
  },
  /* 우암관 입구.
     - hub: 두 날개가 만나는 모서리 탑(지도 좌표, 반지름). plaza: 다리가 닿는 둥근 마당(언덕 위, 예지관 2층 높이).
     - stair: 마당에서 바로 우암관 2층으로 올라가는 큰 바깥 계단. 계단 아래·뒤가 1층 입구예요.
       계단을 보고 섰을 때 왼쪽에 우암공통강의실4(우공강4)가 있어요. 사진이 오면 w(폭), rise(높이), 칸 수를 고쳐요.
     - notes 는 로드뷰를 만들 때 쓸 메모예요 */
  gate:{hub:{x:172,y:205,r:30},plaza:{x:242,y:313,r:46},
    stair:{w:30,run:34,rise:16,steps:12},
    notes:{left:'우암공통강의실4',behind:'1층 입구',up:'2층 현관'}},
  /* 다리: 예지관 2층 서쪽 문 ↔ 우암관 앞 둥근 마당. 지붕이 없고 양옆에 난간만 있어요 (index.html 의 BRG 와 같은 자리) */
  bridge:{x0:381,y0:445,x1:274,y1:343,w:15,roof:false},
  /* 지도(OpenStreetMap)에서 모양을 가져온 건물: campus-data.js 의 blds 번호로 가리켜요 */
  osm:[
    {i:3,name:'의행관',fl:4,wall:'brick',band:'cream',roof:'terra'},   /* 기숙사: 붉은 벽돌에 붉은 기와 경사 지붕 */
    {i:2,name:'창의인재관',fl:4,wall:'panel',band:'cream'},            /* TODO 사진 없음 */
    {i:0,fl:3,wall:'wN2'},{i:1,fl:3,wall:'wN'}                         /* 학교 밖 이웃 건물 */
    /* 4 번(운동장 남쪽, 더 먼 곳)은 국민생활관이에요. 우리 학교가 아니라서 그리지 않아요 */
  ],
  /* 운동장: 잔디가 아니라 모래예요. 북쪽(예지관 쪽)에 돌 스탠드와 초록 차양, 가운데 계단 */
  field:{surface:'sand',stand:{depth:30,rows:5,gap:[556,590]},shade:'green'}
};
