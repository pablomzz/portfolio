"""python3 refresh/jobs/merge.py <prior folder> <harvest.json> <out folder> [--also <folder>] [--profile <file>] [--today <day>]
Joins one harvest with the job files that the page has now, and writes jobs-core.json, jobs-detail.json and companies.json.

- A role that is on the page keeps its id, because stars, notes and stages are saved by id. Two roles of the page never merge.
- A role leaves when it is older than 120 days, or when its company's board was read and no longer lists it.
- --also adds the roles that only another copy of the page has, such as one added by hand.
- With --profile, each new role also gets a fit score for that one person. Without it, scores stay as they are and new roles have none.
- Ages count from the day of the harvest, and the board shows that day. --today gives another one.
- It stops, and writes nothing, when more than a third of the roles would leave: then something is wrong with a source.
This script reads and writes local files only."""
import collections, datetime, difflib, hashlib, json, os, re, sys

import rules

FILES = ('jobs-core.json', 'jobs-detail.json', 'companies.json')
LI = 'https://www.linkedin.com/jobs/view/{}/'
LISTS = {'ls': 'loc', 'fam': 'fam', 'why': 'why', 'gaps': 'gaps', 'src': 'src', 'kw': 'why'}
ROW = ('id', 't', 'c', 'ls', 'url', 'd', 's', 'fam', 'why', 'gaps', 'elig', 'src', 'st', 'desc', 'pay', 'kw', 'yrs')
DETAIL = ('mode', 'sal', 'ap', 'snip')
MAX_CORE = 11_000_000   # bytes; the page tool reads a file of at most 11.5 MB
MIRRORS = {'Himalayas', 'Workable', 'freehire.me', '4dayweek.io', 'Remote Rocketship', 'Remotive', 'Working Nomads', 'Jobicy'}


# ---------- the page's files, as plain rows and back ----------
def read(folder):
    core, detail, companies = (json.load(open(os.path.join(folder, f), encoding='utf-8')) for f in FILES)
    if core['v'] != 2 or len(core['r']) != len(detail['r']): sys.exit(f'{folder}: the job files do not fit together')
    base, k, rows = datetime.date.fromisoformat(core['base']), core['k'], []
    for r, m in zip(core['r'], detail['r']):
        j = dict(zip(ROW, r), **dict(zip(DETAIL, m)))
        for name, table in LISTS.items(): j[name] = [k[table][i] for i in j[name]]
        j['elig'], j['st'] = k['elig'][j['elig']], k['st'][j['st']]
        j['url'] = LI.format(j['id'][2:]) if j['url'] == 0 else j['url']
        j['d'] = (base - datetime.timedelta(days=j['d'])).isoformat() if j['d'] is not None else ''
        rows.append(j)
    return rows, core, companies


def pack(rows, today, fx):
    k, at = {n: [] for n in ('fam', 'src', 'why', 'gaps', 'elig', 'st', 'loc')}, collections.defaultdict(dict)

    def ix(table, v):
        if v not in at[table]: at[table][v] = len(k[table]); k[table].append(v)
        return at[table][v]
    core, detail = [], []
    for j in rows:
        r = dict(j, elig=ix('elig', j['elig']), st=ix('st', j['st']), desc=1 if j['desc'] else 0, pay=j['pay'] or 0)
        for name, table in LISTS.items(): r[name] = [ix(table, v) for v in j[name]]
        old = rules.age(j['d'], today)
        r['d'] = None if old is None else max(0, old)
        if j['id'].startswith('li') and j['url'] == LI.format(j['id'][2:]): r['url'] = 0
        core.append([r[n] for n in ROW]); detail.append([j[n] for n in DETAIL])
    gen = hashlib.sha1('\n'.join(r[0] for r in core).encode()).hexdigest()[:12]
    return {'v': 2, 'gen': gen, 'base': today.isoformat(), 'li': LI, 'k': k, 'r': core, 'fx': fx}, {'v': 2, 'gen': gen, 'r': detail}


# ---------- one person's fit, only with a profile ----------
SENIOR = re.compile(r'\b(head of|director|principal|lead|senior|sr\.?|staff|manager|vp|chief)\b', re.I)
JUNIOR = re.compile(r'\b(intern|internship|pasant|junior|jr\.?|trainee|graduate|entry level|practicante|estudiante|associate)\b', re.I)
OTHER_TRADE = re.compile(r'plant|manufactur|production|supply chain|logistic|warehouse|quality (engineer|inspector)|mantenimiento|planta|civil|construcci|construction|commissioning|obra\b|arquitect|edificio|building|hvac|el[eé]ctric', re.I)


