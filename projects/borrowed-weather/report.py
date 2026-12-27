"""Render the technical report with editable text and vector graphics."""
import io, json, sys
from pathlib import Path
from reportlab.lib.colors import HexColor
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from fontTools.ttLib import TTFont as WebFont
from fontTools.varLib.instancer import instantiateVariableFont
root=Path(__file__).parent
data=json.loads((root/'data/results.json').read_text())
g=data['groups']
for face,font,weight in [('serif','source-serif-4',430),('head','source-serif-4',620),('sans','inter',460),('strong','inter',680)]:
    f=WebFont(root/'assets'/(font+'-latin-wght-normal.woff2'))
    f.flavor=None
    stream=io.BytesIO()
    instantiateVariableFont(f,{a.axisTag:weight if a.axisTag=='wght' else a.defaultValue for a in f['fvar'].axes},inplace=True)
    f.save(stream)
    stream.seek(0)
    fm.registerFont(TTFont(face,stream))
W,H=612,792
x=50
w=W-2*x
page=0
c=Canvas(str(root/'data/borrowed-weather.pdf'),pagesize=(W,H),invariant=True)
c.setTitle('Borrowed Weather | A 24-hour bike rental forecast audit')
c.setAuthor('Winter Labs | Computational study prepared for Ayush Ojha with OpenAI Codex')
ink='#081f34'
blue='#225771'
rust='#ac350e'
grey='#476171'
rule='#bacdd0'
def txt(s,a,b,sz=10,font='sans',col=ink,align='left'):
    c.setFillColor(HexColor(col))
    c.setFont(font,sz)
    width=fm.stringWidth(s,font,sz)
    a=a if align=='left' else a-width/(2 if align=='center' else 1)
    assert a>=x-3 and a+width<W-x+3,(s,a,width)
    c.drawString(a,H-b,s)
def line(b,col=rule,sw=.6):
    c.setLineWidth(sw)
    c.setStrokeColor(HexColor(col))
    c.line(x,H-b,W-x,H-b)
def rect(a,b,ww,hh,col):
    c.setFillColor(HexColor(col))
    c.rect(a,H-b-hh,ww,hh,fill=1,stroke=0)
def header(sub):
    global y,page
    if page:end()
    page+=1
    txt('WINTER LABS    /    FORECAST EVALUATION',x,38,8.5,'strong',blue)
    txt(sub.upper(),W-x,38,8.5,'strong',rust,'right')
    line(50,blue)
    line(742)
    txt('Borrowed Weather    /    December 2026',x,761,8.5,'sans',grey)
    txt('0'+str(page)+'    /    04',W-x,761,8.5,'strong',blue,'right')
    y=80
def end():
    print('Page',page,'bottom',round(y-8,1))
    if y>742 and '--draft' not in sys.argv:raise ValueError('Page too tall')
    c.showPage()
def title(s):
    global y
    txt(s,x,y+8,26,'head')
    y+=38
def section(s):
    global y
    txt(s,x,y+6,15.2,'head',blue)
    y+=26
def p(s,sz=11.25,leading=15.35,font='serif',color=ink,gap=11.5):
    global y
    for row in simpleSplit(s,font,sz,w):
        txt(row,x,y,sz,font,color)
        y+=leading
    y+=gap
def note(s):
    p(s,9.25,12.7,'sans',grey,13)
def jump(name,url):
    global y
    txt(name,x,y,9.4,'strong',blue)
    c.linkURL(url,(x,H-y-3,x+fm.stringWidth(name,'strong',9.4),H-y+10),relative=0)
    y+=17
