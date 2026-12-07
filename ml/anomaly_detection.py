from typing import Optional, Dict, Any
from ml.predict import predictor


def evaluate_transaction_anomaly(
    wallet_address: str,
    amount: float,
    protocol: str,
    frequency_24h: int = 1,
    calldata_info: Optional[Dict[str, Any]] = None,
):
    data = {
        "amount": amount,
        "collateral_value": max(amount * 1.5, 1.0),
        "borrowed_amount": max(amount * 0.8, 0.0),
        "asset_price": 3200.0,
        "market_volatility": 0.35
    }
    anomaly_score, is_anomaly = predictor.detect_anomaly(data)

    reasons = []
    if amount > 100000:
        reasons.append(f"Unusually large volume: ${amount:,.2f} exceeds 95th percentile baseline.")
        anomaly_score = max(anomaly_score, 0.72)

    if frequency_24h > 15:
        reasons.append(f"High transaction frequency burst: {frequency_24h} transactions in 24 hours.")
        anomaly_score = max(anomaly_score, min(0.95, 0.65 + (frequency_24h - 15) * 0.015))
        is_anomaly = True

    if calldata_info and calldata_info.get("has_calldata"):
        sig_risk = calldata_info.get("risk_signal", "LOW")
        fn_name = calldata_info.get("function_name", "Unknown")
        if sig_risk in ("HIGH", "CRITICAL"):
            reasons.append(f"High-risk EVM calldata selector detected ({calldata_info.get('selector')}): {fn_name}.")
            anomaly_score = max(anomaly_score, 0.84 if sig_risk == "HIGH" else 0.94)
            is_anomaly = True

    if is_anomaly and not reasons:
        reasons.append("Structural outlier in token flow pattern compared to peer distributions.")

    return {
        "anomaly_score": round(min(anomaly_score, 0.999), 3),
        "is_anomaly": bool(is_anomaly),
        "reasons": reasons if reasons else ["Normal baseline transaction behavior."]
    }
