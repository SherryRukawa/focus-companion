// 28 day streak grid. A filled cell means at least one focus session that day.

import { todayKey, type DayRecord } from '../lib/store';

interface Props {
  days: Record<string, DayRecord>;
  label: string;
  sessionWord: string;
}

export default function StreakCalendar({ days, label, sessionWord }: Props) {
  const cells: { key: string; count: number; isToday: boolean }[] = [];
  const d = new Date();
  for (let i = 27; i >= 0; i--) {
    const day = new Date(d);
    day.setDate(d.getDate() - i);
    const key = todayKey(day);
    cells.push({
      key,
      count: days[key]?.sessions ?? 0,
      isToday: i === 0,
    });
  }
  return (
    <section className="panel streak-panel">
      <h2>{label}</h2>
      <div className="streak-grid" role="list" aria-label={label}>
        {cells.map((c) => (
          <div
            key={c.key}
            role="listitem"
            title={`${c.key}: ${c.count} ${sessionWord}`}
            aria-label={`${c.key}: ${c.count} ${sessionWord}`}
            className={`streak-cell ${c.count > 0 ? 'done' : ''} ${c.isToday ? 'today' : ''}`}
          />
        ))}
      </div>
    </section>
  );
}
