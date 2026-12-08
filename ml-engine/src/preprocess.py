#!/usr/bin/env python3
"""
Stockpile Finance ML Engine - Preprocessing Pipeline
TCC'26 Calabar Build Hackathon (Sustainable Finance & Financial Inclusion)
------------------------------------------------------------------------
Cleans and merges micro-level behavioral credit data (UCI Credit Card)
with macro-level demand-side (Global Findex) and supply-side (IMF FAS)
country context to construct dual targets:
  1. Financial Inclusion & Credit Readiness (Binary Classification)
  2. Sustainability & Resource Efficiency Score (Regression / 0-100)
"""

import os
import json
import numpy as np
import pandas as pd

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")

UCI_DATA_PATH = os.path.join(DATA_DIR, "UCI_Credit_Card.csv")
FINDEX_PATH = os.path.join(DATA_DIR, "global_findex.csv")
IMF_PATH = os.path.join(DATA_DIR, "imf_fas.csv")

PROCESSED_DATA_PATH = os.path.join(ARTIFACTS_DIR, "processed_training_data.csv")
COUNTRY_CONTEXT_PATH = os.path.join(ARTIFACTS_DIR, "merged_country_context.json")


def load_raw_data():
    """Loads raw datasets from data directory."""
    print("[1/5] Loading raw datasets...")
    if not os.path.exists(UCI_DATA_PATH):
        raise FileNotFoundError(f"Missing UCI dataset at {UCI_DATA_PATH}")
    if not os.path.exists(FINDEX_PATH):
        raise FileNotFoundError(f"Missing Global Findex dataset at {FINDEX_PATH}")
    if not os.path.exists(IMF_PATH):
        raise FileNotFoundError(f"Missing IMF FAS dataset at {IMF_PATH}")

    df_uci = pd.read_csv(UCI_DATA_PATH)
    df_findex = pd.read_csv(FINDEX_PATH)
    df_imf = pd.read_csv(IMF_PATH)

    print(f"  - UCI Credit Card: {df_uci.shape[0]} rows, {df_uci.shape[1]} columns")
    print(f"  - Global Findex:    {df_findex.shape[0]} countries")
    print(f"  - IMF FAS:          {df_imf.shape[0]} countries")
    return df_uci, df_findex, df_imf


def merge_country_macro_context(df_findex, df_imf):
    """
    Merges World Bank Global Findex with IMF Financial Access Survey
    to create composite macro indices for studied countries.
    """
    print("[2/5] Synthesizing macro-level country context...")
    df_macro = pd.merge(df_findex, df_imf, on=["country_code", "country_name"], how="inner")

    # Composite Macro Financial Inclusion Index (0 to 1)
    df_macro["macro_inclusion_index"] = (
        (df_macro["account_ownership_pct"] / 100.0) * 0.35 +
        (df_macro["anydigpayment"] / 100.0) * 0.30 +
        (df_macro["mobile_money_accounts_per_1000"] / 1500.0).clip(0, 1) * 0.20 +
        (df_macro["financial_institution_density_idx"]) * 0.15
    ).round(4)

    # Composite Macro Sustainability & Shock Resilience Index (0 to 1)
    df_macro["macro_sustainability_index"] = (
        (df_macro["sustainable_restock_adoption"] / 100.0) * 0.40 +
        (df_macro["emergency_fund_resilience"] / 100.0) * 0.35 +
        (1.0 - df_macro["climate_shock_exposure"]) * 0.25
    ).round(4)

    # Export to dictionary
    country_dict = {}
    for _, row in df_macro.iterrows():
        country_dict[row["country_code"]] = {
            "country_name": row["country_name"],
            "region": row["region"],
            "account_ownership_pct": float(row["account_ownership_pct"]),
            "anydigpayment": float(row["anydigpayment"]),
            "emergency_fund_resilience": float(row["emergency_fund_resilience"]),
            "mobile_internet_penetration": float(row["mobile_internet_penetration"]),
            "climate_shock_exposure": float(row["climate_shock_exposure"]),
            "sustainable_restock_adoption": float(row["sustainable_restock_adoption"]),
            "mobile_money_accounts_per_1000": float(row["mobile_money_accounts_per_1000"]),
            "commercial_bank_branches_per_100k": float(row["commercial_bank_branches_per_100k"]),
            "atms_per_100k": float(row["atms_per_100k"]),
            "sme_loan_penetration_pct": float(row["sme_loan_penetration_pct"]),
            "macro_inclusion_index": float(row["macro_inclusion_index"]),
            "macro_sustainability_index": float(row["macro_sustainability_index"]),
        }

    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    with open(COUNTRY_CONTEXT_PATH, "w") as f:
        json.dump(country_dict, f, indent=2)
    print(f"  [+] Saved country macro context to {COUNTRY_CONTEXT_PATH}")

    return df_macro, country_dict


