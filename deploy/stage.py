"""Release the merged, tested site to its dedicated staging service. No credentials in the release."""
import hashlib,json,os,pathlib,re,sys,subprocess,tarfile,tempfile,shutil,time,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
APP='/home/ayush/apps/winterlabs-stage'
BASE='https://winterlabs.srv1165436.hstgr.cloud'
SERVER='ayush-vps'
OPTS=['-o','BatchMode=yes','-o','ForwardAgent=no','-o','StrictHostKeyChecking=yes','-o','ConnectTimeout=20']
def run(*args,cwd=ROOT):
    return subprocess.run(args,cwd=cwd,capture_output=True,encoding='utf-8',errors='replace',check=True).stdout.strip()
def remote(command):return run('ssh',*OPTS,SERVER,command)
def copy(*files,to):
    assert to.startswith(APP+'/') and '..' not in to
    subprocess.run(['scp','-q',*OPTS,*map(str,files),SERVER+':'+to],check=True)
def deploy():
    assert remote('id -un')=='ayush'
    run('git','fetch','origin','main')
    sha=run('git','rev-parse','origin/main')
    assert re.fullmatch('[0-9a-f]{40}',sha)
    assert run('git','rev-parse','HEAD')==sha, 'deploy the merged commit only'
    assert run('git','rev-parse','--abbrev-ref','HEAD')=='main'
    with tempfile.TemporaryDirectory(prefix='winter-release-') as tmp:
        folder=Path(tmp)
        tracked=folder/'source.tar'
        run('git','archive','--format=tar','-o',str(tracked),sha,'tools','projects','deploy','package.json','lib') if run('git','ls-tree',sha,'lib') else run('git','archive','--format=tar','-o',str(tracked),sha,'tools','projects','deploy','package.json')
        with tarfile.open(tracked) as pkg:pkg.extractall(folder,filter='data')
        (folder/'lib').mkdir(exist_ok=True)
        run('node','tools/build.mjs',cwd=folder)
        dst=folder/'dist'
        (dst/'release.json').write_text(json.dumps({'revision':sha}),encoding='utf-8')
        pack=folder/'web.tgz'
        with tarfile.open(pack,'w:gz') as pkg:
            for f in dst.rglob('*'):
                if f.is_file():
                    assert not f.is_symlink() and not f.name.startswith('.')
                    pkg.add(f,arcname=f.relative_to(dst).as_posix())
        filmset={}
        for entry in json.loads((dst/'catalog.json').read_text(encoding='utf-8')):
            if not entry['film']:continue
            slug=entry['slug']
            assert re.fullmatch('[a-z][a-z0-9-]+',slug)
            film=ROOT/'films'/(slug+'.mp4')
            manifest=json.loads(run('git','show',sha+':motion/'+slug+'/verification.json'))
            h=hashlib.file_digest(film.open('rb'),'sha256').hexdigest()
            assert h==manifest['sha256'] and film.stat().st_size==manifest['bytes'],slug
            assert (dst/slug/'poster.jpg').is_file()
            filmset[film.name]=h
        prep=f'''set -eu
umask 022
if [ -e {APP} ]; then
  test -f {APP}/.winterlabs-stage && test "$(cat {APP}/.winterlabs-stage)" = winterlabs-stage || exit 5
else
  mkdir -p {APP}
  echo winterlabs-stage > {APP}/.winterlabs-stage
fi
cd {APP}
test "$(pwd -P)" = {APP}
mkdir -p www/films www/releases incoming
find www/films -maxdepth 1 -name '*.mp4' -type f -exec sha256sum {{}} +'''
        existing={Path(s.split()[-1]).name:s.split()[0] for s in remote(prep).splitlines() if s}
        move=[]
        for name,h in filmset.items():
            if existing.get(name)==h:continue
            print('Uploading verified film',name,flush=True)
            copy(ROOT/'films'/name,to=APP+'/incoming/'+name)
            move.append("echo '"+h+"  incoming/"+name+"' | sha256sum -c - && chmod 644 incoming/"+name+" && mv -f incoming/"+name+" www/films/"+name)
        copy(pack,folder/'deploy'/'compose.yaml',folder/'deploy'/'nginx.conf',to=APP+'/incoming/')
        ph=hashlib.file_digest(pack.open('rb'),'sha256').hexdigest()
        actions='\n'.join(move)
        result=remote(f'''set -eu
cd {APP}
umask 022
echo '{ph}  incoming/web.tgz'|sha256sum -c -
{actions}
mkdir -p www/releases/{sha}
tar -xzf incoming/web.tgz -C www/releases/{sha}
chmod -R a+rX www/releases/{sha}
test -f www/releases/{sha}/index.html
docker compose -p winterlabs-stage -f incoming/compose.yaml config -q
mode=
if ! cmp -s incoming/nginx.conf nginx.conf; then mode=--force-recreate; fi
install -m 644 incoming/nginx.conf nginx.conf
install -m 644 incoming/compose.yaml compose.yaml
ln -sfn releases/{sha} www/next
mv -Tf www/next www/current
docker compose -p winterlabs-stage up -d --wait --wait-timeout 100 $mode
docker compose -p winterlabs-stage ps --format '{{{{.Name}}}} {{{{.Health}}}}'
readlink www/current''')
        print(result,flush=True)
        for n in range(12):
            try:
                with urllib.request.urlopen(BASE+'/release.json',timeout=20) as response:
                    assert json.load(response)['revision']==sha
                with urllib.request.urlopen(BASE+'/healthz',timeout=20) as response:
                    assert response.read().strip()==b'ready'
                print('Verified',BASE,sha,len(filmset),'films')
                return
            except Exception:
                if n==11:raise
                time.sleep(5)
if __name__=='__main__':
    try:deploy()
    except subprocess.CalledProcessError as e:
        print('Deploy step failed',e.returncode,(e.stderr or '')[-850:],file=sys.stderr)
        sys.exit(1)
