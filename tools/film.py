"""Build a Motion Studio piece from browser captures and verify the final encode."""
from pathlib import Path
import argparse,sys,os,shutil,json,hashlib,subprocess,time,re
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
os.environ['PYTHONUTF8']='1'
scripts=Path('.studio/skills/motion-video/scripts')
def step(*argv,result=False):
    cmd=list(map(str,argv))
    if cmd[0].endswith('.py'):cmd=[sys.executable,str(scripts/cmd[0])]+cmd[1:]
    print('>',Path(cmd[0]).stem,Path(cmd[1]).name,flush=True)
    return subprocess.run(cmd,stdout=subprocess.PIPE if result else None,check=True,text=result,encoding='utf-8' if result else None).stdout
def work(slug,a):
    assert re.fullmatch(r'[a-z][a-z0-9-]+',slug)
    start=time.time()
    folder=Path('motion')/slug
    audio=folder/'audio'
    audio.mkdir(parents=True,exist_ok=True)
    renders=folder/'renders'
    html=folder/(slug+'.html')
    src=Path('projects')/slug
    shutil.copyfile(scripts.parent/'templates'/'kit.js',folder/'kit.js')
    for lib in ('camera.js','sequence.js'):
        if (Path('motion')/lib).is_file():shutil.copyfile(Path('motion')/lib,folder/lib)
    assets=folder/'assets'
    assets.mkdir(exist_ok=True,parents=True)
    if (src/'assets').is_dir():
        for f in (src/'assets').iterdir():
            if f.is_file() and f.suffix in {'.woff2','.png','.svg','.webp'}:shutil.copyfile(f,assets/f.name)
    # Use the production rigid-fold renderer for every intermediate animation frame.
    if slug=='foldbench':
        modules=[(src/name).read_text(encoding='utf8') for name in ('geometry.mjs','paper.mjs')]
        code='\n'.join(re.sub('^import .+$','',part,flags=re.M).replace('export ','') for part in modules)
        (assets/'tray.js').write_text("(()=>{\n"+code+"\nwindow.trayRenderer=renderer\n})()\n",encoding='utf8')
    if slug=='tideling':
        modules=[(src/name).read_text(encoding='utf8') for name in ('rules.mjs','paint.mjs')]
        code='\n'.join(part.replace('export ','') for part in modules)
        (assets/'pond.js').write_text("(()=>{\n"+code+"\nwindow.tide={levels,initial,move,solve,painter,center}\n})()\n",encoding='utf8')
    if slug=='drift-duty':
        modules=[(src/name).read_text(encoding='utf8') for name in ('streets.mjs','plow.mjs')]
        code='\n'.join(re.sub('^import .+$','',part,flags=re.M).replace('export ','') for part in modules)
        (assets/'plow.js').write_text("(()=>{\n"+code+"\nwindow.duty={roads,start,step,plan,leg,xy,position,renderer}\n})()\n",encoding='utf8')
    if a.sheet:
        step('render.py',html,'--sheet','--quiet')
        return
    step('render.py',html,'--hits')
    cue=renders/(slug+'_hits.json')
    duration=json.loads(cue.read_text(encoding='utf8'))['duration']
    step('sfx.py',cue,'--out',audio/'sfx.wav')
    wav=list(audio.glob('music-*.wav'))+list(audio.glob('sound-*.wav'))+list(audio.glob('voice.wav'))
    assert len(wav)<=1
    if json.loads((src/'project.json').read_text(encoding='utf8')).get('captions'):assert len(wav)==1
    voice=['--vo',wav[0],'--sfx-db',str(a.sfx_db)] if wav else []
    step('mix.py','--duration',duration,'--sfx',audio/'sfx.wav',*voice,'--out',audio/'mix.wav')
    if a.audio:return
    step('render.py',html,'--check-only','--quiet')
    step('render.py',html,'--deliver','--subframes',a.subframes,'--workers',a.workers,'--audio',audio/'mix.wav','--no-loudnorm','--crf',16,'--quiet')
    mp4=renders/(slug+'.mp4')
    if not mp4.is_file():mp4=renders/(slug+'_16x9.mp4')
    assert mp4.stat().st_size>10000
    # The upstream -shortest mux can truncate final reordered video packets with some FFmpeg builds.
    def picture_frames(f):
        return int(step('ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',f,result=True))
    if picture_frames(mp4)!=round(duration*24):
        picture=renders/'.cache'/mp4.name
        assert picture_frames(picture)==round(duration*24)
        step('ffmpeg','-nostdin','-loglevel','error','-y','-i',picture,'-i',audio/'mix.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',mp4)
        delivery=renders/'deliver.json'
        sheet=json.loads(delivery.read_text(encoding='utf8'))
        sheet['items'][0]['size_bytes']=mp4.stat().st_size
        delivery.write_text(json.dumps(sheet,indent=2),encoding='utf8')
    step('check.py',mp4,'--sync',audio/'sfx_events.json')
    step('ffmpeg','-nostdin','-loglevel','error','-xerror','-i',mp4,'-f','null','-')
    info=json.loads(step('ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,duration,nb_frames',mp4,result=True))
    v,m=info['streams']
    assert (v['codec_name'],v['width'],v['height'],m['codec_name'])==('h264',1920,1080,'aac')
    assert abs(float(v['duration'])-duration)<.06 and abs(float(m['duration'])-duration)<.09
    assert int(v['nb_frames'])==round(24*duration)
    Path('films').mkdir(exist_ok=True)
    dest=Path('films')/(slug+'.mp4')
    shutil.copyfile(mp4,dest)
    poster=next(renders.glob('*_poster.png'))
    step('ffmpeg','-y','-loglevel','error','-i',poster,'-q:v','2',src/'poster.jpg')
    info.update(sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),bytes=dest.stat().st_size)
    (folder/'verification.json').write_text(json.dumps(info,indent=2)+'\n',encoding='utf8')
    print(slug,'verified in',round(time.time()-start,1),'seconds',info['bytes'],'bytes',flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('slugs',nargs='+')
    p.add_argument('--sheet',action='store_true')
    p.add_argument('--audio',action='store_true')
    p.add_argument('--workers',type=int,default=5)
    p.add_argument('--subframes',type=int,default=2)
    p.add_argument('--sfx-db',type=float,default=-14)
    args=p.parse_args()
    for slug in args.slugs:work(slug,args)
