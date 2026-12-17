# PiPi 작업 규칙

## 파일 구조
- `index.html` — 화면 뼈대(HTML)만. CSS·JS는 아래 파일을 불러온다.
- `css/style.css` — 모든 스타일(테마·질감 포함)
- `js/app.js` — 모든 기능 코드 (일반 스크립트, import/export 쓰지 않음)
- `build.py` — 위 파일들을 `dist/index.html` 한 파일로 합친다

## 규칙
- **커밋 전에 꼭 `python3 build.py`를 돌린다.** index.html의 `?v=` 버전표를 새로 찍어서, 폰(홈 화면 앱)이 예전 css/js를 붙잡고 있는 걸 막는다. 안 하면 새 JS + 옛 CSS가 섞여서 화면이 깨질 수 있다.
- 수정은 항상 나눠진 파일(index.html, css/, js/)에서 한다. `dist/`는 결과물이라 직접 고치지 않는다(.gitignore에 있음).
- 사용자가 "합친 파일 줘" / "파일 하나로" 라고 하면 `python3 build.py`를 돌려 `dist/index.html`을 건넨다. 합친 파일은 원래 단일 파일과 똑같은 보안 정책(CSP: 외부 스크립트 없음)으로 돌아간다.
- `js/app.js`에 `</script>`, `css/style.css`에 `</style>` 문자열을 넣지 않는다 (합칠 때 깨짐).
- 외부 스크립트·CDN은 붙이지 않는다. 붙여야 하면 먼저 피피에게 물어본다.
- 사용자·카드·AI에서 온 글자를 HTML 문자열의 속성값("…")에 넣을 땐 `esc` 말고 꼭 `escA`를 쓴다(따옴표까지 바꿔줌). 가능하면 innerHTML 대신 `h()`로 만든다.
- index.html CSP의 `script-src`에는 `'unsafe-inline'`을 다시 넣지 않는다(숨은 명령 실행 차단). 합친 파일(dist)만 예외.

## 보안(CSP) — 피피가 정한 것
- 보안 때문에 CSP는 **딱 두 파일만** 불러오게 허용한다: `https://nsz25.github.io/PiPi/js/app.js`, `https://nsz25.github.io/PiPi/css/style.css`. `'self'`(같은 주소 전체 허용)는 쓰지 않는다.
- 나중에 파일을 더 나누면, **새로 생긴 그 파일 주소만** CSP에 하나씩 추가한다. 폴더 전체나 `'self'`로 넓히지 않는다.
- 새 CSS/JS 파일을 추가하면 `build.py`도 같이 고친다: 합치기에 포함시키고, 합친 파일의 CSP는 원래대로(`script-src 'unsafe-inline'; style-src 'unsafe-inline';`) 돌아가게.
- 앱 주소(`nsz25.github.io/PiPi/`, 대소문자 그대로)가 바뀌면 CSP 주소도 같이 바꾼다. 안 바꾸면 앱이 하얀 화면이 된다.
