# Letra de iconos reducida: solo los iconos que usa la web. Repetir si se agrega un icono nuevo:  python3 .github/scripts/iconos.py  (pip install fonttools brotli)
import re,glob,os
from fontTools import subset
B='fonts/fontawesome/'; css=open(B+'css/all.min.css').read()
txt=' '.join(open(f).read() for f in glob.glob('*.html')+glob.glob('js/*.js')+glob.glob('css/*.css')+glob.glob('data/*.json') if 'iconos.css' not in f and 'biblia' not in f)
pal=set(re.findall(r'[a-z0-9]+(?:-[a-z0-9]+)*',txt)); usados={p[3:] for p in pal if p.startswith('fa-')}
pal|=usados; cods={int(x,16) for x in re.findall(r'\\(f[0-9a-f]{3}|e[0-9a-f]{3})\b',txt)}; reglas=[]; base=[]; vistos=set()
for sel,cuerpo in re.findall(r'([^{}]+)\{(content:"[^"]+")\}',css):
    n=[x for x in re.findall(r'\.fa-([a-z0-9-]+):before',sel) if x in pal]
    if not n: continue
    vistos|=set(n); reglas.append(','.join(f'.fa-{x}:before' for x in n)+'{'+cuerpo+'}')
    c=re.search(r'"\\([0-9a-f]+)"',cuerpo); cods.add(int(c[1],16) if c else ord(cuerpo.split('"')[1]))
sin=re.sub(r'@font-face\{[^}]*\}','',css); sin=re.sub(r'[^{}]+\{content:"[^"]+"\}','',sin)
cara=lambda fam,peso,f:f'@font-face{{font-family:"Font Awesome 6 {fam}";font-style:normal;font-weight:{peso};font-display:block;src:url(../fonts/iconos/{f}.woff2) format("woff2")}}'
os.makedirs('fonts/iconos',exist_ok=True)
for f in('fa-solid-900','fa-regular-400','fa-brands-400'):
    o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.glyph_names=False
    t=subset.load_font(B+f'webfonts/{f}.woff2',o); s=subset.Subsetter(o); s.populate(unicodes=cods); s.subset(t); subset.save_font(t,f'fonts/iconos/{f}.woff2',o); print(f,os.path.getsize(f'fonts/iconos/{f}.woff2'))
open('css/iconos.css','w').write(sin.rstrip()+cara('Brands',400,'fa-brands-400')+cara('Free',400,'fa-regular-400')+cara('Free',900,'fa-solid-900')+''.join(reglas))
estilo={x for x in usados if '.fa-'+x in sin}
print('css',os.path.getsize('css/iconos.css'),'iconos',len(reglas),'sin dibujo:',sorted(usados-vistos-estilo))
