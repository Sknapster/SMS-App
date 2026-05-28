export function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diffSec = (Date.now() - d.getTime()) / 1000;
  if (diffSec < 60) return 'now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  if (diffSec < 86400 * 7) return `${Math.floor(diffSec / 86400)}d`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatINR(n: number): string {
  // Indian comma grouping (1,23,456.78)
  const [intPart, frac = ''] = n.toFixed(2).split('.');
  const last3 = intPart.slice(-3);
  const rest = intPart.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  return `₹${grouped}${frac ? '.' + frac : ''}`;
}

export function daysUntil(iso: string, retentionDays = 30): number {
  const created = new Date(iso).getTime();
  const expires = created + retentionDays * 86_400_000;
  return Math.max(0, Math.ceil((expires - Date.now()) / 86_400_000));
}

export function isExpired(iso: string, retentionDays = 30): boolean {
  return daysUntil(iso, retentionDays) === 0;
}
