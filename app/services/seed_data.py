import random
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.entities import Protocol, Transaction, Alert, User, RiskAnalysis
from app.core.security import get_password_hash

PROTOCOLS_SEED = [
    {"name": "Aave V3", "network": "Ethereum", "contract_address": "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2", "risk_status": "SECURE", "tvl": 12850000000.0},
    {"name": "Compound V3", "network": "Ethereum", "contract_address": "0xc3d688B66703497DAA19211EEdff47f25384cdc3", "risk_status": "SECURE", "tvl": 3420000000.0},
    {"name": "Uniswap V3", "network": "Ethereum", "contract_address": "0x1F98431c8aD98523631AE4a59f267346ea31F984", "risk_status": "SECURE", "tvl": 5890000000.0},
    {"name": "Curve Finance", "network": "Ethereum", "contract_address": "0xD533a949740bb3306d119CC777fa900bA034cd52", "risk_status": "CAUTION", "tvl": 2150000000.0},
    {"name": "MakerDAO / Sky", "network": "Ethereum", "contract_address": "0x9f8F72aA9304c8B593d555F12eF6589cC3A579A2", "risk_status": "SECURE", "tvl": 7450000000.0},
    {"name": "Euler Finance V2", "network": "Ethereum", "contract_address": "0x27182842E098f60e3D576794A5bFFb0777E025d3", "risk_status": "CAUTION", "tvl": 450000000.0}
]

ALERTS_SEED = [
    {
        "alert_type": "LIQUIDATION_CASCADE_WARNING",
        "severity": "CRITICAL",
        "description": "Whale position (0x71C...849) collateral ratio dropped to 104.2% on Aave V3. Imminent $4.2M liquidation risk if ETH drops 2.1%.",
        "status": "active",
        "meta_data": {"protocol": "Aave V3", "health_factor": 1.042, "debt_usd": 4200000}
    },
    {
        "alert_type": "ANOMALOUS_FLASH_BORROW",
        "severity": "HIGH",
        "description": "Flash loan borrowing spike of $28.5M detected across Curve 3pool with circular routing to Uniswap arbitrage pool.",
        "status": "active",
        "meta_data": {"protocol": "Curve Finance", "volume_usd": 28500000}
    },
    {
        "alert_type": "ORACLE_DEVIATION_ALERT",
        "severity": "MEDIUM",
        "description": "Chainlink vs Uniswap TWAP price divergence reached 1.84% on stETH/ETH liquidity pools.",
        "status": "active",
        "meta_data": {"protocol": "Uniswap V3", "divergence_pct": 1.84}
    },
    {
        "alert_type": "SUSPICIOUS_CONTRACT_INTERACTION",
        "severity": "HIGH",
        "description": "Newly deployed unverified proxy contract initiated multiple high-frequency borrows from Euler Finance V2.",
        "status": "acknowledged",
        "meta_data": {"contract": "0x438a...92cf", "interaction_count": 42}
    },
    {
        "alert_type": "VOLATILITY_SURGE",
        "severity": "MEDIUM",
        "description": "30-day realized volatility jumped from 22.4% to 41.8% following macroeconomic derivatives expiry.",
        "status": "resolved",
        "meta_data": {"asset": "ETH", "new_volatility": 0.418}
    }
]


