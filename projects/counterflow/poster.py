"""Regenerate the one-page A1 research poster from the pinned data and bundled fonts."""
from pathlib import Path
import io,json,sys
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A1
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as ReportFont
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from analysis import calc, DATA

ROOT=Path(__file__).resolve().parent
DEST=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'counterflow.pdf'
rows=json.loads(DATA.read_text(encoding='utf-8'))['economies']
tha=next(d for d in rows if d['id']=='THA')
screen=calc(rows,2000,2025)
matches=[d for d in screen if d['near']]
assert len(screen)==154 and len(matches)==6 and sum(d['aging'] for d in matches)==5
assert matches[0]['iso']=='THA' and round(matches[0]['combined'],2)==-0.14

def font(name,file,weight):
    source=TTFont(ROOT/'assets'/(file+'-latin-wght-normal.woff2'))
    fixed=instantiateVariableFont(source,{'wght':weight},inplace=True)
    fixed.flavor=None
    blob=io.BytesIO()
    fixed.save(blob)
    blob.seek(0)
    pdfmetrics.registerFont(ReportFont(name,blob))

for entry in [('Serif','source-serif-4',715),('Body','inter',445),('Strong','inter',665)]:
    font(*entry)
W,H=A1
C=canvas.Canvas(str(DEST),pagesize=A1,pageCompression=1,invariant=1)
C.setTitle('Counterflow | The age mix behind a nearly unchanged ratio')
C.setAuthor('Ayush Ojha')
C.setSubject('2027 IASC Data Analysis Competition - Demographic change')
C.setCreator('Counterflow, from the bundled World Bank WDI data')
ink='#20231F'
muted='#525850'
teal='#00695F'
rust='#B93820'
paper='#FFFAF0'
soft='#EDE8DA'
line='#A5A59C'
hair='#CDCDC4'
M=69
R=W-M
room=R-M

def width(text,size=23,face='Body'):
    return pdfmetrics.stringWidth(text,face,size)
def rect(x,y,w,h,color):
    C.setFillColor(HexColor(color))
    C.rect(x,H-y-h,w,h,stroke=0,fill=1)
def rule(x,y,x2,y2,color=ink,weight=1.6,dash=()):
    C.saveState()
    if dash:C.setDash(dash)
    C.setLineWidth(weight)
    C.setStrokeColor(HexColor(color))
    C.line(x,H-y,x2,H-y2)
    C.restoreState()
def text(x,y,s,size=23,face='Body',color=ink,align='left',limit=None):
    s=str(s)
    w=width(s,size,face)
    if limit is not None and w>limit+.1:raise ValueError((s,round(w,1),round(limit,1)))
    left=x if align=='left' else x-w if align=='right' else x-w/2
    assert left>=M-4 and left+w<R+4 and size<y<H-14,(s,left,left+w,y)
    C.setFont(face,size)
    C.setFillColor(HexColor(color))
    C.drawString(left,H-y,s)
    return w
def para(x,y,s,w,size=23,leading=32,face='Body',color=ink):
    buf=[]
    for word in s.split():
        if buf and width(' '.join(buf+[word]),size,face)>w:
            text(x,y,' '.join(buf),size,face,color,limit=w)
            buf=[]
            y+=leading
        buf.append(word)
    if buf:text(x,y,' '.join(buf),size,face,color,limit=w)
    return y
def link(x,y,label,url,size=18,limit=775):
    w=text(x,y,label,size,'Body',teal,limit=limit)
    rule(x,y+3,x+w,y+3,teal,.85)
    C.linkURL(url,(x,H-y-size*.22,x+w,H-y+size*.88),relative=0,thickness=0)
def point(x,y,color,square=False,r=6):
    if square:rect(x-r,y-r,2*r,2*r,color)
    else:
        C.setFillColor(HexColor(color))
        C.circle(x,H-y,r,fill=1,stroke=0)
def signed(n):return f'{n:+.2f}'


