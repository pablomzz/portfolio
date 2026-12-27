"""python3 refresh/jobs/test_refresh.py   the rules, the harvest and the merge, with made-up roles and no network."""
import contextlib, copy, datetime, hashlib, json, os, sys, tempfile
from unittest import mock

sys.dont_write_bytecode = True
import boards, collect, merge, rules, web

TODAY = datetime.date(2026, 12, 22)
FX = {'mep': 1660, 'date': '2026-11-27'}
PROFILE = {'home': 'Rosario', 'home_match': 'rosario', 'family_weights': {'Agile Delivery': 28}, 'strengths': ['Kanban', 'Coaching']}
short = rules.link_id
raw = lambda t, l, url, **more: {**boards.post(t, l, url, '2026-12-20', text='Kanban and coaching. Write to ana@example.com', c='Northwind Example'), 'src': 'Company site', 'open': True, **more}
page = lambda id, t, url, **more: {**dict(id=id, t=t, c='Northwind Example', ls=['Argentina'], url=url, d='2026-12-01', s=50, fam=['Agile Delivery'], why=[], gaps=[], elig='Argentina', src=['Company site'], st='short', desc=0, pay=0, kw=[], yrs=0, mode='', sal='', ap='', snip=''), **more}
harvest = lambda *rows, live=None: {'live': live or {}, 'rows': [collect.slim(r, TODAY) for r in rows]}
run = lambda prior, h, profile=None: merge.merge(copy.deepcopy(prior), copy.deepcopy(h), TODAY, FX, profile, datetime.date(2026, 12, 21))
elig = lambda place, title='Agile Coach', text='', src='Company site', countries=(): rules.eligibility(place, list(countries), rules.feat(title + ' . ' + text), src, title)[0]

A, B = 'https://jobs.example.com/northwind/1', 'https://jobs.example.com/northwind/2'
PRIOR = [page('li1', 'Agile Coach', A), page('x2', 'Scrum Master', B), page('x3', 'Delivery Manager', 'https://other.example.com/3', d='2026-08-23'), page('x4', 'Release Train Engineer', 'https://other.example.com/4', d='2026-05-01')]


