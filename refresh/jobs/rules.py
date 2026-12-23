"""The rules of the job board: role families, keywords, who may apply, and pay. Used by collect.py and merge.py.
A role's family comes from its title. Nothing here ranks a role for one person; a scoring profile stays with its reader."""
import datetime, hashlib, html, re

MAX_AGE = 120   # days; an older posting leaves the board

# ---------- keywords in a posting ----------
KW = {
 'agile': [('agile coach','Agile coaching'),('scrum master','Scrum Master'),('kanban','Kanban'),(r'large-scale scrum|\bLeSS\b','LeSS'),(r'\bSAFe\b|scaled agile','SAFe'),('scrum@scale|scrum at scale','Scrum@Scale'),('flight levels','Flight Levels'),('release train','ART/RTE'),('ways of working','Ways of working'),('agile transformation|agile adoption','Agile transformation'),(r'\blean\b','Lean'),(r'\bokrs?\b','OKRs'),('facilitat','Facilitation'),('coaching|mentor','Coaching'),('communit(y|ies) of practice','CoP'),('retrospective','Retros'),(r'\bagile\b|ágil','Agile'),(r'\bscrum\b','Scrum'),('delivery lead|delivery manager|delivery management','Delivery mgmt')],
 'ai': [('ai enablement','AI enablement'),('ai adoption','AI adoption'),('generative ai|genai|gen ai','GenAI'),(r'\bllms?\b','LLMs'),('copilot','Copilot'),('claude|chatgpt|openai|anthropic|gemini','AI tools'),('agentic|ai agents?','Agentic AI'),('prompt','Prompting'),('ai transformation|ai strategy','AI strategy'),('ai literacy|ai upskilling|ai training|ai fluency','AI upskilling'),('forward deployed','Forward deployed'),(r'\bAI\b|inteligencia artificial','AI')],
 'dev': [('developer productivity','Dev productivity'),('engineering effectiveness','Eng effectiveness'),('developer experience|devex','DevEx'),(r'\bdora\b','DORA'),('flow metric|cycle time|lead time','Flow metrics'),(r'\bsdlc\b','SDLC'),('devops','DevOps'),('ci/cd|continuous integration','CI/CD'),('engineering metrics|delivery metrics','Delivery metrics'),('software development|engineering teams','Software teams')],
 'proc': [('continuous improvement|mejora continua','Continuous improvement'),('kaizen|toyota kata','Kaizen/Kata'),(r'process (improvement|design|definition|optimi[sz]ation|mapping|modeling)|bpmn|procesos','Process design'),('business analy|analista funcional|requirements gathering|user stories','Business analysis'),('operating model','Operating model'),('change management','Change mgmt'),('governance','Governance'),(r'\bitil\b','ITIL'),('iso 27001|iso27001','ISO 27001'),('strateg','Strategy'),('portfolio','Portfolio'),('stakeholder','Stakeholders'),('training|workshop','Training'),('customer-facing|client-facing|customers? (onsite|deployment)','Customer-facing'),('product (management|manager|owner)','Product mgmt')],
 'tool': [(r'\bjira\b','Jira'),('confluence','Confluence'),('atlassian','Atlassian'),('azure devops','Azure DevOps')],
 'gap': [(r'\bpmp\b','PMP asked'),('black belt','Black Belt asked'),(r'\bmba\b','MBA asked'),(r'python|\bsql\b','Coding/SQL asked'),('clearance','Clearance'),(r'\bph\.?d\b(?!ata)','PhD asked'),(r'salesforce|sap\b','SAP/Salesforce asked')],
}
RX = {g: [(re.compile(r, re.I), lab) for r, lab in l] for g, l in KW.items()}
LATAM_RX = re.compile(r'latam|latin america|south america|argentina|anywhere in the americas|work from anywhere|remote anywhere|anywhere in the world|any country|cualquier lugar|latinoam', re.I)
RESTR = [(re.compile(r'(must|need to|required to|should) (be )?(currently )?(based|located|reside|live)[^.]{0,50}(united states|u\.s\.|usa|\bus\b)', re.I),'US-only'),
         (re.compile(r'authori[sz]ed to work in the (united states|us|u\.s\.)', re.I),'US work auth'),
         (re.compile(r'us citizen|u\.s\. citizen|green card', re.I),'US citizen'),
         (re.compile(r'(must|need to|required to) (be )?(based|located|reside|live)[^.]{0,50}(uk|united kingdom|europe|\beu\b|spain|españa|germany|canada|india|brazil|brasil|mexico|méxico|colombia|chile)', re.I),'Region-locked'),
         (re.compile(r'right to work in (the uk|spain|the eu|europe|canada)', re.I),'Region work auth')]
