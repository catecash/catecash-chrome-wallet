(() => {
  // src/vault.js
  var encoder = new TextEncoder();
  var decoder = new TextDecoder();
  var ITERATIONS = 6e5;
  var fromBase64 = (value) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  async function keyFor(password, salt) {
    const base = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function decryptVault(vault, password) {
    if (!vault || vault.format !== "catecash-chrome-wallet" || vault.version !== 1 || vault.kdf !== "PBKDF2-SHA256" || vault.iterations !== ITERATIONS || vault.cipher !== "AES-256-GCM") throw new Error("Unsupported wallet backup.");
    let salt, iv, ciphertext;
    try {
      salt = fromBase64(vault.salt);
      iv = fromBase64(vault.iv);
      ciphertext = fromBase64(vault.ciphertext);
    } catch {
      throw new Error("Wallet backup is damaged.");
    }
    if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 17) throw new Error("Wallet backup is damaged.");
    try {
      const key = await keyFor(password, salt);
      const plaintext = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext));
      try {
        return JSON.parse(decoder.decode(plaintext));
      } finally {
        plaintext.fill(0);
      }
    } catch {
      throw new Error("Wrong password or damaged wallet backup.");
    }
  }

  // src/cate-keylib.mjs
  function Zt(n) {
    return n instanceof Uint8Array || ArrayBuffer.isView(n) && n.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in n && n.BYTES_PER_ELEMENT === 1;
  }
  function rt(n, t = "") {
    if (typeof n != "number") {
      let r = t && `"${t}" `;
      throw new TypeError(`${r}expected number, got ${typeof n}`);
    }
    if (!Number.isSafeInteger(n) || n < 0) {
      let r = t && `"${t}" `;
      throw new RangeError(`${r}expected integer >= 0, got ${n}`);
    }
  }
  function W(n, t, r = "") {
    let e2 = Zt(n), o2 = n?.length, s = t !== void 0;
    if (!e2 || s && o2 !== t) {
      let c = r && `"${r}" `, i = s ? ` of length ${t}` : "", f = e2 ? `length=${o2}` : `type=${typeof n}`, a = c + "expected Uint8Array" + i + ", got " + f;
      throw e2 ? new RangeError(a) : new TypeError(a);
    }
    return n;
  }
  function At(n) {
    if (typeof n != "function" || typeof n.create != "function") throw new TypeError("Hash must wrapped by utils.createHasher");
    if (rt(n.outputLen), rt(n.blockLen), n.outputLen < 1) throw new Error('"outputLen" must be >= 1');
    if (n.blockLen < 1) throw new Error('"blockLen" must be >= 1');
  }
  function ht(n, t = true) {
    if (n.destroyed) throw new Error("Hash instance has been destroyed");
    if (t && n.finished) throw new Error("Hash#digest() has already been called");
  }
  function Ft(n, t) {
    W(n, void 0, "digestInto() output");
    let r = t.outputLen;
    if (n.length < r) throw new RangeError('"digestInto() output" expected to be of length >=' + r);
  }
  function P(...n) {
    for (let t = 0; t < n.length; t++) n[t].fill(0);
  }
  function Ot(n) {
    return new DataView(n.buffer, n.byteOffset, n.byteLength);
  }
  function G(n, t) {
    return n << 32 - t | n >>> t;
  }
  function wt(n, t) {
    return n << t | n >>> 32 - t >>> 0;
  }
  var we = typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function";
  var fn = Array.from({ length: 256 }, (n, t) => t.toString(16).padStart(2, "0"));
  function It(n) {
    if (W(n), we) return n.toHex();
    let t = "";
    for (let r = 0; r < n.length; r++) t += fn[n[r]];
    return t;
  }
  var tt = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
  function ye(n) {
    if (n >= tt._0 && n <= tt._9) return n - tt._0;
    if (n >= tt.A && n <= tt.F) return n - (tt.A - 10);
    if (n >= tt.a && n <= tt.f) return n - (tt.a - 10);
  }
  function Mt(n) {
    if (typeof n != "string") throw new TypeError("hex string expected, got " + typeof n);
    if (we) try {
      return Uint8Array.fromHex(n);
    } catch (o2) {
      throw o2 instanceof SyntaxError ? new RangeError(o2.message) : o2;
    }
    let t = n.length, r = t / 2;
    if (t % 2) throw new RangeError("hex string expected, got unpadded hex of length " + t);
    let e2 = new Uint8Array(r);
    for (let o2 = 0, s = 0; o2 < r; o2++, s += 2) {
      let c = ye(n.charCodeAt(s)), i = ye(n.charCodeAt(s + 1));
      if (c === void 0 || i === void 0) {
        let f = n[s] + n[s + 1];
        throw new RangeError('hex string expected, got non-hex character "' + f + '" at index ' + s);
      }
      e2[o2] = c * 16 + i;
    }
    return e2;
  }
  function Ee(...n) {
    let t = 0;
    for (let e2 = 0; e2 < n.length; e2++) {
      let o2 = n[e2];
      W(o2), t += o2.length;
    }
    let r = new Uint8Array(t);
    for (let e2 = 0, o2 = 0; e2 < n.length; e2++) {
      let s = n[e2];
      r.set(s, o2), o2 += s.length;
    }
    return r;
  }
  function Tt(n, t = {}) {
    let r = (o2, s) => n(s).update(o2).digest(), e2 = n(void 0);
    return r.outputLen = e2.outputLen, r.blockLen = e2.blockLen, r.canXOF = e2.canXOF, r.create = (o2) => n(o2), Object.assign(r, t), Object.freeze(r);
  }
  function Be(n = 32) {
    rt(n, "bytesLength");
    let t = typeof globalThis == "object" ? globalThis.crypto : null;
    if (typeof t?.getRandomValues != "function") throw new Error("crypto.getRandomValues must be defined");
    if (n > 65536) throw new RangeError(`"bytesLength" expected <= 65536, got ${n}`);
    return t.getRandomValues(new Uint8Array(n));
  }
  var ve = (n) => ({ oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, n]) });
  function Kt(n, t, r) {
    return n & t ^ ~n & r;
  }
  function Yt(n, t, r) {
    return n & t ^ n & r ^ t & r;
  }
  var bt = class {
    blockLen;
    outputLen;
    canXOF = false;
    padOffset;
    isLE;
    buffer;
    view;
    finished = false;
    length = 0;
    pos = 0;
    destroyed = false;
    constructor(t, r, e2, o2) {
      this.blockLen = t, this.outputLen = r, this.padOffset = e2, this.isLE = o2, this.buffer = new Uint8Array(t), this.view = Ot(this.buffer);
    }
    update(t) {
      ht(this), W(t);
      let { view: r, buffer: e2, blockLen: o2 } = this, s = t.length;
      for (let c = 0; c < s; ) {
        let i = Math.min(o2 - this.pos, s - c);
        if (i === o2) {
          let f = Ot(t);
          for (; o2 <= s - c; c += o2) this.process(f, c);
          continue;
        }
        e2.set(t.subarray(c, c + i), this.pos), this.pos += i, c += i, this.pos === o2 && (this.process(r, 0), this.pos = 0);
      }
      return this.length += t.length, this.roundClean(), this;
    }
    digestInto(t) {
      ht(this), Ft(t, this), this.finished = true;
      let { buffer: r, view: e2, blockLen: o2, isLE: s } = this, { pos: c } = this;
      r[c++] = 128, P(this.buffer.subarray(c)), this.padOffset > o2 - c && (this.process(e2, 0), c = 0);
      for (let h2 = c; h2 < o2; h2++) r[h2] = 0;
      e2.setBigUint64(o2 - 8, BigInt(this.length * 8), s), this.process(e2, 0);
      let i = Ot(t), f = this.outputLen;
      if (f % 4) throw new Error("_sha2: outputLen must be aligned to 32bit");
      let a = f / 4, d = this.get();
      if (a > d.length) throw new Error("_sha2: outputLen bigger than state");
      for (let h2 = 0; h2 < a; h2++) i.setUint32(4 * h2, d[h2], s);
    }
    digest() {
      let { buffer: t, outputLen: r } = this;
      this.digestInto(t);
      let e2 = t.slice(0, r);
      return this.destroy(), e2;
    }
    _cloneInto(t) {
      t ||= new this.constructor(), t.set(...this.get());
      let { blockLen: r, buffer: e2, length: o2, finished: s, destroyed: c, pos: i } = this;
      return t.destroyed = c, t.finished = s, t.length = o2, t.pos = i, o2 % r && t.buffer.set(e2), t;
    }
    clone() {
      return this._cloneInto();
    }
  };
  var et = Uint32Array.from([1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225]);
  var an = Uint32Array.from([1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298]);
  var ot = new Uint32Array(64);
  var zt = class extends bt {
    constructor(t) {
      super(64, t, 8, false);
    }
    get() {
      let { A: t, B: r, C: e2, D: o2, E: s, F: c, G: i, H: f } = this;
      return [t, r, e2, o2, s, c, i, f];
    }
    set(t, r, e2, o2, s, c, i, f) {
      this.A = t | 0, this.B = r | 0, this.C = e2 | 0, this.D = o2 | 0, this.E = s | 0, this.F = c | 0, this.G = i | 0, this.H = f | 0;
    }
    process(t, r) {
      for (let h2 = 0; h2 < 16; h2++, r += 4) ot[h2] = t.getUint32(r, false);
      for (let h2 = 16; h2 < 64; h2++) {
        let v = ot[h2 - 15], p = ot[h2 - 2], S = G(v, 7) ^ G(v, 18) ^ v >>> 3, F = G(p, 17) ^ G(p, 19) ^ p >>> 10;
        ot[h2] = F + ot[h2 - 7] + S + ot[h2 - 16] | 0;
      }
      let { A: e2, B: o2, C: s, D: c, E: i, F: f, G: a, H: d } = this;
      for (let h2 = 0; h2 < 64; h2++) {
        let v = G(i, 6) ^ G(i, 11) ^ G(i, 25), p = d + v + Kt(i, f, a) + an[h2] + ot[h2] | 0, F = (G(e2, 2) ^ G(e2, 13) ^ G(e2, 22)) + Yt(e2, o2, s) | 0;
        d = a, a = f, f = i, i = c + p | 0, c = s, s = o2, o2 = e2, e2 = p + F | 0;
      }
      e2 = e2 + this.A | 0, o2 = o2 + this.B | 0, s = s + this.C | 0, c = c + this.D | 0, i = i + this.E | 0, f = f + this.F | 0, a = a + this.G | 0, d = d + this.H | 0, this.set(e2, o2, s, c, i, f, a, d);
    }
    roundClean() {
      P(ot);
    }
    destroy() {
      this.destroyed = true, this.set(0, 0, 0, 0, 0, 0, 0, 0), P(this.buffer);
    }
  };
  var Gt = class extends zt {
    A = et[0] | 0;
    B = et[1] | 0;
    C = et[2] | 0;
    D = et[3] | 0;
    E = et[4] | 0;
    F = et[5] | 0;
    G = et[6] | 0;
    H = et[7] | 0;
    constructor() {
      super(32);
    }
  };
  var Se = Tt(() => new Gt(), ve(1));
  var D = (n, t, r) => W(n, t, r);
  var Xt = rt;
  var Wt = It;
  var nt = (...n) => Ee(...n);
  var Lt = (n) => Mt(n);
  var Pt = Zt;
  var Qt = (n) => Be(n);
  var _t = BigInt(0);
  var $t = BigInt(1);
  function it(n, t = "") {
    if (typeof n != "boolean") {
      let r = t && `"${t}" `;
      throw new TypeError(r + "expected boolean, got type=" + typeof n);
    }
    return n;
  }
  function Ut(n) {
    if (typeof n == "bigint") {
      if (!Ht(n)) throw new RangeError("positive bigint expected, got " + n);
    } else Xt(n);
    return n;
  }
  function Et(n, t = "") {
    if (typeof n != "number") {
      let r = t && `"${t}" `;
      throw new TypeError(r + "expected number, got type=" + typeof n);
    }
    if (!Number.isSafeInteger(n)) {
      let r = t && `"${t}" `;
      throw new RangeError(r + "expected safe integer, got " + n);
    }
  }
  function Bt(n) {
    let t = Ut(n).toString(16);
    return t.length & 1 ? "0" + t : t;
  }
  function Re(n) {
    if (typeof n != "string") throw new TypeError("hex string expected, got " + typeof n);
    return n === "" ? _t : BigInt("0x" + n);
  }
  function pt(n) {
    return Re(It(n));
  }
  function Jt(n) {
    return Re(It(un(W(n)).reverse()));
  }
  function qt(n, t) {
    if (rt(t), t === 0) throw new RangeError("zero length");
    n = Ut(n);
    let r = n.toString(16);
    if (r.length > t * 2) throw new RangeError("number too large");
    return Mt(r.padStart(t * 2, "0"));
  }
  function te(n, t) {
    return qt(n, t).reverse();
  }
  function un(n) {
    return Uint8Array.from(D(n));
  }
  var Ht = (n) => typeof n == "bigint" && _t <= n;
  function dn(n, t, r) {
    return Ht(n) && Ht(t) && Ht(r) && t <= n && n < r;
  }
  function ee(n, t, r, e2) {
    if (!dn(t, r, e2)) throw new RangeError("expected valid " + n + ": " + r + " <= n < " + e2 + ", got " + t);
  }
  function xt(n) {
    if (n < _t) throw new Error("expected non-negative bigint, got " + n);
    let t;
    for (t = 0; n > _t; n >>= $t, t += 1) ;
    return t;
  }
  var vt = (n) => ($t << BigInt(n)) - $t;
  function Ae(n, t, r) {
    if (rt(n, "hashLen"), rt(t, "qByteLen"), typeof r != "function") throw new TypeError("hmacFn must be a function");
    let e2 = (R) => new Uint8Array(R), o2 = Uint8Array.of(), s = Uint8Array.of(0), c = Uint8Array.of(1), i = 1e3, f = e2(n), a = e2(n), d = 0, h2 = () => {
      f.fill(1), a.fill(0), d = 0;
    }, v = (...R) => r(a, nt(f, ...R)), p = (R = o2) => {
      a = v(s, R), f = v(), R.length !== 0 && (a = v(c, R), f = v());
    }, S = () => {
      if (d++ >= i) throw new Error("drbg: tried max amount of iterations");
      let R = 0, T = [];
      for (; R < t; ) {
        f = v();
        let L3 = f.slice();
        T.push(L3), R += f.length;
      }
      return nt(...T);
    };
    return (R, T) => {
      h2(), p(R);
      let L3;
      for (; (L3 = T(S())) === void 0; ) p();
      return h2(), L3;
    };
  }
  function ct(n, t = {}, r = {}) {
    if (Object.prototype.toString.call(n) !== "[object Object]") throw new TypeError("expected valid options object");
    function e2(s, c, i) {
      if (!i && c !== "function" && !Object.hasOwn(n, s)) throw new TypeError(`param "${s}" is invalid: expected own property`);
      let f = n[s];
      if (i && f === void 0) return;
      let a = typeof f;
      if (a !== c || f === null) throw new TypeError(`param "${s}" is invalid: expected ${c}, got ${a}`);
    }
    let o2 = (s, c) => Object.entries(s).forEach(([i, f]) => e2(i, f, c));
    o2(t, false), o2(r, true);
  }
  var V = BigInt(0);
  var N = BigInt(1);
  var ft = BigInt(2);
  var Te = BigInt(3);
  var He = BigInt(4);
  var _e = BigInt(5);
  var ln = BigInt(7);
  var Le = BigInt(8);
  var hn = BigInt(9);
  var Ue = BigInt(16);
  function $(n, t) {
    if (t <= V) throw new Error("mod: expected positive modulus, got " + t);
    let r = n % t;
    return r >= V ? r : t + r;
  }
  function M(n, t, r) {
    if (t < V) throw new Error("pow2: expected non-negative exponent, got " + t);
    let e2 = n;
    for (; t-- > V; ) e2 *= e2, e2 %= r;
    return e2;
  }
  function Fe(n, t) {
    if (n === V) throw new Error("invert: expected non-zero number");
    if (t <= V) throw new Error("invert: expected positive modulus, got " + t);
    let r = $(n, t), e2 = t, o2 = V, s = N, c = N, i = V;
    for (; r !== V; ) {
      let a = e2 / r, d = e2 - r * a, h2 = o2 - c * a, v = s - i * a;
      e2 = r, r = d, o2 = c, s = i, c = h2, i = v;
    }
    if (e2 !== N) throw new Error("invert: does not exist");
    return $(o2, t);
  }
  function ne(n, t, r) {
    let e2 = n;
    if (!e2.eql(e2.sqr(t), r)) throw new Error("Cannot find square root");
  }
  function qe(n, t) {
    let r = n, e2 = (r.ORDER + N) / He, o2 = r.pow(t, e2);
    return ne(r, o2, t), o2;
  }
  function bn(n, t) {
    let r = n, e2 = (r.ORDER - _e) / Le, o2 = r.mul(t, ft), s = r.pow(o2, e2), c = r.mul(t, s), i = r.mul(r.mul(c, ft), s), f = r.mul(c, r.sub(i, r.ONE));
    return ne(r, f, t), f;
  }
  function pn(n) {
    let t = mt(n), r = Ne(n), e2 = r(t, t.neg(t.ONE)), o2 = r(t, e2), s = r(t, t.neg(e2)), c = (n + ln) / Ue;
    return ((i, f) => {
      let a = i, d = a.pow(f, c), h2 = a.mul(d, e2), v = a.mul(d, o2), p = a.mul(d, s), S = a.eql(a.sqr(h2), f), F = a.eql(a.sqr(v), f);
      d = a.cmov(d, h2, S), h2 = a.cmov(p, v, F);
      let R = a.eql(a.sqr(h2), f), T = a.cmov(d, h2, R);
      return ne(a, T, f), T;
    });
  }
  function Ne(n) {
    if (n < Te) throw new Error("sqrt is not defined for small field");
    let t = n - N, r = 0;
    for (; t % ft === V; ) t /= ft, r++;
    let e2 = ft, o2 = mt(n);
    for (; Oe(o2, e2) === 1; ) if (e2++ > 1e3) throw new Error("Cannot find square root: probably non-prime P");
    if (r === 1) return qe;
    let s = o2.pow(e2, t), c = (t + N) / ft;
    return function(f, a) {
      let d = f;
      if (d.is0(a)) return a;
      if (Oe(d, a) !== 1) throw new Error("Cannot find square root");
      let h2 = r, v = d.mul(d.ONE, s), p = d.pow(a, t), S = d.pow(a, c);
      for (; !d.eql(p, d.ONE); ) {
        if (d.is0(p)) return d.ZERO;
        let F = 1, R = d.sqr(p);
        for (; !d.eql(R, d.ONE); ) if (F++, R = d.sqr(R), F === h2) throw new Error("Cannot find square root");
        let T = N << BigInt(h2 - F - 1), L3 = d.pow(v, T);
        h2 = F, v = d.sqr(L3), p = d.mul(p, v), S = d.mul(S, L3);
      }
      return S;
    };
  }
  function xn(n) {
    return n % He === Te ? qe : n % Le === _e ? bn : n % Ue === hn ? pn(n) : Ne(n);
  }
  var mn = ["create", "isValid", "is0", "neg", "inv", "sqrt", "sqr", "eql", "add", "sub", "mul", "pow", "div", "addN", "subN", "mulN", "sqrN"];
  function re(n) {
    let t = { ORDER: "bigint", BYTES: "number", BITS: "number" }, r = mn.reduce((e2, o2) => (e2[o2] = "function", e2), t);
    if (ct(n, r), Et(n.BYTES, "BYTES"), Et(n.BITS, "BITS"), n.BYTES < 1 || n.BITS < 1) throw new Error("invalid field: expected BYTES/BITS > 0");
    if (n.ORDER <= N) throw new Error("invalid field: expected ORDER > 1, got " + n.ORDER);
    return n;
  }
  function gn(n, t, r) {
    let e2 = n;
    if (r < V) throw new Error("invalid exponent, negatives unsupported");
    if (r === V) return e2.ONE;
    if (r === N) return t;
    let o2 = e2.ONE, s = t;
    for (; r > V; ) r & N && (o2 = e2.mul(o2, s)), s = e2.sqr(s), r >>= N;
    return o2;
  }
  function Dt(n, t, r = false) {
    let e2 = n, o2 = new Array(t.length).fill(r ? e2.ZERO : void 0), s = t.reduce((i, f, a) => e2.is0(f) ? i : (o2[a] = i, e2.mul(i, f)), e2.ONE), c = e2.inv(s);
    return t.reduceRight((i, f, a) => e2.is0(f) ? i : (o2[a] = e2.mul(i, o2[a]), e2.mul(i, f)), c), o2;
  }
  function Oe(n, t) {
    let r = n, e2 = (r.ORDER - N) / ft, o2 = r.pow(t, e2), s = r.eql(o2, r.ONE), c = r.eql(o2, r.ZERO), i = r.eql(o2, r.neg(r.ONE));
    if (!s && !c && !i) throw new Error("invalid Legendre symbol result");
    return s ? 1 : c ? 0 : -1;
  }
  function yn(n, t) {
    if (t !== void 0 && Xt(t), n <= V) throw new Error("invalid n length: expected positive n, got " + n);
    if (t !== void 0 && t < 1) throw new Error("invalid n length: expected positive bit length, got " + t);
    let r = xt(n);
    if (t !== void 0 && t < r) throw new Error(`invalid n length: expected bit length (${r}) >= n.length (${t})`);
    let e2 = t !== void 0 ? t : r, o2 = Math.ceil(e2 / 8);
    return { nBitLength: e2, nByteLength: o2 };
  }
  var Ie = /* @__PURE__ */ new WeakMap();
  var Nt = class {
    ORDER;
    BITS;
    BYTES;
    isLE;
    ZERO = V;
    ONE = N;
    _lengths;
    _mod;
    constructor(t, r = {}) {
      if (t <= N) throw new Error("invalid field: expected ORDER > 1, got " + t);
      let e2;
      this.isLE = false, r != null && typeof r == "object" && (typeof r.BITS == "number" && (e2 = r.BITS), typeof r.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: r.sqrt, enumerable: true }), typeof r.isLE == "boolean" && (this.isLE = r.isLE), r.allowedLengths && (this._lengths = Object.freeze(r.allowedLengths.slice())), typeof r.modFromBytes == "boolean" && (this._mod = r.modFromBytes));
      let { nBitLength: o2, nByteLength: s } = yn(t, e2);
      if (s > 2048) throw new Error("invalid field: expected ORDER of <= 2048 bytes");
      this.ORDER = t, this.BITS = o2, this.BYTES = s, Object.freeze(this);
    }
    create(t) {
      return $(t, this.ORDER);
    }
    isValid(t) {
      if (typeof t != "bigint") throw new TypeError("invalid field element: expected bigint, got " + typeof t);
      return V <= t && t < this.ORDER;
    }
    is0(t) {
      return t === V;
    }
    isValidNot0(t) {
      return !this.is0(t) && this.isValid(t);
    }
    isOdd(t) {
      return (t & N) === N;
    }
    neg(t) {
      return $(-t, this.ORDER);
    }
    eql(t, r) {
      return t === r;
    }
    sqr(t) {
      return $(t * t, this.ORDER);
    }
    add(t, r) {
      return $(t + r, this.ORDER);
    }
    sub(t, r) {
      return $(t - r, this.ORDER);
    }
    mul(t, r) {
      return $(t * r, this.ORDER);
    }
    pow(t, r) {
      return gn(this, t, r);
    }
    div(t, r) {
      return $(t * Fe(r, this.ORDER), this.ORDER);
    }
    sqrN(t) {
      return t * t;
    }
    addN(t, r) {
      return t + r;
    }
    subN(t, r) {
      return t - r;
    }
    mulN(t, r) {
      return t * r;
    }
    inv(t) {
      return Fe(t, this.ORDER);
    }
    sqrt(t) {
      let r = Ie.get(this);
      return r || Ie.set(this, r = xn(this.ORDER)), r(this, t);
    }
    toBytes(t) {
      return this.isLE ? te(t, this.BYTES) : qt(t, this.BYTES);
    }
    fromBytes(t, r = false) {
      D(t);
      let { _lengths: e2, BYTES: o2, isLE: s, ORDER: c, _mod: i } = this;
      if (e2) {
        if (t.length < 1 || !e2.includes(t.length) || t.length > o2) throw new Error("Field.fromBytes: expected " + e2 + " bytes, got " + t.length);
        let a = new Uint8Array(o2);
        a.set(t, s ? 0 : a.length - t.length), t = a;
      }
      if (t.length !== o2) throw new Error("Field.fromBytes: expected " + o2 + " bytes, got " + t.length);
      let f = s ? Jt(t) : pt(t);
      if (i && (f = $(f, c)), !r && !this.isValid(f)) throw new Error("invalid field element: outside of range 0..ORDER");
      return f;
    }
    invertBatch(t) {
      return Dt(this, t);
    }
    cmov(t, r, e2) {
      return it(e2, "condition"), e2 ? r : t;
    }
  };
  Object.freeze(Nt.prototype);
  function mt(n, t = {}) {
    return new Nt(n, t);
  }
  function De(n) {
    if (typeof n != "bigint") throw new Error("field order must be bigint");
    if (n <= N) throw new Error("field order must be greater than 1");
    let t = xt(n - N);
    return Math.ceil(t / 8);
  }
  function oe(n) {
    let t = De(n);
    return t + Math.ceil(t / 2);
  }
  function se(n, t, r = false) {
    D(n);
    let e2 = n.length, o2 = De(t), s = Math.max(oe(t), 16);
    if (e2 < s || e2 > 1024) throw new Error("expected " + s + "-1024 bytes of input, got " + e2);
    let c = r ? Jt(n) : pt(n), i = $(c, t - N) + N;
    return r ? te(i, o2) : qt(i, o2);
  }
  var gt = BigInt(0);
  var at = BigInt(1);
  function St(n, t) {
    let r = t.negate();
    return n ? r : t;
  }
  function ae(n, t) {
    let r = Dt(n.Fp, t.map((e2) => e2.Z));
    return t.map((e2, o2) => n.fromAffine(e2.toAffine(r[o2])));
  }
  function Ve(n, t) {
    if (!Number.isSafeInteger(n) || n <= 0 || n > t) throw new Error("invalid window size, expected [1.." + t + "], got W=" + n);
  }
  function ie(n, t) {
    Ve(n, t);
    let r = Math.ceil(t / n) + 1, e2 = 2 ** (n - 1), o2 = 2 ** n, s = vt(n), c = BigInt(n);
    return { windows: r, windowSize: e2, mask: s, maxNumber: o2, shiftBy: c };
  }
  function Ce(n, t, r) {
    let { windowSize: e2, mask: o2, maxNumber: s, shiftBy: c } = r, i = Number(n & o2), f = n >> c;
    i > e2 && (i -= s, f += at);
    let a = t * e2, d = a + Math.abs(i) - 1, h2 = i === 0, v = i < 0, p = t % 2 !== 0;
    return { nextN: f, offset: d, isZero: h2, isNeg: v, isNegF: p, offsetF: a };
  }
  var ce = /* @__PURE__ */ new WeakMap();
  var Ze = /* @__PURE__ */ new WeakMap();
  function fe(n) {
    return Ze.get(n) || 1;
  }
  function je(n) {
    if (n !== gt) throw new Error("invalid wNAF");
  }
  var Ct = class {
    BASE;
    ZERO;
    Fn;
    bits;
    constructor(t, r) {
      this.BASE = t.BASE, this.ZERO = t.ZERO, this.Fn = t.Fn, this.bits = r;
    }
    _unsafeLadder(t, r, e2 = this.ZERO) {
      let o2 = t;
      for (; r > gt; ) r & at && (e2 = e2.add(o2)), o2 = o2.double(), r >>= at;
      return e2;
    }
    precomputeWindow(t, r) {
      let { windows: e2, windowSize: o2 } = ie(r, this.bits), s = [], c = t, i = c;
      for (let f = 0; f < e2; f++) {
        i = c, s.push(i);
        for (let a = 1; a < o2; a++) i = i.add(c), s.push(i);
        c = i.double();
      }
      return s;
    }
    wNAF(t, r, e2) {
      if (!this.Fn.isValid(e2)) throw new Error("invalid scalar");
      let o2 = this.ZERO, s = this.BASE, c = ie(t, this.bits);
      for (let i = 0; i < c.windows; i++) {
        let { nextN: f, offset: a, isZero: d, isNeg: h2, isNegF: v, offsetF: p } = Ce(e2, i, c);
        e2 = f, d ? s = s.add(St(v, r[p])) : o2 = o2.add(St(h2, r[a]));
      }
      return je(e2), { p: o2, f: s };
    }
    wNAFUnsafe(t, r, e2, o2 = this.ZERO) {
      let s = ie(t, this.bits);
      for (let c = 0; c < s.windows && e2 !== gt; c++) {
        let { nextN: i, offset: f, isZero: a, isNeg: d } = Ce(e2, c, s);
        if (e2 = i, !a) {
          let h2 = r[f];
          o2 = o2.add(d ? h2.negate() : h2);
        }
      }
      return je(e2), o2;
    }
    getPrecomputes(t, r, e2) {
      let o2 = ce.get(r);
      return o2 || (o2 = this.precomputeWindow(r, t), t !== 1 && (typeof e2 == "function" && (o2 = e2(o2)), ce.set(r, o2))), o2;
    }
    cached(t, r, e2) {
      let o2 = fe(t);
      return this.wNAF(o2, this.getPrecomputes(o2, t, e2), r);
    }
    unsafe(t, r, e2, o2) {
      let s = fe(t);
      return s === 1 ? this._unsafeLadder(t, r, o2) : this.wNAFUnsafe(s, this.getPrecomputes(s, t, e2), r, o2);
    }
    createCache(t, r) {
      Ve(r, this.bits), Ze.set(t, r), ce.delete(t);
    }
    hasCache(t) {
      return fe(t) !== 1;
    }
  };
  function Me(n, t, r, e2) {
    let o2 = t, s = n.ZERO, c = n.ZERO;
    for (; r > gt || e2 > gt; ) r & at && (s = s.add(o2)), e2 & at && (c = c.add(o2)), o2 = o2.double(), r >>= at, e2 >>= at;
    return { p1: s, p2: c };
  }
  function ke(n, t, r) {
    if (t) {
      if (t.ORDER !== n) throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
      return re(t), t;
    } else return mt(n, { isLE: r });
  }
  function Ke(n, t, r = {}, e2) {
    if (e2 === void 0 && (e2 = n === "edwards"), !t || typeof t != "object") throw new Error(`expected valid ${n} CURVE object`);
    for (let f of ["p", "n", "h"]) {
      let a = t[f];
      if (!(typeof a == "bigint" && a > gt)) throw new Error(`CURVE.${f} must be positive bigint`);
    }
    let o2 = ke(t.p, r.Fp, e2), s = ke(t.n, r.Fn, e2), i = ["Gx", "Gy", "a", n === "weierstrass" ? "b" : "d"];
    for (let f of i) if (!o2.isValid(t[f])) throw new Error(`CURVE.${f} must be valid field element of CURVE.Fp`);
    return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: o2, Fn: s };
  }
  function Ye(n, t) {
    return function(e2) {
      let o2 = n(e2);
      return { secretKey: o2, publicKey: t(o2) };
    };
  }
  var jt = class {
    oHash;
    iHash;
    blockLen;
    outputLen;
    canXOF = false;
    finished = false;
    destroyed = false;
    constructor(t, r) {
      if (At(t), W(r, void 0, "key"), this.iHash = t.create(), typeof this.iHash.update != "function") throw new Error("Expected instance of class which extends utils.Hash");
      this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
      let e2 = this.blockLen, o2 = new Uint8Array(e2);
      o2.set(r.length > e2 ? t.create().update(r).digest() : r);
      for (let s = 0; s < o2.length; s++) o2[s] ^= 54;
      this.iHash.update(o2), this.oHash = t.create();
      for (let s = 0; s < o2.length; s++) o2[s] ^= 106;
      this.oHash.update(o2), P(o2);
    }
    update(t) {
      return ht(this), this.iHash.update(t), this;
    }
    digestInto(t) {
      ht(this), Ft(t, this), this.finished = true;
      let r = t.subarray(0, this.outputLen);
      this.iHash.digestInto(r), this.oHash.update(r), this.oHash.digestInto(r), this.destroy();
    }
    digest() {
      let t = new Uint8Array(this.oHash.outputLen);
      return this.digestInto(t), t;
    }
    _cloneInto(t) {
      t ||= Object.create(Object.getPrototypeOf(this), {});
      let { oHash: r, iHash: e2, finished: o2, destroyed: s, blockLen: c, outputLen: i } = this;
      return t = t, t.finished = o2, t.destroyed = s, t.blockLen = c, t.outputLen = i, t.oHash = r._cloneInto(t.oHash), t.iHash = e2._cloneInto(t.iHash), t;
    }
    clone() {
      return this._cloneInto();
    }
    destroy() {
      this.destroyed = true, this.oHash.destroy(), this.iHash.destroy();
    }
  };
  var ze = (() => {
    let n = ((t, r, e2) => new jt(t, r).update(e2).digest());
    return n.create = (t, r) => new jt(t, r), n;
  })();
  var Ge = (n, t) => (n + (n >= 0 ? t : -t) / $e) / t;
  function wn(n, t, r) {
    ee("scalar", n, Q, r);
    let [[e2, o2], [s, c]] = t, i = Ge(c * n, r), f = Ge(-o2 * n, r), a = n - i * e2 - f * s, d = -i * o2 - f * c, h2 = a < Q, v = d < Q;
    h2 && (a = -a), v && (d = -d);
    let p = vt(Math.ceil(xt(r) / 2)) + st;
    if (a < Q || a >= p || d < Q || d >= p) throw new Error("splitScalar (endomorphism): failed for k");
    return { k1neg: h2, k1: a, k2neg: v, k2: d };
  }
  function de(n) {
    if (!["compact", "recovered", "der"].includes(n)) throw new Error('Signature format must be "compact", "recovered", or "der"');
    return n;
  }
  function ue(n, t) {
    ct(n);
    let r = {};
    for (let e2 of Object.keys(t)) r[e2] = n[e2] === void 0 ? t[e2] : n[e2];
    return it(r.lowS, "lowS"), it(r.prehash, "prehash"), r.format !== void 0 && de(r.format), r;
  }
  var le = class extends Error {
    constructor(t = "") {
      super(t);
    }
  };
  var X = { Err: le, _tlv: { encode: (n, t) => {
    let { Err: r } = X;
    if (Et(n, "tag"), n < 0 || n > 255) throw new r("tlv.encode: wrong tag");
    if (typeof t != "string") throw new TypeError('"data" expected string, got type=' + typeof t);
    if (t.length & 1) throw new r("tlv.encode: unpadded data");
    let e2 = t.length / 2, o2 = Bt(e2);
    if (o2.length / 2 & 128) throw new r("tlv.encode: long form length too big");
    let s = e2 > 127 ? Bt(o2.length / 2 | 128) : "";
    return Bt(n) + s + o2 + t;
  }, decode(n, t) {
    let { Err: r } = X;
    t = D(t, void 0, "DER data");
    let e2 = 0;
    if (n < 0 || n > 255) throw new r("tlv.encode: wrong tag");
    if (t.length < 2 || t[e2++] !== n) throw new r("tlv.decode: wrong tlv");
    let o2 = t[e2++], s = !!(o2 & 128), c = 0;
    if (!s) c = o2;
    else {
      let f = o2 & 127;
      if (!f) throw new r("tlv.decode(long): indefinite length not supported");
      if (f > 4) throw new r("tlv.decode(long): byte length is too big");
      let a = t.subarray(e2, e2 + f);
      if (a.length !== f) throw new r("tlv.decode: length bytes not complete");
      if (a[0] === 0) throw new r("tlv.decode(long): zero leftmost byte");
      for (let d of a) c = c << 8 | d;
      if (e2 += f, c < 128) throw new r("tlv.decode(long): not minimal encoding");
    }
    let i = t.subarray(e2, e2 + c);
    if (i.length !== c) throw new r("tlv.decode: wrong value length");
    return { v: i, l: t.subarray(e2 + c) };
  } }, _int: { encode(n) {
    let { Err: t } = X;
    if (Ut(n), n < Q) throw new t("integer: negative integers are not allowed");
    let r = Bt(n);
    if (Number.parseInt(r[0], 16) & 8 && (r = "00" + r), r.length & 1) throw new t("unexpected DER parsing assertion: unpadded hex");
    return r;
  }, decode(n) {
    let { Err: t } = X;
    if (n.length < 1) throw new t("invalid signature integer: empty");
    if (n[0] & 128) throw new t("invalid signature integer: negative");
    if (n.length > 1 && n[0] === 0 && !(n[1] & 128)) throw new t("invalid signature integer: unnecessary leading zero");
    return pt(n);
  } }, toSig(n) {
    let { Err: t, _int: r, _tlv: e2 } = X, o2 = D(n, void 0, "signature"), { v: s, l: c } = e2.decode(48, o2);
    if (c.length) throw new t("invalid signature: left bytes after parsing");
    let { v: i, l: f } = e2.decode(2, s), { v: a, l: d } = e2.decode(2, f);
    if (d.length) throw new t("invalid signature: left bytes after parsing");
    return { r: r.decode(i), s: r.decode(a) };
  }, hexFromSig(n) {
    let { _tlv: t, _int: r } = X, e2 = t.encode(2, r.encode(n.r)), o2 = t.encode(2, r.encode(n.s)), s = e2 + o2;
    return t.encode(48, s);
  } };
  Object.freeze(X._tlv);
  Object.freeze(X._int);
  Object.freeze(X);
  var Q = BigInt(0);
  var st = BigInt(1);
  var $e = BigInt(2);
  var kt = BigInt(3);
  var En = BigInt(4);
  function Xe(n, t = {}) {
    let r = Ke("weierstrass", n, t), e2 = r.Fp, o2 = r.Fn, s = r.CURVE, { h: c, n: i } = s;
    ct(t, {}, { allowInfinityPoint: "boolean", clearCofactor: "function", isTorsionFree: "function", fromBytes: "function", toBytes: "function", endo: "object" });
    let { endo: f, allowInfinityPoint: a } = t;
    if (f && (!e2.is0(s.a) || typeof f.beta != "bigint" || !Array.isArray(f.basises))) throw new Error('invalid endo: expected "beta": bigint and "basises": array');
    let d = Pe(e2, o2);
    function h2() {
      if (!e2.isOdd) throw new Error("compression is not supported: Field does not have .isOdd()");
    }
    function v(U, l, y) {
      if (a && l.is0()) return Uint8Array.of(0);
      let { x: E, y: b } = l.toAffine(), u = e2.toBytes(E);
      if (it(y, "isCompressed"), y) {
        h2();
        let x = !e2.isOdd(b);
        return nt(We(x), u);
      } else return nt(Uint8Array.of(4), u, e2.toBytes(b));
    }
    function p(U) {
      D(U, void 0, "Point");
      let { publicKey: l, publicKeyUncompressed: y } = d, E = U.length, b = U[0], u = U.subarray(1);
      if (a && E === 1 && b === 0) return { x: e2.ZERO, y: e2.ZERO };
      if (E === l && (b === 2 || b === 3)) {
        let x = e2.fromBytes(u);
        if (!e2.isValid(x)) throw new Error("bad point: is not on curve, wrong x");
        let g = R(x), m;
        try {
          m = e2.sqrt(g);
        } catch (_) {
          let I2 = _ instanceof Error ? ": " + _.message : "";
          throw new Error("bad point: is not on curve, sqrt error" + I2);
        }
        h2();
        let w = e2.isOdd(m);
        return (b & 1) === 1 !== w && (m = e2.neg(m)), { x, y: m };
      } else if (E === y && b === 4) {
        let x = e2.BYTES, g = e2.fromBytes(u.subarray(0, x)), m = e2.fromBytes(u.subarray(x, x * 2));
        if (!T(g, m)) throw new Error("bad point: is not on curve");
        return { x: g, y: m };
      } else throw new Error(`bad point: got length ${E}, expected compressed=${l} or uncompressed=${y}`);
    }
    let S = t.toBytes === void 0 ? v : t.toBytes, F = t.fromBytes === void 0 ? p : t.fromBytes;
    function R(U) {
      let l = e2.sqr(U), y = e2.mul(l, U);
      return e2.add(e2.add(y, e2.mul(U, s.a)), s.b);
    }
    function T(U, l) {
      let y = e2.sqr(l), E = R(U);
      return e2.eql(y, E);
    }
    if (!T(s.Gx, s.Gy)) throw new Error("bad curve params: generator point");
    let L3 = e2.mul(e2.pow(s.a, kt), En), z = e2.mul(e2.sqr(s.b), BigInt(27));
    if (e2.is0(e2.add(L3, z))) throw new Error("bad curve params: a or b");
    function K(U, l, y = false) {
      if (!e2.isValid(l) || y && e2.is0(l)) throw new Error(`bad point coordinate ${U}`);
      return l;
    }
    function H(U) {
      if (!(U instanceof O)) throw new Error("Weierstrass Point expected");
    }
    function Y(U) {
      if (!f || !f.basises) throw new Error("no endo");
      return wn(U, f.basises, o2.ORDER);
    }
    function ut(U, l, y, E, b) {
      return y = new O(e2.mul(y.X, U), y.Y, y.Z), l = St(E, l), y = St(b, y), l.add(y);
    }
    class O {
      static BASE = new O(s.Gx, s.Gy, e2.ONE);
      static ZERO = new O(e2.ZERO, e2.ONE, e2.ZERO);
      static Fp = e2;
      static Fn = o2;
      X;
      Y;
      Z;
      constructor(l, y, E) {
        this.X = K("x", l), this.Y = K("y", y, true), this.Z = K("z", E), Object.freeze(this);
      }
      static CURVE() {
        return s;
      }
      static fromAffine(l) {
        let { x: y, y: E } = l || {};
        if (!l || !e2.isValid(y) || !e2.isValid(E)) throw new Error("invalid affine point");
        if (l instanceof O) throw new Error("projective point not allowed");
        return e2.is0(y) && e2.is0(E) ? O.ZERO : new O(y, E, e2.ONE);
      }
      static fromBytes(l) {
        let y = O.fromAffine(F(D(l, void 0, "point")));
        return y.assertValidity(), y;
      }
      static fromHex(l) {
        return O.fromBytes(Lt(l));
      }
      get x() {
        return this.toAffine().x;
      }
      get y() {
        return this.toAffine().y;
      }
      precompute(l = 8, y = true) {
        return J.createCache(this, l), y || this.multiply(kt), this;
      }
      assertValidity() {
        let l = this;
        if (l.is0()) {
          if (t.allowInfinityPoint && e2.is0(l.X) && e2.eql(l.Y, e2.ONE) && e2.is0(l.Z)) return;
          throw new Error("bad point: ZERO");
        }
        let { x: y, y: E } = l.toAffine();
        if (!e2.isValid(y) || !e2.isValid(E)) throw new Error("bad point: x or y not field elements");
        if (!T(y, E)) throw new Error("bad point: equation left != right");
        if (!l.isTorsionFree()) throw new Error("bad point: not in prime-order subgroup");
      }
      hasEvenY() {
        let { y: l } = this.toAffine();
        if (!e2.isOdd) throw new Error("Field doesn't support isOdd");
        return !e2.isOdd(l);
      }
      equals(l) {
        H(l);
        let { X: y, Y: E, Z: b } = this, { X: u, Y: x, Z: g } = l, m = e2.eql(e2.mul(y, g), e2.mul(u, b)), w = e2.eql(e2.mul(E, g), e2.mul(x, b));
        return m && w;
      }
      negate() {
        return new O(this.X, e2.neg(this.Y), this.Z);
      }
      double() {
        let { a: l, b: y } = s, E = e2.mul(y, kt), { X: b, Y: u, Z: x } = this, g = e2.ZERO, m = e2.ZERO, w = e2.ZERO, B = e2.mul(b, b), _ = e2.mul(u, u), I2 = e2.mul(x, x), A = e2.mul(b, u);
        return A = e2.add(A, A), w = e2.mul(b, x), w = e2.add(w, w), g = e2.mul(l, w), m = e2.mul(E, I2), m = e2.add(g, m), g = e2.sub(_, m), m = e2.add(_, m), m = e2.mul(g, m), g = e2.mul(A, g), w = e2.mul(E, w), I2 = e2.mul(l, I2), A = e2.sub(B, I2), A = e2.mul(l, A), A = e2.add(A, w), w = e2.add(B, B), B = e2.add(w, B), B = e2.add(B, I2), B = e2.mul(B, A), m = e2.add(m, B), I2 = e2.mul(u, x), I2 = e2.add(I2, I2), B = e2.mul(I2, A), g = e2.sub(g, B), w = e2.mul(I2, _), w = e2.add(w, w), w = e2.add(w, w), new O(g, m, w);
      }
      add(l) {
        H(l);
        let { X: y, Y: E, Z: b } = this, { X: u, Y: x, Z: g } = l, m = e2.ZERO, w = e2.ZERO, B = e2.ZERO, _ = s.a, I2 = e2.mul(s.b, kt), A = e2.mul(y, u), C2 = e2.mul(E, x), j = e2.mul(b, g), k = e2.add(y, E), q = e2.add(u, x);
        k = e2.mul(k, q), q = e2.add(A, C2), k = e2.sub(k, q), q = e2.add(y, b);
        let Z = e2.add(u, g);
        return q = e2.mul(q, Z), Z = e2.add(A, j), q = e2.sub(q, Z), Z = e2.add(E, b), m = e2.add(x, g), Z = e2.mul(Z, m), m = e2.add(C2, j), Z = e2.sub(Z, m), B = e2.mul(_, q), m = e2.mul(I2, j), B = e2.add(m, B), m = e2.sub(C2, B), B = e2.add(C2, B), w = e2.mul(m, B), C2 = e2.add(A, A), C2 = e2.add(C2, A), j = e2.mul(_, j), q = e2.mul(I2, q), C2 = e2.add(C2, j), j = e2.sub(A, j), j = e2.mul(_, j), q = e2.add(q, j), A = e2.mul(C2, q), w = e2.add(w, A), A = e2.mul(Z, q), m = e2.mul(k, m), m = e2.sub(m, A), A = e2.mul(k, C2), B = e2.mul(Z, B), B = e2.add(B, A), new O(m, w, B);
      }
      subtract(l) {
        return H(l), this.add(l.negate());
      }
      is0() {
        return this.equals(O.ZERO);
      }
      multiply(l) {
        let { endo: y } = t;
        if (!o2.isValidNot0(l)) throw new RangeError("invalid scalar: out of range");
        let E, b, u = (x) => J.cached(this, x, (g) => ae(O, g));
        if (y) {
          let { k1neg: x, k1: g, k2neg: m, k2: w } = Y(l), { p: B, f: _ } = u(g), { p: I2, f: A } = u(w);
          b = _.add(A), E = ut(y.beta, B, I2, x, m);
        } else {
          let { p: x, f: g } = u(l);
          E = x, b = g;
        }
        return ae(O, [E, b])[0];
      }
      multiplyUnsafe(l) {
        let { endo: y } = t, E = this, b = l;
        if (!o2.isValid(b)) throw new RangeError("invalid scalar: out of range");
        if (b === Q || E.is0()) return O.ZERO;
        if (b === st) return E;
        if (J.hasCache(this)) return this.multiply(b);
        if (y) {
          let { k1neg: u, k1: x, k2neg: g, k2: m } = Y(b), { p1: w, p2: B } = Me(O, E, x, m);
          return ut(y.beta, w, B, u, g);
        } else return J.unsafe(E, b);
      }
      toAffine(l) {
        let y = this, E = l, { X: b, Y: u, Z: x } = y;
        if (e2.eql(x, e2.ONE)) return { x: b, y: u };
        let g = y.is0();
        E == null && (E = g ? e2.ONE : e2.inv(x));
        let m = e2.mul(b, E), w = e2.mul(u, E), B = e2.mul(x, E);
        if (g) return { x: e2.ZERO, y: e2.ZERO };
        if (!e2.eql(B, e2.ONE)) throw new Error("invZ was invalid");
        return { x: m, y: w };
      }
      isTorsionFree() {
        let { isTorsionFree: l } = t;
        return c === st ? true : l ? l(O, this) : J.unsafe(this, i).is0();
      }
      clearCofactor() {
        let { clearCofactor: l } = t;
        return c === st ? this : l ? l(O, this) : this.multiplyUnsafe(c);
      }
      isSmallOrder() {
        return c === st ? this.is0() : this.clearCofactor().is0();
      }
      toBytes(l = true) {
        return it(l, "isCompressed"), this.assertValidity(), S(O, this, l);
      }
      toHex(l = true) {
        return Wt(this.toBytes(l));
      }
      toString() {
        return `<Point ${this.is0() ? "ZERO" : this.toHex()}>`;
      }
    }
    let dt = o2.BITS, J = new Ct(O, t.endo ? Math.ceil(dt / 2) : dt);
    return dt >= 8 && O.BASE.precompute(8), Object.freeze(O.prototype), Object.freeze(O), O;
  }
  function We(n) {
    return Uint8Array.of(n ? 2 : 3);
  }
  function Pe(n, t) {
    return { secretKey: t.BYTES, publicKey: 1 + n.BYTES, publicKeyUncompressed: 1 + 2 * n.BYTES, publicKeyHasPrefix: true, signature: 2 * t.BYTES };
  }
  function Bn(n, t = {}) {
    let { Fn: r } = n, e2 = t.randomBytes === void 0 ? Qt : t.randomBytes, o2 = Object.assign(Pe(n.Fp, r), { seed: Math.max(oe(r.ORDER), 16) });
    function s(p) {
      try {
        let S = r.fromBytes(p);
        return r.isValidNot0(S);
      } catch {
        return false;
      }
    }
    function c(p, S) {
      let { publicKey: F, publicKeyUncompressed: R } = o2;
      try {
        let T = p.length;
        return S === true && T !== F || S === false && T !== R ? false : !!n.fromBytes(p);
      } catch {
        return false;
      }
    }
    function i(p) {
      return p = p === void 0 ? e2(o2.seed) : p, se(D(p, o2.seed, "seed"), r.ORDER);
    }
    function f(p, S = true) {
      return n.BASE.multiply(r.fromBytes(p)).toBytes(S);
    }
    function a(p) {
      let { secretKey: S, publicKey: F, publicKeyUncompressed: R } = o2, T = r._lengths;
      if (!Pt(p)) return;
      let L3 = D(p, void 0, "key").length, z = L3 === F || L3 === R, K = L3 === S || !!T?.includes(L3);
      if (!(z && K)) return z;
    }
    function d(p, S, F = true) {
      if (a(p) === true) throw new Error("first arg must be private key");
      if (a(S) === false) throw new Error("second arg must be public key");
      let R = r.fromBytes(p);
      return n.fromBytes(S).multiply(R).toBytes(F);
    }
    let h2 = { isValidSecretKey: s, isValidPublicKey: c, randomSecretKey: i }, v = Ye(i, f);
    return Object.freeze(h2), Object.freeze(o2), Object.freeze({ getPublicKey: f, getSharedSecret: d, keygen: v, Point: n, utils: h2, lengths: o2 });
  }
  function Qe(n, t, r = {}) {
    let e2 = t;
    At(e2), ct(r, {}, { hmac: "function", lowS: "boolean", randomBytes: "function", bits2int: "function", bits2int_modN: "function" }), r = Object.assign({}, r);
    let o2 = r.randomBytes === void 0 ? Qt : r.randomBytes, s = r.hmac === void 0 ? (b, u) => ze(e2, b, u) : r.hmac, { Fp: c, Fn: i } = n, { ORDER: f, BITS: a } = i, { keygen: d, getPublicKey: h2, getSharedSecret: v, utils: p, lengths: S } = Bn(n, r), F = { prehash: true, lowS: typeof r.lowS == "boolean" ? r.lowS : true, format: "compact", extraEntropy: false }, R = f * $e + st < c.ORDER;
    function T(b) {
      let u = f >> st;
      return b > u;
    }
    function L3(b, u) {
      if (!i.isValidNot0(u)) throw new Error(`invalid signature ${b}: out of range 1..Point.Fn.ORDER`);
      return u;
    }
    function z() {
      if (R) throw new Error('"recovered" sig type is not supported for cofactor >2 curves');
    }
    function K(b, u) {
      de(u);
      let x = S.signature, g = u === "compact" ? x : u === "recovered" ? x + 1 : void 0;
      return D(b, g);
    }
    class H {
      r;
      s;
      recovery;
      constructor(u, x, g) {
        if (this.r = L3("r", u), this.s = L3("s", x), g != null) {
          if (z(), ![0, 1, 2, 3].includes(g)) throw new Error("invalid recovery id");
          this.recovery = g;
        }
        Object.freeze(this);
      }
      static fromBytes(u, x = F.format) {
        K(u, x);
        let g;
        if (x === "der") {
          let { r: _, s: I2 } = X.toSig(D(u));
          return new H(_, I2);
        }
        x === "recovered" && (g = u[0], x = "compact", u = u.subarray(1));
        let m = S.signature / 2, w = u.subarray(0, m), B = u.subarray(m, m * 2);
        return new H(i.fromBytes(w), i.fromBytes(B), g);
      }
      static fromHex(u, x) {
        return this.fromBytes(Lt(u), x);
      }
      assertRecovery() {
        let { recovery: u } = this;
        if (u == null) throw new Error("invalid recovery id: must be present");
        return u;
      }
      addRecoveryBit(u) {
        return new H(this.r, this.s, u);
      }
      recoverPublicKey(u) {
        let { r: x, s: g } = this, m = this.assertRecovery(), w = m === 2 || m === 3 ? x + f : x;
        if (!c.isValid(w)) throw new Error("invalid recovery id: sig.r+curve.n != R.x");
        let B = c.toBytes(w), _ = n.fromBytes(nt(We((m & 1) === 0), B)), I2 = i.inv(w), A = ut(D(u, void 0, "msgHash")), C2 = i.create(-A * I2), j = i.create(g * I2), k = n.BASE.multiplyUnsafe(C2).add(_.multiplyUnsafe(j));
        if (k.is0()) throw new Error("invalid recovery: point at infinify");
        return k.assertValidity(), k;
      }
      hasHighS() {
        return T(this.s);
      }
      toBytes(u = F.format) {
        if (de(u), u === "der") return Lt(X.hexFromSig(this));
        let { r: x, s: g } = this, m = i.toBytes(x), w = i.toBytes(g);
        return u === "recovered" ? (z(), nt(Uint8Array.of(this.assertRecovery()), m, w)) : nt(m, w);
      }
      toHex(u) {
        return Wt(this.toBytes(u));
      }
    }
    Object.freeze(H.prototype), Object.freeze(H);
    let Y = r.bits2int === void 0 ? function(u) {
      if (u.length > 8192) throw new Error("input is too large");
      let x = pt(u), g = u.length * 8 - a;
      return g > 0 ? x >> BigInt(g) : x;
    } : r.bits2int, ut = r.bits2int_modN === void 0 ? function(u) {
      return i.create(Y(u));
    } : r.bits2int_modN, O = vt(a);
    function dt(b) {
      return ee("num < 2^" + a, b, Q, O), i.toBytes(b);
    }
    function J(b, u) {
      return D(b, void 0, "message"), u ? D(e2(b), void 0, "prehashed message") : b;
    }
    function U(b, u, x) {
      let { lowS: g, prehash: m, extraEntropy: w } = ue(x, F);
      b = J(b, m);
      let B = ut(b), _ = i.fromBytes(u);
      if (!i.isValidNot0(_)) throw new Error("invalid private key");
      let I2 = [dt(_), dt(B)];
      if (w != null && w !== false) {
        let k = w === true ? o2(S.secretKey) : w;
        I2.push(D(k, void 0, "extraEntropy"));
      }
      let A = nt(...I2), C2 = B;
      function j(k) {
        let q = Y(k);
        if (!i.isValidNot0(q)) return;
        let Z = i.inv(q), lt = n.BASE.multiply(q).toAffine(), yt = i.create(lt.x);
        if (yt === Q) return;
        let Rt = i.create(Z * i.create(C2 + yt * _));
        if (Rt === Q) return;
        let me = (lt.x === yt ? 0 : 2) | Number(lt.y & st), ge = Rt;
        return g && T(Rt) && (ge = i.neg(Rt), me ^= 1), new H(yt, ge, R ? void 0 : me);
      }
      return { seed: A, k2sig: j };
    }
    function l(b, u, x = {}) {
      let { seed: g, k2sig: m } = U(b, u, x);
      return Ae(e2.outputLen, i.BYTES, s)(g, m).toBytes(x.format);
    }
    function y(b, u, x, g = {}) {
      let { lowS: m, prehash: w, format: B } = ue(g, F);
      if (x = D(x, void 0, "publicKey"), u = J(u, w), !Pt(b)) {
        let _ = b instanceof H ? ", use sig.toBytes()" : "";
        throw new Error("verify expects Uint8Array signature" + _);
      }
      K(b, B);
      try {
        let _ = H.fromBytes(b, B), I2 = n.fromBytes(x);
        if (m && _.hasHighS()) return false;
        let { r: A, s: C2 } = _, j = ut(u), k = i.inv(C2), q = i.create(j * k), Z = i.create(A * k), lt = n.BASE.multiplyUnsafe(q).add(I2.multiplyUnsafe(Z));
        return lt.is0() ? false : i.create(lt.x) === A;
      } catch {
        return false;
      }
    }
    function E(b, u, x = {}) {
      let { prehash: g } = ue(x, F);
      return u = J(u, g), H.fromBytes(b, "recovered").recoverPublicKey(u).toBytes();
    }
    return Object.freeze({ keygen: d, getPublicKey: h2, getSharedSecret: v, utils: p, lengths: S, Point: n, sign: l, verify: y, recoverPublicKey: E, Signature: H, hash: e2 });
  }
  var be = { p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"), n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"), h: BigInt(1), a: BigInt(0), b: BigInt(7), Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"), Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8") };
  var vn = { beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"), basises: [[BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")], [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]] };
  var Je = BigInt(2);
  function Sn(n) {
    let t = be.p, r = BigInt(3), e2 = BigInt(6), o2 = BigInt(11), s = BigInt(22), c = BigInt(23), i = BigInt(44), f = BigInt(88), a = n * n * n % t, d = a * a * n % t, h2 = M(d, r, t) * d % t, v = M(h2, r, t) * d % t, p = M(v, Je, t) * a % t, S = M(p, o2, t) * p % t, F = M(S, s, t) * S % t, R = M(F, i, t) * F % t, T = M(R, f, t) * R % t, L3 = M(T, i, t) * F % t, z = M(L3, r, t) * d % t, K = M(z, c, t) * S % t, H = M(K, e2, t) * a % t, Y = M(H, Je, t);
    if (!he.eql(he.sqr(Y), n)) throw new Error("Cannot find square root");
    return Y;
  }
  var he = mt(be.p, { sqrt: Sn });
  var Rn = Xe(be, { Fp: he, endo: vn });
  var pe = Qe(Rn, Se);
  var An = Uint8Array.from([7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8]);
  var en = Uint8Array.from(new Array(16).fill(0).map((n, t) => t));
  var Fn = en.map((n) => (9 * n + 5) % 16);
  var nn = (() => {
    let r = [[en], [Fn]];
    for (let e2 = 0; e2 < 4; e2++) for (let o2 of r) o2.push(o2[e2].map((s) => An[s]));
    return r;
  })();
  var rn = nn[0];
  var on = nn[1];
  var sn = [[11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8], [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7], [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9], [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6], [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]].map((n) => Uint8Array.from(n));
  var On = rn.map((n, t) => n.map((r) => sn[t][r]));
  var In = on.map((n, t) => n.map((r) => sn[t][r]));
  var Tn = Uint32Array.from([0, 1518500249, 1859775393, 2400959708, 2840853838]);
  var Hn = Uint32Array.from([1352829926, 1548603684, 1836072691, 2053994217, 0]);
  function tn(n, t, r, e2) {
    return n === 0 ? t ^ r ^ e2 : n === 1 ? t & r | ~t & e2 : n === 2 ? (t | ~r) ^ e2 : n === 3 ? t & e2 | r & ~e2 : t ^ (r | ~e2);
  }
  var Vt = new Uint32Array(16);
  var xe = class extends bt {
    h0 = 1732584193;
    h1 = -271733879;
    h2 = -1732584194;
    h3 = 271733878;
    h4 = -1009589776;
    constructor() {
      super(64, 20, 8, true);
    }
    get() {
      let { h0: t, h1: r, h2: e2, h3: o2, h4: s } = this;
      return [t, r, e2, o2, s];
    }
    set(t, r, e2, o2, s) {
      this.h0 = t | 0, this.h1 = r | 0, this.h2 = e2 | 0, this.h3 = o2 | 0, this.h4 = s | 0;
    }
    process(t, r) {
      for (let p = 0; p < 16; p++, r += 4) Vt[p] = t.getUint32(r, true);
      let e2 = this.h0 | 0, o2 = e2, s = this.h1 | 0, c = s, i = this.h2 | 0, f = i, a = this.h3 | 0, d = a, h2 = this.h4 | 0, v = h2;
      for (let p = 0; p < 5; p++) {
        let S = 4 - p, F = Tn[p], R = Hn[p], T = rn[p], L3 = on[p], z = On[p], K = In[p];
        for (let H = 0; H < 16; H++) {
          let Y = wt(e2 + tn(p, s, i, a) + Vt[T[H]] + F, z[H]) + h2 | 0;
          e2 = h2, h2 = a, a = wt(i, 10) | 0, i = s, s = Y;
        }
        for (let H = 0; H < 16; H++) {
          let Y = wt(o2 + tn(S, c, f, d) + Vt[L3[H]] + R, K[H]) + v | 0;
          o2 = v, v = d, d = wt(f, 10) | 0, f = c, c = Y;
        }
      }
      this.set(this.h1 + i + d | 0, this.h2 + a + v | 0, this.h3 + h2 + o2 | 0, this.h4 + e2 + c | 0, this.h0 + s + f | 0);
    }
    roundClean() {
      P(Vt);
    }
    destroy() {
      this.destroyed = true, P(this.buffer), this.set(0, 0, 0, 0, 0);
    }
  };
  var cn = Tt(() => new xe());
  var hr = (n) => pe.getPublicKey(n, true);
  var br = (n) => cn(n);
  var pr = (n) => pe.utils.isValidSecretKey(n);

  // src/cate-address.mjs
  var networks = Object.freeze({
    devnet: { name: "DEVNET", address: [31, 192], wif: 240, notice: "Development network \xB7 provisional address format" },
    testnet: { name: "TESTNET", address: [7, 132], wif: 211, notice: "Test network \xB7 private rehearsal format" },
    mainnet: { name: "MAINNET", address: [6, 132], wif: 210, notice: "Public Catecash network" }
  });
  var alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  function base58(bytes) {
    let value = 0n;
    for (const byte of bytes) value = value << 8n | BigInt(byte);
    let result = "";
    while (value > 0n) {
      result = alphabet[Number(value % 58n)] + result;
      value /= 58n;
    }
    for (const byte of bytes) {
      if (byte !== 0) break;
      result = `1${result}`;
    }
    return result;
  }
  async function sha256(bytes) {
    return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  }
  async function base58Check(payload) {
    const first = await sha256(payload);
    const second = await sha256(first);
    first.fill(0);
    const checked = new Uint8Array(payload.length + 4);
    checked.set(payload);
    checked.set(second.subarray(0, 4), payload.length);
    const result = base58(checked);
    checked.fill(0);
    second.fill(0);
    return result;
  }
  async function addressAndWif(secret, networkId) {
    const network = networks[networkId];
    if (!network || !pr(secret)) throw new Error("Invalid network or private key");
    const publicKey = hr(secret);
    const publicHash = br(await sha256(publicKey));
    const addressPayload = new Uint8Array(22);
    addressPayload.set(network.address);
    addressPayload.set(publicHash, 2);
    const address2 = await base58Check(addressPayload);
    const wifPayload = new Uint8Array(34);
    wifPayload[0] = network.wif;
    wifPayload.set(secret, 1);
    wifPayload[33] = 1;
    const wif = await base58Check(wifPayload);
    wifPayload.fill(0);
    addressPayload.fill(0);
    publicHash.fill(0);
    publicKey.fill(0);
    return { address: address2, wif };
  }

  // src/accounts.js
  var secretPattern = /^[0-9a-f]{64}$/i;
  async function accountAddresses(secrets, network) {
    if (!secrets || !secretPattern.test(secrets.cateKey)) throw new Error("Wallet contains an invalid Catecash key.");
    const cate = Uint8Array.from(secrets.cateKey.match(/.{2}/g), (byte) => parseInt(byte, 16));
    try {
      return { cateAddress: (await addressAndWif(cate, network)).address };
    } finally {
      cate.fill(0);
    }
  }

  // node_modules/@noble/ed25519/index.js
  var ed25519_CURVE = {
    p: 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffedn,
    n: 0x1000000000000000000000000000000014def9dea2f79cd65812631a5cf5d3edn,
    h: 8n,
    a: 0x7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffecn,
    d: 0x52036cee2b6ffe738cc740797779e89800700a4d4141d8ab75eb4dca135978a3n,
    Gx: 0x216936d3cd6e53fec0a4e231fdd6dc5c692cc7609525a7b2c9562d608f25d51an,
    Gy: 0x6666666666666666666666666666666666666666666666666666666666666658n
  };
  var { p: P2, n: N2, Gx, Gy, a: _a, d: _d } = ed25519_CURVE;
  var h = 8n;
  var L = 32;
  var L2 = 64;
  var err = (m = "") => {
    throw new Error(m);
  };
  var isBig = (n) => typeof n === "bigint";
  var isStr = (s) => typeof s === "string";
  var isBytes = (a) => a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
  var abytes = (a, l) => !isBytes(a) || typeof l === "number" && l > 0 && a.length !== l ? err("Uint8Array expected") : a;
  var u8n = (len) => new Uint8Array(len);
  var u8fr = (buf) => Uint8Array.from(buf);
  var padh = (n, pad) => n.toString(16).padStart(pad, "0");
  var bytesToHex = (b) => Array.from(abytes(b)).map((e2) => padh(e2, 2)).join("");
  var C = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
  var _ch = (ch) => {
    if (ch >= C._0 && ch <= C._9)
      return ch - C._0;
    if (ch >= C.A && ch <= C.F)
      return ch - (C.A - 10);
    if (ch >= C.a && ch <= C.f)
      return ch - (C.a - 10);
    return;
  };
  var hexToBytes = (hex) => {
    const e2 = "hex invalid";
    if (!isStr(hex))
      return err(e2);
    const hl = hex.length;
    const al = hl / 2;
    if (hl % 2)
      return err(e2);
    const array = u8n(al);
    for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
      const n1 = _ch(hex.charCodeAt(hi));
      const n2 = _ch(hex.charCodeAt(hi + 1));
      if (n1 === void 0 || n2 === void 0)
        return err(e2);
      array[ai] = n1 * 16 + n2;
    }
    return array;
  };
  var toU8 = (a, len) => abytes(isStr(a) ? hexToBytes(a) : u8fr(abytes(a)), len);
  var cr = () => globalThis?.crypto;
  var subtle = () => cr()?.subtle ?? err("crypto.subtle must be defined");
  var concatBytes = (...arrs) => {
    const r = u8n(arrs.reduce((sum, a) => sum + abytes(a).length, 0));
    let pad = 0;
    arrs.forEach((a) => {
      r.set(a, pad);
      pad += a.length;
    });
    return r;
  };
  var randomBytes = (len = L) => {
    const c = cr();
    return c.getRandomValues(u8n(len));
  };
  var big = BigInt;
  var arange = (n, min, max, msg = "bad number: out of range") => isBig(n) && min <= n && n < max ? n : err(msg);
  var M2 = (a, b = P2) => {
    const r = a % b;
    return r >= 0n ? r : b + r;
  };
  var modN = (a) => M2(a, N2);
  var invert = (num, md) => {
    if (num === 0n || md <= 0n)
      err("no inverse n=" + num + " mod=" + md);
    let a = M2(num, md), b = md, x = 0n, y = 1n, u = 1n, v = 0n;
    while (a !== 0n) {
      const q = b / a, r = b % a;
      const m = x - u * q, n = y - v * q;
      b = a, a = r, x = u, y = v, u = m, v = n;
    }
    return b === 1n ? M2(x, md) : err("no inverse");
  };
  var apoint = (p) => p instanceof Point ? p : err("Point expected");
  var B256 = 2n ** 256n;
  var Point = class _Point {
    static BASE;
    static ZERO;
    ex;
    ey;
    ez;
    et;
    constructor(ex, ey, ez, et2) {
      const max = B256;
      this.ex = arange(ex, 0n, max);
      this.ey = arange(ey, 0n, max);
      this.ez = arange(ez, 1n, max);
      this.et = arange(et2, 0n, max);
      Object.freeze(this);
    }
    static fromAffine(p) {
      return new _Point(p.x, p.y, 1n, M2(p.x * p.y));
    }
    /** RFC8032 5.1.3: Uint8Array to Point. */
    static fromBytes(hex, zip215 = false) {
      const d = _d;
      const normed = u8fr(abytes(hex, L));
      const lastByte = hex[31];
      normed[31] = lastByte & ~128;
      const y = bytesToNumLE(normed);
      const max = zip215 ? B256 : P2;
      arange(y, 0n, max);
      const y2 = M2(y * y);
      const u = M2(y2 - 1n);
      const v = M2(d * y2 + 1n);
      let { isValid, value: x } = uvRatio(u, v);
      if (!isValid)
        err("bad point: y not sqrt");
      const isXOdd = (x & 1n) === 1n;
      const isLastByteOdd = (lastByte & 128) !== 0;
      if (!zip215 && x === 0n && isLastByteOdd)
        err("bad point: x==0, isLastByteOdd");
      if (isLastByteOdd !== isXOdd)
        x = M2(-x);
      return new _Point(x, y, 1n, M2(x * y));
    }
    /** Checks if the point is valid and on-curve. */
    assertValidity() {
      const a = _a;
      const d = _d;
      const p = this;
      if (p.is0())
        throw new Error("bad point: ZERO");
      const { ex: X2, ey: Y, ez: Z, et: T } = p;
      const X22 = M2(X2 * X2);
      const Y2 = M2(Y * Y);
      const Z2 = M2(Z * Z);
      const Z4 = M2(Z2 * Z2);
      const aX2 = M2(X22 * a);
      const left = M2(Z2 * M2(aX2 + Y2));
      const right = M2(Z4 + M2(d * M2(X22 * Y2)));
      if (left !== right)
        throw new Error("bad point: equation left != right (1)");
      const XY = M2(X2 * Y);
      const ZT = M2(Z * T);
      if (XY !== ZT)
        throw new Error("bad point: equation left != right (2)");
      return this;
    }
    /** Equality check: compare points P&Q. */
    equals(other) {
      const { ex: X1, ey: Y1, ez: Z1 } = this;
      const { ex: X2, ey: Y2, ez: Z2 } = apoint(other);
      const X1Z2 = M2(X1 * Z2);
      const X2Z1 = M2(X2 * Z1);
      const Y1Z2 = M2(Y1 * Z2);
      const Y2Z1 = M2(Y2 * Z1);
      return X1Z2 === X2Z1 && Y1Z2 === Y2Z1;
    }
    is0() {
      return this.equals(I);
    }
    /** Flip point over y coordinate. */
    negate() {
      return new _Point(M2(-this.ex), this.ey, this.ez, M2(-this.et));
    }
    /** Point doubling. Complete formula. Cost: `4M + 4S + 1*a + 6add + 1*2`. */
    double() {
      const { ex: X1, ey: Y1, ez: Z1 } = this;
      const a = _a;
      const A = M2(X1 * X1);
      const B = M2(Y1 * Y1);
      const C2 = M2(2n * M2(Z1 * Z1));
      const D2 = M2(a * A);
      const x1y1 = X1 + Y1;
      const E = M2(M2(x1y1 * x1y1) - A - B);
      const G3 = D2 + B;
      const F = G3 - C2;
      const H = D2 - B;
      const X3 = M2(E * F);
      const Y3 = M2(G3 * H);
      const T3 = M2(E * H);
      const Z3 = M2(F * G3);
      return new _Point(X3, Y3, Z3, T3);
    }
    /** Point addition. Complete formula. Cost: `8M + 1*k + 8add + 1*2`. */
    add(other) {
      const { ex: X1, ey: Y1, ez: Z1, et: T1 } = this;
      const { ex: X2, ey: Y2, ez: Z2, et: T2 } = apoint(other);
      const a = _a;
      const d = _d;
      const A = M2(X1 * X2);
      const B = M2(Y1 * Y2);
      const C2 = M2(T1 * d * T2);
      const D2 = M2(Z1 * Z2);
      const E = M2((X1 + Y1) * (X2 + Y2) - A - B);
      const F = M2(D2 - C2);
      const G3 = M2(D2 + C2);
      const H = M2(B - a * A);
      const X3 = M2(E * F);
      const Y3 = M2(G3 * H);
      const T3 = M2(E * H);
      const Z3 = M2(F * G3);
      return new _Point(X3, Y3, Z3, T3);
    }
    /**
     * Point-by-scalar multiplication. Scalar must be in range 1 <= n < CURVE.n.
     * Uses {@link wNAF} for base point.
     * Uses fake point to mitigate side-channel leakage.
     * @param n scalar by which point is multiplied
     * @param safe safe mode guards against timing attacks; unsafe mode is faster
     */
    multiply(n, safe = true) {
      if (!safe && (n === 0n || this.is0()))
        return I;
      arange(n, 1n, N2);
      if (n === 1n)
        return this;
      if (this.equals(G2))
        return wNAF(n).p;
      let p = I;
      let f = G2;
      for (let d = this; n > 0n; d = d.double(), n >>= 1n) {
        if (n & 1n)
          p = p.add(d);
        else if (safe)
          f = f.add(d);
      }
      return p;
    }
    /** Convert point to 2d xy affine point. (X, Y, Z) ∋ (x=X/Z, y=Y/Z) */
    toAffine() {
      const { ex: x, ey: y, ez: z } = this;
      if (this.equals(I))
        return { x: 0n, y: 1n };
      const iz = invert(z, P2);
      if (M2(z * iz) !== 1n)
        err("invalid inverse");
      return { x: M2(x * iz), y: M2(y * iz) };
    }
    toBytes() {
      const { x, y } = this.assertValidity().toAffine();
      const b = numTo32bLE(y);
      b[31] |= x & 1n ? 128 : 0;
      return b;
    }
    toHex() {
      return bytesToHex(this.toBytes());
    }
    // encode to hex string
    clearCofactor() {
      return this.multiply(big(h), false);
    }
    isSmallOrder() {
      return this.clearCofactor().is0();
    }
    isTorsionFree() {
      let p = this.multiply(N2 / 2n, false).double();
      if (N2 % 2n)
        p = p.add(this);
      return p.is0();
    }
    static fromHex(hex, zip215) {
      return _Point.fromBytes(toU8(hex), zip215);
    }
    get x() {
      return this.toAffine().x;
    }
    get y() {
      return this.toAffine().y;
    }
    toRawBytes() {
      return this.toBytes();
    }
  };
  var G2 = new Point(Gx, Gy, 1n, M2(Gx * Gy));
  var I = new Point(0n, 1n, 1n, 0n);
  Point.BASE = G2;
  Point.ZERO = I;
  var numTo32bLE = (num) => hexToBytes(padh(arange(num, 0n, B256), L2)).reverse();
  var bytesToNumLE = (b) => big("0x" + bytesToHex(u8fr(abytes(b)).reverse()));
  var pow2 = (x, power) => {
    let r = x;
    while (power-- > 0n) {
      r *= r;
      r %= P2;
    }
    return r;
  };
  var pow_2_252_3 = (x) => {
    const x2 = x * x % P2;
    const b2 = x2 * x % P2;
    const b4 = pow2(b2, 2n) * b2 % P2;
    const b5 = pow2(b4, 1n) * x % P2;
    const b10 = pow2(b5, 5n) * b5 % P2;
    const b20 = pow2(b10, 10n) * b10 % P2;
    const b40 = pow2(b20, 20n) * b20 % P2;
    const b80 = pow2(b40, 40n) * b40 % P2;
    const b160 = pow2(b80, 80n) * b80 % P2;
    const b240 = pow2(b160, 80n) * b80 % P2;
    const b250 = pow2(b240, 10n) * b10 % P2;
    const pow_p_5_8 = pow2(b250, 2n) * x % P2;
    return { pow_p_5_8, b2 };
  };
  var RM1 = 0x2b8324804fc1df0b2b4d00993dfbd7a72f431806ad2fe478c4ee1b274a0ea0b0n;
  var uvRatio = (u, v) => {
    const v3 = M2(v * v * v);
    const v7 = M2(v3 * v3 * v);
    const pow = pow_2_252_3(u * v7).pow_p_5_8;
    let x = M2(u * v3 * pow);
    const vx2 = M2(v * x * x);
    const root1 = x;
    const root2 = M2(x * RM1);
    const useRoot1 = vx2 === u;
    const useRoot2 = vx2 === M2(-u);
    const noRoot = vx2 === M2(-u * RM1);
    if (useRoot1)
      x = root1;
    if (useRoot2 || noRoot)
      x = root2;
    if ((M2(x) & 1n) === 1n)
      x = M2(-x);
    return { isValid: useRoot1 || useRoot2, value: x };
  };
  var modL_LE = (hash) => modN(bytesToNumLE(hash));
  var sha512a = (...m) => etc.sha512Async(...m);
  var hash2extK = (hashed) => {
    const head = hashed.slice(0, L);
    head[0] &= 248;
    head[31] &= 127;
    head[31] |= 64;
    const prefix = hashed.slice(L, L2);
    const scalar = modL_LE(head);
    const point = G2.multiply(scalar);
    const pointBytes = point.toBytes();
    return { head, prefix, scalar, point, pointBytes };
  };
  var getExtendedPublicKeyAsync = (priv) => sha512a(toU8(priv, L)).then(hash2extK);
  var getPublicKeyAsync = (priv) => getExtendedPublicKeyAsync(priv).then((p) => p.pointBytes);
  var hashFinishA = (res) => sha512a(res.hashable).then(res.finish);
  var _sign = (e2, rBytes, msg) => {
    const { pointBytes: P3, scalar: s } = e2;
    const r = modL_LE(rBytes);
    const R = G2.multiply(r).toBytes();
    const hashable = concatBytes(R, P3, msg);
    const finish2 = (hashed) => {
      const S = modN(r + modL_LE(hashed) * s);
      return abytes(concatBytes(R, numTo32bLE(S)), L2);
    };
    return { hashable, finish: finish2 };
  };
  var signAsync = async (msg, privKey) => {
    const m = toU8(msg);
    const e2 = await getExtendedPublicKeyAsync(privKey);
    const rBytes = await sha512a(e2.prefix, m);
    return hashFinishA(_sign(e2, rBytes, m));
  };
  var etc = {
    sha512Async: async (...messages) => {
      const s = subtle();
      const m = concatBytes(...messages);
      return u8n(await s.digest("SHA-512", m.buffer));
    },
    sha512Sync: void 0,
    bytesToHex,
    hexToBytes,
    concatBytes,
    mod: M2,
    invert,
    randomBytes
  };
  var W2 = 8;
  var scalarBits = 256;
  var pwindows = Math.ceil(scalarBits / W2) + 1;
  var pwindowSize = 2 ** (W2 - 1);
  var precompute = () => {
    const points = [];
    let p = G2;
    let b = p;
    for (let w = 0; w < pwindows; w++) {
      b = p;
      points.push(b);
      for (let i = 1; i < pwindowSize; i++) {
        b = b.add(p);
        points.push(b);
      }
      p = b.double();
    }
    return points;
  };
  var Gpows = void 0;
  var ctneg = (cnd, p) => {
    const n = p.negate();
    return cnd ? n : p;
  };
  var wNAF = (n) => {
    const comp = Gpows || (Gpows = precompute());
    let p = I;
    let f = G2;
    const pow_2_w = 2 ** W2;
    const maxNum = pow_2_w;
    const mask = big(pow_2_w - 1);
    const shiftBy = big(W2);
    for (let w = 0; w < pwindows; w++) {
      let wbits = Number(n & mask);
      n >>= shiftBy;
      if (wbits > pwindowSize) {
        wbits -= maxNum;
        n += 1n;
      }
      const off = w * pwindowSize;
      const offF = off;
      const offP = off + Math.abs(wbits) - 1;
      const isEven = w % 2 !== 0;
      const isNeg = wbits < 0;
      if (wbits === 0) {
        f = f.add(ctneg(isEven, comp[offF]));
      } else {
        p = p.add(ctneg(isNeg, comp[offP]));
      }
    }
    return { p, f };
  };

  // node_modules/@solana/errors/dist/index.browser.mjs
  var SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED = 1;
  var SOLANA_ERROR__INVALID_NONCE = 2;
  var SOLANA_ERROR__NONCE_ACCOUNT_NOT_FOUND = 3;
  var SOLANA_ERROR__BLOCKHASH_STRING_LENGTH_OUT_OF_RANGE = 4;
  var SOLANA_ERROR__INVALID_BLOCKHASH_BYTE_LENGTH = 5;
  var SOLANA_ERROR__LAMPORTS_OUT_OF_RANGE = 6;
  var SOLANA_ERROR__MALFORMED_BIGINT_STRING = 7;
  var SOLANA_ERROR__MALFORMED_NUMBER_STRING = 8;
  var SOLANA_ERROR__TIMESTAMP_OUT_OF_RANGE = 9;
  var SOLANA_ERROR__MALFORMED_JSON_RPC_ERROR = 10;
  var SOLANA_ERROR__FAILED_TO_SEND_TRANSACTION = 11;
  var SOLANA_ERROR__FAILED_TO_SEND_TRANSACTIONS = 12;
  var SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTION = 13;
  var SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTIONS = 14;
  var SOLANA_ERROR__JSON_RPC__PARSE_ERROR = -32700;
  var SOLANA_ERROR__JSON_RPC__INTERNAL_ERROR = -32603;
  var SOLANA_ERROR__JSON_RPC__INVALID_PARAMS = -32602;
  var SOLANA_ERROR__JSON_RPC__METHOD_NOT_FOUND = -32601;
  var SOLANA_ERROR__JSON_RPC__INVALID_REQUEST = -32600;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NO_SLOT_HISTORY = -32021;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_FILTER_TRANSACTION_NOT_FOUND = -32020;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LONG_TERM_STORAGE_UNREACHABLE = -32019;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_NOT_EPOCH_BOUNDARY = -32018;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_EPOCH_REWARDS_PERIOD_ACTIVE = -32017;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_MIN_CONTEXT_SLOT_NOT_REACHED = -32016;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_UNSUPPORTED_TRANSACTION_VERSION = -32015;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_STATUS_NOT_AVAILABLE_YET = -32014;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_SIGNATURE_LEN_MISMATCH = -32013;
  var SOLANA_ERROR__JSON_RPC__SCAN_ERROR = -32012;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_HISTORY_NOT_AVAILABLE = -32011;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_KEY_EXCLUDED_FROM_SECONDARY_INDEX = -32010;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LONG_TERM_STORAGE_SLOT_SKIPPED = -32009;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NO_SNAPSHOT = -32008;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_SKIPPED = -32007;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_PRECOMPILE_VERIFICATION_FAILURE = -32006;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NODE_UNHEALTHY = -32005;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_NOT_AVAILABLE = -32004;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_SIGNATURE_VERIFICATION_FAILURE = -32003;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE = -32002;
  var SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_CLEANED_UP = -32001;
  var SOLANA_ERROR__ADDRESSES__INVALID_BYTE_LENGTH = 28e5;
  var SOLANA_ERROR__ADDRESSES__STRING_LENGTH_OUT_OF_RANGE = 2800001;
  var SOLANA_ERROR__ADDRESSES__INVALID_BASE58_ENCODED_ADDRESS = 2800002;
  var SOLANA_ERROR__ADDRESSES__INVALID_ED25519_PUBLIC_KEY = 2800003;
  var SOLANA_ERROR__ADDRESSES__MALFORMED_PDA = 2800004;
  var SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE = 2800005;
  var SOLANA_ERROR__ADDRESSES__MAX_NUMBER_OF_PDA_SEEDS_EXCEEDED = 2800006;
  var SOLANA_ERROR__ADDRESSES__MAX_PDA_SEED_LENGTH_EXCEEDED = 2800007;
  var SOLANA_ERROR__ADDRESSES__INVALID_SEEDS_POINT_ON_CURVE = 2800008;
  var SOLANA_ERROR__ADDRESSES__FAILED_TO_FIND_VIABLE_PDA_BUMP_SEED = 2800009;
  var SOLANA_ERROR__ADDRESSES__PDA_ENDS_WITH_PDA_MARKER = 2800010;
  var SOLANA_ERROR__ADDRESSES__INVALID_OFF_CURVE_ADDRESS = 2800011;
  var SOLANA_ERROR__ACCOUNTS__ACCOUNT_NOT_FOUND = 323e4;
  var SOLANA_ERROR__ACCOUNTS__ONE_OR_MORE_ACCOUNTS_NOT_FOUND = 32300001;
  var SOLANA_ERROR__ACCOUNTS__FAILED_TO_DECODE_ACCOUNT = 3230002;
  var SOLANA_ERROR__ACCOUNTS__EXPECTED_DECODED_ACCOUNT = 3230003;
  var SOLANA_ERROR__ACCOUNTS__EXPECTED_ALL_ACCOUNTS_TO_BE_DECODED = 3230004;
  var SOLANA_ERROR__SUBTLE_CRYPTO__DISALLOWED_IN_INSECURE_CONTEXT = 361e4;
  var SOLANA_ERROR__SUBTLE_CRYPTO__DIGEST_UNIMPLEMENTED = 3610001;
  var SOLANA_ERROR__SUBTLE_CRYPTO__ED25519_ALGORITHM_UNIMPLEMENTED = 3610002;
  var SOLANA_ERROR__SUBTLE_CRYPTO__EXPORT_FUNCTION_UNIMPLEMENTED = 3610003;
  var SOLANA_ERROR__SUBTLE_CRYPTO__GENERATE_FUNCTION_UNIMPLEMENTED = 3610004;
  var SOLANA_ERROR__SUBTLE_CRYPTO__SIGN_FUNCTION_UNIMPLEMENTED = 3610005;
  var SOLANA_ERROR__SUBTLE_CRYPTO__VERIFY_FUNCTION_UNIMPLEMENTED = 3610006;
  var SOLANA_ERROR__SUBTLE_CRYPTO__CANNOT_EXPORT_NON_EXTRACTABLE_KEY = 3610007;
  var SOLANA_ERROR__CRYPTO__RANDOM_VALUES_FUNCTION_UNIMPLEMENTED = 3611e3;
  var SOLANA_ERROR__KEYS__INVALID_KEY_PAIR_BYTE_LENGTH = 3704e3;
  var SOLANA_ERROR__KEYS__INVALID_PRIVATE_KEY_BYTE_LENGTH = 3704001;
  var SOLANA_ERROR__KEYS__INVALID_SIGNATURE_BYTE_LENGTH = 3704002;
  var SOLANA_ERROR__KEYS__SIGNATURE_STRING_LENGTH_OUT_OF_RANGE = 3704003;
  var SOLANA_ERROR__KEYS__PUBLIC_KEY_MUST_MATCH_PRIVATE_KEY = 3704004;
  var SOLANA_ERROR__KEYS__INVALID_BASE58_IN_GRIND_REGEX = 3704005;
  var SOLANA_ERROR__KEYS__WRITE_KEY_PAIR_UNSUPPORTED_ENVIRONMENT = 3704006;
  var SOLANA_ERROR__KEYS__VERIFICATION_REQUIRES_EXTRACTABLE_PUBLIC_KEY = 3704007;
  var SOLANA_ERROR__FS__UNSUPPORTED_ENVIRONMENT = 3712e3;
  var SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_ACCOUNTS = 4128e3;
  var SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_DATA = 4128001;
  var SOLANA_ERROR__INSTRUCTION__PROGRAM_ID_MISMATCH = 4128002;
  var SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN = 4615e3;
  var SOLANA_ERROR__INSTRUCTION_ERROR__GENERIC_ERROR = 4615001;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ARGUMENT = 4615002;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_INSTRUCTION_DATA = 4615003;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_DATA = 4615004;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_TOO_SMALL = 4615005;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INSUFFICIENT_FUNDS = 4615006;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_PROGRAM_ID = 4615007;
  var SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_REQUIRED_SIGNATURE = 4615008;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_ALREADY_INITIALIZED = 4615009;
  var SOLANA_ERROR__INSTRUCTION_ERROR__UNINITIALIZED_ACCOUNT = 4615010;
  var SOLANA_ERROR__INSTRUCTION_ERROR__UNBALANCED_INSTRUCTION = 4615011;
  var SOLANA_ERROR__INSTRUCTION_ERROR__MODIFIED_PROGRAM_ID = 4615012;
  var SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_LAMPORT_SPEND = 4615013;
  var SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_DATA_MODIFIED = 4615014;
  var SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_LAMPORT_CHANGE = 4615015;
  var SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_DATA_MODIFIED = 4615016;
  var SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_INDEX = 4615017;
  var SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_MODIFIED = 4615018;
  var SOLANA_ERROR__INSTRUCTION_ERROR__RENT_EPOCH_MODIFIED = 4615019;
  var SOLANA_ERROR__INSTRUCTION_ERROR__NOT_ENOUGH_ACCOUNT_KEYS = 4615020;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_SIZE_CHANGED = 4615021;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_EXECUTABLE = 4615022;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_FAILED = 4615023;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_OUTSTANDING = 4615024;
  var SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_OUT_OF_SYNC = 4615025;
  var SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM = 4615026;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ERROR = 4615027;
  var SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_DATA_MODIFIED = 4615028;
  var SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_LAMPORT_CHANGE = 4615029;
  var SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_ACCOUNT_NOT_RENT_EXEMPT = 4615030;
  var SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_PROGRAM_ID = 4615031;
  var SOLANA_ERROR__INSTRUCTION_ERROR__CALL_DEPTH = 4615032;
  var SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_ACCOUNT = 4615033;
  var SOLANA_ERROR__INSTRUCTION_ERROR__REENTRANCY_NOT_ALLOWED = 4615034;
  var SOLANA_ERROR__INSTRUCTION_ERROR__MAX_SEED_LENGTH_EXCEEDED = 4615035;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_SEEDS = 4615036;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_REALLOC = 4615037;
  var SOLANA_ERROR__INSTRUCTION_ERROR__COMPUTATIONAL_BUDGET_EXCEEDED = 4615038;
  var SOLANA_ERROR__INSTRUCTION_ERROR__PRIVILEGE_ESCALATION = 4615039;
  var SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_ENVIRONMENT_SETUP_FAILURE = 4615040;
  var SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPLETE = 4615041;
  var SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPILE = 4615042;
  var SOLANA_ERROR__INSTRUCTION_ERROR__IMMUTABLE = 4615043;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_AUTHORITY = 4615044;
  var SOLANA_ERROR__INSTRUCTION_ERROR__BORSH_IO_ERROR = 4615045;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_RENT_EXEMPT = 4615046;
  var SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_OWNER = 4615047;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ARITHMETIC_OVERFLOW = 4615048;
  var SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_SYSVAR = 4615049;
  var SOLANA_ERROR__INSTRUCTION_ERROR__ILLEGAL_OWNER = 4615050;
  var SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_DATA_ALLOCATIONS_EXCEEDED = 4615051;
  var SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_EXCEEDED = 4615052;
  var SOLANA_ERROR__INSTRUCTION_ERROR__MAX_INSTRUCTION_TRACE_LENGTH_EXCEEDED = 4615053;
  var SOLANA_ERROR__INSTRUCTION_ERROR__BUILTIN_PROGRAMS_MUST_CONSUME_COMPUTE_UNITS = 4615054;
  var SOLANA_ERROR__SIGNER__ADDRESS_CANNOT_HAVE_MULTIPLE_SIGNERS = 5508e3;
  var SOLANA_ERROR__SIGNER__EXPECTED_KEY_PAIR_SIGNER = 5508001;
  var SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_SIGNER = 5508002;
  var SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_MODIFYING_SIGNER = 5508003;
  var SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_PARTIAL_SIGNER = 5508004;
  var SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SIGNER = 5508005;
  var SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_MODIFYING_SIGNER = 5508006;
  var SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_PARTIAL_SIGNER = 5508007;
  var SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SENDING_SIGNER = 5508008;
  var SOLANA_ERROR__SIGNER__TRANSACTION_CANNOT_HAVE_MULTIPLE_SENDING_SIGNERS = 5508009;
  var SOLANA_ERROR__SIGNER__TRANSACTION_SENDING_SIGNER_MISSING = 5508010;
  var SOLANA_ERROR__SIGNER__WALLET_MULTISIGN_UNIMPLEMENTED = 5508011;
  var SOLANA_ERROR__SIGNER__WALLET_ACCOUNT_CANNOT_SIGN_TRANSACTION = 5508012;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__MAXIMUM_LENGTH_EXCEEDED = 5607e3;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__RESTRICTED_ASCII_BODY_CHARACTER_OUT_OF_RANGE = 5607001;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__APPLICATION_DOMAIN_STRING_LENGTH_OUT_OF_RANGE = 5607002;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__INVALID_APPLICATION_DOMAIN_BYTE_LENGTH = 5607003;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_SIGNATURES_MISMATCH = 5607004;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_REQUIRED_SIGNERS_CANNOT_BE_ZERO = 5607005;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__VERSION_NUMBER_NOT_SUPPORTED = 5607006;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_FORMAT_MISMATCH = 5607007;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_LENGTH_MISMATCH = 5607008;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_MUST_BE_NON_EMPTY = 5607009;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_ENVELOPE_SIGNATURES_CANNOT_BE_ZERO = 5607010;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURES_MISSING = 5607011;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__ENVELOPE_SIGNERS_MISMATCH = 5607012;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__ADDRESSES_CANNOT_SIGN_OFFCHAIN_MESSAGE = 5607013;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__UNEXPECTED_VERSION = 5607014;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATORIES_MUST_BE_SORTED = 5607015;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATORIES_MUST_BE_UNIQUE = 5607016;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURE_VERIFICATION_FAILURE = 5607017;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__CONTENT_DOES_NOT_MATCH_EXPECTED = 5607018;
  var SOLANA_ERROR__OFFCHAIN_MESSAGE__REQUIRED_SIGNATORIES_DO_NOT_MATCH_EXPECTED = 5607019;
  var SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_CANNOT_PAY_FEES = 5663e3;
  var SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE = 5663001;
  var SOLANA_ERROR__TRANSACTION__EXPECTED_BLOCKHASH_LIFETIME = 5663002;
  var SOLANA_ERROR__TRANSACTION__EXPECTED_NONCE_LIFETIME = 5663003;
  var SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_OUT_OF_RANGE = 5663004;
  var SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_CONTENTS_MISSING = 5663005;
  var SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_INDEX_OUT_OF_RANGE = 5663006;
  var SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_PROGRAM_ADDRESS_NOT_FOUND = 5663007;
  var SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_FEE_PAYER_MISSING = 5663008;
  var SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING = 5663009;
  var SOLANA_ERROR__TRANSACTION__ADDRESS_MISSING = 5663010;
  var SOLANA_ERROR__TRANSACTION__FEE_PAYER_MISSING = 5663011;
  var SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING = 5663012;
  var SOLANA_ERROR__TRANSACTION__INVALID_NONCE_TRANSACTION_INSTRUCTIONS_MISSING = 5663013;
  var SOLANA_ERROR__TRANSACTION__INVALID_NONCE_TRANSACTION_FIRST_INSTRUCTION_MUST_BE_ADVANCE_NONCE = 5663014;
  var SOLANA_ERROR__TRANSACTION__ADDRESSES_CANNOT_SIGN_TRANSACTION = 5663015;
  var SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_SIGNATURES = 5663016;
  var SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH = 5663017;
  var SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_COMPUTE_LIMIT = 5663018;
  var SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT = 5663019;
  var SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT = 5663020;
  var SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED = 5663021;
  var SOLANA_ERROR__TRANSACTION__NONCE_ACCOUNT_CANNOT_BE_IN_LOOKUP_TABLE = 5663022;
  var SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES = 5663023;
  var SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_MESSAGE_BYTES = 5663024;
  var SOLANA_ERROR__TRANSACTION__CANNOT_DECODE_EMPTY_TRANSACTION_BYTES = 5663025;
  var SOLANA_ERROR__TRANSACTION__VERSION_ZERO_MUST_BE_ENCODED_WITH_SIGNATURES_FIRST = 5663026;
  var SOLANA_ERROR__TRANSACTION__SIGNATURE_COUNT_TOO_HIGH_FOR_TRANSACTION_BYTES = 5663027;
  var SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_PRIORITY_FEE_BITS = 5663028;
  var SOLANA_ERROR__TRANSACTION__INVALID_NONCE_ACCOUNT_INDEX = 5663029;
  var SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_VALUE_KIND = 5663030;
  var SOLANA_ERROR__TRANSACTION__INSTRUCTION_HEADERS_PAYLOADS_MISMATCH = 5663031;
  var SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES = 5663032;
  var SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES = 5663033;
  var SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS = 5663034;
  var SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION = 5663035;
  var SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_LOADED_ACCOUNTS_DATA_SIZE_LIMIT = 5663036;
  var SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS = 5663037;
  var SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_ACCOUNT_INDEX_OUT_OF_RANGE = 5663038;
  var SOLANA_ERROR__TRANSACTION__COMPUTE_UNIT_LIMIT_OUT_OF_RANGE = 5663039;
  var SOLANA_ERROR__TRANSACTION__INVALID_HEAP_SIZE = 5663040;
  var SOLANA_ERROR__TRANSACTION_INTROSPECTION__CANNOT_DECODE_JSON_PARSED_TRANSACTION = 5664e3;
  var SOLANA_ERROR__TRANSACTION_INTROSPECTION__UNRECOGNIZED_GET_TRANSACTION_RESPONSE = 5664001;
  var SOLANA_ERROR__TRANSACTION_ERROR__UNKNOWN = 705e4;
  var SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_IN_USE = 7050001;
  var SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_LOADED_TWICE = 7050002;
  var SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_NOT_FOUND = 7050003;
  var SOLANA_ERROR__TRANSACTION_ERROR__PROGRAM_ACCOUNT_NOT_FOUND = 7050004;
  var SOLANA_ERROR__TRANSACTION_ERROR__INSUFFICIENT_FUNDS_FOR_FEE = 7050005;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ACCOUNT_FOR_FEE = 7050006;
  var SOLANA_ERROR__TRANSACTION_ERROR__ALREADY_PROCESSED = 7050007;
  var SOLANA_ERROR__TRANSACTION_ERROR__BLOCKHASH_NOT_FOUND = 7050008;
  var SOLANA_ERROR__TRANSACTION_ERROR__CALL_CHAIN_TOO_DEEP = 7050009;
  var SOLANA_ERROR__TRANSACTION_ERROR__MISSING_SIGNATURE_FOR_FEE = 7050010;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ACCOUNT_INDEX = 7050011;
  var SOLANA_ERROR__TRANSACTION_ERROR__SIGNATURE_FAILURE = 7050012;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_PROGRAM_FOR_EXECUTION = 7050013;
  var SOLANA_ERROR__TRANSACTION_ERROR__SANITIZE_FAILURE = 7050014;
  var SOLANA_ERROR__TRANSACTION_ERROR__CLUSTER_MAINTENANCE = 7050015;
  var SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_BORROW_OUTSTANDING = 7050016;
  var SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_MAX_BLOCK_COST_LIMIT = 7050017;
  var SOLANA_ERROR__TRANSACTION_ERROR__UNSUPPORTED_VERSION = 7050018;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_WRITABLE_ACCOUNT = 7050019;
  var SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_MAX_ACCOUNT_COST_LIMIT = 7050020;
  var SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_ACCOUNT_DATA_BLOCK_LIMIT = 7050021;
  var SOLANA_ERROR__TRANSACTION_ERROR__TOO_MANY_ACCOUNT_LOCKS = 7050022;
  var SOLANA_ERROR__TRANSACTION_ERROR__ADDRESS_LOOKUP_TABLE_NOT_FOUND = 7050023;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ADDRESS_LOOKUP_TABLE_OWNER = 7050024;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ADDRESS_LOOKUP_TABLE_DATA = 7050025;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ADDRESS_LOOKUP_TABLE_INDEX = 7050026;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_RENT_PAYING_ACCOUNT = 7050027;
  var SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_MAX_VOTE_COST_LIMIT = 7050028;
  var SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_ACCOUNT_DATA_TOTAL_LIMIT = 7050029;
  var SOLANA_ERROR__TRANSACTION_ERROR__DUPLICATE_INSTRUCTION = 7050030;
  var SOLANA_ERROR__TRANSACTION_ERROR__INSUFFICIENT_FUNDS_FOR_RENT = 7050031;
  var SOLANA_ERROR__TRANSACTION_ERROR__MAX_LOADED_ACCOUNTS_DATA_SIZE_EXCEEDED = 7050032;
  var SOLANA_ERROR__TRANSACTION_ERROR__INVALID_LOADED_ACCOUNTS_DATA_SIZE_LIMIT = 7050033;
  var SOLANA_ERROR__TRANSACTION_ERROR__RESANITIZATION_NEEDED = 7050034;
  var SOLANA_ERROR__TRANSACTION_ERROR__PROGRAM_EXECUTION_TEMPORARILY_RESTRICTED = 7050035;
  var SOLANA_ERROR__TRANSACTION_ERROR__UNBALANCED_TRANSACTION = 7050036;
  var SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN = 7618e3;
  var SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_PACKER_ALREADY_COMPLETE = 7618001;
  var SOLANA_ERROR__INSTRUCTION_PLANS__EMPTY_INSTRUCTION_PLAN = 7618002;
  var SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN = 7618003;
  var SOLANA_ERROR__INSTRUCTION_PLANS__NON_DIVISIBLE_TRANSACTION_PLANS_NOT_SUPPORTED = 7618004;
  var SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_SINGLE_TRANSACTION_PLAN_RESULT_NOT_FOUND = 7618005;
  var SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_INSTRUCTION_PLAN = 7618006;
  var SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN = 7618007;
  var SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN_RESULT = 7618008;
  var SOLANA_ERROR__INSTRUCTION_PLANS__EXPECTED_SUCCESSFUL_TRANSACTION_PLAN_RESULT = 7618009;
  var SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED = 7618010;
  var SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION = 7618011;
  var SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER = 7618012;
  var SOLANA_ERROR__CODECS__CANNOT_DECODE_EMPTY_BYTE_ARRAY = 8078e3;
  var SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH = 8078001;
  var SOLANA_ERROR__CODECS__EXPECTED_FIXED_LENGTH = 8078002;
  var SOLANA_ERROR__CODECS__EXPECTED_VARIABLE_LENGTH = 8078003;
  var SOLANA_ERROR__CODECS__ENCODER_DECODER_SIZE_COMPATIBILITY_MISMATCH = 8078004;
  var SOLANA_ERROR__CODECS__ENCODER_DECODER_FIXED_SIZE_MISMATCH = 8078005;
  var SOLANA_ERROR__CODECS__ENCODER_DECODER_MAX_SIZE_MISMATCH = 8078006;
  var SOLANA_ERROR__CODECS__INVALID_NUMBER_OF_ITEMS = 8078007;
  var SOLANA_ERROR__CODECS__ENUM_DISCRIMINATOR_OUT_OF_RANGE = 8078008;
  var SOLANA_ERROR__CODECS__INVALID_DISCRIMINATED_UNION_VARIANT = 8078009;
  var SOLANA_ERROR__CODECS__INVALID_ENUM_VARIANT = 8078010;
  var SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE = 8078011;
  var SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE = 8078012;
  var SOLANA_ERROR__CODECS__EXPECTED_POSITIVE_BYTE_LENGTH = 8078013;
  var SOLANA_ERROR__CODECS__OFFSET_OUT_OF_RANGE = 8078014;
  var SOLANA_ERROR__CODECS__INVALID_LITERAL_UNION_VARIANT = 8078015;
  var SOLANA_ERROR__CODECS__LITERAL_UNION_DISCRIMINATOR_OUT_OF_RANGE = 8078016;
  var SOLANA_ERROR__CODECS__UNION_VARIANT_OUT_OF_RANGE = 8078017;
  var SOLANA_ERROR__CODECS__INVALID_CONSTANT = 8078018;
  var SOLANA_ERROR__CODECS__EXPECTED_ZERO_VALUE_TO_MATCH_ITEM_FIXED_SIZE = 8078019;
  var SOLANA_ERROR__CODECS__ENCODED_BYTES_MUST_NOT_INCLUDE_SENTINEL = 8078020;
  var SOLANA_ERROR__CODECS__SENTINEL_MISSING_IN_DECODED_BYTES = 8078021;
  var SOLANA_ERROR__CODECS__CANNOT_USE_LEXICAL_VALUES_AS_ENUM_DISCRIMINATORS = 8078022;
  var SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY = 8078023;
  var SOLANA_ERROR__CODECS__INVALID_PATTERN_MATCH_VALUE = 8078024;
  var SOLANA_ERROR__CODECS__INVALID_PATTERN_MATCH_BYTES = 8078025;
  var SOLANA_ERROR__CODECS__INVALID_UTF8_BYTES = 8078026;
  var SOLANA_ERROR__CODECS__INVALID_UTF8_STRING = 8078027;
  var SOLANA_ERROR__CODECS__SENTINEL_MISSING_AT_END_OF_BYTES = 8078028;
  var SOLANA_ERROR__CODECS__SENTINEL_MUST_NOT_BE_EMPTY = 8078029;
  var SOLANA_ERROR__CODECS__UNEXPECTED_ZERO_FIXED_SIZE_ITEM_FOR_ARRAY_LIKE_SIZE_STRATEGY = 8078030;
  var SOLANA_ERROR__FIXED_POINTS__INVALID_TOTAL_BITS = 809e4;
  var SOLANA_ERROR__FIXED_POINTS__INVALID_FRACTIONAL_BITS = 8090001;
  var SOLANA_ERROR__FIXED_POINTS__INVALID_DECIMALS = 8090002;
  var SOLANA_ERROR__FIXED_POINTS__FRACTIONAL_BITS_EXCEED_TOTAL_BITS = 8090003;
  var SOLANA_ERROR__FIXED_POINTS__VALUE_OUT_OF_RANGE = 8090004;
  var SOLANA_ERROR__FIXED_POINTS__INVALID_STRING = 8090005;
  var SOLANA_ERROR__FIXED_POINTS__INVALID_ZERO_DENOMINATOR_RATIO = 8090006;
  var SOLANA_ERROR__FIXED_POINTS__ARITHMETIC_OVERFLOW = 8090007;
  var SOLANA_ERROR__FIXED_POINTS__SHAPE_MISMATCH = 8090008;
  var SOLANA_ERROR__FIXED_POINTS__DIVISION_BY_ZERO = 8090009;
  var SOLANA_ERROR__FIXED_POINTS__STRICT_MODE_PRECISION_LOSS = 8090010;
  var SOLANA_ERROR__FIXED_POINTS__MALFORMED_RAW_VALUE = 8090011;
  var SOLANA_ERROR__FIXED_POINTS__TOTAL_BITS_NOT_BYTE_ALIGNED = 8090012;
  var SOLANA_ERROR__RPC__INTEGER_OVERFLOW = 81e5;
  var SOLANA_ERROR__RPC__TRANSPORT_HTTP_HEADER_FORBIDDEN = 8100001;
  var SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR = 8100002;
  var SOLANA_ERROR__RPC__API_PLAN_MISSING_FOR_RPC_METHOD = 8100003;
  var SOLANA_ERROR__RPC_SUBSCRIPTIONS__CANNOT_CREATE_SUBSCRIPTION_PLAN = 819e4;
  var SOLANA_ERROR__RPC_SUBSCRIPTIONS__EXPECTED_SERVER_SUBSCRIPTION_ID = 8190001;
  var SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CLOSED_BEFORE_MESSAGE_BUFFERED = 8190002;
  var SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CONNECTION_CLOSED = 8190003;
  var SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_FAILED_TO_CONNECT = 8190004;
  var SOLANA_ERROR__SUBSCRIBABLE__RETRY_NOT_SUPPORTED = 8195e3;
  var SOLANA_ERROR__SUBSCRIBABLE__STREAM_CLOSED_WITHOUT_ERROR = 8195001;
  var SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS = 85e5;
  var SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_INSTRUCTION_TYPE = 8500001;
  var SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_INSTRUCTION = 8500002;
  var SOLANA_ERROR__PROGRAM_CLIENTS__UNEXPECTED_RESOLVED_INSTRUCTION_INPUT_TYPE = 8500003;
  var SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_NON_NULL = 8500004;
  var SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_ACCOUNT_TYPE = 8500005;
  var SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_ACCOUNT = 8500006;
  var SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_SIGNER = 8500007;
  var SOLANA_ERROR__WALLET__NOT_CONNECTED = 89e5;
  var SOLANA_ERROR__WALLET__NO_SIGNER_CONNECTED = 8900001;
  var SOLANA_ERROR__WALLET__SIGNER_NOT_AVAILABLE = 8900002;
  var SOLANA_ERROR__WALLET__ACCOUNT_NOT_AVAILABLE = 8900003;
  var SOLANA_ERROR__WALLET__INVALID_MESSAGE_SIGNATURE = 8900004;
  var SOLANA_ERROR__WALLET__INVALID_SIGN_IN_OUTPUT = 8900005;
  var SOLANA_ERROR__WALLET__INVALID_NUMBER_OF_OUTPUTS = 8900006;
  var SOLANA_ERROR__WALLET__FEATURE_VERSION_UNSUPPORTED = 8900007;
  var SOLANA_ERROR__REACT__MISSING_PROVIDER = 9e6;
  var SOLANA_ERROR__REACT__MISSING_CAPABILITY = 9000001;
  var SOLANA_ERROR__REACT__SUBSCRIPTION_CLOSED_WITHOUT_ERROR = 9000002;
  var SOLANA_ERROR__INVARIANT_VIOLATION__SUBSCRIPTION_ITERATOR_STATE_MISSING = 99e5;
  var SOLANA_ERROR__INVARIANT_VIOLATION__SUBSCRIPTION_ITERATOR_MUST_NOT_POLL_BEFORE_RESOLVING_EXISTING_MESSAGE_PROMISE = 9900001;
  var SOLANA_ERROR__INVARIANT_VIOLATION__CACHED_ABORTABLE_ITERABLE_CACHE_ENTRY_MISSING = 9900002;
  var SOLANA_ERROR__INVARIANT_VIOLATION__SWITCH_MUST_BE_EXHAUSTIVE = 9900003;
  var SOLANA_ERROR__INVARIANT_VIOLATION__DATA_PUBLISHER_CHANNEL_UNIMPLEMENTED = 9900004;
  var SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND = 9900005;
  var SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND = 9900006;
  var SolanaErrorMessages = {
    [SOLANA_ERROR__ACCOUNTS__ACCOUNT_NOT_FOUND]: "Account not found at address: $address",
    [SOLANA_ERROR__ACCOUNTS__EXPECTED_ALL_ACCOUNTS_TO_BE_DECODED]: "Not all accounts were decoded. Encoded accounts found at addresses: $addresses.",
    [SOLANA_ERROR__ACCOUNTS__EXPECTED_DECODED_ACCOUNT]: "Expected decoded account at address: $address",
    [SOLANA_ERROR__ACCOUNTS__FAILED_TO_DECODE_ACCOUNT]: "Failed to decode account data at address: $address",
    [SOLANA_ERROR__ACCOUNTS__ONE_OR_MORE_ACCOUNTS_NOT_FOUND]: "Accounts not found at addresses: $addresses",
    [SOLANA_ERROR__ADDRESSES__FAILED_TO_FIND_VIABLE_PDA_BUMP_SEED]: "Unable to find a viable program address bump seed.",
    [SOLANA_ERROR__ADDRESSES__INVALID_BASE58_ENCODED_ADDRESS]: "$putativeAddress is not a base58-encoded address.",
    [SOLANA_ERROR__ADDRESSES__INVALID_BYTE_LENGTH]: "Expected base58 encoded address to decode to a byte array of length 32. Actual length: $actualLength.",
    [SOLANA_ERROR__ADDRESSES__INVALID_ED25519_PUBLIC_KEY]: "The `CryptoKey` must be an `Ed25519` public key.",
    [SOLANA_ERROR__ADDRESSES__INVALID_OFF_CURVE_ADDRESS]: "$putativeOffCurveAddress is not a base58-encoded off-curve address.",
    [SOLANA_ERROR__ADDRESSES__INVALID_SEEDS_POINT_ON_CURVE]: "Invalid seeds; point must fall off the Ed25519 curve.",
    [SOLANA_ERROR__ADDRESSES__MALFORMED_PDA]: "Expected given program derived address to have the following format: [Address, ProgramDerivedAddressBump].",
    [SOLANA_ERROR__ADDRESSES__MAX_NUMBER_OF_PDA_SEEDS_EXCEEDED]: "A maximum of $maxSeeds seeds, including the bump seed, may be supplied when creating an address. Received: $actual.",
    [SOLANA_ERROR__ADDRESSES__MAX_PDA_SEED_LENGTH_EXCEEDED]: "The seed at index $index with length $actual exceeds the maximum length of $maxSeedLength bytes.",
    [SOLANA_ERROR__ADDRESSES__PDA_BUMP_SEED_OUT_OF_RANGE]: "Expected program derived address bump to be in the range [0, 255], got: $bump.",
    [SOLANA_ERROR__ADDRESSES__PDA_ENDS_WITH_PDA_MARKER]: "Program address cannot end with PDA marker.",
    [SOLANA_ERROR__ADDRESSES__STRING_LENGTH_OUT_OF_RANGE]: "Expected base58-encoded address string of length in the range [32, 44]. Actual length: $actualLength.",
    [SOLANA_ERROR__BLOCKHASH_STRING_LENGTH_OUT_OF_RANGE]: "Expected base58-encoded blockhash string of length in the range [32, 44]. Actual length: $actualLength.",
    [SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED]: "The network has progressed past the last block for which this transaction could have been committed.",
    [SOLANA_ERROR__CODECS__CANNOT_DECODE_EMPTY_BYTE_ARRAY]: "Codec [$codecDescription] cannot decode empty byte arrays.",
    [SOLANA_ERROR__CODECS__CANNOT_USE_LEXICAL_VALUES_AS_ENUM_DISCRIMINATORS]: "Enum codec cannot use lexical values [$stringValues] as discriminators. Either remove all lexical values or set `useValuesAsDiscriminators` to `false`.",
    [SOLANA_ERROR__CODECS__ENCODED_BYTES_MUST_NOT_INCLUDE_SENTINEL]: "Sentinel [$hexSentinel] must not be present in encoded bytes [$hexEncodedBytes].",
    [SOLANA_ERROR__CODECS__ENCODER_DECODER_FIXED_SIZE_MISMATCH]: "Encoder and decoder must have the same fixed size, got [$encoderFixedSize] and [$decoderFixedSize].",
    [SOLANA_ERROR__CODECS__ENCODER_DECODER_MAX_SIZE_MISMATCH]: "Encoder and decoder must have the same max size, got [$encoderMaxSize] and [$decoderMaxSize].",
    [SOLANA_ERROR__CODECS__ENCODER_DECODER_SIZE_COMPATIBILITY_MISMATCH]: "Encoder and decoder must either both be fixed-size or variable-size.",
    [SOLANA_ERROR__CODECS__ENUM_DISCRIMINATOR_OUT_OF_RANGE]: "Enum discriminator out of range. Expected a number in [$formattedValidDiscriminators], got $discriminator.",
    [SOLANA_ERROR__CODECS__EXPECTED_FIXED_LENGTH]: "Expected a fixed-size codec, got a variable-size one.",
    [SOLANA_ERROR__CODECS__EXPECTED_POSITIVE_BYTE_LENGTH]: "Codec [$codecDescription] expected a positive byte length, got $bytesLength.",
    [SOLANA_ERROR__CODECS__EXPECTED_VARIABLE_LENGTH]: "Expected a variable-size codec, got a fixed-size one.",
    [SOLANA_ERROR__CODECS__EXPECTED_ZERO_VALUE_TO_MATCH_ITEM_FIXED_SIZE]: "Codec [$codecDescription] expected zero-value [$hexZeroValue] to have the same size as the provided fixed-size item [$expectedSize bytes].",
    [SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH]: "Codec [$codecDescription] expected $expected bytes, got $bytesLength.",
    [SOLANA_ERROR__CODECS__INVALID_CONSTANT]: "Expected byte array constant [$hexConstant] to be present in data [$hexData] at offset [$offset].",
    [SOLANA_ERROR__CODECS__INVALID_DISCRIMINATED_UNION_VARIANT]: "Invalid discriminated union variant. Expected one of [$variants], got $value.",
    [SOLANA_ERROR__CODECS__INVALID_ENUM_VARIANT]: "Invalid enum variant. Expected one of [$stringValues] or a number in [$formattedNumericalValues], got $variant.",
    [SOLANA_ERROR__CODECS__INVALID_LITERAL_UNION_VARIANT]: "Invalid literal union variant. Expected one of [$variants], got $value.",
    [SOLANA_ERROR__CODECS__INVALID_NUMBER_OF_ITEMS]: "Expected [$codecDescription] to have $expected items, got $actual.",
    [SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE]: "Invalid value $value for base $base with alphabet $alphabet.",
    [SOLANA_ERROR__CODECS__INVALID_UTF8_BYTES]: "Invalid UTF-8 byte sequence at offset $offset.",
    [SOLANA_ERROR__CODECS__INVALID_UTF8_STRING]: "Invalid UTF-8 string. Found a lone surrogate at index $index.",
    [SOLANA_ERROR__CODECS__LITERAL_UNION_DISCRIMINATOR_OUT_OF_RANGE]: "Literal union discriminator out of range. Expected a number between $minRange and $maxRange, got $discriminator.",
    [SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE]: "Codec [$codecDescription] expected number to be in the range [$min, $max], got $value.",
    [SOLANA_ERROR__CODECS__OFFSET_OUT_OF_RANGE]: "Codec [$codecDescription] expected offset to be in the range [0, $bytesLength], got $offset.",
    [SOLANA_ERROR__CODECS__SENTINEL_MISSING_AT_END_OF_BYTES]: "Codec [$codecDescription] expected sentinel [$hexSentinel] to terminate the collection, but reached the end of the byte array without it.",
    [SOLANA_ERROR__CODECS__SENTINEL_MISSING_IN_DECODED_BYTES]: "Expected sentinel [$hexSentinel] to be present in decoded bytes [$hexDecodedBytes].",
    [SOLANA_ERROR__CODECS__SENTINEL_MUST_NOT_BE_EMPTY]: "The sentinel must not be empty.",
    [SOLANA_ERROR__CODECS__UNEXPECTED_ZERO_FIXED_SIZE_ITEM_FOR_ARRAY_LIKE_SIZE_STRATEGY]: "Codec [$codecDescription] cannot use the [$sizeStrategy] size strategy: the item codec has a fixed size of zero and consumes no bytes.",
    [SOLANA_ERROR__CODECS__UNION_VARIANT_OUT_OF_RANGE]: "Union variant out of range. Expected an index between $minRange and $maxRange, got $variant.",
    [SOLANA_ERROR__CODECS__EXPECTED_DECODER_TO_CONSUME_ENTIRE_BYTE_ARRAY]: "This decoder expected a byte array of exactly $expectedLength bytes, but $numExcessBytes unexpected excess bytes remained after decoding. Are you sure that you have chosen the correct decoder for this data?",
    [SOLANA_ERROR__CODECS__INVALID_PATTERN_MATCH_VALUE]: "Invalid pattern match value. The provided value does not match any of the specified patterns.",
    [SOLANA_ERROR__CODECS__INVALID_PATTERN_MATCH_BYTES]: "Invalid pattern match bytes. The provided byte array does not match any of the specified patterns.",
    [SOLANA_ERROR__CRYPTO__RANDOM_VALUES_FUNCTION_UNIMPLEMENTED]: "No random values implementation could be found.",
    [SOLANA_ERROR__FAILED_TO_SEND_TRANSACTION]: "Failed to send transaction$causeMessage",
    [SOLANA_ERROR__FAILED_TO_SEND_TRANSACTIONS]: "Failed to send transactions$causeMessages",
    [SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTION]: "Failed to sign transaction$causeMessage",
    [SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTIONS]: "Failed to sign transactions$causeMessages",
    [SOLANA_ERROR__FIXED_POINTS__ARITHMETIC_OVERFLOW]: "Fixed-point operation `$operation` of kind `$kind` overflowed. Expected a raw bigint in [$min, $max], got $result.",
    [SOLANA_ERROR__FIXED_POINTS__DIVISION_BY_ZERO]: "Fixed-point division by zero for value of kind `$kind` ($signedness, $totalBits bits).",
    [SOLANA_ERROR__FIXED_POINTS__FRACTIONAL_BITS_EXCEED_TOTAL_BITS]: "`fractionalBits` ($fractionalBits) must not exceed `totalBits` ($totalBits).",
    [SOLANA_ERROR__FIXED_POINTS__INVALID_DECIMALS]: "Invalid `decimals`. Expected a non-negative integer, got $decimals.",
    [SOLANA_ERROR__FIXED_POINTS__INVALID_FRACTIONAL_BITS]: "Invalid `fractionalBits`. Expected a non-negative integer, got $fractionalBits.",
    [SOLANA_ERROR__FIXED_POINTS__INVALID_STRING]: "Invalid string `$input` for fixed-point value of kind `$kind`.",
    [SOLANA_ERROR__FIXED_POINTS__INVALID_TOTAL_BITS]: "Invalid `totalBits`. Expected a positive integer, got $totalBits.",
    [SOLANA_ERROR__FIXED_POINTS__INVALID_ZERO_DENOMINATOR_RATIO]: "Invalid ratio $numerator/$denominator for fixed-point value of kind `$kind`. Denominator must be non-zero.",
    [SOLANA_ERROR__FIXED_POINTS__MALFORMED_RAW_VALUE]: "Fixed-point value of kind `$kind` has a malformed `raw` field. Expected a bigint, got `$raw`.",
    [SOLANA_ERROR__FIXED_POINTS__SHAPE_MISMATCH]: "Fixed-point `$operation` operation expected $expectedKind ($expectedSignedness, $expectedTotalBits bits, $expectedScale $expectedScaleLabel); got $actualKind ($actualSignedness, $actualTotalBits bits, $actualScale $actualScaleLabel).",
    [SOLANA_ERROR__FIXED_POINTS__STRICT_MODE_PRECISION_LOSS]: "Fixed-point operation `$operation` of kind `$kind` cannot be performed exactly; pass a rounding mode other than `strict` to allow a rounded result.",
    [SOLANA_ERROR__FIXED_POINTS__TOTAL_BITS_NOT_BYTE_ALIGNED]: "Fixed-point codec of kind `$kind` requires `totalBits` to be a multiple of 8; got $totalBits.",
    [SOLANA_ERROR__FIXED_POINTS__VALUE_OUT_OF_RANGE]: "Fixed-point value of kind `$kind` is out of range for $signedness $totalBits-bit storage. Expected a raw bigint in [$min, $max], got $raw.",
    [SOLANA_ERROR__FS__UNSUPPORTED_ENVIRONMENT]: "Filesystem operation `$operation` is not supported in this environment.",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_ALREADY_INITIALIZED]: "Instruction requires an uninitialized account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_FAILED]: "Instruction tries to borrow reference for an account which is already borrowed",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_BORROW_OUTSTANDING]: "Instruction left account with an outstanding borrowed reference",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_SIZE_CHANGED]: "Program other than the account's owner changed the size of the account data",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_DATA_TOO_SMALL]: "Account data too small for instruction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_EXECUTABLE]: "Instruction expected an executable account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ACCOUNT_NOT_RENT_EXEMPT]: "An account does not have enough lamports to be rent-exempt",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ARITHMETIC_OVERFLOW]: "Program arithmetic overflowed",
    [SOLANA_ERROR__INSTRUCTION_ERROR__BORSH_IO_ERROR]: "Failed to serialize or deserialize account data",
    [SOLANA_ERROR__INSTRUCTION_ERROR__BUILTIN_PROGRAMS_MUST_CONSUME_COMPUTE_UNITS]: "Builtin programs must consume compute units",
    [SOLANA_ERROR__INSTRUCTION_ERROR__CALL_DEPTH]: "Cross-program invocation call depth too deep",
    [SOLANA_ERROR__INSTRUCTION_ERROR__COMPUTATIONAL_BUDGET_EXCEEDED]: "Computational budget exceeded",
    [SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM]: "Custom program error: #$code",
    [SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_INDEX]: "Instruction contains duplicate accounts",
    [SOLANA_ERROR__INSTRUCTION_ERROR__DUPLICATE_ACCOUNT_OUT_OF_SYNC]: "Instruction modifications of multiply-passed account differ",
    [SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_ACCOUNT_NOT_RENT_EXEMPT]: "Executable accounts must be rent exempt",
    [SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_DATA_MODIFIED]: "Instruction changed executable accounts data",
    [SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_LAMPORT_CHANGE]: "Instruction changed the balance of an executable account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__EXECUTABLE_MODIFIED]: "Instruction changed executable bit of an account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_DATA_MODIFIED]: "Instruction modified data of an account it does not own",
    [SOLANA_ERROR__INSTRUCTION_ERROR__EXTERNAL_ACCOUNT_LAMPORT_SPEND]: "Instruction spent from the balance of an account it does not own",
    [SOLANA_ERROR__INSTRUCTION_ERROR__GENERIC_ERROR]: "Generic instruction error",
    [SOLANA_ERROR__INSTRUCTION_ERROR__ILLEGAL_OWNER]: "Provided owner is not allowed",
    [SOLANA_ERROR__INSTRUCTION_ERROR__IMMUTABLE]: "Account is immutable",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_AUTHORITY]: "Incorrect authority provided",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INCORRECT_PROGRAM_ID]: "Incorrect program id for instruction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INSUFFICIENT_FUNDS]: "Insufficient funds for instruction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_DATA]: "Invalid account data for instruction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ACCOUNT_OWNER]: "Invalid account owner",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ARGUMENT]: "Invalid program argument",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_ERROR]: "Program returned invalid error code",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_INSTRUCTION_DATA]: "Invalid instruction data",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_REALLOC]: "Failed to reallocate account data",
    [SOLANA_ERROR__INSTRUCTION_ERROR__INVALID_SEEDS]: "Provided seeds do not result in a valid address",
    [SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_DATA_ALLOCATIONS_EXCEEDED]: "Accounts data allocations exceeded the maximum allowed per transaction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__MAX_ACCOUNTS_EXCEEDED]: "Max accounts exceeded",
    [SOLANA_ERROR__INSTRUCTION_ERROR__MAX_INSTRUCTION_TRACE_LENGTH_EXCEEDED]: "Max instruction trace length exceeded",
    [SOLANA_ERROR__INSTRUCTION_ERROR__MAX_SEED_LENGTH_EXCEEDED]: "Length of the seed is too long for address generation",
    [SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_ACCOUNT]: "An account required by the instruction is missing",
    [SOLANA_ERROR__INSTRUCTION_ERROR__MISSING_REQUIRED_SIGNATURE]: "Missing required signature for instruction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__MODIFIED_PROGRAM_ID]: "Instruction illegally modified the program id of an account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__NOT_ENOUGH_ACCOUNT_KEYS]: "Insufficient account keys for instruction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__PRIVILEGE_ESCALATION]: "Cross-program invocation with unauthorized signer or writable account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_ENVIRONMENT_SETUP_FAILURE]: "Failed to create program execution environment",
    [SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPILE]: "Program failed to compile",
    [SOLANA_ERROR__INSTRUCTION_ERROR__PROGRAM_FAILED_TO_COMPLETE]: "Program failed to complete",
    [SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_DATA_MODIFIED]: "Instruction modified data of a read-only account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__READONLY_LAMPORT_CHANGE]: "Instruction changed the balance of a read-only account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__REENTRANCY_NOT_ALLOWED]: "Cross-program invocation reentrancy not allowed for this instruction",
    [SOLANA_ERROR__INSTRUCTION_ERROR__RENT_EPOCH_MODIFIED]: "Instruction modified rent epoch of an account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__UNBALANCED_INSTRUCTION]: "Sum of account balances before and after instruction do not match",
    [SOLANA_ERROR__INSTRUCTION_ERROR__UNINITIALIZED_ACCOUNT]: "Instruction requires an initialized account",
    [SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN]: "The instruction failed with the error: $errorName",
    [SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_PROGRAM_ID]: "Unsupported program id",
    [SOLANA_ERROR__INSTRUCTION_ERROR__UNSUPPORTED_SYSVAR]: "Unsupported sysvar",
    [SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND]: "Invalid instruction plan kind: $kind.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__EMPTY_INSTRUCTION_PLAN]: "The provided instruction plan is empty.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_SINGLE_TRANSACTION_PLAN_RESULT_NOT_FOUND]: "No failed transaction plan result was found in the provided transaction plan result.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__NON_DIVISIBLE_TRANSACTION_PLANS_NOT_SUPPORTED]: "This transaction plan executor does not support non-divisible sequential plans. To support them, you may create your own executor such that multi-transaction atomicity is preserved \u2014 e.g. by targetting RPCs that support transaction bundles.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN]: "The provided transaction plan failed to execute. See the `transactionPlanResult` attribute for more details. Note that the `cause` property is deprecated, and a future version will not set it.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION]: "The configured maximum of $maxInstructions instructions per transaction is invalid. It must be a positive integer no greater than the transaction format limit of $transactionInstructionLimit instructions per transaction. Provide a `maxInstructionsPerTransaction` (on the transaction planner) or `maxInstructions` (on the message packer) value between 1 and $transactionInstructionLimit.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED]: "Planning this transaction message would require $numInstructions instructions, which exceeds the configured maximum of $maxInstructions instructions per transaction. This limit is configurable, and intended to leave headroom for inner instructions which are included in the maximum instruction limit for transactions. Increase `maxInstructionsPerTransaction` on the transaction planner (or `maxInstructions` on the message packer) to allow more instructions per transaction.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN]: "The provided message has insufficient capacity to accommodate the next instruction(s) in this plan. Expected at least $numBytesRequired free byte(s), got $numFreeBytes byte(s).",
    [SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND]: "Invalid transaction plan kind: $kind.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_PACKER_ALREADY_COMPLETE]: "No more instructions to pack; the message packer has completed the instruction plan.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER]: "The message packer rejected the provided transaction message: $reason.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_INSTRUCTION_PLAN]: "Unexpected instruction plan. Expected $expectedKind plan, got $actualKind plan.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN]: "Unexpected transaction plan. Expected $expectedKind plan, got $actualKind plan.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN_RESULT]: "Unexpected transaction plan result. Expected $expectedKind plan, got $actualKind plan.",
    [SOLANA_ERROR__INSTRUCTION_PLANS__EXPECTED_SUCCESSFUL_TRANSACTION_PLAN_RESULT]: "Expected a successful transaction plan result. I.e. there is at least one failed or cancelled transaction in the plan.",
    [SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_ACCOUNTS]: "The instruction does not have any accounts.",
    [SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_DATA]: "The instruction does not have any data.",
    [SOLANA_ERROR__INSTRUCTION__PROGRAM_ID_MISMATCH]: "Expected instruction to have progress address $expectedProgramAddress, got $actualProgramAddress.",
    [SOLANA_ERROR__INVALID_BLOCKHASH_BYTE_LENGTH]: "Expected base58 encoded blockhash to decode to a byte array of length 32. Actual length: $actualLength.",
    [SOLANA_ERROR__INVALID_NONCE]: "The nonce `$expectedNonceValue` is no longer valid. It has advanced to `$actualNonceValue`",
    [SOLANA_ERROR__INVARIANT_VIOLATION__CACHED_ABORTABLE_ITERABLE_CACHE_ENTRY_MISSING]: "Invariant violation: Found no abortable iterable cache entry for key `$cacheKey`. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",
    [SOLANA_ERROR__INVARIANT_VIOLATION__DATA_PUBLISHER_CHANNEL_UNIMPLEMENTED]: "Invariant violation: This data publisher does not publish to the channel named `$channelName`. Supported channels include $supportedChannelNames.",
    [SOLANA_ERROR__INVARIANT_VIOLATION__SUBSCRIPTION_ITERATOR_MUST_NOT_POLL_BEFORE_RESOLVING_EXISTING_MESSAGE_PROMISE]: "Invariant violation: WebSocket message iterator state is corrupt; iterated without first resolving existing message promise. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",
    [SOLANA_ERROR__INVARIANT_VIOLATION__SUBSCRIPTION_ITERATOR_STATE_MISSING]: "Invariant violation: WebSocket message iterator is missing state storage. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",
    [SOLANA_ERROR__INVARIANT_VIOLATION__SWITCH_MUST_BE_EXHAUSTIVE]: "Invariant violation: Switch statement non-exhaustive. Received unexpected value `$unexpectedValue`. It should be impossible to hit this error; please file an issue at https://sola.na/web3invariant",
    [SOLANA_ERROR__JSON_RPC__INTERNAL_ERROR]: "JSON-RPC error: Internal JSON-RPC error ($__serverMessage)",
    [SOLANA_ERROR__JSON_RPC__INVALID_PARAMS]: "JSON-RPC error: Invalid method parameter(s) ($__serverMessage)",
    [SOLANA_ERROR__JSON_RPC__INVALID_REQUEST]: "JSON-RPC error: The JSON sent is not a valid `Request` object ($__serverMessage)",
    [SOLANA_ERROR__JSON_RPC__METHOD_NOT_FOUND]: "JSON-RPC error: The method does not exist / is not available ($__serverMessage)",
    [SOLANA_ERROR__JSON_RPC__PARSE_ERROR]: "JSON-RPC error: An error occurred on the server while parsing the JSON text ($__serverMessage)",
    [SOLANA_ERROR__JSON_RPC__SCAN_ERROR]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_CLEANED_UP]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_NOT_AVAILABLE]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_STATUS_NOT_AVAILABLE_YET]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_EPOCH_REWARDS_PERIOD_ACTIVE]: "Epoch rewards period still active at slot $slot",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_FILTER_TRANSACTION_NOT_FOUND]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_KEY_EXCLUDED_FROM_SECONDARY_INDEX]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LONG_TERM_STORAGE_SLOT_SKIPPED]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LONG_TERM_STORAGE_UNREACHABLE]: "Failed to query long-term storage; please try again",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_MIN_CONTEXT_SLOT_NOT_REACHED]: "Minimum context slot has not been reached",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NODE_UNHEALTHY]: "Node is unhealthy; behind by $numSlotsBehind slots",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NO_SLOT_HISTORY]: "No slot history",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_NO_SNAPSHOT]: "No snapshot",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE]: "Transaction simulation failed",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_NOT_EPOCH_BOUNDARY]: "Rewards cannot be found because slot $slot is not the epoch boundary. This may be due to gap in the queried node's local ledger or long-term storage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_SKIPPED]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_HISTORY_NOT_AVAILABLE]: "Transaction history is not available from this node",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_PRECOMPILE_VERIFICATION_FAILURE]: "$__serverMessage",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_SIGNATURE_LEN_MISMATCH]: "Transaction signature length mismatch",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_SIGNATURE_VERIFICATION_FAILURE]: "Transaction signature verification failure",
    [SOLANA_ERROR__JSON_RPC__SERVER_ERROR_UNSUPPORTED_TRANSACTION_VERSION]: "$__serverMessage",
    [SOLANA_ERROR__KEYS__INVALID_BASE58_IN_GRIND_REGEX]: "The grind regex `/$source/` contains the character `$character`, which is not in the base58 alphabet and can never match a Solana address.",
    [SOLANA_ERROR__KEYS__INVALID_KEY_PAIR_BYTE_LENGTH]: "Key pair bytes must be of length 64, got $byteLength.",
    [SOLANA_ERROR__KEYS__INVALID_PRIVATE_KEY_BYTE_LENGTH]: "Expected private key bytes with length 32. Actual length: $actualLength.",
    [SOLANA_ERROR__KEYS__INVALID_SIGNATURE_BYTE_LENGTH]: "Expected base58-encoded signature to decode to a byte array of length 64. Actual length: $actualLength.",
    [SOLANA_ERROR__KEYS__PUBLIC_KEY_MUST_MATCH_PRIVATE_KEY]: "The provided private key does not match the provided public key.",
    [SOLANA_ERROR__KEYS__SIGNATURE_STRING_LENGTH_OUT_OF_RANGE]: "Expected base58-encoded signature string of length in the range [64, 88]. Actual length: $actualLength.",
    [SOLANA_ERROR__KEYS__VERIFICATION_REQUIRES_EXTRACTABLE_PUBLIC_KEY]: "Signatures can only be verified using an extractable public key. The bytes of the public key must be readable. If you imported the public key yourself, set `extractable` to `true`.",
    [SOLANA_ERROR__KEYS__WRITE_KEY_PAIR_UNSUPPORTED_ENVIRONMENT]: "Writing a key pair to disk is not supported in this environment.",
    [SOLANA_ERROR__LAMPORTS_OUT_OF_RANGE]: "Lamports value must be in the range [0, 2e64-1]",
    [SOLANA_ERROR__MALFORMED_BIGINT_STRING]: "`$value` cannot be parsed as a `BigInt`",
    [SOLANA_ERROR__MALFORMED_JSON_RPC_ERROR]: "$message",
    [SOLANA_ERROR__MALFORMED_NUMBER_STRING]: "`$value` cannot be parsed as a `Number`",
    [SOLANA_ERROR__NONCE_ACCOUNT_NOT_FOUND]: "No nonce account could be found at address `$nonceAccountAddress`",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__INVALID_APPLICATION_DOMAIN_BYTE_LENGTH]: "Expected base58 encoded application domain to decode to a byte array of length 32. Actual length: $actualLength.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__ADDRESSES_CANNOT_SIGN_OFFCHAIN_MESSAGE]: "Attempted to sign an offchain message with an address that is not a signer for it",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__APPLICATION_DOMAIN_STRING_LENGTH_OUT_OF_RANGE]: "Expected base58-encoded application domain string of length in the range [32, 44]. Actual length: $actualLength.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__CONTENT_DOES_NOT_MATCH_EXPECTED]: "The content of the offchain message does not match the content that was expected. Expected content with a byte-length of $expectedBytes; got content with a byte-length of $actualBytes. The signer may have signed different data than was requested; do not trust its signature.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__ENVELOPE_SIGNERS_MISMATCH]: "The signer addresses in this offchain message envelope do not match the list of required signers in the message preamble. These unexpected signers were present in the envelope: `[$unexpectedSigners]`. These required signers were missing from the envelope `[$missingSigners]`.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__MAXIMUM_LENGTH_EXCEEDED]: "The message body provided has a byte-length of $actualBytes. The maximum allowable byte-length is $maxBytes",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_FORMAT_MISMATCH]: "Expected message format $expectedMessageFormat, got $actualMessageFormat",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_LENGTH_MISMATCH]: "The message length specified in the message preamble is $specifiedLength bytes. The actual length of the message is $actualLength bytes.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__MESSAGE_MUST_BE_NON_EMPTY]: "Offchain message content must be non-empty",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_REQUIRED_SIGNERS_CANNOT_BE_ZERO]: "Offchain message must specify the address of at least one required signer",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_ENVELOPE_SIGNATURES_CANNOT_BE_ZERO]: "Offchain message envelope must reserve space for at least one signature",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__NUM_SIGNATURES_MISMATCH]: "The offchain message preamble specifies $numRequiredSignatures required signature(s), got $signaturesLength.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__REQUIRED_SIGNATORIES_DO_NOT_MATCH_EXPECTED]: "The offchain message lists different required signatories than was expected. Expected [$expectedAddresses]. Got [$actualAddresses]. The signer may have signed different data than was requested; do not trust its signature.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATORIES_MUST_BE_SORTED]: "The signatories of this offchain message must be listed in lexicographical order",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATORIES_MUST_BE_UNIQUE]: "An address must be listed no more than once among the signatories of an offchain message",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURES_MISSING]: "Offchain message is missing signatures for addresses: $addresses.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__SIGNATURE_VERIFICATION_FAILURE]: "Offchain message signature verification failed. Signature mismatch for required signatories [$signatoriesWithInvalidSignatures]. Missing signatures for signatories [$signatoriesWithMissingSignatures]",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__RESTRICTED_ASCII_BODY_CHARACTER_OUT_OF_RANGE]: "The message body provided contains characters whose codes fall outside the allowed range. In order to ensure clear-signing compatiblity with hardware wallets, the message may only contain line feeds and characters in the range [\\x20-\\x7e].",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__UNEXPECTED_VERSION]: "Expected offchain message version $expectedVersion. Got $actualVersion.",
    [SOLANA_ERROR__OFFCHAIN_MESSAGE__VERSION_NUMBER_NOT_SUPPORTED]: "This version of Kit does not support decoding offchain messages with version $unsupportedVersion. The current max supported version is 0.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_ACCOUNT]: "The provided account could not be identified as an account from the $programName program.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_INSTRUCTION]: "The provided instruction could not be identified as an instruction from the $programName program.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS]: "The provided instruction is missing some accounts. Expected at least $expectedAccountMetas account(s), got $actualAccountMetas.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_NON_NULL]: "Expected resolved instruction input '$inputName' to be non-null.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_SIGNER]: "Expected resolved instruction input '$inputName' to be a `TransactionSigner` because the instruction requires this account to sign the transaction. If its signature is provided by other means, use `createNoopSigner()` from `@solana/signers` to satisfy this requirement.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__UNEXPECTED_RESOLVED_INSTRUCTION_INPUT_TYPE]: "Expected resolved instruction input '$inputName' to be of type `$expectedType`.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_ACCOUNT_TYPE]: "Unrecognized account type '$accountType' for the $programName program.",
    [SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_INSTRUCTION_TYPE]: "Unrecognized instruction type '$instructionType' for the $programName program.",
    [SOLANA_ERROR__RPC_SUBSCRIPTIONS__CANNOT_CREATE_SUBSCRIPTION_PLAN]: "The notification name must end in 'Notifications' and the API must supply a subscription plan creator function for the notification '$notificationName'.",
    [SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CLOSED_BEFORE_MESSAGE_BUFFERED]: "WebSocket was closed before payload could be added to the send buffer",
    [SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CONNECTION_CLOSED]: "WebSocket connection closed",
    [SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_FAILED_TO_CONNECT]: "WebSocket failed to connect",
    [SOLANA_ERROR__RPC_SUBSCRIPTIONS__EXPECTED_SERVER_SUBSCRIPTION_ID]: "Failed to obtain a subscription id from the server",
    [SOLANA_ERROR__RPC__API_PLAN_MISSING_FOR_RPC_METHOD]: "Could not find an API plan for RPC method: `$method`",
    [SOLANA_ERROR__RPC__INTEGER_OVERFLOW]: "The $argumentLabel argument to the `$methodName` RPC method$optionalPathLabel was `$value`. This number is unsafe for use with the Solana JSON-RPC because it exceeds `Number.MAX_SAFE_INTEGER`.",
    [SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR]: "HTTP error ($statusCode): $message",
    [SOLANA_ERROR__RPC__TRANSPORT_HTTP_HEADER_FORBIDDEN]: "HTTP header(s) forbidden: $headers. Learn more at https://developer.mozilla.org/en-US/docs/Glossary/Forbidden_header_name.",
    [SOLANA_ERROR__SIGNER__ADDRESS_CANNOT_HAVE_MULTIPLE_SIGNERS]: "Multiple distinct signers were identified for address `$address`. Please ensure that you are using the same signer instance for each address.",
    [SOLANA_ERROR__SIGNER__EXPECTED_KEY_PAIR_SIGNER]: "The provided value does not implement the `KeyPairSigner` interface",
    [SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_MODIFYING_SIGNER]: "The provided value does not implement the `MessageModifyingSigner` interface",
    [SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_PARTIAL_SIGNER]: "The provided value does not implement the `MessagePartialSigner` interface",
    [SOLANA_ERROR__SIGNER__EXPECTED_MESSAGE_SIGNER]: "The provided value does not implement any of the `MessageSigner` interfaces",
    [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_MODIFYING_SIGNER]: "The provided value does not implement the `TransactionModifyingSigner` interface",
    [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_PARTIAL_SIGNER]: "The provided value does not implement the `TransactionPartialSigner` interface",
    [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SENDING_SIGNER]: "The provided value does not implement the `TransactionSendingSigner` interface",
    [SOLANA_ERROR__SIGNER__EXPECTED_TRANSACTION_SIGNER]: "The provided value does not implement any of the `TransactionSigner` interfaces",
    [SOLANA_ERROR__SIGNER__TRANSACTION_CANNOT_HAVE_MULTIPLE_SENDING_SIGNERS]: "More than one `TransactionSendingSigner` was identified.",
    [SOLANA_ERROR__SIGNER__TRANSACTION_SENDING_SIGNER_MISSING]: "No `TransactionSendingSigner` was identified. Please provide a valid `TransactionWithSingleSendingSigner` transaction.",
    [SOLANA_ERROR__SIGNER__WALLET_ACCOUNT_CANNOT_SIGN_TRANSACTION]: "The wallet account $address cannot be used to create a transaction signer because it does not implement either the `solana:signTransaction` or `solana:signAndSendTransaction` feature. At least one of these features is required. The account supports the following features: $supportedFeatures.",
    [SOLANA_ERROR__SIGNER__WALLET_MULTISIGN_UNIMPLEMENTED]: "Wallet account signers do not support signing multiple messages/transactions in a single operation",
    [SOLANA_ERROR__SUBSCRIBABLE__RETRY_NOT_SUPPORTED]: "This `ReactiveStreamStore` does not support retry. Use `createReactiveStoreFromDataPublisherFactory` to construct a retryable store.",
    [SOLANA_ERROR__SUBSCRIBABLE__STREAM_CLOSED_WITHOUT_ERROR]: "The stream store closed in an error state but did not report an error.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__CANNOT_EXPORT_NON_EXTRACTABLE_KEY]: "Cannot export a non-extractable key.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__DIGEST_UNIMPLEMENTED]: "No digest implementation could be found.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__DISALLOWED_IN_INSECURE_CONTEXT]: "Cryptographic operations are only allowed in secure browser contexts. Read more here: https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__ED25519_ALGORITHM_UNIMPLEMENTED]: "This runtime does not support the generation of Ed25519 key pairs.\n\nInstall @solana/webcrypto-ed25519-polyfill and call its `install` function before generating keys in environments that do not support Ed25519.\n\nFor a list of runtimes that currently support Ed25519 operations, visit https://github.com/WICG/webcrypto-secure-curves/issues/20.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__EXPORT_FUNCTION_UNIMPLEMENTED]: "No key export implementation could be found.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__GENERATE_FUNCTION_UNIMPLEMENTED]: "No key generation implementation could be found.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__SIGN_FUNCTION_UNIMPLEMENTED]: "No signing implementation could be found.",
    [SOLANA_ERROR__SUBTLE_CRYPTO__VERIFY_FUNCTION_UNIMPLEMENTED]: "No signature verification implementation could be found.",
    [SOLANA_ERROR__TIMESTAMP_OUT_OF_RANGE]: "Timestamp value must be in the range [-(2n ** 63n), (2n ** 63n) - 1]. `$value` given",
    [SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_BORROW_OUTSTANDING]: "Transaction processing left an account with an outstanding borrowed reference",
    [SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_IN_USE]: "Account in use",
    [SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_LOADED_TWICE]: "Account loaded twice",
    [SOLANA_ERROR__TRANSACTION_ERROR__ACCOUNT_NOT_FOUND]: "Attempt to debit an account but found no record of a prior credit.",
    [SOLANA_ERROR__TRANSACTION_ERROR__ADDRESS_LOOKUP_TABLE_NOT_FOUND]: "Transaction loads an address table account that doesn't exist",
    [SOLANA_ERROR__TRANSACTION_ERROR__ALREADY_PROCESSED]: "This transaction has already been processed",
    [SOLANA_ERROR__TRANSACTION_ERROR__BLOCKHASH_NOT_FOUND]: "Blockhash not found",
    [SOLANA_ERROR__TRANSACTION_ERROR__CALL_CHAIN_TOO_DEEP]: "Loader call chain is too deep",
    [SOLANA_ERROR__TRANSACTION_ERROR__CLUSTER_MAINTENANCE]: "Transactions are currently disabled due to cluster maintenance",
    [SOLANA_ERROR__TRANSACTION_ERROR__DUPLICATE_INSTRUCTION]: "Transaction contains a duplicate instruction ($index) that is not allowed",
    [SOLANA_ERROR__TRANSACTION_ERROR__INSUFFICIENT_FUNDS_FOR_FEE]: "Insufficient funds for fee",
    [SOLANA_ERROR__TRANSACTION_ERROR__INSUFFICIENT_FUNDS_FOR_RENT]: "Transaction results in an account ($accountIndex) with insufficient funds for rent",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ACCOUNT_FOR_FEE]: "This account may not be used to pay transaction fees",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ACCOUNT_INDEX]: "Transaction contains an invalid account reference",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ADDRESS_LOOKUP_TABLE_DATA]: "Transaction loads an address table account with invalid data",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ADDRESS_LOOKUP_TABLE_INDEX]: "Transaction address table lookup uses an invalid index",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_ADDRESS_LOOKUP_TABLE_OWNER]: "Transaction loads an address table account with an invalid owner",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_LOADED_ACCOUNTS_DATA_SIZE_LIMIT]: "LoadedAccountsDataSizeLimit set for transaction must be greater than 0.",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_PROGRAM_FOR_EXECUTION]: "This program may not be used for executing instructions",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_RENT_PAYING_ACCOUNT]: "Transaction leaves an account with a lower balance than rent-exempt minimum",
    [SOLANA_ERROR__TRANSACTION_ERROR__INVALID_WRITABLE_ACCOUNT]: "Transaction loads a writable account that cannot be written",
    [SOLANA_ERROR__TRANSACTION_ERROR__MAX_LOADED_ACCOUNTS_DATA_SIZE_EXCEEDED]: "Transaction exceeded max loaded accounts data size cap",
    [SOLANA_ERROR__TRANSACTION_ERROR__MISSING_SIGNATURE_FOR_FEE]: "Transaction requires a fee but has no signature present",
    [SOLANA_ERROR__TRANSACTION_ERROR__PROGRAM_ACCOUNT_NOT_FOUND]: "Attempt to load a program that does not exist",
    [SOLANA_ERROR__TRANSACTION_ERROR__PROGRAM_EXECUTION_TEMPORARILY_RESTRICTED]: "Execution of the program referenced by account at index $accountIndex is temporarily restricted.",
    [SOLANA_ERROR__TRANSACTION_ERROR__RESANITIZATION_NEEDED]: "ResanitizationNeeded",
    [SOLANA_ERROR__TRANSACTION_ERROR__SANITIZE_FAILURE]: "Transaction failed to sanitize accounts offsets correctly",
    [SOLANA_ERROR__TRANSACTION_ERROR__SIGNATURE_FAILURE]: "Transaction did not pass signature verification",
    [SOLANA_ERROR__TRANSACTION_ERROR__TOO_MANY_ACCOUNT_LOCKS]: "Transaction locked too many accounts",
    [SOLANA_ERROR__TRANSACTION_ERROR__UNBALANCED_TRANSACTION]: "Sum of account balances before and after transaction do not match",
    [SOLANA_ERROR__TRANSACTION_ERROR__UNKNOWN]: "The transaction failed with the error `$errorName`",
    [SOLANA_ERROR__TRANSACTION_ERROR__UNSUPPORTED_VERSION]: "Transaction version is unsupported",
    [SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_ACCOUNT_DATA_BLOCK_LIMIT]: "Transaction would exceed account data limit within the block",
    [SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_ACCOUNT_DATA_TOTAL_LIMIT]: "Transaction would exceed total account data limit",
    [SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_MAX_ACCOUNT_COST_LIMIT]: "Transaction would exceed max account limit within the block",
    [SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_MAX_BLOCK_COST_LIMIT]: "Transaction would exceed max Block Cost Limit",
    [SOLANA_ERROR__TRANSACTION_ERROR__WOULD_EXCEED_MAX_VOTE_COST_LIMIT]: "Transaction would exceed max Vote Cost Limit",
    [SOLANA_ERROR__TRANSACTION__ADDRESSES_CANNOT_SIGN_TRANSACTION]: "Attempted to sign a transaction with an address that is not a signer for it",
    [SOLANA_ERROR__TRANSACTION__ADDRESS_MISSING]: "Transaction is missing an address at index: $index.",
    [SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_SIGNATURES]: "Transaction has no expected signers therefore it cannot be encoded",
    [SOLANA_ERROR__TRANSACTION__COMPUTE_UNIT_LIMIT_OUT_OF_RANGE]: "Transaction compute unit limit must be an integer in the range [0, $maxComputeUnitLimit]. `$computeUnitLimit` given",
    [SOLANA_ERROR__TRANSACTION__EXCEEDS_SIZE_LIMIT]: "Transaction size $transactionSize exceeds limit of $transactionSizeLimit bytes",
    [SOLANA_ERROR__TRANSACTION__EXPECTED_BLOCKHASH_LIFETIME]: "Transaction does not have a blockhash lifetime",
    [SOLANA_ERROR__TRANSACTION__EXPECTED_NONCE_LIFETIME]: "Transaction is not a durable nonce transaction",
    [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_CONTENTS_MISSING]: "Contents of these address lookup tables unknown: $lookupTableAddresses",
    [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_ADDRESS_LOOKUP_TABLE_INDEX_OUT_OF_RANGE]: "Lookup of address at index $highestRequestedIndex failed for lookup table `$lookupTableAddress`. Highest known index is $highestKnownIndex. The lookup table may have been extended since its contents were retrieved",
    [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_FEE_PAYER_MISSING]: "No fee payer set in CompiledTransaction",
    [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_PROGRAM_ADDRESS_NOT_FOUND]: "Could not find program address at index $index",
    [SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_COMPUTE_LIMIT]: "Failed to estimate the compute unit consumption for this transaction message. This is likely because simulating the transaction failed. Inspect the `cause` property of this error to learn more",
    [SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_LOADED_ACCOUNTS_DATA_SIZE_LIMIT]: "Failed to estimate the loaded accounts data size for this transaction message. The RPC did not return a `loadedAccountsDataSize` value from simulation. This value is required for version 1 transactions",
    [SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT]: "Transaction failed when it was simulated in order to estimate the compute unit consumption. The compute unit estimate provided is for a transaction that failed when simulated and may not be representative of the compute units this transaction would consume if successful. Inspect the `cause` property of this error to learn more",
    [SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS]: "Transaction failed when it was simulated in order to estimate its resource limits. The resource limit estimates provided are for a transaction that failed when simulated and may not be representative of the resources this transaction would consume if successful. Inspect the `cause` property of this error to learn more",
    [SOLANA_ERROR__TRANSACTION__FEE_PAYER_MISSING]: "Transaction is missing a fee payer.",
    [SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING]: "Could not determine this transaction's signature. Make sure that the transaction has been signed by its fee payer.",
    [SOLANA_ERROR__TRANSACTION__INVALID_NONCE_TRANSACTION_FIRST_INSTRUCTION_MUST_BE_ADVANCE_NONCE]: "Transaction first instruction is not advance nonce account instruction.",
    [SOLANA_ERROR__TRANSACTION__INVALID_NONCE_TRANSACTION_INSTRUCTIONS_MISSING]: "Transaction with no instructions cannot be durable nonce transaction.",
    [SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_CANNOT_PAY_FEES]: "This transaction includes an address (`$programAddress`) which is both invoked and set as the fee payer. Program addresses may not pay fees",
    [SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE]: "This transaction includes an address (`$programAddress`) which is both invoked and marked writable. Program addresses may not be writable",
    [SOLANA_ERROR__TRANSACTION__MESSAGE_SIGNATURES_MISMATCH]: "The transaction message expected the transaction to have $numRequiredSignatures signatures, got $signaturesLength.",
    [SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING]: "Transaction is missing signatures for addresses: $addresses.",
    [SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_OUT_OF_RANGE]: "Transaction version must be in the range [0, 127]. `$actualVersion` given",
    [SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED]: "This version of Kit does not support decoding transactions with version $unsupportedVersion. The current max supported version is 1.",
    [SOLANA_ERROR__TRANSACTION__NONCE_ACCOUNT_CANNOT_BE_IN_LOOKUP_TABLE]: "The transaction has a durable nonce lifetime (with nonce `$nonce`), but the nonce account address is in a lookup table. The lifetime constraint cannot be constructed without fetching the lookup tables for the transaction.",
    [SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_MASK_PRIORITY_FEE_BITS]: "Invalid transaction config mask: $mask. Bits 0 and 1 must match (both set or both unset)",
    [SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES]: "Transaction message bytes are malformed: $messageBytes",
    [SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_MESSAGE_BYTES]: "Transaction message bytes are empty, so the transaction cannot be encoded",
    [SOLANA_ERROR__TRANSACTION__CANNOT_DECODE_EMPTY_TRANSACTION_BYTES]: "Transaction bytes are empty, so no transaction can be decoded",
    [SOLANA_ERROR__TRANSACTION__VERSION_ZERO_MUST_BE_ENCODED_WITH_SIGNATURES_FIRST]: "Transaction version 0 must be encoded with signatures first. This transaction was encoded with first byte $firstByte, which is expected to be a signature count for v0 transactions.",
    [SOLANA_ERROR__TRANSACTION__SIGNATURE_COUNT_TOO_HIGH_FOR_TRANSACTION_BYTES]: "The provided transaction bytes expect that there should be $numExpectedSignatures signatures, but the bytes are not long enough to contain a transaction message with this many signatures. The provided bytes are $transactionBytesLength bytes long.",
    [SOLANA_ERROR__TRANSACTION__INVALID_HEAP_SIZE]: "Transaction heap size must be an integer multiple of $multipleOf bytes in the range [$minHeapSize, $maxHeapSize]. `$heapSize` given",
    [SOLANA_ERROR__TRANSACTION__INVALID_NONCE_ACCOUNT_INDEX]: "The transaction has a durable nonce lifetime, but the nonce account index is invalid. Expected a nonce account index less than $numberOfStaticAccounts, got $nonceAccountIndex.",
    [SOLANA_ERROR__TRANSACTION__INVALID_CONFIG_VALUE_KIND]: "The transaction config value for $configName has the incorrect kind. Expected $expectedKind, got $actualKind.",
    [SOLANA_ERROR__TRANSACTION__INSTRUCTION_HEADERS_PAYLOADS_MISMATCH]: "The transaction does not have the same number of instruction headers and instruction payloads. Got $numInstructionHeaders instruction headers, and $numInstructionPayloads instruction payloads.",
    [SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES]: "Transaction has $actualCount unique signer addresses but the maximum allowed is $maxAllowed",
    [SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES]: "Transaction has $actualCount unique account addresses but the maximum allowed is $maxAllowed",
    [SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS]: "Transaction has $actualCount instructions but the maximum allowed is $maxAllowed",
    [SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION]: "The instruction at index $instructionIndex has $actualCount account references but the maximum allowed is $maxAllowed",
    [SOLANA_ERROR__TRANSACTION__FAILED_TO_DECOMPILE_INSTRUCTION_ACCOUNT_INDEX_OUT_OF_RANGE]: "Could not find an account address at index $index while decompiling an instruction",
    [SOLANA_ERROR__TRANSACTION_INTROSPECTION__CANNOT_DECODE_JSON_PARSED_TRANSACTION]: "`getTransaction` responses fetched with `encoding: 'jsonParsed'` cannot be decoded. Re-fetch the transaction with `encoding: 'base64'`, `'base58'`, or `'json'`",
    [SOLANA_ERROR__TRANSACTION_INTROSPECTION__UNRECOGNIZED_GET_TRANSACTION_RESPONSE]: "Could not recognize the shape of this `getTransaction` response. Expected a response fetched with `encoding: 'base64'`, `'base58'`, or `'json'`",
    [SOLANA_ERROR__REACT__MISSING_CAPABILITY]: "`$hookName` requires the following capabilities to be installed on the client: [$capabilities]. $providerHint",
    [SOLANA_ERROR__REACT__MISSING_PROVIDER]: "`$hookName` was called outside of a `ClientProvider`. Mount a `<ClientProvider client={client}>` in the ancestor tree.",
    [SOLANA_ERROR__REACT__SUBSCRIPTION_CLOSED_WITHOUT_ERROR]: "The subscription closed in an error state but did not report an error.",
    [SOLANA_ERROR__WALLET__NOT_CONNECTED]: "Cannot $operation: no wallet connected",
    [SOLANA_ERROR__WALLET__NO_SIGNER_CONNECTED]: "No signing wallet connected (status: $status)",
    [SOLANA_ERROR__WALLET__SIGNER_NOT_AVAILABLE]: "Connected wallet does not support signing",
    [SOLANA_ERROR__WALLET__ACCOUNT_NOT_AVAILABLE]: 'Account $address is not available in wallet "$walletName"',
    [SOLANA_ERROR__WALLET__FEATURE_VERSION_UNSUPPORTED]: 'Wallet "$walletName" supports version $actualVersion of `$featureName`, but version $requiredVersion or newer is required',
    [SOLANA_ERROR__WALLET__INVALID_MESSAGE_SIGNATURE]: 'Wallet "$walletName" did not return a valid signature of the requested message for account $address',
    [SOLANA_ERROR__WALLET__INVALID_NUMBER_OF_OUTPUTS]: 'Wallet "$walletName" returned $actual outputs from `$featureName`, but $expected were requested',
    [SOLANA_ERROR__WALLET__INVALID_SIGN_IN_OUTPUT]: 'Wallet "$walletName" returned an invalid sign-in output for account $address'
  };
  var INSTRUCTION_ERROR_RANGE_SIZE = 1e3;
  var START_INDEX = "i";
  var TYPE = "t";
  function getHumanReadableErrorMessage(code, context = {}) {
    const messageFormatString = SolanaErrorMessages[code];
    if (messageFormatString.length === 0) {
      return "";
    }
    let state;
    function commitStateUpTo(endIndex) {
      if (state[TYPE] === 2) {
        const variableName = messageFormatString.slice(state[START_INDEX] + 1, endIndex);
        fragments.push(
          variableName in context ? (
            // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
            `${context[variableName]}`
          ) : `$${variableName}`
        );
      } else if (state[TYPE] === 1) {
        fragments.push(messageFormatString.slice(state[START_INDEX], endIndex));
      }
    }
    const fragments = [];
    messageFormatString.split("").forEach((char, ii) => {
      if (ii === 0) {
        state = {
          [START_INDEX]: 0,
          [TYPE]: messageFormatString[0] === "\\" ? 0 : messageFormatString[0] === "$" ? 2 : 1
          /* Text */
        };
        return;
      }
      let nextState;
      switch (state[TYPE]) {
        case 0:
          nextState = {
            [START_INDEX]: ii,
            [TYPE]: 1
            /* Text */
          };
          break;
        case 1:
          if (char === "\\") {
            nextState = {
              [START_INDEX]: ii,
              [TYPE]: 0
              /* EscapeSequence */
            };
          } else if (char === "$") {
            nextState = {
              [START_INDEX]: ii,
              [TYPE]: 2
              /* Variable */
            };
          }
          break;
        case 2:
          if (char === "\\") {
            nextState = {
              [START_INDEX]: ii,
              [TYPE]: 0
              /* EscapeSequence */
            };
          } else if (char === "$") {
            nextState = {
              [START_INDEX]: ii,
              [TYPE]: 2
              /* Variable */
            };
          } else if (!char.match(/\w/)) {
            nextState = {
              [START_INDEX]: ii,
              [TYPE]: 1
              /* Text */
            };
          }
          break;
      }
      if (nextState) {
        if (state !== nextState) {
          commitStateUpTo(ii);
        }
        state = nextState;
      }
    });
    commitStateUpTo();
    let message = fragments.join("");
    if (code >= SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN && code < SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN + INSTRUCTION_ERROR_RANGE_SIZE && "index" in context) {
      message += ` (instruction #${context.index + 1})`;
    }
    return message;
  }
  function getErrorMessage(code, context = {}) {
    if (true) {
      return getHumanReadableErrorMessage(code, context);
    } else {
      let decodingAdviceMessage = `Solana error #${code}; Decode this error by running \`npx @solana/errors decode -- ${code}`;
      if (Object.keys(context).length) {
        decodingAdviceMessage += ` '${encodeContextObject(context)}'`;
      }
      return `${decodingAdviceMessage}\``;
    }
  }
  var SolanaError = class extends Error {
    /**
     * Indicates the root cause of this {@link SolanaError}, if any.
     *
     * For example, a transaction error might have an instruction error as its root cause. In this
     * case, you will be able to access the instruction error on the transaction error as `cause`.
     */
    cause = this.cause;
    /**
     * Contains context that can assist in understanding or recovering from a {@link SolanaError}.
     */
    context;
    constructor(...[code, contextAndErrorOptions]) {
      let context;
      let errorOptions;
      if (contextAndErrorOptions) {
        Object.entries(Object.getOwnPropertyDescriptors(contextAndErrorOptions)).forEach(([name, descriptor]) => {
          if (name === "cause") {
            errorOptions = { cause: descriptor.value };
          } else {
            if (context === void 0) {
              context = {
                __code: code
              };
            }
            Object.defineProperty(context, name, descriptor);
          }
        });
      }
      const message = getErrorMessage(code, context);
      super(message, errorOptions);
      this.context = Object.freeze(
        context === void 0 ? {
          __code: code
        } : context
      );
      this.name = "SolanaError";
    }
  };

  // node_modules/@solana/codecs-core/dist/index.browser.mjs
  function padBytes(bytes, length) {
    if (bytes.length >= length) return bytes;
    const paddedBytes = new Uint8Array(length).fill(0);
    paddedBytes.set(bytes);
    return paddedBytes;
  }
  var fixBytes = (bytes, length) => padBytes(bytes.length <= length ? bytes : bytes.slice(0, length), length);
  function createDecoder(decoder2) {
    return Object.freeze({
      ...decoder2,
      decode: (bytes, offset = 0) => decoder2.read(bytes, offset)[0]
    });
  }
  function isFixedSize(codec) {
    return "fixedSize" in codec && typeof codec.fixedSize === "number";
  }
  function assertByteArrayHasEnoughBytesForCodec(codecDescription, expected, bytes, offset = 0) {
    const bytesLength = bytes.length - offset;
    if (bytesLength < expected) {
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_BYTE_LENGTH, {
        bytesLength,
        codecDescription,
        expected
      });
    }
  }
  function fixDecoderSize(decoder2, fixedBytes) {
    return createDecoder({
      fixedSize: fixedBytes,
      read: (bytes, offset) => {
        assertByteArrayHasEnoughBytesForCodec("fixCodecSize", fixedBytes, bytes, offset);
        if (offset > 0 || bytes.length > fixedBytes) {
          bytes = bytes.slice(offset, offset + fixedBytes);
        }
        if (isFixedSize(decoder2)) {
          bytes = fixBytes(bytes, decoder2.fixedSize);
        }
        const [value] = decoder2.read(bytes, 0);
        return [value, offset + fixedBytes];
      }
    });
  }

  // node_modules/@solana/codecs-strings/dist/index.browser.mjs
  var getBaseXDecoder = (alphabet4) => {
    return createDecoder({
      read(rawBytes, offset) {
        const bytes = offset === 0 || offset <= -rawBytes.byteLength ? rawBytes : rawBytes.slice(offset);
        if (bytes.length === 0) return ["", rawBytes.length];
        let trailIndex = bytes.findIndex((n) => n !== 0);
        trailIndex = trailIndex === -1 ? bytes.length : trailIndex;
        const leadingZeroes = alphabet4[0].repeat(trailIndex);
        if (trailIndex === bytes.length) return [leadingZeroes, rawBytes.length];
        const base10Number = bytes.slice(trailIndex).reduce((sum, byte) => sum * 256n + BigInt(byte), 0n);
        const tailChars = getBaseXFromBigInt(base10Number, alphabet4);
        return [leadingZeroes + tailChars, rawBytes.length];
      }
    });
  };
  function getBaseXFromBigInt(value, alphabet4) {
    const base = BigInt(alphabet4.length);
    const tailChars = [];
    while (value > 0n) {
      tailChars.unshift(alphabet4[Number(value % base)]);
      value /= base;
    }
    return tailChars.join("");
  }
  var alphabet2 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  var getBase58Decoder = () => getBaseXDecoder(alphabet2);
  var e = globalThis.TextDecoder;
  var o = globalThis.TextEncoder;

  // node_modules/@solana/addresses/dist/index.browser.mjs
  var memoizedBase58Decoder;
  function getMemoizedBase58Decoder() {
    if (!memoizedBase58Decoder) memoizedBase58Decoder = getBase58Decoder();
    return memoizedBase58Decoder;
  }
  function getAddressDecoder() {
    return fixDecoderSize(getMemoizedBase58Decoder(), 32);
  }

  // src/solana.js
  var SOLANA_NETWORKS = Object.freeze({
    mainnet: {
      label: "Mainnet",
      rpc: "https://api.mainnet-beta.solana.com",
      genesis: "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d",
      mint: "4kShvfhLCUbNHbiG1PoYyi5e318jrUBtj3HSxqtRpump"
    },
    devnet: {
      label: "DevNet",
      rpc: "https://api.devnet.solana.com",
      genesis: "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG",
      mint: "2HRmb6QN45SNNG3uxfqSSZS9cHQNu9iLyUUvTMpazm3t"
    }
  });
  var CATECASH_SOLANA_MINT = "5wZHKNWLCBMoSaM5ZYYCinP1muTQiAS5fzwxeZ2Gpump";
  var SOLANA_DECIMALS = Object.freeze({ SOL: 9, Catecoin: 6, CATECASH: 6 });
  var MAX_U64 = (1n << 64n) - 1n;
  var CONFIRMED = { commitment: "confirmed" };
  var PARSED = { ...CONFIRMED, encoding: "jsonParsed" };
  var encode = new TextEncoder();
  var base64 = (bytes) => btoa(String.fromCharCode(...bytes));
  async function solanaKey(secrets) {
    if (!/^[0-9a-f]{64}$/i.test(secrets?.cateKey ?? "")) throw new Error("Wallet contains an invalid Catecash key.");
    const cateKey = Uint8Array.from(secrets.cateKey.match(/.{2}/g), (byte) => parseInt(byte, 16));
    try {
      const key = await crypto.subtle.importKey("raw", cateKey, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      return new Uint8Array(await crypto.subtle.sign("HMAC", key, encode.encode("Catecash Chrome Wallet Solana Ed25519 v1")));
    } finally {
      cateKey.fill(0);
    }
  }
  async function solanaAddress(secrets) {
    const seed = await solanaKey(secrets);
    try {
      return getAddressDecoder().decode(await getPublicKeyAsync(seed));
    } finally {
      seed.fill(0);
    }
  }
  async function signSolanaMessage(secrets, message) {
    if (typeof message !== "string" || message.length > 4096) throw new Error("Invalid Solana message.");
    const seed = await solanaKey(secrets);
    try {
      const owner = getAddressDecoder().decode(await getPublicKeyAsync(seed));
      const signature = await signAsync(encode.encode(message), seed);
      return { owner, signature: base64(signature).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
    } finally {
      seed.fill(0);
    }
  }

  // src/holder-challenge.js
  function validateHolderChallenge(challenge, owner, cateAddress, now = Date.now()) {
    if (!challenge || challenge.solanaAddress !== owner || challenge.cateAddress !== cateAddress || !["verify", "claim"].includes(challenge.purpose) || !["https://catecash.com", "http://127.0.0.1:8081"].includes(challenge.origin) || typeof challenge.nonce !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(challenge.nonce) || !Number.isSafeInteger(challenge.issuedAt) || !Number.isSafeInteger(challenge.expiresAt) || challenge.issuedAt > now + 3e4 || challenge.expiresAt <= now || challenge.expiresAt - challenge.issuedAt !== 5 * 6e4) throw new Error("Holder challenge does not match this wallet or has expired.");
    const expected = [
      challenge.purpose === "claim" ? "Catecash holder claim v1" : "Catecash holder verification v1",
      challenge.purpose === "claim" ? "Authorize one reward claim to the bound Catecash destination." : "No reward claim or transfer is authorized by this signature.",
      `Origin: ${challenge.origin}`,
      `Solana genesis: ${SOLANA_NETWORKS.mainnet.genesis}`,
      `Solana mint: ${CATECASH_SOLANA_MINT}`,
      `Solana account: ${owner}`,
      "Catecash network: catecash-mainnet",
      `Catecash destination: ${cateAddress}`,
      `Nonce: ${challenge.nonce}`,
      `Issued at: ${challenge.issuedAt}`,
      `Expires at: ${challenge.expiresAt}`
    ].join("\n");
    if (challenge.message !== expected) throw new Error("Holder challenge contents changed.");
    return expected;
  }

  // src/holder-approve.js
  var id = location.hash.slice(1);
  var $2 = (selector) => document.querySelector(selector);
  var request;
  $2("#approve").disabled = true;
  chrome.runtime.sendMessage({ type: "holder:get", id }).then((value) => {
    request = value;
    if (!["connect", "sign"].includes(request?.mode)) throw new Error("Request expired.");
    $2("#title").textContent = request.mode === "connect" ? "Share wallet addresses?" : "Sign holder proof?";
    $2("#explanation").textContent = request.mode === "connect" ? "Share your public Solana and Catecash mainnet addresses with catecash.com." : "Sign the exact challenge below to prove control of the Solana account and bind the payout address.";
    $2("#origin").textContent = request.siteOrigin;
    if (request.mode === "sign") {
      $2("#message").hidden = false;
      $2("#message").textContent = request.challenge?.message || "";
    }
    $2("#approve").disabled = false;
  }).catch((error) => {
    $2("#status").textContent = error.message;
  });
  async function finish(result) {
    await chrome.runtime.sendMessage({ type: "holder:done", id, result });
    window.close();
  }
  $2("#cancel").addEventListener("click", () => finish({ error: "Wallet request canceled" }));
  $2("#approval").addEventListener("submit", async (event) => {
    event.preventDefault();
    $2("#approve").disabled = true;
    $2("#status").textContent = "";
    try {
      const { vault } = await chrome.storage.local.get(["vault"]);
      const secrets = await decryptVault(vault, $2("#password").value);
      $2("#password").value = "";
      const owner = await solanaAddress(secrets);
      const { cateAddress } = await accountAddresses(secrets, "mainnet");
      if (request.mode === "connect") await finish({ owner, cateAddress });
      else {
        const message = validateHolderChallenge(request.challenge, owner, cateAddress);
        const signed = await signSolanaMessage(secrets, message);
        await finish({ owner, cateAddress, signature: signed.signature, nonce: request.challenge.nonce });
      }
    } catch (error) {
      $2("#status").textContent = error.message;
      $2("#approve").disabled = false;
    }
  });
})();
