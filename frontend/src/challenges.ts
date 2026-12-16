export interface Challenge {
  id: number
  selfTest?: boolean
  title: string
  description: string
  inputLabel: string
  input: string
  parameterLabel?: string
  parameter?: string
  outputLabel: string
  expected: string
}

const sentence = 'The quick brown fox jumps over the lazy dog. Every morning the little birds sing in the trees.'
const ciphertext = '1f232e6b3a3e2228206b2939243c256b2d24336b213e263b386b243d2e396b3f232e6b272a31326b2f242c656b0e3d2e39326b2624392522252c6b3f232e6b27223f3f272e6b2922392f386b3822252c6b22256b3f232e6b3f392e2e3865'
const block = '91d621d7fa0283a1c927180cfe2209b0'
const other = 'bf122486bd526dc47e9fb65ae721ac01'

// The first two vectors come from https://cryptopals.com/sets/1.
// The remaining examples are small local fixtures with explicit text contracts.
const basics: Challenge[] = [
  {
    id: 1, title: 'Convert hex to base64',
    description: 'Decode a hexadecimal string into bytes, then encode those bytes as Base64.',
    inputLabel: 'Hex', outputLabel: 'Base64',
    input: '49276d206b696c6c696e6720796f757220627261696e206c696b65206120706f69736f6e6f7573206d757368726f6f6d',
    expected: 'SSdtIGtpbGxpbmcgeW91ciBicmFpbiBsaWtlIGEgcG9pc29ub3VzIG11c2hyb29t',
  },
  {
    id: 2, title: 'Fixed XOR',
    description: 'XOR two equal-length hex buffers and return lowercase hex.',
    inputLabel: 'Hex A', parameterLabel: 'Hex B', outputLabel: 'Hex',
    input: '1c0111001f010100061a024b53535009181c',
    parameter: '686974207468652062756c6c277320657965',
    expected: '746865206b696420646f6e277420706c6179',
  },
  {
    id: 3, title: 'Single-byte XOR cipher',
    description: 'Recover the English plaintext from a hex string encrypted with one byte.',
    inputLabel: 'Hex', outputLabel: 'Text', input: ciphertext, expected: sentence,
  },
  {
    id: 4, title: 'Detect single-character XOR',
    description: 'Find the line encrypted with single-byte XOR and return its plaintext.',
    inputLabel: 'Hex lines', outputLabel: 'Text',
    input: [block.repeat(6).slice(0, ciphertext.length), ciphertext].join('\n'), expected: sentence,
  },
  {
    id: 5, title: 'Implement repeating-key XOR',
    description: 'Encrypt the text with a repeating key and return lowercase hex.',
    inputLabel: 'Text', parameterLabel: 'Key', outputLabel: 'Hex',
    input: 'Hello, world!', parameter: 'ICE', expected: '012629252c6969342a3b2f2168',
  },
  {
    id: 6, title: 'Break repeating-key XOR',
    description: 'Recover the plaintext of a repeating-key XOR message from Base64.',
    inputLabel: 'Base64', outputLabel: 'Text',
    input: 'HSsgaTIwICAuaSE3JjQraSUqMWMvPC41OmMqPyY3aTctLGMpKDk8aScqLm1lDDUgOzplJCw3JyorLmMxISZlJSoxPS8gaSEsOyc2aTAsJyRlIC1lPSsgaTc3LCY2Zw==',
    expected: sentence,
  },
  {
    id: 7, title: 'AES in ECB mode',
    description: 'Decrypt AES-128-ECB ciphertext with the supplied text key and remove PKCS#7 padding.',
    inputLabel: 'Base64', parameterLabel: 'Key', outputLabel: 'Text',
    input: 'yEnbgb78BY09N9A5Mx+pa2D6NnB+RfSZ26DyW5IjAaU=',
    parameter: 'YELLOW SUBMARINE', expected: 'Sixteen letters!',
  },
  {
    id: 8, title: 'Detect AES in ECB mode',
    description: 'Return the full hex line most likely to have been encrypted using ECB.',
    inputLabel: 'Hex lines', outputLabel: 'Hex',
    input: [block + other, other + other].join('\n'), expected: other + other,
  },
]

export const diagnostic: Challenge = {
  id: 0, title: 'Rust echo', description: 'Check the WebAssembly connection by sending text to Rust and back.',
  inputLabel: 'Text', outputLabel: 'Text', input: 'Příliš 🦀', expected: 'Příliš 🦀',
}