def fit(j, h, points, profile, today):
    """Score, reasons and gaps of a new role for the person in the profile. The rules are those of the first board."""
    f, weights = h['f'], profile['family_weights']
    said = {x for g, hits in f.get('hits', {}).items() if g != 'gap' for x in hits}
    s = max(weights.get(n, 12) for n in j['fam']) + 3 * (len(j['fam']) - 1)
    why = [x for x in profile['strengths'] if x in said]
    s += min(30, 2.2 * len(why)) + 6 * bool(SENIOR.search(j['t'])) - 30 * bool(JUNIOR.search(j['t'])) - 22 * bool(OTHER_TRADE.search(j['t']))
    if j['elig'] == 'Argentina' and re.search(profile['home_match'], h['l'], re.I): points = 12 + 3 * (j['mode'] in ('Hybrid', 'On-site')); j['elig'] = profile['home']
    gaps = list(f.get('hits', {}).get('gap', []))
    if 'FD Engineer' in j['fam'] and 'Coding/SQL asked' not in gaps: gaps.append('Coding (engineer role)')
    s += points - 2.5 * len(gaps) + bool(f.get('es'))
    if j['yrs'] > 20: gaps.append(f"{j['yrs']}+ yrs asked")
    old = rules.age(j['d'], today)
    s += 0 if old is None else 4 if old < 7 else 2 if old < 21 else -4 if old > 60 else 0
    j.update(s=int(round(max(0, min(100, s * 1.15)))), why=why[:5], gaps=gaps[:4])


def stages(rows):
    """The stage the board suggests: the ten best open roles, then the next 290."""
    rank = 0
    for j in rows:
        j['st'] = 'sourced'
        if rules.open_here(j['elig']): j['st'] = 'apply' if rank < 10 else 'short' if rank < 300 else 'sourced'; rank += 1


# ---------- the merge ----------
def new_row(h, fx, profile, today):
    f = h['f']
    fams = rules.families(h['t'])
    if not fams: return None
    elig, points = rules.eligibility(h['l'], h['locR'], dict(f, mode=h['mode']), h['src'], h['t'])
    words = list(dict.fromkeys(x for g in ('ai', 'agile', 'dev', 'proc', 'tool') for x in f.get('hits', {}).get(g, [])))[:8]
    j = dict(id=h['id'], t=h['t'], c=h['c'], ls=[h['l']] if h['l'] else ['—'], url=h['url'], d=h['d'], s=0, fam=fams, why=[], gaps=[], elig=elig, src=[h['src']], st='sourced', desc=h['desc'],
             kw=words, yrs=f.get('yrs', 0), mode=h['mode'], sal=h['sal'], ap='', snip=h['snip'])
    if profile: fit(j, h, points, profile, today)
    j['pay'] = rules.parse_pay(h['sal'], fx['mep']) or rules.est_pay(j['t'], j['c'], fams, elig, j['ls'], j['src'], f.get('usd'))
    return j


def keep_six(places):
    places = list(dict.fromkeys(p for p in places if p and p != '—')) or ['—']
    return sorted(places, key=lambda p: not re.search(rules.CITIES, p, re.I))[:6] if len(places) > 6 else places


def join(old, new, scored):
    """A posting that the page has, seen again. The page's id, title and company stay."""
    better = new['desc'] or not old['desc']
    if better:
        old.update({n: new[n] for n in ('url', 'mode', 'desc', 'snip')})
        for n in ('sal', 'pay', 'kw', 'yrs'): old[n] = new[n] or old[n]
        if rules.open_here(new['elig']) or not rules.open_here(old['elig']) or new['url'] == old['url']: old['elig'] = new['elig']
        if scored: old.update({n: new[n] for n in ('s', 'why', 'gaps')})
    old['d'] = max(old['d'], new['d'])
    old['ls'], old['src'] = keep_six(old['ls'] + new['ls']), sorted(set(old['src']) | set(new['src']))


def closed(j, live):
    now = live.get(rules.folder(j['url']))
    return now is not None and rules.link_id(j['url']) not in now


def first_word(company):
    skip = {'grupo', 'group', 'the', 'banco', 'laboratorio', 'laboratorios', 'consultora', 'inc', 'sa', 'srl', 'llc', 'de', 'la', 'el', 'los', 'las', 'empresa', 'confidencial', 'confidential'}
    return next((w for w in rules.norm(company).split() if w not in skip and len(w) > 1), '')


