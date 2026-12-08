#!/usr/bin/env python3
"""
Stockpile Finance ML Engine - Model Training Pipeline
TCC'26 Calabar Build Hackathon (Sustainable Finance & Financial Inclusion)
------------------------------------------------------------------------
Trains two production-grade models on preprocessed data:
  1. Financial Inclusion & Credit Readiness Classifier (RandomForestClassifier)
     - Predicts probability of qualifying for / using formal financial services.
  2. Sustainability & Resource Efficiency Regressor (RandomForestRegressor)
     - Scores business on resource efficiency, low-waste capital cycle, and climate resilience (0-100).
"""

import os
import json
import joblib
import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.metrics import (
    accuracy_score,
    roc_auc_score,
    f1_score,
    precision_score,
    recall_score,
    classification_report,
    r2_score,
    mean_absolute_error,
    root_mean_squared_error,
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")
PROCESSED_DATA_PATH = os.path.join(ARTIFACTS_DIR, "processed_training_data.csv")

MODEL_INCLUSION_PATH = os.path.join(ARTIFACTS_DIR, "credit_inclusion_model.joblib")
MODEL_SUSTAINABILITY_PATH = os.path.join(ARTIFACTS_DIR, "sustainability_model.joblib")
SCALER_PATH = os.path.join(ARTIFACTS_DIR, "feature_scaler.joblib")
METADATA_PATH = os.path.join(ARTIFACTS_DIR, "feature_metadata.json")


def load_processed_data():
    """Loads preprocessed dataset from artifacts."""
    if not os.path.exists(PROCESSED_DATA_PATH):
        raise FileNotFoundError(f"Missing processed data at {PROCESSED_DATA_PATH}. Run preprocess.py first.")

    print(f"[*] Loading processed data from {PROCESSED_DATA_PATH}...")
    df = pd.read_csv(PROCESSED_DATA_PATH)
    print(f"[*] Loaded {len(df)} records with {len(df.columns)} columns.")
    return df


def train_models():
    """Executes dual model training and exports evaluation artifacts."""
    df = load_processed_data()

    # Core Features (Micro-Behavioral + Macro-Country Context)
    feature_cols = [
        "LIMIT_BAL",
        "AGE",
        "on_time_months",
        "repayment_consistency_score",
        "avg_delay_severity",
        "max_delay_months",
        "cashflow_utilization_ratio",
        "payment_coverage_ratio",
        "bill_volatility_idx",
        "PAY_0",
        "PAY_2",
        "PAY_3",
        "PAY_4",
        "PAY_5",
        "PAY_6",
        "macro_inclusion_index",
        "macro_sustainability_index",
        "anydigpayment",
        "emergency_fund_resilience",
        "climate_shock_exposure",
    ]

    X = df[feature_cols].copy()
    y_inclusion = df["financial_inclusion_eligible"].astype(int)
    y_sustainability = df["sustainability_score"].astype(float)

    print(f"[*] Training on {len(feature_cols)} engineered features.")

    # Train / Test Split (80 / 20 stratified by inclusion label)
    X_train, X_test, y_inc_train, y_inc_test, y_sust_train, y_sust_test = train_test_split(
        X, y_inclusion, y_sustainability, test_size=0.20, random_state=42, stratify=y_inclusion
    )

    # Standardize numerical features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # =========================================================================
    # MODEL 1: Financial Inclusion & Credit Readiness Classifier
    # =========================================================================
    print("\n" + "=" * 60)
    print(" [MODEL 1] TRAINING FINANCIAL INCLUSION & CREDIT READINESS CLASSIFIER")
    print("=" * 60)

    clf_inclusion = RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )
    clf_inclusion.fit(X_train_scaled, y_inc_train)

    inc_preds = clf_inclusion.predict(X_test_scaled)
    inc_probs = clf_inclusion.predict_proba(X_test_scaled)[:, 1]

    inc_acc = accuracy_score(y_inc_test, inc_preds)
    inc_roc = roc_auc_score(y_inc_test, inc_probs)
    inc_f1 = f1_score(y_inc_test, inc_preds)
    inc_prec = precision_score(y_inc_test, inc_preds)
    inc_rec = recall_score(y_inc_test, inc_preds)

    print(f"Accuracy:  {inc_acc:.4f}")
    print(f"ROC-AUC:   {inc_roc:.4f}")
    print(f"Precision: {inc_prec:.4f}")
    print(f"Recall:    {inc_rec:.4f}")
    print(f"F1-Score:  {inc_f1:.4f}")
    print("\nClassification Report:\n", classification_report(y_inc_test, inc_preds))

    # Feature Importance for Inclusion
    importances_inc = dict(
        sorted(
            zip(feature_cols, clf_inclusion.feature_importances_),
            key=lambda x: x[1],
            reverse=True,
        )
    )
    print("Top 5 Drivers of Financial Inclusion & Credit Readiness:")
    for k, v in list(importances_inc.items())[:5]:
        print(f"  - {k}: {v:.4f}")

    # =========================================================================
    # MODEL 2: Sustainability & Resource Efficiency Regressor
    # =========================================================================
    print("\n" + "=" * 60)
    print(" [MODEL 2] TRAINING SUSTAINABILITY & RESOURCE EFFICIENCY REGRESSOR")
    print("=" * 60)

    reg_sustainability = RandomForestRegressor(
        n_estimators=150,
        max_depth=10,
        random_state=42,
        n_jobs=-1,
    )
    reg_sustainability.fit(X_train_scaled, y_sust_train)

    sust_preds = reg_sustainability.predict(X_test_scaled)

    sust_r2 = r2_score(y_sust_test, sust_preds)
    sust_mae = mean_absolute_error(y_sust_test, sust_preds)
    sust_rmse = root_mean_squared_error(y_sust_test, sust_preds)

    print(f"R² Score:  {sust_r2:.4f}")
    print(f"MAE:       {sust_mae:.4f} points")
    print(f"RMSE:      {sust_rmse:.4f} points")

    # Feature Importance for Sustainability
    importances_sust = dict(
        sorted(
            zip(feature_cols, reg_sustainability.feature_importances_),
            key=lambda x: x[1],
            reverse=True,
        )
    )
    print("Top 5 Drivers of Resource Efficiency & Sustainable Restocking:")
    for k, v in list(importances_sust.items())[:5]:
        print(f"  - {k}: {v:.4f}")

    # =========================================================================
    # SAVE PRODUCTION ARTIFACTS
    # =========================================================================
    print("\n[*] Saving trained model artifacts with compression...")
    joblib.dump(clf_inclusion, MODEL_INCLUSION_PATH, compress=3)
    joblib.dump(reg_sustainability, MODEL_SUSTAINABILITY_PATH, compress=3)
    joblib.dump(scaler, SCALER_PATH, compress=3)

    metadata = {
        "features": feature_cols,
        "models": {
            "financial_inclusion_classifier": {
                "algorithm": "RandomForestClassifier",
                "accuracy": round(float(inc_acc), 4),
                "roc_auc": round(float(inc_roc), 4),
                "precision": round(float(inc_prec), 4),
                "recall": round(float(inc_rec), 4),
                "f1_score": round(float(inc_f1), 4),
                "top_drivers": {k: round(float(v), 4) for k, v in list(importances_inc.items())[:8]},
            },
            "sustainability_regressor": {
                "algorithm": "RandomForestRegressor",
                "r2_score": round(float(sust_r2), 4),
                "mae": round(float(sust_mae), 4),
                "rmse": round(float(sust_rmse), 4),
                "top_drivers": {k: round(float(v), 4) for k, v in list(importances_sust.items())[:8]},
            },
        },
        "sample_size": len(df),
        "test_size": len(X_test),
    }

    with open(METADATA_PATH, "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"  [+] Saved Inclusion Classifier to: {MODEL_INCLUSION_PATH}")
    print(f"  [+] Saved Sustainability Regressor to: {MODEL_SUSTAINABILITY_PATH}")
    print(f"  [+] Saved Feature Scaler to: {SCALER_PATH}")
    print(f"  [+] Saved Feature Metadata to: {METADATA_PATH}")
    print("\n[SUCCESS] Dual-target ML Engine successfully trained and persisted!")


if __name__ == "__main__":
    train_models()
