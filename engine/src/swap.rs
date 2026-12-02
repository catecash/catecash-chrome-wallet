//! Browser-side Mainnet HTLC funding and pre-signed refund preparation.
//! The wallet never receives the maker's CATE signing key or swap preimage.
use super::{SpendRequest, Utxo, build_send, decode_key, zat};
use secp256k1::{Message, PublicKey};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use zcash_primitives::transaction::{
    Authorized as TxAuthorized, Transaction, TransactionData, Unauthorized as TxUnauthorized,
    sighash::{PrecomputedSighashData, SignableInput as TxSignableInput},
};
use zcash_protocol::consensus::{BlockHeight, BranchId};
use zcash_transparent::{
    address::{Script, TransparentAddress},
    builder::TransparentBuilder,
    bundle::{Authorized as TransparentAuthorized, Bundle, OutPoint, TxIn, TxOut},
    sighash::{SignableInput, SighashType},
    util::hash160,
};
use zcash_script::script::Code;

const FEE: u64 = 10_000;
const MIN_SWAP_ATOMS: u64 = 1_000_000;
const MAX_SWAP_ATOMS: u64 = 20_000_000_000_000;

fn valid_swap_amount(atoms: u64) -> bool {
    (MIN_SWAP_ATOMS..=MAX_SWAP_ATOMS).contains(&atoms)
}

pub fn public_key(secret_hex: &str) -> Result<String, String> {
    let secret = super::decode_key(secret_hex)?;
    Ok(hex::encode(PublicKey::from_secret_key(&secret).serialize()))
}

#[derive(Deserialize)]
pub struct SwapPrepareRequest {
    pub network: String,
    pub secret_hex: String,
    pub maker_claim_key_hex: String,
    pub secret_hash_hex: String,
    pub cate_atoms: u64,
    pub tip_height: u32,
    pub refund_height: u32,
    pub tx_expiry_height: u32,
    pub entropy_hex: String,
    pub utxo: Utxo,
}

#[derive(Serialize)]
pub struct SwapPrepareResult {
    pub funding_hex: String,
    pub funding_txid: String,
    pub refund_hex: String,
    pub refund_txid: String,
    pub redeem_script_hex: String,
    pub lock_script_hex: String,
    pub lock_address: String,
    pub taker_refund_key_hex: String,
    pub cate_atoms: u64,
    pub refund_height: u32,
    pub tx_expiry_height: u32,
}

#[derive(Deserialize)]
pub struct SwapClaimRequest {
    pub network: String,
    pub maker_secret_hex: String,
    pub taker_refund_key_hex: String,
    pub swap_secret_hex: String,
    pub funding_hex: String,
    pub cate_atoms: u64,
    pub refund_height: u32,
    pub tx_expiry_height: u32,
}

#[derive(Serialize)]
pub struct SwapClaimResult {
    pub claim_hex: String,
    pub claim_txid: String,
    pub funding_txid: String,
    pub lock_address: String,
}

#[derive(Deserialize)]
pub struct SwapLockRequest {
    pub network: String,
    pub maker_claim_key_hex: String,
    pub taker_refund_key_hex: String,
    pub secret_hash_hex: String,
    pub refund_height: u32,
}

#[derive(Serialize)]
pub struct SwapLockResult {
    pub redeem_script_hex: String,
    pub lock_script_hex: String,
    pub lock_address: String,
}

fn push(bytes: &[u8], script: &mut Vec<u8>) -> Result<(), String> {
    if bytes.len() <= 75 {
        script.push(bytes.len() as u8);
    } else if bytes.len() < 256 {
        script.extend_from_slice(&[0x4c, bytes.len() as u8]);
    } else {
        return Err("swap script push is too large".into());
    }
    script.extend_from_slice(bytes);
    Ok(())
}

fn redeem_script(hash: &[u8; 32], maker: &PublicKey, taker: &PublicKey, height: u32) -> Result<Vec<u8>, String> {
    let mut script = vec![0x63, 0xa8]; // IF SHA256
    push(hash, &mut script)?;
    script.push(0x88); // EQUALVERIFY
    push(&maker.serialize(), &mut script)?;
    script.extend_from_slice(&[0xac, 0x67]); // CHECKSIG ELSE
    let mut height_bytes = height.to_le_bytes().to_vec();
    while height_bytes.last() == Some(&0) { height_bytes.pop(); }
    if height_bytes.last().is_some_and(|byte| byte & 0x80 != 0) { height_bytes.push(0); }
    push(&height_bytes, &mut script)?;
    script.extend_from_slice(&[0xb1, 0x75]); // CLTV DROP
    push(&taker.serialize(), &mut script)?;
    script.extend_from_slice(&[0xac, 0x68]); // CHECKSIG ENDIF
    Ok(script)
}

