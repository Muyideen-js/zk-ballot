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