// For variable results, the learner's Rust code checks the outcome locally.
function test(id: number, title: string, description: string): Challenge {
  return { id, title, description, selfTest: true, inputLabel: 'Text', outputLabel: 'Text', input: '', expected: 'ok' }
}

const blockCrypto: Challenge[] = [
  {
    id: 9, title: 'PKCS#7 padding',
    description: 'Pad the UTF-8 input to the given block size in bytes and return lowercase hex.',
    inputLabel: 'Text', input: 'YELLOW SUBMARINE', parameterLabel: 'Block size', parameter: '20',
    outputLabel: 'Hex', expected: '59454c4c4f57205355424d4152494e4504040404',
  },
  {
    id: 10, title: 'AES in CBC mode',
    description: 'Decrypt AES-128-CBC with a zero IV and the given text key. Remove PKCS#7 padding.',
    inputLabel: 'Base64', input: 'Bg4YScOqWnR1QIwsDicINQ==', parameterLabel: 'Key', parameter: 'YELLOW SUBMARINE',
    outputLabel: 'Text', expected: 'Hello, world!',
  },
  test(11, 'ECB or CBC?', 'Compare the detected cipher mode with the mode used by your local oracle.'),
  test(12, 'ECB suffix recovery', 'Check the recovered suffix against the hidden test string.'),
  test(13, 'ECB profile splicing', 'Check the role in the decoded test profile.'),
  test(14, 'ECB with a random prefix', 'Verify suffix recovery with a random prefix in the fixture.'),
  {
    id: 15, title: 'Validate PKCS#7 padding',
    description: 'Validate a hex-encoded block, strip its padding and return the text. Reject invalid padding.',
    inputLabel: 'Hex', input: '49434520494345204241425904040404', outputLabel: 'Text', expected: 'ICE ICE BABY',
  },
  test(16, 'CBC bit flipping', 'Check the resulting permissions in your CBC test fixture.'),
]

const streams: Challenge[] = [
  test(17, 'CBC padding oracle', 'Compare the recovered message with the original fixture.'),
  {
    id: 18, title: 'AES in CTR mode',
    description: 'Decrypt AES-128-CTR with the supplied text key, zero nonce and little-endian counter starting at zero.',
    inputLabel: 'Base64', input: 'PrSnJ8COZpWM3W85TQ==', parameterLabel: 'Key', parameter: 'YELLOW SUBMARINE',
    outputLabel: 'Text', expected: 'Hello, world!',
  },
  test(19, 'Fixed-nonce CTR substitutions', 'Check the recovered text fragments against your test messages.'),
  test(20, 'Fixed-nonce CTR statistics', 'Check the common-length prefixes of your test messages.'),
  {
    id: 21, title: 'MT19937 generator',
    description: 'Seed the 32-bit MT19937 generator and return its first unsigned integer in decimal.',
    inputLabel: 'Seed', input: '5489', outputLabel: 'Decimal', expected: '3499211612',
  },
  test(22, 'MT19937 seed recovery', 'Compare the recovered seed with the one used by your test generator.'),
  test(23, 'Clone MT19937', 'Compare the next outputs of the original and cloned generators.'),
  test(24, 'MT19937 stream cipher', 'Verify your stream cipher and seed checks on local test data.'),
]

const randomness: Challenge[] = [
  test(25, 'Random-access CTR', 'Compare the recovered text with your CTR edit fixture.'),
  test(26, 'CTR bit flipping', 'Check the resulting permissions in your CTR fixture.'),
  test(27, 'CBC with a shared key and IV', 'Compare your result with the key in the local CBC fixture.'),
  {
    id: 28, title: 'Keyed SHA-1 MAC',
    description: 'Return the SHA-1 digest of the text key followed by the message, encoded as lowercase hex.',
    inputLabel: 'Text', input: 'abc', parameterLabel: 'Key', parameter: 'key',
    outputLabel: 'Hex', expected: '36096e109609be59938bcd2fde6252df0e1eded5',
  },
  test(29, 'SHA-1 length extension', 'Check the extended message and tag with your SHA-1 verifier.'),
  test(30, 'MD4 length extension', 'Check the extended message and tag with your MD4 verifier.'),
  test(31, 'HMAC timing leak', 'Verify the outcome of your local HMAC timing simulation.'),
  test(32, 'Reduced HMAC timing leak', 'Check your timing simulation with a smaller delay.'),
]

