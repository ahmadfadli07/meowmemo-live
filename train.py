import numpy as np, json,glob,os,wave,subprocess
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import LeaveOneGroupOut,cross_val_predict
from sklearn.metrics import classification_report
files=sorted(glob.glob('../dataset/*.wav'))
data=[]
for path in files:
 with wave.open(path) as a:
  assert a.getframerate()==8000
  x=np.frombuffer(a.readframes(a.getnframes()),'<i2').astype(float)/32768
  data.append(x.tolist())
js=open('features.js').read()+';console.log(JSON.stringify(JSON.parse(require("fs").readFileSync(0)).map(x=>features(Float32Array.from(x))?.v)))'
V=json.loads(subprocess.check_output(['node','-e',js],input=json.dumps(data).encode()))
X=[];Y=[];G=[]
for path,v in zip(files,V):
 if v:
  a,b,*_=os.path.basename(path).split('_');X.append(v);Y.append('BFI'.index(a));G.append(b)
model=RandomForestClassifier(n_estimators=96,max_depth=9,min_samples_leaf=3,random_state=11,class_weight='balanced')
p=cross_val_predict(model,X,Y,groups=G,cv=LeaveOneGroupOut(),method='predict_proba')
print(len(set(G)),len(X),classification_report(Y,p.argmax(1)))
model.fit(X,Y)
def tree(t,i=0):
 if t.children_left[i]<0:
  a=t.value[i][0];return list(np.round(a/a.sum(),4))
 return [int(t.feature[i]),round(t.threshold[i],7),tree(t,t.children_left[i]),tree(t,t.children_right[i])]
open('model.js','w').write('const forest='+json.dumps([tree(m.tree_) for m in model.estimators_])+';')
for k in range(3):
 i=max((i for i in range(len(X)) if Y[i]==k),key=lambda i:p[i,k])
 print(files[[j for j,v in enumerate(V) if v][i]],p[i])
