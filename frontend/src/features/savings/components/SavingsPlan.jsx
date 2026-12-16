import { useState, useEffect } from 'react';
import {
  PiggyBank,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  X,
  History,
  Info,
} from 'lucide-react';
import { useLanguage } from '../../../i18n/useLanguage.js';
import AppShell from '../../../components/ui/layout/AppShell';
import Header from '../../ledger/components/Header';
import NavigationBar from '../../ledger/components/NavigationBar';
import useIsDesktop from '../../../hooks/useIsDesktop';
import {
  getTodaySavingsPlan,
  confirmSavingsDecision,
  getSavingsHistory,
} from "@/features/savings/service";

async function fetchSavingsData() {
  const todayPlan = await getTodaySavingsPlan();
  const history = await getSavingsHistory();
  return { todayPlan, history };
}

export default function SavingsPlan({
  onNavigate,
  businessName = 'My Store',
}) {
  const { t } = useLanguage();
  const isDesktop = useIsDesktop();
  const [plan, setPlan] = useState(null);
  const [history, setHistory] = useState([]);
  const [notice, setNotice] = useState(null);

  // Custom amount modal
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customAmountInput, setCustomAmountInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadAllSavingsData = async () => {
    try {
      const { todayPlan, history: savingsHistory } = await fetchSavingsData();
      setPlan(todayPlan);
      setHistory(savingsHistory);
    } catch (err) {
      console.error('Failed to load savings suggestion data:', err);
    }
  };

  useEffect(() => {
    let active = true;
    fetchSavingsData()
      .then(({ todayPlan, history: savingsHistory }) => {
        if (active) {
          setPlan(todayPlan);
          setHistory(savingsHistory);
        }
      })
      .catch((error) => {
        if (active) console.error('Failed to load savings suggestion data:', error);
      });
    return () => {
      active = false;
    };
  }, []);

  const fmt = (n) => `₦${Math.abs(Math.round(n || 0)).toLocaleString('en-NG')}`;

  const handleMarkSetAside = async () => {
    if (!plan) return;
    setIsSubmitting(true);
    try {
      await confirmSavingsDecision('SAVE_RECOMMENDED');
      setNotice(t('savings_notice_saved', { amount: fmt(plan.recommendation.recommendedAmount) }));
      await loadAllSavingsData();
      setTimeout(() => setNotice(null), 4000);
    } catch (error) {
      console.error('Failed to save recommended amount:', error);
      alert(t('savings_error_update'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveCustom = async (e) => {
    e.preventDefault();
    const val = Number(customAmountInput.replace(/[^0-9.]/g, ''));
    if (isNaN(val) || val <= 0) return;

    setIsSubmitting(true);
    try {
      await confirmSavingsDecision('SAVE_CUSTOM', val);
      setShowCustomModal(false);
      setCustomAmountInput('');
      setNotice(t('savings_notice_custom_saved', { amount: fmt(val) }));
      await loadAllSavingsData();
      setTimeout(() => setNotice(null), 4000);
    } catch (error) {
      console.error('Failed to save custom amount:', error);
      alert(t('savings_error_custom'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeepInBusiness = async () => {
    setIsSubmitting(true);
    try {
      await confirmSavingsDecision('SKIP');
      setNotice(t('savings_notice_kept'));
      await loadAllSavingsData();
      setTimeout(() => setNotice(null), 4000);
    } catch (error) {
      console.error('Failed to keep savings in the business:', error);
      alert('Could not update status. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const rec = plan?.recommendation || { status: 'SAVE_TODAY', recommendedAmount: 0, reason: '' };
  const userAction = plan?.userAction || { status: 'PENDING', actualSavedAmount: 0 };
  const financials = plan?.financials || { netProfit: 0, salesRevenue: 0, availableCash: 0 };

  const isMarkedSetAside = userAction.status === 'SAVED' || userAction.status === 'CUSTOM_SAVED';
  const isKeptInShop = userAction.status === 'SKIPPED';

  // Capital retained for shop
  const retainedForShop = Math.max(0, financials.netProfit - (isMarkedSetAside ? userAction.actualSavedAmount : rec.recommendedAmount));

  // Theme styling based on recommendation status
  const getStatusTheme = (status) => {
    if (status === 'DO_NOT_SAVE') {
      return {
        bg: '#fee2e2',
        border: '#fca5a5',
        badgeBg: '#dc2626',
        badgeText: '#ffffff',
        titleColor: '#991b1b',
        accent: '#ef4444',
        label: 'DO NOT SAVE TODAY',
      };
    }
    if (status === 'SAVE_SMALLER') {
      return {
        bg: '#fef3c7',
        border: '#fde68a',
        badgeBg: '#d97706',
        badgeText: '#ffffff',
        titleColor: '#92400e',
        accent: '#f59e0b',
        label: 'SUGGESTION: SAVE SMALLER',
      };
    }
    return {
      bg: '#ecfdf5',
      border: '#a7f3d0',
      badgeBg: '#059669',
      badgeText: '#ffffff',
      titleColor: '#065f46',
      accent: '#10b981',
      label: 'SUGGESTION: SAVE TODAY',
    };
  };

  const theme = getStatusTheme(rec.status);

  return (
    <AppShell
      active="savings"
      onNavigate={onNavigate}
      businessName={businessName}
      title={t('savings_page_title')}
      subtitle={t('savings_page_subtitle')}
    >
      <div style={{ maxWidth: 900, margin: '0 auto', padding: isDesktop ? '20px 24px' : '12px 16px' }}>
        
        {/* Mobile Header */}
        {!isDesktop && (
          <div style={{ marginBottom: 14 }}>
            <Header businessName={businessName} onNavigate={onNavigate} />
          </div>
        )}

        {/* Success Alert Banner */}
        {notice && (
          <div
            style={{
              background: '#064e3b',
              color: '#a7f3d0',
              padding: '12px 16px',
              borderRadius: 14,
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(6, 78, 59, 0.2)',
            }}
          >
            <Sparkles size={18} color="#34d399" />
            <span>{notice}</span>
          </div>
        )}

        {/* ── 1. MAIN HERO RECOMMENDATION / ADVISORY CARD ── */}
        <div
          style={{
            background: isMarkedSetAside
              ? 'linear-gradient(135deg, #064e3b 0%, #032e23 100%)'
              : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: 24,
            padding: isDesktop ? '28px' : '20px',
            border: isMarkedSetAside ? '1px solid #34d399' : `2px solid ${theme.border}`,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.06)',
            marginBottom: 20,
            color: isMarkedSetAside ? '#ffffff' : '#0f172a',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Top Tag & Date */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <span
              style={{
                backgroundColor: isMarkedSetAside ? '#10b981' : theme.badgeBg,
                color: '#ffffff',
                fontSize: 11,
                fontWeight: 900,
                padding: '4px 12px',
                borderRadius: 999,
                letterSpacing: 1,
                textTransform: 'uppercase',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <PiggyBank size={14} />
              {isMarkedSetAside ? t('savings_advice_noted') : t(`savings_status_${rec.status.toLowerCase()}`)}
            </span>

            <span style={{ fontSize: 12, fontWeight: 600, color: isMarkedSetAside ? '#a7f3d0' : '#64748b' }}>
              {new Date().toLocaleDateString('en-NG', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>

          {/* Recommended Figure / Confirmed Saved State */}
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: isMarkedSetAside ? '#d1fae5' : '#64748b', textTransform: 'uppercase' }}>
              {isMarkedSetAside ? t('savings_amount_saved') : t('savings_suggested_today')}
            </span>
            <div
              style={{
                fontSize: isDesktop ? 44 : 36,
                fontWeight: 900,
                letterSpacing: '-1px',
                lineHeight: 1.1,
                marginTop: 4,
                color: isMarkedSetAside ? '#4ade80' : rec.status === 'DO_NOT_SAVE' ? '#dc2626' : '#15803d',
              }}
            >
              {isMarkedSetAside ? fmt(userAction.actualSavedAmount) : fmt(rec.recommendedAmount)}
            </div>
          </div>

          {/* Plain-English Co-Pilot Explanation */}
          <p
            style={{
              fontSize: 13.5,
              fontWeight: 500,
              lineHeight: 1.5,
              color: isMarkedSetAside ? '#e2e8f0' : '#334155',
              margin: '0 0 20px 0',
              maxWidth: 680,
            }}
          >
            {isMarkedSetAside
              ? t('savings_saved_desc', { amount: fmt(userAction.actualSavedAmount), retained: fmt(retainedForShop) })
              : isKeptInShop
              ? t('savings_kept_desc', { amount: fmt(financials.availableCash) })
              : rec.status === 'SAVE_SMALLER'
              ? t('savings_reason_smaller', { profit: fmt(financials.netProfit), amount: fmt(rec.recommendedAmount) })
              : rec.status === 'SAVE_TODAY'
              ? t('savings_reason_save_today', { profit: fmt(financials.netProfit), amount: fmt(rec.recommendedAmount), cash: fmt(Math.max(0, financials.availableCash - rec.recommendedAmount)) })
              : financials.salesRevenue <= 0
              ? t('savings_reason_no_sales')
              : financials.netProfit < 0
              ? t('savings_reason_loss', { amount: fmt(financials.netProfit) })
              : financials.availableCash <= 0
              ? t('savings_reason_low_cash')
              : t('savings_reason_do_not_save')}
          </p>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {isMarkedSetAside ? (
              <button
                type="button"
                onClick={() => setShowCustomModal(true)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: '#ffffff',
                  padding: '10px 18px',
                  borderRadius: 14,
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t('savings_adjust_amount')}
              </button>
            ) : rec.status !== 'DO_NOT_SAVE' ? (
              <>
                <button
                  type="button"
                  onClick={handleMarkSetAside}
                  disabled={isSubmitting}
                  style={{
                    backgroundColor: '#15803d',
                    color: '#ffffff',
                    border: 'none',
                    padding: '13px 22px',
                    borderRadius: 14,
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(21, 128, 61, 0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    transition: 'transform 0.1s ease',
                  }}
                >
                  <CheckCircle2 size={18} />
                  <span>{t('savings_set_aside_amount', { amount: fmt(rec.recommendedAmount) })}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCustomModal(true)}
                  style={{
                    backgroundColor: '#ffffff',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    padding: '12px 18px',
                    borderRadius: 14,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('savings_custom_amount')}
                </button>

                <button
                  type="button"
                  onClick={handleKeepInBusiness}
                  style={{
                    background: 'transparent',
                    color: '#64748b',
                    border: 'none',
                    padding: '12px 14px',
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  {t('savings_keep_business')}
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: '#dc2626',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <AlertCircle size={16} />
                  {t('savings_none_today')}
                </span>
                <button
                  type="button"
                  onClick={() => setShowCustomModal(true)}
                  style={{
                    backgroundColor: '#f1f5f9',
                    color: '#334155',
                    border: '1px solid #cbd5e1',
                    padding: '6px 12px',
                    borderRadius: 10,
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('savings_record_custom')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── 2. THREE SUMMARY ADVISORY CARDS ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isDesktop ? '1fr 1fr 1fr' : '1fr 1fr',
            gap: 12,
            marginBottom: 20,
          }}
        >
          {/* Card 1: Today's Suggested Savings */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 18,
              padding: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.03)',
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              {t('savings_suggested_to_save')}
            </span>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#15803d', marginTop: 4 }}>
              {fmt(isMarkedSetAside ? userAction.actualSavedAmount : rec.recommendedAmount)}
            </div>
            <span style={{ fontSize: 11, color: '#94a3b8', marginTop: 2, display: 'block' }}>
              {t('savings_from_profit')}
            </span>
          </div>

          {/* Card 2: Keep in Business */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 18,
              padding: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.03)',
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              {t('savings_keep_restock')}
            </span>
            <div style={{ fontSize: 24, fontWeight: 900, color: '#0369a1', marginTop: 4 }}>
              {fmt(retainedForShop)}
            </div>
            <span style={{ fontSize: 11, color: '#94a3b8', marginTop: 2, display: 'block' }}>
              {t('savings_working_capital')}
            </span>
          </div>

          {/* Card 3: Real Net Profit */}
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 18,
              padding: '16px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.03)',
              gridColumn: isDesktop ? 'auto' : '1 / -1',
            }}
          >
            <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              {t('savings_net_profit')}
            </span>
            <div
              style={{
                fontSize: 24,
                fontWeight: 900,
                color: financials.netProfit >= 0 ? '#15803d' : '#dc2626',
                marginTop: 4,
              }}
            >
              {financials.netProfit >= 0 ? '+' : '-'}{fmt(financials.netProfit)}
            </div>
            <span style={{ fontSize: 11, color: '#94a3b8', marginTop: 2, display: 'block' }}>
              {t('savings_after_costs')}
            </span>
          </div>
        </div>

        {/* ── 3. TODAY'S FINANCIAL REALITY (SIMPLE 3 METRICS) ── */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 18,
            padding: '16px 20px',
            border: '1px solid #e2e8f0',
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: 12 }}>
            {t('savings_financial_reality')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                {t('savings_sales_revenue')}
              </span>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#15803d', marginTop: 2 }}>
                +{fmt(financials.salesRevenue)}
              </div>
            </div>

            <div>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                {t('savings_net_profit')}
              </span>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: financials.netProfit >= 0 ? '#15803d' : '#dc2626',
                  marginTop: 2,
                }}
              >
                {financials.netProfit >= 0 ? '+' : '-'}{fmt(financials.netProfit)}
              </div>
            </div>

            <div>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                {t('savings_cash_in_hand')}
              </span>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#0369a1', marginTop: 2 }}>
                {fmt(financials.availableCash)}
              </div>
            </div>
          </div>
        </div>

        {/* ── 4. DAILY SAVINGS SUGGESTION HISTORY ── */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 20,
            padding: '20px',
            border: '1px solid #e2e8f0',
            marginBottom: 20,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <History size={18} color="#15803d" />
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0f172a' }}>
                {t('savings_history_title')}
              </h3>
            </div>
            <span style={{ fontSize: 11, color: '#64748b' }}>{t('savings_history_subtitle')}</span>
          </div>

          {history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#94a3b8', fontSize: 13 }}>
              {t('savings_history_empty')}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {history.map((item, idx) => {
                const itemRec = item.recommendation || {};
                const itemAct = item.userAction || {};
                const itemSnap = item.financialSnapshot || {};
                const savedAmt = itemAct.actualSavedAmount || 0;
                const wasSaved = itemAct.status === 'SAVED' || itemAct.status === 'CUSTOM_SAVED';
                const wasSkipped = itemAct.status === 'SKIPPED';

                return (
                  <div
                    key={item._id || item.dayKey || idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 14px',
                      backgroundColor: '#f8fafc',
                      borderRadius: 14,
                      border: '1px solid #f1f5f9',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a' }}>
                        {new Date(item.date).toLocaleDateString('en-NG', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                        {t('savings_history_row', { profit: fmt(itemSnap.netProfit || 0), amount: fmt(itemRec.recommendedAmount || 0) })}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 800,
                          color: wasSaved ? '#15803d' : '#64748b',
                        }}
                      >
                        {wasSaved ? t('savings_history_set_aside', { amount: fmt(savedAmt) }) : wasSkipped ? t('savings_history_kept') : t('savings_history_suggested')}
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: 6,
                          textTransform: 'uppercase',
                          backgroundColor: wasSaved ? '#dcfce7' : wasSkipped ? '#f1f5f9' : '#fef3c7',
                          color: wasSaved ? '#15803d' : wasSkipped ? '#64748b' : '#b45309',
                          marginTop: 3,
                          display: 'inline-block',
                        }}
                      >
                        {wasSaved ? t('savings_status_set_aside') : wasSkipped ? t('savings_status_kept') : t('savings_status_advised')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── 5. PRODUCT CO-PILOT DISCLAIMER ── */}
        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            marginBottom: 40,
          }}
        >
          <Info size={18} color="#0369a1" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: '#475569' }}>
            <strong>{t('savings_notice_title')}</strong> {t('savings_notice_body')}
          </p>
        </div>
      </div>

      {/* ── CUSTOM AMOUNT MODAL ── */}
      {showCustomModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: 20,
              maxWidth: 400,
              width: '100%',
              padding: 24,
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0f172a' }}>
                {t('savings_modal_title')}
              </h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: 12.5, color: '#64748b', margin: '0 0 16px 0' }}>
              {t('savings_modal_desc')}
            </p>

            <form onSubmit={handleSaveCustom}>
              <div style={{ marginBottom: 16 }}>
                <input
                  type="number"
                  placeholder={t('savings_amount_placeholder')}
                  value={customAmountInput}
                  onChange={(e) => setCustomAmountInput(e.target.value)}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    fontSize: 18,
                    fontWeight: 700,
                    borderRadius: 12,
                    border: '1.5px solid #15803d',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#f1f5f9',
                    border: 'none',
                    borderRadius: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: '#475569',
                  }}
                >
                  {t('common_cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !customAmountInput}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#15803d',
                    border: 'none',
                    borderRadius: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                    color: '#ffffff',
                  }}
                >
                  {t('savings_record_amount')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      {!isDesktop && (
        <div className="mobile-only-nav" style={{ width: '100%', flexShrink: 0 }}>
          <NavigationBar onNavigate={onNavigate} currentPage="savings" />
        </div>
      )}
    </AppShell>
  );
}
