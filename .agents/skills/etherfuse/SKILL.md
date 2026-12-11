---
name: etherfuse
description: Complete developer and architectural guide for Etherfuse Stablebonds on Stellar, including RWA tokenized sovereign debt, API v2 endpoints, quote generation, onramp/offramp order execution, and smart contract escrow integration.
---

# Etherfuse Integration & Stablebonds Playbook (Stellar RWA)

This skill provides comprehensive instructions for integrating **Etherfuse** ([etherfuse.com](https://etherfuse.com/es)) and its **Stablebonds** tokenized sovereign debt infrastructure ([etherfuse.com/es/products/stablebonds](https://etherfuse.com/es/products/stablebonds)) into Stellar applications, utilizing the **Etherfuse API v2** ([docs.etherfuse.com/v2](https://docs.etherfuse.com/v2)) and developer documentation ([app.etherfuse.com/legal/dev-docs](https://app.etherfuse.com/legal/dev-docs)).

---

## 1. Architectural Overview & What Are Stablebonds?

**Etherfuse** is an institutional financial infrastructure platform bringing real-world assets (RWAs)—specifically government treasury bonds and sovereign debt—on-chain, with native, first-class support for the **Stellar network**.

### Core Value Proposition of Stablebonds:
1. **Sovereign Debt Tokenization:** Digital representations of government treasury bonds (e.g., Mexican CETES, US Treasuries USTRY, Euro EUROB, British GILTS, Brazilian TESOURO).
2. **Bankruptcy-Remote & Regulated Custody:** 1:1 backed by short-term sovereign debt instruments held in regulated institutional custody. Token holders retain a direct, proportional economic claim based on the Net Asset Value (NAV).
3. **Daily Compound Yield (RWA APY):** Unlike non-yield-bearing stablecoins, Stablebonds continuously accrue risk-free government bond yield (e.g., **~10.45% APY / TNA** in benchmark sovereign debt).
4. **Inflation Shield & Capital Preservation:** Protects institutional treasuries, educator funds, and savings against local currency debasement without exposure to speculative crypto volatility or algorithmic de-pegging risks.

---

## 2. Stellar Network Mechanics for Etherfuse Stablebonds

Stellar handles Etherfuse Stablebonds as native Stellar Assets governed by classic protocol mechanics:

### 2.1. Common Stellar Issuer Address
Etherfuse tokenized sovereign bonds share a canonical Stellar issuer address across multiple currency denominations:
* **Canonical Issuer:** `GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC`

### 2.2. Stablebond Asset Identifiers (`CODE:ISSUER`)
* **CETES:** `CETES:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC` (Mexican Sovereign Debt)
* **USTRY:** `USTRY:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC` (US Treasury Bonds)
* **EUROB:** `EUROB:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC` (European Sovereign Debt)
* **GILTS:** `GILTS:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC` (UK Sovereign Debt)
* **TESOURO:** `TESOURO:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC` (Brazilian Sovereign Debt)
* **KTB:** `KTB:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC` (South Korean Sovereign Debt)

> **Dynamic Discovery Rule:** Never hardcode asset issuers in client code when operating in dynamic environments. Always query `GET /ramp/assets?blockchain=stellar` or `GET /lookup/stablebonds` to fetch runtime asset codes and issuer public keys.

### 2.3. Stellar Trustlines & Account Reserves
Before any wallet or smart contract escrow can receive an Etherfuse Stablebond on Stellar:
1. **Base Reserve Requirement:** The Stellar account must hold a minimum XLM balance to satisfy base reserve rules (`0.5 XLM` base reserve per trustline entry + transaction fees).
2. **`ChangeTrust` Operation:** The destination account must submit a `change_trust` operation referencing the Stablebond Asset Code and Issuer.

```typescript
import { Operation, Asset, TransactionBuilder, Horizon } from '@stellar/stellar-sdk';

export function buildStablebondTrustlineOp(assetCode: string, issuerPublicKey: string) {
  const stablebondAsset = new Asset(assetCode, issuerPublicKey);
  return Operation.changeTrust({
    asset: stablebondAsset,
    limit: '1000000000' // High limit or exact capacity
  });
}
```

---

## 3. Etherfuse API v2 Integration (`docs.etherfuse.com/v2`)

The **Etherfuse API v2** handles programmatic asset discovery, quoting, onramping (fiat to Stablebond), offramping (Stablebond to fiat/bank account), and swaps.

### 3.1. Environments & Base URLs
* **Sandbox Base URL:** `https://api.sand.etherfuse.com/v2`
* **Production Base URL:** `https://api.etherfuse.com/v2`
* **Authentication Header:** `Authorization: Bearer <ETHERFUSE_API_KEY>`

---

### 3.2. Core API Endpoints

#### A. Asset Directory & Discovery
* **`GET /ramp/assets`** *(Auth Required)*
  * **Query Params:** `blockchain=stellar`
  * **Purpose:** Returns all rampable stablecoins, fiat rails, and yield-bearing stablebonds available on Stellar.
* **`GET /lookup/stablebonds`** *(Public / No Auth)*
  * **Purpose:** Global directory of all live Stablebonds across supported networks, reporting current NAV pricing, APY yield, maturity date, and circulating supply.

#### B. Quoting Engine (`POST /ramp/quote`)
Calculates conversion rates, expected Stablebond token yield, and platform fees.
* **CRITICAL TIMING RULE:** Quotes expire strictly after **2 minutes (120 seconds)**. Execution orders must be placed within this window.

**Request Payload:**
```json
{
  "quoteId": "550e8400-e29b-41d4-a716-446655440000",
  "customerId": "cust_magistrapass_01948",
  "blockchain": "stellar",
  "sourceAmount": 2500.00,
  "quoteAssets": {
    "type": "onramp",
    "sourceAsset": "USD",
    "targetAsset": "USTRY:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC"
  }
}
```

**Response Payload:**
```json
{
  "quoteId": "550e8400-e29b-41d4-a716-446655440000",
  "sourceAmount": 2500.00,
  "sourceAsset": "USD",
  "destinationAmount": 2487.50,
  "targetAsset": "USTRY:GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC",
  "estimatedAPY": "10.45%",
  "feeUSD": 12.50,
  "expiresAt": "2026-10-25T21:05:00Z"
}
```

#### C. Order Execution (`POST /organization/{organizationId}/order`)
Locks the quote and generates funding instructions (e.g., SPEI Clabe, CBU transfer, or on-chain deposit address).
* **Idempotency:** The order identifier matches `quoteId`. Sending the same `quoteId` again returns the existing order (`200 OK`) without duplicating payments.

**Request:**
```bash
curl -X POST "https://api.sand.etherfuse.com/v2/organization/org_magistrapass/order" \
  -H "Authorization: Bearer $ETHERFUSE_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"quoteId": "550e8400-e29b-41d4-a716-446655440000"}'
```

#### D. Wallet Provisioning & Balances
* **`POST /ramp/wallet`:** Registers a customer or institutional Stellar public key with the Etherfuse compliance engine.
* **`GET /ramp/balances`:** Queries current Stablebond token holdings, accrued yield, and real-time USD/fiat valuations.

---

## 4. Planned Integration in MagistraPass (Future 2 — Tokenization & Treasury)

In **MagistraPass Future 2**, Etherfuse Stablebonds on Stellar are planned to support:
- **Educator Treasury & Tokenization Training:** Practical courses and guided simulations helping active educators understand compliant RWA tokenization and sovereign-debt-backed treasury instruments on Stellar.
- **Institutional Treasury Utility:** Non-custodial, verifiable on-chain treasury flows managed via educator/institutional Stellar wallets (with zero private keys stored in Supabase and strict separation from any student data).

---

## 5. Official References & Documentation Links

* **Etherfuse Main Portal (Español):** [https://etherfuse.com/es](https://etherfuse.com/es)
* **Stablebonds Product Architecture:** [https://etherfuse.com/es/products/stablebonds](https://etherfuse.com/es/products/stablebonds)
* **Legal & Developer Documentation Portal:** [https://app.etherfuse.com/legal/dev-docs](https://app.etherfuse.com/legal/dev-docs)
* **API v2 Technical Reference:** [https://docs.etherfuse.com/v2](https://docs.etherfuse.com/v2)
* **Sandbox Environment:** `https://api.sand.etherfuse.com/v2`
