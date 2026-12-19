import { CITY_COST_DATA, fmtMoney } from './costData';

const EEA = new Set(['Ireland', 'United Kingdom', 'Netherlands', 'Germany', 'France', 'Belgium', 'Portugal', 'Spain', 'Italy', 'Austria', 'Switzerland', 'Sweden', 'Denmark', 'Poland', 'Czechia']);

// One-off costs of moving, for one person, in EUR. Irish permit and registration fees are
// the published ones (Critical Skills Employment Permit €1,000, IRP card €300); the rest are
// rough planning figures derived from the destination's rent.
export function relocationEstimate(fromCity, toCity, currencyCode) {
    const from = CITY_COST_DATA[fromCity] || CITY_COST_DATA['Bengaluru, India'];
    const to = CITY_COST_DATA[toCity] || CITY_COST_DATA['Dublin, Ireland'];
    const needsPermit = !EEA.has(from.country) && to.country === 'Ireland';
    const longHaul = !EEA.has(from.country);
    const rows = [
        { label: 'Flight, one way', amount: longHaul ? 700 : 150, employerNote: 'Sometimes employer-paid' },
        { label: 'Shipping your belongings', amount: longHaul ? 900 : 350, employerNote: 'Sometimes employer-paid, capped' },
        { label: needsPermit ? 'Employment permit (Critical Skills)' : 'Employment permit', amount: needsPermit ? 1000 : 0, employerNote: needsPermit ? 'Often employer-paid' : 'Not needed for EU/EEA citizens' },
        { label: needsPermit ? 'IRP registration card' : 'Residence registration', amount: needsPermit ? 300 : 0, employerNote: needsPermit ? 'Usually paid by you' : 'Free or minor fee' },
        { label: 'Rent deposit (one month)', amount: to.rent, employerNote: 'Paid by you' },
        { label: 'First month of rent, in advance', amount: to.rent, employerNote: 'Paid by you' },
        { label: 'Temporary stay, first two weeks', amount: Math.round(to.rent * 0.6), employerNote: 'Sometimes employer-paid' },
        { label: 'Bedding, kitchen and setup', amount: 500, employerNote: 'Paid by you' },
    ].map((r) => ({ ...r, a: fmtMoney(r.amount, currencyCode), employerPaid: /Often/.test(r.employerNote) }));
    const total = rows.reduce((s, r) => s + r.amount, 0);
    const covered = rows.filter((r) => r.employerPaid).reduce((s, r) => s + r.amount, 0);
    return { rows, totalLabel: fmtMoney(total, currencyCode), employerCoveredLabel: fmtMoney(covered, currencyCode), leftWithYouLabel: fmtMoney(total - covered, currencyCode) };
}
