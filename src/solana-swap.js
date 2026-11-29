import {
  AccountRole, address, blockhash, appendTransactionMessageInstructions, createKeyPairSignerFromPrivateKeyBytes,
  createTransactionMessage, getBase64EncodedWireTransaction, getProgramDerivedAddress,
  setTransactionMessageFeePayerSigner, setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners
} from '@solana/kit';
import {
  findAssociatedTokenPda, getCreateAssociatedTokenIdempotentInstruction,
  TOKEN_2022_PROGRAM_ADDRESS
} from '@solana-program/token-2022';
import {
  decodeBase58, decodeOrder, MAINNET_CATECOIN_MINT, MAINNET_SOLANA_GENESIS, MAINNET_SOLANA_RPC,
  MAINNET_SWAP_PROGRAM, verifyAcceptedOrder, verifyMainnetProgram, verifyOpenMainnetOrder
} from './solana-order.js';

const hexBytes = value => Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16));

async function rpc(method, params) {
  const response = await fetch(MAINNET_SOLANA_RPC, { method: 'POST', cache: 'no-store',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  if (!response.ok) throw new Error(`Solana RPC returned HTTP ${response.status}.`);
  const body = await response.json();
  if (body.error || body.result == null) throw new Error(`Solana RPC rejected ${method}.`);
  return body.result;
}

async function accountSigner(seed) {
  if (typeof seed !== 'string' || !/^[0-9a-f]{64}$/i.test(seed)) throw new Error('Invalid Solana key.');
  const bytes = hexBytes(seed);
  try { return await createKeyPairSignerFromPrivateKeyBytes(bytes); }
  finally { bytes.fill(0); }
}

async function confirmFinalized(signature) {
  for (let attempt = 0; attempt < 90; attempt++) {
    const status = (await rpc('getSignatureStatuses', [[signature], { searchTransactionHistory: true }])).value[0];
    if (status?.err) throw new Error('Solana transaction failed on chain.');
    if (status?.confirmationStatus === 'finalized') return;
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error('Solana finalization timed out. Recheck the order before retrying.');
}

async function submit(signer, instructions) {
  const latest = (await rpc('getLatestBlockhash', [{ commitment: 'confirmed' }])).value;
  const lifetime = { blockhash: blockhash(latest.blockhash), lastValidBlockHeight: BigInt(latest.lastValidBlockHeight) };
  const message = appendTransactionMessageInstructions(instructions,
    setTransactionMessageLifetimeUsingBlockhash(lifetime,
      setTransactionMessageFeePayerSigner(signer, createTransactionMessage({ version: 0 }))));
  const signed = await signTransactionMessageWithSigners(message);
  const signature = await rpc('sendTransaction', [getBase64EncodedWireTransaction(signed),
    { encoding: 'base64', skipPreflight: false, preflightCommitment: 'confirmed' }]);
  await confirmFinalized(signature);
  return signature;
}

async function verifyCluster() {
  if (await rpc('getGenesisHash', []) !== MAINNET_SOLANA_GENESIS) throw new Error('Solana RPC is not Mainnet.');
}

async function swapAddresses(maker, id) {
  const programAddress = address(MAINNET_SWAP_PROGRAM);
  const [order] = await getProgramDerivedAddress({ programAddress, seeds: ['order', decodeBase58(maker), id] });
  const [vault] = await getProgramDerivedAddress({ programAddress, seeds: ['vault', decodeBase58(order)] });
  const [authority] = await getProgramDerivedAddress({ programAddress, seeds: ['authority', decodeBase58(order)] });
  const [asset] = await getProgramDerivedAddress({ programAddress, seeds: ['asset', decodeBase58(MAINNET_CATECOIN_MINT)] });
  return { order, vault, authority, asset };
}

export async function mainnetOrderAddress(seed, orderId) {
  if (!/^[0-9a-f]{64}$/i.test(orderId)) throw new Error('Invalid order ID.');
  const maker = await accountSigner(seed);
  return (await swapAddresses(maker.address, hexBytes(orderId))).order;
}

export async function postMainnetSwap(seed, cateClaimKey, secretHash, orderId, expiry, refundTime) {
  if (!/^(02|03)[0-9a-f]{64}$/i.test(cateClaimKey) ||
      !/^[0-9a-f]{64}$/i.test(secretHash) || !/^[0-9a-f]{64}$/i.test(orderId)) {
    throw new Error('Invalid maker swap keys or order ID.');
  }
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expiry) || !Number.isSafeInteger(refundTime) ||
      expiry < now + 2 * 60 * 60 || refundTime < expiry + 6 * 60 * 60 + 15 * 60) {
    throw new Error('Mainnet swap deadlines are too short.');
  }
  await verifyCluster();
  await verifyMainnetProgram();
  const maker = await accountSigner(seed);
  const addresses = await swapAddresses(maker.address, hexBytes(orderId));
  const [source] = await findAssociatedTokenPda({
    owner: maker.address, tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS),
    mint: address(MAINNET_CATECOIN_MINT)
  });
  const balance = await rpc('getTokenAccountBalance', [source, { commitment: 'finalized' }]);
  if (BigInt(balance.value.amount) < 100_000_000n) throw new Error('At least 100 Catecoin is needed to offer 1 CATE.');
  const data = new Uint8Array(162);
  const view = new DataView(data.buffer);
  data[0] = 0; // Borsh Instruction::Post
  data.set(hexBytes(orderId), 1);
  data.set(hexBytes('050bf7476db81684aeb38337fc931bd8bc4480fde43fb0a14fef172f85c5c323'), 33);
  view.setBigUint64(65, 100_000_000n, true);
  view.setBigUint64(73, 100_000_000n, true);
  data.set(hexBytes(cateClaimKey), 81);
  data.set(hexBytes(secretHash), 114);
  view.setBigInt64(146, BigInt(expiry), true);
  view.setBigInt64(154, BigInt(refundTime), true);
  const ix = { programAddress: address(MAINNET_SWAP_PROGRAM), data,
    accounts: [
      { address: maker.address, role: AccountRole.WRITABLE_SIGNER },
      { address: addresses.order, role: AccountRole.WRITABLE },
      { address: addresses.vault, role: AccountRole.WRITABLE },
      { address: source, role: AccountRole.WRITABLE },
      { address: address(MAINNET_CATECOIN_MINT), role: AccountRole.READONLY },
      { address: address(TOKEN_2022_PROGRAM_ADDRESS), role: AccountRole.READONLY },
      { address: address('11111111111111111111111111111111'), role: AccountRole.READONLY },
      { address: addresses.asset, role: AccountRole.READONLY }
    ] };
  const signature = await submit(maker, [ix]);
  const account = await rpc('getAccountInfo', [addresses.order, { encoding: 'base64', commitment: 'finalized' }]);
  if (account.value?.owner !== MAINNET_SWAP_PROGRAM) throw new Error('Posted order owner does not match.');
  const bytes = Uint8Array.from(atob(account.value.data[0]), char => char.charCodeAt(0));
  const order = decodeOrder(bytes);
  if (order.status !== 0 || order.id !== orderId.toLowerCase() || order.maker !== maker.address ||
      order.secretHash !== secretHash.toLowerCase() || order.vault !== addresses.vault) {
    throw new Error('Posted order terms changed.');
  }
  return { orderAddress: addresses.order, signature, sourceTokenAccount: source };
}

