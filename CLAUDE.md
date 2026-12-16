# PiPi 작업 규칙

## 파일 구조
- `index.html` — 화면 뼈대(HTML)만. CSS·JS는 아래 파일을 불러온다.
- `css/style.css` — 모든 스타일(테마·질감 포함)
- `js/app.js` — 모든 기능 코드 (일반 스크립트, import/export 쓰지 않음)
- `build.py` — 위 파일들을 `dist/index.html` 한 파일로 합친다

## 규칙
- 수정은 항상 나눠진 파일(index.html, css/, js/)에서 한다. `dist/`는 결과물이라 직접 고치지 않는다(.gitignore에 있음).
- 사용자가 "합친 파일 줘" / "파일 하나로" 라고 하면 `python3 build.py`를 돌려 `dist/index.html`을 건넨다. 합친 파일은 원래 단일 파일과 똑같은 보안 정책(CSP: 외부 스크립트 없음)으로 돌아간다.
- `js/app.js`에 `</script>`, `css/style.css`에 `</style>` 문자열을 넣지 않는다 (합칠 때 깨짐).
- CSP의 `'self'`는 우리 저장소 안 파일(css/js)을 불러오려고만 넣은 것. 외부 스크립트·CDN은 붙이지 않는다. 붙여야 하면 먼저 피피에게 물어본다.
- 새 CSS/JS 파일을 추가하면 `build.py`도 같이 고쳐서 합치기에 포함시킨다.
