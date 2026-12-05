import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyAsync } from '@noble/ed25519';
import { getAddressEncoder, getBase58Decoder, getTransactionDecoder } from '@solana/kit';
import { SYSTEM_PROGRAM_ADDRESS, getTransferSolInstructionDataDecoder } from '@solana-program/system';
import {
  findAssociatedTokenPda, TOKEN_2022_PROGRAM_ADDRESS, ASSOCIATED_TOKEN_PROGRAM_ADDRESS,
  getTransferCheckedInstructionDataDecoder
} from '@solana-program/token-2022';
import {
  CATECASH_SOLANA_MINT, prepareSolanaSend, SOLANA_NETWORKS, solanaAddress, solanaAmount,
  solanaBalances, signSolanaMessage, submitSolanaSend
} from '../src/solana.js';

const secrets = { cateKey: 'ab'.repeat(32) };
const owner = await solanaAddress(secrets);
const recipient = await solanaAddress({ cateKey: 'cd'.repeat(32) });
const blockhash = '11111111111111111111111111111111';
const amount = '1.23';

const ata = async (address, mint) => (await findAssociatedTokenPda({
  owner: address, mint, tokenProgram: TOKEN_2022_PROGRAM_ADDRESS
}))[0];

async function rpcFixture(cluster, { recipientExists = false, genesis, invalidMint = false, assetMint } = {}) {
  const expected = SOLANA_NETWORKS[cluster];
  const activeMint = assetMint || expected.mint;
  const sourceToken = await ata(owner, activeMint);
  const recipientToken = await ata(recipient, activeMint);
  const holderToken = cluster === 'mainnet' ? await ata(owner, CATECASH_SOLANA_MINT) : null;
  const calls = [];
  const token = (address, mint = activeMint) => ({
    owner: TOKEN_2022_PROGRAM_ADDRESS, data: { parsed: { type: 'account', info: {
      owner: address, mint, state: 'initialized', tokenAmount: { amount: '5000000', decimals: 6 }
    } } }
  });
  async function fetchImpl(url, options) {
    assert.equal(url, expected.rpc);
    const { method, params } = JSON.parse(options.body);
    calls.push(method);
    let result;
    switch (method) {
      case 'getGenesisHash': result = genesis ?? expected.genesis; break;
      case 'getAccountInfo':
        if (params[0] === activeMint) result = { value: {
          owner: invalidMint ? SYSTEM_PROGRAM_ADDRESS : TOKEN_2022_PROGRAM_ADDRESS,
          data: { parsed: { type: 'mint', info: { decimals: 6 } } }
        } };
        else if (params[0] === sourceToken) result = { value: token(owner) };
        else if (params[0] === holderToken) result = { value: token(owner, CATECASH_SOLANA_MINT) };
        else if (params[0] === recipientToken) result = { value: recipientExists ? token(recipient) : null };
        else {
          assert.equal(params[0], recipient);
          result = { value: { owner: SYSTEM_PROGRAM_ADDRESS, executable: false, space: 0 } };
        }
        break;
      case 'getBalance': result = { value: 2_000_000_000 }; break;
      case 'getLatestBlockhash': result = { value: { blockhash, lastValidBlockHeight: 100 } }; break;
      case 'getBlockHeight': result = 90; break;
      case 'getFeeForMessage': result = { value: 5000 }; break;
      case 'simulateTransaction': {
        const transaction = getTransactionDecoder().decode(Buffer.from(params[0], 'base64'));
        assert.equal(Object.values(transaction.signatures)[0], null);
        assert.equal(params[1].sigVerify, false);
        if (params[1].accounts) assert.deepEqual(params[1].accounts.addresses, [recipientToken]);
        result = { value: { err: null, accounts: params[1].accounts ? [{ lamports: 2_039_280 }] : null } };
        break;
      }
      case 'sendTransaction': {
        assert.equal(params[1].skipPreflight, false);
        const transaction = getTransactionDecoder().decode(Buffer.from(params[0], 'base64'));
        const signature = transaction.signatures[owner];
        assert.ok(await verifyAsync(signature, transaction.messageBytes, getAddressEncoder().encode(owner)));
        result = getBase58Decoder().decode(signature);
        break;
      }
      default: assert.fail('Unexpected RPC: ' + method);
    }
    return Response.json({ result });
  }
  return { calls, fetchImpl, recipientToken, sourceToken };
}

