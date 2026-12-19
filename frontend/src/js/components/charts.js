/** CSS bar charts for dashboards (no chart library needed). */
import { esc, titleCase } from '../utils/format.js';

export function barChart(series, valueKey = 'applications') {
  const max = Math.max(1, ...series.map((d) => d[valueKey] || 0));
  return `<div class="bar-chart">${series.map((d) => `
    <div class="bar-col">
      <span class="bar-value">${d[valueKey] || 0}</span>
      <div class="bar" style="height:${Math.max(3, ((d[valueKey] || 0) / max) * 130)}px"></div>
      <span class="bar-label">${esc(String(d.date || '').slice(5))}</span>
    </div>`).join('')}</div>`;
}
export function hBarChart(counts) {
  const entries = Object.entries(counts || {}).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return '<p class="muted">No data yet.</p>';
  const max = Math.max(1, ...entries.map(([, v]) => v));
  return entries.map(([label, value]) => `
    <div class="hbar-row">
      <span>${esc(titleCase(label))}</span>
      <div class="hbar-track"><div class="hbar-fill" style="width:${(value / max) * 100}%"></div></div>
      <strong>${value}</strong>
    </div>`).join('');
}
export const statCard = (value, label) =>
  `<div class="stat-card"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`;