EMAIL = re.compile(r'[\w.+-]+@[\w-]+(\.[\w-]+)+')


def plain(h):
    """HTML to one line of text."""
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', html.unescape(h or '')))).strip()


def feat(text):
    """What a posting's text says: keywords by group, limits on place, work mode, pay, years asked."""
    t = re.sub(r'\s+', ' ', text or '')
    hits = {g: h for g, h in ((g, [lab for r, lab in l if r.search(t)]) for g, l in RX.items()) if h}
    remote = re.search(r'remote|remoto', t, re.I)
    mode = 'Hybrid' if re.search(r'hybrid|híbrid', t, re.I) else 'On-site' if re.search(r'on-?site|presencial|in-office', t, re.I) and not remote else 'Remote' if remote else ''
    sal = re.search(r'(?:US?\$|USD|€|EUR)\s?\d[\d,.]*(?:\s?[kK])?(?:\s?(?:-|–|to)\s?(?:US?\$|USD|€)?\s?\d[\d,.]*(?:\s?[kK])?)?', t)
    yrs = re.search(r'(\d{1,2})\+?\s*(?:years|años)', t, re.I)
    return dict(hits=hits, latam=bool(LATAM_RX.search(t)), restr=[lab for r, lab in RESTR if r.search(t)], mode=mode,
                sal=sal.group(0) if sal else '', yrs=int(yrs.group(1)) if yrs and int(yrs.group(1)) <= 30 else 0,
                es=bool(re.search(r'español|spanish|castellano|\b(experiencia|equipo|trabajo|empresa)\b', t, re.I)),
                usd=bool(re.search(r'\busd\b|u\$s|d[oó]lares|dollars?\b', t, re.I)))


