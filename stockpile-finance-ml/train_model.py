#!/usr/bin/env python3
"""
Stockpile Finance ML: Credit Risk & Default Prediction
------------------------------------------------------
Trains a credit default prediction model using client financial profile
and repayment history (UCI Credit Card dataset schema).

Outputs:
- models/credit_default_model.joblib (Trained model pipeline)
- models/feature_metadata.json (Feature column metadata)
"""

import os
import sys
import json
import argparse
import numpy as np
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score,
    roc_auc_score,
    f1_score,
    classification_report,
    confusion_matrix,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "data", "UCI_Credit_Card.csv")
MODEL_DIR = os.path.join(BASE_DIR, "models")
MODEL_FILE = os.path.join(MODEL_DIR, "credit_default_model.joblib")
METADATA_FILE = os.path.join(MODEL_DIR, "feature_metadata.json")


def load_dataset(csv_path=DATA_PATH):
    """Loads and standardizes dataset column names."""
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"Dataset not found at: {csv_path}")

    print(f"[*] Loading dataset from: {csv_path}")
    df = pd.read_csv(csv_path)

    # Clean / standardize column headers
    df.columns = [c.strip().lower().replace(" ", "_").replace(".", "_") for c in df.columns]

    # Target column mapping
    target_candidates = ["default_payment_next_month", "default", "target"]
    target_col = None
    for cand in target_candidates:
        if cand in df.columns:
            target_col = cand
            break

    if not target_col:
        raise ValueError(
            f"Could not locate target default column. Columns available: {list(df.columns)}"
        )

    # Standardize PAY_0 -> pay_1 if present
    if "pay_0" in df.columns and "pay_1" not in df.columns:
        df = df.rename(columns={"pay_0": "pay_1"})

    print(f"[*] Loaded {len(df)} records with {len(df.columns)} columns.")
    print(f"[*] Target column: '{target_col}'")
    return df, target_col


def engineer_features(df):
    """Creates practical credit risk domain features."""
    data = df.copy()

    # Drop ID column if present
    if "id" in data.columns:
        data = data.drop(columns=["id"])

    # 1. Credit utilization ratio in latest billing cycle
    if "bill_amt1" in data.columns and "limit_bal" in data.columns:
        data["utilization_rate"] = data["bill_amt1"] / (data["limit_bal"] + 1)
        data["utilization_rate"] = data["utilization_rate"].clip(lower=0, upper=5)

    # 2. Payment-to-bill ratio (repayment adequacy)
    if "pay_amt1" in data.columns and "bill_amt1" in data.columns:
        data["pay_to_bill_ratio"] = data["pay_amt1"] / (data["bill_amt1"].abs() + 1)
        data["pay_to_bill_ratio"] = data["pay_to_bill_ratio"].clip(lower=0, upper=5)

    # 3. Maximum repayment delay across the 6-month cycle
    pay_cols = [c for c in data.columns if c.startswith("pay_") and not c.startswith("pay_amt")]
    if pay_cols:
        data["max_delay"] = data[pay_cols].max(axis=1)

    return data


