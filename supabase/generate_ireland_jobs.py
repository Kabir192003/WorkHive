"""Generate Work Hive's Ireland and Europe company and job seed (fictional companies).

python3 supabase/generate_ireland_jobs.py  ->  supabase/seed-ireland/*.sql
Deterministic: the same run always produces the same SQL.
"""
import os, random

random.seed(20261219)
OUT = os.path.join(os.path.dirname(__file__), 'seed-ireland')
os.makedirs(OUT, exist_ok=True)
q = lambda s: "'" + str(s).replace("'", "''") + "'"
arr = lambda xs: 'array[' + ', '.join(q(x) for x in xs) + ']::text[]'

# ---------------------------------------------------------------- companies
PREFIX = ['Liffey', 'Corrib', 'Slaney', 'Boyne', 'Barrow', 'Suir', 'Moy', 'Lagan', 'Erne', 'Foyle', 'Burren', 'Wicklow', 'Howth', 'Kinsale',
          'Connemara', 'Ardmore', 'Glendalough', 'Skellig', 'Tara', 'Clonmel', 'Dalkey', 'Bantry', 'Achill', 'Inishmore', 'Carlingford',
          'Copper', 'Harbour', 'Kestrel', 'Fern', 'Lumen', 'Quay', 'Granite', 'Atlantic', 'Northlight', 'Halfpenny', 'Saltmarsh', 'Larch', 'Oakmere',
          'Brightwater', 'Silverstrand', 'Bluestack', 'Greystones', 'Ivy', 'Kelp', 'Puffin', 'Heron', 'Curlew', 'Hazel', 'Rowan', 'Willow']
SUFFIX = ['Labs', 'Systems', 'Software', 'Analytics', 'Digital', 'Cloud', 'Health', 'Pay', 'Data', 'Security', 'Robotics', 'Networks', 'Studio',
          'Technologies', 'Logic', 'Works', 'Bank', 'Games', 'Energy', 'Mobility', 'Insights', 'Platforms', 'Bio', 'Learning', 'Retail Tech']
SECTORS = [
    ('Software & SaaS', 'Software', 0.22), ('Financial Services', 'Fintech', 0.14), ('Cybersecurity', 'Security', 0.07),
    ('Health & MedTech', 'MedTech', 0.08), ('Telecommunications', 'Telecom', 0.05), ('E-commerce & Retail', 'Retail', 0.06),
    ('Gaming & Media', 'Games', 0.05), ('Energy & Climate', 'Energy', 0.04), ('Consulting & IT Services', 'Consultancy', 0.1),
    ('Semiconductors & Hardware', 'Hardware', 0.05), ('Public Sector & Education', 'Public sector', 0.04), ('Travel & Mobility', 'Mobility', 0.04),
    ('Insurance', 'Insurance', 0.06),
]
CITIES = [('Dublin, Ireland', 0.5), ('Cork, Ireland', 0.13), ('Galway, Ireland', 0.08), ('Limerick, Ireland', 0.06), ('Waterford, Ireland', 0.03),
          ('Athlone, Ireland', 0.02), ('Remote, Ireland', 0.06), ('Belfast, United Kingdom', 0.02), ('Amsterdam, Netherlands', 0.02),
          ('Berlin, Germany', 0.02), ('Lisbon, Portugal', 0.015), ('Barcelona, Spain', 0.015), ('Warsaw, Poland', 0.01), ('Paris, France', 0.01),
          ('Munich, Germany', 0.005), ('Stockholm, Sweden', 0.005)]
SIZES = [('11 – 50', 0.2), ('51 – 200', 0.3), ('201 – 1,000', 0.25), ('1,001 – 5,000', 0.15), ('5,000+', 0.1)]
pick = lambda opts: random.choices([o[0] for o in opts], weights=[o[-1] for o in opts])[0]

