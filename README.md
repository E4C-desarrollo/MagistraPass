# MagistraPass — Lanzamiento V3.0 (Misión 10 · "Lanzalo")

**Plataforma de validación de cursos docentes por medio de blockchain en Stellar, que permite a docentes activos acceder luego a un marketplace de herramientas didácticas.**

> **Liderazgo del Proyecto:** **Elsa Gisela Miranda** (CEO de MagistraPass — Liderazgo de Producto, Estrategia Pedagógica y Comunicaciones), con colaboración y soporte técnico de **Pablo Sebastián Gómez** (Arquitectura y Desarrollo Técnico).

## Resumen de Lanzamiento — V3.0

### (a) ¿Qué es MagistraPass?
MagistraPass es una plataforma diseñada exclusivamente para **docentes activos** que valida la finalización de cursos prácticos de formación mediante **credenciales verificables on-chain en Stellar (Soroban)** — reemplazando PDFs estáticos por un enlace público y un código QR comprobables en segundos. Una vez validada su formación, el docente desbloquea automáticamente un **marketplace de herramientas didácticas** listas para usar en clase (rúbricas, secuencias didácticas y workflows de IA), acompañado paso a paso por un asistente de IA contextual.

### (b) ¿Cómo se usa?
1. **Ingreso y checkout sin fricción (Pollar):** El docente inicia sesión (eligiendo su rol inicial de *Asistente* u *Organizador*) y adquiere su curso en el catálogo con precios en ARS y conversión en vivo a USDC (Stellar), sin gestionar frases semilla ni exponer claves privadas en el navegador ni en Supabase.
2. **Cursada guiada con Asistente IA:** Completa los módulos del curso (en modalidad virtual o presencial con ticket QR de acreditación de un solo uso) con acompañamiento contextual del Asistente Docente IA.
3. **Emisión y ciclo de vida de la credencial en Stellar:** Al finalizar el recorrido, emite su credencial verificable en Stellar Testnet respaldada por el contrato inteligente en Soroban (emisión, desbloqueo, renovación, revocación, rehabilitación institucional y atestación de finalización) y obtiene su enlace público y código QR.
4. **Desbloqueo del Toolkit y Pase Cultural Docente:** Con la misma billetera utilizada en el checkout, accede de inmediato al toolkit de aula y al Pase Cultural Docente verificable por QR sin integraciones previas.

