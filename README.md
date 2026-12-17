# MagistraPass

**AI-guided educator marketplace & verifiable credentialing platform built on Stellar and Pollar.**

## The Problem
Educators invest time and money in courses and study materials that end in static PDFs or certificates stored locally on a device. If the device fails, gets replaced, or a third party needs to verify authenticity, the file loses practical value and leaves no ongoing utility after checkout.

## The Solution
MagistraPass lets active educators sign in, purchase courses and study materials, and use a single active Stellar wallet (managed seamlessly via **Pollar**) to claim tamper-proof on-chain credentials and unlock practical classroom tools — guided step by step by a context-aware AI assistant.

## What We Are Launching on Sunday, December 20 (MVP — Phase 1)
For the **BAF Ship It Argentina** deadline on **Sunday, December 20, 2026**, we will launch a working end-to-end MVP featuring:
1. **Seamless Sign-In & Checkout via Pollar:** Educators authenticate and purchase a practical course and classroom study pack without managing raw seed phrases or exposing private keys in Supabase.
2. **Context-Aware AI Teaching Assistant:** An embedded AI guide that reads the educator's current screen and progress to help apply course concepts in the classroom and complete on-chain actions.
3. **Verifiable On-Chain Credential on Stellar:** Upon completing the learning path, the educator claims a verifiable credential on Stellar linked to their active wallet, replacing static PDFs and local device files with a public verification link/QR.
4. **Post-Checkout Wallet Utility (Toolkit Unlock):** The same wallet used at checkout unlocks a curated classroom toolkit (rubrics, lesson templates, and AI prompts) immediately after credential issuance.

## Team & Background
Built by a 2-person team combining 20+ years in software architecture/systems and pedagogical strategy, with **1+ year of hands-on experience promoting AI and blockchain in schools through E4C**. MagistraPass operates strictly for active educators (B2C/B2B2C), keeping student data completely isolated.

## Roadmap
- **Phase 1 (Launch — Dec 20):** Educator sign-in & checkout via Pollar, AI contextual guide, Stellar verifiable credentials, and classroom toolkit unlock.
- **Future 1 (Cultural Alliances):** Linking our verifiable educator pass with cultural institutions (such as *Casa de la Cultura* / Educator Cultural Pass) via zero-integration QR/on-chain verification.
- **Future 2 (Tokenization & Treasury):** Integrating **Etherfuse** on Stellar alongside advanced educator training in blockchain and tokenization.

## Educator Course Catalog & ARS Pricing (Live BNA USDC Conversion)
All courses are designed exclusively for active educators (zero student profiles or minor PII) and priced in **Argentine Pesos (ARS)** with real-time **USDC (Stellar)** conversion via `api/rates/bna.ts` (Banco de la Nación Argentina Oficial Venta):

1. **AI Track (Inteligencia Artificial — 3 Levels):**
   - **IA Inicial:** `$ 5.000 ARS`
   - **IA Intermedio:** `$ 15.000 ARS`
   - **IA Avanzado:** `$ 25.000 ARS`
2. **Blockchain & Tokenization Track (3 Levels):**
   - **Blockchain y Tokenización Inicial:** `$ 5.000 ARS`
   - **Blockchain y Tokenización Intermedio:** `$ 15.000 ARS`
   - **Blockchain y Tokenización Avanzado:** `$ 25.000 ARS`
3. **CABA Digital Education Law Track — Ley 7018 (Educación Digital Integral / EDI):**
   - **Ley 7018 (EDI) — Curso Integral para Docentes:** `$ 20.000 ARS` (4 modules mapped to Ley 7018, enacted 5/11/2026: Arts. 1–4 principles & digital citizenship; Arts. 5–7 AI governance & teacher centrality; Arts. 8–13 & Transitory Clauses institutional implementation & FPD/RPD roles; Arts. 14–29 prevention, educational community & Ministry of Education as Enforcement Authority).

