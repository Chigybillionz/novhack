import {
  Volume2,
  FileText,
  ChevronRight,
} from 'lucide-react';
import adviceIcon from '../../../assets/advice.png';
import { useLanguage } from '../../../i18n/useLanguage.js';

// Dotted speech-bubble "Ask Question" mark, redrawn as inline SVG from
// Icons8's Ask Question icon (icon/42216) so it inherits currentColor.
function AskQuestionIcon({ size = 20, color = 'currentColor' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="11" r="8.3" strokeDasharray="0.01 2.7" />
      <path d="M6.85 17.05 5.1 21.1l4.5-1.35" />
      <path d="M9.5 8.5a2.55 2.55 0 1 1 3.3 2.45c-.6.22-.95.68-.95 1.3v.4" strokeWidth={1.9} />
      <circle cx="11.85" cy="15.35" r="0.95" fill={color} stroke="none" />
    </svg>
  );
}

export default function QuickActionsGrid({
  onOpenAudioPulse,
  onOpenDayClose,
  onNavigate,
}) {
  const { t } = useLanguage();
  const actions = [
    {
      id: 'pulse',
      label: t('qa_audio_pulse'),
      icon: <Volume2 size={22} strokeWidth={2.2} />,
      bg: '#f3e8ff',
      color: '#7e22ce',
      badge: t('qa_badge_daily'),
      onClick: onOpenAudioPulse,
    },
    {
      id: 'dayclose',
      label: t('qa_day_close'),
      icon: <FileText size={22} strokeWidth={2.2} />,
      bg: '#e0f2fe',
      color: '#0369a1',
      badge: null,
      onClick: onOpenDayClose,
    },
    {
      id: 'savings',
      label: t('qa_save_advice'),
      icon: (
        <img
          src={adviceIcon}
          alt=""
          width={32}
          height={32}
          style={{ display: 'block' }}
        />
      ),
      bg: '#ecfdf5',
      color: '#047857',
      badge: t('qa_badge_daily'),
      onClick: () => onNavigate && onNavigate('savings_plan'),
    },
  ];

  return (
    <section style={{ padding: '4px 20px 16px 20px' }}>
      {/* ── Section Title ── */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 12,
        }}
      >
        <span
          style={{
            fontSize: 12,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#64748b',
          }}
        >
          {t('qa_section_title')}
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: '#10b981',
            backgroundColor: '#ecfdf5',
            padding: '2px 8px',
            borderRadius: 12,
          }}
        >
          {t('qa_section_badge')}
        </span>
      </div>

      {/* ── OPay-Style 3-Column Grid (3 Essential Services) ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px 12px',
          background: '#ffffff',
          borderRadius: 22,
          padding: '18px 12px',
          border: '1px solid #eef2f6',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
        }}
      >
        {actions.map((act) => (
          <button
            key={act.id}
            type="button"
            onClick={act.onClick}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              cursor: 'pointer',
              outline: 'none',
              position: 'relative',
              userSelect: 'none',
              WebkitTapHighlightColor: 'transparent',
              transition: 'transform 0.12s ease',
            }}
            onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.92)')}
            onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            onTouchStart={(e) => (e.currentTarget.style.transform = 'scale(0.92)')}
            onTouchEnd={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          >
            {/* Circular / Squircle Icon Container */}
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 16,
                backgroundColor: act.bg,
                color: act.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                marginBottom: 6,
              }}
            >
              {act.icon}

              {/* Micro badge (e.g. "Daily", "Fast", or "1 low") */}
              {act.badge && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    fontSize: 8.5,
                    fontWeight: 800,
                    color: '#ffffff',
                    backgroundColor: '#10b981',
                    padding: '1px 5px',
                    borderRadius: 8,
                    lineHeight: 1.2,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                  }}
                >
                  {act.badge}
                </span>
              )}
            </div>

            {/* Label */}
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#1e293b',
                textAlign: 'center',
                lineHeight: 1.2,
                maxWidth: 68,
              }}
            >
              {act.label}
            </span>
          </button>
        ))}
      </div>

      {/* ── Voice AI Business Coach Banner ("Ask Your Ledger") ── */}
      <button
        type="button"
        onClick={() => onNavigate && onNavigate('coach')}
        style={{
          marginTop: 12,
          width: '100%',
          background: 'linear-gradient(135deg, #064e3b 0%, #052e16 100%)',
          border: '1px solid rgba(52, 211, 153, 0.35)',
          borderRadius: 18,
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          cursor: 'pointer',
          boxShadow: '0 6px 16px rgba(5, 46, 22, 0.16)',
          color: '#ffffff',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'rgba(16, 185, 129, 0.22)',
              border: '1px solid rgba(52, 211, 153, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <AskQuestionIcon size={20} color="#34d399" />
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#ffffff' }}>
              {t('qa_coach_title')}
            </div>
            <div style={{ fontSize: 11, color: '#a7f3d0', fontWeight: 500 }}>
              &ldquo;{t('quick_q_owe_money', 'Who owe me money pass?')}&rdquo;
            </div>
          </div>
        </div>
        <ChevronRight size={18} color="#6ee7b7" />
      </button>
    </section>
  );
}