### (c) Demo en Vivo
- **URL de Producción (Vercel):** [https://magistrapass.vercel.app](https://magistrapass.vercel.app)

### (d) Manual de Usuario
- **Manual de Usuario (Español):** [MANUAL_DE_USUARIO.md](./MANUAL_DE_USUARIO.md)

> **Garantía de Seguridad y Privacidad (V3.0):** Cero claves privadas, frases semilla o secretos almacenados en el cliente o en Supabase. La autenticación, los pagos y la custodia de billetera se delegan estrictamente a **Pollar**, mientras que Supabase opera con Row-Level Security (RLS) almacenando únicamente metadatos docentes, progreso, permisos del toolkit y direcciones públicas / hashes de transacciones en Stellar.

## El Problema
Los docentes invierten tiempo y dinero en capacitaciones que terminan en PDFs estáticos o certificados guardados localmente en un dispositivo. Si el equipo falla, se reemplaza o una institución necesita comprobar su autenticidad, el archivo pierde valor práctico y no ofrece ninguna utilidad posterior.

## La Solución
MagistraPass valida los cursos docentes mediante credenciales on-chain a prueba de manipulaciones en **Stellar** (con acceso y pagos gestionados sin fricción vía **Pollar**). Una vez validada su formación, el docente accede automáticamente a un **marketplace de herramientas didácticas** prácticas para el aula — acompañado paso a paso por un asistente de IA contextual.

## Qué Lanzamos el Domingo 20 de Diciembre (MVP — Fase 1)
Para el **lanzamiento comercial del domingo 20 de diciembre de 2026**, presentamos una plataforma lista para operar de punta a punta con foco en monetización directa y valor inmediato para docentes activos:
1. **Acceso y Checkout sin fricción vía Pollar:** Los docentes se autentican y adquieren un curso práctico y pack de estudio para el aula sin gestionar frases semilla ni exponer claves privadas en Supabase.
2. **Asistente Docente IA Contextual:** Una guía de IA integrada que lee la pantalla actual y el progreso del docente para ayudarle a bajar los conceptos del curso al aula y completar las acciones on-chain.
3. **Credencial Verificable On-Chain en Stellar:** Al completar el recorrido de aprendizaje, el docente reclama una credencial verificable en Stellar vinculada a su billetera activa, reemplazando PDFs estáticos y archivos locales por un enlace público y código QR verificable.
4. **Utilidad Post-Checkout de la Billetera (Desbloqueo del Toolkit):** La misma billetera utilizada en el checkout desbloquea un toolkit de aula curado (rúbricas, plantillas de secuencias didácticas y prompts de IA) inmediatamente después de emitir la credencial.

## Equipo y Trayectoria
Liderado por **Elsa Gisela Miranda** (CEO de MagistraPass — estrategia pedagógica, producto y comunicaciones) junto a **Pablo Sebastián Gómez** en rol de colaboración y soporte técnico en arquitectura de software y sistemas, combinando más de 20 años de experiencia y **más de 1 año promoviendo IA y blockchain en escuelas a través de E4C**. MagistraPass opera exclusivamente para docentes activos bajo un modelo B2C/B2B2C orientado a la rentabilidad a corto plazo.

## Hoja de Ruta (Roadmap)
- **Fase 1 (Lanzamiento — 20 de diciembre):** Acceso y checkout docente vía Pollar, guía contextual de IA, credenciales verificables en Stellar y desbloqueo de toolkit de aula.
- **Futuro 1 (Alianzas Culturales):** Vinculación de nuestro pase docente verificable con instituciones culturales (como *Casa de la Cultura* / Pase Cultural Docente) mediante verificación QR/on-chain sin integraciones previas.
- **Futuro 2 (Tokenización y Tesorería):** Integración de **Etherfuse** sobre Stellar junto con formación docente avanzada en blockchain y tokenización.

## Catálogo de Cursos Docentes y Precios en ARS (Conversión USDC BNA en Vivo)
Todos los cursos están diseñados exclusivamente para docentes activos y tienen precios en **Pesos Argentinos (ARS)** con conversión en tiempo real a **USDC (Stellar)** vía `api/rates/bna.ts` (Banco de la Nación Argentina Oficial Venta):

1. **Trayecto IA (Inteligencia Artificial — 3 Niveles):**
   - **IA Inicial:** `$ 5.000 ARS`
   - **IA Intermedio:** `$ 15.000 ARS`
   - **IA Avanzado:** `$ 25.000 ARS`
2. **Trayecto Blockchain y Tokenización (3 Niveles):**
   - **Blockchain y Tokenización Inicial:** `$ 5.000 ARS`
   - **Blockchain y Tokenización Intermedio:** `$ 15.000 ARS`
   - **Blockchain y Tokenización Avanzado:** `$ 25.000 ARS`
3. **Trayecto Ley de Educación Digital de CABA — Ley 7018 (Educación Digital Integral / EDI):**
   - **Ley 7018 (EDI) — Curso Integral para Docentes:** `$ 20.000 ARS` (4 módulos mapeados a la Ley 7018, sancionada el 5/11/2026: Arts. 1–4 principios y ciudadanía digital; Arts. 5–7 gobernanza de IA y centralidad docente; Arts. 8–13 y Cláusulas Transitorias implementación institucional y roles FPD/RPD; Arts. 14–29 prevención, comunidad educativa y Ministerio de Educación como Autoridad de Aplicación).

## Stack Tecnológico
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend y Datos:** Node.js / Python, Supabase (solo metadatos y progreso — cero claves privadas almacenadas)
- **Blockchain y Custodia:** Stellar Network / Soroban, Pollar (autenticación, pagos y custodia de billetera)
- **Capa de IA:** Asistente LLM contextual acotado al estado del flujo docente

## Demo en Vivo y Manual de Usuario
- **URL de Producción:** [https://magistrapass.vercel.app](https://magistrapass.vercel.app)
- **Manual de Usuario (Español):** [MANUAL_DE_USUARIO.md](MANUAL_DE_USUARIO.md)

## Recorrido Visual y Capturas de Pantalla

### 1. Catálogo y Checkout
Marketplace exclusivo para docentes activos con 7 cursos prácticos en los trayectos de **IA** (3 niveles), **Blockchain y Tokenización** (3 niveles) y **Ley 7018 — EDI** (1 curso integral), con precios en **ARS**, conversión en vivo a **USDC (Stellar)** según cotización **BNA Oficial Venta**, acceso/checkout con Pollar y el Asistente Docente IA contextual integrado.

![Catálogo y Checkout de MagistraPass](./docs/screenshots/01-catalogo-checkout.png)

### 2. Mi Curso
Reproductor guiado que se habilita inmediatamente después del checkout con Pollar, registrando el avance por módulo y sincronizando el progreso de cada docente.

![Mi Curso — Reproductor y progreso docente](./docs/screenshots/02-mi-curso.png)

### 3. Credencial Verificable en Stellar
Flujo de verificación en tres pasos (**Billetera Pollar**, **Checkout del curso**, **Módulos completos**) para emitir una credencial verificable a prueba de manipulaciones en **Stellar Testnet** asociada a la dirección pública del docente, reemplazando los PDFs estáticos por un enlace público y código QR compartible.

![Credencial Verificable en Stellar](./docs/screenshots/03-credencial-stellar.png)

### 4. Toolkit Docente Desbloqueable
Utilidad post-checkout de la billetera: la misma billetera Stellar de Pollar usada al comprar el curso desbloquea recursos prácticos listos para el aula (rúbrica analítica de 4 niveles, plantilla de secuencia didáctica de 80 minutos y workflows de prompts docentes) ni bien se emite la credencial.

![Toolkit Docente Desbloqueable](./docs/screenshots/04-toolkit-docente.png)

### 5. Verificación Pública en Vivo
Pantalla de verificación pública sin integraciones (`/?tx=<hash>`) que consulta directamente a **Stellar Horizon Testnet** por hash de transacción o escaneo de QR, permitiendo a escuelas y alianzas culturales (como *Casa de la Cultura*) validar la autenticidad de una credencial sin necesidad de cuentas ni desarrollo adicional.

![Verificación Pública en Vivo en Stellar Horizon Testnet](./docs/screenshots/05-verificacion-qr.png)

## Instalación Local en 5 Minutos

### Prerrequisitos
- **Node.js** 20+ y **npm**

### Pasos
1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/E4C-desarrollo/MagistraPass.git
   cd MagistraPass
   ```
2. **Instalar dependencias:**
   ```bash
   npm install
   ```
3. **Configurar las variables de entorno a partir de `.env.example`:**
   ```bash
   # macOS / Linux
   cp .env.example .env

   # Windows (PowerShell)
   Copy-Item .env.example .env
   ```
   > **Reglas Invariantes de Seguridad y Privacidad:**
   > - **Cero claves privadas o frases semilla** en Supabase o en el cliente frontend — nunca prefijes secretos de servidor (`STELLAR_ISSUER_SECRET`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, claves `service_role` de Supabase) con `VITE_`. La autenticación, los pagos y la custodia de billetera se delegan estrictamente a **Pollar**.
   > - **Alcance 100% docente** — MagistraPass opera exclusivamente para docentes activos, y Supabase almacena únicamente metadatos docentes, progreso de cursos, permisos del toolkit y direcciones públicas de Stellar / hashes de transacciones protegidos por Row-Level Security (RLS).
4. **Iniciar el servidor local de desarrollo:**
   ```bash
   npm run dev
   ```
   Abrí la URL local que muestra Vite (por defecto `http://localhost:5173`).
5. **Ejecutar la suite de tests automatizados y verificar el build de producción:**
   ```bash
   npm test
   npm run build
   ```

## Diagrama de Conexión con Stellar y Soroban

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '18px', 'primaryColor': '#1e293b', 'primaryTextColor': '#f8fafc', 'primaryBorderColor': '#38bdf8', 'lineColor': '#38bdf8', 'edgeLabelBackground': '#0f172a', 'tertiaryColor': '#0f172a'}}}%%
flowchart TD
    UI["MagistraPass Web App\nmagistrapass.vercel.app"]
    Pollar["Pollar SDK\nAcceso, Pagos y Billetera\n(Cero claves privadas en app/DB)"]
    API["API Serverless\n/api/stellar/* · /api/rates/bna · /api/assistant"]
    Soroban["Validación en Blockchain Stellar (Soroban Testnet)\nCA3CL3GBA4CMS4RAZ4HLAGCLU22EEZF4BG3ZDBRFR4CWOQF6Z3VBHV6M"]
    RPC["Stellar Horizon y Soroban RPC\nVerificación Pública y QR"]
    Supa["Supabase (RLS)\nProgreso, Validación y Acceso al Marketplace\n(Alcance 100% docente)"]
    Market["Marketplace de Herramientas Didácticas\nRúbricas, Secuencias y Prompts de IA"]

    UI <-->|"1. Acceso y pago"| Pollar
    UI <-->|"2. Progreso y permisos"| Supa
    UI <-->|"3. Emisión, BNA e IA"| API
    API -->|"4. Valida curso on-chain"| Soroban
    Soroban <-->|"5. Registro y eventos"| RPC
    Soroban -->|"6. Habilita acceso"| Market
    UI -->|"7. Verificación pública QR"| RPC

    linkStyle default stroke:#38bdf8,stroke-width:3px
