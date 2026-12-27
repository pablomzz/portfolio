"""python3 refresh/jobs/collect.py <out.json> [--few N]
Reads company job boards and public job sites, and writes one harvest file. It signs in nowhere and changes nothing.
--few N reads only N companies in each job system and N searches in each site: a short dry run.
The harvest keeps facts and short snippets, not whole postings, and no email address."""
import datetime, hashlib, json, os, re, sys

import boards, feeds, rules

here = os.path.dirname(os.path.abspath(__file__))
ARGENTINA = datetime.timezone(datetime.timedelta(hours=-3))


def day(now=None): return (now or datetime.datetime.now(ARGENTINA)).astimezone(ARGENTINA).date()


def slim(j, today):
    """One posting as the harvest keeps it. None when it is too old."""
    old = rules.age(j['d'], today)
    if old is not None and old > rules.MAX_AGE: return None
    text = rules.EMAIL.sub('[address removed]', j['text'])
    f = rules.feat(j['t'] + ' . ' + text)
    return dict(id='rw' + hashlib.md5((j['url'] + j['t']).encode()).hexdigest()[:10], src=j['src'], t=rules.plain(j['t'])[:160], c=rules.plain(j['c'])[:80], l=j['l'][:500], locR=(j.get('locR') or [])[:40], url=j['url'], d=j['d'],
                mode=j['mode'] or f['mode'], sal=(j.get('sal') or f['sal'])[:40], snip=re.sub(r'\s+', ' ', text)[:200], desc=bool(j['text']), open=j['open'],
                f={k: v for k, v in f.items() if v and k not in ('mode', 'sal')})


def main(argv):
    few = int(argv[argv.index('--few') + 1]) if '--few' in argv else None
    out = next((a for a in argv if a.endswith('.json')), None)
    if not out: sys.exit(__doc__)
    today = day()
    rows, live, systems = boards.collect(boards.load(os.path.join(here, 'boards.json')), few)
    more, sites = feeds.collect(few)
    slimmed = {j['id']: j for j in (slim(r, today) for r in rows + more) if j}
    harvest = dict(v=1, day=today.isoformat(), few=few or 0, fx=feeds.ars_per_usd(), report=dict(systems=systems, sites=sites),
                   live={at: sorted({rules.link_id(u) for u in urls}) for at, urls in sorted(live.items())}, rows=sorted(slimmed.values(), key=lambda j: j['id']))
    with open(out, 'w', encoding='utf-8') as fh: json.dump(harvest, fh, ensure_ascii=False, separators=(',', ':'))
    for name, r in {**systems, **sites}.items(): print(f"{name}: {r.get('answered', '')}{'/' + str(r['boards']) + ' boards' if 'boards' in r else str(r['roles']) + ' roles'}{', stopped: ' + r['stopped'] if r['stopped'] else ''} {r['status']}")
    print(f"harvest: {len(slimmed)} roles in a family, {sum(j['open'] for j in slimmed.values())} that may be open to Argentina, {len(live)} boards with their open links, {os.path.getsize(out):,} bytes")
    if not slimmed: sys.exit('no role was collected')


if __name__ == '__main__': main(sys.argv[1:])
