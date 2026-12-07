from fastapi import APIRouter, Depends
from app.schemas.api_models import LiquidationRequest, LiquidationResponse, PriceDropScenario
from app.core.security import get_current_user
from app.models.entities import User
from app.blockchain.blockchain_service import blockchain_service

router = APIRouter(prefix="/liquidation", tags=["Liquidation Risk Prediction"])


@router.post("/predict", response_model=LiquidationResponse)
async def predict_liquidation(
    payload: LiquidationRequest,
    current_user: User = Depends(get_current_user)
):
    safe_borrowed = max(payload.borrowed_value, 0.0001)
    health_factor = (payload.collateral_value * payload.liquidation_threshold) / safe_borrowed
    collat_ratio = (payload.collateral_value / safe_borrowed) * 100.0

    collateral_units = payload.collateral_value / payload.asset_price
    liquidation_price = payload.borrowed_value / (collateral_units * payload.liquidation_threshold)

    oracle_check = blockchain_service.check_oracle_deviation(payload.collateral_asset, payload.asset_price)

    if health_factor < 1.0:
        risk_level = "CRITICAL"
    elif health_factor < 1.25:
        risk_level = "HIGH"
    elif health_factor < 1.5:
        risk_level = "MODERATE"
    else:
        risk_level = "LOW"

    scenarios = []
    for drop in [0.10, 0.20, 0.30, 0.50]:
        sim_price = payload.asset_price * (1.0 - drop)
        sim_collat_val = collateral_units * sim_price
        sim_hf = (sim_collat_val * payload.liquidation_threshold) / safe_borrowed
        is_liq = sim_hf < 1.0
        shortfall = max(0.0, payload.borrowed_value - (sim_collat_val * payload.liquidation_threshold))

        scenarios.append(PriceDropScenario(
            price_drop_percent=drop * 100.0,
            simulated_price=round(sim_price, 2),
            simulated_health_factor=round(sim_hf, 2),
            is_liquidated=is_liq,
            estimated_shortfall_usd=round(shortfall, 2)
        ))

    if health_factor < 1.0:
        assessment = (
            f"CRITICAL WARNING: The current position has breached the liquidation threshold with Health Factor {health_factor:.2f}. "
            f"Liquidation bots can immediately liquidate up to 50% of debt for a liquidation incentive penalty. "
            f"Current asset price (${payload.asset_price:,.2f}) is below liquidation trigger (${liquidation_price:,.2f})."
        )
    elif health_factor < 1.25:
        assessment = (
            f"HIGH RISK EXPOSURE: Health factor is {health_factor:.2f}. The liquidation price is ${liquidation_price:,.2f}. "
            f"A mere {((payload.asset_price - liquidation_price)/payload.asset_price)*100:.1f}% drawdown in {payload.collateral_asset} "
            f"triggers liquidation. Under 30-day volatility of {payload.price_volatility*100:.0f}%, this buffer is precarious."
        )
    else:
        assessment = (
            f"SOLVENT POSITION: The Health Factor stands at {health_factor:.2f} with a {collat_ratio:.1f}% collateralization ratio. "
            f"The position can absorb market price declines down to ${liquidation_price:,.2f} before liquidation protocols activate."
        )

    hedges = [
        f"Deposit additional {payload.collateral_asset} or stablecoin collateral to boost health factor above 1.75.",
        "Execute partial debt repayment using flash swaps or collateral self-liquidation tools.",
        "Acquire out-of-the-money protective put options on decentralized options protocols (e.g. Lyra, Derive)."
    ]

    return LiquidationResponse(
        current_health_factor=round(health_factor, 2),
        collateralization_ratio_pct=round(collat_ratio, 1),
        liquidation_threshold_pct=round(payload.liquidation_threshold * 100, 1),
        liquidation_price=round(liquidation_price, 2),
        estimated_risk_level=risk_level,
        scenarios=scenarios,
        ai_risk_assessment=assessment,
        recommended_hedges=hedges,
        oracle_check=oracle_check,
    )
