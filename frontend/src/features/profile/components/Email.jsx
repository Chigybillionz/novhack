import * as session from "@/services/session.js";
import { useState } from "react";
import { updateEmail } from "@/features/auth/service";
import { useLanguage } from '../../../i18n/useLanguage.js';
import {
  ChevronLeft,
  Edit3,
  CheckCircle,
  Shield,
  Bell,
  Lock,
  Clock,
} from "lucide-react";

function getInitialChangeStatus() {
  const defaultStatus = {
    remainingChanges: 3,
    cooldownDays: 0,
    lastChangeDate: null,
  };

  try {
    const savedStatus = session.read("emailChangeStatus");
    return savedStatus ? JSON.parse(savedStatus) : defaultStatus;
  } catch (error) {
    console.error("Failed to load email status:", error);
    return defaultStatus;
  }
}

export default function Email({ onNavigate, onBack, email, setEmail }) {
  const { t } = useLanguage();
  const [changeStatus, setChangeStatus] = useState(getInitialChangeStatus);
  const [showModal, setShowModal] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChangeEmail = () => {
    if (changeStatus.remainingChanges <= 0) {
      alert(t('email_changes_exhausted', { days: changeStatus.cooldownDays }));
      return;
    }
    setShowModal(true);
  };

  const validateEmail = (emailValue) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailValue);
  };

  const handleSubmitNewEmail = async () => {
    if (!newEmail.trim()) {
      setEmailError(t('email_error_required'));
      return;
    }

    if (!validateEmail(newEmail)) {
      setEmailError(t('email_error_invalid'));
      return;
    }

    setIsSubmitting(true);
    setEmailError("");

    try {
      const data = await updateEmail(newEmail.trim());

      // Update local state
      if (setEmail) setEmail(newEmail.trim());
      session.write("email", newEmail.trim());

      // Update change status
      const newStatus = {
        remainingChanges: data.user.emailChangeCount >= 3 ? 0 : 3 - data.user.emailChangeCount,
        cooldownDays: data.user.emailChangeCount >= 3 ? 7 : 0,
        lastChangeDate: new Date().toISOString(),
      };
      setChangeStatus(newStatus);
      session.write("emailChangeStatus", JSON.stringify(newStatus));

      setShowModal(false);
      setNewEmail("");
      alert(t('email_updated_success'));

      if (onBack) {
        onBack();
      } else if (onNavigate) {
        onNavigate("profile");
      }
    } catch (err) {
      setEmailError(err.message || t('email_update_failed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const verificationItems = [
    {
      icon: Shield,
      title: t('email_secure_trading'),
      copy: t('email_secure_copy'),
      tone: "secure",
    },
    {
      icon: Bell,
      title: t('email_instant_alerts'),
      copy: t('email_alerts_copy'),
      tone: "alerts",
    },
    {
      icon: Lock,
      title: t('email_account_recovery'),
      copy: t('email_recovery_copy'),
      tone: "secure",
    },
  ];

  return (
    <div className="email-page">
      <div className="email-shell">
        <header className="email-topbar">
          <button
            type="button"
            className="email-back"
            onClick={() => (onBack ? onBack() : onNavigate ? onNavigate("profile") : window.history.back())}
            aria-label={t('common_back')}
          >
            <ChevronLeft size={28} />
          </button>

          <div className="email-titleblock">
            <p>{t('email_security')}</p>
            <h1>{t('profile_email_address')}</h1>
          </div>

          <div style={{ width: 40 }} />
        </header>

        <main className="email-content">
          <aside className="email-preview">
            <div className="email-hero">
              <span className="email-kicker">{t('email_verified')}</span>
              <h2>{t('email_hero_title')}</h2>
              <p>
                {t('email_hero_desc')}
              </p>

              <div className="email-hero-card">
                <div>
                  <span>{t('email_current_verified')}</span>
                  <strong>{email || t('email_none_set')}</strong>
                </div>
                <div className="email-badge">
                  <CheckCircle size={16} />
                  <span>{t('email_verified')}</span>
                </div>
              </div>
            </div>

            <div className="email-rate-info">
              <Clock size={20} />
              <div>
                <strong>{t('email_changes_remaining')}</strong>
                <span>{t('email_changes_count', { remaining: changeStatus.remainingChanges })}</span>
              </div>
            </div>
          </aside>

          <section className="email-panel">
            <p className="email-intro">
              {t('email_intro')}
            </p>

            <div className="email-card">
              <div className="email-card-top">
                <h2>{t('email_current_verified')}</h2>
                <div className="email-verified-pill">
                  <CheckCircle size={16} />
                  <span>{t('email_verified')}</span>
                </div>
              </div>

              <div className="email-value-wrapper">
                <p className="email-value">{email || t('email_none_set')}</p>
                {email && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(email);
                    alert(t('email_copied'));
                    }}
                    className="email-copy-btn"
                    aria-label={t('email_copy')}
                  >
                    {t('email_copy')}
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleChangeEmail}
              disabled={changeStatus.remainingChanges <= 0}
              className="email-change-btn"
            >
              <Edit3 size={22} />
              <span>
                {changeStatus.remainingChanges <= 0
                  ? t('email_change_cooldown_button', { days: changeStatus.cooldownDays })
                  : t('email_change_button')}
              </span>
            </button>

            {changeStatus.remainingChanges <= 0 && (
              <div className="email-cooldown-notice">
                <Clock size={18} />
                <p>
                  {t('email_cooldown_desc', { days: changeStatus.cooldownDays })}
                </p>
              </div>
            )}

            <div className="email-features">
              {verificationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className={`email-feature ${item.tone}`}
                  >
                    <div className="email-feature-icon">
                      <Icon size={24} />
                    </div>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.copy}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </main>

        <footer className="email-footer">
          <button
            type="button"
            onClick={handleChangeEmail}
            disabled={changeStatus.remainingChanges <= 0}
            className="email-footer-btn"
          >
            <Edit3 size={20} />
          <span>{t('email_change_button')}</span>
          </button>
        </footer>
      </div>

      {/* Modal for changing email */}
      {showModal && (
        <div
          className="email-modal-overlay"
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="email-modal">
            <div className="email-modal-header">
              <h2>{t('email_change_button')}</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="email-modal-close"
                aria-label="Close"
              >
                <ChevronLeft size={24} />
              </button>
            </div>

            <div className="email-modal-body">
              <p className="email-modal-description">
                {t('email_modal_desc')}
              </p>

              <div className="email-modal-form">
                <label htmlFor="new-email" className="email-modal-label">
                  {t('email_new_address')}
                </label>
                <input
                  id="new-email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => {
                    setNewEmail(e.target.value);
                    setEmailError("");
                  }}
                  placeholder={t('email_placeholder')}
                  className="email-modal-input"
                  autoFocus
                />

                {emailError && (
                  <p className="email-modal-error">{emailError}</p>
                )}

                <div className="email-modal-info">
                  <CheckCircle size={16} />
                  <span>
                    {changeStatus.remainingChanges > 0
                      ? t('email_changes_remaining_count', { remaining: changeStatus.remainingChanges })
                      : t('email_no_changes_remaining')}
                  </span>
                </div>
              </div>

              <div className="email-modal-actions">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="email-modal-cancel"
                >
                  {t('common_cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleSubmitNewEmail}
                  disabled={isSubmitting}
                  className="email-modal-submit"
                >
                  {isSubmitting ? t('common_updating') : t('email_update_button')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