export async function recoverMainnetSwap(seed, orderAddress, orderId, mode) {
  if (!['cancel', 'refund'].includes(mode) || !/^[0-9a-f]{64}$/i.test(orderId)) {
    throw new Error('Invalid Solana recovery request.');
  }
  await verifyCluster();
  await verifyMainnetProgram();
  const maker = await accountSigner(seed);
  const addresses = await swapAddresses(maker.address, hexBytes(orderId));
  if (addresses.order !== orderAddress) throw new Error('Order does not belong to this maker account.');
  const [source] = await findAssociatedTokenPda({
    owner: maker.address, tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS),
    mint: address(MAINNET_CATECOIN_MINT)
  });
  const ix = { programAddress: address(MAINNET_SWAP_PROGRAM), data: Uint8Array.of(mode === 'cancel' ? 2 : 4),
    accounts: [
      { address: maker.address, role: AccountRole.READONLY_SIGNER },
      { address: address(orderAddress), role: AccountRole.WRITABLE },
      { address: addresses.vault, role: AccountRole.WRITABLE },
      { address: source, role: AccountRole.WRITABLE },
      { address: address(MAINNET_CATECOIN_MINT), role: AccountRole.READONLY },
      { address: addresses.authority, role: AccountRole.READONLY },
      { address: address(TOKEN_2022_PROGRAM_ADDRESS), role: AccountRole.READONLY },
      { address: maker.address, role: AccountRole.WRITABLE },
      { address: addresses.asset, role: AccountRole.READONLY }
    ] };
  return { signature: await submit(maker, [ix]), orderAddress };
}

