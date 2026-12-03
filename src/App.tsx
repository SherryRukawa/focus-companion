import { useEffect, useRef, useState } from 'react';
import CabinBackground from './components/CabinBackground';
import Ghost from './components/Ghost';
import ImportExport from './components/ImportExport';
import SoundPanel from './components/SoundPanel';
import StatsBar from './components/StatsBar';
import Wardrobe from './components/Wardrobe';
import { startAmbient, stopAmbient } from './lib/ambient';
import {
  COSTUMES,
  PRESETS,
  currentStreak,
  isLateNight,
  loadState,
  saveState,
  todayKey,
  type AmbientKind,
  type Mode,
  type SavedState,
} from './lib/store';
import { ghostLabel, t, MAKER_CHANNEL_URL } from './lib/i18n';
import { buildCardData, downloadShareCard, renderShareCard } from './lib/shareCard';
import { ghostWrapClass, type GhostMood } from './lib/expressions';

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

const MOTION_KEY = 'focus-familiar-reduced-motion';
const STATE_KEY = 'focus-familiar-v1';

export default function App() {
  const [saved, setSaved] = useState<SavedState>(loadState);

  const [presetId, setPresetId] = useState('sherry-60-10');
  // Custom durations always mirror the selected preset, so the inputs
  // show the preset's lengths (60/10 on load) instead of stale defaults.
  const [customFocus, setCustomFocus] = useState(60);
  const [customBreak, setCustomBreak] = useState(10);
  const [mode, setMode] = useState<Mode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [running, setRunning] = useState(false);
  // Toast as a key, not a translated string.
  const [toastKey, setToastKey] = useState<'' | 'focusDone' | 'breakDone'>('');
  const [round, setRound] = useState(1);
  const timerRef = useRef<number | null>(null);
  // Guards the phase-change effect so a double invocation (Strict Mode
  // in dev, or a fast pause/resume near zero) cannot award two treats.
  // Cleared whenever the timer is reset or a new preset is picked.
  const phaseDoneRef = useRef('');

  // Redesign state: panels, feedback, and the reduced-motion setting.
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [soundOpen, setSoundOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // The streak calendar popover is owned here so the top-nav Progress
  // button can open it, not just scroll to the stats bar.
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  // Costume-unlock celebration: jump plus sparkles on the ghost.
  const [unlockCelebrate, setUnlockCelebrate] = useState(false);
  // Wizard hat tip: a short moment after the 5-minute extension.
  const [wizardTip, setWizardTip] = useState(false);
  const [notice, setNotice] = useState('');
  // Wizard extension: once per focus session, resets when a new focus session starts.
  const [wizardExtendUsed, setWizardExtendUsed] = useState(false);
  // Late-night window, rechecked on minute boundaries. The Vampire
  // costume reads this to dim the interface further than usual.
  const [lateNightNow, setLateNightNow] = useState(() => isLateNight());
  const [reduceMotion, setReduceMotion] = useState(() => {
    try {
      return localStorage.getItem(MOTION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const statsBarRef = useRef<HTMLDivElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const activePreset = PRESETS.find((p) => p.id === presetId);
  const focusMin = activePreset ? activePreset.focusMin : customFocus;
  const breakMin = activePreset ? activePreset.breakMin : customBreak;
  const phaseMin = mode === 'focus' ? focusMin : breakMin;

  useEffect(() => {
    saveState(saved);
  }, [saved]);

  // Ambient sound follows the saved choice and the master mute.
  // It only ever starts from this effect after a user tap changed the
  // setting, so nothing autoplays on load.
  useEffect(() => {
    if (saved.muted || saved.ambient === 'off') {
      stopAmbient();
      return;
    }
    startAmbient(saved.ambient);
    return () => stopAmbient();
  }, [saved.muted, saved.ambient]);

  // Reduced motion: a user setting plus the OS preference, both handled
  // in CSS. This only persists the manual toggle.
  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reduceMotion);
    try {
      localStorage.setItem(MOTION_KEY, reduceMotion ? '1' : '0');
    } catch {
      // storage unavailable: the toggle just does not persist
    }
  }, [reduceMotion]);

  // Recheck late-night once per minute so vampire-dim reacts when the
  // clock crosses 21:00 or 05:00 without requiring a user interaction.
  useEffect(() => {
    const id = window.setInterval(() => {
      setLateNightNow(isLateNight());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Apply or remove the vampire-dim class when the costume or the
  // late-night window changes.
  useEffect(() => {
    // Derive the effective costume the same way the render path does.
    const effectiveCostume = saved.selectedCostume ?? (
      mode === 'break' ? 'pumpkin' : lateNightNow ? 'vampire' : 'witch'
    );
    document.documentElement.classList.toggle(
      'vampire-dim',
      effectiveCostume === 'vampire' && lateNightNow,
    );
  }, [saved.selectedCostume, mode, lateNightNow]);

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
      setCelebrate(true);
      setMode('break');
      setSecondsLeft(breakMin * 60);
      setRound((r) => r + 1);
    } else {
      setToastKey('breakDone');
      setMode('focus');
      setSecondsLeft(focusMin * 60);
      setWizardExtendUsed(false);
    }
  }, [secondsLeft, running, mode, focusMin, breakMin, saved]);

  // The celebrate animation is a short moment, not a state.
  useEffect(() => {
    if (!celebrate) return;
    const id = window.setTimeout(() => setCelebrate(false), 3000);
    return () => window.clearTimeout(id);
  }, [celebrate]);

  useEffect(() => {
    if (!unlockCelebrate) return;
    const id = window.setTimeout(() => setUnlockCelebrate(false), 3000);
    return () => window.clearTimeout(id);
  }, [unlockCelebrate]);

  useEffect(() => {
    if (!wizardTip) return;
    const id = window.setTimeout(() => setWizardTip(false), 1200);
    return () => window.clearTimeout(id);
  }, [wizardTip]);

  function flashNotice(text: string) {
    setNotice(text);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(''), 3000);
  }

  function pickPreset(id: string) {
    setPresetId(id);
    const p = PRESETS.find((x) => x.id === id);
    if (p) {
      setCustomFocus(p.focusMin);
      setCustomBreak(p.breakMin);
    }
    setMode('focus');
    setSecondsLeft((p ? p.focusMin : customFocus) * 60);
    setRunning(false);
    setToastKey('');
    setRound(1);
    phaseDoneRef.current = '';
    setWizardExtendUsed(false);
  }

  function applyCustom() {
    setPresetId('custom');
    setMode('focus');
    setSecondsLeft(customFocus * 60);
    setRunning(false);
    setToastKey('');
    setRound(1);
    phaseDoneRef.current = '';
    setWizardExtendUsed(false);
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
    setWizardExtendUsed(false);
  }

  function unlock(costumeId: string, cost: number) {
    // Functional update: the guard and the deduction see the same
    // latest state, so a fast double-click cannot deduct twice.
    setSaved((prev) => {
      if (prev.treats < cost || prev.unlocked.includes(costumeId)) return prev;
      const def = COSTUMES.find((c) => c.id === costumeId);
      flashNotice(`${t('costumeUnlocked')} ${def ? def.name : costumeId}`);
      // Close the wardrobe so the ghost's unlock celebration is visible.
      setWardrobeOpen(false);
      setUnlockCelebrate(true);
      return {
        ...prev,
        treats: prev.treats - cost,
        unlocked: [...prev.unlocked, costumeId],
        selectedCostume: costumeId,
      };
    });
  }

  function clearData() {
    if (!window.confirm(t('confirmClear'))) return;
    try {
      localStorage.removeItem(STATE_KEY);
    } catch {
      // storage unavailable: nothing to clear
    }
    setSaved(loadState());
    setSettingsOpen(false);
    flashNotice(t('clearData'));
  }

  function pickAmbient(kind: AmbientKind) {
    setSaved({ ...saved, ambient: kind });
  }

  // Builds the shareable progress card and downloads it as a PNG.
  // Canvas only, fully client-side: nothing leaves the browser except
  // the file the user downloads.
  async function shareProgressCard() {
    try {
      const data = buildCardData(saved, costume);
      const canvas = renderShareCard(data);
      const name = await downloadShareCard(canvas);
      flashNotice(`${t('shareDone')} ${name}`);
    } catch {
      flashNotice(t('shareFailed'));
    }
  }

  const autoCostume = mode === 'break'
    ? 'pumpkin'
    : isLateNight()
      ? 'vampire'
      : 'witch';
  const costume = saved.selectedCostume ?? autoCostume;
  const ghostMood: GhostMood = toastKey === 'focusDone' ? 'done' : mode === 'focus' ? 'focus' : 'break';
  const costumeDef = COSTUMES.find((c) => c.id === costume);
  const costumeName = costumeDef ? costumeDef.name : costume;
  const today = saved.days[todayKey()] ?? { sessions: 0, focusMinutes: 0 };
  const streak = currentStreak(saved.days);
  const progress = mode === 'focus'
    ? 1 - secondsLeft / (focusMin * 60)
    : 1 - secondsLeft / (breakMin * 60);

  return (
    <div className="app">
      <CabinBackground />

      <div className="room">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">👻</span>
            <div>
              <h1>Focus Familiar</h1>
              <p>{t('tagline')}</p>
            </div>
          </div>
          <nav className="top-actions" aria-label="App">
            <div className="nav-pop">
              <button
                className="nav-btn"
                aria-expanded={soundOpen}
                aria-label={t('soundPanel')}
                onClick={() => { setSoundOpen((v) => !v); setSettingsOpen(false); }}
              >
                {saved.muted ? '🔇' : saved.ambient === 'off' ? '🔔' : '🎵'}
                <span>{t('soundPanel')}</span>
              </button>
              {soundOpen && (
                <SoundPanel
                  ambient={saved.ambient}
                  muted={saved.muted}
                  onPick={pickAmbient}
                  onToggleMute={() => setSaved({ ...saved, muted: !saved.muted })}
                  onClose={() => setSoundOpen(false)}
                />
              )}
            </div>
            <button
              className="nav-btn"
              onClick={() => setWardrobeOpen(true)}
            >
              🎭 <span>{t('wardrobe')}</span>
            </button>
            <button
              className="nav-btn"
              aria-expanded={calendarOpen}
              onClick={() => {
                setCalendarOpen((v) => !v);
                statsBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
              }}
            >
              📊 <span>{t('stats')}</span>
            </button>
            <div className="nav-pop">
              <button
                className="nav-btn"
                aria-expanded={settingsOpen}
                aria-label={t('settings')}
                onClick={() => { setSettingsOpen((v) => !v); setSoundOpen(false); }}
              >
                ⚙️ <span>{t('settings')}</span>
              </button>
              {settingsOpen && (
                <div className="popover settings-popover" role="dialog" aria-label={t('settings')}>
                  <div className="modal-head">
                    <h2>{t('settings')}</h2>
                    <button className="icon-btn" onClick={() => setSettingsOpen(false)} aria-label={t('close')}>
                      ✕
                    </button>
                  </div>
                  <label className="setting-row">
                    <input
                      type="checkbox"
                      checked={reduceMotion}
                      onChange={(e) => setReduceMotion(e.target.checked)}
                    />
                    <span>
                      {t('reduceMotion')}
                      <small>{t('reduceMotionHint')}</small>
                    </span>
                  </label>
                  <ImportExport
                    saved={saved}
                    onImport={(next) => {
                      setSaved(next);
                      setSettingsOpen(false);
                    }}
                    onFlash={flashNotice}
                  />
                  <button className="btn danger" onClick={clearData}>
                    {t('clearData')}
                  </button>
                  <p className="hint">{t('clearDataHint')}</p>
                </div>
              )}
            </div>
          </nav>
        </header>

        {isLateNight() && mode === 'focus' && (
          <p className="late-note">{t('lateNight')}</p>
        )}

        <main className="layout">
          <section className="panel timer-panel" aria-label={mode === 'focus' ? t('focus') : t('break')}>
            <div className={ghostWrapClass({
              mood: ghostMood,
              treatEarned: celebrate,
              costumeUnlocked: unlockCelebrate,
              reduceMotion,
            })}>
              <Ghost
                costume={costume}
                mood={ghostMood}
                ariaLabel={ghostLabel(costumeName)}
                lateNightGlow={lateNightNow}
                wizardTip={wizardTip}
                sparkle={unlockCelebrate}
              />
              {celebrate && <span className="treat-float" aria-hidden="true">{t('treatEarned')}</span>}
            </div>
            <div className="mode-row">
              <span className={`mode-pill ${mode}`}>{mode === 'focus' ? t('focus') : t('break')}</span>
              <span className="round-label">
                {t('sessionCount')} {round} {t('ofSessions')}
              </span>
              <span className="wearing-label">{costumeName}</span>
            </div>
            <div className="clock">{fmt(secondsLeft)}</div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={mode === 'focus' ? t('focus') : t('break')}
            >
              <div className="progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <div className="timer-actions">
              <button className="btn primary" onClick={startPause}>
                {running ? t('pause') : secondsLeft < (mode === 'focus' ? focusMin : breakMin) * 60 ? t('resume') : t('start')}
              </button>
              <button className="btn" onClick={resetTimer}>{t('reset')}</button>
            </div>
            {costume === 'wizard' && mode === 'focus' && running && !wizardExtendUsed && (
              <div className="wizard-extend-row">
                <button
                  className="btn small"
                  onClick={() => {
                    setSecondsLeft((s) => s + 300);
                    setWizardExtendUsed(true);
                    setWizardTip(true);
                    flashNotice(t('wizardExtended'));
                  }}
                >
                  {t('wizardExtend')}
                </button>
              </div>
            )}
            {toastKey && <p className="toast" role="status">{t(toastKey)}</p>}
            {notice && <p className="notice" role="status">{notice}</p>}

            <h2>{t('presetLabel')}</h2>
            <div className="preset-row">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  className={`preset ${presetId === p.id ? 'active' : ''}`}
                  aria-pressed={presetId === p.id}
                  onClick={() => pickPreset(p.id)}
                >
                  {p.name}
                  <span>{p.focusMin}/{p.breakMin} {t('minutes')}</span>
                </button>
              ))}
            </div>
            <div className="custom-row">
              <label>
                {t('customFocus')}
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={customFocus}
                  onChange={(e) => setCustomFocus(Math.max(1, Number(e.target.value) || 1))}
                />
              </label>
              <label>
                {t('customBreak')}
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={customBreak}
                  onChange={(e) => setCustomBreak(Math.max(1, Number(e.target.value) || 1))}
                />
              </label>
              <button className="btn" onClick={applyCustom}>{t('apply')}</button>
            </div>
          </section>
        </main>

        <div ref={statsBarRef}>
          <StatsBar
            sessionsToday={today.sessions}
            focusToday={today.focusMinutes}
            totalFocus={saved.totalFocusMinutes}
            streak={streak}
            treats={saved.treats}
            days={saved.days}
            calendarOpen={calendarOpen}
            onToggleCalendar={setCalendarOpen}
            onShare={() => void shareProgressCard()}
          />
        </div>

        <footer>
          <p>
            {t('madeBy')}{' '}
            <a
              className="footer-link"
              href={MAKER_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('studyWithSherry')}
            </a>
          </p>
        </footer>
      </div>

      {wardrobeOpen && (
        <Wardrobe
          saved={saved}
          onClose={() => setWardrobeOpen(false)}
          onWear={(id) => setSaved({ ...saved, selectedCostume: id })}
          onUnlock={unlock}
        />
      )}
    </div>
  );
}