# ---------- role families, from the title ----------
FAM = [
 ('AI Enablement', r'ai (enablement|adoption|transformation|literacy|fluency|change|champion|program|strategy|success|deployment|implementation|operations|productivity|solutions? (manager|lead))|genai|generative ai|enablement lead|adoption (lead|manager)|inteligencia artificial'),
 ('FD Engineer', r'forward[- ]deployed (ai |software |solutions? )?engineer|\bfde\b'),
 ('Tech Strategy', r'forward[- ]deployed (product|pm|strateg|program|solution|lead|manager|executive|deployment)|\bfdpm\b|deployment strateg|technology strategy|tech strategy|it strategy|digital transformation|transformation (lead|manager|director|office|services|consultant|program|programme|partner)|(business|strategic|enterprise|organi[sz]ational) transformation|transformaci[oó]n (digital|estrat[eé]gica|organizacional|de negocio)|operating model|business architect|chief of staff|strategy & operations|strategy and operations|strategic (initiatives|programs)|solutions strateg'),
 ('Dev Productivity', r'developer productivity|engineering effectiveness|developer experience|devex|\bdx\b(?!\W{0,3}(ia|ai)\b)|engineering operations|engineering excellence|eng(ineering)? productivity|platform enablement|engineering intelligence|engineering insights|\bdora\b|software delivery performance'),
 ('Eng Enablement', r'engineering enablement|technical enablement|developer enablement|engineering academy|tech academy|(engineering|technical|tech) (learning|training|education)|learning (&|and) development.*(engineering|tech)|academy (lead|manager|director)|capability (lead|manager|development)|upskilling|reskilling|technical trainer|agile trainer|community of practice'),
 ('Atlassian / Jira', r'atlassian|\bjira\b|confluence|jira service management|\bjsm\b|jira align|\brovo\b'),
 ('AI Governance', r'ai governance|responsible ai|ai (risk|compliance|ethics|policy|assurance|audit)|iso[ /]?42001|model risk|trustworthy ai|ai (safety|controls) (lead|manager|program)|gobierno de (la )?ia|governance.*\bai\b'),
 ('Agile Delivery', r'agile coach|agile delivery|delivery lead|delivery manager|delivery director|head of delivery|release train|\brte\b|agile (transformation|lead|practice)|ways of working|scrum master|lean[- ]agile|agilista|coach ágil|coach agil|delivery excellence|value stream|flow (lead|manager|coach|master)|lean portfolio|okr (coach|lead|consultant|champion)|agilidad'),
 ('Process & BA', r'business analyst|process analyst|business process|process (improvement|excellence|engineer|manager|lead|owner|architect)|continuous improvement|operational excellence|analista (funcional|de procesos|de negocio)|mejora continua|lean six sigma|\bbpm\b|requirements analyst|product analyst|change management (lead|manager|consultant)|organi[sz]ational change|change manager|gesti[oó]n del cambio'),
 ('Program Mgmt', r'technical program manager|\btpm\b|program manager|programme manager|project manager|pmo|portfolio manager|implementation (manager|lead|consultant|specialist|planner)|solutions? consultant|customer solutions (lead|manager)|technical (customer|account) manager'),
 ('AI Agent Ops', r'agent ?ops|agent operations|ai agent (tester|evaluator|operations)|agentic (operations|process|workflow|automation)|ai agents? (operations|ops|manager|lead|orchestrat)|(ai|agent|agentic) (workflow|automation|process) (engineer|designer|lead|manager|specialist|architect|consultant)|ai automation (lead|manager|specialist|consultant|strategist|architect)|head of ai operations|ai operations (manager|lead|director|specialist)|digital workforce|ai workforce|llm ?ops (manager|lead)|automatizaci[oó]n (con|e|de) (ia|inteligencia artificial)|agentes de ia'),
 ('AI Product & Solutions', r'ai product (owner|manager|lead)|(implementation|customer success)[^,]{0,40}\bai agents?\b|(genai|llm) product (owner|manager)|product (owner|manager),? (ai|genai|generative ai)\b|ai solutions? (consultant|architect|lead|manager|strategist|specialist|engineer)|ai (implementation|deployment) (manager|lead|consultant|specialist)|ai (customer success|value engineer|engagement manager)|applied ai (consultant|lead|engagement|strategist)|\bai consultant|consultor[a]? (de |en )?(ia|inteligencia artificial)|ai business analyst|ai program owner'),
 ('AI Training & Eval', r'ai (trainer|tutor|rater|evaluator|annotator)|evaluator\W{1,4}ai\b|ai task auditor|(expert|specialist) (annotator|rater|evaluator)|llm (evaluator|rater|trainer)|model evaluat|ai (red[- ]?team|evaluation)|red[- ]team(er|ing)?\b.*\b(ai|llm)|\brlhf\b|human data|data annotation (expert|specialist|lead)|ai training (expert|specialist|contributor)|(project management|agile|scrum|business analy[a-z]*|product management|operations) (expert|specialist|professional)s?\b.{0,40}\b(ai|llm|model)|evaluation (program|operations) (lead|manager)'),
 ('Eng Management', r'engineering manager|head of engineering|director of engineering|engineering director|vp,? (of )?engineering|software development manager|technology manager|tech(nical)? manager|gerente de (tecnolog[ií]a|sistemas|ingenier[ií]a|desarrollo)|jefe de (desarrollo|tecnolog[ií]a|sistemas|ingenier[ií]a)|\bit manager|delivery director'),
 ('AI Adoption', r'ai (adoption|champion)|copilot (adoption|champion|enablement)|adopci[oó]n de (la )?(ia|inteligencia artificial)'),
 ('Product Mgmt', r'product (owner|manager|lead|director|ops|operations)|head of product|\bcpo\b|\bpo\b|due[nñ]o de producto|gerente de producto|responsable de producto|product specialist'),
 ('Business Ops', r'business operations|bizops|revenue operations|revops|sales operations|operations (manager|lead|director|analyst|specialist|coordinator)|head of operations|gerente de operaciones|jefe de operaciones|analista de operaciones|coordinador de operaciones|strategy (analyst|manager|associate)|business (manager|planning|partner)|planeamiento|planificaci[oó]n'),
 ('Customer Success & Impl', r'customer success|\bcsm\b|client success|onboarding (manager|specialist|lead)|implementation|professional services|solutions? (engineer|architect)|pre-?sales|technical account|account manager.{0,20}(saas|tech)|customer experience (manager|lead)|engagement manager|service delivery'),
 ('IT & Consulting', r'\bconsultant\b|consultor|consultora|consulting|\bit (manager|lead|director|coordinator|project|service|operations)|it manager|gerente de it|jefe de it|responsable de it|sap (functional|consultant|fico|mm|sd|pm|project)|functional consultant|erp (consultant|manager|lead)|salesforce (consultant|admin|business)|servicenow|systems analyst|analista de sistemas|l[ií]der t[eé]cnico|tech lead|technical lead|team lead|l[ií]der de equipo'),
 ('QA & Quality', r'\bqa (lead|manager|analyst|engineer|automation)|quality assurance|test (lead|manager|analyst)|qa\b|tester|analista (de )?qa|testing|calidad de software|quality (manager|lead) .{0,20}(software|it)'),
 ('Data & BI', r'data analyst|business intelligence|\bbi (analyst|developer|lead|manager)|analytics (manager|lead|engineer)|analista de datos|analista bi|data (manager|lead|governance|product)|reporting analyst|power ?bi|tableau|insights (manager|analyst)'),
]
FAM = [(n, re.compile(r, re.I)) for n, r in FAM]
LANGUAGE = re.compile(r'^english to \w+|translat|locali[sz]ation|linguist|interpret(er|ing)', re.I)