header('Research question')
txt('Borrowed Weather',x,108,44,'head')
y=141
p('How target-hour observations change the measured error of a 24-hour bike rental forecast',17,21,'sans',blue)
note('Independent computational study prepared for Ayush Ojha  /  CSAI Research, Winter 26\nOpenAI Codex designed and executed this study and wrote the report. Details appear on page 4.')
line(y-7)
y+=14
section('Abstract')
p('Bike operators planning a day ahead can see past weather. A historical evaluation can inadvertently give a model the weather during the hour it predicts. How much does this difference affect measured accuracy? This study compares two weather inputs using identical target hours and expanding monthly training windows. The test spans 8,646 hours of Washington, DC bike rentals in 2012. A gradient boosting model given weather from one day earlier had a mean absolute error of 55.70 rentals per hour. A model given the conditions at the target hour scored 44.34. The paired gap was 11.36 rentals per hour, with a seven-day block resampling interval of 9.37 to 13.59. During 634 hours flagged for precipitation, the gap reached 36.94. A second estimator showed the same direction. This comparison quantifies the advantage of hindsight in this test. Measuring the value of a weather service would require archived forecasts with issue times.')
note('Keywords    bike sharing, time series, forecast evaluation, feature availability, model validation')
section('1    Introduction')
p('Consider a dispatcher assigning vehicles to move shared bikes tomorrow morning. A test that quietly uses tomorrow’s rainfall may suggest a smaller planning error than the dispatcher can expect. Actual rentals reflect station capacity and available bikes as well as demand, so the question here concerns recorded system totals. These data cannot say which station needs more bikes.')
p('The UCI Bike Sharing archive pairs counts with weather and calendar fields [1, 2]. Forecasting theory distinguishes predictions made with the information then available from retrospective predictions conditioned on later observations [3]. This audit holds target hours and estimator settings fixed and changes when the weather measurements come from.')
p('Two secondary questions guide the analysis. Does the difference persist across months and during precipitation? Can a model trained on contemporaneous weather recover its performance if the user substitutes older observations only at prediction time?')
header('Design')
title('2    Methods')
section('2.1    Sample and information boundary')
p('The hour.csv file contains 17,379 local date-hour records from 2011 and 2012 [1]. The code verifies the source archive digest and unique timestamps. It joins each target to the same recorded clock hour one day and one week earlier. Among 8,734 observations in 2012, 88 lack a required match. The resulting 8,646 hours span 365 dates. No interpolation fills gaps. The local labels lack time zone offsets, so a calendar day can differ from 24 elapsed hours at a daylight saving transition.')
p('Each 2012 month defines a test fold. An expanding training set ends at or before midnight on the day before that month begins. The first fit uses 8,281 rows and the last uses 16,190. Each fit stays fixed for its month. Inputs advance hourly, including eligible past counts from the same test month. Each clock label represents a completed hour, with no reporting delay.')
section('2.2    Estimators and comparisons')
p('Common inputs are hour, weekday, workday flag, holiday flag, month, and the two lagged counts. The five weather inputs are temperature, perceived temperature, humidity, wind speed and weather category in the archive’s numeric encoding. Neither the total at the target hour nor its user-type components enter the predictors. The weekly baseline copies the count from seven days earlier.')
for n,desc in [('Calendar and lags','Common inputs only.'),('Yesterday','Common inputs plus weather one day earlier.'),('Observed','Common inputs plus target-hour weather, a hindsight case.'),('Swap','Observed fit supplied with yesterday’s weather at test only.')]:
    txt(n,x,y,9.3,'strong',blue)
    txt(desc,x+117,y,9.3)
    y+=18
y+=6
p('Three histogram boosting regressors use squared loss, 120 iterations, learning rate 0.08, 24 leaves, at least 18 samples per leaf, L2 penalty 1 and no early stopping. A sensitivity check repeats the procedure with 40 extremely randomized trees using all features and at least four samples per leaf. Seeds are 19. Predictions below zero become zero. The experiment uses fixed settings and no test-driven hyperparameter search.')
section('2.3    Paired errors and uncertainty')
p('For each model, mean absolute error (MAE) is the sum of absolute count errors divided by matched hours. The primary gap subtracts Observed MAE from Yesterday MAE. A circular block bootstrap [4] samples seven consecutive calendar days at a time, with replacement and wraparound. Each of 4,000 draws retains 366 days, including possible empty days, and divides paired error sums by the sampled hour count. The 2.5th and 97.5th percentiles form a descriptive 95% interval. Fits stay fixed. Seasonal drift and year-end wraparound limit its interpretation.')
header('Evidence')
title('3    Results')
p('Across the matched hours, the system recorded 235.81 rentals per hour on average. Yesterday produced an MAE of 55.70. Observed reduced it to 44.34, a difference of 11.36 rentals per hour, or 20.4% of the Yesterday error. Adding yesterday’s weather to the common inputs alone improved MAE by only 0.27. The observed-weather comparison therefore measures a substantially different question.')
section('Table 1    Average absolute error in rentals per hour')
cols=[51,231,327,423,561]
for j,k in enumerate(['Input policy','All','Wet','Other','All, Extra Trees']):
    txt(k,cols[j],y,9,'strong',blue,'right' if j else 'left')
line(y+8)
y+=25
for j,k in enumerate(['Week earlier','Calendar and lags','Yesterday','Observed','Swap','Paired gap']):
    if j==5:line(y-13)
    def cell(which,est='mae'):
        values=g[which][est]
        return '%.2f'%(values[j] if j<5 else values[2]-values[3])
    for i,v in enumerate([k,cell('all'),cell('wet'),cell('dry'),cell('all','trees')]):
        txt(v,cols[i],y,10,'strong' if j==5 else 'sans',rust if j==5 else ink,'right' if i else 'left')
    y+=19 if j!=4 else 26
