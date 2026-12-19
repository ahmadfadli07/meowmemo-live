import glob,base64,json
samples=[base64.b64encode(open(p,'rb').read()).decode() for p in sorted(glob.glob('*.wav'))]
open('index.html','w').write(open('page').read().replace('STYLES',open('style.css').read())+'const samples='+json.dumps(samples)+';\n'+'\n'.join(open(f+'.js').read() for f in ['features','model','cat','face','app','motion','pwa','reply'])+'</script></html>')
from pathlib import Path
from hashlib import sha256
assets=['index.html','manifest.webmanifest','worker.template',*sorted(glob.glob('icon-*.png'))]
revision=sha256(b''.join(Path(f).read_bytes() for f in assets)).hexdigest()[:16]
Path('sw.js').write_text(Path('worker.template').read_text().replace('BUILD_HASH',revision))
