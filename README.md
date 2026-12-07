# 청춘 · 2026 서울과학고 천년제

제38회 천년제(2026년 12월 29일)의 부스 지도, 로드뷰, 공연 순서 사이트예요.

사이트 주소: https://honggulee1.github.io/cheonnyeonje-2026/

| 파일 | 내용 |
| --- | --- |
| `index.html` | 사이트 전체 (HTML·CSS·JS 한 파일) |
| `img/booth-01.svg` … `img/booth-24.svg` | 부스 체험 장면 그림 |
| `campus.jpg` | 아래쪽 배경 그림 |
| `booth-scenes/` | 부스 그림을 만드는 파이썬 스크립트 |
| `me.js`, `me.css` | 내 4타임: 학번을 넣으면 4타임 활동과 장소를 보여 줘요 |
| `me-data.js` | 4타임 배정 (학번 해시와 활동만) |
| `me-tools/` | 배정표로 `me-data.js`를 만드는 파이썬 스크립트 |

## 4타임 배정 올리기

배정표(학번, 활동)를 CSV로 저장해 **저장소 폴더 밖에** 두고, 저장소 폴더에서 실행해요.
학번은 4자리예요 (2학년 1반 5번 → 2105). 학년, 반, 번호 열이 따로 있어도 돼요.

```
python -I me-tools/make_me_data.py 저장소밖/배정표.csv me-data.js
```

`me-data.js`에는 학번과 이름 대신 해시와 활동만 들어가요. 명단 파일(`.csv`, `.xlsx`)은 절대 올리지 않아요.
장소나 모이는 시간이 정해지면 `me.js` 맨 위 `ACTS`를 고쳐요. 주소 끝에 `?me=demo#me`를 붙이면 가짜 배정으로 화면을 미리 볼 수 있어요.

## 부스 그림 다시 만들기

```
cd booth-scenes
python make_scenes.py 출력폴더
```

출력 폴더에 `booth-XX.svg`와 미리보기 `sheet.html`이 생겨요. 확인한 뒤 SVG만 `img/`에 복사하세요.

지도 바닥의 건물 윤곽은 © OpenStreetMap contributors 데이터를 썼어요.
