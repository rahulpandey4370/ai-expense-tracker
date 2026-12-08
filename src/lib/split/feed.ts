// Home feed filters: group, person, date range (inclusive YYYY-MM-DD). Pure, shared by the UI and its check.
import type { ActivityItem } from './types';

export interface FeedFilter { groupId?: string; person?: string; from?: string; to?: string }

export function filterActivity(items: ActivityItem[], f: FeedFilter): ActivityItem[] {
  return items.filter(i =>
    (!f.groupId || i.groupId === f.groupId)
    && (!f.person || i.people.includes(f.person))
    && (!f.from || i.date >= f.from)
    && (!f.to || i.date <= f.to));
}

/** My net across these entries (+ = owed to me). A payment's myImpact is "received/paid back", the opposite sign. */
export const feedNet = (items: ActivityItem[]) =>
  Math.round(items.reduce((s, a) => s + (a.kind === 'settlement' ? -a.myImpact : a.myImpact), 0) * 100) / 100;

/** Months with activity, newest first (YYYY-MM). */
export const feedMonths = (items: ActivityItem[]) => [...new Set(items.map(i => i.date.slice(0, 7)))].sort().reverse();

export function monthRange(ym: string): { from: string; to: string } {
  const [y, m] = ym.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${ym}-01`, to: `${ym}-${String(last).padStart(2, '0')}` };
}

/** One page of a list (default 50); an out-of-range page snaps to the nearest real one. */
export function pageOf<T>(items: T[], page: number, size = 50): { items: T[]; page: number; pages: number } {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(Math.max(0, page), pages - 1);
  return { items: items.slice(p * size, (p + 1) * size), page: p, pages };
}

/** Runs of items sharing a calendar day, in the order given (newest first for the home feed). */
export function groupByDay(items: ActivityItem[]): { day: string; items: ActivityItem[] }[] {
  const out: { day: string; items: ActivityItem[] }[] = [];
  for (const i of items) {
    const last = out[out.length - 1];
    if (last && last.day === i.date) last.items.push(i);
    else out.push({ day: i.date, items: [i] });
  }
  return out;
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** "Today" / "Yesterday" / "Mon, 2 Dec" style label for a YYYY-MM-DD day, Splitwise-activity style. */
export function dayLabel(ymdDate: string, today = ymd(new Date())): string {
  if (ymdDate === today) return 'Today';
  const d = new Date(`${today}T00:00:00`);
  d.setDate(d.getDate() - 1);
  if (ymdDate === ymd(d)) return 'Yesterday';
  return new Date(`${ymdDate}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}