ABOUT = {
    'Software': 'builds B2B software used by {n} teams across Europe', 'Fintech': 'runs payments and lending products regulated by the Central Bank of Ireland',
    'Security': 'protects {n} organisations with threat detection and response', 'MedTech': 'makes connected medical devices and the software around them',
    'Telecom': 'operates fibre and mobile networks with a growing enterprise cloud arm', 'Retail': 'sells online across Ireland and the UK, with its own logistics platform',
    'Games': 'develops games and live services played in over 40 countries', 'Energy': 'builds software for renewable generation and smart grids',
    'Consultancy': 'delivers digital transformation projects for Irish and European clients', 'Hardware': 'designs chips and embedded systems for industrial customers',
    'Public sector': 'builds digital services for education and public bodies', 'Mobility': 'runs booking and fleet platforms for travel and transport',
    'Insurance': 'is modernising insurance with its own policy and claims platforms',
}
companies, used = [], set()
while len(companies) < 140:
    name = f'{random.choice(PREFIX)} {random.choice(SUFFIX)}'
    if name in used:
        continue
    used.add(name)
    industry, ctype, _ = random.choices(SECTORS, weights=[s[2] for s in SECTORS])[0]
    loc = pick(CITIES)
    size = pick(SIZES)
    rating = round(random.uniform(3.4, 4.8), 2)
    bucket = '4.5 & up' if rating >= 4.5 else '4.0–4.49' if rating >= 4 else '3.5–3.99' if rating >= 3.5 else 'Below 3.5'
    slug = name.lower().replace(' ', '-').replace('&', 'and')
    about = f'{name} ' + ABOUT[ctype].format(n=random.choice(['2,000', '5,000', '12,000', '40,000'])) + f', with its main office in {loc.split(",")[0]}.'
    companies.append(dict(slug=slug, name=name, industry=industry, ctype=ctype, loc=loc, size=size, rating=rating, bucket=bucket, about=about))

