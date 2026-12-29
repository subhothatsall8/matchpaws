from pathlib import Path
import re,base64,mimetypes
d=Path('dist')
def uri(name):
    p=d/name
    return 'data:'+(mimetypes.guess_type(str(p))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
html=(d/'index.html').read_text()
html=re.sub(r'<script [^>]+></script>','',html)
css=next(d.glob('assets/index*.css')).read_text(encoding='utf8')
# Only Latin text is required for the two built-in locales. Other input uses system fallback.
css=re.sub(r'@font-face\{[^}]+\}',lambda m:m[0] if 'geist-latin-wght' in m[0] or 'instrument-serif-latin-400' in m[0] else '',css)
css=re.sub(r'url\(["\x27]?(?:\./)?([\w.-]+\.woff2?)["\x27]?\)',lambda m:'url('+uri('assets/'+m[1])+')',css)
html=re.sub(r'<link [^>]+>',lambda m:'<style>'+css+'</style>',html)
js=next(d.glob('assets/index*.js')).read_text(encoding='utf8')
assert len(list(d.glob('assets/*.js')))==1
js=js.replace('./rescue.webp',uri('rescue.webp')).replace('./pilot.zip',uri('pilot.zip')).replace('./milo.png',uri('milo.webp')).replace('</script','<\\/script')
Path('MatchPaws.html').write_text(html.replace('</body>','<script type="module">'+js+'</script></body>'),encoding='utf8')
