import { BarChart3 } from 'lucide-react';

interface SeriesBarCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  /** One bar per series; value is an average percentage (0 - 100). */
  data: Array<{ label: string; value: number | null | undefined }>;
}

/** Compact bar chart used on dashboards (matches the new app design). */
export function SeriesBarCard({ title, subtitle, badge, data }: SeriesBarCardProps) {
  const points = data.filter((d) => typeof d.value === 'number' && !Number.isNaN(d.value as number)) as Array<{
    label: string;
    value: number;
  }>;
  if (points.length === 0) return null;

  const latest = points[points.length - 1].value;
  const previous = points.length > 1 ? points[points.length - 2].value : null;
  const delta = previous === null ? null : latest - previous;

  return (
    <div className="card-elevated p-5 sm:p-6 animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BarChart3 className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-base font-extrabold leading-tight">{title}</h3>
            {subtitle && <p className="text-xs font-medium text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          {badge && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">{badge}</span>}
          {delta !== null && (
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                delta >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
              }`}
            >
              {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex h-36 items-end gap-3 sm:gap-5">
        {points.map((p, i) => (
          <div key={p.label} className="flex h-full flex-1 flex-col items-center justify-end">
            <span className="mb-1.5 text-[11px] font-extrabold text-primary">{Math.round(p.value)}%</span>
            <div
              className="w-full max-w-[56px] rounded-t-xl rounded-b-md"
              style={{
                height: `${Math.max(6, Math.min(100, p.value)) * 0.78}%`,
                background:
                  i === points.length - 1
                    ? 'linear-gradient(180deg, hsl(var(--gold)), hsl(var(--gold) / 0.55))'
                    : 'linear-gradient(180deg, hsl(var(--accent)), hsl(var(--accent) / 0.45))',
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 sm:gap-5">
        {points.map((p) => (
          <span key={p.label} className="flex-1 text-center text-[11px] font-semibold text-muted-foreground">
            {p.label}
          </span>
        ))}
      </div>
    </div>
  );
}
