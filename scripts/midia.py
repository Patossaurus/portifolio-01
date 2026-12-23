"""Prepara as midias do site (precisa de Pillow, cwebp e gif2webp).
- public/media/cards/<id>.webp : capa leve do carrossel (o card e desenhado em 1088 px)
- <imagem>-m.webp              : versao de 1200 px para celular (srcset)
- <gif>.webp                   : GIF convertido em WebP animado (o .gif sai do site)
- src/data/mediaInfo.ts        : largura, altura e se existe versao -m
Uso: python3 scripts/midia.py"""
import re, os, subprocess, sys, json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P='src/data/projects.ts'; t=open(P).read(); os.makedirs('public/media/cards',exist_ok=True)
run=lambda *a: subprocess.run(a,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
jobs=[]
for g in sorted(set(re.findall(r"'\./(media/[^']+)\.gif'",t))):
    s,d=f'public/{g}.gif',f'public/{g}.webp'
    if os.path.exists(s): jobs.append((lambda s=s,d=d:(run('gif2webp','-quiet','-lossy','-q','72','-m','4',s,'-o',d),os.remove(s))))
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda f:f(),jobs))
t=re.sub(r"('\./media/[^']+)\.gif'",r"\1.webp'",t); open(P,'w').write(t)
info={}; jobs=[]
for m in sorted(set(re.findall(r"'\./(media/[^']+\.(?:jpg|png|webp))'",t))):
    f='public/'+m; w,h=Image.open(f).size; big=w>1300 and not m.endswith('.webp')
    if big:
        d=re.sub(r'\.\w+$','-m.webp',f)
        if not os.path.exists(d) or os.path.getmtime(d)<os.path.getmtime(f): jobs.append((f,d,'1200','80'))
    info['./'+m]=[w,h,1 if big else 0]
def card(i,f):
    """Banner largo demais e emoldurado sobre ele mesmo desfocado, para o card nao cortar o titulo."""
    im=Image.open(f).convert('RGB'); w,h=im.size
    if w/h>2.1:
        W,H=1200,748; k=max(W/w,H/h); bg=im.resize((round(w*k),round(h*k)),Image.LANCZOS)
        x=(bg.width-W)//2; bg=bg.crop((x,0,x+W,H)).filter(ImageFilter.GaussianBlur(38)).point(lambda v:int(v*.55))
        fw=W; fg=im.resize((fw,round(h*fw/w)),Image.LANCZOS); m=Image.new('L',fg.size,255); d=ImageDraw.Draw(m); n=46
        for y in range(n): d.line((0,y,fw,y),fill=int(255*y/n)); d.line((0,fg.height-1-y,fw,fg.height-1-y),fill=int(255*y/n))
        bg.paste(fg,(0,round((H-fg.height)*.42)),m); im=bg
    elif w/h<1.4: im=im.crop((0,0,w,round(w/1.604)))  # titulo da arte fica embaixo e brigaria com a etiqueta
    elif w>1200: im=im.resize((1200,round(h*1200/w)),Image.LANCZOS)
    im.save(f'public/media/cards/{i}.webp',quality=84,method=5)
cards=re.findall(r"^    id: '([^']+)'.*?^    coverImage: '\./([^']+)'",t,re.S|re.M)
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda c:card(c[0],'public/'+c[1]),cards))
with ThreadPoolExecutor(6) as ex: list(ex.map(lambda j:run('cwebp','-quiet','-q',j[3],'-resize',j[2],'0',j[0],'-o',j[1]),jobs))
open('src/data/mediaInfo.ts','w').write('// Gerado por scripts/midia.py: [largura, altura, tem versao de celular]\nexport const MEDIA_INFO: Record<string, [number, number, number]> = '+json.dumps(info,indent=2)+';\n')
print(len(info),'midias,',len(jobs),'conversoes,',len(cards),'cards')