def train(data_path=DATA_PATH, output_model_path=MODEL_FILE):
    """Full training pipeline."""
    os.makedirs(MODEL_DIR, exist_ok=True)

    df, target_col = load_dataset(data_path)
    df_engineered = engineer_features(df)

    # Separate X and y
    y = df_engineered[target_col].astype(int)
    X = df_engineered.drop(columns=[target_col])

    feature_cols = list(X.columns)

    print(f"[*] Features used ({len(feature_cols)}): {feature_cols}")
    print(f"[*] Class distribution: 0 (Good) = {(y == 0).sum()}, 1 (Default) = {(y == 1).sum()}")

    # Stratified Train/Test Split
    test_size = 0.25 if len(X) < 100 else 0.20
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=42, stratify=y
    )

    # Feature Scaling
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Train Random Forest with class weighting
    print("\n[*] Training Random Forest Classifier...")
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=8,
        min_samples_split=4,
        class_weight="balanced",
        random_state=42,
    )
    model.fit(X_train_scaled, y_train)

    # Predictions & Evaluation
    y_pred = model.predict(X_test_scaled)
    y_proba = model.predict_proba(X_test_scaled)[:, 1]

    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    try:
        roc = roc_auc_score(y_test, y_proba)
    except ValueError:
        roc = 0.5

    print("\n" + "=" * 50)
    print("           MODEL EVALUATION RESULTS")
    print("=" * 50)
    print(f"Accuracy:  {acc:.4f}")
    print(f"F1-Score:  {f1:.4f}")
    print(f"ROC-AUC:   {roc:.4f}")
    print("\nClassification Report:\n", classification_report(y_test, y_pred, zero_division=0))
    print("Confusion Matrix:\n", confusion_matrix(y_test, y_pred))
    print("=" * 50)

    # Save Pipeline Bundle
    pipeline_artifact = {
        "model": model,
        "scaler": scaler,
        "feature_names": feature_cols,
        "metrics": {"accuracy": acc, "f1": f1, "roc_auc": roc},
    }
    joblib.dump(pipeline_artifact, output_model_path)
    print(f"\n[+] Saved model artifact to: {output_model_path}")

    # Save Feature Metadata JSON
    metadata = {
        "model_type": "RandomForestClassifier",
        "feature_names": feature_cols,
        "target": target_col,
        "num_features": len(feature_cols),
        "test_metrics": {"accuracy": float(acc), "f1": float(f1), "roc_auc": float(roc)},
    }
    with open(METADATA_FILE, "w") as f:
        json.dump(metadata, f, indent=2)
    print(f"[+] Saved feature metadata to: {METADATA_FILE}")

    return pipeline_artifact


def predict_risk(sample_dict, model_path=MODEL_FILE):
    """
    Inference helper for predicting default probability on a single merchant / borrower profile.
    """
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model not found. Run training first: python train_model.py")

    artifact = joblib.load(model_path)
    model = artifact["model"]
    scaler = artifact["scaler"]
    expected_features = artifact["feature_names"]

    # Convert dictionary to DataFrame
    df_sample = pd.DataFrame([sample_dict])
    df_sample = engineer_features(df_sample)

    # Ensure all expected columns exist
    for col in expected_features:
        if col not in df_sample.columns:
            df_sample[col] = 0

    df_sample = df_sample[expected_features]
    scaled_data = scaler.transform(df_sample)

    default_prob = model.predict_proba(scaled_data)[0][1]
    is_default = int(default_prob >= 0.5)

    risk_level = "LOW"
    if default_prob > 0.65:
        risk_level = "HIGH"
    elif default_prob > 0.35:
        risk_level = "MEDIUM"

    return {
        "default_probability": round(float(default_prob), 4),
        "prediction": is_default,
        "risk_level": risk_level,
        "credit_decision": "REJECT" if risk_level == "HIGH" else "APPROVE",
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Stockpile Credit Risk Prediction Model")
    parser.add_argument("--train", action="store_true", help="Train model on dataset")
    parser.add_argument("--data", type=str, default=DATA_PATH, help="Path to input CSV data")
    parser.add_argument("--demo-predict", action="store_true", help="Run a demo inference check")
    args = parser.parse_args()

    if args.demo_predict:
        sample = {
            "limit_bal": 50000,
            "sex": 1,
            "education": 2,
            "marriage": 1,
            "age": 30,
            "pay_1": 2,
            "pay_2": 2,
            "pay_3": 0,
            "pay_4": 0,
            "pay_5": 0,
            "pay_6": 0,
            "bill_amt1": 45000,
            "bill_amt2": 43000,
            "bill_amt3": 40000,
            "bill_amt4": 30000,
            "bill_amt5": 20000,
            "bill_amt6": 10000,
            "pay_amt1": 1000,
            "pay_amt2": 1000,
            "pay_amt3": 2000,
            "pay_amt4": 2000,
            "pay_amt5": 2000,
            "pay_amt6": 2000,
        }
        res = predict_risk(sample)
        print("\n[*] Demo Credit Risk Prediction Result:")
        print(json.dumps(res, indent=2))
    else:
        # Default behavior: train the model
        train(args.data)
