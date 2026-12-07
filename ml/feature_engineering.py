import pandas as pd
import numpy as np

FEATURE_COLUMNS = [
    "amount",
    "collateral_value",
    "borrowed_amount",
    "collateral_ratio",
    "health_factor_proxy",
    "debt_to_collateral",
    "market_volatility",
    "relative_tx_size",
    "volatility_adjusted_debt"
]

def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """Preprocess raw input data and fill missing values."""
    df = df.copy()
    numeric_cols = ["amount", "collateral_value", "borrowed_amount", "asset_price", "market_volatility"]
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0)
    return df

def extract_features(df: pd.DataFrame) -> pd.DataFrame:
    """Engineer DeFi specific financial risk ratios."""
    df = df.copy()
    
    # Avoid zero divisions
    safe_borrowed = df["borrowed_amount"].replace(0, 0.0001)
    safe_collateral = df["collateral_value"].replace(0, 0.0001)
    
    # 1. Collateral ratio (Collateral / Borrowed)
    df["collateral_ratio"] = df["collateral_value"] / safe_borrowed
    
    # 2. Health factor proxy using typical 0.8 liquidation threshold
    df["health_factor_proxy"] = (df["collateral_value"] * 0.8) / safe_borrowed
    
    # 3. Debt to collateral
    df["debt_to_collateral"] = df["borrowed_amount"] / safe_collateral
    
    # 4. Relative transaction size against collateral
    df["relative_tx_size"] = df["amount"] / safe_collateral
    
    # 5. Volatility adjusted debt burden
    df["volatility_adjusted_debt"] = df["borrowed_amount"] * (1.0 + df["market_volatility"])
    
    # Fill any remaining NaNs or Infs
    for col in FEATURE_COLUMNS:
        if col in df.columns:
            df[col] = df[col].replace([np.inf, -np.inf], 999.0).fillna(0.0)
            
    return df[FEATURE_COLUMNS]

