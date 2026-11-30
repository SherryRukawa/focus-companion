// Wardrobe: a floating modal over the cabin. Every costume shows a
// live mini ghost wearing it, so unlocking is a visual choice, not a
// text label. Locked costumes are dimmed and show their treat price.

import Ghost from './Ghost';
import { COSTUMES, nextLockedCostume, type SavedState } from '../lib/store';
import { t } from '../lib/i18n';

interface Props {
  saved: SavedState;
  onClose: () => void;
  onWear: (costumeId: string | null) => void;
  onUnlock: (costumeId: string, cost: number) => void;
}

export default function Wardrobe({ saved, onClose, onWear, onUnlock }: Props) {
  const nextGoal = nextLockedCostume(saved.unlocked);
  const goalProgress = nextGoal
    ? Math.min(1, saved.treats / nextGoal.cost)
    : 0;
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal wardrobe-modal"
        role="dialog"
        aria-modal="true"
        aria-label={t('wardrobe')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <h2>{t('wardrobe')}</h2>
            <p className="hint">{t('wardrobeHint')}</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={t('close')}>
            ✕
          </button>
        </div>

        <p className="treat-balance">
          <span aria-hidden="true">🍬</span> {saved.treats}{' '}
          <span className="muted-text">{t('treats')}</span>
        </p>

        {nextGoal && (
          <div className="treat-jar-row" aria-label={`${saved.treats} of ${nextGoal.cost} ${t('treatProgress')} ${nextGoal.name}`}>
            <div className="treat-jar-label">
              <span className="treat-jar-count">{saved.treats} / {nextGoal.cost}</span>
              <span className="treat-jar-name">{t('treatProgress')} {nextGoal.name}</span>
            </div>
            <div className="treat-jar-track" role="presentation">
              <div className="treat-jar-fill" style={{ width: `${Math.round(goalProgress * 100)}%` }} />
            </div>
          </div>
        )}

        <button
          className={`costume-card auto-card ${saved.selectedCostume === null ? 'active' : ''}`}
          aria-pressed={saved.selectedCostume === null}
          onClick={() => onWear(null)}
        >
          <span className="costume-name">{t('autoCostume')}</span>
          <span className="costume-sub">Witch for focus, Pumpkin for breaks, Vampire late at night</span>
        </button>

        <div className="wardrobe-grid">
          {COSTUMES.map((c) => {
            const owned = saved.unlocked.includes(c.id);
            const wearing = saved.selectedCostume === c.id;
            const afford = saved.treats >= c.cost;
            return (
              <div
                key={c.id}
                className={`costume-card ${wearing ? 'active' : ''} ${owned ? 'owned' : 'locked'}`}
              >
                <div className="costume-preview" aria-hidden="true">
                  <Ghost costume={c.id} mood="focus" ariaLabel="" />
                </div>
                <span className="costume-name">{c.name}</span>
                <span className="costume-cost">
                  {c.cost === 0 ? t('unlocked') : owned ? t('unlocked') : `🍬 ${c.cost} ${t('treats')}`}
                </span>
                {owned ? (
                  <button
                    className="btn small"
                    disabled={wearing}
                    onClick={() => onWear(c.id)}
                  >
                    {wearing ? t('wearing') : t('wear')}
                  </button>
                ) : (
                  <button
                    className="btn small"
                    disabled={!afford}
                    onClick={() => onUnlock(c.id, c.cost)}
                  >
                    {afford ? t('unlock') : t('notEnough')}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
