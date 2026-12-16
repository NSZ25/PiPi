#!/usr/bin/env python3
"""나눠진 파일(index.html + css/style.css + js/app.js)을 index.html 한 파일로 합친다.
사용법: python3 build.py   ->  dist/index.html 생성
"""
import pathlib
root = pathlib.Path(__file__).resolve().parent
html = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'css' / 'style.css').read_text(encoding='utf-8')
js = (root / 'js' / 'app.js').read_text(encoding='utf-8')

LINK = '<link rel="stylesheet" href="css/style.css">\n'
SCRIPT = '<script src="js/app.js"></script>'
CSP_SPLIT = "script-src https://nsz25.github.io/PiPi/js/app.js 'unsafe-inline'; style-src https://nsz25.github.io/PiPi/css/style.css 'unsafe-inline';"
CSP_SINGLE = "script-src 'unsafe-inline'; style-src 'unsafe-inline';"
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