y+=2
note('The first three numeric columns use boosting except for the weekly baseline. Wet covers 634 hours with weather codes 3 or 4. Other covers 8,012 hours with codes 1 or 2. Both all-hour columns cover 8,646 targets. The paired gap uses unrounded errors. Smaller model MAE is better.')
section('Figure 1    The monthly gap stays positive throughout 2012')
base=y+103
step=w/12
line(base,blue)
for j,s in enumerate(g['all']['byMonth']):
    val=s['mae'][2]-s['mae'][3]
    a=x+j*step+step/2
    color=rust if j in [6,8] else blue
    rect(a-12,base-val*4,24,val*4,color)
    txt('%.2f'%val,a,base-val*4-6,8.5,'strong',color,'center')
    txt('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()[j],a,base+15,8.5,'sans',grey,'center')
y=base+37
note('Each bar starts at zero and gives Yesterday minus Observed MAE in rentals per hour. Monthly counts differ. The annual statistic weights hours equally. Both displays use results computed from [1].')
p('The annual paired interval was 9.37 to 13.59. Varying block length from one to 14 to 28 days yielded intervals of 9.56 to 13.26, 9.15 to 13.85 and 8.81 to 14.04. Extra Trees also showed a positive gap, though smaller at 8.01. July and September mark the monthly extremes. These differences do not identify why some months are easier to predict.')
header('Interpretation and sources')
title('4    Discussion')
p('In wet hours, Yesterday missed by 96.37 rentals per hour and Observed by 59.43. The difference of 36.94 has a wide paired interval of 22.31 to 51.57. Extra Trees gave a similar wet-hour gap of 35.88. For the 588 wet hours following a code 1 or 2 one day earlier, the boosting gap reached 38.14. These groups depend on the outcome of the weather process. A planner cannot identify them exactly in advance.')
p('Substituting stale inputs in the Observed fit gave an all-hour MAE of 55.45, close to Yesterday. This average masks a wet-hour cost of 5.47 additional rentals of error (101.84 versus 96.37). Check errors by operating condition before making this substitution. The subgroup comparisons are exploratory, overlap and have no multiplicity adjustment.')
section('4.1    Limits and implications')
p('One system, one test year and changing ridership limit extrapolation. The analysis treats encoded weather fields as recorded, without independent sensor timestamps. Missing hours may differ systematically from retained hours. The system totals cannot identify causal weather effects, unmet demand or rebalancing costs.')
section('5    Conclusions')
p('Using later observations lowered measured error in all 12 months. A credible evaluation should record when each input became available. A follow-up could match archived forecasts by issue time and test more years and cities.')
section('Reproducibility and contributions')
note('At Ayush Ojha’s request, OpenAI Codex selected the question, designed and ran the experiment, checked the outputs and wrote the report. This unreviewed analysis uses public hourly aggregates. OpenAI ImageGen supplied the accompanying illustration and OpenAI Sound narrated the Motion Studio film. ')
jump('Source, locked package versions, study.py and daily error sums','https://github.com/ayushozha/winter-labs-2026/tree/main/projects/borrowed-weather')
section('References')
for ref,url in [
 ('[1] H. Fanaee-T. Bike Sharing. UCI Machine Learning Repository, 2013. doi 10.24432/C5W894. CC BY 4.0. This study derived time lags, model predictions and error summaries from hour.csv.','https://doi.org/10.24432/C5W894'),
 ('[2] H. Fanaee-T and J. Gama. Event labeling combining ensemble detectors and background knowledge. Progress in Artificial Intelligence 2, 113-127 (2014). doi 10.1007/s13748-013-0040-3.','https://doi.org/10.1007/s13748-013-0040-3'),
 ('[3] R. J. Hyndman and G. Athanasopoulos. Forecasting, Principles and Practice. 3rd ed., OTexts, 2021. Chapters 5 and 7, time series cross-validation and regression forecasting.','https://otexts.com/fpp3/'),
 ('[4] D. N. Politis and J. P. Romano. A Circular Block-Resampling Procedure for Stationary Data. Stanford University, Technical Report EFS NSF 370, March 1991.','https://purl.stanford.edu/xh812zd4638')]:
    top=y
    p(ref,8.85,11.8,'sans',blue,6)
    c.linkURL(url,(x,H-y+15,W-x,H-top+9),relative=0)
end()
c.save()