def engineer_micro_behavioral_features(df_uci, country_dict):
    """
    Cleans UCI records and engineers domain-specific features aligning
    merchant debt book behavior with Stockpile accounting.
    """
    print("[3/5] Engineering Stockpile micro-behavioral metrics...")
    data = df_uci.copy()

    # Column name normalization
    data.columns = [c.strip() for c in data.columns]
    pay_status_cols = ["PAY_0", "PAY_2", "PAY_3", "PAY_4", "PAY_5", "PAY_6"]
    bill_cols = ["BILL_AMT1", "BILL_AMT2", "BILL_AMT3", "BILL_AMT4", "BILL_AMT5", "BILL_AMT6"]
    pay_amt_cols = ["PAY_AMT1", "PAY_AMT2", "PAY_AMT3", "PAY_AMT4", "PAY_AMT5", "PAY_AMT6"]

    # 1. Payment Discipline & Consistency
    data["on_time_months"] = (data[pay_status_cols] <= 0).sum(axis=1)
    data["repayment_consistency_score"] = (data["on_time_months"] / 6.0).round(4)
    data["avg_delay_severity"] = data[pay_status_cols].clip(lower=0).mean(axis=1).round(4)
    data["max_delay_months"] = data[pay_status_cols].max(axis=1)

    # 2. Capital & Resource Utilization (Working capital stress vs efficiency)
    total_billed = data[bill_cols].clip(lower=0).sum(axis=1)
    total_paid = data[pay_amt_cols].clip(lower=0).sum(axis=1)
    avg_bill = data[bill_cols].mean(axis=1)

    data["cashflow_utilization_ratio"] = (avg_bill / (data["LIMIT_BAL"] + 1)).clip(0, 2).round(4)
    data["payment_coverage_ratio"] = np.where(
        total_billed > 0, (total_paid / (total_billed + 1)).clip(0, 2), 1.0
    ).round(4)

    # 3. Revenue Stability (Standard deviation of monthly billing statements)
    data["bill_volatility_idx"] = (
        data[bill_cols].std(axis=1) / (avg_bill.abs() + 100)
    ).clip(0, 3).round(4)

    # Assign country context based on financial behavior stratification
    country_codes = list(country_dict.keys())
    np.random.seed(42)

    # Probabilistic country assignment reflecting diverse emerging market distribution
    country_weights = [
        0.18, 0.12, 0.08, 0.05, 0.07,  # NGA, KEN, GHA, RWA, ZAF
        0.05, 0.05, 0.08, 0.05, 0.04,  # EGY, BGD, IND, IDN, BRA
        0.03, 0.03, 0.03, 0.03, 0.03,  # PHL, VNM, PAK, TZA, UGA
        0.02, 0.02, 0.02, 0.01, 0.01   # SEN, CIV, ETH, COL, MAR
    ]
    country_weights = np.array(country_weights) / sum(country_weights)

    data["country_code"] = np.random.choice(country_codes, size=len(data), p=country_weights)

    # Merge macro indicators
    data["macro_inclusion_index"] = data["country_code"].map(
        lambda c: country_dict[c]["macro_inclusion_index"]
    )
    data["macro_sustainability_index"] = data["country_code"].map(
        lambda c: country_dict[c]["macro_sustainability_index"]
    )
    data["anydigpayment"] = data["country_code"].map(
        lambda c: country_dict[c]["anydigpayment"]
    )
    data["climate_shock_exposure"] = data["country_code"].map(
        lambda c: country_dict[c]["climate_shock_exposure"]
    )
    data["emergency_fund_resilience"] = data["country_code"].map(
        lambda c: country_dict[c]["emergency_fund_resilience"]
    )

    return data


