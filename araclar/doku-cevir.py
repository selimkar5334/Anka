# Poly Haven (CC0) dokularını ve gökyüzlerini oyun için küçültür. Oyunun kendisi bu dosyayı kullanmaz.
# Çalıştırma: python doku-cevir.py <indirilen klasör> <çıktı klasörü>   (pillow ve numpy gerekir)
# Klasörde her doku için <ad>_diff.jpg, <ad>_nor.jpg, <ad>_ao.jpg; her gökyüzü için <ad>.hdr bulunmalı.
import sys,json,numpy as np
from PIL import Image
S,O=sys.argv[-2:]
# oyundaki ad: (kaynak, parlaklık hedefi, doygunluk, renk çarpanı, gölge oranı)
D={'sand':('dry_ground_rocks',.60,.75,(1.03,1,.95)),'tuff':('cliff_side',.60,.55,(1.04,1,.95)),'brick':('sandstone_blocks_05',.62,1,(1.02,1,.95)),'dirt':('cobblestone_square',.44,.9,(1,1,1)),'plaster':('painted_plaster_wall',.78,.6,(1,1,1)),
'wood':('brown_planks_03',.44,1.25,(1.12,1,.86)),'crate':('wood_planks_dirt',.46,.8,(1.05,1,.92)),'metal':('container_side',.80,0,(1,1,1)),'concrete':('concrete_floor_worn_001',.40,.6,(1.03,1,.96)),'snow':('snow_02',.88,.3,(.98,1,1.03)),
'castle':('castle_wall_slates',.50,.65,(1,1,1.02)),'rock':('rock_face_03',.52,.85,(1.04,1,.94)),'slab':('large_floor_tiles_02',.38,.6,(1,1,1)),'marble':('marble_01',.54,.6,(1,1,1)),'grass':('leafy_grass',.40,1.15,(.80,1.08,.62)),
'cati':('grey_roof_tiles_02',.62,0,(1,1,1)),'dag':('rock_boulder_dry',.60,.5,(1,1,1)),'kabuk':('pine_bark',.40,.7,(1,1,1))}
R={}
for k,(n,L,sat,mul) in D.items():
    a=np.asarray(Image.open(f'{S}/{n}_diff.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(float)/255
    try: ao=np.asarray(Image.open(f'{S}/{n}_ao.jpg').convert('L').resize((1024,1024),Image.LANCZOS)).astype(float)/255
    except Exception: ao=np.ones((1024,1024)); print('gölge yok',n)
    # büyük lekeleri azalt: tekrar ettiği belli olmasın
    g=a.mean(2); F=np.fft.fft2(g); fy=np.fft.fftfreq(1024)[:,None]*1024; fx=np.fft.fftfreq(1024)*1024; low=np.real(np.fft.ifft2(F*(np.hypot(fx,fy)<2.5))); a*=(1-.7+.7*(g.mean()/np.clip(low,.05,1)))[...,None]
    g=a.mean(2,keepdims=True); a=(g+(a-g)*sat)*np.array(mul); a*=(.45+.55*ao)[...,None]; a*=L/a.mean(); a=np.where(a>.85,.85+.15*np.tanh((a-.85)/.15),a)
    sz=768 if k in('cati','dag','kabuk','metal','crate') else 1024
    Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).resize((sz,sz),Image.LANCZOS).save(f'{O}/{k}.webp',quality=72,method=6)
    Image.open(f'{S}/{n}_nor.jpg').convert('RGB').resize((512,512),Image.LANCZOS).save(f'{O}/{k}-n.webp',quality=74,method=6)
def hdr(p):
    f=open(p,'rb'); 
    while f.readline().strip(): pass
    h,w=[int(x) for x in f.readline().split()[1::2]]; b=np.frombuffer(f.read(),np.uint8); o=np.zeros((h,w,4),np.uint8); i=0
    for y in range(h):
        i+=4
        for c in range(4):
            x=0
            while x<w:
                n=int(b[i]); i+=1
                if n>128: o[y,x:x+n-128,c]=b[i]; i+=1; x+=n-128
                else: o[y,x:x+n,c]=b[i:i+n]; i+=n; x+=n
    return o[...,:3].astype(float)*np.exp2(o[...,3:4].astype(float)-136)
G={'vadi':('belfast_sunset',.62),'carsi':('qwantani_moonrise',.20),'tersane':('sunflowers',.72),'kale':('kloppenheim_02',.74),'ada':('kloofendal_48d_partly_cloudy',.66),'meydan':('qwantani_dusk_2',.52)}
for k,(n,L) in G.items():
    a=hdr(f'{S}/{n}.hdr'); h,w,_=a.shape; t=a[:h//2+8]; l=t.mean(2); y,x=np.unravel_index(np.argmax(np.asarray(Image.fromarray(l.astype('f')).resize((w//8,l.shape[0]//8),Image.BOX))),(l.shape[0]//8,w//8))
    t=t[:h//2]; e=np.median(t.mean(2)); t=t*(L**2.2/e); t=np.where(t>.6,.6+.4*(1-np.exp(-(t-.6)/.8)),t); s=np.clip(t,0,1)**(1/2.2)
    Image.fromarray((s*255).astype('uint8')).save(f'{O}/gok-{k}.webp',quality=82,method=6); uf=s[int(h*.44):h//2-4].mean((0,1)); R[k]={'az':round((x*8+4)/w,4),'el':round(90-(y*8+4)/h*180,1),'ufuk':'#%02x%02x%02x'%tuple(int(v*255) for v in uf)}
print(json.dumps(R))