test('SOL sends review a fee and broadcast only after signing with the existing vault key', async () => {
  const { calls, fetchImpl } = await rpcFixture('mainnet');
  const prepared = await prepareSolanaSend({ cluster: 'mainnet', asset: 'SOL', owner, recipient, amount }, fetchImpl);
  assert.equal(prepared.fee, 5000n);
  assert.equal(prepared.rent, 0n);
  const [instruction] = prepared.message.instructions;
  assert.equal(instruction.programAddress, SYSTEM_PROGRAM_ADDRESS);
  assert.equal(instruction.accounts[1].address, recipient);
  assert.equal(getTransferSolInstructionDataDecoder().decode(instruction.data).amount, 1_230_000_000n);
  assert.ok(!calls.includes('sendTransaction'));
  await assert.rejects(submitSolanaSend(prepared, secrets, fetchImpl, () => false), /wallet changed/);
  assert.ok(!calls.includes('sendTransaction'));
  assert.match(await submitSolanaSend(prepared, secrets, fetchImpl), /^[1-9A-HJ-NP-Za-km-z]{86,88}$/);
});

test('Catecoin uses the pinned Token-2022 mint and funds only a missing associated account', async () => {
  for (const cluster of ['mainnet', 'devnet']) {
    const { fetchImpl, recipientToken, sourceToken } = await rpcFixture(cluster, { recipientExists: cluster === 'mainnet' });
    const { mint } = SOLANA_NETWORKS[cluster];
    assert.deepEqual(await solanaBalances(cluster, owner, fetchImpl), { SOL: 2_000_000_000n,
      Catecoin: 5_000_000n, CATECASH: cluster === 'mainnet' ? 5_000_000n : 0n });
    const prepared = await prepareSolanaSend({ cluster, asset: 'Catecoin', owner, recipient, amount }, fetchImpl);
    const transfer = prepared.message.instructions.at(-1);
    assert.equal(transfer.programAddress, TOKEN_2022_PROGRAM_ADDRESS);
    assert.deepEqual(transfer.accounts.map(account => account.address), [sourceToken, mint, recipientToken, owner]);
    assert.deepEqual(getTransferCheckedInstructionDataDecoder().decode(transfer.data),
      { discriminator: 12, amount: 1_230_000n, decimals: 6 });
    if (cluster === 'devnet') {
      assert.equal(prepared.rent, 2_039_280n);
      assert.equal(prepared.message.instructions[0].programAddress, ASSOCIATED_TOKEN_PROGRAM_ADDRESS);
    } else {
      assert.equal(prepared.rent, 0n);
      assert.equal(prepared.message.instructions.length, 1);
    }
    assert.match(await submitSolanaSend(prepared, secrets, fetchImpl), /^[1-9A-HJ-NP-Za-km-z]{86,88}$/);
  }
});

test('holder proof signs with the existing stable Solana address', async () => {
  const message = 'Catecash holder verification v1';
  const signed = await signSolanaMessage(secrets, message);
  assert.equal(signed.owner, owner);
  assert.match(signed.signature, /^[A-Za-z0-9_-]{86}$/);
  assert.ok(await verifyAsync(Buffer.from(signed.signature, 'base64url'), new TextEncoder().encode(message),
    getAddressEncoder().encode(owner)));
});

test('CATECASH sends use the holder mint only on Solana mainnet', async () => {
  const { fetchImpl, sourceToken, recipientToken } = await rpcFixture('mainnet', { assetMint: CATECASH_SOLANA_MINT, recipientExists: true });
  const prepared = await prepareSolanaSend({ cluster: 'mainnet', asset: 'CATECASH', owner, recipient, amount }, fetchImpl);
  const transfer = prepared.message.instructions.at(-1);
  assert.deepEqual(transfer.accounts.map(account => account.address),
    [sourceToken, CATECASH_SOLANA_MINT, recipientToken, owner]);
  await assert.rejects(prepareSolanaSend({ cluster: 'devnet', asset: 'CATECASH', owner, recipient, amount }, fetchImpl), /mainnet only/);
});

test('Solana rejects mismatched clusters, wrong token programs and imprecise amounts', async () => {
  const request = { cluster: 'devnet', asset: 'Catecoin', owner, recipient, amount };
  const wrongCluster = await rpcFixture('devnet', { genesis: SOLANA_NETWORKS.mainnet.genesis });
  await assert.rejects(prepareSolanaSend(request, wrongCluster.fetchImpl), /wrong network/);
  const wrongToken = await rpcFixture('devnet', { invalidMint: true });
  await assert.rejects(prepareSolanaSend(request, wrongToken.fetchImpl), /pinned Catecoin mint/);
  await assert.rejects(prepareSolanaSend({ ...request, recipient: owner }, wrongToken.fetchImpl), /different Solana wallet/);
  assert.throws(() => solanaAmount('1.0000001', 6), /at most 6/);
  assert.throws(() => solanaAmount('18446744073.709551616', 9), /out of range/);
});