export async function acceptMainnetSwap(seed, orderAddress, cateRefundKey, cateRefundHeight) {
  await verifyCluster();
  const order = await verifyOpenMainnetOrder(orderAddress);
  const taker = await accountSigner(seed);
  if (order.maker === taker.address) throw new Error('Maker and taker must use different accounts.');
  if (!/^(02|03)[0-9a-f]{64}$/i.test(cateRefundKey) ||
      !Number.isSafeInteger(cateRefundHeight) || cateRefundHeight < 1) {
    throw new Error('Invalid CATE refund terms.');
  }
  const [recipient] = await findAssociatedTokenPda({
    owner: taker.address, tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS),
    mint: address(MAINNET_CATECOIN_MINT)
  });
  const createRecipient = getCreateAssociatedTokenIdempotentInstruction({
    payer: taker, ata: recipient, owner: taker.address, mint: address(MAINNET_CATECOIN_MINT),
    tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS)
  });
  const data = new Uint8Array(38);
  data[0] = 1; // Borsh Instruction::Accept
  data.set(hexBytes(cateRefundKey), 1);
  new DataView(data.buffer).setUint32(34, cateRefundHeight, true);
  const accept = {
    programAddress: address(MAINNET_SWAP_PROGRAM), data,
    accounts: [
      { address: taker.address, role: AccountRole.READONLY_SIGNER },
      { address: address(orderAddress), role: AccountRole.WRITABLE },
      { address: recipient, role: AccountRole.READONLY },
      { address: address(order.assetAddress), role: AccountRole.READONLY }
    ]
  };
  const signature = await submit(taker, [createRecipient, accept]);
  const matched = await verifyAcceptedOrder({
    orderAddress, programId: MAINNET_SWAP_PROGRAM, mint: MAINNET_CATECOIN_MINT,
    cateNetwork: 'mainnet', cateRefundKey, solanaNetwork: 'mainnet'
  });
  if (matched.taker !== taker.address || matched.takerTokenAccount !== recipient ||
      matched.cateRefundHeight !== cateRefundHeight || matched.id !== order.id ||
      matched.secretHash !== order.secretHash) {
    throw new Error('Accepted order differs from the offer.');
  }
  return { order: matched, signature, recipient };
}

export async function claimMainnetSwap(seed, orderAddress, cateRefundKey, secretHex) {
  if (!/^[0-9a-f]{64}$/i.test(secretHex)) throw new Error('Invalid revealed CATE secret.');
  await verifyCluster();
  await verifyMainnetProgram();
  const taker = await accountSigner(seed);
  const order = await verifyAcceptedOrder({
    orderAddress, programId: MAINNET_SWAP_PROGRAM, mint: MAINNET_CATECOIN_MINT,
    cateNetwork: 'mainnet', cateRefundKey, solanaNetwork: 'mainnet', claimWindow: true
  });
  if (order.taker !== taker.address) throw new Error('This is not your Solana order.');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', hexBytes(secretHex)));
  if (Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('') !== order.secretHash) {
    throw new Error('Revealed CATE secret does not match the Solana order.');
  }
  const programAddress = address(MAINNET_SWAP_PROGRAM);
  const [authority] = await getProgramDerivedAddress({ programAddress, seeds: ['authority', decodeBase58(orderAddress)] });
  const [asset] = await getProgramDerivedAddress({ programAddress, seeds: ['asset', decodeBase58(MAINNET_CATECOIN_MINT)] });
  const data = new Uint8Array(33);
  data[0] = 3; // Borsh Instruction::Claim
  data.set(hexBytes(secretHex), 1);
  const claim = {
    programAddress, data,
    accounts: [
      { address: taker.address, role: AccountRole.READONLY_SIGNER },
      { address: address(orderAddress), role: AccountRole.WRITABLE },
      { address: address(order.vault), role: AccountRole.WRITABLE },
      { address: address(order.takerTokenAccount), role: AccountRole.WRITABLE },
      { address: address(MAINNET_CATECOIN_MINT), role: AccountRole.READONLY },
      { address: authority, role: AccountRole.READONLY },
      { address: address(TOKEN_2022_PROGRAM_ADDRESS), role: AccountRole.READONLY },
      { address: address(order.maker), role: AccountRole.WRITABLE },
      { address: asset, role: AccountRole.READONLY }
    ]
  };
  const signature = await submit(taker, [claim]);
  return { signature, orderAddress };
}