# ---------------------------------------------------------------- roles
# family: (function, titles, skills pool, what the work is, responsibilities pool)
FAMILIES = {
    'frontend': ('Engineering', ['Frontend Engineer', 'Frontend Developer', 'React Developer', 'UI Engineer'],
                 ['React', 'TypeScript', 'Next.js', 'CSS', 'Accessibility', 'Testing Library', 'Vite', 'GraphQL'],
                 'the web app customers use every day', ['Build accessible, fast interfaces in React and TypeScript', 'Work with design to turn prototypes into shipped features', 'Keep performance budgets and Core Web Vitals healthy', 'Write tests that catch regressions before release']),
    'backend': ('Engineering', ['Backend Engineer', 'Software Engineer, Backend', 'Java Developer', 'Python Developer', 'Go Engineer', '.NET Developer', 'Node.js Developer'],
                ['Java', 'Python', 'Go', 'C#', 'Node.js', 'PostgreSQL', 'Kafka', 'REST APIs', 'AWS', 'Microservices'],
                'the APIs and services behind the product', ['Design and build reliable services and APIs', 'Own a service end to end, from design to on-call', 'Improve data models and query performance', 'Review code and raise the bar on testing']),
    'fullstack': ('Engineering', ['Full Stack Engineer', 'Full Stack Developer', 'Software Engineer'],
                  ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'AWS', 'Docker', 'CI/CD'],
                  'features from database to interface', ['Ship features across the stack, from schema to UI', 'Pair with product and design on scope', 'Keep the codebase healthy as it grows', 'Help run releases and fix production issues']),
    'mobile': ('Engineering', ['iOS Engineer', 'Android Engineer', 'Mobile Developer', 'React Native Developer', 'Flutter Developer'],
               ['Swift', 'SwiftUI', 'Kotlin', 'Jetpack Compose', 'React Native', 'Flutter', 'Mobile CI'],
               'the mobile apps', ['Build and release features for iOS and Android', 'Keep crash rates low and app start fast', 'Work with design on native patterns', 'Automate builds and store releases']),
    'devops': ('Infrastructure', ['DevOps Engineer', 'Site Reliability Engineer', 'Platform Engineer', 'Cloud Engineer', 'Infrastructure Engineer'],
               ['AWS', 'Azure', 'GCP', 'Kubernetes', 'Terraform', 'Docker', 'Linux', 'Prometheus', 'CI/CD'],
               'the cloud platform every team deploys to', ['Run and improve the cloud platform and CI/CD', 'Define SLOs and lead incident reviews', 'Automate infrastructure with Terraform', 'Reduce cloud cost without hurting reliability']),
    'data_eng': ('Data', ['Data Engineer', 'Analytics Engineer', 'Big Data Engineer'],
                 ['SQL', 'Python', 'dbt', 'Spark', 'Airflow', 'Snowflake', 'BigQuery', 'Kafka'],
                 'the data platform and pipelines', ['Build reliable pipelines and data models', 'Own data quality checks and lineage', 'Make trusted data easy for analysts to use', 'Optimise warehouse cost and performance']),
    'data_sci': ('Data', ['Data Scientist', 'Machine Learning Engineer', 'AI Engineer', 'Applied Scientist', 'MLOps Engineer'],
                 ['Python', 'PyTorch', 'scikit-learn', 'SQL', 'LLMs', 'Experimentation', 'MLOps', 'Statistics'],
                 'models that power product decisions', ['Build and deploy models that move product metrics', 'Design experiments and read results honestly', 'Take models from notebook to production', 'Explain findings to non-technical teams']),
    'analyst': ('Data', ['Data Analyst', 'BI Analyst', 'Product Analyst', 'Business Intelligence Developer', 'Reporting Analyst'],
                ['SQL', 'Power BI', 'Tableau', 'Looker', 'Excel', 'Python', 'Google Analytics'],
                'reporting and analysis across the business', ['Build dashboards people actually use', 'Answer business questions with clear analysis', 'Define metrics and keep them consistent', 'Work with data engineering on new sources']),
    'qa': ('Quality', ['QA Engineer', 'Test Automation Engineer', 'Software Developer in Test', 'QA Analyst'],
           ['Playwright', 'Cypress', 'Selenium', 'API testing', 'Test strategy', 'JavaScript', 'Java'],
           'quality across releases', ['Build and maintain automated test suites', 'Shape the test strategy with engineers', 'Investigate and triage defects', 'Keep the release pipeline green']),
    'security': ('Security', ['Security Engineer', 'Cyber Security Analyst', 'SOC Analyst', 'Application Security Engineer', 'Cloud Security Engineer', 'Penetration Tester'],
                 ['SIEM', 'Threat modelling', 'AWS security', 'OWASP', 'Incident response', 'ISO 27001', 'Python'],
                 'security across products and infrastructure', ['Detect, investigate and respond to threats', 'Run threat models with product teams', 'Harden cloud and application security', 'Support audits such as ISO 27001 and SOC 2']),
    'network': ('Infrastructure', ['Network Engineer', 'Systems Administrator', 'Systems Engineer', 'Database Administrator', 'Linux Administrator'],
                ['Cisco', 'Networking', 'Linux', 'Windows Server', 'Active Directory', 'PostgreSQL', 'SQL Server', 'Scripting'],
                'core infrastructure and systems', ['Keep networks, servers and databases healthy', 'Plan upgrades and capacity', 'Automate routine administration', 'Support incident response and recovery']),
    'support': ('IT Support', ['IT Support Analyst', 'Service Desk Analyst', 'Desktop Support Engineer', 'IT Operations Analyst', 'Technical Support Engineer'],
                ['ITIL', 'Microsoft 365', 'Intune', 'Jira Service Management', 'Windows', 'macOS', 'Customer service'],
                'IT for colleagues across the company', ['Resolve tickets quickly and clearly', 'Set up devices and accounts for new joiners', 'Write knowledge base articles', 'Spot recurring issues and fix root causes']),
    'design': ('Design', ['Product Designer', 'UX Designer', 'UI Designer', 'UX/UI Designer', 'Interaction Designer', 'Content Designer'],
               ['Figma', 'Prototyping', 'Design systems', 'User research', 'Accessibility', 'Interaction design', 'Usability testing'],
               'the product experience', ['Design flows and interfaces from problem to shipped feature', 'Test with users and iterate on evidence', 'Contribute to the design system', 'Work closely with product and engineering']),
    'research': ('Design', ['UX Researcher', 'User Researcher', 'Design Researcher'],
                 ['Interviews', 'Usability testing', 'Surveys', 'Synthesis', 'Mixed methods', 'Dovetail'],
                 'research that shapes product decisions', ['Plan and run interviews and usability studies', 'Turn findings into clear decisions', 'Build a research repository teams use', 'Coach others to run lightweight research']),
    'product': ('Product', ['Product Manager', 'Product Owner', 'Technical Product Manager', 'Growth Product Manager'],
                ['Roadmapping', 'Discovery', 'Agile', 'Analytics', 'Stakeholder management', 'Jira', 'A/B testing'],
                'a product area and its roadmap', ['Own the roadmap for a product area', 'Run discovery with design and engineering', 'Define success metrics and report on them', 'Make clear trade-offs with stakeholders']),
    'project': ('Project Management', ['Project Manager', 'IT Project Manager', 'Technical Project Manager', 'Programme Manager', 'Delivery Manager', 'PMO Analyst'],
                ['PRINCE2', 'PMP', 'Agile', 'Risk management', 'Budgeting', 'Jira', 'MS Project', 'Stakeholder management'],
                'delivery of technology projects', ['Plan and run projects from kick-off to delivery', 'Manage scope, risk, budget and dependencies', 'Keep stakeholders informed with honest reporting', 'Remove blockers for delivery teams']),
    'agile': ('Project Management', ['Scrum Master', 'Agile Coach', 'Agile Delivery Lead'],
              ['Scrum', 'Kanban', 'SAFe', 'Facilitation', 'Jira', 'Coaching'],
              'ways of working across teams', ['Facilitate planning, reviews and retrospectives', 'Coach teams to improve flow', 'Make delivery data visible', 'Help leaders remove systemic blockers']),
    'ba': ('Business Analysis', ['Business Analyst', 'IT Business Analyst', 'Systems Analyst', 'Business Systems Analyst'],
           ['Requirements', 'Process mapping', 'SQL', 'User stories', 'BPMN', 'Stakeholder management'],
           'requirements for new systems', ['Gather and write clear requirements', 'Map current and future processes', 'Bridge business teams and engineers', 'Support testing and rollout']),
    'architect': ('Engineering', ['Solutions Architect', 'Software Architect', 'Enterprise Architect', 'Cloud Architect', 'Data Architect'],
                  ['System design', 'AWS', 'Azure', 'Integration', 'Security', 'TOGAF', 'Event-driven architecture'],
                  'architecture across systems', ['Set technical direction for major systems', 'Review designs and guide trade-offs', 'Work with clients or teams on solutions', 'Keep architecture documented and current']),
    'embedded': ('Engineering', ['Embedded Software Engineer', 'Firmware Engineer', 'FPGA Engineer', 'Hardware Engineer'],
                 ['C', 'C++', 'RTOS', 'Embedded Linux', 'Verilog', 'Python', 'Hardware debugging'],
                 'firmware and embedded systems', ['Write firmware for connected devices', 'Debug hardware and software together', 'Work with hardware teams on bring-up', 'Write tests that run on real devices']),
    'games': ('Engineering', ['Game Developer', 'Gameplay Programmer', 'Unity Developer', 'Unreal Engine Developer', 'Tools Programmer'],
              ['C++', 'C#', 'Unity', 'Unreal Engine', 'Gameplay systems', 'Performance'],
              'gameplay and tools', ['Build gameplay systems and tools', 'Profile and optimise performance', 'Work closely with designers and artists', 'Ship updates to live games']),
    'enterprise': ('Engineering', ['Salesforce Developer', 'SAP Consultant', 'Dynamics 365 Developer', 'ServiceNow Developer', 'ERP Consultant'],
                   ['Salesforce', 'Apex', 'SAP', 'Dynamics 365', 'ServiceNow', 'Integration', 'Workflow automation'],
                   'enterprise platforms', ['Configure and extend enterprise platforms', 'Build integrations with other systems', 'Work with business teams on requirements', 'Support upgrades and releases']),
    'writing': ('Product', ['Technical Writer', 'Developer Advocate', 'Documentation Engineer'],
                ['Docs-as-code', 'Markdown', 'APIs', 'Writing', 'Developer experience'],
                'documentation and developer experience', ['Write clear guides and API references', 'Work with engineers to keep docs current', 'Talk to developers about what is missing', 'Measure and improve docs quality']),
    'sales_eng': ('Sales Engineering', ['Solutions Engineer', 'Sales Engineer', 'Technical Account Manager', 'Customer Success Engineer', 'Implementation Consultant'],
                  ['Demos', 'APIs', 'SaaS', 'Integration', 'Customer communication', 'CRM'],
                  'technical work with customers', ['Lead technical demos and proofs of concept', 'Guide customers through implementation', 'Feed customer needs back to product', 'Build lasting technical relationships']),
    'other': ('Business', ['Technical Recruiter', 'IT Procurement Specialist', 'Marketing Technologist', 'Finance Systems Analyst', 'People Operations Partner'],
              ['Recruitment', 'Procurement', 'Marketing automation', 'Finance systems', 'HR systems', 'Stakeholder management'],
              'the teams that keep a tech company running', ['Support a growing tech organisation', 'Improve tools and processes', 'Work closely with technical teams', 'Report clearly on outcomes']),
}
WEIGHTS = {'frontend': 7, 'backend': 10, 'fullstack': 8, 'mobile': 4, 'devops': 7, 'data_eng': 5, 'data_sci': 5, 'analyst': 5, 'qa': 4, 'security': 5,
           'network': 3, 'support': 4, 'design': 5, 'research': 2, 'product': 5, 'project': 6, 'agile': 2, 'ba': 3, 'architect': 3, 'embedded': 2,
           'games': 2, 'enterprise': 2, 'writing': 1, 'sales_eng': 2, 'other': 2}