rect(0,0,W,H,paper)
rule(M,57,M+53,81,teal,4.3)
rule(M,81,M+53,57,rust,4.3)
text(M+76,82,'Counterflow',41,'Serif')
text(W/2,78,'IASC 2027    /    DEMOGRAPHIC CHANGE',21,'Strong',ink,'center')
text(R,78,'Ayush Ojha',25,'Strong',ink,'right')
rule(M,108,R,108,ink,2)
text(M,205,'Thailand’s age ratios crossed',84,'Serif',ink,limit=room)
text(M,298,'The total returned to nearly 44',84,'Serif',ink,limit=room)
lead='In 2000, children outnumbered older adults by nearly four to one. The 2025 projection puts older adults ahead. Each group shifted by more than 14 per 100 people aged 15-64.'
assert para(M,360,lead,room,30,39)<=415
rule(M,443,R,443,ink,2)
text(M,495,'People per 100 aged 15-64 in Thailand',35,'Serif')
text(R,493,'2000-2025',25,'Strong',muted,'right')
# Ratios from all 26 annual observations, with no smoothing.
left,top,bottom,right=M+63,602,1043,1050
xx=lambda year:left+(year-2000)*(right-left)/25
yy=lambda value:bottom-value*(bottom-top)/50
rect(xx(2023.5),top,right-xx(2023.5),bottom-top,'#F0E3C0')
for n in range(0,51,10):
    y=yy(n)
    rule(left,y,right,y,ink if n==0 else line,1.65,[] if n==0 else (3,5))
    text(left-15,y+7,n,22,'Body',muted,'right')
for year in range(2000,2026,5):
    x=xx(year)
    rule(x,bottom,x,bottom+8,ink,1.7)
    text(x,bottom+40,year,22,'Body',ink,'center')
series=[]
for year in range(2000,2026):
    c,m,o,p=tha['counts'][year-1995]
    series.append([100*c/m,100*o/m,100*(c+o)/m])
assert abs(series[-1][2]-43.7434423954)<1e-8
for k,(label,color,x) in enumerate([('Ages 0-14',teal,M),('Ages 65+',rust,M+274),('Combined',ink,M+536)]):
    dash=(13,9) if k==2 else ()
    rule(x,550,x+46,550,color,5,dash)
    if k!=2:point(x+23,550,color,k==1)
    text(x+60,558,label,23,'Strong',color)
    for j in range(25):rule(xx(2000+j),yy(series[j][k]),xx(2001+j),yy(series[j+1][k]),color,5.4,dash)
    for i in (0,25):point(xx(2000+i),yy(series[i][k]),color,k==1,7)
minyear=min(range(26),key=lambda j:series[j][2])
assert minyear==13
pos=xx(2013)
point(pos,yy(series[13][2]),ink,False,7)
rule(pos,yy(series[13][2])+12,pos,yy(series[13][2])+45,muted,1.6)
text(pos,yy(series[13][2])+72,'Low of 39.49 in 2013',22,'Strong',ink,'center')
text(M,1135,'Shading marks 2024-25, which include projections. Use 2023 to test an earlier endpoint.',21,'Body',muted,limit=1015)
rule(1102,530,1102,1149,ink,1.4)
X=1130
text(X,566,'The two changes offset',33,'Serif',ink,limit=R-X)
for j,(s,x) in enumerate([('Ages',X),('2000',X+220),('2025',X+338),('Change',R)]):
    text(x,634,s,22,'Strong',ink,'left' if j==0 else 'right')
rule(X,651,R,651)
for k,(label,color) in enumerate([('0-14',teal),('65+',rust),('Both',ink)]):
    y=700+62*k
    start,end=series[0][k],series[-1][k]
    text(X,y,label,25,'Strong',color)
    text(X+220,y,f'{start:.2f}',25,'Body',ink,'right')
    text(X+338,y,f'{end:.2f}',25,'Body',ink,'right')
    text(R,y,signed(end-start),25,'Strong',color,'right')
    rule(X,y+18,R,y+18,line,1.2)
text(X,948,'14.22',87,'Serif',rust)
assert para(X,994,'Of the 14.36-point fall in the child ratio, 14.22 points were offset by the rise in the older ratio. The remaining fall was just 0.14.',R-X,23,32)<=1143
rule(M,1175,R,1175,ink,2)
text(M,1241,'Six economies had little net change',51,'Serif',ink,limit=room)
second='Of 154 economies with at least one million people in both years, six had net changes within two points. In five of those six, the child ratio fell by at least five points and the older ratio rose by at least five.'
assert para(M,1289,second,room,25,34)<=1332
text(M,1380,'2000-2025',22,'Strong')
for x,title in [(528,'Ages 0-14'),(690,'Ages 65+'),(851,'Net'),(1021,'Offset')]:
    text(x,1380,title,22,'Strong',ink,'right')
