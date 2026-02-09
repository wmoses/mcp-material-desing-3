import { z } from 'zod';
import { ToolResult } from '../types/index.js';

export const DashboardLayoutSchema = z.object({
  title: z.string().optional(),
  columns: z.number().min(1).max(6).default(3),
  gap: z.string().optional().default('1rem'),
  components: z.array(z.object({ type: z.string(), html: z.string().optional() })).optional(),
});

export type DashboardLayoutOptions = z.infer<typeof DashboardLayoutSchema>;

export async function createDashboardLayout(options: DashboardLayoutOptions): Promise<ToolResult> {
  try {
    const opts = DashboardLayoutSchema.parse(options);

    const { title, columns, gap, components = [] } = opts;

    const gridStyle = `display:grid;grid-template-columns:repeat(${columns},minmax(0,1fr));gap:${gap};`;

    const content = components.map((c, i) => `
      <div class="db-card p-2 bg-surface rounded" data-type="${c.type}">
        ${c.html ?? (`<div class="placeholder text-sm text-muted">${c.type}</div>`) }
      </div>
    `).join('\n');

    const html = `
      <section class="dashboard">
        ${title ? `<h2 class="dashboard-title text-lg font-semibold">${title}</h2>` : ''}
        <div class="dashboard-grid" style="${gridStyle}">
          ${content}
        </div>
      </section>
    `;

    const css = `
      .dashboard-grid .db-card { min-height: 80px; }
    `;

    return { success: true, data: { html, css }, preview: html };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : String(error) };
  }
}