const exchange: Challenge[] = [
  test(33, 'Diffie-Hellman exchange', 'Verify that both parties compute the same shared secret.'),
  test(34, 'DH parameter injection', 'Verify the outcome of your simulated key exchange with modified parameters.'),
  test(35, 'DH group negotiation', 'Check each generator case in your local negotiation simulation.'),
  test(36, 'Secure Remote Password', 'Check that your SRP simulation accepts a valid proof and rejects an invalid one.'),
  test(37, 'SRP with a zero key', 'Verify the zero-key case in your simulated SRP exchange.'),
  test(38, 'Simplified SRP', 'Check the result of the simplified SRP exercise against a local fixture.'),
  test(39, 'RSA implementation', 'Check that a message survives an RSA encryption and decryption round trip.'),
  test(40, 'RSA broadcast with e = 3', 'Compare the recovered test message with the original broadcast.'),
]

const signatures = [
  test(41, 'Unpadded RSA oracle', 'Verify message recovery against your unpadded RSA fixture.'),
  test(42, 'RSA signature verification', 'Compare the behavior of your strict and permissive signature verifiers.'),
  test(43, 'DSA nonce and private key', 'Check the recovered DSA key against the fixture’s public key.'),
  test(44, 'Repeated DSA nonces', 'Check your result against the DSA signatures in the exercise.'),
  test(45, 'DSA parameter changes', 'Check the signature results for each modified parameter case.'),
  test(46, 'RSA parity oracle', 'Compare the result of the parity exercise with your test message.'),
  test(47, 'PKCS#1 v1.5 oracle, basic', 'Check message recovery for the simplified RSA padding exercise.'),
  test(48, 'PKCS#1 v1.5 oracle, full', 'Check message recovery for the full RSA padding exercise.'),
]

const hashes = [
  test(49, 'CBC-MAC forgery', 'Check the modified messages with your local CBC-MAC verifier.'),
  test(50, 'CBC-MAC as a hash', 'Verify that two distinct messages produce the same CBC-MAC.'),
  test(51, 'Compression side channel', 'Check the result against the hidden string in your compression fixture.'),
  test(52, 'Hash multicollisions', 'Verify that all distinct test messages produce the same digest.'),
  test(53, 'Expandable messages', 'Compare digests across the required range of message lengths.'),
  test(54, 'Nostradamus prediction', 'Check the final message against the digest committed to in advance.'),
  test(55, 'MD4 collision', 'Verify that distinct inputs produce identical MD4 digests.'),
  test(56, 'RC4 byte bias', 'Check your statistical result against the local RC4 fixture.'),
]

const algebra = [
  test(57, 'DH subgroup confinement', 'Compare your result with the secret in the small-subgroup exercise.'),
  test(58, 'Pollard’s kangaroo method', 'Verify the discrete logarithm and its interval bounds.'),
  test(59, 'ECDH and invalid curves', 'Check the result of your invalid-curve simulation.'),
  test(60, 'Ladders and twists', 'Verify the outcomes of the single-coordinate ladder exercise.'),
  test(61, 'Signature key substitution', 'Check the same signature with the alternative verification keys.'),
  test(62, 'Biased ECDSA nonces', 'Check the result against the public key in your ECDSA fixture.'),
  test(63, 'GCM nonce reuse', 'Verify your result on the repeated-nonce GCM fixture.'),
  test(64, 'Truncated GCM tags', 'Verify your result with the shortened tags in the exercise.'),
  test(65, 'GCM ciphertext extension', 'Check the extended ciphertext case with truncated GCM tags.'),
  test(66, 'DH implementation errors', 'Verify the outcomes of the final Diffie-Hellman implementation exercise.'),
]

export const sets = [
  { id: 1, title: 'Basics', challenges: basics },
  { id: 2, title: 'Block crypto', challenges: blockCrypto },
  { id: 3, title: 'Block & stream crypto', challenges: streams },
  { id: 4, title: 'Stream crypto and randomness', challenges: randomness },
  { id: 5, title: 'Diffie-Hellman and friends', challenges: exchange },
  { id: 6, title: 'RSA and DSA', challenges: signatures },
  { id: 7, title: 'Hashes', challenges: hashes },
  { id: 8, title: 'Abstract algebra', challenges: algebra },
]
