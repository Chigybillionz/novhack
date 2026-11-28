import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, roc_auc_score
from sklearn.model_selection import train_test_split

# 1. Load dataset
df = pd.read_csv("data/UCI_Credit_Card.csv")

# 2. Engineer Stockpile-aligned financial & sustainability features
pay_status_cols = ["PAY_0", "PAY_2", "PAY_3", "PAY_4", "PAY_5", "PAY_6"]
bill_cols = ["BILL_AMT1", "BILL_AMT2", "BILL_AMT3", "BILL_AMT4", "BILL_AMT5", "BILL_AMT6"]
pay_amt_cols = ["PAY_AMT1", "PAY_AMT2", "PAY_AMT3", "PAY_AMT4", "PAY_AMT5", "PAY_AMT6"]

# Count months paid on time (<= 0 means duly paid or no consumption)
df["on_time_months"] = (df[pay_status_cols] <= 0).sum(axis=1)
df["avg_delay_severity"] = df[pay_status_cols].clip(lower=0).mean(axis=1)

# Capital & resource efficiency ratios
total_billed = df[bill_cols].clip(lower=0).sum(axis=1)
total_paid = df[pay_amt_cols].clip(lower=0).sum(axis=1)

df["utilization_ratio"] = (df[bill_cols].mean(axis=1) / df["LIMIT_BAL"]).clip(0, 2)
df["payment_coverage_ratio"] = np.where(
    total_billed > 0, (total_paid / total_billed).clip(0, 2), 1.0
)

# 3. Select features & target (1 = qualifies for formal credit / low default risk)
features = [
    "LIMIT_BAL",
    "AGE",
    "on_time_months",
    "avg_delay_severity",
    "utilization_ratio",
    "payment_coverage_ratio",
    "PAY_0",
    "PAY_2",
    "PAY_3",
]

X = df[features]
y = 1 - df["default.payment.next.month"]  # Invert so 1 = Creditworthy / Eligible

# 4. Train/test split (stratified due to class imbalance)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# 5. Train Random Forest Classifier
model = RandomForestClassifier(
    n_estimators=200,
    max_depth=10,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1,
)
model.fit(X_train, y_train)

# 6. Evaluate
preds = model.predict(X_test)
probs = model.predict_proba(X_test)[:, 1]

print("ROC-AUC Score:", round(roc_auc_score(y_test, probs), 4))
print("\nClassification Report:\n", classification_report(y_test, preds))

# 7. Save model artifact for Stockpile API integration
os.makedirs("models", exist_ok=True)
joblib.dump(model, "models/stockpile_credit_sustainability_model.joblib")
print("Saved model to models/stockpile_credit_sustainability_model.joblib")