def families(title):
    return [] if LANGUAGE.search(title or '') else [n for n, r in FAM if r.search(title or '')]


# The searches for sites that need a word: one or more for each family, in English and Spanish.
TERMS = ['agile coach', 'scrum master', 'delivery manager', 'delivery lead', 'release train engineer', 'business analyst', 'analista funcional',
         'analista de procesos', 'process improvement', 'mejora continua', 'change management', 'gestion del cambio', 'AI enablement', 'AI adoption',
         'AI transformation', 'inteligencia artificial', 'forward deployed', 'deployment strategist', 'digital transformation', 'transformacion digital',
         'operating model', 'chief of staff', 'developer productivity', 'developer experience', 'engineering operations', 'technical enablement',
         'AI governance', 'responsible AI', 'atlassian', 'jira', 'program manager', 'project manager', 'lider de proyecto', 'pmo', 'implementation manager',
         'AI operations', 'AI automation', 'AI product manager', 'AI consultant', 'AI trainer', 'engineering manager', 'gerente de sistemas', 'product owner',
         'product manager', 'business operations', 'customer success', 'solutions consultant', 'consultor funcional', 'IT manager', 'QA lead', 'data analyst',
         'business intelligence']

# ---------- who may apply: a person who lives in Argentina ----------
CITIES = r'argentina|buenos aires|caba|rosario|mendoza|tucum|c[oó]rdoba|la plata(?!, *md)'
WIDE = r'latam|latin america|latinoam|south america|americas|anywhere|worldwide'
ABROAD = re.compile(r'united states|\busa?\b|\b(ca|ny|tx|wa|ma|il|co|ga|nc|va|fl|mn|or|pa|nj|az|ut|oh|mi|md|dc)\b|canada|toronto|vancouver|united kingdom|\buk\b|london|england|spain|madrid|barcelona|valencia|france|paris|germany|munich|berlin|netherlands|amsterdam|ireland|dublin|poland|warsaw|portugal|lisbon|italy|milan|india|bangalore|bengaluru|hyderabad|pune|singapore|japan|tokyo|australia|sydney|dubai|emirates|israel|tel aviv|switzerland|zurich|sweden|stockholm|denmark|norway|finland|belgium|austria|czech|prague|romania|ukraine|serbia|china|hong kong|korea|philippines|manila|dominican|malaysia|egypt|jordan|oman\b|lebanon|bahrain|kuwait|noida|chennai|south africa|saudi|riyadh|qatar|doha|pakistan|new zealand|nigeria|kenya|vietnam|indonesia|thailand|turkey|istanbul|greece|cyprus|macedonia|sri lanka|u\.s\.|deutschland|qu[eé]bec|montr[eé]al|islamabad|lahore|karachi|maryland|texas|california|nyc|homeoffice|lithuania|latvia|estonia|bulgaria|hungary|croatia|slovakia|slovenia|new york|san francisco|seattle|austin|boston|chicago|eagan|frisco|emea|apac|europe', re.I)
OTHER_LATAM = re.compile(r'bolivia|paraguay|venezuela|panam[aá]|brazil|brasil|mexico|méxico|colombia|chile|per[uú]|uruguay|costa rica|ecuador|guatemala|s[aã]o paulo|bogot|santiago|lima|monterrey|guadalajara|medell')
TITLE_ABROAD = re.compile(r'\bremote[\s,(\-–|]*(?:in |only )?(europe|emea|uk|united kingdom|us|usa|united states|canada|india|apac|germany|spain|poland|portugal)\b|\((?:us|uk|eu|emea|usa) only\)', re.I)
BARE_REMOTE = {'Company site', 'Arbeitnow', 'Workday', 'Jobspresso', 'Landing.jobs', 'PyJobs', 'JSJobbs'}   # mostly one-country roles when they say only "Remote"
NOT_OPEN = ('Restricted', 'On-site abroad', 'LATAM on-site', 'Other country', 'Unclear')


