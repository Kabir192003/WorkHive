// Demo listings: the seed gave most roles one shared template sentence.
// This writes a specific, varied description from the role's own fields instead,
// so no two cards read the same. Real listings with their own copy are left alone.
const TEMPLATE = /initiatives central to the company/i;

const SCOPE = {
    Design: ['Own the end-to-end experience for {area}, from research synthesis to shipped screens.', 'Redesign {area} with a small product trio, testing with customers every sprint.', 'Take {area} from a set of legacy screens to one coherent, accessible flow.'],
    Engineering: ['Build and run {area}, with on-call shared across a team of six.', 'Lead the migration of {area} off a legacy monolith over the next two quarters.', 'Ship {area} features weekly, with a strong review and testing culture.'],
    Data: ['Model and report on {area}, turning messy sources into numbers leaders trust.', 'Own the pipelines behind {area}, from ingestion to the dashboards execs read.', 'Answer the hard questions about {area} with experiments and clear write-ups.'],
    Finance: ['Run month-end and forecasting for {area}, partnering closely with operations.', 'Own budgeting and variance analysis for {area} across three markets.', 'Strengthen controls and reporting for {area} ahead of an audit cycle.'],
    HR: ['Shape hiring and onboarding for {area}, a team growing by 40% this year.', 'Partner with leaders across {area} on performance, pay and retention.', 'Rebuild the people processes behind {area}, starting with onboarding.'],
    Legal: ['Advise on contracts and regulatory risk for {area} across the GCC.', 'Own commercial agreements for {area}, from first draft to signature.', 'Lead compliance reviews for {area} as the business enters a new market.'],
    Sales: ['Grow {area} with a named book of enterprise accounts in the region.', 'Open new accounts for {area}, with a clear territory and quota.', 'Lead renewals and expansion for {area} with a team of four.'],
    'Customer Success': ['Look after a portfolio of {area} customers from onboarding to renewal.', 'Cut churn in {area} by fixing the moments customers get stuck.', 'Run onboarding for new {area} accounts and feed what you learn to product.'],
    Operations: ['Keep {area} running smoothly across sites, with a focus on cost and quality.', 'Redesign the processes behind {area} to remove manual hand-offs.', 'Own day-to-day delivery of {area}, with three team leads reporting to you.'],
    Marketing: ['Plan and run campaigns for {area}, owning budget and results.', 'Build the brand and content programme for {area} in Arabic and English.'],
    Product: ['Own the roadmap for {area}, balancing customer research with commercial goals.', 'Define and ship {area} with a cross-functional squad of eight.'],
    Research: ['Plan and run research on {area}, from interviews to usability studies.'],
};
const AREA = {
    'Retail & Apparel': ['the store-to-online journey', 'loyalty and returns', 'the omnichannel buying experience'],
    Telecommunications: ['self-serve plans and billing', 'the network operations console', 'customer onboarding for new lines'],
    'Financial Services': ['payments and onboarding', 'the SME lending product', 'card and wallet services'],
    Hospitality: ['guest booking and check-in', 'the loyalty programme', 'multi-property operations'],
    Media: ['subscriptions and streaming', 'the advertising platform', 'the content pipeline'],
    default: ['a core customer product', 'the regional business', 'a fast-growing division'],
};
const CLOSER = ['Hybrid, three days on site.', 'Reports to the department head.', 'Visa and relocation support available.', 'Arabic is useful, not required.', 'Small team, high ownership.', 'Clear path to a lead role within two years.'];

const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export function jobBlurb(j) {
    if (!j || (j.blurb && !TEMPLATE.test(j.blurb))) return j?.blurb;
    const h = hash(`${j.id}${j.title}${j.company}`);
    const scopes = SCOPE[j.job_function] || SCOPE.Operations;
    const areas = AREA[j.industry] || AREA.default;
    const first = scopes[h % scopes.length].replace('{area}', areas[(h >> 3) % areas.length]);
    const skills = (j.skills || []).slice(0, 2).join(' and ');
    const mid = skills ? ` Day to day you'll lean on ${skills.toLowerCase()}.` : '';
    return `${first}${mid} ${CLOSER[(h >> 6) % CLOSER.length]}`;
}

// Some demo threads were seeded with a job title where a person's name belongs.
const DEMO_NAMES = ['Layla Mansour', 'Yusuf Al Amiri', 'Priya Nair', 'Hana Khoury', 'Tariq Saleh', 'Meera Pillai'];
export function personName(name, subtitle) {
    if (!name || !name.includes(',')) return { name, subtitle };
    return { name: DEMO_NAMES[hash(name) % DEMO_NAMES.length], subtitle: name.replace(', ', ' · ') + (subtitle ? ` · ${subtitle}` : '') };
}

export const initials = (name) => (name || '?').split(/\s+/).filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
export const avatarTint = (name) => ['#FFE9B8', '#DDEBFF', '#E3F4E9', '#F6E1F0'][String(name || '').length % 4];

// "€58k – €70k · Hybrid" for a job card or header; empty when a listing has neither.
export const payAndMode = (j) => {
    const k = (n) => `€${Math.round(n / 1000)}k`;
    const pay = j?.salary_min && j?.salary_max ? `${k(j.salary_min)} – ${k(j.salary_max)}` : '';
    return [pay, j?.work_mode, j?.job_type && j.job_type !== 'Full-time' ? j.job_type : ''].filter(Boolean).join(' · ');
};
