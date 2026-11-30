// Sound panel: ambient sound picker plus the master mute. Sounds are
// synthesized in the browser (see lib/ambient.ts) and never autoplay:
// they only start from a tap here.

import type { AmbientKind } from '../lib/store';
import { t } from '../lib/i18n';

interface Props {
  ambient: AmbientKind;
  muted: boolean;
  onPick: (kind: AmbientKind) => void;
  onToggleMute: () => void;
  onClose: () => void;
}

const OPTIONS: { id: AmbientKind; label: string; icon: string }[] = [
  { id: 'off', label: t('ambientOff'), icon: '🌙' },
  { id: 'rain', label: t('ambientRain'), icon: '🌧' },
  { id: 'fireplace', label: t('ambientFireplace'), icon: '🔥' },
  { id: 'forest', label: t('ambientForest'), icon: '🌲' },
];

export default function SoundPanel({ ambient, muted, onPick, onToggleMute, onClose }: Props) {
  return (
    <div className="popover sound-popover" role="dialog" aria-label={t('soundPanel')}>
      <div className="modal-head">
        <h2>{t('soundPanel')}</h2>
        <button className="icon-btn" onClick={onClose} aria-label={t('close')}>
          ✕
        </button>
      </div>
      <div className="sound-options">
        {OPTIONS.map((o) => (
          <button
            key={o.id}
            className={`sound-option ${ambient === o.id ? 'active' : ''}`}
            aria-pressed={ambient === o.id}
            onClick={() => onPick(o.id)}
          >
            <span aria-hidden="true">{o.icon}</span> {o.label}
          </button>
        ))}
      </div>
      <button
        className="btn mute-all"
        aria-pressed={muted}
        onClick={onToggleMute}
      >
        {muted ? '🔇 ' : '🔊 '}
        {muted ? t('soundOff') : t('muteAll')}
      </button>
    </div>
  );
}
