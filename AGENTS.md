# MagistraPass — Agent & Project Rules

**AI-guided educator marketplace & verifiable credentialing platform built on Stellar and Pollar.**

## 1. Product Scope & Strict Boundaries
- **Target Audience:** Active educators only (B2C/B2B2C).
- **Strict Isolation:** NEVER create student profiles, minor accounts, or store student PII. MagistraPass operates strictly for active educators.
- **Core MVP (Phase 1 — Launch Sunday, December 20, 2026 | BAF Ship It Argentina):**
  1. **Seamless Sign-In & Checkout via Pollar:** Educators authenticate and purchase practical courses and classroom study materials without managing raw seed phrases or exposing private keys.
  2. **Context-Aware AI Teaching Assistant:** Embedded AI guide that reads the educator's current screen, completion status, and wallet/credential state to help apply course concepts in the classroom and complete on-chain actions (`checkout -> course -> Stellar credential -> toolkit unlock`).
  3. **Verifiable On-Chain Credential on Stellar:** Upon completing the learning path, the educator claims a tamper-proof verifiable credential on Stellar linked to their active Pollar wallet, replacing static PDFs with a public verification link/QR.
  4. **Post-Checkout Wallet Utility (Toolkit Unlock):** The same wallet used at checkout unlocks a curated classroom toolkit (rubrics, lesson templates, and AI prompts/workflows) immediately after credential issuance.
- **Post-Hackathon Roadmap:**
  - **Future 1 (Cultural Alliances):** Linking the verifiable educator pass with cultural institutions (e.g., *Casa de la Cultura* / Educator Cultural Pass) via zero-integration QR/on-chain verification.
  - **Future 2 (Tokenization & Treasury):** Integrating **Etherfuse** on Stellar alongside advanced educator training in blockchain and tokenization.

## 2. Tech Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS (production-ready, clean modular components).
- **Backend & Data:** Node.js / Python, Supabase (metadata, course progress, toolkit entitlements, public Stellar wallet addresses, and transaction hashes ONLY — zero private keys stored).
- **Blockchain & Custody:** Stellar Network / Soroban, Pollar (authentication, payments, and wallet custody).
- **AI Layer:** Context-aware LLM assistant scoped strictly to the educator's current workflow state (route, progress, wallet/credential state) to minimize token cost and keep responses actionable.

## 3. Security & Architecture Rules
- **Zero Private Key Custody in App/DB:** NEVER store private keys, secret seeds, or raw mnemonics in Supabase, environment variables exposed to the client, or browser storage. Delegate auth, payments, and wallet custody strictly to **Pollar**.
- **Supabase Scope & RLS:** Enforce Row-Level Security (RLS) on all Supabase tables. Keep Supabase limited to educator metadata, course progress, toolkit entitlements, and public Stellar addresses / transaction hashes.
- **Secret Isolation (OWASP A05):** Backend API keys (LLM providers, Pollar server secrets, Supabase service role) must NEVER be exposed to the frontend or prefixed with `VITE_`.
- **Input Validation & Prompt Safety (OWASP A03):** Validate all user inputs server-side, sanitize multiline inputs before external API calls, and isolate user input from system instructions in LLM prompts.
- **Authorship & Attribution:** All project documentation, deliverables, manuals, and communications are authored by **Elsa Miranda — CEO de MagistraPass** (never include AI attribution or co-author trailers).
- **Git Commits & Versioning:** Commit with `Eduandchain <eduandchain@gmail.com>`, verify `npm run build` passes with zero TypeScript/Vite errors, and increment the version changelog in `README.md` (`V0.01`, `V0.02`, ...) by `+0.01` for every new feature added.

## 4. Available Project Skills
Use the skills in `.agents/skills/` and `.cursor/skills/` aligned with MagistraPass:
- `pollar-auth` — Pollar sign-in, embedded wallets, payments, and gasless flows.
- `stellar-dev` & `stellar-setup` — Stellar Network, Soroban smart contracts, Stellar RPC/Horizon, and verifiable credentials.
- `etherfuse` — Reference for Future 2 (Stablebonds / RWA tokenization & treasury on Stellar).
- `owasp-top-10` & `web3-security` — Security auditing for backend, Supabase RLS, Web3, and AI endpoints.
- `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines` — Frontend architecture, React performance, and UI/UX quality.
