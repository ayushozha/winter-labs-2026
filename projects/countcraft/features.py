import pandas as pd
from pathlib import Path

def engineer(raw):
    x=raw.copy()
    x['date']=pd.to_datetime(x['date'],utc=True).dt.normalize()
    if x[['team','game','date']].isna().any().any(): raise ValueError('Missing identifiers')
    desc=x.description.astype(str)
    chase=~x.zone.between(1,9)
    miss=desc.str.startswith('swinging_strike')
    foul=desc.str.startswith('foul')
    inplay=desc.str.startswith('hit_into_play')
    offer=miss|foul|inplay
    pitch1=(x.balls==0)&(x.strikes==0)
    two=x.strikes==2
    metrics=dict(
        chase=offer.where(chase),
        zone_take=(~offer).where(~chase),
        first_pitch_offer=offer.where(pitch1),
        first_pitch_damage=(x.launch_speed>=95).where(pitch1&inplay&x.launch_speed.notna()),
        two_strike_miss=miss.where(two&offer),
        two_strike_extend=foul.where(two&offer),
        two_strike_chase=offer.where(two&chase),
        late_fastball_contact=(~miss).where(two&offer&(x.release_speed>=94)),
        behind_count_passivity=(~offer).where(x.strikes>x.balls),
        airborne_hard_contact=((x.launch_speed>=95)&x.launch_angle.between(10,30)).where(inplay&x.launch_speed.notna()&x.launch_angle.notna())
    )
    values=pd.DataFrame(metrics,index=x.index,dtype=float)
    group=['team','game','date']
    by_game=values.groupby([x[i] for i in group]).mean().reset_index()
    # One record per date in each team's reference history. This excludes doubleheaders on the target day.
    daily=by_game.groupby(['team','date'])[list(metrics)].mean().sort_index()
    hist=daily.groupby(level=0).shift(1)
    parts=[]
    for count in (3,10,25):
        rolling=hist.groupby(level=0).transform(lambda v:v.rolling(count,min_periods=1).mean())
        parts.append(rolling.add_suffix(f'_last_{count}_days_played'))
    return by_game[group].merge(pd.concat(parts,axis=1).reset_index(),on=['team','date'],validate='many_to_one')

if __name__=='__main__':
    import sys
    result=engineer(pd.read_csv(sys.argv[1]))
    result.to_csv('features.csv',index=False,mode='x')