def open_here(elig):
    return not elig.startswith(NOT_OPEN)


def eligibility(place, countries, f, src, title=''):
    """The label that the board shows for who may apply, and its points in a personal score."""
    if TITLE_ABROAD.search(title) and not re.search(WIDE + '|argentin', title, re.I):
        return 'Restricted: title says remote ' + (TITLE_ABROAD.search(title).group(1) or 'abroad'), -20
    lt, lr = (place or '').lower(), ' '.join(countries or []).lower()
    both, mode = lt + ' ' + lr, f.get('mode')
    if re.search(CITIES, both) and not re.search(r'c[oó]rdoba,? *(spain|espa|andaluc)', both): return 'Argentina', 9
    if f.get('restr'): return ('LATAM OK', 7) if 'latam' in both else ('Restricted: ' + f['restr'][0], -20)
    # A word such as LATAM only in the description is often a company's standard text, so one-country listings also need it in the place or the title.
    said = f.get('latam') and re.search(WIDE + '|argentin', lt + ' ' + title, re.I)
    listed = src == 'Himalayas' or (src == 'Wellfound' and mode == 'Remote' and bool(countries))   # these sites list the countries that may apply
    if listed:
        if not countries: return 'Worldwide', 8
        if re.search(r'latin|south america|americas|worldwide', lr): return 'LATAM OK', 8
        return 'Restricted: ' + ', '.join(countries[:3]), -18
    if ABROAD.search(lt) and not re.search(r'latam|latin america|south america|americas', lt):
        if mode == 'Remote' or 'remote' in lt: return ('LATAM OK', 5) if said else ('Restricted: ' + (place or '')[:40], -16)
        return 'On-site abroad', -18
    other = OTHER_LATAM.search(lt)
    if mode in ('Hybrid', 'On-site') or re.search(r'on-?site|hybrid|h[ií]brid|presencial|\b\d days\b|in-office', title, re.I):
        return ('LATAM on-site', -10) if other else ('On-site abroad', -16)
    if other: return ('LATAM OK', 6) if said else ('Other country (remote)', -14)
    if re.search(WIDE + '|global', both): return 'LATAM OK', 8
    if re.search(r'remote|remoto', both):
        if re.search(r'\b(us|uk|eu|emea|india|apac)\b', both): return 'Restricted: ' + (place or lr)[:40], -14
        if src in BARE_REMOTE and not f.get('latam'): return 'Unclear: remote, country not stated', -12
        return ('LATAM OK', 8) if f.get('latam') else ('Remote (check)', 0)
    return ('LATAM OK', 8) if f.get('latam') else ('On-site abroad', -16)


