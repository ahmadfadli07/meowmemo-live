import glob,base64,json
samples=[base64.b64encode(open(p,'rb').read()).decode() for p in sorted(glob.glob('*.wav'))]
open('index.html','w').write(open('page').read()+'const samples='+json.dumps(samples)+';\n'+'\n'.join(open(f+'.js').read() for f in ['features','model','cat','face','app','motion'])+'</script></html>')
