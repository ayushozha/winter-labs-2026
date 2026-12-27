"""Ship only One Flock's service from the merged version on this host."""
import tempfile, subprocess, hashlib, re, urllib.request, json, time
from pathlib import Path
from stage import APP,BASE,run,remote,copy
def publish():
    assert remote('id -un')=='ayush'
    run('git','fetch','origin','main')
    sha=run('git','rev-parse','origin/main')
    assert re.fullmatch('[0-9a-f]{40}',sha)
    assert sha==run('git','rev-parse','HEAD') and run('git','branch','--show-current')=='main'
    directory=APP+'/services/one-flock'
    remote(f"""set -eu
cd {APP}
test "$(cat .winterlabs-stage)" = winterlabs-stage
test "$(pwd -P)" = {APP}
if test -e {directory}; then
  test "$(cat {directory}/.owner)" = winterlabs-one-flock
else
  mkdir -p {directory}
  echo winterlabs-one-flock > {directory}/.owner
fi
cd {directory}
test "$(pwd -P)" = {directory}
mkdir -p releases""")
    with tempfile.TemporaryDirectory(prefix='lagoon-') as tmp:
        package=Path(tmp)/'flock.tar.gz'
        run('git','archive','--format=tar.gz','-o',package,sha+':services/one-flock')
        digest=hashlib.file_digest(package.open('rb'),'sha256').hexdigest()
        copy(package,to=directory+'/releases/')
    print('Preparing dedicated One Flock service',sha,flush=True)
    try:
        result=remote(f"""set -eu
cd {directory}/releases
echo '{digest}  flock.tar.gz'|sha256sum -c -
mkdir -p {sha}
tar -xzf flock.tar.gz -C {sha}
cd {sha}
bash launch.sh stage
ln -sfn releases/{sha} {directory}/next
mv -Tf {directory}/next {directory}/current
""")
    except subprocess.CalledProcessError as error:
        lines=[s for s in (error.stderr or '').splitlines() if not re.search('key|secret|token|auth|bearer|[a-zA-Z0-9]{40}',s,re.I)]
        raise RuntimeError('Service deployment failed. '+ ' '.join(lines[-6:])[-480:]) from None
    print(result.splitlines()[-2:])
    for n in range(12):
        try:
            with urllib.request.urlopen(BASE+'/one-flock/api/status',timeout=10) as response:
                assert json.load(response)['database']=='ready'
            print('Database and web service verified over HTTPS',sha)
            return
        except Exception:
            if n==11:raise
            time.sleep(3)
if __name__=='__main__':publish()
