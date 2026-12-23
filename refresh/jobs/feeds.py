"""Job sites with a public search or list, one function each. A function yields postings in the shape of boards.post(), plus src.
Not here, because a run with nobody there cannot read them: LinkedIn, Glassdoor, Computrabajo, Indeed and other sites that need a person's browser."""
import datetime, json, re, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor

import rules
from boards import day, places, post
from web import Source, Stopped

q = urllib.parse.quote
secs = lambda s: day(int(s) * 1000) if str(s or '').isdigit() else str(s or '')[:10]


def himalayas(s, few):
    for term in rules.TERMS[:few]:
        for page in (1, 2, 3):
            jobs = (s.json(f'https://himalayas.app/jobs/api/search?q={q(term)}&page={page}') or {}).get('jobs') or []
            for j in jobs:
                lr = j.get('locationRestrictions') or []
                here = [x for x in lr if re.search('argentin', x, re.I)]
                where = 'Worldwide remote' if not lr else (here or lr)[0] + (f' + {len(lr) - 1} more countries (remote)' if len(lr) > 1 else ' (remote)')
                pay = f"{j.get('currency') or 'USD'} {j['minSalary']}-{j['maxSalary']} per year" if j.get('minSalary') and j.get('maxSalary') else ''
                yield dict(post(j['title'], where, j.get('guid') or j.get('applicationLink'), secs(j.get('pubDate')), 'Remote', rules.plain(j.get('description')), j.get('companyName')), locR=lr, sal=pay)
            if len(jobs) < 20: break


def workable_search(s, few):
    for term in rules.TERMS[:few]:
        for j in (s.json(f'https://jobs.workable.com/api/v1/jobs?query={q(term)}&workplace=remote') or {}).get('jobs') or []:
            at = j.get('location') or {}
            yield post(j['title'], (places(at.get('city'), at.get('countryName')) or 'Remote') + ' (remote)', j['url'], j.get('created'), 'Remote', rules.plain((j.get('description') or '') + ' ' + (j.get('requirementsSection') or '')), (j.get('company') or {}).get('title'))


def getonboard(s, few):
    for term in rules.TERMS[:few]:
        for j in (s.json(f'https://www.getonbrd.com/api/v0/search/jobs?query={q(term)}&per_page=50&expand=%5B%22company%22%5D') or {}).get('data') or []:
            a = j['attributes']
            company = (((a.get('company') or {}).get('data') or {}).get('attributes') or {}).get('name', '')
            mode = 'Remote' if a.get('remote') else 'Hybrid' if 'hybrid' in str(a.get('remote_modality')) else ''
            pay = f"USD {a['min_salary']}-{a['max_salary']} per month" if a.get('min_salary') and a.get('max_salary') else ''
            yield dict(post(a.get('title'), places(*(a.get('countries') or [])) + (' (remote)' if a.get('remote') else ''), (j.get('links') or {}).get('public_url') or 'https://www.getonbrd.com/jobs/' + j['id'],
                            secs(a.get('published_at')), mode, rules.plain((a.get('description') or '') + ' ' + (a.get('functions') or '')), company), sal=pay)


def freehire(s, few):
    for geo in ('countries=ar', 'regions=latam'):
        for cat in ('project_management', 'business_analysis', 'product', 'operations', 'management', 'engineering'):
            for off in range(0, 100 if few else 2000, 100):
                jobs = (s.json(f'https://freehire.me/api/v1/jobs/search?{geo}&category={cat}&limit=100&offset={off}') or {}).get('data') or []
                for j in jobs:
                    t, at, cs = j.get('title') or '', j.get('location') or '', j.get('countries') or []
                    if j.get('closed_at') or re.search(r'testing site|test company', j.get('company') or '', re.I) or re.search(r'cubierta|position filled|\(filled\)', t, re.I): continue
                    if re.search(r'\b(pleno|sênior|júnior|projetos|análise)\b', t, re.I): continue   # Portuguese: only for Brazil
                    if not at and 'ar' in cs: at = 'Argentina (remote)' if cs == ['ar'] else 'Remote, LATAM (AR listed)'
                    if 'ar' not in cs and not re.search(rules.WIDE + '|argentin', at, re.I): continue
                    yield post(t, at, 'https://freehire.me/jobs/' + j['public_slug'], j.get('posted_at'), {'remote': 'Remote', 'hybrid': 'Hybrid', 'onsite': 'On-site'}.get(j.get('work_mode'), ''), rules.plain(j.get('description')), j.get('company'))
                if len(jobs) < 100: break


