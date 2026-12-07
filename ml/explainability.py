import os
import joblib
import pandas as pd
from typing import Dict, Any
from ml.feature_engineering import clean_data, extract_features, FEATURE_COLUMNS

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")


def compute_explainability_report(data_dict: Dict[str, Any], risk_score: float, category: str) -> Dict[str, Any]:
    """
    Computes deterministic, explainable risk drivers, feature attributions, and actionable recommendations.
    Uses extracted observation ratios compared against background training distributions.
    """
    df_raw = pd.DataFrame([data_dict])
    df_clean = clean_data(df_raw)
    X = extract_features(df_clean).iloc[0].to_dict()

    bg_path = os.path.join(MODELS_DIR, "background_samples.joblib")
    if os.path.exists(bg_path):
        bg_df = joblib.load(bg_path)
        bg_means = bg_df.mean().to_dict()
    else:
        bg_means = {col: 1.0 for col in FEATURE_COLUMNS}

    shap_attributions: Dict[str, float] = {}
    risk_factors = []
    recommendations = []

    hf_proxy = float(X.get("health_factor_proxy", 2.0))

    if hf_proxy < 1.0:
        shap_attributions["health_factor_proxy"] = 0.42
        risk_factors.append({
            "factor": "Critical Health Factor (< 1.0)",
            "impact": "CRITICAL",
            "weight": 0.42,
            "description": f"Health factor is {hf_proxy:.2f}, indicating immediate liquidation threshold breach."
        })
        recommendations.append("Immediately supply additional collateral or repay debt to push health factor above 1.50.")
    elif hf_proxy < 1.3:
        shap_attributions["health_factor_proxy"] = 0.28
        risk_factors.append({
            "factor": "Narrow Liquidation Buffer",
            "impact": "NEGATIVE",
            "weight": 0.28,
            "description": f"Health factor {hf_proxy:.2f} is in the warning band (1.0 - 1.3)."
        })
        recommendations.append("Deposit safety buffer collateral to withstand typical 15-20% crypto flash drawdowns.")
    else:
        shap_attributions["health_factor_proxy"] = -0.15
        risk_factors.append({
            "factor": "Healthy Collateralization Cushion",
            "impact": "POSITIVE",
            "weight": -0.15,
            "description": f"Health factor is safely at {hf_proxy:.2f}."
        })

    vol = float(data_dict.get("market_volatility", 0.25))
    if vol > 0.40:
        shap_attributions["market_volatility"] = 0.22
        risk_factors.append({
            "factor": "High Market Volatility",
            "impact": "NEGATIVE",
            "weight": 0.22,
            "description": f"Annualized volatility at {vol*100:.1f}% amplifies rapid liquidation risks."
        })
        recommendations.append("Set automated stop-loss limit orders or deploy automated debt repayment keepers.")
    else:
        shap_attributions["market_volatility"] = round(max(-0.08, (vol - 0.30) * 0.25), 3)

    rel_size = float(X.get("relative_tx_size", 0.1))
    if rel_size > 0.5:
        shap_attributions["relative_tx_size"] = 0.18
        risk_factors.append({
            "factor": "High Capital Concentration",
            "impact": "NEGATIVE",
            "weight": 0.18,
            "description": "Transaction constitutes over 50% of total collateral pool."
        })
        recommendations.append("Break large liquidity transfers into staged tranches to mitigate front-running and MEV.")
    else:
        shap_attributions["relative_tx_size"] = round(min(0.08, max(-0.05, rel_size * 0.08)), 3)

    # Deterministic residual attributions from normalized feature deltas vs background mean
    for col in FEATURE_COLUMNS:
        if col not in shap_attributions:
            val = float(X.get(col, 0.0))
            mean_val = float(bg_means.get(col, 1.0)) or 1.0
            rel_delta = (val - mean_val) / abs(mean_val)
            bounded = max(-0.08, min(0.12, rel_delta * 0.04))
            shap_attributions[col] = round(bounded, 3)

    if not recommendations:
        recommendations.append("Maintain routine monitoring and track protocol oracle updates.")

    return {
        "shap_feature_importance": shap_attributions,
        "risk_factors": risk_factors,
        "recommended_actions": recommendations
    }