# level: (title prefix rule, seniority facet, experience facet, salary EUR range, weight)
LEVELS = [
    ('Graduate', 'Graduate (0–1 yrs)', '0–1 years', (32000, 40000), 8),
    ('Junior', 'Junior (1–3 yrs)', '1–3 years', (38000, 50000), 14),
    ('', 'Mid-level (3–5 yrs)', '3–5 years', (50000, 68000), 22),
    ('Senior', 'Senior (5–8 yrs)', '5–8 years', (68000, 92000), 24),
    ('Lead', 'Lead / Staff (8+ yrs)', '8+ years', (88000, 118000), 12),
    ('Principal', 'Principal / Manager', '10+ years', (105000, 135000), 8),
    ('Head of', 'Head of / Director', '12+ years', (125000, 170000), 6),
    ('Director', 'Head of / Director', '15+ years', (140000, 190000), 3),
]
MANAGER_TITLE = {'Engineering': 'Engineering Manager', 'Data': 'Data Manager', 'Design': 'Design Manager', 'Product': 'Group Product Manager',
                 'Project Management': 'PMO Manager', 'Infrastructure': 'Infrastructure Manager', 'Security': 'Security Manager', 'Quality': 'QA Manager',
                 'IT Support': 'IT Service Manager', 'Business Analysis': 'Business Analysis Manager', 'Sales Engineering': 'Solutions Engineering Manager', 'Business': 'Operations Manager'}
