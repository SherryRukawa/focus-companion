import { useEffect, useRef, useState } from 'react';
import Ghost from './components/Ghost';
import StreakCalendar from './components/StreakCalendar';
import {
  COSTUMES,
  PRESETS,
  currentStreak,
  isLateNight,
  loadState,
  saveState,
  todayKey,
  type Mode,
  type SavedState,
} from './lib/store';
import { ghostLabel, t, type Lang } from './lib/i18n';

// One shared AudioContext, created lazily on the first chime and reused.
// Creating a new context per chime leaks contexts (browsers cap them).
let sharedAudioCtx: AudioContext | null = null;

function chime() {
  try {
    const Ctx = window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') void ctx.resume();
    [523, 659, 784].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.18 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.55);
    });
  } catch {
    // audio unavailable: the timer still works
  }
}

function fmt(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [saved, setSaved] = useState<SavedState>(loadState);
  const lang: Lang = saved.lang;

  const [presetId, setPresetId] = useState('sherry-60-10');
  const [customFocus, setCustomFocus] = useState(45);
  const [customBreak, setCustomBreak] = useState(10);
  const [mode, setMode] = useState<Mode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [running, setRunning] = useState(false);
  // Toast as a key, not a translated string: comparing translated text
  // breaks when the language is switched mid-session.
  const [toastKey, setToastKey] = useState<'' | 'focusDone' | 'breakDone'>('');
  const [round, setRound] = useState(1);
  const timerRef = useRef<number | null>(null);
  // Guards the phase-change effect so a double invocation (Strict Mode
  // in dev, or a fast pause/resume near zero) cannot award two treats.
  // Cleared whenever the timer is reset or a new preset is picked.
  const phaseDoneRef = useRef('');

  const activePreset = PRESETS.find((p) => p.id === presetId);
  const focusMin = activePreset ? activePreset.focusMin : customFocus;
  const breakMin = activePreset ? activePreset.breakMin : customBreak;
  const phaseMin = mode === 'focus' ? focusMin : breakMin;

  useEffect(() => {
    saveState(saved);
  }, [saved]);

  // Keep the html lang attribute in step with the toggle, so screen
  // readers pronounce Chinese text with the right voice.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.title = running || secondsLeft < phaseMin * 60
      ? `${fmt(secondsLeft)} Focus Familiar`
      : 'Focus Familiar';
  }, [secondsLeft, running, phaseMin]);

  useEffect(() => {
    if (!running) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (secondsLeft !== 0 || !running) return;
    if (phaseDoneRef.current === mode) return;
    phaseDoneRef.current = mode;
    if (!saved.muted) chime();
    if (mode === 'focus') {
      const key = todayKey();
      const day = saved.days[key] ?? { sessions: 0, focusMinutes: 0 };
      const next: SavedState = {
        ...saved,
        treats: saved.treats + 1,
        days: {
          ...saved.days,
          [key]: { sessions: day.sessions + 1, focusMinutes: day.focusMinutes + focusMin },
        },
        totalSessions: saved.totalSessions + 1,
        totalFocusMinutes: saved.totalFocusMinutes + focusMin,
      };
      setSaved(next);
      setToastKey('focusDone');
      setMode('break');
      setSecondsLeft(breakMin * 60);
      setRound((r) => r + 1);
    } else {
      setToastKey('breakDone');
      setMode('focus');
      setSecondsLeft(focusMin * 60);
    }
  }, [secondsLeft, running, mode, focusMin, breakMin, saved]);

  function pickPreset(id: string) {
    setPresetId(id);
    const p = PRESETS.find((x) => x.id === id);
    setMode('focus');
    setSecondsLeft((p ? p.focusMin : customFocus) * 60);
    setRunning(false);
    setToastKey('');
    setRound(1);
    phaseDoneRef.current = '';
  }

  function applyCustom() {
    setPresetId('custom');
    setMode('focus');
    setSecondsLeft(customFocus * 60);
    setRunning(false);
    setToastKey('');
    setRound(1);
    phaseDoneRef.current = '';
  }

  function startPause() {
    if (secondsLeft === 0) {
      setSecondsLeft((mode === 'focus' ? focusMin : breakMin) * 60);
    }
    setRunning((r) => !r);
    setToastKey('');
  }

  function resetTimer() {
    setRunning(false);
    setMode('focus');
    setSecondsLeft(focusMin * 60);
    setToastKey('');
    setRound(1);
    phaseDoneRef.current = '';
  }

  function unlock(costumeId: string, cost: number) {
    // Functional update: the guard and the deduction see the same
    // latest state, so a fast double-click cannot deduct twice.
    setSaved((prev) => {
      if (prev.treats < cost || prev.unlocked.includes(costumeId)) return prev;
      return {
        ...prev,
        treats: prev.treats - cost,
        unlocked: [...prev.unlocked, costumeId],
        selectedCostume: costumeId,
      };
    });
  }

  const autoCostume = mode === 'break'
    ? 'pumpkin'
    : isLateNight()
      ? 'vampire'
      : 'witch';
  const costume = saved.selectedCostume ?? autoCostume;
  const ghostMood = toastKey === 'focusDone' ? 'done' : mode === 'focus' ? 'focus' : 'break';
  const costumeDef = COSTUMES.find((c) => c.id === costume);
  const costumeName = costumeDef
    ? lang === 'en'
      ? costumeDef.nameEn
      : costumeDef.nameZh
    : costume;
  const today = saved.days[todayKey()] ?? { sessions: 0, focusMinutes: 0 };
  const streak = currentStreak(saved.days);
  const progress = mode === 'focus'
    ? 1 - secondsLeft / (focusMin * 60)
    : 1 - secondsLeft / (breakMin * 60);

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Focus Familiar</h1>
          <p>{t(lang, 'tagline')}</p>
        </div>
        <div className="top-actions">
          <button
            className="chip"
            onClick={() => setSaved({ ...saved, lang: lang === 'en' ? 'zh' : 'en' })}
          >
            {lang === 'en' ? '中文' : 'EN'}
          </button>
          <button
            className="chip"
            aria-pressed={!saved.muted}
            onClick={() => setSaved({ ...saved, muted: !saved.muted })}
          >
            {saved.muted ? t(lang, 'soundOff') : t(lang, 'soundOn')}
          </button>
        </div>
      </header>

      {isLateNight() && mode === 'focus' && (
        <p className="late-note">{t(lang, 'lateNight')}</p>
      )}

      <main className="layout">
        <section className="panel timer-panel">
          <Ghost costume={costume} mood={ghostMood} ariaLabel={ghostLabel(lang, costumeName)} />
          <div className="mode-row">
            <span className={`mode-pill ${mode}`}>{mode === 'focus' ? t(lang, 'focus') : t(lang, 'break')}</span>
            <span className="round-label">
              {t(lang, 'sessionCount')} {round} {t(lang, 'ofSessions')}
            </span>
          </div>
          <div className="clock">{fmt(secondsLeft)}</div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={Math.round(progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={mode === 'focus' ? t(lang, 'focus') : t(lang, 'break')}
          >
            <div className="progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <div className="timer-actions">
            <button className="btn primary" onClick={startPause}>
              {running ? t(lang, 'pause') : secondsLeft < (mode === 'focus' ? focusMin : breakMin) * 60 ? t(lang, 'resume') : t(lang, 'start')}
            </button>
            <button className="btn" onClick={resetTimer}>{t(lang, 'reset')}</button>
          </div>
          {toastKey && <p className="toast" role="status">{t(lang, toastKey)}</p>}

          <h2>{t(lang, 'presetLabel')}</h2>
          <div className="preset-row">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                className={`preset ${presetId === p.id ? 'active' : ''}`}
                aria-pressed={presetId === p.id}
                onClick={() => pickPreset(p.id)}
              >
                {lang === 'en' ? p.nameEn : p.nameZh}
                <span>{p.focusMin}/{p.breakMin} {t(lang, 'minutes')}</span>
              </button>
            ))}
          </div>
          <div className="custom-row">
            <label>
              {t(lang, 'customFocus')}
              <input
                type="number"
                min={1}
                max={180}
                value={customFocus}
                onChange={(e) => setCustomFocus(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
            <label>
              {t(lang, 'customBreak')}
              <input
                type="number"
                min={1}
                max={60}
                value={customBreak}
                onChange={(e) => setCustomBreak(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>
            <button className="btn" onClick={applyCustom}>{t(lang, 'apply')}</button>
          </div>
        </section>

        <section className="side">
          <div className="panel stats-panel">
            <div className="stat">
              <span className="stat-num">{today.sessions}</span>
              <span className="stat-label">{t(lang, 'sessionsToday')}</span>
            </div>
            <div className="stat">
              <span className="stat-num">{today.focusMinutes}</span>
              <span className="stat-label">{t(lang, 'focusToday')} ({t(lang, 'minutes')})</span>
            </div>
            <div className="stat">
              <span className="stat-num">{saved.totalFocusMinutes}</span>
              <span className="stat-label">{t(lang, 'totalFocus')} ({t(lang, 'minutes')})</span>
            </div>
            <div className="stat">
              <span className="stat-num">{streak}</span>
              <span className="stat-label">{t(lang, 'streak')}</span>
            </div>
            <div className="stat treats">
              <span className="stat-num">🍬 {saved.treats}</span>
              <span className="stat-label">{t(lang, 'treats')}</span>
            </div>
          </div>

          <StreakCalendar days={saved.days} label={t(lang, 'lastDays')} sessionWord={t(lang, 'sessions')} />

          <section className="panel wardrobe-panel">
            <h2>{t(lang, 'wardrobe')}</h2>
            <p className="hint">{t(lang, 'wardrobeHint')}</p>
            <button
              className={`costume-card ${saved.selectedCostume === null ? 'active' : ''}`}
              aria-pressed={saved.selectedCostume === null}
              onClick={() => setSaved({ ...saved, selectedCostume: null })}
            >
              {t(lang, 'autoCostume')}
            </button>
            <div className="wardrobe-grid">
              {COSTUMES.map((c) => {
                const owned = saved.unlocked.includes(c.id);
                const wearing = saved.selectedCostume === c.id;
                return (
                  <div key={c.id} className={`costume-card ${wearing ? 'active' : ''}`}>
                    <span className="costume-name">{lang === 'en' ? c.nameEn : c.nameZh}</span>
                    <span className="costume-cost">
                      {c.cost === 0 ? t(lang, 'unlocked') : `🍬 ${c.cost}`}
                    </span>
                    {owned ? (
                      <button
                        className="btn small"
                        disabled={wearing}
                        onClick={() => setSaved({ ...saved, selectedCostume: c.id })}
                      >
                        {wearing ? t(lang, 'wearing') : t(lang, 'wear')}
                      </button>
                    ) : (
                      <button
                        className="btn small"
                        disabled={saved.treats < c.cost}
                        onClick={() => unlock(c.id, c.cost)}
                      >
                        {saved.treats < c.cost ? t(lang, 'notEnough') : t(lang, 'unlock')}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </section>
      </main>

      <footer>
        <p>{t(lang, 'madeBy')}</p>
      </footer>
    </div>
  );
}
