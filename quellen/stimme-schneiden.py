#!/usr/bin/env python3
"""Schneidet Stille weg, gleicht Lautstärke an, schreibt mp3 nach ../audio.
Aufruf: python3 stimme-schneiden.py   (liest quellen/stimme/*.m4a|mp3|wav)"""
import subprocess, glob, os, sys, numpy as np
H=os.path.dirname(os.path.abspath(__file__)); SR=44100; W=441
# Feste Bereiche in Sekunden, wo die Automatik zu viel übrig lässt
FEST={'essen':(3.05,5.75),'niesen':(1.55,3.40)}
def lies(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=75,afftdn=nr=8:nf=-52','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).copy()
for f in sorted(sum((glob.glob(f'{H}/stimme/*.{e}') for e in('m4a','mp3','wav')),[])):
    n=os.path.splitext(os.path.basename(f))[0]; a=lies(f)
    db=np.array([20*np.log10(np.sqrt((a[i:i+W]**2).mean())+1e-7) for i in range(0,len(a)-W,W)])
    pk=db.max()
    if n in FEST: s,e=[int(x*SR) for x in FEST[n]]
    else:
        laut=db>pk-27
        # einzelne Klicks ignorieren: mindestens 50 ms am Stück
        ok=[i for i in range(len(laut)-5) if laut[i:i+5].all()]
        s=max(0,ok[0]*W-int(.06*SR)); e=min(len(a),(ok[-1]+5)*W+int(.18*SR))
    b=a[s:e]; akt=db[s//W:e//W]; akt=akt[akt>pk-20]
    b=b*10**((-17-10*np.log10((10**(akt/10)).mean()))/20)
    b=np.tanh(b*1.05)/1.05*.95 if abs(b).max()>.9 else b
    fi,fo=int(.012*SR),int(.09*SR); b[:fi]*=np.linspace(0,1,fi); b[-fo:]*=np.linspace(1,0,fo)
    o=f'{H}/../audio/{n}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',o],input=b.astype(np.float32).tobytes(),check=True)
    print(f'{n:13} {len(a)/SR:5.2f}s -> {len(b)/SR:5.2f}s  ab {s/SR:4.2f}s  Spitze {abs(b).max():.2f}')
