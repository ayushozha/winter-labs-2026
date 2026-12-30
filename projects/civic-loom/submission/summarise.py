"""Civic Loom. Dependency-free extractive consultation summaries."""
import csv
import re
import sys
from pathlib import Path

def keywords(s):
    return {t for t in re.findall(r'[a-z]{4,}',s.lower()) if t not in {'should','would','that','with','have','this','were','they','from','their','there','more','other'}}

def summarize(folder):
    with (folder/'proposals_en.csv').open(encoding='utf-8-sig',newline='') as f:
        proposals={r['proposal_id']:' '.join(r['content_en'].split()) for r in csv.DictReader(f)}
    supporters={k:[] for k in proposals}
    with (folder/'participants_proposals_matrix.csv').open(encoding='utf-8-sig',newline='') as f:
        rows=csv.reader(f)
        cols=next(rows)[1:]
        n=0
        for i,r in enumerate(rows):
            n+=1
            for k,v in zip(cols,r[1:]):
                if k in supporters and v.strip() in {'1','1.0','+1','1.00'}:
                    supporters[k].append(i)
    seen=[0]*n
    fragments={}
    for k,s in proposals.items():
        if not s:continue
        first=re.split(r'(?<=[.?!]) +(?=[A-Z])',s)[0]
        if len(first.split()) < 5 and len(s.split()) <= 33:first=s
        if len(first.split())>44:first=' '.join(first.split()[:43]).rstrip('.,')+'…'
        fragments[k]=first.rstrip(' .')
    keys={k:keywords(s) for k,s in fragments.items()}
    text=[]
    included=set()
    left=250
    while fragments and left>6 and len(text)<12:
        def rank(k):
            votes=sum(1/(1+seen[i]) for i in supporters[k])
            topical=len(keys[k]-included)/max(len(keys[k]),1)
            return ((votes+.01)*(.35+.65*topical),len(supporters[k]),k)
        k=max(fragments,key=rank)
        s=fragments.pop(k)
        if text and keys[k] and keys[k]<=included:continue
        line='“'+s+'”'
        if not text:prefix='The consultation included this proposal'
        elif len(supporters[k])*2>n:prefix='Another majority-backed request was'
        else:prefix='Another participant proposed'
        line=prefix+' '+line+'.'
        if len(line.split())>left:continue
        text.append(line)
        left-=len(line.split())
        included.update(keys[k])
        for i in supporters[k]:seen[i]+=1
    return ' '.join(text)

if __name__=='__main__':
    Path(sys.argv[2]).write_text(summarize(Path(sys.argv[1]))+'\n',encoding='utf-8')