HEAD = {'Engineering': 'Engineering', 'Data': 'Data', 'Design': 'Design', 'Product': 'Product', 'Project Management': 'Delivery', 'Infrastructure': 'Infrastructure',
        'Security': 'Security', 'Quality': 'Quality Engineering', 'IT Support': 'IT', 'Business Analysis': 'Business Analysis', 'Sales Engineering': 'Solutions', 'Business': 'Operations'}

def title_for(level, fam):
    func, titles = FAMILIES[fam][0], FAMILIES[fam][1]
    base = random.choice(titles)
    pre = level[0]
    if pre == 'Graduate':
        return f'Graduate {base}' if 'Manager' not in base else f'Graduate {func} Analyst'
    if pre == 'Junior':
        return f'Junior {base}' if 'Manager' not in base and 'Head' not in base else f'Associate {base}'
    if pre == '':
        return base
    if pre in ('Senior', 'Lead'):
        return f'{pre} {base}'
    if pre == 'Principal':
        return random.choice([f'Principal {base}', MANAGER_TITLE[func], f'Staff {base}'])
    if pre == 'Head of':
        return f'Head of {HEAD[func]}'
    return random.choice([f'Director of {HEAD[func]}', f'VP of {HEAD[func]}' if random.random() < 0.3 else f'Director of {HEAD[func]}'])