def merge(prior, harvest, today, fx, profile=None, base=None):
    live = {at: set(v) for at, v in harvest['live'].items()}
    n = collections.Counter(before=len(prior))
    rows, leaving = [], set()
    for j in prior:
        old = rules.age(j['d'], today)
        if closed(j, live): leaving.add(j['id']); rows.append(j)
        # A role that was already older when the page got it was added by hand, so it stays.
        elif old is not None and old > rules.MAX_AGE and not (base and rules.age(j['d'], base) > rules.MAX_AGE): n['too old'] += 1
        else: rows.append(j)
    by_url, by_key, ids = {}, {}, {j['id'] for j in prior}
    for j in rows:
        by_url.setdefault(j['url'], j); by_key.setdefault(rules.role_key(j['t'], j['c']), j)
    names = {}   # the name that the page already has for a company's board
    for j in rows: names.setdefault(rules.folder(j['url']), collections.Counter())[j['c']] += 1
    titles = collections.defaultdict(list)
    for j in rows: titles[first_word(j['c'])].append(rules.norm(j['t']))
    for h in harvest['rows']:
        if h['src'] == 'Company site' and rules.folder(h['url']) in names and rules.folder(h['url']) in live: h['c'] = names[rules.folder(h['url'])].most_common(1)[0][0]
        new = new_row(h, fx, profile, today)
        if not new: continue
        seen = by_url.get(h['url']) or by_key.get(rules.role_key(new['t'], new['c']))
        if seen:
            if seen['id'] in leaving:
                if h['src'] != 'Company site': continue   # the company closed it, and the other site still has a copy
                # The company posted it again, so it keeps its id and its place on a saved board.
                leaving.discard(seen['id']); seen['url'] = new['url']; n['posted again'] += 1
            join(seen, new, bool(profile)); n['seen again'] += 1; continue
        word, title = first_word(new['c']), rules.norm(new['t'])
        if h['src'] in MIRRORS and word and any(title == t or difflib.SequenceMatcher(None, title, t).quick_ratio() >= .92 and difflib.SequenceMatcher(None, title, t).ratio() >= .92 for t in titles[word]):
            n['copy of a role on the page'] += 1; continue
        if new['id'] in ids: continue
        ids.add(new['id']); rows.append(new); titles[word].append(title)
        by_url[new['url']] = by_key[rules.role_key(new['t'], new['c'])] = new
        n['new'] += 1; n['new and open'] += rules.open_here(new['elig'])
    n['closed'] = len(leaving)
    return [j for j in rows if j['id'] not in leaving], n


def add_companies(companies, rows):
    """A company with an open role and no entry gets one that says it is not researched yet.
    "asof" stays, because it is the day when a person or a session last checked the news."""
    strip = lambda c: re.sub(r'\b(inc|llc|s a|sa|srl|ltd|corp|corporation|group)\b', '', rules.norm(c)).strip()
    added = 0
    for c in sorted({j['c'] for j in rows if rules.open_here(j['elig'])}):
        key = strip(c)
        if c in companies['a'] or not key: continue
        if key not in companies['c']: companies['c'][key] = {'t': 'U', 'b': 'none', 'n': c}; added += 1
        companies['a'][c] = key
    return added


def main(argv):
    opts = {name: argv[argv.index(name) + 1] for name in ('--also', '--profile', '--today') if name in argv}
    args = [a for a in argv if not a.startswith('--') and a not in opts.values()]
    if len(args) != 3: sys.exit(__doc__)
    profile = json.load(open(opts['--profile'], encoding='utf-8')) if '--profile' in opts else None
    prior, core, companies = read(args[0])
    harvest = json.load(open(args[1], encoding='utf-8'))
    today = datetime.date.fromisoformat(opts.get('--today') or harvest.get('day') or datetime.date.today().isoformat())
    if harvest.get('few'): print('This harvest is a short dry run. Do not publish the result.')
    if '--also' in opts:
        have = {j['id'] for j in prior}
        extra = [j for j in read(opts['--also'])[0] if j['id'] not in have]
        prior += extra; print(f'{len(extra)} roles only in {opts["--also"]}')
    fx = harvest.get('fx') or core.get('fx')
    rows, n = merge(prior, harvest, today, fx, profile, datetime.date.fromisoformat(core['base']))
    boards = harvest.get('report', {}).get('systems', {}).values()
    if boards and sum(b['answered'] for b in boards) < .8 * sum(b['boards'] for b in boards): sys.exit(f"STOP: only {sum(b['answered'] for b in boards)} of {sum(b['boards'] for b in boards)} company boards answered")
    if len(rows) - n['new'] < len(prior) * 2 / 3: sys.exit(f'STOP: {len(prior) - len(rows) + n["new"]} of {len(prior)} roles would leave. {dict(n)}')
    rows.sort(key=lambda j: (-j['s'], j['id']))
    if profile: stages(rows)
    made, detail = pack(rows, today, fx)
    size = lambda o: len(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode())
    while size(made) > MAX_CORE:   # first the oldest roles that are not open to Argentina
        out = {j['id'] for j in sorted((j for j in rows if not rules.open_here(j['elig'])), key=lambda j: j['d'])[:1000]}
        if not out: sys.exit('STOP: the job file is too large, and every role in it is open to Argentina')
        n['left for size'] += len(out); rows = [j for j in rows if j['id'] not in out]
        made, detail = pack(rows, today, fx)
    if len(rows) < .9 * len(prior): sys.exit(f'STOP: the new list has {len(rows)} roles, and the page has {len(prior)}')
    n['companies added'] = add_companies(companies, rows)
    n['after'], n['open'] = len(rows), sum(rules.open_here(j['elig']) for j in rows)
    os.makedirs(args[2], exist_ok=True)
    for name, data in zip(FILES, (made, detail, companies)):
        with open(os.path.join(args[2], name), 'w', encoding='utf-8') as fh: fh.write(json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('\ufffd', ''))
    print(json.dumps(dict(n), ensure_ascii=False))


if __name__ == '__main__': main(sys.argv[1:])
