import React, { useState } from 'react';
import { 
  FileCode2, 
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { defishieldApi } from '../services/api';
import { ContractAnalyzeResponse } from '../types';

export const SmartContractAuditPage: React.FC = () => {
  const [contractAddress, setContractAddress] = useState('0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2');
  const [network, setNetwork] = useState('Ethereum');
  const [sourceCode, setSourceCode] = useState(`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VulnerableVault {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    // SWC-107 Reentrancy Vulnerability
    function withdraw() public {
        uint256 bal = balances[msg.sender];
        require(bal > 0);
        
        (bool sent, ) = msg.sender.call{value: bal}("");
        require(sent, "Failed to send Ether");
        
        balances[msg.sender] = 0; // State change after call!
    }

    // SWC-115 Authorization via tx.origin
    function emergencyDrain(address payable recipient) public {
        require(tx.origin == 0x71C946927B2B28b8FEA8c3741639c086B6fD1849);
        recipient.transfer(address(this).balance);
    }
}`);

  const [loading, setLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<ContractAnalyzeResponse | null>(null);

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await defishieldApi.analyzeContract({
        contract_address: contractAddress,
        network,
        source_code: sourceCode.trim() ? sourceCode : undefined
      });
      setAuditResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-[#EFE5CF]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EFE5CF] tracking-tight">Smart Contract Risk Audit</h1>
        <p className="text-xs sm:text-sm text-[#CFC4AE] mt-1">
          Static AST &amp; EVM opcode scanning for Reentrancy (SWC-107), delegatecall hazards, tx.origin flaws, and Keccak-256 registry proof.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Source Code & Contract Address Input */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl space-y-4">
            <h2 className="text-base font-bold text-[#EFE5CF] flex items-center gap-2">
              <FileCode2 className="w-4 h-4 text-[#F68C1E]" /> Target Contract
            </h2>

            <form onSubmit={handleAudit} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="text-[#CFC4AE] block mb-1">Contract Address</label>
                  <input
                    type="text"
                    value={contractAddress}
                    onChange={(e) => setContractAddress(e.target.value)}
                    required
                    className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg p-2.5 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                  />
                </div>
                <div>
                  <label className="text-[#CFC4AE] block mb-1">Network</label>
                  <select
                    value={network}
                    onChange={(e) => setNetwork(e.target.value)}
                    className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg p-2.5 text-[#EFE5CF] text-xs focus:outline-none focus:border-[#F68C1E]"
                  >
                    <option value="Ethereum">Ethereum</option>
                    <option value="Polygon">Polygon</option>
                    <option value="Arbitrum">Arbitrum</option>
                    <option value="Optimism">Optimism</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[#CFC4AE]">Solidity Source Code (Optional for AST analysis)</label>
                  <button
                    type="button"
                    onClick={() => setSourceCode('')}
                    className="text-[#9E9480] hover:text-[#EFE5CF] text-[10px]"
                  >
                    Clear Editor
                  </button>
                </div>
                <textarea
                  rows={12}
                  value={sourceCode}
                  onChange={(e) => setSourceCode(e.target.value)}
                  placeholder="Paste verified Solidity smart contract code here..."
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg p-3 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E] leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-sm shadow-lg shadow-[#DE6B10]/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileCode2 className="w-4 h-4" />}
                Run Static Vulnerability Scan
              </button>
            </form>
          </div>
        </div>

        {/* Audit Findings Column */}
        <div className="lg:col-span-6 space-y-4">
          {!auditResult ? (
            <div className="p-12 rounded-2xl bg-[#15284E]/70 border border-[#F68C1E]/20 text-center flex flex-col items-center justify-center h-full min-h-[420px]">
              <FileCode2 className="w-12 h-12 text-[#F68C1E]/40 mb-3" />
              <h3 className="text-base font-bold text-[#EFE5CF]">No Static Audit Generated</h3>
              <p className="text-xs text-[#CFC4AE] max-w-sm mt-1">
                Paste Solidity source code or enter a verified contract address to trigger static AST &amp; EVM opcode analysis.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Overall Risk Verdict Header */}
              <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono uppercase text-[#CFC4AE]">Security Audit Score</span>
                    <div className="text-3xl font-extrabold text-[#EFE5CF] mt-1">
                      {auditResult.overall_risk_score} <span className="text-[#9E9480] text-lg font-normal">/ 100</span>
                    </div>
                    <span className="text-xs text-[#CFC4AE] block mt-1">{auditResult.static_analysis_tool}</span>
                  </div>

                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      auditResult.risk_status === 'HIGH_RISK'
                        ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/60'
                        : (auditResult.risk_status === 'CAUTION'
                            ? 'bg-[#0F1E3D] text-[#EFE5CF] border-[#F68C1E]/50'
                            : 'bg-[#0F1E3D] text-[#F7EFE0] border-[#F7EFE0]/40')
                    }`}>
                      {auditResult.risk_status}
                    </span>
                    <span className="text-[11px] text-[#CFC4AE] block mt-1 font-mono">
                      {auditResult.vulnerabilities.length} Flaw(s) Flagged
                    </span>
                  </div>
                </div>

                {/* Cryptographic On-Chain Attestation Footer */}
                <div className="pt-3 border-t border-[#F68C1E]/15 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#E3D7BD]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F68C1E]" />
                    EIP-55 Checksum: {auditResult.checksum_valid ? 'Valid' : 'Unverified'}
                  </span>
                  {auditResult.attestation_hash && (
                    <span className="text-[#9E9480]" title={auditResult.attestation_hash}>
                      Registry Proof: {auditResult.attestation_hash.slice(0, 14)}...{auditResult.attestation_hash.slice(-6)}
                    </span>
                  )}
                </div>
              </div>

              {/* Vulnerabilities List */}
              <div className="space-y-3">
                {auditResult.vulnerabilities.map((v, i) => (
                  <div key={i} className="p-4 rounded-xl bg-[#15284E]/90 border border-[#F68C1E]/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          v.severity === 'CRITICAL'
                            ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/70'
                            : (v.severity === 'HIGH' ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/40' : 'bg-[#0F1E3D] text-[#EFE5CF] border-[#F68C1E]/40')
                        }`}>
                          {v.severity}
                        </span>
                        <span className="text-xs font-bold text-[#EFE5CF]">{v.name}</span>
                      </div>
                      <span className="text-[11px] font-mono text-[#F68C1E]">{v.affected_location}</span>
                    </div>

                    <p className="text-xs text-[#E3D7BD] leading-relaxed">{v.description}</p>
                    
                    <div className="p-2.5 rounded-lg bg-[#0F1E3D] border border-[#F68C1E]/20 text-[11px] text-[#CFC4AE] space-y-1 font-sans">
                      <div><strong className="text-[#EFE5CF]">Explanation:</strong> {v.explanation}</div>
                      <div><strong className="text-[#EFE5CF]">Remediation:</strong> {v.remediation}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Security Audit Disclaimer */}
              <div className="p-4 rounded-xl bg-[#0F1E3D]/70 border border-[#F68C1E]/15 text-[11px] text-[#9E9480] italic">
                {auditResult.disclaimer}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
