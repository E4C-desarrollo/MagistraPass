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
    /// An active credential is required before unlocking the classroom toolkit.
    CredentialNotFound = 3,
    /// The classroom toolkit pass was already unlocked for this credential.
    ToolkitAlreadyUnlocked = 4,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Credential(Address, Symbol),
    TotalIssued,
    TotalToolkitsUnlocked,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CredentialRecord {
    pub educator: Address,
    pub course_id: Symbol,
    pub credential_hash: BytesN<32>,
    pub issued_ledger: u32,
    pub toolkit_unlocked: bool,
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

#[contract]
pub struct MagistraPassCredentialsContract;

#[contractimpl]
impl MagistraPassCredentialsContract {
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
        let record = CredentialRecord {
            educator: educator.clone(),
            course_id: course_id.clone(),
            credential_hash: credential_hash.clone(),
            issued_ledger,
            toolkit_unlocked: false,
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
}

#[cfg(test)]
mod test;
