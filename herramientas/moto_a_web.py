# Pasa la moto electrica (diseno 'Chasis de chapa' en Claude 3D Builds) a public/moto/
# Uso: exportar el diseno con  model.export ... moto.json  y luego:  python3 herramientas/moto_a_web.py moto.json
import sys,json,base64,numpy as np,re,collections,os
d=json.load(open(sys.argv[1]));O='public/moto';os.makedirs(O,exist_ok=True)
G=[('Ruedas',r'llanta|neum|buje|eje delantero|eje de la rueda'),('Frenos',r'freno|pinza|disco|maneta'),('Transmisión',r'cadena|corona|pi[nñ][oó]n|tensor'),('Dirección y horquilla',r'horquilla|tija|botella|barras|manillar|torreta|pu[nñ]o|almohadilla|direcci|cazoleta|pletina'),('Suspensión trasera',r'amortiguador|basculante'),('Asiento y guardabarros',r'asiento|guardabarros'),('Reposapiés',r'reposapi|posapi|estribo'),('Motor',r'motor'),('Caja y morro',r'caja|morro|tapa|chapa|bater|cartela|contraplaca|escuadra|cables|bisagra|cierre|junta|refuerzo'),('Tornillería y piezas pequeñas',r'.')]
B=bytearray();S={};P=[]
def dec(s,t):return np.frombuffer(base64.b64decode(s),t)
mn=np.full(3,1e9);mx=-mn
for b in d['bodies']:
    k=b['shape']
    if k not in S:
        s=d['shapes'][k];p=dec(s['positions'],'<f4');i=dec(s['indices'],'<u4')
        S[k]=dict(p=len(B),np=len(p),i=len(B)+p.nbytes,ni=len(i));B+=p.tobytes()+i.tobytes();S[k]['_']=p.reshape(-1,3)
    M=np.array(b['matrix'],float).reshape(4,4)
    if abs(M[3,:3]).sum()>1e-9:M=M.T
    M=M if abs(M[3,:3]).sum()<1e-9 else M.T
    q=S[k]['_']@M[:3,:3].T+M[:3,3];a,z=q.min(0),q.max(0);mn=np.minimum(mn,a);mx=np.maximum(mx,z)
    n=b['path'][-1].replace('_',',') if '_ ' in b['path'][-1] else b['path'][-1]
    n=re.sub(r'\[\d+\]$','',n).strip();n=n[0].upper()+n[1:]
    t='Tornillería y piezas pequeñas' if re.match(r'(?i)tornillo|tuerca|arandela|rodamiento|separador|pasador|varilla',n) else next(g for g,r in G if re.search(r,n,re.I))
    P.append(dict(n=n,g=t,s=k,m=[round(x,6) for x in M.T.flatten().tolist()],c=b.get('color') or '#9aa3ad',t=[round(x) for x in sorted((z-a).tolist(),reverse=True)]))
ks=list(S);[S[k].pop('_') for k in ks]
for p in P:p['s']=ks.index(p['s'])
json.dump(dict(f=[S[k] for k in ks],p=P,min=mn.round(1).tolist(),max=mx.round(1).tolist()),open(O+'/datos.json','w'),ensure_ascii=False,separators=(',',':'))
open(O+'/modelo.bin','wb').write(B);print(len(P),'piezas',len(B)/1e6,'MB',mn.round(),mx.round())
c=collections.defaultdict(collections.Counter)
for p in P:c[p['g']][p['n']]+=1
for g in c:print(g,':',dict(c[g]))
