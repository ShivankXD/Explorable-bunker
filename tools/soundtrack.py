"""Original stereo sound design for the 85-second B-03 camera sequence."""
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter,sosfilt
rng=np.random.default_rng(3)
sr=48000
duration=85
audio=np.zeros((duration*sr,2))
pi=2*np.pi
def time(s):return np.arange(round(s*sr))/sr
def noise(t,lo,hi):
 y=sosfilt(butter(3,[lo,hi],fs=sr,output='sos',btype='bandpass'),rng.normal(size=len(t)))
 return y/y.std()
def smooth(t,attack,release):
 return np.sin(np.clip(t/attack,0,1)*pi/4)**2*np.sin(np.clip((t[-1]-t)/release,0,1)*pi/4)**2
def add(s,x,pan=0):
 start=round(s*sr)
 length=min(len(x),len(audio)-start)
 audio[start:start+length]+=x[:length,None]*np.array([np.sqrt(1-pan),np.sqrt(1+pan)])
for off,p in [(0,-.8),(.37,.8)]:
 t=time(85)
 hum=np.sin(pi*t*50+off)+.34*np.sin(pi*t*101.13+.5*off)+.07*np.sin(pi*t*199.4)
 add(0,(.6+.09*np.sin(t*.55+off))*(.016*noise(t,55,405)+.004*noise(t,317,3900)+.014*hum),p)
# Slow, overlapping sustained harmonics.
for k,root in enumerate([73.416,65.406,58.27,54.999,73.416,65.406,58.27,54.999,73.416]):
 t=time(14)
 for j,multiple in enumerate([1,2,3,4.005,6,8.01]):
  mod=np.sin(t*(.25+.12*j)+k)
  phase=pi*t*root*multiple+mod*(.32+.1*j)+rng.uniform(-3,3)
  add(9.6*k,.025*(.57**j)*np.sin(phase)*smooth(t,4.9,6.2)*(.8+.17*mod),rng.uniform(-.64,.64))
for start,end in [(1.5,8.2),(22.14,29.94),(30.19,32.5),(44.45,48.01),(62.1,66.15),(67.45,71.43),(72.08,78.03),(78.5,83.48)]:
 for j,s in enumerate(np.arange(start,end,.76)):
  t=time(.48)
  x=(noise(t,57,211)*.056*np.exp(-21*t)+noise(t,997,4387)*.014*np.exp(-17*t)+.046*np.sin(pi*t*(94-56*t))*np.exp(-27*t))
  add(s,x*smooth(t,.008,.15)*rng.uniform(.63,1.06),(-1)**j*.24)
for start,stop,p in [(9,15,.13),(30,36,-.63)]:
 for _ in range(61):
  t=time(.078)
  add(rng.uniform(start,stop),noise(t,700,4900)*rng.uniform(.004,.019)*np.exp(-135*t)*smooth(t,.001,.02),p)
for s in [40,57,73]:
 t=time(5 if s==57 else 4)
 for j in range(2):
  wind=noise(t,68,800)+.23*noise(t,815,2490)
  add(s,.019*(wind*(.84+.25*np.sin(6.65*t))+np.sin(69*pi*t))*smooth(t,.47,.72),.6*(-1)**j)
for s in range(50,58):
 t=time(.195)
 add(s,.11*(noise(t,1540,4770)+.46*np.sin(pi*(1667+s%2*346)*t))*np.exp(-96*t)*smooth(t,.001,.05),.07)
 add(s+.049,.028*noise(t,765,2928)*np.exp(-131*t),-.07)
t=time(7)
add(15,(.014*noise(t,480,3720)+.021*np.sin(pi*441*t+1.4*np.sin(pi*t*2.5)))*(.6+.37*np.sin(3*t))*smooth(t,.3,.47))
for s in [15.5,15.84,16.18,17.1,18.11,19.46,19.84,20.23,21.1,36.31,37.67,39.03]:
 t=time(.29 if s<25 else .54)
 add(s,.048*np.sin(pi*(782 if s<25 else 1210)*t)*smooth(t,.025,.132)*np.exp(-t*(2 if s<25 else 7)),.15)
for lag,amp in [(.031,.11),(.057,.083),(.11,.071),(.17,.044),(.281,.031)]:
 n=int(lag*sr)
 audio[n:]+=amp*audio[:-n,::-1]
audio*=smooth(time(duration),1.12,2.56)[:,None]
audio=np.tanh(audio*3.36)
print('RMS',np.sqrt(np.mean(audio**2)),'peak',np.max(np.abs(audio)))
Path('.capture').mkdir(exist_ok=True)
write('.capture/room.wav',sr,(audio*32766).astype('int16'))