def fourdayweek(s, few):
    for page in range(1, 2 if few else 10):
        r = s.json(f'https://4dayweek.io/api/v2/jobs?country=Argentina&limit=100&page={page}') or {}
        for j in r.get('data') or []:
            remote = j.get('work_arrangement') == 'remote'
            yield post(j['title'], 'Remote, open to Argentina' if remote else 'Argentina', j['url'], j.get('posted_at'), 'Remote' if remote else '', rules.plain(j.get('description')), (j.get('company') or {}).get('name'))
        if not r.get('has_more'): break


def zonajobs(s, few):
    for term in rules.TERMS[:few]:
        for page in range(3):
            r = s.get(f'https://www.zonajobs.com.ar/api/avisos/searchV2?pageSize=20&page={page}&sort=RECIENTES', data={'query': term}, headers={'content-type': 'application/json', 'x-site-id': 'ZJAR'})
            jobs = (json.loads(r) if r else {}).get('content') or []
            for j in jobs:
                d = '-'.join(reversed((j.get('fechaPublicacion') or '').split('-')))
                yield post(j['titulo'], (j.get('localizacion') or '') + ', Argentina', f"https://www.zonajobs.com.ar/empleos/{j['id']}.html", d, {'Remoto': 'Remote', 'Híbrido': 'Hybrid', 'Presencial': 'On-site'}.get(j.get('modalidadTrabajo'), ''),
                           rules.plain(j.get('detalle')), 'Confidencial' if j.get('confidencial') else j.get('empresa'))
            if len(jobs) < 20: break


def remoterocketship(s, few):
    slugs = ['product-manager', 'operations', 'strategy', 'ai', 'agile', 'process', 'change-management', 'pmo', 'delivery-lead', 'scrum-master', 'agile-coach', 'delivery-manager', 'project-manager', 'program-manager', 'technical-program-manager',
             'business-analyst', 'implementation-manager', 'solutions-consultant', 'chief-of-staff', 'product-owner', 'engineering-manager', 'operations-manager', 'customer-success-manager', 'technical-project-manager', 'automation-engineer']
    for slug in slugs[:few]:
        for page in (1, 2):
            m = re.search(r'<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)</script>', s.get(f'https://www.remoterocketship.com/country/argentina/jobs/{slug}/?page={page}&sort=DateAdded') or '')
            jobs = json.loads(m.group(1))['props']['pageProps'].get('initialJobOpenings') or [] if m else []
            for j in jobs:
                at = j.get('location') or ''
                if not re.search(rules.WIDE + '|argentin', at, re.I): at = (at + ' · ' if at else '') + 'Remote, open to Argentina'
                yield dict(post(j['roleTitle'], at, j.get('url'), j.get('created_at'), 'Remote' if j.get('locationType') == 'remote' else '', (j.get('twoLineJobDescriptionSummary') or '') + ' ' + (j.get('jobDescriptionSummary') or ''), (j.get('company') or {}).get('name')),
                           sal=(j.get('salaryRange') or {}).get('salaryHumanReadableText') or '')
            if len(jobs) < 20: break


def strategicstaff(s, few):
    home = 'https://strategicstaff.com/'
    for path in sorted(set(re.findall(r'careers/job/[a-z0-9-]+/', s.get(home + 'careers/jobs/latin-america/') or '')))[:few]:
        for m in re.findall(r'(?s)<script type="application/ld\+json"[^>]*>(.*?)</script>', s.get(home + path) or ''):
            try: j = json.loads(m)
            except json.JSONDecodeError: continue
            if not isinstance(j, dict) or j.get('@type') != 'JobPosting' or 'Talent Database' in j['title']: continue
            remote = j.get('jobLocationType') == 'TELECOMMUTE'
            yield post(j['title'], 'Argentina (remote)' if remote else 'Buenos Aires, Argentina' if 'Buenos Aires' in json.dumps(j.get('jobLocation')) else 'Argentina', home + path, j.get('datePosted'), 'Remote' if remote else '', rules.plain(j.get('description')), 'Strategic Staff')


