import pytest
import httpx
from httpx import ASGITransport
from eth_account import Account
from eth_account.messages import encode_defunct

from app.main import app
from app.database.connection import engine, Base, AsyncSessionLocal
from app.services.seed_data import seed_database


async def _ensure_db_seeded():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        await seed_database(session)


async def _get_auth_headers(client: httpx.AsyncClient) -> dict:
    await _ensure_db_seeded()
    res = await client.post(
        "/api/auth/login",
        json={"email": "analyst@defishield.ai", "password": "defishield2026"},
    )
    assert res.status_code == 200
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_health_security_headers_and_public_dashboard():
    await _ensure_db_seeded()
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        res_health = await client.get("/health")
        assert res_health.status_code == 200
        assert res_health.json()["status"] == "healthy"
        assert res_health.headers.get("X-Content-Type-Options") == "nosniff"
        assert res_health.headers.get("X-Frame-Options") == "DENY"

        res_dash = await client.get("/api/dashboard/overview")
        assert res_dash.status_code == 200
        assert "X-RateLimit-Remaining" in res_dash.headers
        data = res_dash.json()
        assert "total_transactions_analyzed" in data
        assert data["protocols_monitored"] >= 5

        res_chain = await client.get("/api/blockchain/telemetry")
        assert res_chain.status_code == 200
        assert "block_number" in res_chain.json()
        assert "Keccak-256 Audit Attestations" in res_chain.json()["security_modules"]


@pytest.mark.asyncio
async def test_protected_risk_modules_require_authentication():
    await _ensure_db_seeded()
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        assert (await client.post("/api/ai/chat", json={"message": "Health Factor"})).status_code == 401
        assert (await client.post("/api/liquidation/predict", json={"collateral_value": 100000, "borrowed_value": 50000})).status_code == 401
        assert (await client.post("/api/contracts/analyze", json={"contract_address": "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2"})).status_code == 401
        assert (await client.get("/api/risk/history")).status_code == 401


@pytest.mark.asyncio
async def test_eip191_wallet_challenge_and_login():
    await _ensure_db_seeded()
    acct = Account.create()

    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        chal_res = await client.get(f"/api/auth/wallet-challenge?address={acct.address}")
        assert chal_res.status_code == 200
        msg_text = chal_res.json()["message"]

        signed = acct.sign_message(encode_defunct(text=msg_text))
        res = await client.post("/api/auth/wallet-login", json={
            "wallet_address": acct.address,
            "message": msg_text,
            "signature": signed.signature.hex(),
        })
        assert res.status_code == 200
        data = res.json()
        assert "access_token" in data
        assert acct.address.lower() in data["user"]["email"]


@pytest.mark.asyncio
async def test_risk_analysis_history_and_pdf_export():
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        headers = await _get_auth_headers(client)
        payload = {
            "wallet_address": "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
            "protocol": "Aave V3",
            "amount": 25000,
            "collateral_value": 150000,
            "borrowed_amount": 50000,
            "asset_price": 3200,
            "market_volatility": 0.25
        }
        res = await client.post("/api/risk/analyze", json=payload, headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert data["checksum_valid"] is True
        assert data["attestation_hash"].startswith("0x") and len(data["attestation_hash"]) == 66
        assert "*" not in data["ai_explanation"]
        assert "#" not in data["ai_explanation"]

        # History reflects persisted transaction score and clean formatting
        hist_res = await client.get("/api/risk/history?limit=5", headers=headers)
        assert hist_res.status_code == 200
        items = hist_res.json()
        assert len(items) >= 1
        assert items[0]["id"] == data["id"]
        assert items[0]["risk_score"] == data["risk_score"]

        # Valid PDF generation
        pdf_res = await client.get(f"/api/reports/generate/{data['id']}", headers=headers)
        assert pdf_res.status_code == 200
        assert pdf_res.headers.get("content-type") == "application/pdf"
        assert pdf_res.content.startswith(b"%PDF-")


@pytest.mark.asyncio
async def test_liquidation_simulation():
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        headers = await _get_auth_headers(client)
        payload = {
            "collateral_value": 150000.0,
            "borrowed_value": 100000.0,
            "collateral_asset": "ETH",
            "liquidation_threshold": 0.825,
            "asset_price": 3200.0,
            "price_volatility": 0.35
        }
        res = await client.post("/api/liquidation/predict", json=payload, headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert "current_health_factor" in data
        assert len(data["scenarios"]) > 0
        assert data["oracle_check"]["checked"] is True


@pytest.mark.asyncio
async def test_transaction_calldata_and_smart_contract_audit():
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        headers = await _get_auth_headers(client)

        # Calldata flashLoan detection
        tx_res = await client.post("/api/transactions/analyze", json={
            "wallet_address": "0x71C946927B2B28b8FEA8c3741639c086B6fD1849",
            "calldata": "0xab9c4b5d000000000000000000000000",
            "amount": 15000,
            "protocol": "Aave V3",
            "frequency_24h": 2
        }, headers=headers)
        assert tx_res.status_code == 200
        tx_data = tx_res.json()
        assert tx_data["is_anomaly"] is True
        assert tx_data["calldata_analysis"]["selector"] == "0xab9c4b5d"

        # Smart contract AST + EVM opcode audit
        sc_res = await client.post("/api/contracts/analyze", json={
            "contract_address": "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
            "network": "Ethereum",
            "source_code": """
            contract VulnerableVault {
                mapping(address => uint) public balances;
                function withdraw() public {
                    uint bal = balances[msg.sender];
                    (bool sent, ) = msg.sender.call{value: bal}("");
                    require(sent);
                    balances[msg.sender] = 0;
                }
            }
            """,
            "bytecode_hex": "0x6080604052f4ff"
        }, headers=headers)
        assert sc_res.status_code == 200
        sc_data = sc_res.json()
        assert any("Reentrancy" in v["name"] for v in sc_data["vulnerabilities"])
        assert any("DELEGATECALL" in v["name"] for v in sc_data["vulnerabilities"])


@pytest.mark.asyncio
async def test_ai_assistant_chat_clean_output():
    transport = ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        headers = await _get_auth_headers(client)
        for q in [
            "What does a Health Factor under 1.0 mean?",
            "Why is this transaction classified under this risk score?"
        ]:
            res = await client.post("/api/ai/chat", json={"message": q}, headers=headers)
            assert res.status_code == 200
            reply = res.json()["reply"]
            assert len(reply) > 10
            assert "*" not in reply
            assert "#" not in reply
            assert "$$" not in reply
            assert "\\text" not in reply
