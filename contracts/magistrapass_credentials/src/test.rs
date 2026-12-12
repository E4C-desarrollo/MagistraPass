#![cfg(test)]

use super::*;
use soroban_sdk::{
    symbol_short,
    testutils::{Address as _, Events},
    Address, BytesN, Env,
};

#[test]
fn test_claim_educator_credential_success() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let credential_hash = BytesN::from_array(&env, &[0xAB; 32]);

    let record = client.claim_educator_credential(&educator, &course_id, &credential_hash);
    assert_eq!(env.events().all().events().len(), 1);

    assert_eq!(record.educator, educator);
    assert_eq!(record.course_id, course_id);
    assert_eq!(record.credential_hash, credential_hash);
    assert!(!record.toolkit_unlocked);
    assert_eq!(client.total_issued(), 1);
    assert_eq!(client.verify_credential(&educator, &course_id), Some(record));
}

#[test]
fn test_claim_educator_credential_rejects_duplicate() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let credential_hash = BytesN::from_array(&env, &[0x42; 32]);

    client.claim_educator_credential(&educator, &course_id, &credential_hash);

    let duplicate = client.try_claim_educator_credential(&educator, &course_id, &credential_hash);
    assert_eq!(duplicate, Err(Ok(MagistraPassError::AlreadyClaimed)));
    assert_eq!(client.total_issued(), 1);
}

#[test]
fn test_claim_educator_credential_rejects_zero_hash() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let zero_hash = BytesN::from_array(&env, &[0u8; 32]);

    let result = client.try_claim_educator_credential(&educator, &course_id, &zero_hash);
    assert_eq!(result, Err(Ok(MagistraPassError::InvalidCredentialHash)));
    assert_eq!(client.total_issued(), 0);
}

#[test]
fn test_unlock_toolkit_pass_state_transition() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let credential_hash = BytesN::from_array(&env, &[0x99; 32]);

    // Cannot unlock toolkit before claiming the verifiable credential
    let before_claim = client.try_unlock_toolkit_pass(&educator, &course_id);
    assert_eq!(before_claim, Err(Ok(MagistraPassError::CredentialNotFound)));

    // Claim credential first
    client.claim_educator_credential(&educator, &course_id, &credential_hash);

    // Unlock toolkit pass on the same educator wallet
    let unlocked = client.unlock_toolkit_pass(&educator, &course_id);
    assert!(unlocked.toolkit_unlocked);

    // Reject duplicate toolkit unlock
    let duplicate_unlock = client.try_unlock_toolkit_pass(&educator, &course_id);
    assert_eq!(
        duplicate_unlock,
        Err(Ok(MagistraPassError::ToolkitAlreadyUnlocked))
    );
}
