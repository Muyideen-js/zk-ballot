#![cfg(test)]
extern crate std;

use soroban_sdk::{
    testutils::{Address as _, AuthorizedFunction, AuthorizedInvocation, MockAuth, MockAuthInvoke},
    Address, Bytes, BytesN, Env, IntoVal, Symbol, Vec, U256,
};

use crate::{
    test_fixtures as fx, DataKey, Groth16Error, Groth16Verifier, Groth16VerifierClient, Poseidon,
    Proof, VerificationKey, TAG_NODE,
};
use soroban_sdk::crypto::bls12_381::{
    Bls12381Fr as Fr, Bls12381G1Affine as G1Affine, Bls12381G2Affine as G2Affine,
};

// ------------------------------------------------------------------ helpers

fn u256(env: &Env, be: &[u8; 32]) -> U256 {
    U256::from_be_bytes(env, &Bytes::from_array(env, be))
}

fn proof(env: &Env, a: &[u8; 96], b: &[u8; 192], c: &[u8; 96]) -> Proof {
    Proof {
        a: G1Affine::from_array(env, a),
        b: G2Affine::from_array(env, b),
        c: G1Affine::from_array(env, c),
    }
}

fn alice_proof(env: &Env) -> Proof {
    proof(env, &fx::ALICE_PROOF_A, &fx::ALICE_PROOF_B, &fx::ALICE_PROOF_C)
}

fn bob_proof(env: &Env) -> Proof {
    proof(env, &fx::BOB_PROOF_A, &fx::BOB_PROOF_B, &fx::BOB_PROOF_C)
}

/// Deploys the verifier, registers the five fixture voters and opens poll 7.
fn setup(env: &Env, num_options: u32) -> Groth16VerifierClient<'_> {
    env.mock_all_auths();
    let admin = Address::generate(env);
    let client = Groth16VerifierClient::new(env, &env.register(Groth16Verifier {}, (admin,)));
    for m in fx::MEMBERS.iter() {
        client.add_member(&u256(env, m));
    }
    client.create_poll(&fx::POLL_ID, &num_options);
    client
}

