"""Python 3, standard library. Input files from the ArtEmotion-28 organizers."""
import sys, csv, collections

def predict(train, test):
    pos = set("amusement awe contentment excitement".split())
    neg = set("anger disgust fear sadness".split())
    counts = collections.defaultdict(lambda: [0,0])
    for r in train:
        if r["split"]!="train" or r["emotion"] not in pos|neg:
            continue
        c=counts[r["language"]]
        c[0]+=int(r["emotion"] in pos)
        c[1]+=1
    def prior(lang):
        a,b=counts[lang]
        return (a+1)/(b+2)
    seen=set()
    for r in test:
        key=tuple(r[x] for x in ("painting","source_language","target_language"))
        if key in seen:
            raise ValueError("duplicate triple")
        seen.add(key)
        v=float(r["source_p_positive"])
        if not 0<=v<=1:
            raise ValueError("invalid proportion")
        p=prior(key[2])+.4*(v-prior(key[1]))
        yield (*key, round(min(.98,max(.02,p)),8))

if __name__=="__main__":
    with open(sys.argv[1],encoding="utf-8-sig") as a,open(sys.argv[2],encoding="utf-8-sig") as b:
        rows=list(predict(csv.DictReader(a),csv.DictReader(b)))
    with open("predictions.csv","w",newline="",encoding="utf8") as f:
        writer=csv.writer(f)
        writer.writerow(("painting","source_language","target_language","p_positive"))
        writer.writerows(rows)
    print(len(rows),"predictions")
