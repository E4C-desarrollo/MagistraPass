# MagistraPass — Agent Guidelines

This file mirrors the root `AGENTS.md`, `.cursorrules`, and `README.md` for MagistraPass.

## Core Scope
- **Product:** AI-guided educator marketplace & verifiable credentialing platform built on **Stellar** and **Pollar**.
- **Audience:** Active educators only (B2C/B2B2C). Never create student profiles, minor accounts, or store student PII.
- **MVP Phase 1 (Deadline: Sunday, December 20, 2026):**
  1. Sign-in and checkout for courses & study materials via **Pollar**.
  2. Context-aware AI assistant scoped to the educator's current screen, progress, and wallet/credential state (`checkout -> course -> Stellar credential -> toolkit unlock`).
  3. Verifiable on-chain credential issuance on **Stellar** linked to the educator's active Pollar wallet (public verification link/QR).
  4. Post-checkout wallet utility unlocking a classroom toolkit (rubrics, lesson templates, AI workflows).
- **Future Phases:**
  - **Future 1:** Cultural alliances (*Casa de la Cultura* / Educator Cultural Pass) via public QR/on-chain verification.
  - **Future 2:** **Etherfuse** integration on Stellar + blockchain and tokenization training for educators.

## Architecture & Security Mandates
- **No Private Keys in Supabase or Frontend:** Delegate auth, payments, and wallet custody to **Pollar**. Never store secret seeds, raw mnemonics, or private keys.
- **Supabase Usage:** Store only educator metadata, course progress, toolkit entitlements, and public Stellar addresses / transaction hashes, protected by Row-Level Security (RLS).
- **Frontend:** Production-ready TypeScript (React + Vite + Tailwind CSS) with clean modular components.
- **Authorship:** All documentation, deliverables, and communications are authored by **Elsa Miranda — CEO de MagistraPass** (no AI attribution).
- **Git Identity:** `Eduandchain <eduandchain@gmail.com>`.
