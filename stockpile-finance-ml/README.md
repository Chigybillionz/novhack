# Stockpile Finance ML

Machine learning pipeline for **Credit Scoring & Default Risk Prediction** tailored for Stockpile informal commerce and trade credit management.

## 📁 Directory Structure

```
stockpile-finance-ml/
├── data/
│   └── UCI_Credit_Card.csv      # Credit client demographic & repayment dataset
├── models/
│   ├── credit_default_model.joblib  # Trained model & scaler artifact
│   └── feature_metadata.json         # Feature list and performance metrics
├── train_model.py               # Complete training, evaluation & inference script
├── requirements.txt             # Python ML dependencies
└── README.md                    # Documentation
```

## 🚀 Setup & Installation

### 1. Create a Python Virtual Environment

```bash
cd stockpile-finance-ml
py -m venv venv
```

Activate the environment:
- **Windows (Command Prompt / PowerShell)**:
  ```powershell
  .\venv\Scripts\activate
  ```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

## 🧠 Training the Model

Train the Random Forest model on the dataset:

```bash
python train_model.py
```

Or run with a custom CSV path:
```bash
python train_model.py --data data/UCI_Credit_Card.csv
```

### Outputs
- `models/credit_default_model.joblib`: Combined model artifact containing the trained Random Forest classifier, feature scaler, and feature column names.
- `models/feature_metadata.json`: Metadata with accuracy, ROC-AUC score, and feature list.

## 🔍 Testing Inference

Test a sample debtor/applicant profile to receive an instant credit decision:

```bash
python train_model.py --demo-predict
```

Output:
```json
{
  "default_probability": 0.724,
  "prediction": 1,
  "risk_level": "HIGH",
  "credit_decision": "REJECT"
}
```

## 💡 Integration with Stockpile Backend

You can import `predict_risk` directly in Python or serve it as a REST API endpoint for the Node.js backend to evaluate debtor credit limits automatically.
