#!/usr/bin/env python3
"""
Stockpile Finance ML Engine - FastAPI Prediction & Insights Microservice
TCC'26 Calabar Build Hackathon (Sustainable Finance & Financial Inclusion)
------------------------------------------------------------------------
Exposes high-performance REST APIs:
  - POST /score-merchant   -> Scores credit readiness and sustainability for a shop/merchant
  - GET  /country-insights -> Returns macro-level inclusion & sustainability across studied countries
  - GET  /drivers          -> Returns statistical drivers and actionable policy recommendations
  - GET  /health           -> Service health and model metadata check
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")

MODEL_INCLUSION_PATH = os.path.join(ARTIFACTS_DIR, "credit_inclusion_model.joblib")
MODEL_SUSTAINABILITY_PATH = os.path.join(ARTIFACTS_DIR, "sustainability_model.joblib")
SCALER_PATH = os.path.join(ARTIFACTS_DIR, "feature_scaler.joblib")
METADATA_PATH = os.path.join(ARTIFACTS_DIR, "feature_metadata.json")
COUNTRY_CONTEXT_PATH = os.path.join(ARTIFACTS_DIR, "merged_country_context.json")
COUNTRY_INSIGHTS_PATH = os.path.join(ARTIFACTS_DIR, "country_insights.json")
MACRO_DRIVERS_PATH = os.path.join(ARTIFACTS_DIR, "macro_drivers.json")

# Initialize FastAPI App
app = FastAPI(
    title="Stockpile Sustainable Finance & Financial Inclusion Engine",
    description="TCC'26 Calabar Build Hackathon ML Microservice for Stockpile Shop Management OS.",
    version="1.0.0",
)

# Enable CORS for Stockpile React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model cache
models_cache: Dict[str, Any] = {}


def load_artifacts():
    """Loads and caches models, scalers, and metadata with automatic self-healing training."""
    if not os.path.exists(MODEL_INCLUSION_PATH) or not os.path.exists(MODEL_SUSTAINABILITY_PATH) or not os.path.exists(SCALER_PATH):
        print("[!] Models not found in artifacts. Triggering automated training pipeline on startup...")
        try:
            from train import train_models
        except ImportError:
            from src.train import train_models
        train_models()

    if not os.path.exists(COUNTRY_CONTEXT_PATH) or not os.path.exists(COUNTRY_INSIGHTS_PATH):
        print("[!] Country insights not found. Triggering insights synthesis...")
        try:
            from insights import generate_insights
        except ImportError:
            from src.insights import generate_insights
        generate_insights()

    models_cache["inclusion_model"] = joblib.load(MODEL_INCLUSION_PATH)
    models_cache["sustainability_model"] = joblib.load(MODEL_SUSTAINABILITY_PATH)
    models_cache["scaler"] = joblib.load(SCALER_PATH)

    with open(METADATA_PATH, "r") as f:
        models_cache["metadata"] = json.load(f)

    with open(COUNTRY_CONTEXT_PATH, "r") as f:
        models_cache["country_context"] = json.load(f)

    if os.path.exists(COUNTRY_INSIGHTS_PATH):
        with open(COUNTRY_INSIGHTS_PATH, "r") as f:
            models_cache["country_insights"] = json.load(f)

    if os.path.exists(MACRO_DRIVERS_PATH):
        with open(MACRO_DRIVERS_PATH, "r") as f:
            models_cache["macro_drivers"] = json.load(f)

    print("[+] All ML models and country context loaded successfully.")


@app.on_event("startup")
async def startup_event():
    load_artifacts()


# =========================================================================
# PYDANTIC SCHEMAS
# =========================================================================

class MerchantProfileRequest(BaseModel):
    limit_bal: float = Field(50000.0, description="Assigned credit or working capital limit in local currency (e.g. ₦)")
    age: int = Field(32, description="Age of merchant / business owner")
    on_time_months: int = Field(5, ge=0, le=6, description="Months cleared on time in last 6-month cycle")
    avg_delay_severity: float = Field(0.2, ge=0.0, description="Average delay in months (0 = zero delay)")
    max_delay_months: int = Field(1, ge=0, le=9, description="Maximum single delay month")
    cashflow_utilization_ratio: float = Field(0.45, ge=0.0, le=2.0, description="Average monthly inventory/billings divided by credit limit")
    payment_coverage_ratio: float = Field(1.15, ge=0.0, le=3.0, description="Total repayments made divided by total goods/bills received")
    bill_volatility_idx: float = Field(0.35, ge=0.0, description="Sales/bill volatility index")
    pay_history: Optional[List[int]] = Field([0, 0, 0, 0, 0, 0], description="Monthly repayment statuses PAY_0 through PAY_6")
    country_code: str = Field("NGA", description="3-letter ISO country code (e.g. NGA, KEN, GHA, ZAF)")
    green_restock_practices: bool = Field(True, description="Whether merchant practices low-spoilage or energy-efficient restocking")


class ScoreMerchantResponse(BaseModel):
    financial_inclusion_score: float
    credit_readiness_tier: str
    formal_credit_decision: str
    sustainability_score: float
    resource_efficiency_level: str
    working_capital_health: str
    country_context: Dict[str, Any]
    key_drivers: Dict[str, Any]
    actionable_recommendations: List[str]


# =========================================================================
# API ENDPOINTS
# =========================================================================

@app.get("/health")
def health_check():
    """Health and model status endpoint."""
    return {
        "status": "healthy",
        "service": "Stockpile Sustainable Finance & Inclusion ML Engine",
        "models_loaded": {
            "financial_inclusion_classifier": "inclusion_model" in models_cache,
            "sustainability_regressor": "sustainability_model" in models_cache,
            "countries_covered": len(models_cache.get("country_context", {})),
        },
        "track": "TCC'26 Calabar Build Hackathon (AI for Local Problems)",
    }


@app.post("/score-merchant", response_model=ScoreMerchantResponse)
def score_merchant(req: MerchantProfileRequest):
    """
    Scores a merchant's financial profile for:
      1. Financial Inclusion & Credit Readiness (0-100)
      2. Sustainability & Resource Efficiency (0-100)
    """
    c_code = req.country_code.upper()
    c_ctx = models_cache["country_context"].get(c_code, models_cache["country_context"].get("NGA"))

    # Repayment consistency score
    repayment_consistency = round(req.on_time_months / 6.0, 4)

    # Pad or extract pay history
    p_hist = req.pay_history or [0, 0, 0, 0, 0, 0]
    while len(p_hist) < 6:
        p_hist.append(0)

    # Build feature row matching model training order
    feature_row = [
        float(req.limit_bal),
        float(req.age),
        float(req.on_time_months),
        float(repayment_consistency),
        float(req.avg_delay_severity),
        float(req.max_delay_months),
        float(req.cashflow_utilization_ratio),
        float(req.payment_coverage_ratio),
        float(req.bill_volatility_idx),
        float(p_hist[0]),
        float(p_hist[1]),
        float(p_hist[2]),
        float(p_hist[3]),
        float(p_hist[4]),
        float(p_hist[5]),
        float(c_ctx["macro_inclusion_index"]),
        float(c_ctx["macro_sustainability_index"]),
        float(c_ctx["anydigpayment"]),
        float(c_ctx["emergency_fund_resilience"]),
        float(c_ctx["climate_shock_exposure"]),
    ]

    # Scale features with named columns to prevent warnings
    feature_cols = models_cache["metadata"]["features"]
    df_features = pd.DataFrame([feature_row], columns=feature_cols)
    scaler = models_cache["scaler"]
    scaled_features = scaler.transform(df_features)

    # Model 1 Inference: Financial Inclusion & Credit Readiness
    clf = models_cache["inclusion_model"]
    prob_eligible = float(clf.predict_proba(scaled_features)[0][1])
    inclusion_score = round(prob_eligible * 100.0, 1)

    if inclusion_score >= 80.0:
        tier = "Prime Creditworthy (Tier 1)"
        decision = "APPROVED (Instant Digital Overdraft / Working Capital)"
    elif inclusion_score >= 60.0:
        tier = "Credit Ready (Tier 2)"
        decision = "APPROVED (Standard Supplier Credit Limit)"
    elif inclusion_score >= 40.0:
        tier = "Moderate Risk (Micro-Credit with Daily Netting)"
        decision = "CONDITIONAL (Requires 30-Day Debt Clearance Trail)"
    else:
        tier = "High Risk / Emerging"
        decision = "REVIEW (Encourage Voice-First Ledger Recordkeeping)"

    # Model 2 Inference: Sustainability & Resource Efficiency
    reg = models_cache["sustainability_model"]
    raw_sustainability = float(reg.predict(scaled_features)[0])

    # Green practice bonus (+4 points if merchant adopts energy efficiency or zero waste)
    if req.green_restock_practices:
        raw_sustainability = min(98.5, raw_sustainability + 4.0)

    sustainability_score = round(float(raw_sustainability), 1)

    if sustainability_score >= 75.0:
        eff_level = "High Sustainability & Resource Efficiency (Champion)"
    elif sustainability_score >= 50.0:
        eff_level = "Moderate Resource Efficiency (Sustainable Potential)"
    else:
        eff_level = "Developing Resource Discipline"

    # Working Capital Health
    if 0.20 <= req.cashflow_utilization_ratio <= 0.70 and req.payment_coverage_ratio >= 1.0:
        capital_health = "Optimal (Non-wasteful capital turnover, zero dead stock risk)"
    elif req.cashflow_utilization_ratio > 0.85:
        capital_health = "Over-leveraged (High inventory debt backlog)"
    else:
        capital_health = "Under-leveraged (Excess idle cash, capacity for expansion)"

    # Actionable Recommendations tailored for informal shop owners
    recs = []
    if req.payment_coverage_ratio >= 1.0:
        recs.append("Excellent payment coverage: You clear more than 100% of debt obligations monthly, qualifying for a 2.0% APR green discount.")
    else:
        recs.append(f"Payment coverage is at {req.payment_coverage_ratio * 100:.0f}%. Increase monthly debt clearing by ₦{(1.0 - req.payment_coverage_ratio) * req.limit_bal:,.0f} to reach the Prime tier.")

    if req.cashflow_utilization_ratio > 0.80:
        recs.append("Capital utilization is high (>80%). Adopt 14-day staggered restocking to reduce inventory spoilage and free up daily cash.")
    else:
        recs.append("Your low inventory turnover risk qualifies your store for formal digital invoice financing.")

    recs.append(f"In {c_ctx['country_name']}, {c_ctx['anydigpayment']}% of market peers use digital payments. Using Stockpile daily keeps your credit ledger bank-verifiable.")

    return {
        "financial_inclusion_score": inclusion_score,
        "credit_readiness_tier": tier,
        "formal_credit_decision": decision,
        "sustainability_score": sustainability_score,
        "resource_efficiency_level": eff_level,
        "working_capital_health": capital_health,
        "country_context": {
            "country_code": c_code,
            "country_name": c_ctx["country_name"],
            "region": c_ctx["region"],
            "macro_inclusion_index": c_ctx["macro_inclusion_index"],
            "macro_sustainability_index": c_ctx["macro_sustainability_index"],
            "digital_payment_rate": f"{c_ctx['anydigpayment']}%",
        },
        "key_drivers": {
            "repayment_consistency": f"{repayment_consistency * 100:.1f}% on-time clearance",
            "cashflow_utilization": f"{req.cashflow_utilization_ratio * 100:.1f}% of limit",
            "payment_coverage": f"{req.payment_coverage_ratio * 100:.1f}% debt repayment adequacy",
            "delay_severity": f"{req.avg_delay_severity} months average delay",
        },
        "actionable_recommendations": recs,
    }


@app.get("/country-insights")
def get_country_insights(country_code: Optional[str] = Query(None, description="Optional 3-letter country code (e.g. NGA)")):
    """Returns cross-country financial inclusion & sustainability analytics."""
    insights = models_cache.get("country_insights", {})
    if country_code:
        c = country_code.upper()
        if c in insights:
            return {c: insights[c]}
        raise HTTPException(status_code=404, detail=f"Country '{country_code}' not found in studied countries.")
    return insights


@app.get("/drivers")
def get_macro_drivers():
    """Returns macro and micro drivers of financial access and sustainable capital efficiency."""
    return models_cache.get("macro_drivers", {})


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("predict_service:app", host="0.0.0.0", port=8000, reload=True)
