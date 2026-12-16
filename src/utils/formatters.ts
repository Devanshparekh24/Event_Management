export function formatInr(amount?: number | string | null): string {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function formatLakhs(amount?: number | string | null): string {
  return `₹${(Number(amount || 0) / 100000).toFixed(2)}L`;
}
