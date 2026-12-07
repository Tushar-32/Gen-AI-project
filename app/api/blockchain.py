from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import Dict, Any, Optional
from app.core.security import get_current_user
from app.models.entities import User
from app.blockchain.blockchain_service import blockchain_service

router = APIRouter(prefix="/blockchain", tags=["Blockchain Telemetry & Cryptography"])


class CalldataRequest(BaseModel):
    calldata: str


class AttestationVerifyRequest(BaseModel):
    payload: Dict[str, Any]
    expected_hash: str


@router.get("/telemetry")
async def get_blockchain_telemetry(network: str = Query("Ethereum")):
    """Public endpoint returning live/verified EVM network telemetry and active security layers."""
    return blockchain_service.get_network_telemetry(network=network)


@router.get("/verify-address/{address}")
async def verify_evm_address(
    address: str,
    current_user: User = Depends(get_current_user),
):
    """Validate EVM address syntax, EIP-55 checksum, and check on-chain bytecode if RPC is connected."""
    addr_info = blockchain_service.validate_address(address)
    live_code = blockchain_service.get_contract_code(address) if addr_info["is_valid"] else None
    opcode_findings = blockchain_service.scan_bytecode_opcodes(live_code) if live_code else []
    return {
        **addr_info,
        "is_contract_on_chain": bool(live_code and live_code != "0x"),
        "opcode_findings": opcode_findings,
    }


@router.post("/decode-calldata")
async def decode_calldata(
    req: CalldataRequest,
    current_user: User = Depends(get_current_user),
):
    """Decode 4-byte EVM calldata function selector for flash-loan and approval risk inspection."""
    return blockchain_service.decode_calldata_selector(req.calldata)


@router.post("/verify-attestation")
async def verify_attestation(
    req: AttestationVerifyRequest,
    current_user: User = Depends(get_current_user),
):
    """Verify Keccak-256 cryptographic proof hash against canonical audit payload."""
    recomputed = blockchain_service.compute_attestation_hash(req.payload)
    return {
        "verified": recomputed.lower() == req.expected_hash.lower(),
        "recomputed_hash": recomputed,
        "expected_hash": req.expected_hash,
    }
