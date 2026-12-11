---
name: pollar-auth
description: Guide for integrating Pollar Auth (Social Login & Embedded Wallets) into applications. Use when users ask to configure Pollar, setup social access, embedded wallets, or account abstraction (ERC-4337/Gasless) with Pollar.
---

# Pollar Auth Integration Guide

This skill provides instructions for configuring social access and embedded wallets using Pollar (docs.pollar.xyz). Pollar utilizes "Embedded Wallets" to allow access via social logins (Google, Twitter/X, Discord, etc.) or email, generating a non-custodial blockchain address without requiring the user to manage seed phrases.

## Integration Steps

To enable social access and embedded wallets, follow this flow:

### 1. Registration in the Dashboard
- **Action:** Administrative Step.
- **Details:** Register the application in the Pollar dashboard (https://dashboard.pollar.xyz) to obtain a Publishable Key (or Client ID/API Key).

### 2. Configure Whitelist
- **Action:** Security configuration.
- **Details:** Add the application domain (e.g., `localhost:3000`, `yourapp.com`) to the whitelist in the dashboard to ensure social login requests are not rejected.

### 3. Install the SDK
- **Action:** Add dependencies.
- **Details:** Install the appropriate Pollar SDK.
  - For React: `npm install @pollar/react`
  - For Core JS/TS: `npm install @pollar/core`

### 4. Initialize the Provider
- **Action:** Code implementation.
- **Details:** Wrap the application with the Pollar Provider and supply the publishable key.

#### React Implementation

```tsx
import { PollarProvider } from '@pollar/react';

function App({ children }) {
  return (
    <PollarProvider publishableKey="pk_test_TU_PUBLISHABLE_KEY">
      {children}
    </PollarProvider>
  );
}
```

#### Core SDK Implementation

```typescript
import { PollarClient } from '@pollar/core';

const pollar = new PollarClient({
  publishableKey: 'pk_test_TU_PUBLISHABLE_KEY',
  // authMethods: ["google", "twitter", "email"] (if explicitly required by custom configuration)
});
```

## How Social Wallets Work

When a user logs in with a social account (like Google), Pollar handles the authentication (often leveraging protocols like Web3Auth, Magic, or custom MPC implementations) and creates a "Smart Account" or embedded wallet for them. 

## Advanced Features: Gasless Transactions & Account Abstraction

Pollar supports Account Abstraction (ERC-4337), allowing the embedded wallet to function as a Smart Account.
- **Gasless Transactions:** Smart Accounts enable sponsored transactions where the application (or a paymaster) covers the gas fees, so users don't need native tokens to interact with the blockchain.
- **Social Recovery:** Smart accounts support mechanisms to recover access using social connections or multiple devices.

For more deep-dive on Gasless operations, refer to [gasless-transactions.md](references/gasless-transactions.md).

## Demos
For practical implementations of Account Abstraction and embedded wallets:
- Inspect the Next.js demo: `https://demo-nextjs.pollar.xyz/transactions`
- Review Trustless Work implementations.