rule(M,1398,1021,1398)
for i,r in enumerate(matches):
    y=1438+49*i
    name={'PRK':'North Korea','COD':'DR Congo'}.get(r['iso'],r['name'])
    text(M,y,name,22,'Strong' if i==0 else 'Body',ink,limit=308)
    for k,x,c in [('child',528,teal),('older',690,rust),('combined',851,ink),('offset',1021,ink)]:
        text(x,y,signed(r[k]) if k!='offset' else f'{r[k]:.2f}',23,'Strong' if i==0 else 'Body',c,'right')
    rule(M,y+13,1021,y+13,line,1)
text(M,1735,'Offset = (|child change| + |older change| - |net change|) / 2',23,'Strong',ink,limit=970)
text(M,1774,'Net adds the two changes. Calculations use unrounded values.',21,'Body',muted,limit=981)
rule(1067,1350,1067,1781)
X=1100
text(X,1382,'How sensitive is the result?',32,'Serif',ink,limit=R-X)
assert para(X,1430,'The two-point cutoff is a choice. The number of matches changes with it.',R-X,22,29)<=1505
checks=[('Within 1 point',1,2025,1_000_000),('Within 3 points',3,2025,1_000_000),('All sizes, 2 points',2,2025,0),('End in 2023, 2 points',2,2023,1_000_000)]
for i,(desc,tol,year,floor) in enumerate(checks):
    group=calc(rows,2000,year,floor,tol)
    near=sum(r['near'] for r in group)
    changed=sum(r['aging'] for r in group)
    y=1550+46*i
    rule(X,y-30,R,y-30,line,1)
    text(X,y,desc,21,'Body',ink,limit=332)
    text(R,y,f'{changed} of {near}',22,'Strong',rust,'right')
assert para(X,1740,'Each fraction counts the five-point shifts among economies within the cutoff.',R-X,20,27,'Body',muted)<=1780
rule(M,1810,R,1810,ink,2)
text(M,1864,'What a planner should check',39,'Serif')
end=para(M,1911,'In Thailand, the series shows 5.04 million fewer children and 7.62 million more people aged 65+. The population aged 15-64 grew by 6.03 million. Check local headcounts, enrollment and service use separately. These ratios alone cannot measure work, care needs or financial dependence.',room,24,32)
assert end<=2008,end
rule(M,2031,R,2031,ink,2)
text(M,2073,'Reproduce the comparison',28,'Serif')
text(M,2110,'World Bank, World Development Indicators, Dec 16, 2026. Adapted under CC BY 4.0. UN population series and staff estimates.',19,'Body',muted,limit=room)
url='https://api.worldbank.org/v2/country/all/indicator/{}?source=2&downloadformat=csv'
text(M,2145,'Download each CSV archive using the URL below. Replace SP.POP.0014.TO with SP.POP.1564.TO, SP.POP.65UP.TO and SP.POP.TOTL.',19,'Body',ink,limit=room)
link(M,2178,url.format('SP.POP.0014.TO'),url.format('SP.POP.0014.TO'),19,1155)
link(1171,2178,'UN projection methodology','https://population.un.org/wpp/assets/Files/WPP2024_Methodology.pdf',19,395)
text(M,2214,'Keep the 217 economies with a region. Join by code and year. Divide each age count by ages 15-64 and multiply by 100.',19,'Body',ink,limit=room)
text(M,2246,'Apply the population floor at both endpoints. Count economies equally. Use unrounded ratios. See the source code for independent checks.',19,'Body',ink,limit=room)
repo='https://github.com/ayushozha/winter-counterflow'
app='https://winterlabs.srv1165436.hstgr.cloud/counterflow/'
link(M,2281,repo,repo,19,560)
link(669,2281,'Explore the annual data',app,19,295)
link(981,2281,'Watch the demonstration',app+'watch.html',19,317)
link(1327,2281,'CC BY 4.0 license','https://creativecommons.org/licenses/by/4.0/',19,280)
disclosure='AI disclosure. OpenAI Codex proposed the analysis and wrote the code, data preparation, findings, figures and poster. ImageGen supplied a design study. OpenAI Sound narrated the Motion Studio film.'
assert para(M,2321,disclosure,room,18.5,25,'Body',muted)<=2353
C.showPage()
C.save()
print('Poster written:',DEST)
