import json,subprocess,sys
# phrases: (orig_start, orig_end, caption text, scene_id)
MEMO={
'memo1':dict(start=7.30,end=57.30,phrases=[
(7.40,10.10,"Man, you better stop pounding your knees, big dog.","hook"),
(11.20,11.60,"Climb.","hook"),
(12.30,15.40,"After 40, running hits your joints like a jackhammer.","jack"),
(16.26,17.20,"Step after step.","jack"),
(18.30,21.00,"This? Hydraulic press. All power, no pounding.","press"),
(21.66,22.40,"Arms pull.","alc"),(23.08,23.80,"Legs drive.","alc"),(24.42,25.20,"Core holds.","alc"),
(26.52,27.90,"XCLIMB plus Strength.","class"),
(28.72,31.00,"Man, you climb first, then you hit them weights.","class"),
(31.92,35.40,"Nah, Sunday's your weekly oil change.","oil"),
(36.12,41.40,"Walk in on E, walk out on F, and the whole week runs smoother.","gauge"),
(43.16,46.20,"Every rung's a rep for real life.","rung"),
(46.88,48.00,"Stairs. Groceries.","rung"),
(48.98,51.60,"Sundays, 8:15 and 9:15.","cal"),
(51.88,53.30,"Xcore Studios.","cal"),
(53.64,55.80,"Comment FREE for a guest pass.","cta"),
(56.62,57.20,"Come climb.","cta")]),
'memo2':dict(start=9.34,end=57.95,phrases=[
(9.44,12.90,"Nobody tells you your best week starts Sunday.","hook"),
(13.90,16.00,"Everybody says, \"I'll start Monday.\"","monday"),
(17.08,18.00,"Then Monday hits.","crash"),
(18.92,21.90,"Emails. Kids. 3pm crash.","crash"),
(22.22,24.90,"Nah, big dog. Sunday's the deposit.","deposit"),
(26.28,29.80,"XCLIMB plus Strength. Climb, then lift.","class"),
(31.06,32.40,"Money in the bank, oh yeah.","coin"),
(33.40,38.10,"The rest of the week earns interest on what you put in at Xcore.","week"),
(39.50,41.90,"You ain't blowing it on a Monday drive-thru.","drive"),
(42.76,44.90,"Stack 'em. It compounds.","curve"),
(45.22,48.60,"Stairs get easier. Groceries, one trip.","rung"),
(49.28,52.30,"On Sundays, 8:15 and 9:15.","cal"),
(53.42,57.90,"Man, you better comment FREE and make your first deposit this Sunday.","cta")])}
MEMO['memo3']=dict(start=4.95,end=61.75,phrases=[
(5.04,7.90,"Nobody tells you your best week starts on Sunday.","hook"),
(8.80,10.50,"Everybody says, \"I'll start Monday.\"","monday"),
(11.36,12.60,"Then Monday hits, y'all.","crash"),
(13.02,17.10,"Man, you got them emails, you got them kids, you got 3pm crashes.","crash"),
(18.04,20.50,"Nah, man, you gotta make that thing happen on Sundays.","deposit"),
(21.86,22.90,"Sundays are your deposits.","deposit"),
(23.02,26.40,"XCLIMB plus Strength, that's the answer.","class"),
(27.16,29.60,"Man, we climb first, then we're gonna lift.","class"),
(30.28,31.40,"Money in the bank, baby.","coin"),
(31.72,37.50,"The rest of the week earns interest on what you put in at Xcore.","week"),
(38.10,40.90,"You ain't blowing it on a Monday drive-thru.","drive"),
(41.92,43.50,"Stack 'em. It compounds, y'all.","curve"),
(44.66,47.50,"Stairs get easier. Groceries, one trip.","rung"),
(48.22,49.10,"You know what I'm talking about.","rung"),
(50.14,53.10,"Sundays, we're gonna knock it out at 8:15 and 9:15.","cal"),
(54.12,56.80,"Now, if you guys want a free guest pass, hit me up.","ticket"),
(57.26,59.80,"Put in that first deposit right on Sundays.","cta"),
(61.20,61.60,"Comment FREE.","cta")])
import sys
ONLY=sys.argv[1:] 
MAXGAP=0.30; PADA=0.10; PADB=0.14; TAIL=1.6
for n,cfg in MEMO.items():
    if ONLY and n not in ONLY: continue
    W=[w for w in json.load(open(n+'.json')) if cfg['start']<=w['s']<=cfg['end']]
    segs=[]
    for w in W:
        if segs and w['s']-segs[-1][1]<=MAXGAP: segs[-1][1]=w['e']
        else: segs.append([w['s'],w['e']])
    segs=[[max(cfg['start'],a-PADA),b+PADB] for a,b in segs]
    # merge overlaps
    m=[]
    for a,b in segs:
        if m and a<=m[-1][1]: m[-1][1]=max(m[-1][1],b)
        else: m.append([a,b])
    segs=m; offs=[];acc=0
    for a,b in segs: offs.append(acc); acc+=b-a
    total=acc+TAIL
    def nt(t):
        for (a,b),o in zip(segs,offs):
            if t<a: return o
            if t<=b: return o+(t-a)
        return acc
    # captions: chunk phrases into <=4 words, timed by real words inside the phrase window
    caps=[]; scenes=[]
    for ps,pe,text,sc in cfg['phrases']:
        words=text.split(); real=[w for w in W if ps-0.05<=w['s']<=pe]
        k=0; chunks=[]
        while k<len(words):
            size=4 if len(words)-k>5 else len(words)-k
            if size>4: size=3
            chunks.append(words[k:k+size]); k+=size
        n_r=len(real); pos=0
        for c in chunks:
            f0=pos/len(words); pos+=len(c); f1=pos/len(words)
            i0=min(n_r-1,int(f0*n_r)); i1=min(n_r-1,max(i0,int(round(f1*n_r))-1))
            caps.append(dict(t0=round(nt(real[i0]['s']),3),t1=round(nt(real[i1]['e'])+0.15,3),text=' '.join(c)))
        if scenes and scenes[-1]['id']==sc: scenes[-1]['t1']=nt(pe)
        else: scenes.append(dict(id=sc,t0=nt(ps),t1=nt(pe)))
    for i in range(len(caps)-1): caps[i]['t1']=min(caps[i]['t1'],caps[i+1]['t0'])
    # scenes fill timeline: each starts at its first word (first at 0), ends at next scene start
    scenes[0]['t0']=0
    for i in range(len(scenes)-1): scenes[i]['t1']=scenes[i+1]['t0']
    scenes[-1]['t1']=total
    # word-level beats for chips etc.
    beats={'words':[dict(t=round(nt(w['s']),3),w=w['w']) for w in W]}
    json.dump(dict(total=round(total,3),scenes=scenes,caps=caps,**beats),open(n+'-plan.json','w'),indent=0)
    # build audio
    filt=';'.join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-0.03:.3f}:d=0.03[s{i}]" for i,(a,b) in enumerate(segs))
    filt+=';'+''.join(f'[s{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=0:a=1,apad=pad_dur={TAIL},loudnorm=I=-14:TP=-1.5:LRA=11[out]'
    subprocess.run(['ffmpeg','-v','error','-y','-i',n+'.m4a','-filter_complex',filt,'-map','[out]','-ar','48000','-t',f'{total:.3f}',n+'-tight.wav'],check=True)
    print(n,'speech',round(acc,2),'total',round(total,2),'segments',len(segs),'captions',len(caps))
