import glob,base64,json
from hashlib import sha256
samples=[base64.b64encode(open(p,'rb').read()).decode() for p in sorted(glob.glob('*.wav'))]
html=open('page').read().replace('STYLES',open('style.css').read())+'const samples='+json.dumps(samples)+';\n'+'\n'.join(open(f+'.js').read() for f in ['features','model','cat','face','app','motion','pwa','reply'])+'</script></html>'
# The Content Security Policy only allows this exact inline script, so its hash is rebuilt every time.
script=html[html.rindex('<script>')+8:html.rindex('</script>')]
html=html.replace('SCRIPT_HASH','sha256-'+base64.b64encode(sha256(script.encode()).digest()).decode(),1)
open('index.html','w').write(html)
from pathlib import Path
assets=['index.html','manifest.webmanifest','worker.template',*sorted(glob.glob('icon-*.png'))]
revision=sha256(b''.join(Path(f).read_bytes() for f in assets)).hexdigest()[:16]
Path('sw.js').write_text(Path('worker.template').read_text().replace('BUILD_HASH',revision))
