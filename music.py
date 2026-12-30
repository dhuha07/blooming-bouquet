import numpy as np,wave
sr=44100;D=229/30;n=int(sr*D);t=np.arange(n)/sr;out=np.zeros(n)
f=lambda m:440*2**((m-69)/12)
def note(m,start,dur,amp,dec):
    i=int(start*sr);k=min(n-i,int(dur*sr))
    if k<=0:return
    x=np.arange(k)/sr;w=sum(np.sin(2*np.pi*f(m)*h*x)/h**2 for h in (1,2,3,4))
    out[i:i+k]+=amp*w*np.minimum(1,x/.008)*np.exp(-x*dec)*np.minimum(1,(k/sr-x)/.05)
chords=[(48,[60,64,67,71]),(45,[57,60,64,67]),(41,[53,57,60,64]),(43,[55,59,62,67])]
for c,(bass,ch) in enumerate(chords):
    s0=.12+c*1.9
    note(bass,s0,2.4,.22,1.0)
    for m in ch: note(m,s0,2.6,.055,.6)
    for j,k in enumerate([0,1,2,3,2,1,3,2]): note(ch[k]+12,s0+j*.2375,.9,.11,4.5)
# rising swell + sparkle during the zoom
rng=np.random.default_rng(1);nz=rng.standard_normal(n);nz=np.convolve(nz,np.ones(12)/12,'same')
out+=nz*.09*np.clip((t-4.6)/2.0,0,1)**2
for i,m in enumerate([84,88,91,95,96,100,103]): note(m,5.5+i*.14,1.2,.06,3)
for d,g in((.19,.28),(.37,.14)):
    k=int(d*sr);out[k:]+=g*out[:-k].copy()
out*=np.clip((D-t)/.25,0,1);out/=np.abs(out).max()/.75
w=wave.open('music.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype('<i2').tobytes());w.close()
