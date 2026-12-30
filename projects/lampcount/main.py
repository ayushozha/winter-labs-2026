"""Virtual Home Gym controller. No external devices or services."""
import json, pathlib
from collections import Counter

class CounterRoom:
    def __init__(self):
        self.counts=Counter()
        self.observed=set()
        self.last=None

    def event(self, move, plan):
        entry=next((p for p in plan if p['exercise']==move.get('exercise')),None)
        if not entry or not ('reps' in entry or 'reps_per_leg' in entry):return
        name=entry['exercise']
        self.last=entry
        leg=move.get('leg') if 'reps_per_leg' in entry else None
        if 'reps_per_leg' in entry and leg not in ('left','right'):return
        if move.get('phase')!='up' or move.get('depth')!='full':return
        key=(name,leg,move.get('rep'))
        if key[2] is None or key in self.observed:return
        self.observed.add(key)
        self.counts[name,leg]+=1
        if leg:
            if all(self.counts[name,side]>=entry['reps_per_leg'] for side in ('left','right')):
                return 'Both legs done.'
        else:return str(self.counts[name,None])

    def answer(self):
        if not self.last:return
        name=self.last['exercise']
        if 'reps_per_leg' not in self.last:return f"{self.counts[name,None]} full reps."
        needs={side:max(0,self.last['reps_per_leg']-self.counts[name,side]) for side in ('left','right')}
        return ', '.join(f"{v} on the {s}" for s,v in needs.items() if v) or 'Both legs done.'

if __name__=='__main__':
    import pai
    room=CounterRoom()
    with pai.connect(),pai.listen('voice/heard') as speech:
        try: facts=pai.latest('sim/facts',timeout=.5)
        except pai.UnknownTopic: facts=None
        plan=(facts or json.loads(pathlib.Path(__file__).with_name('facts.json').read_text()))['plan']
        def on_camera(event):
            response=room.event(event,plan)
            if response:pai.say(response)
        pai.subscribe('humans/exercise',on_camera)
        for phrase in speech:
            if phrase.get('finished') and 'lamp' in phrase.get('text','').lower():
                response=room.answer()
                if response:pai.say(response)