REQ = {
    'Graduate': ['A degree in computing, engineering or a related field, or equivalent projects', 'Curiosity and the habit of asking good questions', 'Some hands-on experience from college, internships or side projects'],
    'Junior': ['1 to 3 years of professional experience', 'Solid fundamentals and a willingness to learn fast', 'Comfortable taking feedback in code or design review'],
    '': ['3 to 5 years of relevant experience', 'You can own a piece of work from start to finish', 'Clear written and spoken communication'],
    'Senior': ['5+ years of relevant experience', 'You have shipped and supported work in production', 'You mentor others and raise the bar for the team'],
    'Lead': ['8+ years of experience, including leading others', 'You set direction for a team or area', 'You make trade-offs clear to non-specialists'],
    'Principal': ['10+ years of experience', 'Track record of leading people or cross-team initiatives', 'Strong judgement on technical and organisational trade-offs'],
    'Head of': ['12+ years of experience, with several years managing managers', 'You have built and grown teams', 'You can represent the function at leadership level'],
    'Director': ['15+ years of experience and senior leadership roles', 'Experience owning budget and strategy', 'You build organisations people want to join'],
}
WORK_MODE = [('Hybrid', 0.55), ('On-site', 0.2), ('Remote', 0.25)]
JOB_TYPE = [('Full-time', 0.86), ('Contract', 0.09), ('Part-time', 0.02), ('Internship', 0.03)]
RELOC = [('Critical Skills permit sponsored', 0.3), ('EU/EEA right to work required', 0.45), ('Stamp 1G and Stamp 4 welcome', 0.25)]
OPENERS = ['Join {co} to work on {what}.', '{co} is hiring to grow {what}.', 'At {co}, you will own part of {what}.', 'Help {co} grow {what}.']
EXTRAS = ['The team is {n} people and ships every week.', 'You will report to the {lead}.', 'Expect a mix of new builds and improving what already works.',
          'Training budget and conference time are part of the role.', 'The team works across Ireland and mainland Europe.', 'Flexible hours and a quiet-time policy for deep work.']

N = 1100
jobs = []
fams = list(WEIGHTS)
for i in range(N):
    fam = random.choices(fams, weights=[WEIGHTS[f] for f in fams])[0]
    level = random.choices(LEVELS, weights=[l[4] for l in LEVELS])[0]
    co = random.choice(companies)
    func, _, pool, what, resp = FAMILIES[fam]
    title = title_for(level, fam)
    loc = co['loc'] if random.random() < 0.75 else pick(CITIES)
    mode = 'Remote' if loc.startswith('Remote') else pick(WORK_MODE)
    jtype = 'Internship' if level[0] == 'Graduate' and random.random() < 0.25 else pick(JOB_TYPE[:3])
    lo, hi = level[3]
    adj = 0.9 if not loc.startswith(('Dublin', 'Remote', 'Amsterdam', 'Munich', 'Stockholm', 'Paris')) else 1.0
    smin = int(round(lo * adj * random.uniform(0.95, 1.05) / 1000) * 1000)
    smax = int(round(hi * adj * random.uniform(0.95, 1.05) / 1000) * 1000)
    if jtype == 'Internship':
        smin, smax = 26000, 32000
    days = random.choice([1, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 17, 21, 25, 29, 33, 40])
    posted = 'POSTED TODAY' if days == 0 else f'POSTED {days} DAY{"S" if days > 1 else ""} AGO'
    bucket = 'Last 7 days' if days <= 7 else 'Last 30 days' if days <= 30 else 'Older'
    skills = random.sample(pool, k=min(3, len(pool)))
    lead = 'Head of ' + HEAD[func] if level[0] not in ('Head of', 'Director') else 'CTO'
    blurb = random.choice(OPENERS).format(co=co['name'], what=what) + ' ' + random.choice(EXTRAS).format(n=random.choice([4, 6, 8, 12]), lead=lead) + f' {mode}, based in {loc.split(",")[0]}.'
    responsibilities = random.sample(resp, k=3) + ([f'Lead and grow a team of {random.choice([4, 6, 8, 12, 20])}'] if level[0] in ('Principal', 'Head of', 'Director') else [])
    requirements = REQ[level[0]] + [f'Experience with {skills[0]} and {skills[1]}']
    jobs.append(dict(slug=co['slug'], title=title, loc=loc, posted=posted, blurb=blurb, skills=skills, jtype=jtype, seniority=level[1], exp=level[2],
                     reloc=pick(RELOC), ctype=co['ctype'], csize=co['size'], bucket=bucket, func=func, industry=co['industry'], rbucket=co['bucket'],
                     resp=responsibilities, req=requirements, smin=smin, smax=smax, mode=mode))

