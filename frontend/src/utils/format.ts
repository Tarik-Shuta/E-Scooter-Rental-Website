const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });

// Postgres decimals arrive as strings.
export const formatCurrency = (amount: number | string | null) => currency.format(Number(amount ?? 0));
