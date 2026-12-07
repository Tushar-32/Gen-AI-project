import os
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any, Tuple, List
from ml.feature_engineering import clean_data, extract_features, FEATURE_COLUMNS

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
CATEGORIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]

class RiskPredictor:
    def __init__(self):
        self.model_path = os.path.join(MODELS_DIR, "xgboost_risk_model.joblib")
        self.iso_path = os.path.join(MODELS_DIR, "isolation_forest_anomaly.joblib")
        self.model = None
        self.iso_forest = None
        self._load_models()

    def _load_models(self):
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
        if os.path.exists(self.iso_path):
            self.iso_forest = joblib.load(self.iso_path)

    def predict_risk(self, data_dict: Dict[str, Any]) -> Tuple[float, str, float, Dict[str, float]]:
        """
        Runs prediction on raw DeFi risk transaction input.
        Returns:
            - risk_score (0.0 to 100.0)
            - risk_category ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')
            - confidence (0.0 to 1.0)
            - feature_importances (dict of feature -> relative importance)
        """
        df_raw = pd.DataFrame([data_dict])
        df_clean = clean_data(df_raw)
        X = extract_features(df_clean)

        if self.model is not None:
            probas = self.model.predict_proba(X)[0]
            cat_idx = int(np.argmax(probas))
            category = CATEGORIES[cat_idx]
            confidence = float(probas[cat_idx])

            # Calculate continuous 0-100 risk score
            # Weight: Low=12.5, Med=37.5, High=62.5, Critical=87.5
            weights = np.array([12.5, 37.5, 62.5, 87.5])
            raw_score = float(np.sum(probas * weights))
            
            # Incorporate health factor strictly if provided
            collateral = float(data_dict.get("collateral_value", 0))
            borrowed = float(data_dict.get("borrowed_amount", 0))
            if borrowed > 0:
                hf = (collateral * 0.8) / borrowed
                if hf < 1.0:
                    raw_score = max(raw_score, 82.0)
                    category = "CRITICAL"
                elif hf < 1.2:
                    raw_score = max(raw_score, 65.0)
                    if category == "LOW":
                        category = "HIGH"

            # Feature importance calculation
            feat_imp = {}
            if hasattr(self.model, "feature_importances_"):
                for col, imp in zip(FEATURE_COLUMNS, self.model.feature_importances_):
                    feat_imp[col] = round(float(imp), 4)
            else:
                for col in FEATURE_COLUMNS:
                    feat_imp[col] = 1.0 / len(FEATURE_COLUMNS)

            return round(min(max(raw_score, 1.0), 99.0), 1), category, round(confidence, 3), feat_imp
        else:
            # Heuristic baseline
            return 35.0, "MEDIUM", 0.70, {col: 0.11 for col in FEATURE_COLUMNS}

    def detect_anomaly(self, data_dict: Dict[str, Any]) -> Tuple[float, bool]:
        """
        Returns anomaly_score (0.0 to 1.0, higher is more anomalous) and is_anomaly (boolean).
        """
        df_raw = pd.DataFrame([data_dict])
        df_clean = clean_data(df_raw)
        X = extract_features(df_clean)

        if self.iso_forest is not None:
            # decision_function gives negative values for anomalies, positive for normal
            raw_score = self.iso_forest.decision_function(X)[0]
            # Normalize roughly to 0.0 - 1.0 where 1.0 is extremely anomalous
            anomaly_score = float(1.0 / (1.0 + np.exp(raw_score * 4.0)))
            pred = self.iso_forest.predict(X)[0] # -1 for anomaly, 1 for normal
            is_anomaly = bool(pred == -1)
            return round(anomaly_score, 3), is_anomaly
        else:
            amt = float(data_dict.get("amount", 0))
            is_anomaly = amt > 100000
            return (0.85 if is_anomaly else 0.15), is_anomaly

predictor = RiskPredictor()

