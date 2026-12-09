import { useMemo, useState } from "react";
import {
  ShieldCheck,
  TrendingUp,
  Wallet,
  Receipt,
  RefreshCw,
  Sparkles,
  ArrowRight,
  Info,
} from "lucide-react";
import { buildCreditProfile } from "../services/creditProfile";

/**
 * Credit readiness from the merchant's own Stockpile ledger.
 * Every figure here is computed locally from recorded sales, expenses and cash —
 * no model, no external scoring service, nothing that can be "unavailable".
 */
export default function SustainabilityCreditCard({
  balance = 0,
  moneyIn = 0,
  moneyOut = 0,
  transactionsList = [],
  onNavigate,
}) {
  const [activeTab, setActiveTab] = useState("scores");
  const [refreshKey, setRefreshKey] = useState(0);

  const profile = useMemo(
    () => buildCreditProfile({ balance, moneyIn, moneyOut, transactionsList }),
    // refreshKey lets the merchant force a recalculation after new entries
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [balance, moneyIn, moneyOut, transactionsList, refreshKey]
  );

  const {
    creditScore,
    tier,
    decision,
    consistencyPct,
    transactionCount,
    activeDays30,
    coveragePct,
    biggestExpense,
    recommendations,
  } = profile;

  const fmt = (value) => `₦${Math.abs(Math.round(value || 0)).toLocaleString()}`;

  const tileStyle = {
    background: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    padding: "12px 10px",
    border: "1px solid rgba(52, 211, 153, 0.22)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };

  const panelStyle = {
    background: "rgba(255, 255, 255, 0.04)",
    borderRadius: 12,
    padding: "10px 12px",
    border: "1px solid rgba(52, 211, 153, 0.18)",
  };

  return (
    <section style={{ padding: "0 20px 14px 20px" }}>
      <div
        style={{
          background: "linear-gradient(155deg, #06341f 0%, #0a462b 50%, #032314 100%)",
          borderRadius: 24,
          padding: "20px 18px 18px 18px",
          color: "#ffffff",
          position: "relative",
          overflow: "hidden",
          border: "1px solid rgba(52, 211, 153, 0.28)",
          boxShadow: "0 10px 26px rgba(3, 35, 20, 0.3)",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -40,
            right: -40,
            width: 140,
            height: 140,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              background: "rgba(16, 185, 129, 0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid rgba(52, 211, 153, 0.3)",
            }}
          >
            <Sparkles size={16} color="#34d399" />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Credit Readiness</div>
            <div style={{ fontSize: 10, color: "#a7f3d0", fontWeight: 500 }}>
              Built only from your recorded ledger
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 4,
            background: "rgba(3, 28, 17, 0.6)",
            padding: 3,
            borderRadius: 12,
            marginBottom: 14,
            border: "1px solid rgba(52, 211, 153, 0.15)",
          }}
        >
          {["scores", "insights", "recommendations"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1,
                padding: "5px 0",
                fontSize: 10,
                fontWeight: activeTab === tab ? 700 : 500,
                color: activeTab === tab ? "#052e16" : "#a7f3d0",
                background: activeTab === tab ? "#34d399" : "transparent",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s ease",
                textTransform: "capitalize",
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "scores" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
              <div style={tileStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: 10, color: "#a7f3d0", fontWeight: 600 }}>Credit Readiness</span>
                  <ShieldCheck size={14} color="#34d399" />
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>
                  {creditScore}
                  <span style={{ fontSize: 11, color: "#a7f3d0", fontWeight: 500 }}>/100</span>
                </div>
                <div style={{ marginTop: 6 }}>
                  <span
                    style={{
                      display: "inline-block",
                      background: "rgba(16, 185, 129, 0.25)",
                      color: "#6ee7b7",
                      fontSize: 8.5,
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: 6,
                      border: "1px solid rgba(52, 211, 153, 0.3)",
                    }}
                  >
                    {tier.split("(")[0].trim()}
                  </span>
                </div>
              </div>

              <div style={tileStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: 10, color: "#a7f3d0", fontWeight: 600 }}>Record Consistency</span>
                  <TrendingUp size={14} color="#6ee7b7" />
                </div>
                <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>
                  {consistencyPct}
                  <span style={{ fontSize: 11, color: "#a7f3d0", fontWeight: 500 }}>%</span>
                </div>
                <div style={{ marginTop: 6, fontSize: 9.5, color: "#a7f3d0", fontWeight: 600 }}>
                  {activeDays30}/30 days recorded
                </div>
              </div>
            </div>

            <div
              style={{
                background: "rgba(16, 185, 129, 0.12)",
                borderRadius: 12,
                padding: "8px 12px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid rgba(52, 211, 153, 0.25)",
              }}
            >
              <Info size={14} color="#34d399" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: 10.5, color: "#ecfdf5", fontWeight: 600, lineHeight: 1.35 }}>
                {decision}
              </div>
            </div>
          </>
        )}

        {activeTab === "insights" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={panelStyle}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: "#a7f3d0", marginBottom: 4, display: "flex", alignItems: "center", gap: 5 }}>
                <Receipt size={13} color="#34d399" />
                Income vs Expenses
              </div>
              <div style={{ fontSize: 10.5, color: "#ecfdf5", lineHeight: 1.4 }}>
                Recorded <strong>{fmt(profile.income)}</strong> coming in and{" "}
                <strong>{fmt(profile.expenses)}</strong> going out, so income covers{" "}
                <strong>{coveragePct}%</strong> of expenses.
              </div>
            </div>

            <div style={panelStyle}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: "#a7f3d0", marginBottom: 4, display: "flex", alignItems: "center", gap: 5 }}>
                <Wallet size={13} color="#34d399" />
                Ledger Activity
              </div>
              <div style={{ fontSize: 10.5, color: "#ecfdf5", lineHeight: 1.4 }}>
                <strong>{transactionCount}</strong> recorded {transactionCount === 1 ? "entry" : "entries"} across{" "}
                <strong>{activeDays30}</strong> of the last 30 days. Available cash: <strong>{fmt(profile.cash)}</strong>.
                {biggestExpense.value > 0 && (
                  <> Largest single expense: <strong>{fmt(biggestExpense.value)}</strong>.</>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "recommendations" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {recommendations.map((rec, i) => (
              <div
                key={i}
                style={{
                  ...panelStyle,
                  padding: "8px 10px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  border: "1px solid rgba(52, 211, 153, 0.16)",
                }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "#34d399",
                    color: "#06341f",
                    fontSize: 9,
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {i + 1}
                </span>
                <div style={{ fontSize: 10.5, color: "#f0fdf4", lineHeight: 1.35 }}>{rec}</div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            marginTop: 12,
            paddingTop: 8,
            borderTop: "1px solid rgba(52, 211, 153, 0.15)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={() => onNavigate?.("history")}
            style={{
              background: "transparent",
              border: "none",
              color: "#a7f3d0",
              fontSize: 10,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: 0,
            }}
          >
            View full ledger
            <ArrowRight size={11} />
          </button>
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            style={{
              background: "transparent",
              border: "none",
              color: "#6ee7b7",
              fontSize: 10.5,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <RefreshCw size={11} />
            Recalculate
          </button>
        </div>
      </div>
    </section>
  );
}
