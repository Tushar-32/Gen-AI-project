import os
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, roc_auc_score, accuracy_score
from sklearn.ensemble import IsolationForest, GradientBoostingClassifier

from ml.feature_engineering import clean_data, extract_features, FEATURE_COLUMNS

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
DATASETS_DIR = os.path.join(os.path.dirname(__file__), "datasets")
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(DATASETS_DIR, exist_ok=True)

xgb = None
try:
    import xgboost as _xgb
    xgb = _xgb
except Exception:
    pass

shap = None
try:
    import shap as _shap
    shap = _shap
except Exception:
    pass

def generate_synthetic_defi_dataset(n_samples: int = 5000, random_state: int = 42) -> pd.DataFrame:
    """
    Generate realistic synthetic DeFi transaction and lending risk data.
    Clearly labeled synthetic demonstration data adhering to academic lending simulation distributions.
    """
    np.random.seed(random_state)
    
    # 1. Base amounts
    amounts = np.random.exponential(scale=15000, size=n_samples) + 100
    collateral_values = np.random.exponential(scale=85000, size=n_samples) + 500
    
    # Borrowed amount typically between 20% and 95% of collateral
    borrow_multipliers = np.random.uniform(0.1, 1.05, size=n_samples)
    borrowed_amounts = collateral_values * borrow_multipliers
    
    asset_prices = np.random.uniform(1500, 4200, size=n_samples) # ETH price
    market_volatilities = np.random.beta(a=2, b=5, size=n_samples) * 1.2 # Beta distributed volatility
    
    df = pd.DataFrame({
        "amount": amounts,
        "collateral_value": collateral_values,
        "borrowed_amount": borrowed_amounts,
        "asset_price": asset_prices,
        "market_volatility": market_volatilities
    })
    
    # Calculate health factor proxy
    hf = (df["collateral_value"] * 0.8) / (df["borrowed_amount"] + 1e-4)
    debt_ratio = df["borrowed_amount"] / (df["collateral_value"] + 1e-4)
    vol_risk = df["market_volatility"]
    
    # Formulate ground truth risk category
    # 0: LOW, 1: MEDIUM, 2: HIGH, 3: CRITICAL
    labels = []
    risk_scores = []
    
    for i in range(n_samples):
        h = hf.iloc[i]
        dr = debt_ratio.iloc[i]
        v = vol_risk.iloc[i]
        amt = amounts[i]
        
        # Calculate raw score 0 - 100
        score = 0.0
        if h < 1.0:
            score += 55.0 + np.random.uniform(25, 40)
        elif h < 1.2:
            score += 35.0 + np.random.uniform(15, 25)
        elif h < 1.5:
            score += 15.0 + np.random.uniform(5, 15)
        else:
            score += np.random.uniform(2, 10)
            
        score += min(v * 25.0, 20.0)
        if amt > 100000:
            score += min((amt / 100000) * 5.0, 15.0)
            
        score = min(max(score, 2.0), 99.0)
        risk_scores.append(score)
        
        if score < 25.0:
            labels.append(0) # LOW
        elif score < 50.0:
            labels.append(1) # MEDIUM
        elif score < 75.0:
            labels.append(2) # HIGH
        else:
            labels.append(3) # CRITICAL
            
    df["risk_score"] = risk_scores
    df["risk_category_id"] = labels
    return df

def train_and_save_models():
    print("Generating synthetic DeFi risk dataset...")
    raw_df = generate_synthetic_defi_dataset(n_samples=6000)
    dataset_path = os.path.join(DATASETS_DIR, "synthetic_defi_risk_dataset.csv")
    raw_df.to_csv(dataset_path, index=False)
    print(f"Dataset saved to: {dataset_path}")
    
    # Feature extraction
    X = extract_features(clean_data(raw_df))
    y = raw_df["risk_category_id"]
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # 1. Train Gradient Boosted Multi-Class Risk Classifier (XGBoost if runtime available, else sklearn GradientBoosting)
    if xgb is not None:
        print("Training XGBoost Classifier...")
        clf = xgb.XGBClassifier(
            n_estimators=120,
            max_depth=4,
            learning_rate=0.08,
            objective="multi:softprob",
            num_class=4,
            random_state=42,
            eval_metric="mlogloss"
        )
    else:
        print("Training Scikit-learn GradientBoostingClassifier...")
        clf = GradientBoostingClassifier(
            n_estimators=120,
            max_depth=4,
            learning_rate=0.08,
            random_state=42
        )
    clf.fit(X_train, y_train)
    
    y_pred = clf.predict(X_test)
    y_prob = clf.predict_proba(X_test)
    
    acc = accuracy_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob, multi_class="ovr")
    print(f"Risk Classifier Test Accuracy: {acc:.4f}, ROC-AUC (OVR): {auc:.4f}")
    
    model_path = os.path.join(MODELS_DIR, "xgboost_risk_model.joblib")
    joblib.dump(clf, model_path)
    print(f"Saved Risk Classifier model to {model_path}")
    
    # 2. Train Isolation Forest for Transaction Anomaly Detection
    print("Training Isolation Forest Anomaly Detector...")
    iso_forest = IsolationForest(
        n_estimators=100,
        contamination=0.05,
        random_state=42
    )
    iso_forest.fit(X_train)
    
    iso_path = os.path.join(MODELS_DIR, "isolation_forest_anomaly.joblib")
    joblib.dump(iso_forest, iso_path)
    print(f"Saved Isolation Forest to {iso_path}")
    
    # 3. Save background dataset for explainability
    bg_path = os.path.join(MODELS_DIR, "background_samples.joblib")
    joblib.dump(X_train.sample(n=100, random_state=42), bg_path)
    print(f"Saved background samples to {bg_path}")
    
    print("ML Pipeline training and serialization complete!")

if __name__ == "__main__":
    train_and_save_models()
