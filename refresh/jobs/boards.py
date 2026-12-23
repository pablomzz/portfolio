"""Company job boards on nine job systems. Each reader returns every posting of one company: title, place, link, date, mode, text.
boards.json lists the companies. A company is on the list when its board had a role for Argentina, Latin America or anywhere."""
import datetime, json, re, urllib.parse
from concurrent.futures import ThreadPoolExecutor

import rules
from web import Source, Stopped

OPEN = re.compile(r'argentin|buenos aires|\bcaba\b|c[oó]rdoba(?!,? *(spain|espa|andaluc))|\blatam\b|latin[- ]america|latinoam|south america|am[eé]rica latina|\bamericas\b(?! *- *(us|north))|anywhere|worldwide', re.I)
ONE_COUNTRY = re.compile(r'(?:[-,–(|]|\bin)\s*(canada|cyprus|texas|california|new york|florida|usa|u\.s\.?|us|united states|uk|united kingdom|europe|emea|apac|india|brazil|brasil|mexico|méxico|colombia|chile|peru|poland|portugal|spain|germany|philippines|south africa)\s*\)?\s*$', re.I)
TEXT = 3000

day = lambda ms: datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone.utc).date().isoformat() if ms else ''
places = lambda *p: ', '.join(dict.fromkeys(x for x in p if x))


def post(t, l, u, d='', mode='', text='', c='', key=''):
    return dict(t=t or '', l=l or '', url=u or '', d=(d or '')[:10], mode=mode, text=(text or '')[:TEXT], c=c or '', key=key)


def greenhouse(s, slug):
    r = s.json(f'https://boards-api.greenhouse.io/v1/boards/{slug}/jobs', one_of_many=True)
    return r and [post(j['title'], (j.get('location') or {}).get('name'), j['absolute_url'], j.get('updated_at') or j.get('first_published'), c=j.get('company_name'), key=j['id']) for j in r.get('jobs', [])]


def greenhouse_text(s, slug, key):
    return rules.plain((s.json(f'https://boards-api.greenhouse.io/v1/boards/{slug}/jobs/{key}', one_of_many=True) or {}).get('content'))[:TEXT]


def lever(s, slug):
    r = s.json(f'https://api.lever.co/v0/postings/{slug}?mode=json', one_of_many=True)
    if not isinstance(r, list): return None
    out = []
    for j in r:
        cat = j.get('categories') or {}
        out.append(post(j.get('text'), places(*(cat.get('allLocations') or [cat.get('location')])), j['hostedUrl'], day(j.get('createdAt')), 'Remote' if j.get('workplaceType') == 'remote' else '', j.get('descriptionPlain')))
    return out


def ashby(s, slug):
    r = s.json(f'https://api.ashbyhq.com/posting-api/job-board/{slug}', one_of_many=True)
    return r and [post(j.get('title'), places(j.get('location'), *(x.get('location') for x in j.get('secondaryLocations') or [])), j.get('jobUrl'), j.get('publishedAt'), 'Remote' if j.get('isRemote') else '', j.get('descriptionPlain')) for j in r.get('jobs', [])]


def breezy(s, slug):
    r = s.json(f'https://{slug}.breezy.hr/json', one_of_many=True)
    if not isinstance(r, list): return None
    out = []
    for j in r:
        at = j.get('location') or {}
        out.append(post(j.get('name'), places(at.get('city'), (at.get('country') or {}).get('name')) or at.get('name'), j.get('url'), j.get('published_date'), 'Remote' if at.get('is_remote') else ''))
    return out


def rippling(s, slug):
    r = s.json(f'https://api.rippling.com/platform/api/ats/v1/board/{slug}/jobs', one_of_many=True)
    return [post(j.get('name'), (j.get('workLocation') or {}).get('label'), j.get('url')) for j in r] if isinstance(r, list) else None


def smartrecruiters(s, slug):
    r = s.json(f'https://api.smartrecruiters.com/v1/companies/{slug}/postings?country=ar&limit=100', one_of_many=True)
    return r and [post(j.get('name'), places((j.get('location') or {}).get('city'), 'Argentina'), f"https://jobs.smartrecruiters.com/{slug}/{j['id']}", j.get('releasedDate'), 'Remote' if (j.get('location') or {}).get('remote') else '', c=(j.get('company') or {}).get('name')) for j in r.get('content', [])]


def workable(s, slug):
    r = s.json(f'https://apply.workable.com/api/v1/widget/accounts/{slug}', one_of_many=True)
    return r and [post(j.get('title'), places(j.get('city'), j.get('country')), j.get('url'), j.get('published_on'), 'Remote' if j.get('telecommuting') else '', c=r.get('name')) for j in r.get('jobs', [])]


