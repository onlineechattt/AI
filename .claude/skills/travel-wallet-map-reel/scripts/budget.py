"""Preflight the planned costs and timeline before ordering narration."""
from pathlib import Path
import sys,json
def audit(c):
    def check(test,msg):
        if not test:raise ValueError(msg)
    n=len(c['subs']);k=c['sum'];bal=c['budget'];last=-1;balances=[bal]
    check(type(bal)==int and bal>0 and 0<k<n-2,'budget or summary cue invalid')
    for idx,item,fee in c['charges']:
        check(type(fee)==int and fee>0 and last<idx<k and item,'fee or order invalid')
        last=idx;bal-=fee;balances.append(bal)
        print(f'{idx:2d}  {item}  −{fee:,}  คงเหลือ {bal:,}')
    check(bal>=0,'โปรดแก้บทและป้ายสรุปเป็นงบเกินก่อนผลิต')
    check(all(0<len(q.split('|'))<=2 for q in c['subs']),'at most two lines per caption')
    for table in ('camera','route'):
        ids=[t[0] for t in c[table]]
        check(ids==sorted(set(ids)) and min(ids)>=0 and max(ids)<=n,'check '+table)
    for a,b,p,label,note,pic in c['pins']:check(0<=a<b<=n and 0<=p and -1<=pic<=2,'pin not valid')
    check(c['camera'][0][0]==0 and c['camera'][-1][0]==n,'include first and last camera keys')
    check(len(c['pics'])==3,'three photos for closing montage')
    case=c['stress']
    check(0<=case['extra']<=bal,'stress case is outside available funds, revise stress label')
    print('ยอดใช้',c['budget']-bal,'เหลือ',bal,'หาก',case['label'],'จะเหลือ',bal-case['extra'])
    if 'full' in case:check(case['full']-case['extra'] in [q[-1] for q in c['charges']],'review unsplit charge')
    return balances
if __name__=='__main__':
    for source in sys.argv[1:]:
        path=Path(source);print(source)
        c=json.loads(path.read_text());audit(c)
        lines=path.with_name(path.name.replace('-trip.json','.txt')).read_text().strip().replace('\n','|').split('|')
        if len(lines)!=len(c['subs']):raise ValueError('spoken and shown cues differ in number')
