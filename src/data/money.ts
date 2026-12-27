/** Rounds to cents, so money comparisons don't trip on floating point. */
export const cents = (amount: string | number): number => Math.round(Number(amount) * 100);

/** Formats cents the way the theme and checkout show USD prices: $1,025.00. */
export const formatUsd = (amountInCents: number): string =>
  (amountInCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Matches a price exactly, with or without a trailing currency code ("$19.90" or "$19.90 USD"). */
export const priceText = (amountInCents: number): RegExp => new RegExp(`^${escapeRegExp(formatUsd(amountInCents))}(\\s+[A-Z]{3})?$`);

export { escapeRegExp };
