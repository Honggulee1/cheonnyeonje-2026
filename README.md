# 청춘 · 2026 서울과학고 천년제

제38회 천년제(2026년 12월 29일)의 부스 지도, 로드뷰, 공연 순서 사이트예요.

사이트 주소: https://honggulee1.github.io/cheonnyeonje-2026/

| 파일 | 내용 |
| --- | --- |
| `setlist.js` | 공연 순서 (사이트와 무대 담당 페이지가 같이 써요) |
| `admin.html` | 무대 담당 페이지: "이 팀 끝났어요"를 누르면 모든 화면에 반영돼요 |
| `live.js`, `live.css`, `live-core.js` | 공연 순서에 지금 팀, 다음 팀, 내 차례 표시 |
| `live-config.js` | 공연 진행 연결 설정 (Firebase) |
| `index.html` | 사이트 전체 (HTML·CSS·JS 한 파일) |
| `img/booth-01.svg` … `img/booth-24.svg` | 부스 체험 장면 그림 |
| `campus.jpg` | 아래쪽 배경 그림 |
| `booth-scenes/` | 부스 그림을 만드는 파이썬 스크립트 |
| `me.js`, `me.css` | 내 4타임: 학교 계정으로 로그인하면 내 4타임 활동과 장소를 보여 줘요 |
| `me-config.js` | 내 4타임 로그인 설정 (Firebase 값, 공개돼도 괜찮아요) |
| `me-tools/upload.html` | 4타임 배정표(CSV)를 올리는 페이지 |
| `me-tools/match_roster.py` | 학번이나 이름으로 된 배정표에 교번을 붙여 올릴 CSV로 바꿔요 |
| `firestore.rules` | Firestore 보안 규칙 (공연 진행, 내 4타임) |

## 4타임 배정 올리기

학생은 학교 마이크로소프트 계정(@sshs.hs.kr)으로 로그인해야 자기 배정을 볼 수 있어요. 다른 사람 배정은 볼 수 없어요 (`firestore.rules`의 `me4`).
한 번 로그인하면 그 기기에서는 다음부터 자동으로 로그인돼요.

1. 배정표에 학교 계정 번호(교번, 24001 같은 5자리)나 학교 이메일 열과 활동 열이 있으면 CSV로 저장해요.
   학년·반·번호(2105 같은 4자리)나 이름만 있으면, 학번·이름·교번 명단으로 교번을 붙인 CSV를 만들어요 (명단과 배정표 모두 저장소 밖에 둬요):
   ```
   python -I me-tools/match_roster.py 저장소밖/명단.xlsx 저장소밖/배정표.xlsx
   ```
   배정표 옆에 `배정표_업로드용.csv`가 생겨요. 교번과 활동만 들어가요. 학번과 이름이 명단과 다르거나, 같은 이름이 둘이면 알려 주고 만들지 않아요.
2. 사이트 주소 뒤에 `me-tools/upload.html`을 붙여 열고, admins에 등록된 학교 계정으로 로그인해요.
3. CSV를 골라 확인한 뒤 올려요. 명단 파일은 브라우저 안에서만 읽어요. 이름은 올라가지 않아요.

명단 파일(`.csv`, `.xlsx`)은 절대 저장소에 올리지 않아요. 천년제가 끝나면 같은 페이지의 "올린 배정 모두 지우기"로 지워요.
장소나 모이는 시간이 정해지면 `me.js` 맨 위 `ACTS`를 고쳐요. 주소 끝에 `?me=demo#me`를 붙이면 로그인 없이 가짜 배정으로 화면을 미리 볼 수 있어요 (`me-tools/upload.html?demo`도 같아요).

## 부스 그림 다시 만들기

```
cd booth-scenes
python make_scenes.py 출력폴더
```

출력 폴더에 `booth-XX.svg`와 미리보기 `sheet.html`이 생겨요. 확인한 뒤 SVG만 `img/`에 복사하세요.

지도 바닥의 건물 윤곽은 © OpenStreetMap contributors 데이터를 썼어요.

## 공연 진행 켜기

