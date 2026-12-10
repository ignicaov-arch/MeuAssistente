interface BarItem {
  label: string;
  count: number;
}

export interface LeadChartRow {
  profession: string;
  main_difficulty: string;
  desired_offer: string;
  answers_json: string;
}

interface Props {
  leads: LeadChartRow[];
}

function countBy(items: string[], limit = 6): BarItem[] {
  const map = new Map<string, number>();
  for (const raw of items) {
    const key = raw.trim();
    if (!key) continue;
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function extractLiveTopics(leads: LeadChartRow[]): BarItem[] {
  const topics: string[] = [];
  for (const lead of leads) {
    try {
      const parsed = JSON.parse(lead.answers_json) as Record<string, unknown>;
      const val = parsed.q18_live_topics;
      if (Array.isArray(val)) {
        for (const item of val) {
          if (typeof item === 'string') topics.push(item);
        }
      }
    } catch {
      // ignore malformed json
    }
  }
  return countBy(topics, 5);
}

function HorizontalBarChart({ title, items }: { title: string; items: BarItem[] }) {
  const width = 460;
  const rowH = 30;
  const padTop = 8;
  const height = Math.max(88, padTop + items.length * rowH + 8);
  const maxVal = Math.max(1, ...items.map((i) => i.count));
  const labelW = 190;
  const barMaxW = width - labelW - 44;

  return (
    <div className="glass-card p-4 space-y-2">
      <h3 className="text-sm font-semibold text-[var(--ink)]">{title}</h3>
      {items.length === 0 ? (
        <p className="text-xs text-[var(--muted)] py-4">Sem respostas suficientes ainda.</p>
      ) : (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Gráfico horizontal de ${title}`}
          className="w-full h-auto"
        >
          {items.map((item, idx) => {
            const y = padTop + idx * rowH;
            const barW = Math.max(6, (item.count / maxVal) * barMaxW);
            const short = item.label.length > 26 ? `${item.label.slice(0, 25)}…` : item.label;
            return (
              <g key={item.label}>
                <text x={0} y={y + 15} fontSize={11} fill="#6E5D63">
                  {short}
                </text>
                <rect x={labelW} y={y + 4} width={barW} height={14} rx={5} fill="#B86B80">
                  <title>{`${item.label}: ${item.count}`}</title>
                </rect>
                <text x={labelW + barW + 8} y={y + 15} fontSize={11} fontWeight={600} fill="#231A1E">
                  {item.count}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

export function LeadsCharts({ leads }: Props) {
  const professions = countBy(leads.map((l) => l.profession));
  const difficulties = countBy(leads.map((l) => l.main_difficulty));
  const offers = countBy(leads.map((l) => l.desired_offer));
  const liveTopics = extractLiveTopics(leads);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <HorizontalBarChart title="Formação Principal" items={professions} />
      <HorizontalBarChart title="Maior Dificuldade" items={difficulties} />
      <HorizontalBarChart title="Oferta Desejada" items={offers} />
      <HorizontalBarChart title="Temas de Live Mais Pedidos" items={liveTopics} />
    </div>
  );
}
