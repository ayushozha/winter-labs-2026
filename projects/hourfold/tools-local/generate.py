"""Compile finite, minute-precision clock tables. Python 3.12 + tzdata wheel only."""
import json
from pathlib import Path
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo, reset_tzpath
import tzdata

reset_tzpath([])
ZoneInfo.clear_cache()
BASE = Path(__file__).parent
START = datetime(2010, 12, 29, tzinfo=timezone.utc)
END = datetime(2029, 1, 3, tzinfo=timezone.utc)
ORIGIN = datetime(1970, 1, 1, tzinfo=timezone.utc)
STEP = timedelta(hours=3)
MIN = timedelta(minutes=1)


def minute(t):
    return (t - ORIGIN) // MIN


def offset(t, zone):
    delta = t.astimezone(zone).utcoffset()
    assert not delta % MIN
    return delta // MIN


def compress(zone):
    """Bracket jumps with three-hour probes, then bisect to the first changed minute."""
    t = START
    before = offset(t, zone)
    result = [[minute(t), before]]
    while t < END:
        later = min(t + STEP, END)
        after = offset(later, zone)
        if after != before:
            left, right = t, later
            while right-left > MIN:
                mid = left + ((right-left)//MIN//2) * MIN
                if offset(mid, zone) == before:
                    left = mid
                else:
                    right = mid
            assert offset(right, zone) == after
            result.append([minute(right), after])
        t, before = later, after
    return result


def candidates(stamp, name):
    """Use the two fold values, accepting only exact round trips through UTC."""
    local = datetime.fromisoformat(stamp)
    zone = ZoneInfo(name)
    answers = set()
    for fold in (0, 1):
        instant = local.replace(tzinfo=zone, fold=fold).astimezone(timezone.utc)
        if instant.astimezone(zone).replace(tzinfo=None) == local:
            answers.add(instant.strftime('%Y-%m-%dT%H:%MZ'))
    return sorted(answers)


def emit():
    examples = json.loads((BASE/'examples.json').read_text(encoding='utf8'))
    names = sorted(set(row[1] for row in examples) | {
        'UTC','Asia/Kolkata','America/Los_Angeles','America/Sao_Paulo',
        'Europe/London','Europe/Berlin','Asia/Tokyo','Africa/Casablanca',
        'America/St_Johns','America/Chicago','Australia/Sydney','Asia/Singapore'
    })
    data = {name: compress(ZoneInfo(name)) for name in names}
    samples = [row+[candidates(row[2],row[1])] for row in examples]
    tests=[]
    for name, table in data.items():
        for i,(at, post) in enumerate(table[1:],1):
            pre=table[i-1][1]
            lo,hi=sorted([at+pre, at+post])
            for wall in sorted(set([lo-1,lo,(lo+hi)//2,hi-1,hi])):
                stamp=(ORIGIN+wall*MIN).strftime('%Y-%m-%dT%H:%M')
                tests.append([name,stamp,candidates(stamp,name)])
    meta=dict(tzdata=tzdata.__version__,iana=tzdata.IANA_VERSION,
              start=minute(START),end=minute(END),zones=data,examples=samples)
    for path,value in [(BASE.parent/'data'/'clock.json',meta),(BASE/'oracle.json',tests)]:
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(json.dumps(value,separators=(',',':'))+'\n',encoding='utf8')
    print(tzdata.__version__,tzdata.IANA_VERSION,len(names),'zones',len(tests),'edge cases')
    for row in samples:
        print(row[0],row[4])


if __name__ == '__main__':
    emit()
