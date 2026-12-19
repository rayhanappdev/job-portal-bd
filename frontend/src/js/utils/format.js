/** Formatting helpers: BDT salary, dates, relative time, escaping. */
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const bdt = (n) => '৳' + Number(n || 0).toLocaleString('en-IN');

export function salaryRange(job) {
  if (!job.salaryMin && !job.salaryMax) return 'Negotiable';
  if (job.salaryMin && job.salaryMax) return `${bdt(job.salaryMin)} – ${bdt(job.salaryMax)}`;
  return bdt(job.salaryMax || job.salaryMin);
}
export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB',
  { day: 'numeric', month: 'short', year: 'numeric' });

export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? '1 month ago' : `${months} months ago`;
}
export function daysLeft(iso) {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
  if (days < 0) return 'Deadline passed';
  if (days === 0) return 'Last day to apply';
  return `${days} day${days === 1 ? '' : 's'} left`;
}
export const titleCase = (s) => String(s || '').replace(/-/g, ' ')
  .replace(/\b\w/g, (c) => c.toUpperCase());
export const initials = (name) => String(name || '?').split(/\s+/)
  .slice(0, 2).map((w) => w[0]).join('').toUpperCase();
