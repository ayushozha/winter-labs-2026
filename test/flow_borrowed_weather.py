from playwright.sync_api import expect
import csv,json,io
from pypdf import PdfReader

def run(p,narrow,snap,out):
    el=p.locator
    def value(q,v):el(q).select_option(v)
    def click(q):el(q).click()
    def read(q):
        with p.expect_download() as info:click(q)
        return info.value.path().read_bytes()
    expect(el('#result')).to_contain_text('11.36')
    expect(el('#count')).to_contain_text('8,646')
    expect(el('#context')).to_contain_text('9.37 to 13.59')
    assert el('.bike').evaluate('n=>n.naturalWidth>1000')
    snap('study')
    click('nav a[href="#findings"]')
    value('#hours','wet')
    expect(el('#result')).to_contain_text('36.94')
    click('summary')
    expect(el('tbody tr').last).to_contain_text('101.84')
    snap('precipitation')
    value('#model','trees')
    expect(el('#result')).to_contain_text('35.88')
    expect(el('#context')).not_to_contain_text('interval')
    value('#period','9')
    expect(el('#count')).to_contain_text('44 matched')
    expect(el('#context')).to_contain_text('small group')
    expect(el('#result')).to_contain_text('25.30')
    snap('september')
    click('#reset')
    expect(el('#result')).to_contain_text('11.36')
    expect(el('tbody')).to_be_hidden()
    value('#period','7')
    expect(el('#result')).to_contain_text('3.59')
    value('#hours','peak')
    snap('commute')
    if not narrow:
        rows=list(csv.reader(io.StringIO(read('#csv').decode())))
        assert len(rows)==367 and sum(int(row[1]) for row in rows[1:])==8646
        a=json.loads(read('#json'))
        assert len(a['splits'])==12 and a['groups']['wet']['n']==634
        doc=PdfReader(io.BytesIO(read('#paper')))
        assert len(doc.pages)==4
        full=' '.join(x.extract_text() for x in doc.pages)
        for s in ('Abstract','Introduction','Methods','Results','Conclusions','11.36','36.94','OpenAI Codex','References'):
            assert s in full,s
        assert len(doc.pages[3].get('/Annots',[]))==5
