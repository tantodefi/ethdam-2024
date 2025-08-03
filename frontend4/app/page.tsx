"use client"
import { useState } from "react";
import ApproveTransaction from "@/components/logic/ApproveTransaction";
import GenerateKeys from "@/components/logic/GenerateKeys";
import GenerateStealthAccounts from "@/components/logic/GenerateStealthAccounts";
import SetSpendingKeys from "@/components/logic/SetSpendingKeys";
import EVMAuthKeystoreIntegration from "@/components/logic/EVMAuthKeystoreIntegration";
import StandardCompatibilityToggle from "@/components/evmauth/StandardCompatibilityToggle";
import EcosystemIntegrationDemo from "@/components/evmauth/EcosystemIntegrationDemo";
import DeveloperIntegrationExamples from "@/components/evmauth/DeveloperIntegrationExamples";
import StealthAddressSDKIntegration from "@/components/evmauth/StealthAddressSDKIntegration";
import CompleteStealthWorkflow from "@/components/workflow/CompleteStealthWorkflow";
import PrivacyFirstWorkflow from "@/components/workflow/PrivacyFirstWorkflow";

export default function Home() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<'current' | 'privacy'>('current');

  return (
    <main className="flex min-h-screen flex-col items-center p-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          🗒️ Enhanced Stealth Keystore
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          The complete privacy-preserving identity system with ZK proofs, granular permissions, 
          and full ERC-5564/6538 ecosystem compatibility
        </p>
        <div className="flex justify-center gap-2 mt-4">
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            ZK Proof Privacy
          </span>
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            EVMAuth Permissions
          </span>
          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            ERC Standard Compatible
          </span>
          <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
            Safe Smart Accounts
          </span>
        </div>
      </div>

      {/* MAIN FEATURE: Workflow Selection */}
      <div className="w-full max-w-6xl mx-auto mb-16">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-4">🚀 Complete Integration Workflows</h2>
          <p className="text-gray-600 max-w-2xl mx-auto mb-6">
            Choose between two approaches to experience the full stealth keystore journey. 
            Test both flows to determine the best approach for your deployment.
          </p>
          
          {/* Workflow Selector */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={() => setSelectedWorkflow('current')}
              className={`px-6 py-3 rounded-lg font-medium text-sm transition-all ${
                selectedWorkflow === 'current'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              📋 Current Flow
              <div className="text-xs opacity-80 mt-1">Standard 9-step process</div>
            </button>
            <button
              onClick={() => setSelectedWorkflow('privacy')}
              className={`px-6 py-3 rounded-lg font-medium text-sm transition-all ${
                selectedWorkflow === 'privacy'
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🔒 Privacy-First Flow
              <div className="text-xs opacity-80 mt-1">Optimal for maximum privacy</div>
            </button>
          </div>

          {/* Flow Comparison */}
          <div className="grid md:grid-cols-2 gap-4 mb-8 text-sm">
            <div className={`p-4 rounded-lg border-2 ${
              selectedWorkflow === 'current' ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'
            }`}>
              <h3 className="font-bold mb-2 text-blue-700">📋 Current Flow</h3>
              <ul className="text-left space-y-1 text-gray-600">
                <li>✅ Easy to understand and implement</li>
                <li>✅ Compatible with existing patterns</li>
                <li>⚠️ Some setup steps expose identity</li>
                <li>⚠️ Privacy gas added at step 6</li>
              </ul>
            </div>
            <div className={`p-4 rounded-lg border-2 ${
              selectedWorkflow === 'privacy' ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
            }`}>
              <h3 className="font-bold mb-2 text-green-700">🔒 Privacy-First Flow</h3>
              <ul className="text-left space-y-1 text-gray-600">
                <li>✅ Maximum privacy protection</li>
                <li>✅ Anonymous system setup</li>
                <li>✅ Zero identity leakage</li>
                <li>✅ Privacy gas from step 1</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Render Selected Workflow */}
        {selectedWorkflow === 'current' ? (
          <CompleteStealthWorkflow />
        ) : (
          <PrivacyFirstWorkflow />
        )}
      </div>

      {/* SECONDARY FEATURES: Individual Components */}
      <div className="w-full max-w-6xl mx-auto space-y-16">
        
        {/* Original Components (for reference) */}
        <details className="group">
          <summary className="cursor-pointer list-none">
            <div className="flex items-center justify-center gap-2 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <h3 className="text-xl font-semibold">📋 Individual Component Testing</h3>
              <span className="text-gray-500 group-open:rotate-180 transition-transform">▼</span>
            </div>
          </summary>
          <div className="mt-6 space-y-8 p-6 bg-gray-50 rounded-lg">
            <div className="grid md:grid-cols-2 gap-8">
              <GenerateKeys />
              <SetSpendingKeys />
              <GenerateStealthAccounts />
              <ApproveTransaction />
            </div>
            <EVMAuthKeystoreIntegration />
          </div>
        </details>

        {/* Ecosystem Integration Features */}
        <div>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">🌟 Ecosystem Integration Benefits</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover how your enhanced stealth keystore unlocks compatibility with the entire 
              Ethereum ecosystem while preserving advanced privacy features.
            </p>
          </div>
          <StandardCompatibilityToggle />
        </div>
        
        <EcosystemIntegrationDemo />
        
        <DeveloperIntegrationExamples />
        
        <div>
          <h2 className="text-3xl font-bold text-center mb-8">🔗 Live SDK Integration</h2>
          <StealthAddressSDKIntegration />
        </div>
      </div>
      
      <div className="mt-32 text-center text-gray-500">
        <p>a demo created by <a href="https://fluidkey.com" target="_blank" className="font-mono font-bold text-teal-700 hover:text-teal-500">fluidkey</a> 💧🔑</p>
        <p className="text-xs mt-2 text-gray-400">Enhanced with EVMAuth Permission System v1 + Privacy Gas Integration + ERC Standard Integration</p>
        <p className="text-xs mt-1 text-gray-300">
          📋 Current: Keystore → SMA → ERC Registry → Soulbound Token → Privacy Gas → Permissions
        </p>
        <p className="text-xs mt-1 text-gray-300">
          🔒 Privacy-First: Privacy Gas → Anonymous Setup → Maximum Privacy Protection
        </p>
      </div>
    </main>
  );
}