fn lock_terms(redeem: &[u8]) -> (Vec<u8>, String) {
    let script_hash = hash160::hash(redeem);
    let mut lock_script = vec![0xa9, 0x14];
    lock_script.extend_from_slice(&script_hash);
    lock_script.push(0x87);
    let mut address_bytes = Vec::from(zcash_protocol::constants::catecash_mainnet::B58_SCRIPT_ADDRESS_PREFIX);
    address_bytes.extend_from_slice(&script_hash);
    (lock_script, bs58::encode(address_bytes).with_check().into_string())
}

pub fn lock_details(request: SwapLockRequest) -> Result<SwapLockResult, String> {
    if request.network != "mainnet" || request.refund_height < 1 {
        return Err("invalid Mainnet lock terms".into());
    }
    let maker_bytes: [u8; 33] = hex::decode(&request.maker_claim_key_hex)
        .map_err(|_| "invalid maker key")?.try_into().map_err(|_| "invalid maker key length")?;
    let taker_bytes: [u8; 33] = hex::decode(&request.taker_refund_key_hex)
        .map_err(|_| "invalid taker key")?.try_into().map_err(|_| "invalid taker key length")?;
    let hash: [u8; 32] = hex::decode(&request.secret_hash_hex)
        .map_err(|_| "invalid secret hash")?.try_into().map_err(|_| "invalid secret hash length")?;
    let maker = PublicKey::from_slice(&maker_bytes).map_err(|_| "invalid maker key")?;
    let taker = PublicKey::from_slice(&taker_bytes).map_err(|_| "invalid taker key")?;
    let redeem = redeem_script(&hash, &maker, &taker, request.refund_height)?;
    let (lock_script, lock_address) = lock_terms(&redeem);
    Ok(SwapLockResult { redeem_script_hex: hex::encode(redeem),
        lock_script_hex: hex::encode(lock_script), lock_address })
}

