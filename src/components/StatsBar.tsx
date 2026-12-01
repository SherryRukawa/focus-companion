// Bottom progress bar: the day at a glance, as small floating chips.
// The streak calendar opens as a small popover from the streak chip.

import StreakCalendar from './StreakCalendar';
import type { DayRecord } from '../lib/store';
import { t } from '../lib/i18n';

interface Props {
  sessionsToday: number;
  focusToday: number;
  totalFocus: number;
  streak: number;
  treats: number;
  days: Record<string, DayRecord>;
  calendarOpen: boolean;
  onToggleCalendar: (open: boolean) => void;
  onShare: () => void;
}

export default function StatsBar({ sessionsToday, focusToday, totalFocus, streak, treats, days, calendarOpen, onToggleCalendar, onShare }: Props) {
  return (
    <div className="stats-bar">
      <div className="stat-chip">
        <span className="stat-num">{sessionsToday}</span>
        <span className="stat-label">{t('sessionsToday')}</span>
      </div>
      <div className="stat-chip">
        <span className="stat-num">{focusToday}</span>
        <span className="stat-label">{t('focusToday')} ({t('minutes')})</span>
      </div>
      <div className="stat-chip">
        <span className="stat-num">{totalFocus}</span>
        <span className="stat-label">{t('totalFocus')} ({t('minutes')})</span>
      </div>
      <div className="stat-chip streak-chip">
        <button
          className="streak-btn"
          aria-expanded={calendarOpen}
          onClick={() => onToggleCalendar(!calendarOpen)}
        >
          <span className="stat-num">{streak} 🔥</span>
          <span className="stat-label">{t('streak')}</span>
        </button>
        {calendarOpen && (
          <div className="popover calendar-popover" role="dialog" aria-label={t('lastDays')}>
            <StreakCalendar days={days} label={t('lastDays')} sessionWord={t('sessions')} />
          </div>
        )}
      </div>
      <div className="stat-chip treats-chip">
        <span className="stat-num">🍬 {treats}</span>
        <span className="stat-label">{t('treats')}</span>
      </div>
      <div className="stat-chip share-chip">
        <button
          className="share-btn"
          title={t('shareHint')}
          onClick={onShare}
        >
          <span className="stat-num">🖼️</span>
          <span className="stat-label">{t('share')}</span>
        </button>
      </div>
    </div>
  );
}
