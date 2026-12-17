const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });
const dateTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

// Postgres decimals arrive as strings.
export const formatCurrency = (amount: number | string | null) => currency.format(Number(amount ?? 0));

export const formatDateTime = (date: string) => dateTime.format(new Date(date));

export const formatDuration = (minutes: number) =>
    minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