async def seed_database(db: AsyncSession):
    """Seed initial protocols, alerts, demo transactions, risk analyses, and analyst user."""
    res = await db.execute(select(func.count(Protocol.id)))
    count = res.scalar() or 0
    if count > 0:
        return

    # Seed Analyst User
    admin = User(
        name="Security Analyst",
        email="analyst@defishield.ai",
        password_hash=get_password_hash("defishield2026")
    )
    db.add(admin)

    # Seed Protocols
    for proto in PROTOCOLS_SEED:
        db.add(Protocol(**proto))

    # Seed Alerts
    for al in ALERTS_SEED:
        db.add(Alert(**al))

    sample_protocols = ["Aave V3", "Compound V3", "Uniswap V3", "Curve Finance", "MakerDAO / Sky"]
    wallets = [
        "0x71C946927B2B28b8FEA8c3741639c086B6fD1849",
        "0x53d284357ec70cE289D6D64134DfAc8E511c8a3D",
        "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
        "0x28C6c06298d514Db089934071355E5743bf21d60",
        "0x47ac0Fb4F2D84898e4D9E7b4DaB3C24507a6D503"
    ]
    tokens = ["ETH", "WBTC", "USDC", "DAI"]

    now = datetime.utcnow()
    seeded_txs = []
    for _ in range(40):
        rand_val = random.random()
        if rand_val > 0.85:
            score = round(random.uniform(75.0, 96.0), 1)
            cat = "CRITICAL" if score > 85 else "HIGH"
            anomaly = round(random.uniform(0.70, 0.96), 3)
            amount = round(random.uniform(250000, 3500000), 2)
        elif rand_val > 0.60:
            score = round(random.uniform(40.0, 72.0), 1)
            cat = "MEDIUM"
            anomaly = round(random.uniform(0.30, 0.65), 3)
            amount = round(random.uniform(50000, 240000), 2)
        else:
            score = round(random.uniform(5.0, 24.0), 1)
            cat = "LOW"
            anomaly = round(random.uniform(0.05, 0.25), 3)
            amount = round(random.uniform(1200, 45000), 2)

        tx = Transaction(
            transaction_hash=f"0x{random.randbytes(32).hex()}",
            wallet_address=random.choice(wallets),
            amount=amount,
            protocol=random.choice(sample_protocols),
            risk_score=score,
            risk_category=cat,
            anomaly_score=anomaly,
            network="Ethereum",
            token_symbol=random.choice(tokens),
            is_simulated=True,
            created_at=now - timedelta(hours=random.randint(1, 168), minutes=random.randint(0, 59))
        )
        db.add(tx)
        seeded_txs.append(tx)

    await db.flush()

    # Seed initial RiskAnalysis audit briefings so /reports is immediately populated
    seed_briefings = [
        (
            "CRITICAL",
            0.994,
            "Executive Risk Verdict (CRITICAL):\nThis position exhibits acute liquidation exposure with Health Factor of 0.90 on Aave V3.\n\nQuantitative Factor Breakdown:\nSHAP attribution isolates debt-to-collateral ratio (+0.42) and 30D market volatility (+0.22) as dominant drivers.\n\nRecommended Countermeasures:\nSupply 25% additional ETH/USDC collateral immediately to restore Health Factor above 1.50.",
            {"health_factor_proxy": 0.42, "market_volatility": 0.22, "relative_tx_size": 0.14},
            [{"factor": "Critical Health Factor (< 1.0)", "impact": "CRITICAL", "weight": 0.42, "description": "Health Factor of 0.90 breaches safe lending cushion."}],
            ["Supply additional collateral or repay partial debt immediately.", "Configure Chainlink price divergence alerts."],
        ),
        (
            "LOW",
            0.998,
            "Executive Risk Verdict (LOW):\nThe evaluated MakerDAO / Sky vault demonstrates strong institutional solvency with Health Factor of 2.40.\n\nQuantitative Cushion:\nHealthy collateral buffer (-0.15 risk mitigation) insulates the position against intraday flash drawdowns.",
            {"health_factor_proxy": -0.15, "market_volatility": -0.05, "relative_tx_size": 0.03},
            [{"factor": "Healthy Collateralization Cushion", "impact": "POSITIVE", "weight": -0.15, "description": "Health Factor of 2.40 provides substantial safety margin."}],
            ["Maintain routine monitoring and track protocol oracle updates."],
        ),
    ]

    for idx, (pred, conf, expl, shap_v, rf_v, actions_v) in enumerate(seed_briefings):
        tx_ref = seeded_txs[idx]
        db.add(RiskAnalysis(
            transaction_id=tx_ref.id,
            model_version="v1.0.0-xgb-isoforest",
            prediction=pred,
            confidence=conf,
            explanation=expl,
            shap_values=shap_v,
            risk_factors=rf_v,
            recommended_actions=actions_v,
            created_at=now - timedelta(hours=idx + 1)
        ))

    await db.commit()