pub fn prepare(request: SwapPrepareRequest) -> Result<SwapPrepareResult, String> {
    if request.network != "mainnet" { return Err("wallet swaps are Mainnet only".into()); }
    if request.tip_height == 0 || request.refund_height < request.tip_height.saturating_add(60)
        || request.refund_height > request.tip_height.saturating_add(1_000)
        || request.tx_expiry_height < request.refund_height.saturating_add(100)
        || request.tx_expiry_height > request.tip_height.saturating_add(10_000) {
        return Err("invalid CATE refund or expiry height".into());
    }
    if !valid_swap_amount(request.cate_atoms) {
        return Err("CATE swap amount must be between 0.01 and 10000".into());
    }
    let secret = decode_key(&request.secret_hex)?;
    let taker = PublicKey::from_secret_key(&secret);
    let maker_bytes: [u8; 33] = hex::decode(&request.maker_claim_key_hex)
        .map_err(|_| "invalid maker claim key")?.try_into().map_err(|_| "invalid maker claim key length")?;
    let maker = PublicKey::from_slice(&maker_bytes).map_err(|_| "invalid maker claim key")?;
    let hash: [u8; 32] = hex::decode(&request.secret_hash_hex)
        .map_err(|_| "invalid secret hash")?.try_into().map_err(|_| "invalid secret hash length")?;
    if hash.iter().all(|byte| *byte == 0) { return Err("empty secret hash".into()); }
    let redeem = redeem_script(&hash, &maker, &taker, request.refund_height)?;
    let (lock_script, lock_address) = lock_terms(&redeem);
    let funding = build_send(SpendRequest {
        network: request.network.clone(), secret_hex: request.secret_hex.clone(),
        destination: lock_address.clone(), amount: request.cate_atoms.to_string(),
        tip_height: request.tip_height, entropy_hex: request.entropy_hex.clone(),
        utxos: vec![request.utxo],
    })?;
    let funding_bytes = hex::decode(&funding.raw_hex).map_err(|_| "invalid funding serialization")?;
    let funding_tx = Transaction::read(&funding_bytes[..], BranchId::CatecashMainnet)
        .map_err(|_| "invalid funding transaction")?;
    let lock_output = funding_tx.transparent_bundle().and_then(|bundle| bundle.vout.first())
        .ok_or("funding lock output missing")?.clone();
    if lock_output.value() != zat(request.cate_atoms)? || lock_output.script_pubkey().0.0 != lock_script {
        return Err("funding output does not match the HTLC".into());
    }
    let refund_value = request.cate_atoms.checked_sub(FEE).ok_or("CATE amount is below refund fee")?;
    let taker_address = TransparentAddress::from_pubkey(&taker);
    let refund_output = TxOut::new(zat(refund_value)?, taker_address.script().into());
    let mut fund_hash: [u8; 32] = hex::decode(&funding.txid)
        .map_err(|_| "invalid funding txid")?.try_into().map_err(|_| "invalid funding txid length")?;
    fund_hash.reverse();
    let outpoint = OutPoint::new(fund_hash, 0);
    let redeem_code = Code(redeem.clone());
    let redeem_parsed = zcash_script::script::FromChain::parse(&redeem_code)
        .map_err(|_| "invalid redeem script")?;
    let mut builder = TransparentBuilder::empty();
    builder.add_p2sh_input(redeem_parsed, outpoint.clone(), lock_output.clone())
        .map_err(|_| "invalid refund input")?;
    builder.add_output(&taker_address, zat(refund_value)?)
        .map_err(|_| "invalid refund output")?;
    let mut unsigned_bundle = builder.build().ok_or("refund bundle missing")?;
    unsigned_bundle.vin[0] = TxIn::from_parts(outpoint.clone(), (), u32::MAX - 1);
    let unsigned = TransactionData::<TxUnauthorized>::from_parts_v6(
        BranchId::CatecashMainnet, request.refund_height,
        BlockHeight::from_u32(request.tx_expiry_height), Some(unsigned_bundle),
        None, None, None);
    let source = lock_output.script_pubkey();
    let script_code = Script(redeem_code);
    let input = SignableInput::from_parts(unsigned.transparent_bundle().ok_or("refund input missing")?,
        SighashType::ALL, 0, &script_code, source, zat(request.cate_atoms)?)
        .map_err(|_| "invalid refund input index")?;
    let hash = PrecomputedSighashData::new_zip244(unsigned)
        .map_err(|_| "invalid refund transaction version")?
        .signature_hash(&TxSignableInput::Transparent(input));
    let signature = secp256k1::ecdsa::sign(Message::from_digest(*hash.as_ref()), &secret);
    let mut sig = signature.serialize_der().to_vec();
    sig.push(1);
    let mut unlock = Vec::new();
    push(&sig, &mut unlock)?;
    unlock.push(0x00); // refund branch
    push(&redeem, &mut unlock)?;
    let refund_bundle = Bundle {
        vin: vec![TxIn::<TransparentAuthorized>::from_parts(outpoint, Script(Code(unlock)), u32::MAX - 1)],
        vout: vec![refund_output], authorization: TransparentAuthorized,
    };
    let refund = TransactionData::<TxAuthorized>::from_parts_v6(
        BranchId::CatecashMainnet, request.refund_height,
        BlockHeight::from_u32(request.tx_expiry_height), Some(refund_bundle),
        None, None, None).freeze().map_err(|_| "refund transaction is invalid")?;
    let mut refund_bytes = Vec::new();
    refund.write(&mut refund_bytes).map_err(|_| "refund serialization failed")?;
    Ok(SwapPrepareResult {
        funding_hex: funding.raw_hex, funding_txid: funding.txid,
        refund_hex: hex::encode(refund_bytes), refund_txid: refund.txid().to_string(),
        redeem_script_hex: hex::encode(redeem), lock_script_hex: hex::encode(lock_script),
        lock_address, taker_refund_key_hex: hex::encode(taker.serialize()),
        cate_atoms: request.cate_atoms, refund_height: request.refund_height,
        tx_expiry_height: request.tx_expiry_height,
    })
}