무대 담당이 `admin.html`에서 "이 팀 끝났어요"를 누르면, 사이트의 공연 순서에 지금 팀과 다음 팀이 바로 떠요. 공연하는 사람은 목록에서 내 팀을 눌러 두면 내 차례까지 남은 팀 수가 떠요.
`live-config.js`의 `apiKey`가 비어 있으면 꺼져 있고, 사이트는 원래대로 동작해요.

1. Firebase 콘솔에서 프로젝트를 만들고 Firestore(위치 서울, 프로덕션 모드)를 켜요. 프로젝트 설정 → 내 앱(웹)의 `firebaseConfig` 값을 `live-config.js`와 `me-config.js`의 `firebase`에 똑같이 넣어요. 공개돼도 되는 값이에요.
2. 학교 마이크로소프트(Microsoft Entra)에 앱을 등록해요.
   - 지원되는 계정 유형은 꼭 "이 조직 디렉터리의 계정만(단일 테넌트)"으로 해요. 다른 조직 계정이 학교 이메일을 흉내 내는 걸 막아요.
   - 리디렉션 URI(웹): `https://cheonnyeonje-2026.firebaseapp.com/__/auth/handler`
3. Firebase 콘솔 → Authentication → 로그인 방법 → Microsoft를 켜고 (내 4타임 로그인도 같이 켜져요), 2번 앱의 애플리케이션(클라이언트) ID와 클라이언트 비밀 값을 넣어요. 비밀 값은 저장소나 채팅에 올리지 않아요. 설정 탭의 승인된 도메인에 `honggulee1.github.io`를 넣어요.
4. Firestore → 규칙에 `firestore.rules` 내용을 그대로 붙여 넣고 게시해요.
5. 무대 담당 등록: Firestore → 데이터에서 `admins` 컬렉션을 만들고, 무대 담당의 학교 이메일(`학번@sshs.hs.kr`)을 문서 ID로 해서 문서를 하나씩 만들어요. 필드는 아무거나 하나 넣으면 돼요. 이메일은 콘솔에만 넣고 저장소에는 넣지 않아요. 등록했는데도 안 된다고 나오면, 무대 담당 페이지에 뜬 주소를 그대로 문서 ID로 넣어요.
6. 무대 담당은 https://honggulee1.github.io/cheonnyeonje-2026/admin.html 에서 학교 계정으로 로그인해요. 카카오톡 안 브라우저에서는 로그인이 잘 안 되니 사파리나 크롬으로 열어요.

미리 보기: 같은 브라우저에서 `admin.html?live=demo`와 `?live=demo#show`를 탭 두 개로 열면 서버 없이 주고받는 걸 볼 수 있어요. 명단이 비어 있으면 가짜 팀으로 채워져요.

무료 요금제의 하루 읽기 한도는 5만 번이에요. 보고 있는 사람 한 명이 순서가 바뀔 때마다 한 번 읽으니, 500명이 보고 팀이 40번 바뀌어도 2만 번쯤이에요.

## 예지관 로드뷰와 3D 모형
- 부스를 누르면 원래 로드뷰(시안 1)가 열려요. 바닥을 누르면 그 자리까지 걸어가요(시안 2의 걷는 방식).
- 지도 왼쪽 위 `예지관 층별로 펼쳐 보기` 버튼은 층별로 펼친 건물 모형(`yj3d/model.html`, 시안 3)을 열어요. 모형의 1, 2, 3타임 버튼은 사이트의 타임 버튼과 같이 움직여요.
- 예지관 부스를 3D로 걷기(`yj3d/walk.html`)로 열고 싶으면 `index.html`의 `var RV3D_ON=false;`를 `true`로 바꿔요.
- 3D를 넣기 전 사이트 전체는 git 태그 `roadview-sian1`에 남아 있어요.
- `yj3d/data.js`는 index.html에서 뽑은 예지관 방 자료예요. 방이나 부스 자리가 바뀌면 다시 뽑아야 해요. 이름, 설명, 운영 타임은 사이트에서 열 때 index.html 값을 그대로 읽어요.