## Tech Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend & Data:** Node.js / Python, Supabase (metadata & progress only — zero private keys stored)
- **Blockchain & Custody:** Stellar Network / Soroban, Pollar (auth, payments & wallet custody)
- **AI Layer:** Context-aware LLM assistant scoped to educator workflow state

## Live Demo & User Guide
- **Production URL:** [https://magistrapass.vercel.app](https://magistrapass.vercel.app)
- **Manual de Usuario (Español):** [MANUAL_DE_USUARIO.md](MANUAL_DE_USUARIO.md)

## Visual Walkthrough & Screenshots

### 1. Catálogo y Checkout
Marketplace exclusively for active educators featuring 7 practical courses across **IA** (3 levels), **Blockchain y Tokenización** (3 levels), and **Ley 7018 — EDI** (1 integral course), with **ARS** pricing, live **BNA Oficial Venta** USDC (Stellar) conversion, Pollar wallet sign-in/checkout, and the embedded context-aware AI Teaching Assistant.

![Catálogo y Checkout de MagistraPass](./docs/screenshots/01-catalogo-checkout.png)

### 2. Mi Curso
Guided course player unlocked immediately after Pollar checkout, tracking module completion and syncing educator progress without collecting any student or minor PII.

![Mi Curso — Reproductor y progreso docente](./docs/screenshots/02-mi-curso.png)

### 3. Credencial Verificable en Stellar
Three-step readiness flow (**Billetera Pollar**, **Checkout del curso**, **Módulos completos**) to claim a tamper-proof verifiable credential on **Stellar Testnet** bound to the educator's public wallet address, replacing static PDFs with a shareable verification link and QR code.

![Credencial Verificable en Stellar](./docs/screenshots/03-credencial-stellar.png)

### 4. Toolkit Docente Desbloqueable
Post-checkout wallet utility: the same Pollar Stellar wallet used at checkout unlocks classroom-ready assets (4-level analytical rubric, 80-minute lesson sequence template, and AI prompt workflows) as soon as the credential is issued.

![Toolkit Docente Desbloqueable](./docs/screenshots/04-toolkit-docente.png)

### 5. Verificación Pública en Vivo
Zero-integration public verification screen (`/?tx=<hash>`) that queries **Stellar Horizon Testnet** directly by transaction hash or QR scan, enabling schools and cultural alliances (such as *Casa de la Cultura*) to confirm credential authenticity with no account or custom integration required.

![Verificación Pública en Vivo en Stellar Horizon Testnet](./docs/screenshots/05-verificacion-qr.png)

## 5-Minute Local Setup

### Prerequisites
- **Node.js** 20+ and **npm**

### Steps
1. **Clone the repository:**
   ```bash
   git clone https://github.com/E4C-desarrollo/MagistraPass.git
   cd MagistraPass
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables from `.env.example`:**
   ```bash
   # macOS / Linux
   cp .env.example .env

   # Windows (PowerShell)
   Copy-Item .env.example .env
   ```
   > **Security & Privacy Invariants:**
   > - **Zero private keys or seed phrases** in Supabase or the frontend client — never prefix server secrets (`STELLAR_ISSUER_SECRET`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, Supabase service role keys) with `VITE_`. Authentication, payments, and wallet custody are delegated strictly to **Pollar**.
   > - **Zero student or minor PII** — MagistraPass operates exclusively for active educators, and Supabase stores only educator metadata, course progress, toolkit entitlements, and public Stellar addresses / transaction hashes under Row-Level Security (RLS).
4. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open the local URL printed by Vite (default `http://localhost:5173`).
5. **Run the automated test suite and verify the production build:**
   ```bash
   npm test
   npm run build
   ```

## Stellar & Soroban Connection Diagram

```mermaid
flowchart LR
    UI["MagistraPass Web App\nhttps://magistrapass.vercel.app/"]
    Pollar["Pollar SDK\nAuth, Payments & Embedded Wallet Custody\n(Zero private keys in app/DB)"]
    API["Serverless API Routes\n/api/stellar/*, /api/rates/bna, /api/assistant"]
    Soroban["Soroban Contract (Stellar Testnet)\nCDI5MLOUJOERF6UN5GJPOEHPU4JKRJSXGS4MADG3XFDRJ76G264VLKK2"]
    RPC["Stellar Horizon & Soroban RPC\nLive Public Verification & QR Check"]
    Supa["Supabase (RLS Enforced)\nMetadata, Progress & Public Hashes Only\n(Zero private keys, zero student data)"]

    UI <-->|"Sign-in, checkout & active G... address"| Pollar
    UI <-->|"Credential issue/revoke, BNA ARS/USDC rate, AI guide"| API
    UI <-->|"Read/sync educator progress & entitlements"| Supa
    API -->|"Submit/prepare on-chain txs"| Soroban
    API <-->|"Query ledger & tx status"| RPC
    Soroban <-->|"Persistent state & contract events"| RPC
    UI -->|"Direct public tx/QR verification"| RPC
```

## Stellar Testnet Proof (BAF Ship It — Mission 02)
- **Network:** Stellar Testnet (`https://horizon-testnet.stellar.org`)
- **Implementation:** On-chain credential issuance via `api/stellar/issue-credential.ts` (`manage_data` + `Memo.text`) and public verification against Stellar Horizon Testnet.
- **Testnet Transaction (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/25aa2ccf58c7158587c65ea663c01f6c492af151fe645644ecb67e7685f5e0d5](https://stellar.expert/explorer/testnet/tx/25aa2ccf58c7158587c65ea663c01f6c492af151fe645644ecb67e7685f5e0d5)

## Soroban Smart Contract (Stellar Testnet)
- **Contract Path:** `contracts/magistrapass_credentials/` (`src/lib.rs` + unit tests in `src/test.rs`)
- **Testnet Contract ID:** `CC27J4APZGAOYA3IAXVGQLLTS5RSNXTSJJJ4SSOMEIFTGNWYNP4ZJNQI`
- **Deploy Transaction:** [https://stellar.expert/explorer/testnet/tx/1c3b6acc9a30949834f8697ad2ea0f7d6fa8b4a6833f68d5b23e58aa22aaec4e](https://stellar.expert/explorer/testnet/tx/1c3b6acc9a30949834f8697ad2ea0f7d6fa8b4a6833f68d5b23e58aa22aaec4e)
- **Public Function #1 (`claim_educator_credential`):** Enforces `educator.require_auth()`, rejects zero hashes, blocks duplicate claims per `(educator, course_id)`, writes persistent `CredentialRecord`, increments counter, and emits `CredentialClaimed`.
  - **Testnet Invocation (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/c234aef24b3e8c3998e62e351775490b0f784c00f2d59ad5d94f09c26c08fdbc](https://stellar.expert/explorer/testnet/tx/c234aef24b3e8c3998e62e351775490b0f784c00f2d59ad5d94f09c26c08fdbc)
- **Public Function #2 (`unlock_toolkit_pass`):** Enforces `educator.require_auth()`, verifies an active credential exists (`CredentialNotFound`) and is not revoked (`CredentialAlreadyRevoked`), prevents duplicate unlocks (`ToolkitAlreadyUnlocked`), transitions `toolkit_unlocked: false -> true`, increments unlocked counter, and emits `ToolkitUnlocked`.
  - **Testnet Invocation (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/bb07f21e81f1242faa9c4124a82f5f0c6adc8fe04ee75b896ca875a88a6847fa](https://stellar.expert/explorer/testnet/tx/bb07f21e81f1242faa9c4124a82f5f0c6adc8fe04ee75b896ca875a88a6847fa)
- **Public Function #3 (`revoke_credential`):** Enforces `educator.require_auth()`, guards that the credential exists (`CredentialNotFound`) and is currently active (`CredentialAlreadyRevoked`), transitions `revoked: false -> true` (recording `revoked_ledger` and disabling `toolkit_unlocked`), increments `TotalRevoked`, and emits `CredentialRevoked`.
  - **Testnet Invocation (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/98a6b2df4babd562866b95bc527c4c0d4af9129dfb94f1b093cb20434dfc4b1b](https://stellar.expert/explorer/testnet/tx/98a6b2df4babd562866b95bc527c4c0d4af9129dfb94f1b093cb20434dfc4b1b)
- **Public Function #4 (`renew_credential_pass`):** Enforces `educator.require_auth()`, guards that the credential exists (`CredentialNotFound`) and is currently active (`CredentialAlreadyRevoked`), increments `renewals`, records `renewed_ledger`, persists the updated `CredentialRecord`, increments `TotalRenewed`, and emits `CredentialRenewed`.
  - **Testnet Invocation (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/4853a056963271f65af43cd99bb72c12bc263f265fa768875ab46dcf4c2e0175](https://stellar.expert/explorer/testnet/tx/4853a056963271f65af43cd99bb72c12bc263f265fa768875ab46dcf4c2e0175)
- **Run Unit Tests:** `cargo test --manifest-path contracts/magistrapass_credentials/Cargo.toml` (12 passing tests)

## Version History (Changelog)
- **V0.01** — Initial repository setup, Dec 20 launch roadmap, `.cursorrules`, `AGENTS.md`, and MagistraPass-aligned skills (strictly educator-only scope).
- **V0.02** — Phase 1 MVP end-to-end scaffolding (React + Vite + TypeScript + Tailwind CSS): educator marketplace & checkout flow, course player, Stellar Credential Pass with QR code, post-checkout Classroom Toolkit unlock, context-aware AI assistant, Supabase RLS schema (`supabase/schema.sql`), and initial Vercel production deploy.
- **V0.03** — Dark mode UI redesign (`#0B1120` / `#111A2E` palette) for comfortable low-glare reading while keeping high-contrast QR scanning.
- **V0.04** — Live **Stellar Testnet** on-chain credential issuance via serverless endpoint (`api/stellar/issue-credential.ts`) recording SHA-256 `manage_data` + `Memo.text`, plus real-time public verification against **Stellar Horizon Testnet** (`/?tx=<hash>`) and Stellar Expert links.
- **V0.05** — Official **Pollar** embedded wallet SDK integration (`@pollar/react` + `@pollar/core`) with `<PollarProvider>`, native login/balance modals, and Stellar wallet checkout wiring.
- **V0.06** — Plain-language, beginner-friendly Educator User Manual (`MANUAL_DE_USUARIO.md`) linked from `README.md`.
- **V0.07** — In-app **Guía** button & interactive plain-language step-by-step User Guide modal (`UserGuideModal.tsx`) accessible from any screen.
- **V0.08** — Persistence layer (`src/services/storage.ts`) with `@supabase/supabase-js` RLS sync (`educator_profiles`, `course_enrollments`, `module_progress`, `stellar_credentials`, `toolkit_entitlements`) + automatic browser state persistence so educator progress, credentials, and toolkit unlock survive page reloads (zero private keys stored).
- **V0.09** — Secure server-side AI Assistant endpoint (`api/assistant.ts`) supporting Gemini (`GEMINI_API_KEY`) and OpenAI (`OPENAI_API_KEY`) with OWASP A03 prompt-injection isolation, scoped educator workflow context, and graceful local fallback.
- **V0.10** — Argentine Peso (ARS) pricing with live **USDC (Stellar)** conversion using the official **Banco de la Nación Argentina (BNA)** exchange rate via `api/rates/bna.ts` (15-minute edge cache + automatic fallback).
- **V0.11** — Executed live **Stellar Testnet** credential transaction from MagistraPass and documented the `stellar.expert` verification link for BAF Ship It Mission 02.
- **V0.12** — Added official copyright, attribution (`Elsa Miranda — CEO de MagistraPass`), `LICENSE` (source-available / open for attributed forks with commercial & brand rights reserved), `NOTICE`, and copyright footer across the app and user manual.
- **V0.13** — Added Soroban smart contract (`contracts/magistrapass_credentials`) with `claim_educator_credential` and `unlock_toolkit_pass`, 4 passing Rust unit tests, Testnet deployment (`CCYFJX7TXYXMNL34AN3CRZXSJNXFPRKMIAXS3GXZUZSNP3OC3O5V6KBS`), and live Testnet invocation of `claim_educator_credential`.
- **V0.14** — Executed live Stellar Testnet state transition for `unlock_toolkit_pass` (`toolkit_unlocked: false -> true`, emitting `ToolkitUnlocked`) and documented its dedicated `stellar.expert` transaction link.
- **V0.15** — Synchronized `MANUAL_DE_USUARIO.md` and `README.md` with ARS + BNA official USDC pricing, in-app **Guía** help, automatic persistence, and all live Stellar Testnet & Soroban contract verification links (`claim_educator_credential` + `unlock_toolkit_pass`).
- **V0.16** — Expanded educator course catalog to 7 courses across 3 tracks with ARS pricing + live BNA USDC conversion: **IA** (Inicial `$5.000`, Intermedio `$15.000`, Avanzado `$25.000`), **Blockchain y Tokenización** (Inicial `$5.000`, Intermedio `$15.000`, Avanzado `$25.000`), and **Ley 7018 (EDI)** Integral Educator Course (`$20.000`, 4 modules mapped to Arts. 1–29), plus track filter tabs in the marketplace.
- **V0.17** — Added deterministic automated test suite with Vitest (`src/__tests__/`, 9 passing tests covering catalog/pricing rules, security & educator-only invariants, and verifiable credential/progress transitions), pure workflow helpers (`src/services/workflow.ts`), `"test": "vitest run"` script, and GitHub Actions CI workflow (`.github/workflows/ci.yml`) for Mission 03.
- **V0.18** — Enabled **Pase Cultural Docente** (`cultural-pass` route & `CulturalPassCard.tsx`) with zero-integration QR verification (`/?tx=<hash>&pass=cultural`) for cultural alliances including *Casa de la Cultura*, AI assistant guidance, and deterministic unit tests (`src/__tests__/cultural-pass.test.ts`).
- **V0.19** — Added `revoke_credential` to the Soroban smart contract (`contracts/magistrapass_credentials`) with educator auth enforcement, non-existent/duplicate revocation guards, `CredentialRevoked` event emission, and 8 passing Rust unit tests; deployed to Stellar Testnet (`CDI5MLOUJOERF6UN5GJPOEHPU4JKRJSXGS4MADG3XFDRJ76G264VLKK2`), executed live Testnet invocations (`claim_educator_credential` -> `unlock_toolkit_pass` -> `revoke_credential`), and added Soroban RPC prepare/submit helpers (`api/stellar/revoke-credential.ts`, `src/services/stellar.ts`) + Vitest coverage (`src/__tests__/soroban-revocation.test.ts`) keeping zero private keys in client/Supabase.
- **V0.20** — Added `renew_credential_pass` to `contracts/magistrapass_credentials` (`renewals: u32`, `renewed_ledger: Option<u32>`, `CredentialRenewed` event, educator auth & non-revoked/existence guards, and 12 passing Rust unit tests), deployed updated WASM to Stellar Testnet (`CC27J4APZGAOYA3IAXVGQLLTS5RSNXTSJJJ4SSOMEIFTGNWYNP4ZJNQI`), and executed live Testnet `renew_credential_pass` transaction (`4853a056963271f65af43cd99bb72c12bc263f265fa768875ab46dcf4c2e0175`).
- **V0.21** — Implemented Mission 04 (**Conectar wallet**) via `@stellar/freighter-api` (`src/services/freighterWallet.ts`, `src/components/FreighterWalletButton.tsx`) displaying the connected public Stellar address (`G...`) with copy feedback and live Stellar Testnet XLM balance from Horizon, completely isolated from Pollar checkout/custody state with zero private keys stored, plus Vitest coverage (`src/__tests__/freighter-wallet.test.ts`).
- **V0.22** — UI/UX redesign focused on educator engagement and reducing text saturation: editorial serif Hero (`src/components/HeroSection.tsx`) with live visual preview of the verifiable credential, Toolkit, and Cultural Pass; scannable 2-column course grid (`src/components/CourseCard.tsx`) with progressive disclosure (`Ver qué incluye`), streamlined header navigation, collapsible Toolkit templates, and an on-demand floating AI Teaching Assistant drawer.
- **V0.23** — Added optional educator portrait photo upload for verifiable credentials (`src/services/educatorPhoto.ts`, `src/components/EducatorPhotoUploader.tsx`, `CredentialPassCard.tsx`, `CulturalPassCard.tsx`) with strict MIME allowlist (JPG/PNG/WebP, rejecting SVG), 5 MB raw limit, client-side 256×256 square cropping/compression, local persistence, automatic Cultural Pass sync, and Vitest coverage (`src/__tests__/educator-photo.test.ts`).
- **V0.24** — Added first-time Pollar login role onboarding (`organizador` vs. `asistente`) across both Testnet Demo (`PollarAuthModal.tsx`) and live `@pollar/react` embedded wallet flows (`PollarRoleOnboardingModal.tsx`), persisting the chosen role by public Stellar address (`getSavedPollarUserRole` / `savePollarUserRole`) so returning users are recognized automatically without re-prompting, displaying the active role badge in the header, and adding Vitest coverage (`src/__tests__/pollar-role-onboarding.test.ts`).
- **V0.25** — Added dedicated **Panel Organizador** (`organizer` route, `src/components/OrganizerPanel.tsx`, `src/services/organizer.ts`) exclusively unlocked for users who onboarded as `organizador` via Pollar, enabling educator cohort creation, shareable verification links, and 1-click gate QR verification, plus Vitest coverage (`src/__tests__/organizer-panel.test.ts`).
- **V0.26** — Made session logout clearly visible in the header (`Salir` button with icon + label), wired Supabase `signOutSupabase()` alongside Pollar logout and local state reset (preserving the first-time role registry), and added a non-intrusive logout confirmation banner.
- **V0.27** — Split the educator catalog into two distinct sections: **Cursos Presenciales** (in-person workshops with venue/QR accreditation) and **Cursos Virtuales** (100% online self-paced/guided courses), adding `modality` and `venueLabel` to `Course`, modality badges on `CourseCard`, and Vitest assertions.
- **V0.28** — Added single-use venue reception QR check-in tickets generated upon Pollar payment for **Cursos Presenciales** (`src/services/checkInTicket.ts`, `src/components/VenueCheckInTicketCard.tsx`), with reception scan/redemption UI (`/?checkin=TKT-...&nonce=...`), permanent single-use invalidation blocking replay scans, printable ticket layout, and Vitest coverage (`src/__tests__/venue-checkin-qr.test.ts`).
- **V0.29** — Completed BAF Ship It Mission 07 ("Armá la vidriera"): standardized deterministic screenshot filenames in `docs/screenshots/`, added the 5-screen Visual Walkthrough & Screenshots section, 5-Minute Local Setup guide (explicitly documenting zero private keys in client/Supabase and zero student/minor PII), and the Stellar & Soroban architecture Mermaid diagram to `README.md`.

## Authorship, License & Copyright
- **Author & Copyright Holder:** **Elsa Miranda — CEO de MagistraPass**
- **License:** Open for inspection and attributed non-commercial forks — all commercial, brand, and pedagogical rights reserved. See [LICENSE](LICENSE) and [NOTICE](NOTICE) for full terms.
- `Copyright © 2026 Elsa Miranda — CEO de MagistraPass. All rights reserved.`
