import { fmtMoney } from './costData';

const hashStr = (str) => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); };

// Approximate base salaries for Irish tech roles, in EUR. An estimate from level and
// role family, not reported pay: the page says so.
export const SENIORITY_BANDS = [
    { label: 'Graduate (0–1 yrs)', base: 36000 },
    { label: 'Junior (1–3 yrs)', base: 45000 },
    { label: 'Mid-level (3–5 yrs)', base: 60000 },
    { label: 'Senior (5–8 yrs)', base: 80000 },
    { label: 'Lead / Staff (8+ yrs)', base: 100000 },
    { label: 'Principal / Manager', base: 115000 },
    { label: 'Head of / Director', base: 140000 },
];

const FAMILY = [
    [/(machine learning|ml |ai |data scien)/i, 1.1], [/(security|cyber|cloud|devops|sre|platform|architect)/i, 1.06],
    [/(engineer|developer)/i, 1.0], [/(product manager)/i, 1.02], [/(design|ux|ui|research)/i, 0.92],
    [/(analyst|qa|test|scrum|project|support|administrator)/i, 0.85],
];
const familyFactor = (title) => (FAMILY.find(([re]) => re.test(title || '')) || [null, 0.95])[1];
const regionFactor = (company) => (/(cork|galway|limerick|waterford|athlone)/i.test(company || '') ? 0.92 : 1);

export function salaryEstimate(companyName, title, seniorityLabel, currencyCode) {
    const band = SENIORITY_BANDS.find((b) => b.label === seniorityLabel) || SENIORITY_BANDS[2];
    const seed = hashStr((companyName || '') + '|' + (title || '') + '|' + seniorityLabel);
    const f = familyFactor(title) * regionFactor(companyName);
    const median = Math.round((band.base * f * (0.96 + (seed % 9) / 100)) / 1000) * 1000;
    const spread = 0.12;
    return {
        medianLabel: fmtMoney(median, currencyCode),
        rangeLabel: `${fmtMoney(Math.round(median * (1 - spread) / 1000) * 1000, currencyCode)} – ${fmtMoney(Math.round(median * (1 + spread) / 1000) * 1000, currencyCode)}`,
        bands: SENIORITY_BANDS.map((b, i) => ({
            label: b.label,
            current: b.label === seniorityLabel,
            medianLabel: fmtMoney(Math.round((b.base * f) / 1000) * 1000, currencyCode),
            pct: 6 + i * 14,
        })),
    };
}