def jobicy(s, few):
    for tag in ['agile', 'scrum', 'project manager', 'business analyst', 'delivery', 'AI', 'program manager', 'product manager', 'operations'][:few]:
        for j in (s.json(f'https://jobicy.com/api/v2/remote-jobs?count=50&tag={q(tag)}') or {}).get('jobs') or []:
            yield post(rules.plain(j['jobTitle']), j.get('jobGeo'), j['url'], j.get('pubDate'), 'Remote', rules.plain(j.get('jobDescription')), j.get('companyName'))


def remotive(s, few):
    for j in (s.json('https://remotive.com/api/remote-jobs') or {}).get('jobs') or []:
        yield dict(post(j['title'], (j.get('candidate_required_location') or '') + ' (remote)', j['url'], j.get('publication_date'), 'Remote', rules.plain(j.get('description')), j.get('company_name')), sal=j.get('salary') or '')


def workingnomads(s, few):
    for j in s.json('https://www.workingnomads.com/api/exposed_jobs/') or []:
        yield post(j['title'], (j.get('location') or '') + ' (remote)', j['url'], j.get('pub_date'), 'Remote', rules.plain(j.get('description')), j.get('company_name'))


def hackernews(s, few):
    r = s.json('https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&query=who%20is%20hiring&hitsPerPage=5') or {}
    thread = next((h['objectID'] for h in r.get('hits', []) if 'who is hiring' in (h.get('title') or '').lower()), None)
    for c in (s.json(f'https://hn.algolia.com/api/v1/items/{thread}') or {}).get('children', []) if thread else []:
        text = rules.plain(c.get('text'))
        head = [x.strip() for x in text.split('|')]
        role = next((x for x in head[1:5] if rules.families(x)), '')
        if role and re.search('remote', text, re.I) and re.search(rules.WIDE + '|argentin', text, re.I):
            yield post(role[:90], ' '.join(head[1:4])[:80], f"https://news.ycombinator.com/item?id={c['id']}", c.get('created_at'), 'Remote', text, head[0][:60])


# The name on the board, the reader and the pause. "page" marks a source with no public API, where the site's robots.txt decides.
SITES = [('Himalayas', himalayas, 2, 0), ('Workable', workable_search, 2, 0), ('Get on Board', getonboard, 1.5, 0), ('freehire.me', freehire, 1, 0), ('4dayweek.io', fourdayweek, 2, 0), ('Bumeran', zonajobs, 2, 'page'),
         ('Remote Rocketship', remoterocketship, 2, 'page'), ('Company site', strategicstaff, 1.5, 'page'), ('Jobicy', jobicy, 2, 0), ('Remotive', remotive, 1, 0), ('Working Nomads', workingnomads, 1, 0), ("HN Who's Hiring", hackernews, 1, 0)]


def collect(few=None):
    """Read every site, side by side. Returns (rows, report). A site that refuses is in the report, and the others go on."""
    def one(site):
        src, read, pause, page = site
        s, rows, start = Source(read.__name__, pause, robots=bool(page)), {}, time.time()
        try:
            for j in read(s, few):
                if j['url'] and rules.families(j['t']): rows[j['url']] = dict(j, src=src, open=True)
        except Stopped: pass
        except Exception as err: s.stopped = f'the answer has a new form ({type(err).__name__}: {str(err)[:80]})'
        return list(rows.values()), read.__name__, dict(roles=len(rows), stopped=s.stopped, status={str(k): v for k, v in s.status.items()}, seconds=round(time.time() - start))
    with ThreadPoolExecutor(len(SITES)) as pool: done = list(pool.map(one, SITES))
    return [r for rows, _, _ in done for r in rows], {name: info for _, name, info in done}


def ars_per_usd():
    """The MEP rate, for pay in pesos. None when the source does not answer."""
    try: r = Source('dolarapi').json('https://dolarapi.com/v1/dolares/bolsa') or {}
    except Stopped: return None
    return {'mep': round(r['venta']), 'date': r.get('fechaActualizacion', '')[:10] or datetime.date.today().isoformat()} if r.get('venta') else None