# ---------- the same role on two sites ----------
ALIAS = {'epam systems': 'epam', 'epam systems inc': 'epam', 'accenture argentina': 'accenture', 'accenture careers': 'accenture', 'globant careers': 'globant',
         'globallogic careers': 'globallogic', 'mercado libre careers': 'mercado libre', 'mercadolibre': 'mercado libre', 'ernst young': 'ey', 'mercado livre': 'mercado libre'}


def norm(x):
    return re.sub(r'[^a-z0-9]+', ' ', (x or '').lower()).strip()


def role_key(title, company):
    t = re.sub(r'ref\s*#?\s*\d+|\bop\d+[-\d]*|\birc\d+|\bid\d+|\(.*?\)|- ?remote work|\bremote\b|\bsr\.?\b|\bsenior\b|\bssr\b|\bargentina\b|\blatam\b', ' ', (title or '').lower())
    c = re.sub(r'\b(inc|llc|s a|sa|srl|ltd|corp|corporation|group)\b', '', norm(company)).strip()
    return norm(t), re.sub(r'\s+', '', ALIAS.get(c, c))


def age(d, today):
    """Days since a posting's date, or None when the date is not known."""
    try: return (today - datetime.date.fromisoformat((d or '')[:10])).days
    except ValueError: return None


# ---------- pay in USD a month: the posted pay, or an estimate by role ----------
NEARSHORE = re.compile(r'globant|epam|endava|globallogic|hitachi|bairesdev|truelogic|santex|arionkoder|nimble gravity|wizeline|encora|nearsure|jalasoft|distillery|patagonian|devsu|applaudo|azumo|ciklum|coderio|dataart|allshore|datacose|productiv|dept|flux it|caylent|loka|n-ix|softtek|stefanini|toptal|turing|bridgenext|cognizant|capgemini|ntt data|perficient|unosquare|making sense|hexacta|southworks|gorilla|10pines|software mind|primasoft|oktana|ekumen|trafilea|agileengine|dev\.pro|beon|jobsity|avalith|ensolvers|inclusion cloud|qubika|mutt data|bitlogic|lagash|valtech|kin \+ carta|thoughtworks|staffing|recruit', re.I)
BAND = {'AI Enablement': (5000, 9500), 'Tech Strategy': (5000, 9000), 'AI Governance': (4500, 8000), 'Dev Productivity': (4500, 8000),
        'FD Engineer': (4500, 8000), 'Eng Enablement': (4000, 6500), 'Atlassian / Jira': (3500, 5500), 'Program Mgmt': (3500, 5000),
        'Process & BA': (3200, 4800), 'Agile Delivery': (3200, 4800),
        'AI Agent Ops': (4500, 8500), 'AI Product & Solutions': (5000, 9000), 'AI Training & Eval': (2000, 5000), 'Eng Management': (4500, 8000),
        'AI Adoption': (5000, 9500), 'Product Mgmt': (3800, 6500), 'Business Ops': (3000, 5000), 'Customer Success & Impl': (3000, 5000), 'IT & Consulting': (3200, 5500), 'QA & Quality': (2500, 4200), 'Data & BI': (2800, 4800)}
RATES = {'eur': 1.08, '€': 1.08, 'gbp': 1.27, '£': 1.27, 'pln': 0.25, 'inr': 0.012, 'brl': 0.18, 'mxn': 0.055, 'cop': 0.00025,
         'clp': 0.00105, 'cad': 0.72, 'huf': 0.0027, 'aud': 0.65, 'chf': 1.12, 'uyu': 0.025, 'pen': 0.27}


