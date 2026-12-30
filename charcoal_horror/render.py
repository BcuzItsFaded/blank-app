"""python render.py v|h out.mp4 [workdir] [film|bed_film]  -> silent 1080p, 24 fps H.264"""
import sys,os,subprocess
from multiprocessing import Pool
import importlib
MOD=sys.argv[4] if len(sys.argv)>4 else 'film'
importlib.import_module(MOD)      # may install its own shot list into film
import film
from film import *
def job(a):
    V,f0,f1,out=a
    if os.path.exists(out): return out          # finished earlier
    tmp=out[:-4]+'.part.mp4'; S=Stock(*((1080,1920) if V else (1920,1080)))
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','gray','-s',f'{S.W}x{S.H}','-r','24','-i','-','-c:v','libx264','-preset','ultrafast','-crf','10','-pix_fmt','yuv420p','-threads','1',tmp],stdin=subprocess.PIPE)
    last=None
    for f in range(f0,f1):
        q=drawing(S,f,V)[0]
        if q!=last or q==f: im=render(S,f,V).tobytes(); last=q
        p.stdin.write(im)
    p.stdin.close(); assert p.wait()==0; os.rename(tmp,out); return out
if __name__=='__main__':
    V=sys.argv[1]=='v'; out=sys.argv[2]; wd=sys.argv[3] if len(sys.argv)>3 else '.'; N=int(round(film.TOTAL*24)); st=60
    js=[(V,a,min(N,a+st),os.path.abspath(f'{wd}/{sys.argv[1]}_{MOD}_{a:05d}.mp4')) for a in range(0,N,st)]
    with Pool(4) as p: fs=p.map(job,js,chunksize=1)
    l=f'{wd}/{sys.argv[1]}.txt'; open(l,'w').write(''.join(f"file '{f}'\n" for f in fs))
    subprocess.check_call(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',l,'-an','-c:v','libx264','-preset','medium','-crf','24','-maxrate','14M','-bufsize','28M','-pix_fmt','yuv420p','-movflags','+faststart','-metadata','title=The Correction',out])
    for f in fs: os.remove(f)