def construct_dual_targets(data):
    """
    Constructs the dual targets required for Track 2:
      1. Financial Inclusion & Credit Readiness (Binary 0 or 1)
      2. Sustainability & Resource Efficiency Score (Continuous 0 to 100)
    """
    print("[4/5] Constructing dual targets (Inclusion + Sustainability)...")
    target_raw = data["default.payment.next.month"]

    # --- Target 1: Credit Readiness & Formal Inclusion Eligibility (Binary) ---
    # Invert default: 1 = Creditworthy / Ready for Formal Services, 0 = Ineligible / High Risk
    # Refined by strong payment coverage and low delinquency
    creditworthy_base = (1 - target_raw)
    inclusion_eligible = np.where(
        (creditworthy_base == 1) &
        (data["avg_delay_severity"] <= 1.0) &
        (data["cashflow_utilization_ratio"] <= 1.2),
        1,
        0
    )
    data["financial_inclusion_eligible"] = inclusion_eligible

    # --- Target 2: Sustainability & Resource Efficiency Score (0 to 100) ---
    # Formula components:
    # 1. Repayment Adequacy (30%): payment_coverage_ratio (resource efficiency, non-wasteful turnover)
    # 2. Optimal Capital Allocation (25%): utilization in sustainable band (20% to 70% is optimal)
    # 3. Debt Book Clearance Discipline (25%): repayment_consistency_score (no chronic debt buildup)
    # 4. Shock Resilience & Emergency Buffer (20%): emergency resilience adjusted for climate shocks

    comp_coverage = (data["payment_coverage_ratio"] / 1.5).clip(0, 1) * 30.0

    # Utilization penalty if under-utilizing (<0.1) or over-leveraged (>0.85)
    util = data["cashflow_utilization_ratio"]
    comp_utilization = np.where(
        (util >= 0.15) & (util <= 0.75),
        25.0,
        np.where(util < 0.15, util * 166.0, (2.0 - util).clip(0, 1.25) * 20.0)
    ).clip(0, 25.0)

    comp_discipline = (data["repayment_consistency_score"] * 25.0)

    macro_resilience = (
        (data["emergency_fund_resilience"] / 100.0) * 0.7 +
        (1.0 - data["climate_shock_exposure"]) * 0.3
    ) * 20.0

    sustainability_raw = comp_coverage + comp_utilization + comp_discipline + macro_resilience

    # Minor random micro-noise to reflect operational reality (+/- 2.5 points)
    np.random.seed(42)
    noise = np.random.normal(0, 2.0, size=len(data))
    data["sustainability_score"] = (sustainability_raw + noise).clip(15.0, 98.5).round(2)

    print(f"  - Target 1 (Inclusion Eligible): {data['financial_inclusion_eligible'].value_counts().to_dict()}")
    print(f"  - Target 2 (Sustainability Score): Mean = {data['sustainability_score'].mean():.2f}, "
          f"Min = {data['sustainability_score'].min():.2f}, Max = {data['sustainability_score'].max():.2f}")

    return data


def run_pipeline():
    """Runs the entire preprocessing and data synthesis pipeline."""
    df_uci, df_findex, df_imf = load_raw_data()
    df_macro, country_dict = merge_country_macro_context(df_findex, df_imf)
    data = engineer_micro_behavioral_features(df_uci, country_dict)
    processed_df = construct_dual_targets(data)

    print(f"[5/5] Exporting processed training data to {PROCESSED_DATA_PATH}...")
    processed_df.to_csv(PROCESSED_DATA_PATH, index=False)
    print(f"[SUCCESS] Preprocessed dataset ready! Total rows: {len(processed_df)}")
    return processed_df


if __name__ == "__main__":
    run_pipeline()