pub fn claim(request: SwapClaimRequest) -> Result<SwapClaimResult, String> {
    if request.network != "mainnet" || !valid_swap_amount(request.cate_atoms) ||
        request.refund_height < 1 ||
        request.tx_expiry_height <= request.refund_height {
        return Err("invalid Mainnet swap claim terms".into());
    }
    let maker_secret = decode_key(&request.maker_secret_hex)?;
    let maker = PublicKey::from_secret_key(&maker_secret);
    let taker_bytes: [u8; 33] = hex::decode(&request.taker_refund_key_hex)
        .map_err(|_| "invalid taker refund key")?.try_into().map_err(|_| "invalid taker refund key length")?;
    let taker = PublicKey::from_slice(&taker_bytes).map_err(|_| "invalid taker refund key")?;
    let secret: [u8; 32] = hex::decode(&request.swap_secret_hex)
        .map_err(|_| "invalid swap secret")?.try_into().map_err(|_| "invalid swap secret length")?;
    let hash: [u8; 32] = Sha256::digest(secret).into();
    let redeem = redeem_script(&hash, &maker, &taker, request.refund_height)?;
    let (lock_script, lock_address) = lock_terms(&redeem);
    let funding_bytes = hex::decode(&request.funding_hex).map_err(|_| "invalid CATE funding bytes")?;
    let funding = Transaction::read(&funding_bytes[..], BranchId::CatecashMainnet)
        .map_err(|_| "invalid CATE funding transaction")?;
    let lock = funding.transparent_bundle().and_then(|bundle| bundle.vout.first())
        .ok_or("funding lock output missing")?.clone();
    if lock.value() != zat(request.cate_atoms)? || lock.script_pubkey().0.0 != lock_script {
        return Err("CATE funding does not match the offered swap".into());
    }
    let funding_txid = funding.txid().to_string();
    let mut hash_bytes: [u8; 32] = hex::decode(&funding_txid)
        .map_err(|_| "invalid funding txid")?.try_into().map_err(|_| "invalid funding txid length")?;
    hash_bytes.reverse();
    let outpoint = OutPoint::new(hash_bytes, 0);
    let maker_address = TransparentAddress::from_pubkey(&maker);
    let value = request.cate_atoms.checked_sub(FEE).ok_or("CATE amount below claim fee")?;
    let payout = TxOut::new(zat(value)?, maker_address.script().into());
    let redeem_code = Code(redeem.clone());
    let redeem_parsed = zcash_script::script::FromChain::parse(&redeem_code)
        .map_err(|_| "invalid redeem script")?;
    let mut builder = TransparentBuilder::empty();
    builder.add_p2sh_input(redeem_parsed, outpoint.clone(), lock.clone())
        .map_err(|_| "invalid claim input")?;
    builder.add_output(&maker_address, zat(value)?).map_err(|_| "invalid claim payout")?;
    let mut unsigned_bundle = builder.build().ok_or("claim bundle missing")?;
    unsigned_bundle.vin[0] = TxIn::from_parts(outpoint.clone(), (), u32::MAX - 1);
    let unsigned = TransactionData::<TxUnauthorized>::from_parts_v6(
        BranchId::CatecashMainnet, 0, BlockHeight::from_u32(request.tx_expiry_height),
        Some(unsigned_bundle), None, None, None);
    let script_code = Script(redeem_code);
    let signable = SignableInput::from_parts(unsigned.transparent_bundle().ok_or("claim input missing")?,
        SighashType::ALL, 0, &script_code, lock.script_pubkey(), zat(request.cate_atoms)?)
        .map_err(|_| "invalid claim input index")?;
    let sighash = PrecomputedSighashData::new_zip244(unsigned)
        .map_err(|_| "invalid claim transaction version")?
        .signature_hash(&TxSignableInput::Transparent(signable));
    let signature = secp256k1::ecdsa::sign(Message::from_digest(*sighash.as_ref()), &maker_secret);
    let mut sig = signature.serialize_der().to_vec();
    sig.push(1);
    let mut unlock = Vec::new();
    push(&sig, &mut unlock)?;
    push(&secret, &mut unlock)?;
    unlock.push(0x51);
    push(&redeem, &mut unlock)?;
    let authorized = Bundle {
        vin: vec![TxIn::<TransparentAuthorized>::from_parts(outpoint, Script(Code(unlock)), u32::MAX - 1)],
        vout: vec![payout], authorization: TransparentAuthorized,
    };
    let claim = TransactionData::<TxAuthorized>::from_parts_v6(
        BranchId::CatecashMainnet, 0, BlockHeight::from_u32(request.tx_expiry_height),
        Some(authorized), None, None, None).freeze().map_err(|_| "invalid CATE claim")?;
    let mut raw = Vec::new();
    claim.write(&mut raw).map_err(|_| "CATE claim serialization failed")?;
    Ok(SwapClaimResult {
        claim_hex: hex::encode(raw), claim_txid: claim.txid().to_string(),
        funding_txid, lock_address,
    })
}

#[cfg(test)]
mod tests {
    use super::valid_swap_amount;

    #[test]
    fn the_signer_accepts_the_twenty_million_catecoin_offer_limit() {
        assert!(valid_swap_amount(20_000_000_000_000));
        assert!(!valid_swap_amount(20_000_000_000_001));
    }
}