def bamboohr(s, slug):
    r = s.json(f'https://{slug}.bamboohr.com/careers/list', one_of_many=True)
    if not isinstance(r, dict): return None
    out = []
    for j in r.get('result', []):
        a, b = j.get('atsLocation') or {}, j.get('location') or {}
        out.append(post(j.get('jobOpeningName'), places(b.get('city'), b.get('state'), a.get('city'), a.get('country')), f"https://{slug}.bamboohr.com/careers/{j['id']}", mode='Remote' if j.get('isRemote') else ''))
    return out


def teamtailor(s, slug):
    r = s.get(f'https://{slug}.teamtailor.com/jobs.rss', one_of_many=True)
    if not r or '<rss' not in r[:500]: return None
    name, out = re.search(r'<title>(.*?)</title>', r), []
    for item in re.findall(r'(?s)<item>(.*?)</item>', r):
        g = lambda tag: [rules.plain(x) for x in re.findall(rf'(?s)<{tag}>(.*?)</{tag}>', item)] or ['']
        out.append(post(g('title')[0], places(*g('tt:city'), *g('tt:country')), g('link')[0], text=g('description')[0], c=rules.plain(name.group(1)) if name else ''))
    return out


# The reader, the pause between two calls and the calls at one time for each job system.
SYSTEMS = dict(greenhouse=(greenhouse, .15, 4), lever=(lever, .3, 3), ashby=(ashby, .3, 3), breezy=(breezy, .4, 2), rippling=(rippling, .5, 2),
               smartrecruiters=(smartrecruiters, .4, 2), workable=(workable, 2, 1), bamboohr=(bamboohr, .4, 3), teamtailor=(teamtailor, .4, 3))


def is_open(j):
    where = j['l'] + ' | ' + j['t']
    if re.search(r'argentin|buenos aires|c[oó]rdoba(?!,? *(spain|espa|andaluc))', j['l'], re.I): return True
    if re.search(r'anywhere in (the )?(u\.?s\.?|united states|us|usa|canada|europe|uk)\b', j['l'], re.I) or ONE_COUNTRY.search(j['t'].strip()): return False
    if re.search(r'avenue of the americas', j['l'], re.I) and not re.search(r'latam|latin|south america|anywhere|worldwide', where, re.I): return False
    return bool(OPEN.search(where))


def collect(listed, only=None):
    """Read every company in {system: [slug]}. Returns (rows, live, report): live has, for each board folder that names its company, all its links now."""
    rows, live, report = [], {}, {}

    def one(system, s, slug):
        read = SYSTEMS[system][0]
        found = read(s, urllib.parse.quote(slug))
        if found is None: return None
        out = []
        for j in found:
            fams = rules.families(j['t'])
            if not fams or not j['url']: continue
            j['open'] = is_open(j)
            if system == 'greenhouse' and j['open']: j['text'] = greenhouse_text(s, urllib.parse.quote(slug), j['key'])
            j['c'] = j['c'] or ' '.join(w.capitalize() for w in re.split(r'[-_ ]+', re.sub(r'\.com$', '', slug)) if w)
            out.append(dict(j, src='Company site'))
        # SmartRecruiters is asked only for Argentina, and the Teamtailor feed ends at 100: there a missing posting proves nothing.
        if system != 'smartrecruiters' and not (system == 'teamtailor' and len(found) >= 100):
            for j in found:
                at = rules.folder(j['url'])
                if re.sub(r'[^a-z0-9]', '', slug.lower()) in re.sub(r'[^a-z0-9]', '', at.lower()): live.setdefault(at, []).append(j['url'])
        return out

    def system_run(system):
        slugs = listed[system][:only] if only else listed[system]
        s = Source(system, SYSTEMS[system][1], limit=2400)
        answered = 0
        with ThreadPoolExecutor(SYSTEMS[system][2]) as pool:
            for job in [pool.submit(one, system, s, slug) for slug in slugs]:
                try: got = job.result()
                except Stopped: continue
                except Exception as err:   # one board with a strange answer does not end the run
                    s.status[type(err).__name__] += 1
                    continue
                if got is not None: answered += 1; rows.extend(got)
        report[system] = dict(boards=len(slugs), answered=answered, stopped=s.stopped, status={str(k): v for k, v in s.status.items()})

    with ThreadPoolExecutor(len(SYSTEMS)) as pool: list(pool.map(system_run, [x for x in SYSTEMS if x in listed]))
    return rows, live, report


def load(path):
    return json.load(open(path, encoding='utf-8'))['boards']
