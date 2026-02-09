import { z } from 'zod';
import { ToolResult } from '../types/index.js';

export const ChartOptionsSchema = z.object({
  chartType: z.enum(['line', 'bar', 'pie']).default('line'),
  labels: z.array(z.string()).optional(),
  datasets: z.array(z.object({ label: z.string().optional(), data: z.array(z.number()) })).optional(),
  width: z.number().optional().default(600),
  height: z.number().optional().default(320),
  id: z.string().optional().default('chart'),
});

export type ChartOptions = z.infer<typeof ChartOptionsSchema>;

function makeCDNSnippet(id: string, config: any) {
  const cfgStr = JSON.stringify(config).replace(/</g, '\\u003c');
  return `
    <canvas id="${id}" width="${config.options?.responsive ? 'auto' : config.options?.width || 600}" height="${config.options?.height || 320}"></canvas>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script>
      (function(){
        const ctx = document.getElementById('${id}').getContext('2d');
        new Chart(ctx, ${cfgStr});
      })();
    </script>
  `;
}

export async function generateChart(options: ChartOptions): Promise<ToolResult> {
  try {
    const opts = ChartOptionsSchema.parse(options);

    const labels = opts.labels ?? (opts.datasets && opts.datasets[0] && opts.datasets[0].data.map((_, i) => `Label ${i+1}`)) ?? [];
    const datasets = opts.datasets ?? [{ label: 'Series 1', data: [10, 20, 15, 30, 40] }];

    const config = {
      type: opts.chartType,
      data: {
        labels,
        datasets: datasets.map((ds: any, idx: number) => ({
          ...ds,
          borderColor: `hsl(${(idx * 60) % 360} 70% 50%)`,
          backgroundColor: `hsl(${(idx * 60) % 360} 70% 50% / 0.2)`,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true }
        }
      }
    };

    const html = makeCDNSnippet(opts.id, { ...config, options: { width: opts.width, height: opts.height, responsive: true } });

    return {
      success: true,
      data: { html, config },
      preview: html,
    };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : String(error) };
  }
}
