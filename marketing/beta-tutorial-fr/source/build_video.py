#!/usr/bin/env python3
"""Build an editable French onboarding video for Vertical Horizons Climbing Beta.

Edit scenes.json for the copy, narration and sequence. The generated UI cards are
illustrative reconstructions based on the current repository source, not live captures.
Requires Python 3, Pillow, NumPy, FFmpeg and edge-tts (network access for neural speech).
"""
from __future__ import annotations
import asyncio, json, math, subprocess, wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(__file__).resolve().parent
VIDEO = ROOT / "video"
FRAMES = ROOT / "build" / "frames"
CLIPS = ROOT / "build" / "clips"
VIDEO.mkdir(parents=True, exist_ok=True)
FRAMES.mkdir(parents=True, exist_ok=True)
CLIPS.mkdir(parents=True, exist_ok=True)
CFG = json.loads((SOURCE / "scenes.json").read_text(encoding="utf-8"))
W, H = CFG.get("resolution", [1920, 1080])
FPS = int(CFG.get("fps", 25))
PALETTE = {
    "ink": "#172018", "ink2": "#29382c", "forest": "#131b15", "paper": "#f3f4ed",
    "white": "#ffffff", "lime": "#c5f36b", "lime_dark": "#7ba42d", "muted": "#737f74",
    "line": "#e4e8df", "sage": "#e8eee2", "orange": "#d58c55", "red": "#b96b55"
}
FONT_CANDIDATES = {
    "reg": ["/usr/share/fonts/opentype/inter/Inter-Regular.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf"],
    "med": ["/usr/share/fonts/opentype/inter/Inter-SemiBold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"],
    "bold": ["/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"],
    "display": ["/usr/share/fonts/opentype/inter/InterDisplay-Medium.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"],
}

def font(size, weight="reg"):
    for path in FONT_CANDIDATES[weight]:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def hexrgb(value):
    value = value.lstrip('#')
    return tuple(int(value[i:i+2], 16) for i in (0, 2, 4))