def parse_pay(sal, ars_per_usd):
    t = (sal or '').replace('\xa0', ' ').strip()
    if not t or not re.search(r'\d', t): return None
    tl = t.lower()
    hw = re.search(r'~?(\d{1,2})\s*h(?:ours|rs)?\s*/\s*w(?:ee)?k', tl)
    t2 = t[:hw.start()] + t[hw.end():] if hw else t
    nums = []
    for m in re.finditer(r'(\d[\d.,]*)\s*([kKmM])?', t2):
        n = m.group(1).rstrip('.,')
        if re.fullmatch(r'\d{1,3}([.,]\d{3})+', n): n = re.sub(r'[.,]', '', n)
        else: n = n.replace(',', '')
        try: v = float(n)
        except ValueError: continue
        if m.group(2) in ('k', 'K'): v *= 1000
        elif m.group(2) in ('m', 'M') and v < 100: v *= 1e6
        nums.append(v)
    nums = [v for v in nums if v >= 1]
    if not nums: return None
    lo, hi = min(nums), max(nums)
    kfig = bool(re.search(r'\d\s*[kK]\b', t))
    ars = ('ars' in tl or 'proporcionado' in tl or ('$' in t and 'usd' not in tl and 'us$' not in tl and lo >= 400000 and not kfig))
    cur = next((r for c, r in RATES.items() if c in tl), None)
    rate = 1 / ars_per_usd if ars else (cur or 1.0)
    lo, hi = lo * rate, hi * rate
    if re.search(r'hour|/h\b|/hr|per hr|hora', tl) or hw:
        k = (int(hw.group(1)) * 4.33) if hw else 160
    elif re.search(r'year|annum|/yr|anual|\byr\b', tl) or (not ars and lo > 25000) or (not ars and hi >= 10000 and kfig and not re.search(r'month|/mo|mes', tl)):
        k = 1 / 12
    elif re.search(r'month|/mo\b|mes|mensual', tl) or ars or 1000 <= lo <= 25000:
        k = 1
    else:
        return None   # bare small numbers (e.g. "€230") are ambiguous: day or hour rate
    lo, hi = lo * k, hi * k
    if not (300 <= lo <= 40000 and 300 <= hi <= 50000): return None
    return [int(round(lo, -2)), int(round(hi, -2)), 0]


REMOTE_SITES = {'Himalayas', 'Remote Rocketship', 'Jobgether', 'Working Nomads', 'We Work Remotely', 'NoDesk', 'Jobicy', 'Workable', 'Wellfound', "HN Who's Hiring", 'Braintrust', 'ATS X-ray'}


def est_pay(title, company, fams, elig, places, srcs, usd):
    fams = [f for f in fams if f in BAND]
    if not fams or not open_here(elig): return None
    lo, hi = max((BAND[f] for f in fams), key=lambda b: b[1])
    if 'Agile Delivery' in fams and re.search(r'delivery (manager|lead|director)|head of delivery|release train|\brte\b|agile coach|transformation', title, re.I): lo, hi = max(lo, 3800), max(hi, 5800)
    if re.search(r'\b(head of|director|principal|vp|chief|staff)\b', title, re.I): lo, hi = lo * 1.35, hi * 1.35
    elif re.search(r'\b(junior|jr\.?|ssr|semi[- ]?senior|trainee|associate|analista)\b', title, re.I) and not re.search(r'senior|\bsr\b|lead|l[ií]der', title, re.I): lo, hi = lo * 0.7, hi * 0.7
    local = elig == 'Argentina' and not usd and not set(srcs) & REMOTE_SITES and not NEARSHORE.search(company or '') and not re.search(r'latam|latin america|remote', ' '.join(places) + ' ' + title, re.I)
    if local: lo, hi = lo * 0.65, hi * 0.75
    return [int(round(lo, -2)), int(round(hi, -2)), 2 if local else 1]


def folder(url):
    """The address without its last part. Two postings of one board have the same folder.
    Some companies show two boards at one address and name the board after the question mark, so that name stays.
    Greenhouse shows one board at two addresses, so both count as one."""
    url = url.replace('//job-boards.greenhouse.io/', '//boards.greenhouse.io/')
    board = re.search(r'[?&](board=[^&#]+)', url)
    return url.split('?')[0].rstrip('/').rsplit('/', 1)[0] + ('?' + board[1] if board else '')


def link_id(url):
    """A short mark for one posting. A long number in the address names it, however the rest of the address is written."""
    number = re.findall(r'\d{7,}', url)
    return hashlib.md5((number[-1] if number else url).encode()).hexdigest()[:8]
