# 청춘 · 2026 서울과학고 천년제

제38회 천년제(2026년 12월 29일)의 부스 지도, 로드뷰, 공연 순서 사이트예요.

사이트 주소: https://honggulee1.github.io/cheonnyeonje-2026/

| 파일 | 내용 |
| --- | --- |
| `index.html` | 사이트 전체 (HTML·CSS·JS 한 파일) |
| `img/booth-01.svg` … `img/booth-24.svg` | 부스 체험 장면 그림 |
| `campus.jpg` | 아래쪽 배경 그림 |
| `booth-scenes/` | 부스 그림을 만드는 파이썬 스크립트 |

## 부스 그림 다시 만들기

```
cd booth-scenes
python make_scenes.py 출력폴더
```

출력 폴더에 `booth-XX.svg`와 미리보기 `sheet.html`이 생겨요. 확인한 뒤 SVG만 `img/`에 복사하세요.

지도 바닥의 건물 윤곽은 © OpenStreetMap contributors 데이터를 썼어요.
