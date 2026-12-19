// Approximate monthly costs in EUR for one person renting a one-bedroom flat, early 2026.
// Rough planning figures, not quotes: the Cost page says so and points to local sources.
const C = (country, currency, rent, utilities, groceries, transport, healthcare, dining, phone) =>
    ({ country, currency, rent, utilities, groceries, transport, healthcare, dining, phone });

export const CITY_COST_DATA = {
    'Dublin, Ireland': C('Ireland', 'EUR', 2100, 190, 360, 110, 90, 300, 25),
    'Cork, Ireland': C('Ireland', 'EUR', 1600, 180, 340, 90, 90, 260, 25),
    'Galway, Ireland': C('Ireland', 'EUR', 1550, 180, 340, 80, 90, 260, 25),
    'Limerick, Ireland': C('Ireland', 'EUR', 1350, 175, 330, 80, 90, 240, 25),
    'Waterford, Ireland': C('Ireland', 'EUR', 1200, 170, 320, 70, 90, 220, 25),
    'Belfast, United Kingdom': C('United Kingdom', 'GBP', 1100, 170, 320, 80, 20, 220, 20),
    'London, United Kingdom': C('United Kingdom', 'GBP', 2700, 200, 380, 190, 20, 380, 20),
    'Amsterdam, Netherlands': C('Netherlands', 'EUR', 2000, 200, 380, 100, 140, 320, 20),
    'Berlin, Germany': C('Germany', 'EUR', 1300, 250, 330, 60, 120, 260, 20),
    'Munich, Germany': C('Germany', 'EUR', 1600, 250, 350, 60, 120, 300, 20),
    'Paris, France': C('France', 'EUR', 1500, 170, 380, 90, 60, 330, 20),
    'Brussels, Belgium': C('Belgium', 'EUR', 1100, 190, 330, 50, 60, 270, 15),
    'Lisbon, Portugal': C('Portugal', 'EUR', 1200, 140, 300, 40, 50, 220, 20),
    'Madrid, Spain': C('Spain', 'EUR', 1150, 140, 290, 55, 50, 230, 15),
    'Barcelona, Spain': C('Spain', 'EUR', 1250, 140, 300, 45, 50, 240, 15),
    'Milan, Italy': C('Italy', 'EUR', 1300, 180, 330, 40, 40, 260, 15),
    'Vienna, Austria': C('Austria', 'EUR', 1100, 190, 320, 30, 60, 260, 15),
    'Zurich, Switzerland': C('Switzerland', 'CHF', 2400, 200, 520, 90, 350, 450, 30),
    'Stockholm, Sweden': C('Sweden', 'SEK', 1400, 90, 350, 95, 20, 300, 15),
    'Copenhagen, Denmark': C('Denmark', 'DKK', 1600, 180, 380, 70, 20, 330, 15),
    'Warsaw, Poland': C('Poland', 'PLN', 900, 180, 250, 25, 40, 180, 10),
    'Kraków, Poland': C('Poland', 'PLN', 800, 170, 240, 25, 40, 160, 10),
    'Prague, Czechia': C('Czechia', 'CZK', 1000, 200, 260, 25, 40, 180, 10),
    'Bengaluru, India': C('India', 'INR', 300, 50, 150, 40, 40, 100, 10),
    'Mumbai, India': C('India', 'INR', 450, 60, 170, 40, 40, 120, 10),
    'Delhi, India': C('India', 'INR', 350, 55, 160, 40, 40, 110, 10),
    'Hyderabad, India': C('India', 'INR', 280, 50, 140, 35, 35, 90, 10),
    'São Paulo, Brazil': C('Brazil', 'BRL', 600, 80, 220, 50, 70, 150, 15),
};

export const IRISH_CITIES = Object.keys(CITY_COST_DATA).filter((c) => c.endsWith(', Ireland'));

// Approximate rates against the euro, for display only.
export const CURRENCY_FX = {
    EUR: { symbol: '€', rate: 1 },
    GBP: { symbol: '£', rate: 0.85 },
    USD: { symbol: '$', rate: 1.08 },
    CHF: { symbol: 'CHF ', rate: 0.95 },
    SEK: { symbol: 'SEK ', rate: 11.3 },
    DKK: { symbol: 'DKK ', rate: 7.46 },
    PLN: { symbol: 'PLN ', rate: 4.3 },
    CZK: { symbol: 'CZK ', rate: 25 },
    INR: { symbol: '₹', rate: 90 },
    BRL: { symbol: 'R$', rate: 5.9 },
};

export const ROW_DEFS = [
    { key: 'rent', label: 'Rent, one-bedroom flat' },
    { key: 'utilities', label: 'Energy, bins and internet' },
    { key: 'groceries', label: 'Groceries' },
    { key: 'transport', label: 'Public transport' },
    { key: 'healthcare', label: 'Health insurance' },
    { key: 'dining', label: 'Eating out and leisure' },
    { key: 'phone', label: 'Mobile phone' },
];

export const fmtMoney = (eurValue, currencyCode) => {
    const fx = CURRENCY_FX[currencyCode] || CURRENCY_FX.EUR;
    const v = Math.round(eurValue * fx.rate);
    return fx.symbol + v.toLocaleString('en-IE');
};

const pct = (a, b) => (a === 0 ? '–' : (((b - a) / a) * 100 >= 0 ? '+' : '') + Math.round(((b - a) / a) * 100) + '%');

export function costCompare(fromCity, toCity, currencyCode) {
    const from = CITY_COST_DATA[fromCity] || CITY_COST_DATA['Bengaluru, India'];
    const to = CITY_COST_DATA[toCity] || CITY_COST_DATA['Dublin, Ireland'];
    const rows = ROW_DEFS.map((rd) => ({
        label: rd.label,
        a: fmtMoney(from[rd.key], currencyCode),
        b: fmtMoney(to[rd.key], currencyCode),
        delta: pct(from[rd.key], to[rd.key]),
        deltaUp: to[rd.key] >= from[rd.key],
    }));
    const fromTotal = ROW_DEFS.reduce((s, rd) => s + from[rd.key], 0);
    const toTotal = ROW_DEFS.reduce((s, rd) => s + to[rd.key], 0);
    return {
        rows,
        fromTotal: fmtMoney(fromTotal, currencyCode),
        toTotal: fmtMoney(toTotal, currencyCode),
        deltaPct: pct(fromTotal, toTotal),
        deltaUp: toTotal >= fromTotal,
        // Gross pay that leaves these costs as roughly 70% of take-home (Irish tax and USC taken as about 30%).
        salaryToMatch: fmtMoney(Math.round((toTotal * 12) / 0.7 / 0.7 / 1000) * 1000, currencyCode),
    };
}
