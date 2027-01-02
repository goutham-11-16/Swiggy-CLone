import { X, Sparkles, Check, RotateCcw } from 'lucide-react';
import { useFestivalTheme } from '../context/ThemeContext';
import './ThemePreviewModal.css';

export default function ThemePreviewModal({ isOpen, onClose }) {
  const { activeTheme, autoTheme, isAuto, allThemes, setOverrideThemeId } = useFestivalTheme();

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Festival & Occasion Themes"
    >
      <div className="modal-card theme-modal" onClick={(e) => e.stopPropagation()}>
        <div className="theme-modal-head">
          <div>
            <h3>
              <Sparkles size={18} color="#fc8019" /> Occasion Theme Engine
            </h3>
            <p>
              Today&apos;s automatic theme: <strong>{autoTheme.emoji} {autoTheme.label}</strong>
            </p>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={19} />
          </button>
        </div>

        <div className="theme-auto-row">
          <span>
            {isAuto
              ? 'Automatic date & region detection is active.'
              : `Previewing "${activeTheme.label}" manually.`}
          </span>
          {!isAuto && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setOverrideThemeId(null)}
            >
              <RotateCcw size={13} /> Reset Auto
            </button>
          )}
        </div>

        <div className="theme-grid">
          {allThemes.map((t) => {
            const selected = activeTheme.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={`theme-tile ${selected ? 'selected' : ''}`}
                onClick={() => {
                  setOverrideThemeId(t.id === autoTheme.id && isAuto ? null : t.id);
                  onClose();
                }}
              >
                <span className="theme-swatch" style={{ background: t.headerGradient }}>
                  <span className="theme-swatch-emoji">{t.emoji}</span>
                  {selected && (
                    <span className="theme-check">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span className="theme-tile-name">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