```

## Prueba en Vivo en Stellar Testnet
- **Red:** Stellar Testnet (`https://horizon-testnet.stellar.org`)
- **Implementación:** Emisión de credenciales on-chain mediante `api/stellar/issue-credential.ts` (`manage_data` + `Memo.text`) y verificación pública contra Stellar Horizon Testnet.
- **Transacción en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/25aa2ccf58c7158587c65ea663c01f6c492af151fe645644ecb67e7685f5e0d5](https://stellar.expert/explorer/testnet/tx/25aa2ccf58c7158587c65ea663c01f6c492af151fe645644ecb67e7685f5e0d5)

## Contrato Inteligente Soroban (Stellar Testnet)
- **Ruta del Contrato:** `contracts/magistrapass_credentials/` (`src/lib.rs` + tests unitarios en `src/test.rs`)
- **Contract ID en Testnet:** `CA3CL3GBA4CMS4RAZ4HLAGCLU22EEZF4BG3ZDBRFR4CWOQF6Z3VBHV6M`
- **Transacción de Despliegue:** [https://stellar.expert/explorer/testnet/tx/1159ff90d4e1876f47155bfacefef840306f90fc766133d2eb9d1f8ef68fbefc](https://stellar.expert/explorer/testnet/tx/1159ff90d4e1876f47155bfacefef840306f90fc766133d2eb9d1f8ef68fbefc)
- **Inicialización de Emisor (`initialize_issuer`):** Configura por única vez `DataKey::Issuer` con `issuer.require_auth()`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/81f81e7fcde958dd014cdd1d4c99061334815c1103b6f04b78b02ad10415cd06](https://stellar.expert/explorer/testnet/tx/81f81e7fcde958dd014cdd1d4c99061334815c1103b6f04b78b02ad10415cd06)
- **Función Pública #1 (`claim_educator_credential`):** Exige `educator.require_auth()`, rechaza hashes vacíos, bloquea reclamos duplicados por `(educator, course_id)`, escribe el `CredentialRecord` persistente, incrementa el contador y emite `CredentialClaimed`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/7277895bb0ca7742649c4baf1c37f53d18910b1d63156748f2126276b8590e04](https://stellar.expert/explorer/testnet/tx/7277895bb0ca7742649c4baf1c37f53d18910b1d63156748f2126276b8590e04)
- **Función Pública #2 (`unlock_toolkit_pass`):** Exige `educator.require_auth()`, verifica que exista una credencial activa (`CredentialNotFound`) y no revocada (`CredentialAlreadyRevoked`), previene desbloqueos duplicados (`ToolkitAlreadyUnlocked`), transiciona `toolkit_unlocked: false -> true`, incrementa el contador de desbloqueos y emite `ToolkitUnlocked`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/bb07f21e81f1242faa9c4124a82f5f0c6adc8fe04ee75b896ca875a88a6847fa](https://stellar.expert/explorer/testnet/tx/bb07f21e81f1242faa9c4124a82f5f0c6adc8fe04ee75b896ca875a88a6847fa)
- **Función Pública #3 (`revoke_credential`):** Exige `educator.require_auth()`, valida que la credencial exista (`CredentialNotFound`) y esté activa (`CredentialAlreadyRevoked`), transiciona `revoked: false -> true` (registrando `revoked_ledger` y deshabilitando `toolkit_unlocked`), incrementa `TotalRevoked` y emite `CredentialRevoked`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/cef9bfe8de83e8d9856ec317fc6586dc5824105a6c2e8423535e51af3512cba8](https://stellar.expert/explorer/testnet/tx/cef9bfe8de83e8d9856ec317fc6586dc5824105a6c2e8423535e51af3512cba8)
- **Función Pública #4 (`renew_credential_pass`):** Exige `educator.require_auth()`, valida que la credencial exista (`CredentialNotFound`) y esté activa (`CredentialAlreadyRevoked`), incrementa `renewals`, registra `renewed_ledger`, persiste el `CredentialRecord` actualizado, incrementa `TotalRenewed` y emite `CredentialRenewed`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/42ab5cd3d67ff3c6b54ce513ca9986c199e7f1d353bd01d9285ac0c3b38ca3a5](https://stellar.expert/explorer/testnet/tx/42ab5cd3d67ff3c6b54ce513ca9986c199e7f1d353bd01d9285ac0c3b38ca3a5)
- **Función Pública #5 (`rehabilitate_credential`):** Exige `authority.require_auth()`, valida que la credencial exista (`CredentialNotFound`), verifica que `authority` coincida con el `issuer` almacenado en `CredentialRecord` (`Unauthorized`, configurable una sola vez vía `initialize_issuer` / `DataKey::Issuer`) y que la credencial esté revocada (`CredentialNotRevoked`), restaura `revoked: true -> false` limpiando `revoked_ledger`, incrementa `TotalRehabilitated` y emite `CredentialRehabilitated`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/158ac231423babb19d54c44a1974b53ea4d0204682762745058841f1603424c4](https://stellar.expert/explorer/testnet/tx/158ac231423babb19d54c44a1974b53ea4d0204682762745058841f1603424c4)
- **Función Pública #6 (`attest_course_completion`):** Exige `issuer.require_auth()`, valida que coincida con `DataKey::Issuer` (`Unauthorized`), rechaza `evidence_hash` nulo (`InvalidCredentialHash`), verifica credencial existente y no revocada, incrementa `attestation_count`, guarda el digest no-PII en `DataKey::Attestation` y emite `CourseAttested`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/dbe7f51a4286014b6461b5191c9d78d4dd53f681273d35972d6a43885418966b](https://stellar.expert/explorer/testnet/tx/dbe7f51a4286014b6461b5191c9d78d4dd53f681273d35972d6a43885418966b)
- **Función Pública #7 (`transfer_credential_issuer`):** Exige `current_issuer.require_auth()`, verifica que coincida con `DataKey::Issuer` (`Unauthorized`), actualiza el emisor institucional a `new_issuer` y emite `IssuerTransferred`.
  - **Invocación en Testnet (`stellar.expert`):** [https://stellar.expert/explorer/testnet/tx/5892053e343447c41006b24ca396d80c5f9bfc3e7c95cb77bb11dc87bb1d3c3e](https://stellar.expert/explorer/testnet/tx/5892053e343447c41006b24ca396d80c5f9bfc3e7c95cb77bb11dc87bb1d3c3e)
- **Helpers RPC Tipados (Frontend/API):** `src/services/stellar.ts`, `src/types/magistrapass.ts` y `api/stellar/revoke-credential.ts` proveen preparación y envío tipado de XDR para `revoke_credential`, `renew_credential_pass`, `rehabilitate_credential`, `attest_course_completion` y `transfer_credential_issuer` (firma delegada exclusivamente a billetera/Pollar; cero claves privadas en cliente o Supabase).
- **Alineación en Producción (Vercel):** `SOROBAN_CREDENTIALS_CONTRACT_ID` y `VITE_SOROBAN_CREDENTIALS_CONTRACT_ID` configuradas en `CA3CL3GBA4CMS4RAZ4HLAGCLU22EEZF4BG3ZDBRFR4CWOQF6Z3VBHV6M` (Production y Preview) con redeploy sin caché verificado en [https://magistrapass.vercel.app](https://magistrapass.vercel.app).
- **Ejecutar Tests Unitarios (Rust / Soroban):** `cargo test --manifest-path contracts/magistrapass_credentials/Cargo.toml` (23 tests aprobados)
- **Ejecutar Tests Unitarios (TypeScript / Vitest):** `npm test` (11 archivos, 34 tests aprobados incluyendo `soroban-lifecycle.test.ts`, `soroban-revocation.test.ts` y `security-invariants.test.ts`)
- **Compilar WASM Release:** `cargo build --manifest-path contracts/magistrapass_credentials/Cargo.toml --target wasm32v1-none --release`

## Historial de Versiones (Changelog)
- **V0.01** — Configuración inicial del repositorio, roadmap para el lanzamiento del 20 de diciembre, `.cursorrules`, `AGENTS.md` y skills alineadas a MagistraPass (alcance estrictamente docente).
- **V0.02** — Estructura MVP Fase 1 de punta a punta (React + Vite + TypeScript + Tailwind CSS): marketplace docente y flujo de checkout, reproductor de curso, Pase de Credencial Stellar con código QR, desbloqueo del Toolkit de Aula post-checkout, asistente de IA contextual, esquema Supabase con RLS (`supabase/schema.sql`) y despliegue inicial a producción en Vercel.
- **V0.03** — Rediseño de interfaz en modo oscuro (paleta `#0B1120` / `#111A2E`) para lectura cómoda sin fatiga visual manteniendo alto contraste para escaneo de códigos QR.
- **V0.04** — Emisión en vivo de credenciales on-chain en **Stellar Testnet** mediante endpoint serverless (`api/stellar/issue-credential.ts`) registrando SHA-256 en `manage_data` + `Memo.text`, más verificación pública en tiempo real contra **Stellar Horizon Testnet** (`/?tx=<hash>`) y enlaces a Stellar Expert.
- **V0.05** — Integración oficial del SDK de billetera embebida **Pollar** (`@pollar/react` + `@pollar/core`) con `<PollarProvider>`, modales nativos de inicio de sesión/saldo y conexión al checkout con billetera Stellar.
- **V0.06** — Manual de Usuario Docente en lenguaje claro para principiantes (`MANUAL_DE_USUARIO.md`) enlazado desde `README.md`.
- **V0.07** — Botón **Guía** integrado en la app y modal interactivo paso a paso en lenguaje claro (`UserGuideModal.tsx`) accesible desde cualquier pantalla.
- **V0.08** — Capa de persistencia (`src/services/storage.ts`) con sincronización RLS en `@supabase/supabase-js` (`educator_profiles`, `course_enrollments`, `module_progress`, `stellar_credentials`, `toolkit_entitlements`) + persistencia automática en el navegador para que el progreso, las credenciales y el toolkit sobrevivan recargas de página (cero claves privadas almacenadas).
- **V0.09** — Endpoint seguro del Asistente de IA en servidor (`api/assistant.ts`) compatible con Gemini (`GEMINI_API_KEY`) y OpenAI (`OPENAI_API_KEY`) con aislamiento contra prompt-injection (OWASP A03), contexto acotado al flujo docente y respaldo local automático.
- **V0.10** — Precios en Pesos Argentinos (ARS) con conversión en vivo a **USDC (Stellar)** usando el tipo de cambio oficial del **Banco de la Nación Argentina (BNA)** mediante `api/rates/bna.ts` (caché edge de 15 minutos + respaldo automático).
- **V0.11** — Ejecución en vivo de transacción de credencial en **Stellar Testnet** desde MagistraPass y documentación del enlace de verificación en `stellar.expert`.
- **V0.12** — Incorporación de derechos de autor oficiales, autoría (`Elsa Miranda — CEO de MagistraPass`), `LICENSE` (código disponible / abierto para forks atribuidos con derechos comerciales y de marca reservados), `NOTICE` y pie de copyright en la app y el manual.
- **V0.13** — Creación del contrato inteligente Soroban (`contracts/magistrapass_credentials`) con `claim_educator_credential` y `unlock_toolkit_pass`, 4 tests unitarios en Rust aprobados, despliegue en Testnet (`CCYFJX7TXYXMNL34AN3CRZXSJNXFPRKMIAXS3GXZUZSNP3OC3O5V6KBS`) e invocación en vivo en Testnet de `claim_educator_credential`.
- **V0.14** — Ejecución en vivo en Stellar Testnet de la transición de estado de `unlock_toolkit_pass` (`toolkit_unlocked: false -> true`, emitiendo `ToolkitUnlocked`) y documentación de su enlace de transacción en `stellar.expert`.
- **V0.15** — Sincronización de `MANUAL_DE_USUARIO.md` y `README.md` con precios ARS + USDC oficial BNA, ayuda **Guía** in-app, persistencia automática y todos los enlaces de verificación en vivo de Stellar Testnet y contrato Soroban (`claim_educator_credential` + `unlock_toolkit_pass`).
- **V0.16** — Expansión del catálogo docente a 7 cursos en 3 trayectos con precios en ARS + conversión USDC BNA en vivo: **IA** (Inicial `$5.000`, Intermedio `$15.000`, Avanzado `$25.000`), **Blockchain y Tokenización** (Inicial `$5.000`, Intermedio `$15.000`, Avanzado `$25.000`) y **Ley 7018 (EDI)** Curso Integral para Docentes (`$20.000`, 4 módulos mapeados a los Arts. 1–29), más pestañas de filtro por trayecto en el marketplace.
- **V0.17** — Incorporación de suite de tests automatizados deterministas con Vitest (`src/__tests__/`, 9 tests aprobados cubriendo reglas de catálogo/precios, invariantes de seguridad y alcance exclusivo docente, y transiciones de progreso/credenciales), helpers puros de flujo (`src/services/workflow.ts`), script `"test": "vitest run"` y flujo CI en GitHub Actions (`.github/workflows/ci.yml`).
- **V0.18** — Habilitación del **Pase Cultural Docente** (ruta `cultural-pass` y `CulturalPassCard.tsx`) con verificación QR sin integraciones (`/?tx=<hash>&pass=cultural`) para alianzas culturales incluyendo *Casa de la Cultura*, guía del asistente IA y tests unitarios deterministas (`src/__tests__/cultural-pass.test.ts`).
- **V0.19** — Agregado de `revoke_credential` al contrato Soroban (`contracts/magistrapass_credentials`) con validación de autorización docente, guardas contra revocación inexistente/duplicada, emisión del evento `CredentialRevoked` y 8 tests unitarios en Rust aprobados; despliegue en Stellar Testnet (`CDI5MLOUJOERF6UN5GJPOEHPU4JKRJSXGS4MADG3XFDRJ76G264VLKK2`), invocaciones en vivo (`claim_educator_credential` -> `unlock_toolkit_pass` -> `revoke_credential`), helpers Soroban RPC (`api/stellar/revoke-credential.ts`, `src/services/stellar.ts`) y cobertura en Vitest (`src/__tests__/soroban-revocation.test.ts`) manteniendo cero claves privadas en cliente/Supabase.
- **V0.20** — Agregado de `renew_credential_pass` a `contracts/magistrapass_credentials` (`renewals: u32`, `renewed_ledger: Option<u32>`, evento `CredentialRenewed`, autorización docente y guardas de existencia/no revocación, con 12 tests unitarios en Rust aprobados), despliegue del WASM actualizado en Stellar Testnet (`CC27J4APZGAOYA3IAXVGQLLTS5RSNXTSJJJ4SSOMEIFTGNWYNP4ZJNQI`) e invocación en vivo de `renew_credential_pass` (`4853a056963271f65af43cd99bb72c12bc263f265fa768875ab46dcf4c2e0175`).
- **V0.21** — Integración de conexión de billetera (**Conectar wallet**) vía `@stellar/freighter-api` (`src/services/freighterWallet.ts`, `src/components/FreighterWalletButton.tsx`) mostrando la dirección pública de Stellar conectada (`G...`) con feedback de copiado y saldo XLM en vivo de Stellar Testnet desde Horizon, completamente aislada del estado de checkout/custodia de Pollar y con cero claves privadas almacenadas, más cobertura Vitest (`src/__tests__/freighter-wallet.test.ts`).
- **V0.22** — Rediseño UI/UX enfocado en el compromiso docente y la reducción de saturación visual: Hero editorial con tipografía serif (`src/components/HeroSection.tsx`) con vista previa en vivo de la credencial verificable, el Toolkit y el Pase Cultural; grilla escaneable de cursos en 2 columnas (`src/components/CourseCard.tsx`) con divulgación progresiva (`Ver qué incluye`), navegación simplificada en cabecera, plantillas plegables en el Toolkit y cajón flotante bajo demanda para el Asistente Docente IA.
- **V0.23** — Carga opcional de foto retrato docente para credenciales verificables (`src/services/educatorPhoto.ts`, `src/components/EducatorPhotoUploader.tsx`, `CredentialPassCard.tsx`, `CulturalPassCard.tsx`) con lista blanca estricta de MIME (JPG/PNG/WebP, rechazando SVG), límite de 5 MB, recorte/compresión cuadrada de 256×256 en el cliente, persistencia local, sincronización automática con el Pase Cultural y cobertura Vitest (`src/__tests__/educator-photo.test.ts`).
- **V0.24** — Selección de rol inicial en el primer login con Pollar (`organizador` vs. `asistente`) tanto en modo Testnet Demo (`PollarAuthModal.tsx`) como en flujos reales de billetera embebida `@pollar/react` (`PollarRoleOnboardingModal.tsx`), persistiendo el rol elegido por dirección pública de Stellar (`getSavedPollarUserRole` / `savePollarUserRole`) para reconocer automáticamente a usuarios recurrentes, mostrando el distintivo de rol en cabecera y sumando cobertura Vitest (`src/__tests__/pollar-role-onboarding.test.ts`).
- **V0.25** — Incorporación del **Panel Organizador** dedicado (ruta `organizer`, `src/components/OrganizerPanel.tsx`, `src/services/organizer.ts`) habilitado exclusivamente para usuarios que eligieron el rol `organizador` vía Pollar, permitiendo crear cohortes docentes, enlaces compartibles de verificación y validación QR de acceso en 1 clic, más cobertura Vitest (`src/__tests__/organizer-panel.test.ts`).
- **V0.26** — Visibilidad directa del cierre de sesión en cabecera (botón `Salir` con ícono + etiqueta), conexión de `signOutSupabase()` junto al logout de Pollar y reinicio de estado local (conservando el registro de rol inicial), más banner de confirmación no intrusivo.
- **V0.27** — División del catálogo docente en dos secciones diferenciadas: **Cursos Presenciales** (talleres presenciales con sede y acreditación QR) y **Cursos Virtuales** (cursos 100% online autoguiados/guiados), incorporando `modality` y `venueLabel` en `Course`, insignias de modalidad en `CourseCard` y pruebas en Vitest.
- **V0.28** — Generación de tickets QR de check-in presencial de un solo uso tras el pago con Pollar para **Cursos Presenciales** (`src/services/checkInTicket.ts`, `src/components/VenueCheckInTicketCard.tsx`), con interfaz de escaneo y canje en recepción (`/?checkin=TKT-...&nonce=...`), invalidación permanente tras el primer uso bloqueando reescaneos, diseño imprimible y cobertura Vitest (`src/__tests__/venue-checkin-qr.test.ts`).
- **V0.29** — Presentación comercial del producto en `README.md`: estandarización de nombres deterministas para las capturas en `docs/screenshots/`, incorporación del Recorrido Visual y Capturas de Pantalla (5 pantallas), guía de Instalación Local en 5 Minutos (documentando cero claves privadas en cliente/Supabase y alcance 100% docente) y diagrama Mermaid de arquitectura Stellar/Soroban.
- **V0.30** — Traducción integral de `README.md` al español manteniendo todos los enlaces, hashes de verificación en Stellar Testnet, IDs de contratos Soroban y arquitectura técnica intactos.
- **V0.31** — Refinamiento comercial de `README.md`: enfoque 100% docente orientado al lanzamiento del 20 de diciembre de 2026 y diagrama Mermaid vertical con tipografía ampliada (`18px`) para una lectura clara.
- **V0.32** — Renovación integral de `MANUAL_DE_USUARIO.md` en lenguaje humano y accesible para cualquier docente sin formación técnica: recorrido visual con las 5 capturas, diagrama explicativo vertical con tipografía ampliada (`18px`), catálogo presencial/virtual, roles Asistente/Organizador, foto retrato opcional, Pase Cultural Docente y enfoque 100% docente alineado al lanzamiento del 20 de diciembre de 2026.
- **V0.33** — Actualización del posicionamiento central en `README.md` y `MANUAL_DE_USUARIO.md` (validación de cursos docentes en blockchain Stellar que habilita el acceso al marketplace de herramientas didácticas) y corrección de alto contraste y grosor (`3px`, `#38bdf8`) en las flechas de los diagramas Mermaid para visibilidad nítida en modo claro y oscuro de GitHub.
- **V0.34** — Extensión del ciclo de vida del contrato inteligente Soroban (`contracts/magistrapass_credentials`): incorporación de `issuer: Address` en `CredentialRecord` (inicializado desde `DataKey::Issuer` vía `initialize_issuer` o desde la dirección docente), errores `Unauthorized` y `CredentialNotRevoked`, función pública `rehabilitate_credential` con emisión de `CredentialRehabilitated`, 17 tests unitarios en Rust aprobados y compilación release `wasm32v1-none`.
- **V0.35** — Despliegue en vivo en Stellar Testnet del contrato Soroban actualizado (`CBWCUPZ3TWO2IT6CKIBAVLYJCCHX57GB3VMP7EGTK5FNRV4CDZXDWK54`) y ejecución de transacciones separadas verificables en `stellar.expert`: `initialize_issuer`, `claim_educator_credential`, `revoke_credential`, `rehabilitate_credential` (`158ac231423babb19d54c44a1974b53ea4d0204682762745058841f1603424c4`) y `renew_credential_pass` (`42ab5cd3d67ff3c6b54ce513ca9986c199e7f1d353bd01d9285ac0c3b38ca3a5`).
- **V0.36** — Gobernanza y atestación institucional en Soroban (`transfer_credential_issuer`, `attest_course_completion`, `attestation_count` y `DataKey::Attestation` no-PII; 23 tests unitarios en Rust aprobados), helpers RPC tipados en `src/services/stellar.ts` y `src/types/magistrapass.ts` (firma vía billetera/Pollar únicamente, cero claves privadas), cobertura Vitest (`src/__tests__/soroban-lifecycle.test.ts`, 33 tests aprobados), despliegue en Stellar Testnet (`CA3CL3GBA4CMS4RAZ4HLAGCLU22EEZF4BG3ZDBRFR4CWOQF6Z3VBHV6M`) e invocaciones en vivo de `attest_course_completion` (`dbe7f51a4286014b6461b5191c9d78d4dd53f681273d35972d6a43885418966b`) y `transfer_credential_issuer` (`5892053e343447c41006b24ca396d80c5f9bfc3e7c95cb77bb11dc87bb1d3c3e`).
- **V0.37** — Resolución de Issue #1 (`fix/mission-09-polish` / PR #2): alineación unificada del Contract ID activo en Stellar Testnet a `CA3CL3GBA4CMS4RAZ4HLAGCLU22EEZF4BG3ZDBRFR4CWOQF6Z3VBHV6M` en `src/services/stellar.ts`, `api/stellar/revoke-credential.ts`, `.env.example` y `README.md` (eliminando fallbacks obsoletos), actualización de atribución institucional en el pie de página (`src/App.tsx`: Pablo Sebastián Gómez — Founder & CTO · Elsa Gisela Miranda — Liderazgo Pedagógico y Comunicaciones · alcance exclusivo `docentes activos (+18)` sin PII de alumnos ni claves privadas), test de regresión en `src/__tests__/soroban-revocation.test.ts` (34 tests Vitest + 23 tests Rust aprobados), configuración de `SOROBAN_CREDENTIALS_CONTRACT_ID` y `VITE_SOROBAN_CREDENTIALS_CONTRACT_ID` en Vercel (Production y Preview) y redeploy sin caché verificado en producción (`https://magistrapass.vercel.app`).
- **V0.38** — Actualización de `MANUAL_DE_USUARIO.md` en lenguaje humano y accesible explicando el ciclo de vida completo de la credencial (renovación, anulación, reactivación institucional, sello oficial de finalización de curso y continuidad de autoridad emisora), confirmación explícita de alcance exclusivo para docentes activos (+18) sin datos de alumnos, atribución institucional actualizada y enlaces en vivo de verificación en Stellar Testnet.
- **V0.39** — Auditoría integral de UI/UX y accesibilidad para lenguaje claro y comprensión inmediata: eliminación de tecnicismos en Verificación Pública (`src/App.tsx`), sincronización de nombres de botones y cierre con `Esc`/fondo en la Guía Rápida (`src/components/UserGuideModal.tsx`), claridad de acceso y alcance `+18` en Hero (`src/components/HeroSection.tsx`), enlace "Saltar al contenido principal", `aria-current="page"` en navegación y `aria-live="polite"` + etiquetas accesibles en el Asistente IA (`src/components/AIAssistantPanel.tsx`).
- **V3.0** — Lanzamiento oficial **Misión 10 ("Lanzalo")** liderado por **Elsa Gisela Miranda** con colaboración técnica de **Pablo Sebastián Gómez**: incorporación del resumen ejecutivo V3.0 al inicio de `README.md` (qué es, cómo se usa, demo en vivo en `https://magistrapass.vercel.app` y enlace al Manual de Usuario), preservando el modelo de cero claves privadas/semillas en cliente o Supabase, enfoque exclusivo para docentes activos y toda la evidencia verificable de auditoría en Stellar/Soroban Testnet (`CA3CL3GBA4CMS4RAZ4HLAGCLU22EEZF4BG3ZDBRFR4CWOQF6Z3VBHV6M`, `attest_course_completion` `dbe7f51a4286014b6461b5191c9d78d4dd53f681273d35972d6a43885418966b`) junto con los resultados aprobados de Vitest y Rust.

## Autoría, Licencia y Derechos de Autor
- **Autora, Liderazgo y Titular de Derechos:** **Elsa Gisela Miranda — CEO de MagistraPass**
- **Colaboración y Soporte Técnico:** **Pablo Sebastián Gómez**
- **Licencia:** Código abierto para inspección y forks no comerciales con atribución — todos los derechos comerciales, de marca y pedagógicos reservados. Consultar [LICENSE](LICENSE) y [NOTICE](NOTICE) para conocer los términos completos.
- `Copyright © 2026 Elsa Gisela Miranda — CEO de MagistraPass. Todos los derechos reservados.`
