import { z } from 'zod';
import { ToolResult } from '../types/index.js';

export const KPIOptionsSchema = z.object({
  title: z.string().optional(),
  value: z.union([z.string(), z.number()]),
  delta: z.number().optional(),
  series: z.array(z.number()).optional(),
  unit: z.string().optional(),
  precision: z.number().optional().default(0),
});

export type KPIOptions = z.infer<typeof KPIOptionsSchema>;

function sparklineSVG(series: number[], width = 120, height = 28) {
  if (!series || series.length === 0) return '';
  const min = Math.min(...series);
  const max = Math.max(...series);
  const range = max - min || 1;
  const step = width / (series.length - 1);

  const points = series
    .map((v, i) => {
      const x = (i * step).toFixed(2);
      const y = (height - ((v - min) / range) * height).toFixed(2);
      return `${x},${y}`;
    })
    .join(' ');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><polyline fill="none" stroke="currentColor" stroke-width="1.5" points="${points}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export async function generateKPI(options: KPIOptions): Promise<ToolResult> {
  try {
    KPIOptionsSchema.parse(options);

    const { title, value, delta, series = [], unit = '', precision = 0 } = options;

    const formattedValue = typeof value === 'number' ? value.toFixed(precision) : value;

    const deltaHtml = typeof delta === 'number' ? `
      <div class="kpi-delta ${delta >= 0 ? 'positive' : 'negative'}">${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta).toFixed(precision)}%</div>` : '';

    const spark = series.length ? sparklineSVG(series) : '';

    const html = `
      <div class="md-kpi p-2 bg-base-100 rounded shadow-sm" role="group" aria-label="KPI ${title || ''}">
        ${title ? `<div class="kpi-title text-sm text-muted">${title}</div>` : ''}
        <div class="kpi-value text-2xl font-semibold">${formattedValue}${unit ? `<span class="kpi-unit text-sm">${unit}</span>` : ''}</div>
        <div class="kpi-meta flex items-center gap-2">
          ${deltaHtml}
          <div class="kpi-spark">${spark}</div>
        </div>
      </div>
    `;

    const css = `
      .md-kpi { color: var(--md-sys-color-on-surface, #111827); }
      .md-kpi .kpi-delta.positive { color: #059669; }
      .md-kpi .kpi-delta.negative { color: #dc2626; }
      .md-kpi .kpi-spark svg { width: 120px; height: 28px; }
    `;

    return {
      success: true,
      data: { html, css },
      preview: html,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}
