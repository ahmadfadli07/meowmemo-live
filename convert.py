import xml.etree.ElementTree as ET,json
xml=open('../cat.xml').read()
c=ET.fromstring(xml).find('cascade')
r=[[[int(float(v)) for v in x.text.split()] for x in f.find('rects')] for f in c.find('features')]
st=[]
for s in c.find('stages'):
 w=[]
 for node in s.find('weakClassifiers'):
  _,_,i,t=node.findtext('internalNodes').split()
  w.append([r[int(i)],float(t),*map(float,node.findtext('leafValues').split())])
 st.append([float(s.findtext('stageThreshold')),w])
open('cat.js','w').write('/*'+xml.split('<!--')[1].split('-->')[0]+'*/\nconst stages='+json.dumps(st)+';')
