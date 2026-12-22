#!/usr/bin/env python3
"""나눠진 파일(index.html + css/style.css + js/app.js + fonts/)을 index.html 한 파일로 합친다.
사용법: python3 build.py   ->  index.html의 버전표(?v=)를 새로 찍고, dist/index.html 생성

버전표: css/js 내용이 바뀌면 ?v= 값도 바뀌어서, 폰이 예전 파일을 붙잡고 있지 않고 새 파일을 받아요.
(CSP는 주소의 ?v= 부분은 안 봐서 허용 목록은 그대로예요)
"""
import base64, pathlib, hashlib, re
root = pathlib.Path(__file__).resolve().parent
css = (root / 'css' / 'style.css').read_text(encoding='utf-8')
js = (root / 'js' / 'app.js').read_text(encoding='utf-8')
html = (root / 'index.html').read_text(encoding='utf-8')
ver = lambda s: hashlib.sha1(s.encode('utf-8')).hexdigest()[:10]
stamped = re.sub(r'href="css/style\.css(\?v=[0-9a-f]+)?"', f'href="css/style.css?v={ver(css)}"', html)
stamped = re.sub(r'src="js/app\.js(\?v=[0-9a-f]+)?"', f'src="js/app.js?v={ver(js)}"', stamped)
if stamped != html:
    (root / 'index.html').write_text(stamped, encoding='utf-8')
    print('버전표 갱신: index.html')
html = re.sub(r'(css/style\.css|js/app\.js)\?v=[0-9a-f]+', r'\1', stamped)

LINK = '<link rel="stylesheet" href="css/style.css">\n'
SCRIPT = '<script src="js/app.js"></script>'
CSP_SPLIT = "script-src https://nsz25.github.io/PiPi/js/app.js; style-src https://nsz25.github.io/PiPi/css/style.css 'unsafe-inline';"
CSP_SINGLE = "script-src 'unsafe-inline'; style-src 'unsafe-inline';"
# 글꼴 파일: 나눠진 앱은 fonts/에서 고른 것만 받고, 합친 파일에는 전부 글자로 바꿔 넣는다
FONT_URL = re.compile(r'url\(\.\./fonts/([\w-]+\.woff2)\)')
allow = set(re.findall(r'https://nsz25\.github\.io/PiPi/fonts/([\w-]+\.woff2)', html))
used = set(FONT_URL.findall(css))
if used != allow:
    raise SystemExit(f'css의 글꼴과 CSP font-src가 다름: {sorted(used ^ allow)}')
css = FONT_URL.sub(lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((root / 'fonts' / m[1]).read_bytes()).decode() + ')', css)
html = re.sub(r'font-src data:[^"]*"', 'font-src data:"', html)
for need in (LINK, SCRIPT, CSP_SPLIT):
    if html.count(need) != 1:
        raise SystemExit(f'index.html에서 찾을 수 없음(또는 여러 개): {need!r}')
if '</script' in js.lower() or '</style' in css.lower():
    raise SystemExit('JS/CSS 안에 </script> 또는 </style> 문자열이 있어 합칠 수 없음')

out = (html.replace(LINK, '<style>\n' + css + '</style>', 1)
           .replace(SCRIPT, '<script>\n' + js + '</script>', 1)
           .replace(CSP_SPLIT, CSP_SINGLE, 1))
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'index.html').write_text(out, encoding='utf-8')
print('완료: dist/index.html', len(out.encode('utf-8')), 'bytes')