def rr(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

def text(draw, xy, value, size, color=None, weight="reg", anchor=None):
    draw.text(xy, value, font=font(size, weight), fill=color or PALETTE["ink"], anchor=anchor)

def wrap_lines(draw, value, fnt, max_width):
    lines=[]
    for paragraph in value.split("\n"):
        words=paragraph.split()
        if not words:
            lines.append("")
            continue
        current=""
        for word in words:
            candidate=(current+" "+word).strip()
            if draw.textbbox((0,0), candidate, font=fnt)[2] <= max_width or not current:
                current=candidate
            else:
                lines.append(current); current=word
        lines.append(current)
    return lines

def wrapped(draw, xy, value, size, color, weight="reg", max_width=650, line_gap=12, max_lines=8):
    fnt=font(size,weight); lines=wrap_lines(draw,value,fnt,max_width)[:max_lines]
    y=xy[1]
    for line in lines:
        draw.text((xy[0],y),line,font=fnt,fill=color)
        y += size + line_gap
    return y

def base_bg(index):
    top=np.array(hexrgb("#101813"),dtype=float)
    bottom=np.array(hexrgb("#1c2b20"),dtype=float)
    a=np.linspace(0,1,H)[:,None,None]
    arr=(top[None,None,:]*(1-a)+bottom[None,None,:]*a)
    arr=np.repeat(arr,W,axis=1).astype(np.uint8)
    im=Image.fromarray(arr,"RGB")
    d=ImageDraw.Draw(im,"RGBA")
    for k in range(11):
        x=1080+k*105+(index%3)*13
        y=530+(k%4)*48
        d.arc((x-390,y-390,x+390,y+390),195,345,fill=(185,219,145,18),width=2)
        d.arc((x-300,y-300,x+300,y+300),195,345,fill=(185,219,145,13),width=2)
    d.ellipse((1450,-260,2110,400),fill=(197,243,107,12))
    glow=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    gd.ellipse((720,80,1900,1050),fill=(197,243,107,18))
    glow=glow.filter(ImageFilter.GaussianBlur(85))
    return Image.alpha_composite(im.convert("RGBA"),glow)

def logo_mark(draw,x,y,scale=1, dark=False):
    r=int(27*scale)
    fill=PALETTE["lime"] if dark else PALETTE["forest"]
    fg=PALETTE["forest"] if dark else PALETTE["lime"]
    draw.ellipse((x-r,y-r,x+r,y+r),fill=fill)
    draw.line([(x-r*.52,y+r*.3),(x-r*.05,y-r*.38),(x+r*.24,y+r*.02),(x+r*.52,y-r*.25)],fill=fg,width=max(2,int(3*scale)),joint="curve")
    draw.line((x-r*.54,y+r*.46,x+r*.56,y+r*.46),fill=fg,width=max(2,int(2*scale)))

def draw_topbar(draw, x, y, w, title="CLIMBING BETA"):
    rr(draw,(x,y,x+w,y+56),16,"#fbfcf8",PALETTE["line"],1)
    for i,c in enumerate(["#e9a39a","#e9cc86","#a6c99b"]):
        draw.ellipse((x+18+i*18,y+21,x+28+i*18,y+31),fill=c)
    text(draw,(x+90,y+19),title,14,PALETTE["muted"],"bold")
    rr(draw,(x+w-190,y+13,x+w-104,y+42),13,PALETTE["sage"])
    text(draw,(x+w-147,y+27),"FR  ·  ES  ·  EN",10,PALETTE["ink2"],"bold","mm")
    draw.ellipse((x+w-62,y+12,x+w-30,y+44),fill=PALETTE["lime"])
    text(draw,(x+w-46,y+28),"A",13,PALETTE["ink"],"bold","mm")

def app_shell(im, scene_kind, scene_index):
    d=ImageDraw.Draw(im)
    x,y,w,h=840,115,965,820
    rr(d,(x+10,y+17,x+w+10,y+h+17),26,(0,0,0,90))
    rr(d,(x,y,x+w,y+h),26,"#f8faf5",PALETTE["line"],2)
    draw_topbar(d,x+12,y+12,w-24)
    sx,sy,sw,sh=x+12,y+68,212,h-82
    rr(d,(sx,sy,sx+sw,sy+sh),0,PALETTE["forest"])
    logo_mark(d,sx+31,sy+34,.68,True)
    text(d,(sx+57,sy+23),"VERTICAL",13,"#eff5e9","bold")
    text(d,(sx+57,sy+41),"HORIZONS",13,"#eff5e9","bold")
    text(d,(sx+18,sy+82),"CLIMBING BETA",10,"#91a08f","bold")
    nav=[("⌂","Accueil"),("↗","Sorties"),("◎","Carte"),("⌖","Guide"),("◈","Entraînement"),("＋","Cordées"),("✉","Messages"),("♧","Avis"),("◉","Profil")]
    selected={"dashboard":"Accueil","outing":"Sorties","map":"Carte","journal":"Sorties","guide":"Guide","profile":"Profil","meetup":"Cordées","chat":"Messages","training":"Entraînement","progress":"Entraînement","privacy":"Profil","offline":"Guide"}.get(scene_kind,"Accueil")
    for i,(icon,label) in enumerate(nav):
        yy=sy+111+i*52
        if label==selected: rr(d,(sx+10,yy-7,sx+sw-10,yy+34),10,"#27342a")
        text(d,(sx+23,yy+4),icon,16,PALETTE["lime"] if label==selected else "#aeb9ac","bold")
        text(d,(sx+52,yy+5),label,14,"#ffffff" if label==selected else "#aeb9ac","med")
    text(d,(sx+18,sy+sh-42),"BÊTA PRIVÉE",10,PALETTE["lime"],"bold")
    content_x=sx+sw+28; content_y=sy+28; content_w=w-(content_x-x)-28
    rr(d,(content_x,sy+sh-42,content_x+content_w,sy+sh-14),8,"#edf1e8")
    text(d,(content_x+12,sy+sh-28),"ÉCRANS ILLUSTRATIFS · DONNÉES FICTIVES",9,PALETTE["muted"],"med")
    return d,content_x,content_y,content_w,sy+sh-62

def card(draw,box,title_text=None,sub=None,fill="#ffffff"):
    x,y,w,h=box; rr(draw,(x,y,x+w,y+h),16,fill,PALETTE["line"],1)
    if title_text: text(draw,(x+20,y+17),title_text,18,PALETTE["ink"],"bold")
    if sub: text(draw,(x+20,y+43),sub,11,PALETTE["muted"],"reg")

def pill(draw,x,y,label,fill=None,color=None):
    f=font(11,"bold"); w=draw.textbbox((0,0),label,font=f)[2]+22
    rr(draw,(x,y,x+w,y+28),14,fill or PALETTE["sage"])
    text(draw,(x+w/2,y+14),label,11,color or PALETTE["ink2"],"bold","mm")
    return w

def field(draw,x,y,w,label,value="",height=54):
    text(draw,(x,y),label,12,"#465342","bold")
    rr(draw,(x,y+20,x+w,y+20+height-20),10,"#fbfcf8","#dce3d8",1)
    text(draw,(x+13,y+20+(height-20)/2),value,13,PALETTE["ink2"],"reg","lm")

def draw_map(draw,box,detail=True):
    x,y,w,h=box; rr(draw,(x,y,x+w,y+h),16,"#e7ece1",PALETTE["line"],1)
    for k in range(7):
        yy=y+38+k*49
        draw.arc((x-90,yy-75,x+w*.76,yy+105),190,350,fill="#c9d6c0",width=3)
    roads=[[(x+45,y+h-30),(x+120,y+h-95),(x+260,y+h-130),(x+350,y+h-220),(x+470,y+h-245),(x+580,y+h-340)],
           [(x+35,y+45),(x+170,y+95),(x+280,y+160),(x+385,y+170),(x+520,y+235),(x+w-30,y+220)],
           [(x+180,y+h-15),(x+240,y+h-130),(x+235,y+20)]]
    for pts in roads:
        draw.line(pts,fill="#ffffff",width=13,joint="curve")
        draw.line(pts,fill="#c2cbbb",width=3,joint="curve")
    draw.polygon([(x+w*.73,y+25),(x+w*.85,y+60),(x+w*.94,y+30),(x+w,y+95),(x+w,y),(x+w*.73,y)],fill="#d5e1d1")
    markers=[(x+w*.26,y+h*.7,"P","Parking"),(x+w*.53,y+h*.44,"A","Accès"),(x+w*.76,y+h*.29,"S","Secteur")]
    for px,py,letter,label in markers:
        draw.ellipse((px-21,py-21,px+21,py+21),fill=PALETTE["lime"],outline=PALETTE["forest"],width=3)
        text(draw,(px,py),letter,15,PALETTE["forest"],"bold","mm")
        if detail:
            rr(draw,(px+27,py-18,px+27+105,py+15),8,"#ffffff")
            text(draw,(px+35,py-2),label,10,PALETTE["ink"],"bold","lm")

def ui_invitation(d,x,y,w,h):
    cx=x+w*.12; cy=y+36; cw=w*.76
    text(d,(cx,cy),"Votre prochaine sortie commence ici.",28,PALETTE["ink"],"bold")
    text(d,(cx,cy+47),"CLIMBING BETA · ACCÈS SUR INVITATION",11,PALETTE["lime_dark"],"bold")
    rr(d,(cx,cy+95,cx+cw,cy+310),20,"#18251b")
    logo_mark(d,cx+54,cy+151,1,True)
    text(d,(cx+102,cy+129),"VERTICAL HORIZONS",18,"#f5f5ed","bold")
    text(d,(cx+102,cy+159),"CLIMBING BETA",11,PALETTE["lime"],"bold")
    text(d,(cx+26,cy+207),"Votre invitation personnelle",16,"#ffffff","bold")
    text(d,(cx+26,cy+242),"Adresse liée · usage unique · 14 jours",12,"#c4d0c0")
    pill(d,cx+26,cy+265,"ACCÈS PRIVÉ",PALETTE["lime"],PALETTE["ink"])
    field(d,cx,cy+349,cw,"Adresse e-mail","grimpeur@example.com")
    field(d,cx,cy+427,cw,"Mot de passe","••••••••••",56)
    rr(d,(cx,cy+510,cx+cw,cy+562),12,PALETTE["lime"])
    text(d,(cx+cw/2,cy+536),"Se connecter",15,PALETTE["ink"],"bold","mm")
    text(d,(cx,cy+590),"Pas encore de compte ? Créer un compte, confirmer l’e-mail,",12,PALETTE["muted"])
    text(d,(cx,cy+612),"puis rouvrir le lien d’invitation.",12,PALETTE["muted"])

def ui_dashboard(d,x,y,w,h):
    text(d,(x,y),"Bonjour, Alex.",26,PALETTE["ink"],"bold")
    text(d,(x,y+38),"Votre semaine sur le rocher",14,PALETTE["muted"])
    for i,(n,l) in enumerate([("3","Sorties"),("12","Voies notées"),("2","Projets"),("4","Jours actifs")]):
        bx=x+i*(w/4); bw=w/4-10
        card(d,(bx,y+82,bw,110),l)
        text(d,(bx+18,y+125),n,30,PALETTE["ink"],"bold")
    card(d,(x,y+215,w*.57,280),"Dernières sorties","Votre historique, à pied de falaise.")
    for i,(day,place,grade) in enumerate([("DIM. 08","Saint-Loup · Sport","7a+"),("VEN. 06","Les Gastlosen · Grande voie","6c"),("MAR. 03","Bloc indoor","7A")]):
        yy=y+281+i*64
        draw_avatar(d,x+34,yy+4)
        text(d,(x+62,yy),place,14,PALETTE["ink"],"bold")
        text(d,(x+62,yy+24),day,10,PALETTE["muted"])
        pill(d,x+w*.57-66,yy+4,grade,PALETTE["sage"])
    card(d,(x+w*.61,y+215,w*.39,130),"Prochaines cordées","Des sorties à rejoindre.")
    text(d,(x+w*.64,y+292),"Samedi · Chablais",14,PALETTE["ink"],"bold")
    pill(d,x+w*.64,y+316,"Soleil",PALETTE["lime"])
    card(d,(x+w*.61,y+365,w*.39,130),"Entraînement","Mesures et évolution.")
    text(d,(x+w*.64,y+430),"Physique · Mental · Technique",12,PALETTE["ink2"],"med")
    text(d,(x+w*.64,y+457),"Ouvrir mon suivi →",12,PALETTE["lime_dark"],"bold")

def draw_avatar(d,x,y):
    d.ellipse((x-18,y-18,x+18,y+18),fill="#dfe8d7")
    text(d,(x,y),"A",13,PALETTE["ink"],"bold","mm")

def ui_outing(d,x,y,w,h):
    text(d,(x,y),"Nouvelle sortie",25,PALETTE["ink"],"bold")
    text(d,(x,y+37),"Rassemblez les informations utiles de la journée.",13,PALETTE["muted"])
    fw=(w-28)/2
    field(d,x,y+83,fw,"Nom de la journée","Journée à la falaise")
    field(d,x+fw+28,y+83,fw,"Zone / école","Saint-Loup")
    field(d,x,y+161,fw,"Date","18.10.2026")
    field(d,x+fw+28,y+161,fw,"Discipline","Escalade sportive  ▾")
    field(d,x,y+239,fw,"Conditions","Soleil  ▾")
    field(d,x+fw+28,y+239,fw,"État du rocher","Sec  ▾")
    field(d,x,y+317,w,"Notes","Bonne adhérence, quelques essais sur le projet…",62)
    card(d,(x,y+408,w,144),"Visibilité de la sortie","Choisissez qui peut voir cette journée.","#f1f5eb")
    pill(d,x+22,y+472,"PRIVÉE PAR DÉFAUT",PALETTE["lime"],PALETTE["ink"])
    pill(d,x+220,y+472,"PARTAGER AVEC LA BÊTA",PALETTE["sage"],PALETTE["ink2"])
    rr(d,(x+w-180,y+576,x+w,y+625),12,PALETTE["lime"])
    text(d,(x+w-90,y+600),"Enregistrer la sortie",12,PALETTE["ink"],"bold","mm")

def ui_map(d,x,y,w,h):
    text(d,(x,y),"Les points GPS de votre sortie",24,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Chaque emplacement se règle indépendamment.",13,PALETTE["muted"])
    mapw=w*.68; maph=480
    draw_map(d,(x,y+82,mapw,maph),True)
    sx=x+mapw+20; sw=w-mapw-20
    card(d,(sx,y+82,sw,202),"Points enregistrés","Parking · Accès · Secteur")
    for i,(lab,sub) in enumerate([("Parking principal","Privé"),("Départ du sentier","Privé"),("Secteur du surplomb","Partage activé")]):
        yy=y+145+i*43
        text(d,(sx+16,yy),lab,12,PALETTE["ink"],"bold")
        pill(d,sx+16,yy+17,sub,PALETTE["sage"] if sub=="Privé" else PALETTE["lime"])
    card(d,(sx,y+304,sw,145),"Ajouter un repère","Utiliser ma position ou placer le marqueur.")
    rr(d,(sx+15,y+385,sx+sw-15,y+427),10,PALETTE["lime"])
    text(d,(sx+sw/2,y+406),"◎  Utiliser ma position",12,PALETTE["ink"],"bold","mm")
    text(d,(sx,y+480),"Navigation vers le point sélectionné",11,PALETTE["muted"],"med")
    rr(d,(sx,y+505,sx+sw,y+550),10,"#edf1e8")
    text(d,(sx+sw/2,y+528),"Ouvrir dans Google Maps  ↗",12,PALETTE["ink"],"bold","mm")

def ui_journal(d,x,y,w,h):
    text(d,(x,y),"Carnet de cette sortie",24,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Des notes utiles, pas seulement un chiffre.",13,PALETTE["muted"])
    entries=[("La Traversée","7a+","4 essais","Projet"),("Le Diedre","6b","Flash","Enchaînée"),("Petit Dévers","6c","2 essais","Tentée")]
    for i,(name,grade,tries,result) in enumerate(entries):
        yy=y+88+i*126
        card(d,(x,yy,w,108),name)
        pill(d,x+20,yy+49,grade,PALETTE["lime"])
        text(d,(x+105,yy+56),tries,12,PALETTE["ink2"],"med","lm")
        pill(d,x+w-145,yy+43,result,PALETTE["sage"])
        text(d,(x+20,yy+86),"Style · commentaires · sensations · essai",9,PALETTE["muted"])
    card(d,(x,y+480,w,117),"Photos & topos","JPEG · PNG · WebP · partage individuel")
    for i in range(4):
        rr(d,(x+20+i*90,y+530,x+92+i*90,y+580),9,["#b4c4a7","#d8c49c","#a9b7a2","#c7d4c2"][i])
        d.line([(x+28+i*90,y+567),(x+52+i*90,y+542),(x+70+i*90,y+563)],fill="#53644e",width=3)
    text(d,(x+w-15,y+554),"Mes fichiers restent privés",10,PALETTE["muted"],"med","rm")

def ui_guide(d,x,y,w,h):
    text(d,(x,y),"Guide d’escalade",25,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Recherche publique et fiches enrichies par les membres.",13,PALETTE["muted"])
    card(d,(x,y+78,w*.43,500),"Zones & secteurs","Rechercher une zone ou ajouter une fiche.")
    field(d,x+18,y+140,w*.43-36,"Rechercher","Saint-Loup, Gastlosen…")
    for i,(a,s) in enumerate([("Saint-Loup","Vaud · 4 secteurs"),("Roc de Veyges","Leysin · 2 secteurs"),("Gastlosen","Fribourg · 5 secteurs")]):
        yy=y+225+i*100
        rr(d,(x+18,yy,x+w*.43-18,yy+82),12,"#f6f8f3",PALETTE["line"])
        text(d,(x+34,yy+16),a,15,PALETTE["ink"],"bold")
        text(d,(x+34,yy+44),s,11,PALETTE["muted"])
        pill(d,x+w*.43-100,yy+24,"Ouvrir",PALETTE["lime"])
    rx=x+w*.46; rw=w*.54
    card(d,(rx,y+78,rw,500),"Fiche du secteur","Exemple de contribution · à vérifier sur le terrain.")
    draw_map(d,(rx+15,y+132,rw-30,175),False)
    for i,(label,val) in enumerate([("Orientation","Sud-ouest"),("Accès","Approche et restrictions"),("Relais","Type / état renseigné"),("Équipement","Équipeur et rééquipement")]):
        yy=y+330+i*54
        text(d,(rx+20,yy),label,11,PALETTE["muted"],"med")
        text(d,(rx+rw-22,yy),val,12,PALETTE["ink"],"bold","rm")
        d.line((rx+18,yy+28,rx+rw-18,yy+28),fill=PALETTE["line"],width=1)
    text(d,(x,y+608),"Les informations communautaires sont des contributions : vérifiez toujours les accès et l’équipement.",10,PALETTE["muted"])

def ui_profile(d,x,y,w,h):
    text(d,(x,y),"Mon profil de grimpeur",24,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Les informations que vous choisissez de rendre visibles.",13,PALETTE["muted"])
    card(d,(x,y+80,w*.36,450),"Profil","Aperçu visible")
    d.ellipse((x+36,y+150,x+112,y+226),fill=PALETTE["lime"])
    text(d,(x+74,y+188),"A",31,PALETTE["ink"],"bold","mm")
    text(d,(x+35,y+250),"Alex · Chablais",17,PALETTE["ink"],"bold")
    pill(d,x+35,y+290,"EXTÉRIEUR",PALETTE["sage"])
    pill(d,x+35,y+330,"PREMIER",PALETTE["sage"])
    pill(d,x+35,y+370,"ASSURAGE",PALETTE["lime"])
    text(d,(x+35,y+423),"Profil masqué",11,PALETTE["muted"],"bold")
    rx=x+w*.39; rw=w*.61
    card(d,(rx,y+80,rw,450),"Pratique & expérience")
    rows=[("Expérience","8 ans"),("Niveau en premier","6c"),("Niveau en second","7a"),("Salle / extérieur","Les deux"),("Assurage dynamique","Formation déclarée")]
    for i,(a,b) in enumerate(rows):
        yy=y+155+i*62
        text(d,(rx+18,yy),a,12,PALETTE["muted"])
        text(d,(rx+rw-18,yy),b,13,PALETTE["ink"],"bold","rm")
        d.line((rx+15,yy+28,rx+rw-15,yy+28),fill=PALETTE["line"],width=1)
    pill(d,rx+18,y+478,"VISIBILITÉ À ACTIVER",PALETTE["lime"],PALETTE["ink"])
    text(d,(x,y+558),"Les compétences et formations sont déclaratives, pas des certifications vérifiées.",11,PALETTE["red"],"med")

def ui_meetup(d,x,y,w,h):
    text(d,(x,y),"Trouver une cordée",25,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Des sorties à rejoindre ou à proposer.",13,PALETTE["muted"])
    for i,(day,title,zone,grade,focus,light) in enumerate([
        ("SAM. · 09:00","Falaise ensoleillée","Chablais","6b – 7b","Volume · Sportive","Soleil"),
        ("DIM. · 10:30","Bloc en extérieur","Valais","6A – 7C","Technique · Bloc","Ombre")]):
        yy=y+88+i*238
        card(d,(x,yy,w,208),title)
        pill(d,x+20,yy+52,day,PALETTE["lime"])
        pill(d,x+135,yy+52,light,PALETTE["sage"])
        text(d,(x+20,yy+101),zone+"  ·  "+grade,14,PALETTE["ink2"],"med")
        text(d,(x+20,yy+133),focus,12,PALETTE["muted"])
        text(d,(x+20,yy+166),"Attente : premier / assureur expérimenté",11,PALETTE["ink2"])
        rr(d,(x+w-160,yy+153,x+w-20,yy+192),10,PALETTE["lime"])
        text(d,(x+w-90,yy+173),"Voir la sortie",11,PALETTE["ink"],"bold","mm")
    card(d,(x,y+566,w,98),"Avant de rejoindre","Échangez sur l’expérience, le matériel et les systèmes de sécurité.","#fbf1e6")

def ui_chat(d,x,y,w,h):
    text(d,(x,y),"Messages & notifications",24,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Les échanges restent dans l’espace des membres concernés.",13,PALETTE["muted"])
    card(d,(x,y+80,w*.37,500),"Conversations")
    for i,(name,detail) in enumerate([("Sortie Chablais","3 membres · aujourd’hui"),("Camille","Tu as une dispo samedi ?"),("Bloc du dimanche","2 membres · hier")]):
        yy=y+145+i*100
        draw_avatar(d,x+40,yy+12)
        text(d,(x+68,yy),name,13,PALETTE["ink"],"bold")
        text(d,(x+68,yy+25),detail,10,PALETTE["muted"])
        d.line((x+20,yy+55,x+w*.37-18,yy+55),fill=PALETTE["line"],width=1)
    rx=x+w*.40; rw=w*.60
    card(d,(rx,y+80,rw,500),"Sortie Chablais","Conversation de groupe")
    bubbles=[("Bonjour, on confirme pour samedi ?",False),("Oui, rendez-vous à 9 h au parking.",True),("Parfait. Je prends les dégaines.",False),("Je vous envoie le point GPS privé.",True)]
    for i,(msg,mine) in enumerate(bubbles):
        yy=y+155+i*77; bx=rx+(rw*.30 if mine else 18); bw=rw*.64
        rr(d,(bx,yy,bx+bw,yy+54),12,"#e4f3ce" if mine else "#f2f4ee",PALETTE["line"])
        text(d,(bx+12,yy+27),msg,10,PALETTE["ink2"],"med","lm")
    rr(d,(rx+18,y+500,rx+rw-18,y+552),11,"#f7f9f4",PALETTE["line"])
    text(d,(rx+34,y+527),"Écrire un message…",11,PALETTE["muted"],"reg","lm")

def ui_training(d,x,y,w,h,progress=False):
    title="Votre suivi de progression" if progress else "Entraînement"
    text(d,(x,y),title,25,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Des repères personnels, à suivre dans le temps.",13,PALETTE["muted"])
    cols=[("01","Physique","8 tests · protocole stable"),("02","Mental","Autoévaluation personnelle"),("03","Technique & sécurité","Compétences par contexte")]
    gap=12; cw=(w-2*gap)/3
    for i,(num,tit,sub) in enumerate(cols):
        xx=x+i*(cw+gap); card(d,(xx,y+85,cw,154),tit,sub)
        pill(d,xx+17,y+147,num,PALETTE["lime"])
        text(d,(xx+17,y+197),["Force des doigts","Confiance & attention","Autonomie & vigilance"][i],10,PALETTE["muted"],"med")
    card(d,(x,y+260,w*.60,300),"Mes dernières mesures","Séries comparables uniquement")
    gx=x+36; gy=y+332; gw=w*.60-72; gh=155
    for k in range(4):
        yy=gy+k*gh/3; d.line((gx,yy,gx+gw,yy),fill="#edf0e9",width=2)
    vals=[.78,.66,.71,.5,.43,.38]
    pts=[(gx+i*gw/(len(vals)-1),gy+v*gh) for i,v in enumerate(vals)]
    d.line(pts,fill=PALETTE["lime_dark"],width=5,joint="curve")
    for px,py in pts: d.ellipse((px-6,py-6,px+6,py+6),fill=PALETTE["lime_dark"])
    rx=x+w*.63; rw=w*.37
    card(d,(rx,y+260,rw,300),"Historique","Exemple de suivi")
    for i,(a,b) in enumerate([("Mesure physique","12.10"),("Repère mental","05.10"),("Profil technique","28.09")]):
        yy=y+332+i*67
        text(d,(rx+16,yy),a,12,PALETTE["ink"],"bold")
        text(d,(rx+rw-16,yy),b,11,PALETTE["muted"],"med","rm")
        d.line((rx+15,yy+29,rx+rw-15,yy+29),fill=PALETTE["line"],width=1)
    text(d,(x,y+587),"Autoévaluation ≠ certification · comparer uniquement des protocoles identiques.",10,PALETTE["red"],"med")

def ui_progress(d,x,y,w,h):
    text(d,(x,y),"My Progress",26,PALETTE["ink"],"bold")
    text(d,(x,y+38),"Votre carnet personnel d’escalade et d’entraînement.",13,PALETTE["muted"])
    items=[("Carnet d’escalade","Essais, voies, cotations"),("Activités","Salle, falaise et entraînement"),("Objectifs","Un cap, à votre rythme"),("Projets","Voies et blocs à travailler"),("Calendrier","Activités planifiées")]
    for i,(name,desc) in enumerate(items):
        col=i%2; row=i//2; xx=x+col*(w*.51); yy=y+93+row*144; ww=w*.48
        card(d,(xx,yy,ww,119),name,desc)
        pill(d,xx+18,yy+72,"Ouvrir →",PALETTE["lime"])
    card(d,(x+w*.04,y+545,w*.92,95),"Vos données restent sous votre contrôle","Export JSON · gestion du compte · demandes de suppression")

def ui_privacy(d,x,y,w,h):
    text(d,(x,y),"Partage & confidentialité",25,PALETTE["ink"],"bold")
    text(d,(x,y+36),"Les autorisations sont distinctes et facultatives.",13,PALETTE["muted"])
    rows=[("Sortie dans la communauté","Partager cette journée",False),("Point GPS précis","Partager ce repère",False),("Photo / topo","Partager ce média",False),("Profil grimpeur","Rendre mon profil visible",False),("Données coaching","Autorisation du suivi",False)]
    for i,(title,desc,on) in enumerate(rows):
        yy=y+92+i*103
        card(d,(x,yy,w,85),title,desc)
        rr(d,(x+w-100,yy+26,x+w-30,yy+58),16,"#e1e7dc")
        d.ellipse((x+w-96,yy+30,x+w-68,yy+54),fill="#ffffff")
    rr(d,(x,y+620,x+w,y+675),12,"#e8eee2")
    text(d,(x+18,y+647),"Vous pouvez retirer vos autorisations ultérieurement.",12,PALETTE["ink2"],"med","lm")

def ui_offline(d,x,y,w,h):
    px=x+45; py=y+10; pw=330; ph=660
    rr(d,(px,py,px+pw,py+ph),42,"#101813",PALETTE["lime"],3)
    rr(d,(px+14,py+18,px+pw-14,py+ph-18),32,"#f6f8f3")
    rr(d,(px+118,py+28,px+212,py+44),8,"#172018")
    text(d,(px+35,py+78),"Mes zones hors ligne",18,PALETTE["ink"],"bold")
    draw_map(d,(px+28,py+125,pw-56,245),False)
    text(d,(px+32,py+397),"Saint-Loup",17,PALETTE["ink"],"bold")
    text(d,(px+32,py+427),"18 voies · données du guide",11,PALETTE["muted"])
    pill(d,px+32,py+463,"ENREGISTRÉ SUR CET APPAREIL",PALETTE["lime"],PALETTE["ink"])
    text(d,(px+32,py+530),"Disponible sans couverture",11,PALETTE["lime_dark"],"bold")
    rx=x+420; rw=w-420
    card(d,(rx,py+105,rw,430),"Avant de quitter le réseau", "Enregistrer une zone OpenBeta")
    for i,(n,l) in enumerate([("01","Choisir une zone"),("02","Télécharger le pack"),("03","Vérifier qu’il est présent")]):
        yy=py+195+i*88
        pill(d,rx+22,yy,n,PALETTE["lime"])
        text(d,(rx+80,yy+13),l,14,PALETTE["ink"],"bold","lm")
    text(d,(rx+22,py+430),"Le pack contient le guide et une carte",12,PALETTE["muted"])
    text(d,(rx+22,py+453),"vectorielle simplifiée, pas un fond topo complet.",12,PALETTE["muted"])
    text(d,(rx+22,py+490),"Il reste stocké sur cet appareil.",12,PALETTE["red"],"med")

def draw_screen(im,scene):
    d,x,y,w,bottom=app_shell(im,scene["kind"],0)
    h=bottom-y
    kind=scene["kind"]
    if kind=="invitation": ui_invitation(d,x,y,w,h)
    elif kind=="dashboard": ui_dashboard(d,x,y,w,h)
    elif kind=="outing": ui_outing(d,x,y,w,h)
    elif kind=="map": ui_map(d,x,y,w,h)
    elif kind=="journal": ui_journal(d,x,y,w,h)
    elif kind=="guide": ui_guide(d,x,y,w,h)
    elif kind=="profile": ui_profile(d,x,y,w,h)
    elif kind=="meetup": ui_meetup(d,x,y,w,h)
    elif kind=="chat": ui_chat(d,x,y,w,h)
    elif kind=="training": ui_training(d,x,y,w,h)
    elif kind=="progress": ui_progress(d,x,y,w,h)
    elif kind=="privacy": ui_privacy(d,x,y,w,h)
    elif kind=="offline": ui_offline(d,x,y,w,h)

def mountain_art(d):
    d.polygon([(850,900),(1020,660),(1140,760),(1305,430),(1435,610),(1560,500),(1780,865),(1920,850),(1920,1080),(850,1080)],fill="#263a2b")
    d.polygon([(1180,1080),(1370,720),(1510,840),(1680,590),(1840,820),(1920,760),(1920,1080)],fill="#344c37")
    d.polygon([(1288,464),(1305,430),(1330,472),(1312,462),(1302,469)],fill="#dfe8d7")
    d.polygon([(1658,630),(1680,590),(1717,645),(1685,632),(1676,642)],fill="#dfe8d7")

def draw_scene(scene,index):
    im=base_bg(index)
    d=ImageDraw.Draw(im,"RGBA")
    logo_mark(d,142,92,.9,True)
    text(d,(184,74),"VERTICAL HORIZONS",16,"#f1f5ed","bold")
    text(d,(184,98),"CLIMBING BETA",10,PALETTE["lime"],"bold")
    if scene["kind"] in ("cover","outro"):
        mountain_art(d)
        if scene["kind"]=="outro":
            rr(d,(920,210,1755,820),32,"#142018",(197,243,107,80),2)
            text(d,(1010,300),"UNE BÊTA QUI GRANDIT",17,PALETTE["lime"],"bold")
            text(d,(1010,390),"Avec vos retours.",42,"#f3f4ed","bold")
            text(d,(1010,475),"verticalhorizons.ch",26,PALETTE["lime"],"med")
            pill(d,1010,555,"ACCÈS SUR INVITATION",PALETTE["lime"],PALETTE["ink"])
            text(d,(1010,670),"Contact · contact@verticalhorizons.ch",17,"#d1dacd","med")
        else:
            logo_mark(d,1395,400,2.4,True)
            text(d,(1395,510),"MORE ROCK.",34,"#eff5e9","bold","mm")
            text(d,(1395,558),"MORE STORIES.",34,PALETTE["lime"],"bold","mm")
    else:
        draw_screen(im,scene)
    text(d,(130,202),scene["kicker"],14,PALETTE["lime"],"bold")
    heading=scene["heading"].split("\n")
    yy=288
    for line in heading:
        text(d,(130,yy),line,66,"#f3f4ed","bold")
        yy += 79
    rr(d,(130,yy+8,208,yy+15),3,PALETTE["lime"])
    body_y=yy+57
    wrapped(d,(130,body_y),scene["copy"],26,"#c4d0c0","reg",600,13,5)
    text(d,(130,877),f"{index+1:02d}  /  {len(CFG['scenes']):02d}",14,PALETTE["lime"],"bold")
    text(d,(245,877),"TUTORIEL BÊTA  ·  FRANÇAIS",12,"#819080","bold")
    cap=scene["voice"]
    cap_draw=ImageDraw.Draw(im,"RGBA")
    rr(cap_draw,(92,937,W-92,1044),22,(8,14,10,215),None,1)
    lines=wrap_lines(cap_draw,cap,font(23,"med"),W-230)
    if len(lines)>2:
        words=cap.split(); mid=len(words)//2
        lines=[" ".join(words[:mid])," ".join(words[mid:])]
    for n,line in enumerate(lines[:2]):
        text(cap_draw,(W/2,969+n*34),line,23,"#f6f8f2","med","mt")
    return im.convert("RGB")

def run(cmd):
    print("$", " ".join(map(str,cmd)))
    subprocess.run(list(map(str,cmd)),check=True)

def timecode(seconds):
    ms=round(seconds*1000); hh=ms//3600000; ms%=3600000; mm=ms//60000; ms%=60000; ss=ms//1000; ms%=1000
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"

def write_srt(scene_durations):
    t=0.0; blocks=[]
    for i,(scene,duration,speech_duration) in enumerate(zip(CFG["scenes"],scene_durations,SPEECH_DURATIONS)):
        start=t; end=t+speech_duration
        blocks.append(f"{i+1}\n{timecode(start)} --> {timecode(end)}\n{scene['voice']}\n")
        t+=duration
    (ROOT/"captions-fr.srt").write_text("\n".join(blocks),encoding="utf-8")

async def synth_voice_async():
    voice=CFG.get("voice",{})
    if voice.get("engine") != "edge-tts":
        raise RuntimeError("Unsupported voice engine. Configure edge-tts in scenes.json.")
    audio_parts=[]; durations=[]
    for i,scene in enumerate(CFG["scenes"]):
        mp3_path=ROOT/"build"/f"voice-{i:02d}.mp3"
        wav_path=ROOT/"build"/f"voice-{i:02d}.wav"
        communicate=edge_tts.Communicate(
            scene["voice"],
            voice.get("voice","fr-FR-HenriNeural"),
            rate=voice.get("rate","+2%"),
            pitch=voice.get("pitch","+0Hz"),
            volume=voice.get("volume","+0%")
        )
        await communicate.save(str(mp3_path))
        run(["ffmpeg","-y","-loglevel","error","-i",mp3_path,"-ar","24000","-ac","1","-c:a","pcm_s16le",wav_path])
        with wave.open(str(wav_path),"rb") as wf:
            frames=wf.readframes(wf.getnframes()); params=wf.getparams()
        durations.append(params.nframes/params.framerate)
        audio_parts.append((frames,params))
    rate=audio_parts[0][1].framerate
    nch=audio_parts[0][1].nchannels
    sw=audio_parts[0][1].sampwidth
    silence=b"\\x00"*(int(CFG.get("pause_after_seconds",0.35)*rate)*nch*sw)
    final_hold=b"\\x00"*(int(CFG.get("final_hold_seconds",2.5)*rate)*nch*sw)
    combined=b"".join(part for frames,_ in audio_parts for part in (frames,silence))+final_hold
    wav=ROOT/"build"/"narration.wav"
    with wave.open(str(wav),"wb") as wf:
        wf.setnchannels(nch);wf.setsampwidth(sw);wf.setframerate(rate);wf.writeframes(combined)
    return durations, wav

def synth_voice():
    return asyncio.run(synth_voice_async())

def make_music(duration, out_path):
    sr=44100; n=int(duration*sr); t=np.arange(n,dtype=np.float64)/sr
    chords=[(110.00,164.81,220.00),(98.00,146.83,196.00),(130.81,196.00,261.63),(110.00,164.81,220.00)]
    chord_len=18.0; audio=np.zeros(n,dtype=np.float64)
    chord_index=np.floor(t/chord_len).astype(int)%len(chords)
    local=np.mod(t,chord_len)
    swell=0.35+0.65*(0.5-0.5*np.cos(2*np.pi*np.minimum(local/chord_len,1)))
    modulation=0.18*np.sin(2*np.pi*.07*t)
    for idx,chord in enumerate(chords):
        mask=chord_index==idx
        tt=t[mask]
        pad=sum(np.sin(2*np.pi*f*tt+modulation[mask]) for f in chord)/3
        audio[mask]=0.018*swell[mask]*pad
    for beat in np.arange(0,duration,3.0):
        for f in (440.0,554.37,659.25):
            start=int(beat*sr); length=min(int(1.4*sr),n-start)
            if length<=0: continue
            q=np.arange(length)/sr
            tone=0.006*np.sin(2*np.pi*f*q)*np.exp(-2.8*q)
            audio[start:start+length]+=tone
    fade=int(2*sr)
    audio[:fade]*=np.linspace(0,1,fade)
    audio[-fade:]*=np.linspace(1,0,fade)
    stereo=np.stack([audio,audio],axis=1)
    pcm=np.int16(np.clip(stereo,-1,1)*32767)
    with wave.open(str(out_path),"wb") as wf:
        wf.setnchannels(2);wf.setsampwidth(2);wf.setframerate(sr);wf.writeframes(pcm.tobytes())

def main():
    global SPEECH_DURATIONS
    SPEECH_DURATIONS, narration=synth_voice()
    pause=float(CFG.get("pause_after_seconds",0.7))
    scene_durations=[d+pause for d in SPEECH_DURATIONS]
    write_srt(scene_durations)
    print("Rendering scene artwork…")
    frames=[]
    for i,scene in enumerate(CFG["scenes"]):
        img=draw_scene(scene,i)
        frame=FRAMES/f"scene-{i+1:02d}-{scene['id']}.png"
        img.save(frame,optimize=True)
        frames.append(frame)
    thumb_w=480; thumb_h=270; cols=3; rows=math.ceil(len(frames)/cols)
    contact=Image.new("RGB",(cols*thumb_w,rows*(thumb_h+34)),"#101813")
    cd=ImageDraw.Draw(contact)
    for i,p in enumerate(frames):
        im=Image.open(p).resize((thumb_w,thumb_h),Image.Resampling.LANCZOS)
        cx=(i%cols)*thumb_w; cy=(i//cols)*(thumb_h+34)
        contact.paste(im,(cx,cy)); cd.text((cx+12,cy+thumb_h+8),f"{i+1:02d} · {CFG['scenes'][i]['id']}",font=font(16,"bold"),fill="#c5f36b")
    contact.save(VIDEO/"storyboard.jpg",quality=88,optimize=True)
    slideshow=ROOT/"build"/"slideshow.txt"
    entries=[]
    for frame,duration in zip(frames,scene_durations):
        entries.append(f"file '{frame.as_posix()}'\nduration {duration:.3f}\n")
    entries.append(f"file '{frames[-1].as_posix()}'\n")
    slideshow.write_text("".join(entries),encoding="utf-8")
    silent=ROOT/"build"/"video-silent.mp4"
    final_hold=float(CFG.get("final_hold_seconds",2.5))
    total_video=sum(scene_durations)+final_hold
    fade_end=max(0.0,total_video-0.9)
    vf=f"fps={FPS},fade=t=in:st=0:d=0.6,fade=t=out:st={fade_end:.3f}:d=0.85:color=#131b15,format=yuv420p"
    run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",slideshow,
         "-vf",vf,"-r",str(FPS),"-c:v","libx264","-preset","ultrafast","-crf","25","-threads","3","-an","-movflags","+faststart",silent])
    voice_dur=sum(SPEECH_DURATIONS)+pause*len(SPEECH_DURATIONS)+final_hold
    maximum=float(CFG.get("max_duration_seconds",119))
    if voice_dur > maximum:
        raise RuntimeError(f"Video duration {voice_dur:.1f}s exceeds the configured {maximum:.0f}s limit.")
    music=ROOT/"build"/"music.wav"; make_music(voice_dur,music)
    final=VIDEO/"vertical-horizons-climbing-beta-fr.mp4"
    run(["ffmpeg","-y","-loglevel","error","-i",silent,"-i",narration,"-i",music,
         "-filter_complex","[1:a]volume=1.08,highpass=f=90,lowpass=f=8500[voice];[2:a]volume=0.55[music];[voice][music]amix=inputs=2:duration=first:dropout_transition=2,alimiter=limit=0.92[a]",
         "-map","0:v:0","-map","[a]","-c:v","copy","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",final])
    Image.open(frames[0]).resize((1280,720),Image.Resampling.LANCZOS).save(VIDEO/"poster.jpg",quality=91,optimize=True)
    print(f"Created: {final} ({final.stat().st_size/1024/1024:.2f} MB)")
    print(f"Duration target: {voice_dur:.1f} s; speech: {sum(SPEECH_DURATIONS):.1f} s")

if __name__=="__main__":
    main()