def cases():
    yield 'two boards of one company at one address stay apart', rules.folder('https://example.com/careers/job?1&board=a&gh_jid=1') != rules.folder('https://example.com/careers/job?2&board=ab&gh_jid=2')
    yield 'one Greenhouse board has one folder at both its addresses', rules.folder('https://job-boards.greenhouse.io/north/jobs/12') == rules.folder('https://boards.greenhouse.io/north/jobs/34?gh_jid=34')
    yield 'a remote role for one far country is not open here', elig('Jordan (remote)').startswith('Restricted') and elig('Noida', text='We hire in LATAM') == 'On-site abroad'
    firms = {'v': 1, 'asof': '2026-12-01', 'a': {}, 'c': {}}
    merge.add_companies(firms, [page('x5', 'Agile Coach', A)])
    yield 'a refresh adds companies, and does not say that it checked the news again', firms['asof'] == '2026-12-01' and firms['c']['northwind example']['b'] == 'none'
    yield 'one posting has one mark, however its address is written', rules.link_id('https://example.com/careers/6270914004/job') == rules.link_id('https://example.com/careers/6270914004/job?gh_jid=6270914004') != rules.link_id('https://example.com/careers/6270914005/job')
    feed = lambda n: '<rss>' + ''.join(f'<item><title>Agile Coach</title><link>https://north.example.com/jobs/{i}</link></item>' for i in range(n)) + '</rss>'
    full = {}
    for n in (99, 100):
        with mock.patch.object(boards.Source, 'get', lambda *a, n=n, **k: feed(n)): full[n] = bool(boards.collect({'teamtailor': ['north']})[1])
    yield 'a feed that may be cut closes no role', full == {99: True, 100: False}
    yield 'a title gives its family', rules.families('Senior Scrum Master') == ['Agile Delivery']
    yield 'a translator has no family', rules.families('English to Spanish translator, AI trainer') == []
    yield 'Argentina is open', elig('Buenos Aires, Argentina') == 'Argentina'
    yield 'Córdoba in Spain is not', not rules.open_here(elig('Córdoba, Spain'))
    yield 'Latin America is open', elig('Remote - LATAM') == 'LATAM OK'
    yield 'the United States is not', not rules.open_here(elig('Remote, United States', text='Our LATAM team'))
    yield 'only "Remote" is unclear', elig('Remote').startswith('Unclear')
    yield 'a list of countries decides', not rules.open_here(elig('Germany (remote)', src='Himalayas', countries=['Germany']))
    yield 'yearly pay becomes monthly', rules.parse_pay('USD 60k-84k per year', 1660) == [5000, 7000, 0]
    h = collect.slim(raw('Agile Coach', 'Argentina', A), TODAY)
    yield 'the harvest keeps no address', 'ana@' not in json.dumps(h) and {'Kanban', 'Coaching'} <= set(h['f']['hits']['agile'])
    yield 'an old posting stays out', collect.slim(raw('Agile Coach', 'Argentina', A, d='2026-08-01'), TODAY) is None

    rows, n = run(PRIOR, harvest(raw('Agile Coach', 'Rosario, Argentina', A), raw('Program Manager', 'Argentina', 'https://jobs.example.com/northwind/9')))
    by = {j['id']: j for j in rows}
    yield 'a role seen again keeps its id and gets the new date', by['li1']['d'] == '2026-12-20' and by['li1']['ls'] == ['Argentina', 'Rosario, Argentina']
    yield 'its score stays without a profile', by['li1']['s'] == 50
    yield 'a new role comes in without a score', n['new'] == 1 and next(j for j in rows if j['t'] == 'Program Manager')['s'] == 0
    yield 'a role over 120 days leaves', 'x3' not in by
    yield 'one that was already older was added by hand and stays', 'x4' in by
    rows, n = run(PRIOR, harvest(live={'https://jobs.example.com/northwind': [short(A)]}))
    yield 'a role that its board no longer lists leaves', n['closed'] == 1 and 'x2' not in {j['id'] for j in rows}
    gone, again = {'https://jobs.example.com/northwind': [short(A)]}, 'https://jobs.example.com/northwind/12'
    rows, n = run(PRIOR, harvest(raw('Scrum Master', 'Argentina', again), live=gone))
    yield 'a role posted again keeps its id and gets the new link', n['closed'] == 0 and {j['id']: j for j in rows}['x2']['url'] == again
    rows, n = run(PRIOR, harvest(raw('Scrum Master', 'Argentina', 'https://freehire.example/7', src='freehire.me'), live=gone))
    yield 'a copy on another site does not bring back a closed role', n['closed'] == 1 and n['new'] == 0
    rows, n = run(PRIOR, harvest(raw('Scrum Master (Remote)', 'Argentina', 'https://freehire.example/7', src='freehire.me')))
    yield 'the same role on another site joins the first one', n['new'] == 0 and {j['id']: j for j in rows}['x2']['src'] == ['Company site', 'freehire.me']
    rows, _ = run([], harvest(raw('Agile Coach', 'Rosario, Argentina', A)), PROFILE)
    yield 'a profile gives a score, reasons and the home city', rows[0]['s'] > 40 and rows[0]['why'] == ['Kanban', 'Coaching'] and rows[0]['elig'] == 'Rosario'
    twins = [page('a1', 'Agile Coach', A), page('a2', 'Agile Coach', B)]
    yield 'two roles of the page never merge', len(run(twins, harvest())[0]) == 2

    at = lambda *t: collect.day(datetime.datetime(*t, tzinfo=datetime.timezone.utc)).isoformat()
    yield 'a harvest of Sunday evening has the day of Sunday', (at(2026, 12, 28, 1), at(2026, 12, 28, 3)) == ('2026-12-27', '2026-12-28')

    with tempfile.TemporaryDirectory() as tmp:
        old, new, file = (os.path.join(tmp, x) for x in ('old', 'new', 'h.json'))
        os.mkdir(old)
        core, detail = merge.pack(PRIOR, datetime.date(2026, 12, 21), FX)
        for name, data in zip(merge.FILES, (core, detail, {'c': {}, 'a': {}})): json.dump(data, open(os.path.join(old, name), 'w'))
        yield 'the files read back as they were', merge.read(old)[0] == PRIOR
        json.dump({'day': '2026-12-21', 'live': {}, 'rows': []}, open(file, 'w'))
        with contextlib.redirect_stdout(None): merge.main([old, file, os.path.join(tmp, 'late')])
        yield 'the board shows the day of the harvest, and not the day of the merge', json.load(open(os.path.join(tmp, 'late', 'jobs-core.json')))['base'] == '2026-12-21'
        json.dump({'live': {'https://jobs.example.com/northwind': []}, 'rows': []}, open(file, 'w'))
        try: merge.main([old, file, new, '--today', '2026-12-22']); stopped = False
        except SystemExit as err: stopped = 'STOP' in str(err)
        yield 'it stops when too many roles would leave', stopped and not os.path.exists(new)
        json.dump({'live': {}, 'rows': [], 'report': {'systems': {'lever': {'boards': 100, 'answered': 60}}}}, open(file, 'w'))
        try: merge.main([old, file, new, '--today', '2026-12-22']); stopped = False
        except SystemExit as err: stopped = 'boards answered' in str(err)
        yield 'it stops when many boards did not answer', stopped and not os.path.exists(new)

    s = web.Source('test', 0)
    s._open = lambda *a: (403, '')
    try: s.get('https://example.com/'); refused = False
    except web.Stopped: refused = True
    yield 'a refusal stops the source', refused and s.stopped == 'refused (403)'
    s = web.Source('test', 0)
    s._open = lambda *a: (403, '')
    yield 'one closed company does not', s.get('https://example.com/', one_of_many=True) is None and not s.stopped


done = list(cases())
bad = [name for name, ok in done if not ok]
for name in bad: print('FAIL ' + name)
print(f'refresh tests: {len(bad)} failed' if bad else f'refresh tests: {len(done)} cases ok')
sys.exit(bool(bad))