with open(os.path.join(OUT, '01-companies.sql'), 'w') as f:
    f.write('-- Fictional companies for Work Hive (Ireland and Europe).\n')
    for c in companies:
        f.write('insert into companies (slug, name, sector, industry, company_type, location, size, rating, rating_bucket, about) values '
                f"({q(c['slug'])}, {q(c['name'])}, {q((c['industry'] + ' · ' + c['loc']).upper())}, {q(c['industry'])}, {q(c['ctype'])}, {q(c['loc'])}, {q(c['size'])}, {c['rating']}, {q(c['bucket'])}, {q(c['about'])});\n")

COLS = ['title', 'location', 'posted_label', 'blurb', 'skills', 'match_label', 'endorsers_label', 'job_type', 'seniority', 'experience', 'relocation', 'company_type', 'company_size', 'date_bucket', 'job_function', 'industry', 'company_rating_bucket', 'responsibilities', 'requirements', 'salary_min', 'salary_max', 'work_mode']
CHUNK = 275
for n, start in enumerate(range(0, N, CHUNK), 2):
    with open(os.path.join(OUT, f'{n:02d}-jobs.sql'), 'w') as f:
        f.write('insert into jobs (company_id, title, location, posted_label, blurb, skills, match_label, endorsers_label, job_type, seniority, experience, relocation, company_type, company_size, date_bucket, job_function, industry, company_rating_bucket, responsibilities, requirements, salary_min, salary_max, work_mode)\nselect c.id, ' + ', '.join('v.' + c for c in COLS) + ' from (values\n')
        rows = []
        for j in jobs[start:start + CHUNK]:
            rows.append(f"({q(j['slug'])}, {q(j['title'])}, {q(j['loc'])}, {q(j['posted'])}, {q(j['blurb'])}, {arr(j['skills'])}, null, null, {q(j['jtype'])}, {q(j['seniority'])}, {q(j['exp'])}, {q(j['reloc'])}, {q(j['ctype'])}, {q(j['csize'])}, {q(j['bucket'])}, {q(j['func'])}, {q(j['industry'])}, {q(j['rbucket'])}, {arr(j['resp'])}, {arr(j['req'])}, {j['smin']}, {j['smax']}, {q(j['mode'])})")
        f.write(',\n'.join(rows))
        f.write('\n) as v(slug, title, location, posted_label, blurb, skills, match_label, endorsers_label, job_type, seniority, experience, relocation, company_type, company_size, date_bucket, job_function, industry, company_rating_bucket, responsibilities, requirements, salary_min, salary_max, work_mode)\njoin companies c on c.slug = v.slug;\n')

print(len(companies), 'companies,', len(jobs), 'jobs')
from collections import Counter
print(Counter(j['seniority'] for j in jobs))
print(Counter(j['func'] for j in jobs).most_common())
print(Counter(j['loc'].split(',')[0] for j in jobs).most_common(8))

# JSON copies for loading through the API (same data as the SQL files).
import json
with open(os.path.join(OUT, 'companies.json'), 'w') as f:
    json.dump([dict(slug=c['slug'], name=c['name'], sector=(c['industry'] + ' · ' + c['loc']).upper(), industry=c['industry'], company_type=c['ctype'],
                    location=c['loc'], size=c['size'], rating=c['rating'], rating_bucket=c['bucket'], about=c['about']) for c in companies], f)
with open(os.path.join(OUT, 'jobs.json'), 'w') as f:
    json.dump([dict(slug=j['slug'], title=j['title'], location=j['loc'], posted_label=j['posted'], blurb=j['blurb'], skills=j['skills'], job_type=j['jtype'],
                    seniority=j['seniority'], experience=j['exp'], relocation=j['reloc'], company_type=j['ctype'], company_size=j['csize'], date_bucket=j['bucket'],
                    job_function=j['func'], industry=j['industry'], company_rating_bucket=j['rbucket'], responsibilities=j['resp'], requirements=j['req'],
                    salary_min=j['smin'], salary_max=j['smax'], work_mode=j['mode']) for j in jobs], f)
