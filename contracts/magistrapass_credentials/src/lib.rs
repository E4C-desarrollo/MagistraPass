#![no_std]

//! MagistraPass Verifiable Educator Credentials Contract (Stellar Soroban)
//! Author: Elsa Miranda — CEO de MagistraPass
//! Strictly for active educators — zero student profiles or minor PII on-chain.

use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, Address, BytesN, Env,
    Symbol,
};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum MagistraPassError {
    /// The educator already claimed a verifiable credential for this course.
    AlreadyClaimed = 1,
    /// The credential SHA-256 digest cannot be all zeros.
    InvalidCredentialHash = 2,
    /// An active credential is required before unlocking the classroom toolkit or revoking.
    CredentialNotFound = 3,
    /// The classroom toolkit pass was already unlocked for this credential.
    ToolkitAlreadyUnlocked = 4,
    /// The credential has already been revoked and is no longer active.
    CredentialAlreadyRevoked = 5,
    /// Caller is not authorized to perform this issuer action.
    Unauthorized = 6,
    /// The credential is currently active and is not revoked.
    CredentialNotRevoked = 7,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Credential(Address, Symbol),
    Issuer,
    TotalIssued,
    TotalToolkitsUnlocked,
    TotalRevoked,
    TotalRenewed,
    TotalRehabilitated,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CredentialRecord {
    pub educator: Address,
    pub course_id: Symbol,
    pub credential_hash: BytesN<32>,
    pub issued_ledger: u32,
    pub toolkit_unlocked: bool,
    pub revoked: bool,
    pub revoked_ledger: Option<u32>,
    pub renewals: u32,
    pub renewed_ledger: Option<u32>,
    pub issuer: Address,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CredentialClaimed {
    #[topic]
    pub educator: Address,
    #[topic]
    pub course_id: Symbol,
    pub credential_hash: BytesN<32>,
    pub issued_ledger: u32,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ToolkitUnlocked {
    #[topic]
    pub educator: Address,
    #[topic]
    pub course_id: Symbol,
    pub unlocked_ledger: u32,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CredentialRevoked {
    #[topic]
    pub educator: Address,
    #[topic]
    pub course_id: Symbol,
    pub revoked_ledger: u32,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CredentialRenewed {
    #[topic]
    pub educator: Address,
    #[topic]
    pub course_id: Symbol,
    pub renewals: u32,
    pub renewed_ledger: u32,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CredentialRehabilitated {
    #[topic]
    pub educator: Address,
    #[topic]
    pub course_id: Symbol,
    pub authority: Address,
    pub rehabilitated_ledger: u32,
}

#[contract]
pub struct MagistraPassCredentialsContract;

#[contractimpl]
impl MagistraPassCredentialsContract {
    /// Configures the institutional issuer authority for newly claimed credentials (one-time setup).
    ///
    /// Enforces:
    /// 1. `issuer.require_auth()`.
    /// 2. Rejects overwriting an already-configured issuer (`Unauthorized`).
    pub fn initialize_issuer(env: Env, issuer: Address) -> Result<Address, MagistraPassError> {
        issuer.require_auth();

        if env.storage().instance().has(&DataKey::Issuer) {
            return Err(MagistraPassError::Unauthorized);
        }

        env.storage().instance().set(&DataKey::Issuer, &issuer);
        Ok(issuer)
    }

    /// Claims a tamper-proof verifiable educator credential on Stellar Soroban.
    ///
    /// Enforces:
    /// 1. `educator.require_auth()` so only the educator's wallet can claim.
    /// 2. Non-zero SHA-256 credential digest (`BytesN<32>`).
    /// 3. Duplicate-claim protection per `(educator, course_id)`.
    /// 4. Persistent state mutation, counter increment, and on-chain event emission.
    pub fn claim_educator_credential(
        env: Env,
        educator: Address,
        course_id: Symbol,
        credential_hash: BytesN<32>,
    ) -> Result<CredentialRecord, MagistraPassError> {
        educator.require_auth();

        let zero_hash = BytesN::from_array(&env, &[0u8; 32]);
        if credential_hash == zero_hash {
            return Err(MagistraPassError::InvalidCredentialHash);
        }

        let key = DataKey::Credential(educator.clone(), course_id.clone());
        if env.storage().persistent().has(&key) {
            return Err(MagistraPassError::AlreadyClaimed);
        }

        let issued_ledger = env.ledger().sequence();
        let issuer: Address = env
            .storage()
            .instance()
            .get(&DataKey::Issuer)
            .unwrap_or_else(|| educator.clone());
        let record = CredentialRecord {
            educator: educator.clone(),
            course_id: course_id.clone(),
            credential_hash: credential_hash.clone(),
            issued_ledger,
            toolkit_unlocked: false,
            revoked: false,
            revoked_ledger: None,
            renewals: 0,
            renewed_ledger: None,
            issuer,
        };

        env.storage().persistent().set(&key, &record);

        let total: u32 = env
            .storage()
            .instance()
            .get(&DataKey::TotalIssued)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalIssued, &(total + 1));

        CredentialClaimed {
            educator,
            course_id,
            credential_hash,
            issued_ledger,
        }
        .publish(&env);

        Ok(record)
    }

    /// Transitions an issued educator credential to unlock the post-checkout classroom toolkit
    /// (rubrics, lesson templates, AI prompts) on the same Pollar Stellar wallet.
    ///
    /// Enforces:
    /// 1. `educator.require_auth()`.
    /// 2. Credential must already exist (`CredentialNotFound`).
    /// 3. Toolkit cannot be unlocked twice (`ToolkitAlreadyUnlocked`).
    /// 4. State transition + counter increment + on-chain event emission.
    pub fn unlock_toolkit_pass(
        env: Env,
        educator: Address,
        course_id: Symbol,
    ) -> Result<CredentialRecord, MagistraPassError> {
        educator.require_auth();

        let key = DataKey::Credential(educator.clone(), course_id.clone());
        let mut record: CredentialRecord = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(MagistraPassError::CredentialNotFound)?;

        if record.revoked {
            return Err(MagistraPassError::CredentialAlreadyRevoked);
        }

        if record.toolkit_unlocked {
            return Err(MagistraPassError::ToolkitAlreadyUnlocked);
        }

        record.toolkit_unlocked = true;
        env.storage().persistent().set(&key, &record);

        let unlocked_total: u32 = env
            .storage()
            .instance()
            .get(&DataKey::TotalToolkitsUnlocked)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalToolkitsUnlocked, &(unlocked_total + 1));

        ToolkitUnlocked {
            educator,
            course_id,
            unlocked_ledger: env.ledger().sequence(),
        }
        .publish(&env);

        Ok(record)
    }

    /// Revokes an active verifiable educator credential on Stellar Soroban.
    ///
    /// Enforces:
    /// 1. `educator.require_auth()` so only the educator's wallet can authorize revocation.
    /// 2. Credential must exist (`CredentialNotFound`).
    /// 3. Credential must currently be active (`CredentialAlreadyRevoked` prevents duplicates).
    /// 4. State transition to revoked (`revoked = true`, `revoked_ledger = Some(seq)`,
    ///    `toolkit_unlocked = false`), counter increment, and `CredentialRevoked` event emission.
    pub fn revoke_credential(
        env: Env,
        educator: Address,
        course_id: Symbol,
    ) -> Result<CredentialRecord, MagistraPassError> {
        educator.require_auth();

        let key = DataKey::Credential(educator.clone(), course_id.clone());
        let mut record: CredentialRecord = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(MagistraPassError::CredentialNotFound)?;

        if record.revoked {
            return Err(MagistraPassError::CredentialAlreadyRevoked);
        }

        let revoked_ledger = env.ledger().sequence();
        record.revoked = true;
        record.revoked_ledger = Some(revoked_ledger);
        record.toolkit_unlocked = false;

        env.storage().persistent().set(&key, &record);

        let revoked_total: u32 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRevoked)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalRevoked, &(revoked_total + 1));

        CredentialRevoked {
            educator,
            course_id,
            revoked_ledger,
        }
        .publish(&env);

        Ok(record)
    }

    /// Renews an active verifiable educator credential pass on Stellar Soroban.
    ///
    /// Enforces:
    /// 1. `educator.require_auth()` so only the educator's wallet can authorize renewal.
    /// 2. Credential must exist (`CredentialNotFound`).
    /// 3. Credential must currently be active (`CredentialAlreadyRevoked` rejects revoked credentials).
    /// 4. Increments `renewals`, records `renewed_ledger`, persists state, increments `TotalRenewed`,
    ///    and publishes `CredentialRenewed`.
    pub fn renew_credential_pass(
        env: Env,
        educator: Address,
        course_id: Symbol,
    ) -> Result<CredentialRecord, MagistraPassError> {
        educator.require_auth();

        let key = DataKey::Credential(educator.clone(), course_id.clone());
        let mut record: CredentialRecord = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(MagistraPassError::CredentialNotFound)?;

        if record.revoked {
            return Err(MagistraPassError::CredentialAlreadyRevoked);
        }

        let renewed_ledger = env.ledger().sequence();
        record.renewals += 1;
        record.renewed_ledger = Some(renewed_ledger);

        env.storage().persistent().set(&key, &record);

        let renewed_total: u32 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRenewed)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalRenewed, &(renewed_total + 1));

        CredentialRenewed {
            educator,
            course_id,
            renewals: record.renewals,
            renewed_ledger,
        }
        .publish(&env);

        Ok(record)
    }

    /// Rehabilitates a revoked verifiable educator credential on Stellar Soroban.
    ///
    /// Enforces:
    /// 1. `authority.require_auth()` so only the signing authority can invoke rehabilitation.
    /// 2. Credential must exist (`CredentialNotFound`).
    /// 3. `authority` must match the stored `record.issuer` (`Unauthorized`).
    /// 4. Credential must currently be revoked (`CredentialNotRevoked`).
    /// 5. Clears `revoked` and `revoked_ledger`, persists state, increments `TotalRehabilitated`,
    ///    and publishes `CredentialRehabilitated`.
    pub fn rehabilitate_credential(
        env: Env,
        authority: Address,
        educator: Address,
        course_id: Symbol,
    ) -> Result<CredentialRecord, MagistraPassError> {
        authority.require_auth();

        let key = DataKey::Credential(educator.clone(), course_id.clone());
        let mut record: CredentialRecord = env
            .storage()
            .persistent()
            .get(&key)
            .ok_or(MagistraPassError::CredentialNotFound)?;

        if authority != record.issuer {
            return Err(MagistraPassError::Unauthorized);
        }

        if !record.revoked {
            return Err(MagistraPassError::CredentialNotRevoked);
        }

        let rehabilitated_ledger = env.ledger().sequence();
        record.revoked = false;
        record.revoked_ledger = None;

        env.storage().persistent().set(&key, &record);

        let rehabilitated_total: u32 = env
            .storage()
            .instance()
            .get(&DataKey::TotalRehabilitated)
            .unwrap_or(0);
        env.storage()
            .instance()
            .set(&DataKey::TotalRehabilitated, &(rehabilitated_total + 1));

        CredentialRehabilitated {
            educator,
            course_id,
            authority,
            rehabilitated_ledger,
        }
        .publish(&env);

        Ok(record)
    }

    /// Returns the configured institutional issuer authority, if initialized.
    pub fn issuer(env: Env) -> Option<Address> {
        env.storage().instance().get(&DataKey::Issuer)
    }

    /// Public zero-integration verification lookup for institutions and cultural passes.
    pub fn verify_credential(
        env: Env,
        educator: Address,
        course_id: Symbol,
    ) -> Option<CredentialRecord> {
        let key = DataKey::Credential(educator, course_id);
        env.storage().persistent().get(&key)
    }

    /// Returns total verifiable credentials issued by this contract.
    pub fn total_issued(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&DataKey::TotalIssued)
            .unwrap_or(0)
    }

    /// Returns total verifiable credentials revoked by this contract.
    pub fn total_revoked(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&DataKey::TotalRevoked)
            .unwrap_or(0)
    }

    /// Returns total verifiable credential renewals executed by this contract.
    pub fn total_renewed(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&DataKey::TotalRenewed)
            .unwrap_or(0)
    }

    /// Returns total verifiable credential rehabilitations executed by this contract.
    pub fn total_rehabilitated(env: Env) -> u32 {
        env.storage()
            .instance()
            .get(&DataKey::TotalRehabilitated)
            .unwrap_or(0)
    }
}

#[cfg(test)]
mod test;
