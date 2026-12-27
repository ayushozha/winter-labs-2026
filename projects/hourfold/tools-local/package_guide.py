"""Bundle only the public reproducibility files. Never walk a user home."""
from pathlib import Path
from io import BytesIO
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import sys
root = Path(__file__).resolve().parents[1]
src = root / 'knowledge'
files = ['LICENSE','README.md','guide.json','build.mjs','verify.mjs','package.json']
files += ['bundle/'+f for f in ['receipt.json','pin.json','policy.json','queries.json','verify.json','cite.json','skills.v5']]
buf = BytesIO()
with ZipFile(buf,'w') as z:
    for name in files:
        meta = ZipInfo('hourfold/'+name, date_time=(2026,12,27,0,0,0))
        meta.external_attr = 0o100644 << 16
        z.writestr(meta,(src/name).read_bytes(),compress_type=ZIP_DEFLATED)
with ZipFile(buf) as z:
    assert z.testzip() is None
def read(rel):
    return json.loads((src/rel).read_text(encoding='utf8'))
package = {k:read('bundle/'+k+'.json') for k in ['verify','cite','queries','pin']}
package['guides'] = read('guide.json')
if '--dist' in sys.argv:
    destination = root.parents[1]/'dist'/'hourfold'/'data'
    (destination/'hourfold-pack.zip').write_bytes(buf.getvalue())
else:
    destination = root/'data'
(destination/'proofs.json').write_text(json.dumps(package,separators=(',',':'))+'\n',encoding='utf8')
print(len(files),'files packaged',len(buf.getvalue()),'bytes')
