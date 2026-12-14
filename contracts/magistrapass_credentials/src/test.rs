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
    assert!(!record.revoked);
    assert_eq!(record.revoked_ledger, None);
    assert_eq!(record.renewals, 0);
    assert_eq!(record.renewed_ledger, None);
    assert_eq!(client.total_issued(), 1);
    assert_eq!(client.total_revoked(), 0);
    assert_eq!(client.total_renewed(), 0);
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

#[test]
fn test_revoke_credential_success() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let credential_hash = BytesN::from_array(&env, &[0xCD; 32]);

    client.claim_educator_credential(&educator, &course_id, &credential_hash);
    client.unlock_toolkit_pass(&educator, &course_id);

    let revoked = client.revoke_credential(&educator, &course_id);
    assert_eq!(env.events().all().events().len(), 1);

    // Verify educator authorization was required for revoke_credential
    let auths = env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, educator);

    assert!(revoked.revoked);
    assert_eq!(revoked.revoked_ledger, Some(env.ledger().sequence()));
    assert!(!revoked.toolkit_unlocked);
    assert_eq!(client.total_revoked(), 1);
    assert_eq!(client.verify_credential(&educator, &course_id), Some(revoked));
}

#[test]
fn test_revoke_credential_rejects_nonexistent() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");

    let result = client.try_revoke_credential(&educator, &course_id);
    assert_eq!(result, Err(Ok(MagistraPassError::CredentialNotFound)));
    assert_eq!(client.total_revoked(), 0);
}

#[test]
fn test_revoke_credential_rejects_duplicate_and_blocks_toolkit_unlock() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let credential_hash = BytesN::from_array(&env, &[0xEF; 32]);

    client.claim_educator_credential(&educator, &course_id, &credential_hash);

    // First revocation succeeds
    let revoked = client.revoke_credential(&educator, &course_id);
    assert!(revoked.revoked);
    assert_eq!(client.total_revoked(), 1);

    // Second revocation fails cleanly as duplicate
    let duplicate = client.try_revoke_credential(&educator, &course_id);
    assert_eq!(
        duplicate,
        Err(Ok(MagistraPassError::CredentialAlreadyRevoked))
    );
    assert_eq!(client.total_revoked(), 1);

    // Revoked credentials cannot unlock the classroom toolkit
    let unlock_after_revoke = client.try_unlock_toolkit_pass(&educator, &course_id);
    assert_eq!(
        unlock_after_revoke,
        Err(Ok(MagistraPassError::CredentialAlreadyRevoked))
    );
}

#[test]
#[should_panic]
fn test_revoke_credential_requires_educator_auth() {
    let env = Env::default();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");

    // Calling without educator authorization must trap at require_auth()
    client.revoke_credential(&educator, &course_id);
}

#[test]
fn test_renew_credential_pass_success() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let credential_hash = BytesN::from_array(&env, &[0x55; 32]);

    client.claim_educator_credential(&educator, &course_id, &credential_hash);

    let renewed_first = client.renew_credential_pass(&educator, &course_id);
    assert_eq!(env.events().all().events().len(), 1);

    let auths = env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, educator);

    assert_eq!(renewed_first.renewals, 1);
    assert_eq!(renewed_first.renewed_ledger, Some(env.ledger().sequence()));
    assert!(!renewed_first.revoked);
    assert_eq!(client.total_renewed(), 1);
    assert_eq!(
        client.verify_credential(&educator, &course_id),
        Some(renewed_first)
    );

    // Second renewal increments renewals counter cleanly
    let renewed_second = client.renew_credential_pass(&educator, &course_id);
    assert_eq!(env.events().all().events().len(), 1);
    assert_eq!(renewed_second.renewals, 2);
    assert_eq!(client.total_renewed(), 2);
}

#[test]
fn test_renew_credential_pass_rejects_nonexistent() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");

    let result = client.try_renew_credential_pass(&educator, &course_id);
    assert_eq!(result, Err(Ok(MagistraPassError::CredentialNotFound)));
    assert_eq!(client.total_renewed(), 0);
}

#[test]
fn test_renew_credential_pass_rejects_revoked() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");
    let credential_hash = BytesN::from_array(&env, &[0x77; 32]);

    client.claim_educator_credential(&educator, &course_id, &credential_hash);
    client.revoke_credential(&educator, &course_id);

    let result = client.try_renew_credential_pass(&educator, &course_id);
    assert_eq!(result, Err(Ok(MagistraPassError::CredentialAlreadyRevoked)));
    assert_eq!(client.total_renewed(), 0);
}

#[test]
#[should_panic]
fn test_renew_credential_pass_requires_educator_auth() {
    let env = Env::default();

    let contract_id = env.register(MagistraPassCredentialsContract, ());
    let client = MagistraPassCredentialsContractClient::new(&env, &contract_id);

    let educator = Address::generate(&env);
    let course_id = symbol_short!("AI_PED_01");

    // Calling without educator authorization must trap at require_auth()
    client.renew_credential_pass(&educator, &course_id);
}
