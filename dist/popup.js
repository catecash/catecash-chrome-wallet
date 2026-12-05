(() => {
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
    let e2 = Zt(n), o3 = n?.length, s = t !== void 0;
    if (!e2 || s && o3 !== t) {
      let c = r && `"${r}" `, i = s ? ` of length ${t}` : "", f = e2 ? `length=${o3}` : `type=${typeof n}`, a = c + "expected Uint8Array" + i + ", got " + f;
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
    } catch (o3) {
      throw o3 instanceof SyntaxError ? new RangeError(o3.message) : o3;
    }
    let t = n.length, r = t / 2;
    if (t % 2) throw new RangeError("hex string expected, got unpadded hex of length " + t);
    let e2 = new Uint8Array(r);
    for (let o3 = 0, s = 0; o3 < r; o3++, s += 2) {
      let c = ye(n.charCodeAt(s)), i = ye(n.charCodeAt(s + 1));
      if (c === void 0 || i === void 0) {
        let f = n[s] + n[s + 1];
        throw new RangeError('hex string expected, got non-hex character "' + f + '" at index ' + s);
      }
      e2[o3] = c * 16 + i;
    }
    return e2;
  }
  function Ee(...n) {
    let t = 0;
    for (let e2 = 0; e2 < n.length; e2++) {
      let o3 = n[e2];
      W(o3), t += o3.length;
    }
    let r = new Uint8Array(t);
    for (let e2 = 0, o3 = 0; e2 < n.length; e2++) {
      let s = n[e2];
      r.set(s, o3), o3 += s.length;
    }
    return r;
  }
  function Tt(n, t = {}) {
    let r = (o3, s) => n(s).update(o3).digest(), e2 = n(void 0);
    return r.outputLen = e2.outputLen, r.blockLen = e2.blockLen, r.canXOF = e2.canXOF, r.create = (o3) => n(o3), Object.assign(r, t), Object.freeze(r);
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
    constructor(t, r, e2, o3) {
      this.blockLen = t, this.outputLen = r, this.padOffset = e2, this.isLE = o3, this.buffer = new Uint8Array(t), this.view = Ot(this.buffer);
    }
    update(t) {
      ht(this), W(t);
      let { view: r, buffer: e2, blockLen: o3 } = this, s = t.length;
      for (let c = 0; c < s; ) {
        let i = Math.min(o3 - this.pos, s - c);
        if (i === o3) {
          let f = Ot(t);
          for (; o3 <= s - c; c += o3) this.process(f, c);
          continue;
        }
        e2.set(t.subarray(c, c + i), this.pos), this.pos += i, c += i, this.pos === o3 && (this.process(r, 0), this.pos = 0);
      }
      return this.length += t.length, this.roundClean(), this;
    }
    digestInto(t) {
      ht(this), Ft(t, this), this.finished = true;
      let { buffer: r, view: e2, blockLen: o3, isLE: s } = this, { pos: c } = this;
      r[c++] = 128, P(this.buffer.subarray(c)), this.padOffset > o3 - c && (this.process(e2, 0), c = 0);
      for (let h2 = c; h2 < o3; h2++) r[h2] = 0;
      e2.setBigUint64(o3 - 8, BigInt(this.length * 8), s), this.process(e2, 0);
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
      let { blockLen: r, buffer: e2, length: o3, finished: s, destroyed: c, pos: i } = this;
      return t.destroyed = c, t.finished = s, t.length = o3, t.pos = i, o3 % r && t.buffer.set(e2), t;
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
      let { A: t, B: r, C: e2, D: o3, E: s, F: c, G: i, H: f } = this;
      return [t, r, e2, o3, s, c, i, f];
    }
    set(t, r, e2, o3, s, c, i, f) {
      this.A = t | 0, this.B = r | 0, this.C = e2 | 0, this.D = o3 | 0, this.E = s | 0, this.F = c | 0, this.G = i | 0, this.H = f | 0;
    }
    process(t, r) {
      for (let h2 = 0; h2 < 16; h2++, r += 4) ot[h2] = t.getUint32(r, false);
      for (let h2 = 16; h2 < 64; h2++) {
        let v = ot[h2 - 15], p = ot[h2 - 2], S = G(v, 7) ^ G(v, 18) ^ v >>> 3, F = G(p, 17) ^ G(p, 19) ^ p >>> 10;
        ot[h2] = F + ot[h2 - 7] + S + ot[h2 - 16] | 0;
      }
      let { A: e2, B: o3, C: s, D: c, E: i, F: f, G: a, H: d } = this;
      for (let h2 = 0; h2 < 64; h2++) {
        let v = G(i, 6) ^ G(i, 11) ^ G(i, 25), p = d + v + Kt(i, f, a) + an[h2] + ot[h2] | 0, F = (G(e2, 2) ^ G(e2, 13) ^ G(e2, 22)) + Yt(e2, o3, s) | 0;
        d = a, a = f, f = i, i = c + p | 0, c = s, s = o3, o3 = e2, e2 = p + F | 0;
      }
      e2 = e2 + this.A | 0, o3 = o3 + this.B | 0, s = s + this.C | 0, c = c + this.D | 0, i = i + this.E | 0, f = f + this.F | 0, a = a + this.G | 0, d = d + this.H | 0, this.set(e2, o3, s, c, i, f, a, d);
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
    let e2 = (R) => new Uint8Array(R), o3 = Uint8Array.of(), s = Uint8Array.of(0), c = Uint8Array.of(1), i = 1e3, f = e2(n), a = e2(n), d = 0, h2 = () => {
      f.fill(1), a.fill(0), d = 0;
    }, v = (...R) => r(a, nt(f, ...R)), p = (R = o3) => {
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
    let o3 = (s, c) => Object.entries(s).forEach(([i, f]) => e2(i, f, c));
    o3(t, false), o3(r, true);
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
    let r = $(n, t), e2 = t, o3 = V, s = N, c = N, i = V;
    for (; r !== V; ) {
      let a = e2 / r, d = e2 - r * a, h2 = o3 - c * a, v = s - i * a;
      e2 = r, r = d, o3 = c, s = i, c = h2, i = v;
    }
    if (e2 !== N) throw new Error("invert: does not exist");
    return $(o3, t);
  }
  function ne(n, t, r) {
    let e2 = n;
    if (!e2.eql(e2.sqr(t), r)) throw new Error("Cannot find square root");
  }
  function qe(n, t) {
    let r = n, e2 = (r.ORDER + N) / He, o3 = r.pow(t, e2);
    return ne(r, o3, t), o3;
  }
  function bn(n, t) {
    let r = n, e2 = (r.ORDER - _e) / Le, o3 = r.mul(t, ft), s = r.pow(o3, e2), c = r.mul(t, s), i = r.mul(r.mul(c, ft), s), f = r.mul(c, r.sub(i, r.ONE));
    return ne(r, f, t), f;
  }
  function pn(n) {
    let t = mt(n), r = Ne(n), e2 = r(t, t.neg(t.ONE)), o3 = r(t, e2), s = r(t, t.neg(e2)), c = (n + ln) / Ue;
    return ((i, f) => {
      let a = i, d = a.pow(f, c), h2 = a.mul(d, e2), v = a.mul(d, o3), p = a.mul(d, s), S = a.eql(a.sqr(h2), f), F = a.eql(a.sqr(v), f);
      d = a.cmov(d, h2, S), h2 = a.cmov(p, v, F);
      let R = a.eql(a.sqr(h2), f), T = a.cmov(d, h2, R);
      return ne(a, T, f), T;
    });
  }
  function Ne(n) {
    if (n < Te) throw new Error("sqrt is not defined for small field");
    let t = n - N, r = 0;
    for (; t % ft === V; ) t /= ft, r++;
    let e2 = ft, o3 = mt(n);
    for (; Oe(o3, e2) === 1; ) if (e2++ > 1e3) throw new Error("Cannot find square root: probably non-prime P");
    if (r === 1) return qe;
    let s = o3.pow(e2, t), c = (t + N) / ft;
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
    let t = { ORDER: "bigint", BYTES: "number", BITS: "number" }, r = mn.reduce((e2, o3) => (e2[o3] = "function", e2), t);
    if (ct(n, r), Et(n.BYTES, "BYTES"), Et(n.BITS, "BITS"), n.BYTES < 1 || n.BITS < 1) throw new Error("invalid field: expected BYTES/BITS > 0");
    if (n.ORDER <= N) throw new Error("invalid field: expected ORDER > 1, got " + n.ORDER);
    return n;
  }
  function gn(n, t, r) {
    let e2 = n;
    if (r < V) throw new Error("invalid exponent, negatives unsupported");
    if (r === V) return e2.ONE;
    if (r === N) return t;
    let o3 = e2.ONE, s = t;
    for (; r > V; ) r & N && (o3 = e2.mul(o3, s)), s = e2.sqr(s), r >>= N;
    return o3;
  }
  function Dt(n, t, r = false) {
    let e2 = n, o3 = new Array(t.length).fill(r ? e2.ZERO : void 0), s = t.reduce((i, f, a) => e2.is0(f) ? i : (o3[a] = i, e2.mul(i, f)), e2.ONE), c = e2.inv(s);
    return t.reduceRight((i, f, a) => e2.is0(f) ? i : (o3[a] = e2.mul(i, o3[a]), e2.mul(i, f)), c), o3;
  }
  function Oe(n, t) {
    let r = n, e2 = (r.ORDER - N) / ft, o3 = r.pow(t, e2), s = r.eql(o3, r.ONE), c = r.eql(o3, r.ZERO), i = r.eql(o3, r.neg(r.ONE));
    if (!s && !c && !i) throw new Error("invalid Legendre symbol result");
    return s ? 1 : c ? 0 : -1;
  }
  function yn(n, t) {
    if (t !== void 0 && Xt(t), n <= V) throw new Error("invalid n length: expected positive n, got " + n);
    if (t !== void 0 && t < 1) throw new Error("invalid n length: expected positive bit length, got " + t);
    let r = xt(n);
    if (t !== void 0 && t < r) throw new Error(`invalid n length: expected bit length (${r}) >= n.length (${t})`);
    let e2 = t !== void 0 ? t : r, o3 = Math.ceil(e2 / 8);
    return { nBitLength: e2, nByteLength: o3 };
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
      let { nBitLength: o3, nByteLength: s } = yn(t, e2);
      if (s > 2048) throw new Error("invalid field: expected ORDER of <= 2048 bytes");
      this.ORDER = t, this.BITS = o3, this.BYTES = s, Object.freeze(this);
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
      let { _lengths: e2, BYTES: o3, isLE: s, ORDER: c, _mod: i } = this;
      if (e2) {
        if (t.length < 1 || !e2.includes(t.length) || t.length > o3) throw new Error("Field.fromBytes: expected " + e2 + " bytes, got " + t.length);
        let a = new Uint8Array(o3);
        a.set(t, s ? 0 : a.length - t.length), t = a;
      }
      if (t.length !== o3) throw new Error("Field.fromBytes: expected " + o3 + " bytes, got " + t.length);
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
    let e2 = n.length, o3 = De(t), s = Math.max(oe(t), 16);
    if (e2 < s || e2 > 1024) throw new Error("expected " + s + "-1024 bytes of input, got " + e2);
    let c = r ? Jt(n) : pt(n), i = $(c, t - N) + N;
    return r ? te(i, o3) : qt(i, o3);
  }
  var gt = BigInt(0);
  var at = BigInt(1);
  function St(n, t) {
    let r = t.negate();
    return n ? r : t;
  }
  function ae(n, t) {
    let r = Dt(n.Fp, t.map((e2) => e2.Z));
    return t.map((e2, o3) => n.fromAffine(e2.toAffine(r[o3])));
  }
  function Ve(n, t) {
    if (!Number.isSafeInteger(n) || n <= 0 || n > t) throw new Error("invalid window size, expected [1.." + t + "], got W=" + n);
  }
  function ie(n, t) {
    Ve(n, t);
    let r = Math.ceil(t / n) + 1, e2 = 2 ** (n - 1), o3 = 2 ** n, s = vt(n), c = BigInt(n);
    return { windows: r, windowSize: e2, mask: s, maxNumber: o3, shiftBy: c };
  }
  function Ce(n, t, r) {
    let { windowSize: e2, mask: o3, maxNumber: s, shiftBy: c } = r, i = Number(n & o3), f = n >> c;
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
      let o3 = t;
      for (; r > gt; ) r & at && (e2 = e2.add(o3)), o3 = o3.double(), r >>= at;
      return e2;
    }
    precomputeWindow(t, r) {
      let { windows: e2, windowSize: o3 } = ie(r, this.bits), s = [], c = t, i = c;
      for (let f = 0; f < e2; f++) {
        i = c, s.push(i);
        for (let a = 1; a < o3; a++) i = i.add(c), s.push(i);
        c = i.double();
      }
      return s;
    }
    wNAF(t, r, e2) {
      if (!this.Fn.isValid(e2)) throw new Error("invalid scalar");
      let o3 = this.ZERO, s = this.BASE, c = ie(t, this.bits);
      for (let i = 0; i < c.windows; i++) {
        let { nextN: f, offset: a, isZero: d, isNeg: h2, isNegF: v, offsetF: p } = Ce(e2, i, c);
        e2 = f, d ? s = s.add(St(v, r[p])) : o3 = o3.add(St(h2, r[a]));
      }
      return je(e2), { p: o3, f: s };
    }
    wNAFUnsafe(t, r, e2, o3 = this.ZERO) {
      let s = ie(t, this.bits);
      for (let c = 0; c < s.windows && e2 !== gt; c++) {
        let { nextN: i, offset: f, isZero: a, isNeg: d } = Ce(e2, c, s);
        if (e2 = i, !a) {
          let h2 = r[f];
          o3 = o3.add(d ? h2.negate() : h2);
        }
      }
      return je(e2), o3;
    }
    getPrecomputes(t, r, e2) {
      let o3 = ce.get(r);
      return o3 || (o3 = this.precomputeWindow(r, t), t !== 1 && (typeof e2 == "function" && (o3 = e2(o3)), ce.set(r, o3))), o3;
    }
    cached(t, r, e2) {
      let o3 = fe(t);
      return this.wNAF(o3, this.getPrecomputes(o3, t, e2), r);
    }
    unsafe(t, r, e2, o3) {
      let s = fe(t);
      return s === 1 ? this._unsafeLadder(t, r, o3) : this.wNAFUnsafe(s, this.getPrecomputes(s, t, e2), r, o3);
    }
    createCache(t, r) {
      Ve(r, this.bits), Ze.set(t, r), ce.delete(t);
    }
    hasCache(t) {
      return fe(t) !== 1;
    }
  };
  function Me(n, t, r, e2) {
    let o3 = t, s = n.ZERO, c = n.ZERO;
    for (; r > gt || e2 > gt; ) r & at && (s = s.add(o3)), e2 & at && (c = c.add(o3)), o3 = o3.double(), r >>= at, e2 >>= at;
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
    let o3 = ke(t.p, r.Fp, e2), s = ke(t.n, r.Fn, e2), i = ["Gx", "Gy", "a", n === "weierstrass" ? "b" : "d"];
    for (let f of i) if (!o3.isValid(t[f])) throw new Error(`CURVE.${f} must be valid field element of CURVE.Fp`);
    return t = Object.freeze(Object.assign({}, t)), { CURVE: t, Fp: o3, Fn: s };
  }
  function Ye(n, t) {
    return function(e2) {
      let o3 = n(e2);
      return { secretKey: o3, publicKey: t(o3) };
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
      let e2 = this.blockLen, o3 = new Uint8Array(e2);
      o3.set(r.length > e2 ? t.create().update(r).digest() : r);
      for (let s = 0; s < o3.length; s++) o3[s] ^= 54;
      this.iHash.update(o3), this.oHash = t.create();
      for (let s = 0; s < o3.length; s++) o3[s] ^= 106;
      this.oHash.update(o3), P(o3);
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
      let { oHash: r, iHash: e2, finished: o3, destroyed: s, blockLen: c, outputLen: i } = this;
      return t = t, t.finished = o3, t.destroyed = s, t.blockLen = c, t.outputLen = i, t.oHash = r._cloneInto(t.oHash), t.iHash = e2._cloneInto(t.iHash), t;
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
    let [[e2, o3], [s, c]] = t, i = Ge(c * n, r), f = Ge(-o3 * n, r), a = n - i * e2 - f * s, d = -i * o3 - f * c, h2 = a < Q, v = d < Q;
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
    let e2 = t.length / 2, o3 = Bt(e2);
    if (o3.length / 2 & 128) throw new r("tlv.encode: long form length too big");
    let s = e2 > 127 ? Bt(o3.length / 2 | 128) : "";
    return Bt(n) + s + o3 + t;
  }, decode(n, t) {
    let { Err: r } = X;
    t = D(t, void 0, "DER data");
    let e2 = 0;
    if (n < 0 || n > 255) throw new r("tlv.encode: wrong tag");
    if (t.length < 2 || t[e2++] !== n) throw new r("tlv.decode: wrong tlv");
    let o3 = t[e2++], s = !!(o3 & 128), c = 0;
    if (!s) c = o3;
    else {
      let f = o3 & 127;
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
    let { Err: t, _int: r, _tlv: e2 } = X, o3 = D(n, void 0, "signature"), { v: s, l: c } = e2.decode(48, o3);
    if (c.length) throw new t("invalid signature: left bytes after parsing");
    let { v: i, l: f } = e2.decode(2, s), { v: a, l: d } = e2.decode(2, f);
    if (d.length) throw new t("invalid signature: left bytes after parsing");
    return { r: r.decode(i), s: r.decode(a) };
  }, hexFromSig(n) {
    let { _tlv: t, _int: r } = X, e2 = t.encode(2, r.encode(n.r)), o3 = t.encode(2, r.encode(n.s)), s = e2 + o3;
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
    let r = Ke("weierstrass", n, t), e2 = r.Fp, o3 = r.Fn, s = r.CURVE, { h: c, n: i } = s;
    ct(t, {}, { allowInfinityPoint: "boolean", clearCofactor: "function", isTorsionFree: "function", fromBytes: "function", toBytes: "function", endo: "object" });
    let { endo: f, allowInfinityPoint: a } = t;
    if (f && (!e2.is0(s.a) || typeof f.beta != "bigint" || !Array.isArray(f.basises))) throw new Error('invalid endo: expected "beta": bigint and "basises": array');
    let d = Pe(e2, o3);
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
      return wn(U, f.basises, o3.ORDER);
    }
    function ut(U, l, y, E, b) {
      return y = new O(e2.mul(y.X, U), y.Y, y.Z), l = St(E, l), y = St(b, y), l.add(y);
    }
    class O {
      static BASE = new O(s.Gx, s.Gy, e2.ONE);
      static ZERO = new O(e2.ZERO, e2.ONE, e2.ZERO);
      static Fp = e2;
      static Fn = o3;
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
        if (!o3.isValidNot0(l)) throw new RangeError("invalid scalar: out of range");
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
        if (!o3.isValid(b)) throw new RangeError("invalid scalar: out of range");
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
    let dt = o3.BITS, J = new Ct(O, t.endo ? Math.ceil(dt / 2) : dt);
    return dt >= 8 && O.BASE.precompute(8), Object.freeze(O.prototype), Object.freeze(O), O;
  }
  function We(n) {
    return Uint8Array.of(n ? 2 : 3);
  }
  function Pe(n, t) {
    return { secretKey: t.BYTES, publicKey: 1 + n.BYTES, publicKeyUncompressed: 1 + 2 * n.BYTES, publicKeyHasPrefix: true, signature: 2 * t.BYTES };
  }
  function Bn(n, t = {}) {
    let { Fn: r } = n, e2 = t.randomBytes === void 0 ? Qt : t.randomBytes, o3 = Object.assign(Pe(n.Fp, r), { seed: Math.max(oe(r.ORDER), 16) });
    function s(p) {
      try {
        let S = r.fromBytes(p);
        return r.isValidNot0(S);
      } catch {
        return false;
      }
    }
    function c(p, S) {
      let { publicKey: F, publicKeyUncompressed: R } = o3;
      try {
        let T = p.length;
        return S === true && T !== F || S === false && T !== R ? false : !!n.fromBytes(p);
      } catch {
        return false;
      }
    }
    function i(p) {
      return p = p === void 0 ? e2(o3.seed) : p, se(D(p, o3.seed, "seed"), r.ORDER);
    }
    function f(p, S = true) {
      return n.BASE.multiply(r.fromBytes(p)).toBytes(S);
    }
    function a(p) {
      let { secretKey: S, publicKey: F, publicKeyUncompressed: R } = o3, T = r._lengths;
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
    return Object.freeze(h2), Object.freeze(o3), Object.freeze({ getPublicKey: f, getSharedSecret: d, keygen: v, Point: n, utils: h2, lengths: o3 });
  }
  function Qe(n, t, r = {}) {
    let e2 = t;
    At(e2), ct(r, {}, { hmac: "function", lowS: "boolean", randomBytes: "function", bits2int: "function", bits2int_modN: "function" }), r = Object.assign({}, r);
    let o3 = r.randomBytes === void 0 ? Qt : r.randomBytes, s = r.hmac === void 0 ? (b, u) => ze(e2, b, u) : r.hmac, { Fp: c, Fn: i } = n, { ORDER: f, BITS: a } = i, { keygen: d, getPublicKey: h2, getSharedSecret: v, utils: p, lengths: S } = Bn(n, r), F = { prehash: true, lowS: typeof r.lowS == "boolean" ? r.lowS : true, format: "compact", extraEntropy: false }, R = f * $e + st < c.ORDER;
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
        let k = w === true ? o3(S.secretKey) : w;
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
    let t = be.p, r = BigInt(3), e2 = BigInt(6), o3 = BigInt(11), s = BigInt(22), c = BigInt(23), i = BigInt(44), f = BigInt(88), a = n * n * n % t, d = a * a * n % t, h2 = M(d, r, t) * d % t, v = M(h2, r, t) * d % t, p = M(v, Je, t) * a % t, S = M(p, o3, t) * p % t, F = M(S, s, t) * S % t, R = M(F, i, t) * F % t, T = M(R, f, t) * R % t, L3 = M(T, i, t) * F % t, z = M(L3, r, t) * d % t, K = M(z, c, t) * S % t, H = M(K, e2, t) * a % t, Y = M(H, Je, t);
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
    for (let e2 = 0; e2 < 4; e2++) for (let o3 of r) o3.push(o3[e2].map((s) => An[s]));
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
      let { h0: t, h1: r, h2: e2, h3: o3, h4: s } = this;
      return [t, r, e2, o3, s];
    }
    set(t, r, e2, o3, s) {
      this.h0 = t | 0, this.h1 = r | 0, this.h2 = e2 | 0, this.h3 = o3 | 0, this.h4 = s | 0;
    }
    process(t, r) {
      for (let p = 0; p < 16; p++, r += 4) Vt[p] = t.getUint32(r, true);
      let e2 = this.h0 | 0, o3 = e2, s = this.h1 | 0, c = s, i = this.h2 | 0, f = i, a = this.h3 | 0, d = a, h2 = this.h4 | 0, v = h2;
      for (let p = 0; p < 5; p++) {
        let S = 4 - p, F = Tn[p], R = Hn[p], T = rn[p], L3 = on[p], z = On[p], K = In[p];
        for (let H = 0; H < 16; H++) {
          let Y = wt(e2 + tn(p, s, i, a) + Vt[T[H]] + F, z[H]) + h2 | 0;
          e2 = h2, h2 = a, a = wt(i, 10) | 0, i = s, s = Y;
        }
        for (let H = 0; H < 16; H++) {
          let Y = wt(o3 + tn(S, c, f, d) + Vt[L3[H]] + R, K[H]) + v | 0;
          o3 = v, v = d, d = wt(f, 10) | 0, f = c, c = Y;
        }
      }
      this.set(this.h1 + i + d | 0, this.h2 + a + v | 0, this.h3 + h2 + o3 | 0, this.h4 + e2 + c | 0, this.h0 + s + f | 0);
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
    const network2 = networks[networkId];
    if (!network2 || !pr(secret)) throw new Error("Invalid network or private key");
    const publicKey = hr(secret);
    const publicHash = br(await sha256(publicKey));
    const addressPayload = new Uint8Array(22);
    addressPayload.set(network2.address);
    addressPayload.set(publicHash, 2);
    const address2 = await base58Check(addressPayload);
    const wifPayload = new Uint8Array(34);
    wifPayload[0] = network2.wif;
    wifPayload.set(secret, 1);
    wifPayload[33] = 1;
    const wif = await base58Check(wifPayload);
    wifPayload.fill(0);
    addressPayload.fill(0);
    publicHash.fill(0);
    publicKey.fill(0);
    return { address: address2, wif };
  }
  function newSecret() {
    if (!globalThis.crypto?.getRandomValues || !globalThis.crypto?.subtle) {
      throw new Error("Secure browser cryptography unavailable");
    }
    let secret;
    do {
      secret = crypto.getRandomValues(new Uint8Array(32));
    } while (!pr(secret));
    return secret;
  }

  // src/accounts.js
  var secretPattern = /^[0-9a-f]{64}$/i;
  async function createAccounts() {
    const cate = newSecret();
    try {
      return { cateKey: Array.from(cate, (b) => b.toString(16).padStart(2, "0")).join("") };
    } finally {
      cate.fill(0);
    }
  }
  async function accountAddresses(secrets2, network2) {
    if (!secrets2 || !secretPattern.test(secrets2.cateKey)) throw new Error("Wallet contains an invalid Catecash key.");
    const cate = Uint8Array.from(secrets2.cateKey.match(/.{2}/g), (byte) => parseInt(byte, 16));
    try {
      return { cateAddress: (await addressAndWif(cate, network2)).address };
    } finally {
      cate.fill(0);
    }
  }
  async function cateWif(secrets2, network2) {
    if (!secretPattern.test(secrets2?.cateKey ?? "")) throw new Error("Wallet contains invalid Catecash key.");
    const cate = Uint8Array.from(secrets2.cateKey.match(/.{2}/g), (byte) => parseInt(byte, 16));
    try {
      return (await addressAndWif(cate, network2)).wif;
    } finally {
      cate.fill(0);
    }
  }

  // src/vault.js
  var encoder = new TextEncoder();
  var decoder = new TextDecoder();
  var ITERATIONS = 6e5;
  var toBase64 = (bytes) => btoa(String.fromCharCode(...bytes));
  var fromBase64 = (value) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  async function keyFor(password, salt) {
    const base = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function encryptVault(secrets2, password) {
    if (typeof password !== "string" || password.length < 12) throw new Error("Use a password of at least 12 characters.");
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await keyFor(password, salt);
    const payload = encoder.encode(JSON.stringify(secrets2));
    try {
      const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, payload));
      return { format: "catecash-chrome-wallet", version: 1, kdf: "PBKDF2-SHA256", iterations: ITERATIONS, cipher: "AES-256-GCM", salt: toBase64(salt), iv: toBase64(iv), ciphertext: toBase64(ciphertext) };
    } finally {
      payload.fill(0);
    }
  }
  async function decryptVault(vault2, password) {
    if (!vault2 || vault2.format !== "catecash-chrome-wallet" || vault2.version !== 1 || vault2.kdf !== "PBKDF2-SHA256" || vault2.iterations !== ITERATIONS || vault2.cipher !== "AES-256-GCM") throw new Error("Unsupported wallet backup.");
    let salt, iv, ciphertext;
    try {
      salt = fromBase64(vault2.salt);
      iv = fromBase64(vault2.iv);
      ciphertext = fromBase64(vault2.ciphertext);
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

  // src/networks.js
  var CATE_NETWORKS = Object.freeze({
    mainnet: { label: "Mainnet", chain: "catecash-mainnet", genesis: "050bf7476db81684aeb38337fc931bd8bc4480fde43fb0a14fef172f85c5c323", explorer: "https://scan.catecash.com", gateway: "https://wallet.catecash.com" },
    testnet: { label: "Testnet", chain: "catecash-testnet", genesis: "15999c77e978a180c2f3fe2ec8478f8123e5c923f20bedaaf1b156fc38c4dda2", explorer: "https://scan-testnet.catecash.com", gateway: "https://plugin-wallet-test.catecash.com" },
    devnet: { label: "Devnet", chain: "catecash-devnet", genesis: "6b9c4d783359202111571c123309b2c0511d1bf9036f74dee4921f04e1f0a9cf", explorer: "https://scan-devnet.catecash.com", gateway: "https://scan-devnet.catecash.com/api/browser-wallet" }
  });
  function formatUnits(raw, places) {
    if (!/^(0|[1-9]\d*)$/.test(String(raw))) throw new Error("Invalid balance from network.");
    const value = BigInt(raw);
    const divisor = 10n ** BigInt(places);
    const whole = value / divisor;
    const fraction = String(value % divisor).padStart(places, "0").replace(/0+$/, "");
    return `${whole}${fraction ? "." + fraction : ""}`;
  }
  async function cateBalance(networkId, address2, fetchImpl = fetch) {
    const network2 = CATE_NETWORKS[networkId];
    if (!network2) throw new Error("Unknown Catecash network.");
    const statusResponse = await fetchImpl(network2.explorer + "/api/status", { cache: "no-store" });
    if (!statusResponse.ok) throw new Error("Catecash explorer is unavailable.");
    const status = await statusResponse.json();
    if (status.chain !== network2.chain || status.genesisHash?.toLowerCase() !== network2.genesis) throw new Error("Catecash explorer network identity does not match.");
    const response = await fetchImpl(network2.explorer + "/api/address/" + encodeURIComponent(address2), { cache: "no-store" });
    if (!response.ok) throw new Error("Catecash balance is unavailable.");
    const data = await response.json();
    if (data.address !== address2 || data.unit !== "catemoto" || !/^(0|[1-9]\d*)$/.test(String(data.balance))) throw new Error("Catecash explorer returned invalid balance data.");
    return data.balance;
  }

  // src/cate-signer.js
  var encoder2 = new TextEncoder();
  var decoder2 = new TextDecoder();
  var signerPromise;
  async function createSigner(bytes) {
    const { instance } = await WebAssembly.instantiate(bytes, {});
    const { memory, alloc, dealloc, sign_json: signJson } = instance.exports;
    return (request) => {
      if (!Object.hasOwn(CATE_NETWORKS, request?.network)) throw new Error("Unknown Catecash network.");
      const input = encoder2.encode(JSON.stringify({
        ...request,
        entropy_hex: Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("")
      }));
      const inputLength = input.length;
      const pointer = alloc(inputLength);
      if (!pointer) throw new Error("Catecash signer could not allocate memory.");
      new Uint8Array(memory.buffer, pointer, inputLength).set(input);
      input.fill(0);
      let resultPointer;
      try {
        resultPointer = signJson(pointer, inputLength);
        if (!resultPointer) throw new Error("Catecash signer rejected the request.");
        const view2 = new DataView(memory.buffer);
        const size = view2.getUint32(resultPointer, true);
        if (size > 5e5) throw new Error("Catecash signer returned an oversized result.");
        const response = JSON.parse(decoder2.decode(new Uint8Array(memory.buffer, resultPointer + 4, size)));
        if (response.error) throw new Error(response.error);
        if (!response.ok?.raw_hex) throw new Error("Catecash signer returned no transaction.");
        return response.ok;
      } finally {
        dealloc(pointer, inputLength);
        if (resultPointer) {
          const size = new DataView(memory.buffer).getUint32(resultPointer, true);
          if (size <= 5e5) dealloc(resultPointer, size + 4);
        }
      }
    };
  }
  async function loadSigner() {
    signerPromise ??= fetch(chrome.runtime.getURL("catecash_browser_engine.wasm")).then(async (response) => {
      if (!response.ok) throw new Error("Catecash signer module is missing.");
      return createSigner(await response.arrayBuffer());
    });
    return signerPromise;
  }

  // src/cate-gateway.js
  function gatewayNetwork(network2) {
    if (!Object.hasOwn(CATE_NETWORKS, network2)) throw new Error("Unknown Catecash network.");
    return CATE_NETWORKS[network2];
  }
  function assertNetwork(data, expected) {
    if (data?.chain !== expected.chain || data?.genesis !== expected.genesis || !Number.isSafeInteger(data.height) || data.height < 1) throw new Error("Gateway has the wrong Catecash chain.");
    return data;
  }
  async function json(response) {
    if (!response.ok) {
      const error = new Error(response.status === 422 ? "The Catecash node rejected the transaction." : "Catecash gateway is unavailable.");
      error.status = response.status;
      throw error;
    }
    return response.json();
  }
  async function gatewayStatus(network2) {
    const expected = gatewayNetwork(network2);
    return assertNetwork(await json(await fetch(expected.gateway + "/status", { cache: "no-store" })), expected);
  }
  async function spendableUtxos(network2, address2) {
    const expected = gatewayNetwork(network2);
    const url = expected.gateway;
    const [status, data] = await Promise.all([
      fetch(url + "/status").then(json),
      fetch(url + "/utxos/" + encodeURIComponent(address2)).then(json)
    ]);
    assertNetwork(status, expected);
    assertNetwork(data, expected);
    if (data.address !== address2 || !Array.isArray(data.utxos) || Math.abs(status.height - data.height) > 2) throw new Error("Gateway returned inconsistent UTXOs.");
    return data;
  }
  async function broadcastCate(network2, rawHex) {
    const expected = gatewayNetwork(network2);
    const result = await json(await fetch(expected.gateway + "/broadcast", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ raw_hex: rawHex, chain: expected.chain, genesis: expected.genesis })
    }));
    assertNetwork(result, expected);
    if (!/^[0-9a-fA-F]{64}$/.test(result.txid)) throw new Error("Gateway returned an invalid transaction ID.");
    return result.txid;
  }

  // src/cate20.js
  var EXPLORER = CATE_NETWORKS.devnet.explorer;
  var MAX_AMOUNT = (1n << 128n) - 1n;
  var MAX_NONCE = (1n << 64n) - 1n;
  var TICKER = /^[a-z0-9]{1,8}$/;
  function uint(text, max) {
    return typeof text === "string" && /^(0|[1-9]\d{0,38})$/.test(text) && BigInt(text) <= max;
  }
  async function tokenAccount(address2, fetchImpl = fetch) {
    const response = await fetchImpl(EXPLORER + "/api/tokens/" + encodeURIComponent(address2), { cache: "no-store" });
    if (!response.ok) throw new Error("The DevNet token indexer is unavailable.");
    const account = await response.json();
    if (account?.network !== "devnet" || account.address !== address2 || !Number.isSafeInteger(account.scannedHeight) || account.scannedHeight < 1 || !Number.isSafeInteger(account.tip) || account.tip < account.scannedHeight || !uint(account.nextNonce, MAX_NONCE) || !Array.isArray(account.tokens)) {
      throw new Error("The indexer returned invalid DevNet token data.");
    }
    const tickers = /* @__PURE__ */ new Set();
    for (const token of account.tokens) {
      if (typeof token?.ticker !== "string" || !TICKER.test(token.ticker) || tickers.has(token.ticker) || !uint(token.amount, MAX_AMOUNT) || token.amount === "0" || !Number.isInteger(token.decimals) || token.decimals < 0 || token.decimals > 18) {
        throw new Error("The indexer returned invalid token balances.");
      }
      tickers.add(token.ticker);
    }
    return account;
  }
  function tokenAmount(text, decimals) {
    if (!/^(0|[1-9]\d{0,38})(\.\d{1,18})?$/.test(text)) throw new Error("Enter a valid token amount.");
    const [whole, fraction = ""] = text.split(".");
    if (fraction.length > decimals) throw new Error(`This token supports up to ${decimals} decimal places.`);
    const units = BigInt(whole) * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, "0") || "0");
    if (units <= 0n || units > MAX_AMOUNT) throw new Error("Enter a positive amount within the token range.");
    return units.toString();
  }
  function assertFreshTokenAccount(account, chainHeight) {
    if (account.scannedHeight < account.tip || Math.abs(account.scannedHeight - chainHeight) > 2) {
      throw new Error("The DevNet token indexer is catching up. Refresh before sending.");
    }
  }
  async function tokenTransactionMined(txid, fetchImpl = fetch) {
    const response = await fetchImpl(EXPLORER + "/api/tx/" + encodeURIComponent(txid), { cache: "no-store" });
    if (response.status === 404) return false;
    if (!response.ok) throw new Error("The DevNet transaction status is unavailable.");
    const transaction = await response.json();
    if (transaction?.txid !== txid || !Number.isSafeInteger(transaction.confirmations)) {
      throw new Error("The explorer returned invalid transaction status.");
    }
    return transaction.confirmations > 0;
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
      const D3 = M2(a * A);
      const x1y1 = X1 + Y1;
      const E = M2(M2(x1y1 * x1y1) - A - B);
      const G3 = D3 + B;
      const F = G3 - C2;
      const H = D3 - B;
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
      const D3 = M2(Z1 * Z2);
      const E = M2((X1 + Y1) * (X2 + Y2) - A - B);
      const F = M2(D3 - C2);
      const G3 = M2(D3 + C2);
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
    const { pointBytes: P4, scalar: s } = e2;
    const r = modL_LE(rBytes);
    const R = G2.multiply(r).toBytes();
    const hashable = concatBytes(R, P4, msg);
    const finish = (hashed) => {
      const S = modN(r + modL_LE(hashed) * s);
      return abytes(concatBytes(R, numTo32bLE(S)), L2);
    };
    return { hashable, finish };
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
  function isSolanaError(e2, code) {
    const isSolanaError2 = e2 instanceof Error && e2.name === "SolanaError";
    if (isSolanaError2) {
      if (code !== void 0) {
        return e2.context.__code === code;
      }
      return true;
    }
    return false;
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
  function getEncodedSize(value, encoder3) {
    return "fixedSize" in encoder3 ? encoder3.fixedSize : encoder3.getSizeFromValue(value);
  }
  function createEncoder(encoder3) {
    return Object.freeze({
      ...encoder3,
      encode: (value) => {
        const bytes = new Uint8Array(getEncodedSize(value, encoder3));
        encoder3.write(value, bytes, 0);
        return bytes;
      }
    });
  }
  function createDecoder(decoder3) {
    return Object.freeze({
      ...decoder3,
      decode: (bytes, offset = 0) => decoder3.read(bytes, offset)[0]
    });
  }
  function isFixedSize(codec) {
    return "fixedSize" in codec && typeof codec.fixedSize === "number";
  }
  function assertIsFixedSize(codec) {
    if (!isFixedSize(codec)) {
      throw new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_FIXED_LENGTH);
    }
  }
  function isVariableSize(codec) {
    return !isFixedSize(codec);
  }
  function combineCodec(encoder3, decoder3) {
    if (isFixedSize(encoder3) !== isFixedSize(decoder3)) {
      throw new SolanaError(SOLANA_ERROR__CODECS__ENCODER_DECODER_SIZE_COMPATIBILITY_MISMATCH);
    }
    if (isFixedSize(encoder3) && isFixedSize(decoder3) && encoder3.fixedSize !== decoder3.fixedSize) {
      throw new SolanaError(SOLANA_ERROR__CODECS__ENCODER_DECODER_FIXED_SIZE_MISMATCH, {
        decoderFixedSize: decoder3.fixedSize,
        encoderFixedSize: encoder3.fixedSize
      });
    }
    if (!isFixedSize(encoder3) && !isFixedSize(decoder3) && encoder3.maxSize !== decoder3.maxSize) {
      throw new SolanaError(SOLANA_ERROR__CODECS__ENCODER_DECODER_MAX_SIZE_MISMATCH, {
        decoderMaxSize: decoder3.maxSize,
        encoderMaxSize: encoder3.maxSize
      });
    }
    return {
      ...decoder3,
      ...encoder3,
      decode: decoder3.decode,
      encode: encoder3.encode,
      read: decoder3.read,
      write: encoder3.write
    };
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
  function addEncoderSizePrefix(encoder3, prefix) {
    const write = ((value, bytes, offset) => {
      const encoderBytes = encoder3.encode(value);
      offset = prefix.write(encoderBytes.length, bytes, offset);
      bytes.set(encoderBytes, offset);
      return offset + encoderBytes.length;
    });
    if (isFixedSize(prefix) && isFixedSize(encoder3)) {
      return createEncoder({ ...encoder3, fixedSize: prefix.fixedSize + encoder3.fixedSize, write });
    }
    const prefixMaxSize = isFixedSize(prefix) ? prefix.fixedSize : prefix.maxSize ?? null;
    const encoderMaxSize = isFixedSize(encoder3) ? encoder3.fixedSize : encoder3.maxSize ?? null;
    const maxSize = prefixMaxSize !== null && encoderMaxSize !== null ? prefixMaxSize + encoderMaxSize : null;
    return createEncoder({
      ...encoder3,
      ...maxSize !== null ? { maxSize } : {},
      getSizeFromValue: (value) => {
        const encoderSize = getEncodedSize(value, encoder3);
        return getEncodedSize(encoderSize, prefix) + encoderSize;
      },
      write
    });
  }
  function fixEncoderSize(encoder3, fixedBytes) {
    return createEncoder({
      fixedSize: fixedBytes,
      write: (value, bytes, offset) => {
        const variableByteArray = encoder3.encode(value);
        const fixedByteArray = variableByteArray.length > fixedBytes ? variableByteArray.slice(0, fixedBytes) : variableByteArray;
        bytes.set(fixedByteArray, offset);
        return offset + fixedBytes;
      }
    });
  }
  function fixDecoderSize(decoder3, fixedBytes) {
    return createDecoder({
      fixedSize: fixedBytes,
      read: (bytes, offset) => {
        assertByteArrayHasEnoughBytesForCodec("fixCodecSize", fixedBytes, bytes, offset);
        if (offset > 0 || bytes.length > fixedBytes) {
          bytes = bytes.slice(offset, offset + fixedBytes);
        }
        if (isFixedSize(decoder3)) {
          bytes = fixBytes(bytes, decoder3.fixedSize);
        }
        const [value] = decoder3.read(bytes, 0);
        return [value, offset + fixedBytes];
      }
    });
  }
  function transformEncoder(encoder3, unmap) {
    return createEncoder({
      ...isVariableSize(encoder3) ? { ...encoder3, getSizeFromValue: (value) => encoder3.getSizeFromValue(unmap(value)) } : encoder3,
      write: (value, bytes, offset) => encoder3.write(unmap(value), bytes, offset)
    });
  }

  // node_modules/@solana/codecs-strings/dist/index.browser.mjs
  function assertValidBaseString(alphabet4, testValue, givenValue = testValue) {
    if (!testValue.match(new RegExp(`^[${alphabet4}]*$`))) {
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
        alphabet: alphabet4,
        base: alphabet4.length,
        value: givenValue
      });
    }
  }
  var getBaseXEncoder = (alphabet4) => {
    return createEncoder({
      getSizeFromValue: (value) => {
        const [leadingZeroes, tailChars] = partitionLeadingZeroes(value, alphabet4[0]);
        if (!tailChars) return value.length;
        const base10Number = getBigIntFromBaseX(tailChars, alphabet4);
        return leadingZeroes.length + Math.ceil(base10Number.toString(16).length / 2);
      },
      write(value, bytes, offset) {
        assertValidBaseString(alphabet4, value);
        if (value === "") return offset;
        const [leadingZeroes, tailChars] = partitionLeadingZeroes(value, alphabet4[0]);
        if (!tailChars) {
          bytes.set(new Uint8Array(leadingZeroes.length).fill(0), offset);
          return offset + leadingZeroes.length;
        }
        let base10Number = getBigIntFromBaseX(tailChars, alphabet4);
        const tailBytes = [];
        while (base10Number > 0n) {
          tailBytes.unshift(Number(base10Number % 256n));
          base10Number /= 256n;
        }
        const bytesToAdd = [...Array(leadingZeroes.length).fill(0), ...tailBytes];
        bytes.set(bytesToAdd, offset);
        return offset + bytesToAdd.length;
      }
    });
  };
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
  function partitionLeadingZeroes(value, zeroCharacter) {
    const [leadingZeros, tailChars] = value.split(new RegExp(`((?!${zeroCharacter}).*)`));
    return [leadingZeros, tailChars];
  }
  function getBigIntFromBaseX(value, alphabet4) {
    const base = BigInt(alphabet4.length);
    let sum = 0n;
    for (const char of value) {
      sum *= base;
      sum += BigInt(alphabet4.indexOf(char));
    }
    return sum;
  }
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
  var getBase58Encoder = () => getBaseXEncoder(alphabet2);
  var getBase58Decoder = () => getBaseXDecoder(alphabet2);
  var MAX_BYTES_PER_CHAR_CODE_CALL = 32768;
  function getBinaryString(bytes) {
    let binaryString = "";
    for (let offset = 0; offset < bytes.length; offset += MAX_BYTES_PER_CHAR_CODE_CALL) {
      binaryString += String.fromCharCode(...bytes.subarray(offset, offset + MAX_BYTES_PER_CHAR_CODE_CALL));
    }
    return binaryString;
  }
  var getBase64Decoder = () => {
    {
      return createDecoder({
        read(bytes, offset = 0) {
          const value = btoa(getBinaryString(bytes.subarray(offset)));
          return [value, bytes.length];
        }
      });
    }
  };
  var e = globalThis.TextDecoder;
  var o = globalThis.TextEncoder;

  // node_modules/@solana/assertions/dist/index.browser.mjs
  function assertIsSecureContext() {
    if (!globalThis.isSecureContext) {
      throw new SolanaError(SOLANA_ERROR__SUBTLE_CRYPTO__DISALLOWED_IN_INSECURE_CONTEXT);
    }
  }
  function assertDigestCapabilityIsAvailable() {
    assertIsSecureContext();
    if (typeof globalThis.crypto === "undefined" || typeof globalThis.crypto.subtle?.digest !== "function") {
      throw new SolanaError(SOLANA_ERROR__SUBTLE_CRYPTO__DIGEST_UNIMPLEMENTED);
    }
  }

  // node_modules/@solana/addresses/dist/index.browser.mjs
  var memoizedBase58Encoder;
  var memoizedBase58Decoder;
  function getMemoizedBase58Encoder() {
    if (!memoizedBase58Encoder) memoizedBase58Encoder = getBase58Encoder();
    return memoizedBase58Encoder;
  }
  function getMemoizedBase58Decoder() {
    if (!memoizedBase58Decoder) memoizedBase58Decoder = getBase58Decoder();
    return memoizedBase58Decoder;
  }
  function isAddress(putativeAddress) {
    if (
      // Lowest address (32 bytes of zeroes)
      putativeAddress.length < 32 || // Highest address (32 bytes of 255)
      putativeAddress.length > 44
    ) {
      return false;
    }
    const base58Encoder = getMemoizedBase58Encoder();
    try {
      return base58Encoder.encode(putativeAddress).byteLength === 32;
    } catch {
      return false;
    }
  }
  function assertIsAddress(putativeAddress) {
    if (
      // Lowest address (32 bytes of zeroes)
      putativeAddress.length < 32 || // Highest address (32 bytes of 255)
      putativeAddress.length > 44
    ) {
      throw new SolanaError(SOLANA_ERROR__ADDRESSES__STRING_LENGTH_OUT_OF_RANGE, {
        actualLength: putativeAddress.length
      });
    }
    const base58Encoder = getMemoizedBase58Encoder();
    const bytes = base58Encoder.encode(putativeAddress);
    const numBytes = bytes.byteLength;
    if (numBytes !== 32) {
      throw new SolanaError(SOLANA_ERROR__ADDRESSES__INVALID_BYTE_LENGTH, {
        actualLength: numBytes
      });
    }
  }
  function address(putativeAddress) {
    assertIsAddress(putativeAddress);
    return putativeAddress;
  }
  function getAddressEncoder() {
    return transformEncoder(
      fixEncoderSize(getMemoizedBase58Encoder(), 32),
      (value) => address(typeof value === "string" ? value : value.address)
    );
  }
  function getAddressDecoder() {
    return fixDecoderSize(getMemoizedBase58Decoder(), 32);
  }
  function getAddressCodec() {
    return combineCodec(getAddressEncoder(), getAddressDecoder());
  }
  function getAddressComparator() {
    return new Intl.Collator("en", {
      caseFirst: "lower",
      ignorePunctuation: false,
      localeMatcher: "best fit",
      numeric: false,
      sensitivity: "variant",
      usage: "sort"
    }).compare;
  }
  var D2 = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;
  var P3 = 57896044618658097711785492504343953926634992332820282019728792003956564819949n;
  var RM12 = 19681161376707505956807079304988542015446066515923890162744021073123829784752n;
  function mod(a) {
    const r = a % P3;
    return r >= 0n ? r : P3 + r;
  }
  function pow22(x, power) {
    let r = x;
    while (power-- > 0n) {
      r *= r;
      r %= P3;
    }
    return r;
  }
  function pow_2_252_32(x) {
    const x2 = x * x % P3;
    const b2 = x2 * x % P3;
    const b4 = pow22(b2, 2n) * b2 % P3;
    const b5 = pow22(b4, 1n) * x % P3;
    const b10 = pow22(b5, 5n) * b5 % P3;
    const b20 = pow22(b10, 10n) * b10 % P3;
    const b40 = pow22(b20, 20n) * b20 % P3;
    const b80 = pow22(b40, 40n) * b40 % P3;
    const b160 = pow22(b80, 80n) * b80 % P3;
    const b240 = pow22(b160, 80n) * b80 % P3;
    const b250 = pow22(b240, 10n) * b10 % P3;
    const pow_p_5_8 = pow22(b250, 2n) * x % P3;
    return pow_p_5_8;
  }
  function uvRatio2(u, v) {
    const v3 = mod(v * v * v);
    const v7 = mod(v3 * v3 * v);
    const pow = pow_2_252_32(u * v7);
    let x = mod(u * v3 * pow);
    const vx2 = mod(v * x * x);
    const root1 = x;
    const root2 = mod(x * RM12);
    const useRoot1 = vx2 === u;
    const useRoot2 = vx2 === mod(-u);
    const noRoot = vx2 === mod(-u * RM12);
    if (useRoot1) x = root1;
    if (useRoot2 || noRoot) x = root2;
    if ((mod(x) & 1n) === 1n) x = mod(-x);
    if (!useRoot1 && !useRoot2) {
      return null;
    }
    return x;
  }
  function pointIsOnCurve(y, lastByte) {
    const y2 = mod(y * y);
    const u = mod(y2 - 1n);
    const v = mod(D2 * y2 + 1n);
    const x = uvRatio2(u, v);
    if (x === null) {
      return false;
    }
    const isLastByteOdd = (lastByte & 128) !== 0;
    if (x === 0n && isLastByteOdd) {
      return false;
    }
    return true;
  }
  function byteToHex(byte) {
    const hexString = byte.toString(16);
    if (hexString.length === 1) {
      return `0${hexString}`;
    } else {
      return hexString;
    }
  }
  function decompressPointBytes(bytes) {
    const hexString = bytes.reduce((acc, byte, ii) => `${byteToHex(ii === 31 ? byte & -129 : byte)}${acc}`, "");
    const integerLiteralString = `0x${hexString}`;
    return BigInt(integerLiteralString);
  }
  function compressedPointBytesAreOnCurve(bytes) {
    if (bytes.byteLength !== 32) {
      return false;
    }
    const y = decompressPointBytes(bytes);
    return pointIsOnCurve(y, bytes[31]);
  }
  function isOffCurveAddress(putativeOffCurveAddress) {
    const addressBytes = getAddressCodec().encode(putativeOffCurveAddress);
    return compressedPointBytesAreOnCurve(addressBytes) === false;
  }
  var MAX_SEED_LENGTH = 32;
  var MAX_SEEDS = 16;
  var PDA_MARKER_BYTES = [
    // The string 'ProgramDerivedAddress'
    80,
    114,
    111,
    103,
    114,
    97,
    109,
    68,
    101,
    114,
    105,
    118,
    101,
    100,
    65,
    100,
    100,
    114,
    101,
    115,
    115
  ];
  async function createProgramDerivedAddress({ programAddress, seeds }) {
    assertDigestCapabilityIsAvailable();
    if (seeds.length > MAX_SEEDS) {
      throw new SolanaError(SOLANA_ERROR__ADDRESSES__MAX_NUMBER_OF_PDA_SEEDS_EXCEEDED, {
        actual: seeds.length,
        maxSeeds: MAX_SEEDS
      });
    }
    let textEncoder;
    const seedBytes = seeds.reduce((acc, seed, ii) => {
      const bytes = typeof seed === "string" ? (textEncoder ||= new TextEncoder()).encode(seed) : seed;
      if (bytes.byteLength > MAX_SEED_LENGTH) {
        throw new SolanaError(SOLANA_ERROR__ADDRESSES__MAX_PDA_SEED_LENGTH_EXCEEDED, {
          actual: bytes.byteLength,
          index: ii,
          maxSeedLength: MAX_SEED_LENGTH
        });
      }
      acc.push(...bytes);
      return acc;
    }, []);
    const base58EncodedAddressCodec = getAddressCodec();
    const programAddressBytes = base58EncodedAddressCodec.encode(programAddress);
    const addressBytesBuffer = await crypto.subtle.digest(
      "SHA-256",
      new Uint8Array([...seedBytes, ...programAddressBytes, ...PDA_MARKER_BYTES])
    );
    const addressBytes = new Uint8Array(addressBytesBuffer);
    if (compressedPointBytesAreOnCurve(addressBytes)) {
      throw new SolanaError(SOLANA_ERROR__ADDRESSES__INVALID_SEEDS_POINT_ON_CURVE);
    }
    return base58EncodedAddressCodec.decode(addressBytes);
  }
  async function getProgramDerivedAddress({
    programAddress,
    seeds
  }) {
    let bumpSeed = 255;
    while (bumpSeed > 0) {
      try {
        const address2 = await createProgramDerivedAddress({
          programAddress,
          seeds: [...seeds, new Uint8Array([bumpSeed])]
        });
        return [address2, bumpSeed];
      } catch (e2) {
        if (isSolanaError(e2, SOLANA_ERROR__ADDRESSES__INVALID_SEEDS_POINT_ON_CURVE)) {
          bumpSeed--;
        } else {
          throw e2;
        }
      }
    }
    throw new SolanaError(SOLANA_ERROR__ADDRESSES__FAILED_TO_FIND_VIABLE_PDA_BUMP_SEED);
  }

  // node_modules/@solana/codecs-numbers/dist/index.browser.mjs
  function assertNumberIsBetweenForCodec(codecDescription, min, max, value) {
    if (value < min || value > max) {
      throw new SolanaError(SOLANA_ERROR__CODECS__NUMBER_OUT_OF_RANGE, {
        codecDescription,
        max,
        min,
        value
      });
    }
  }
  function isLittleEndian(config) {
    return config?.endian === 1 ? false : true;
  }
  function numberEncoderFactory(input) {
    return createEncoder({
      fixedSize: input.size,
      write(value, bytes, offset) {
        if (input.range) {
          assertNumberIsBetweenForCodec(input.name, input.range[0], input.range[1], value);
        }
        const arrayBuffer = new ArrayBuffer(input.size);
        input.set(new DataView(arrayBuffer), value, isLittleEndian(input.config));
        bytes.set(new Uint8Array(arrayBuffer), offset);
        return offset + input.size;
      }
    });
  }
  var getShortU16Encoder = () => createEncoder({
    getSizeFromValue: (value) => {
      if (value <= 127) return 1;
      if (value <= 16383) return 2;
      return 3;
    },
    maxSize: 3,
    write: (value, bytes, offset) => {
      assertNumberIsBetweenForCodec("shortU16", 0, 65535, value);
      const shortU16Bytes = [0];
      for (let ii = 0; ; ii += 1) {
        const alignedValue = Number(value) >> ii * 7;
        if (alignedValue === 0) {
          break;
        }
        const nextSevenBits = 127 & alignedValue;
        shortU16Bytes[ii] = nextSevenBits;
        if (ii > 0) {
          shortU16Bytes[ii - 1] |= 128;
        }
      }
      bytes.set(shortU16Bytes, offset);
      return offset + shortU16Bytes.length;
    }
  });
  var getU16Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "u16",
    range: [0, Number("0xffff")],
    set: (view2, value, le2) => view2.setUint16(0, Number(value), le2),
    size: 2
  });
  var getU32Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "u32",
    range: [0, Number("0xffffffff")],
    set: (view2, value, le2) => view2.setUint32(0, Number(value), le2),
    size: 4
  });
  var getU64Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "u64",
    range: [0n, BigInt("0xffffffffffffffff")],
    set: (view2, value, le2) => view2.setBigUint64(0, BigInt(value), le2),
    size: 8
  });
  var getU8Encoder = () => numberEncoderFactory({
    name: "u8",
    range: [0, Number("0xff")],
    set: (view2, value) => view2.setUint8(0, Number(value)),
    size: 1
  });

  // node_modules/@solana/codecs-data-structures/dist/index.browser.mjs
  function assertValidNumberOfItemsForCodec(codecDescription, expected, actual) {
    if (expected !== actual) {
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_NUMBER_OF_ITEMS, {
        actual,
        codecDescription,
        expected
      });
    }
  }
  function maxCodecSizes(sizes) {
    return sizes.reduce(
      (all, size) => all === null || size === null ? null : Math.max(all, size),
      0
    );
  }
  function sumCodecSizes(sizes) {
    return sizes.reduce((all, size) => all === null || size === null ? null : all + size, 0);
  }
  function getFixedSize(codec) {
    return isFixedSize(codec) ? codec.fixedSize : null;
  }
  function getMaxSize(codec) {
    return isFixedSize(codec) ? codec.fixedSize : codec.maxSize ?? null;
  }
  function getArrayEncoder(item, config = {}) {
    const size = config.size ?? getU32Encoder();
    assertValidSize(size);
    const itemSize = getFixedSize(item);
    assertItemCodecSupportsSizeStrategy(config.description ?? "array", size, itemSize);
    const fixedSize = computeArrayLikeCodecSize(size, itemSize);
    const maxSize = computeArrayLikeCodecSize(size, getMaxSize(item)) ?? void 0;
    return createEncoder({
      ...fixedSize !== null ? { fixedSize } : {
        getSizeFromValue: (array) => {
          const prefixSize = isPrefixSize(size) ? getEncodedSize(array.length, size) : 0;
          const suffixSize = isSentinelSize(size) && size.strategy !== "omitted" ? size.sentinel.length : 0;
          return prefixSize + suffixSize + [...array].reduce((all, value) => all + getEncodedSize(value, item), 0);
        },
        maxSize
      },
      write: (array, bytes, offset) => {
        if (typeof size === "number") {
          assertValidNumberOfItemsForCodec(config.description ?? "array", size, array.length);
        }
        if (isPrefixSize(size)) {
          offset = size.write(array.length, bytes, offset);
        }
        array.forEach((value) => {
          offset = item.write(value, bytes, offset);
        });
        if (isSentinelSize(size) && size.strategy !== "omitted") {
          bytes.set(size.sentinel, offset);
          offset += size.sentinel.length;
        }
        return offset;
      }
    });
  }
  function computeArrayLikeCodecSize(size, itemSize) {
    if (typeof size !== "number") return null;
    if (size === 0) return 0;
    return itemSize === null ? null : itemSize * size;
  }
  function isPrefixSize(size) {
    return typeof size === "object" && size !== null && !isSentinelSize(size);
  }
  function isSentinelSize(size) {
    return typeof size === "object" && size !== null && "__kind" in size && size.__kind === "sentinel";
  }
  function assertValidSize(size) {
    if (isSentinelSize(size) && size.sentinel.length === 0) {
      throw new SolanaError(SOLANA_ERROR__CODECS__SENTINEL_MUST_NOT_BE_EMPTY);
    }
  }
  function assertItemCodecSupportsSizeStrategy(codecDescription, size, itemFixedSize) {
    if (itemFixedSize !== 0) return;
    if (size === "remainder" || isSentinelSize(size)) {
      throw new SolanaError(SOLANA_ERROR__CODECS__UNEXPECTED_ZERO_FIXED_SIZE_ITEM_FOR_ARRAY_LIKE_SIZE_STRATEGY, {
        codecDescription,
        sizeStrategy: size === "remainder" ? "remainder" : "sentinel"
      });
    }
  }
  function getBooleanEncoder(config = {}) {
    return transformEncoder(config.size ?? getU8Encoder(), (value) => value ? 1 : 0);
  }
  function getBytesEncoder() {
    return createEncoder({
      getSizeFromValue: (value) => value.length,
      write: (value, bytes, offset) => {
        bytes.set(value, offset);
        return offset + value.length;
      }
    });
  }
  function getConstantEncoder(constant) {
    return createEncoder({
      fixedSize: constant.length,
      write: (_, bytes, offset) => {
        bytes.set(constant, offset);
        return offset + constant.length;
      }
    });
  }
  function getTupleEncoder(items, config) {
    const fixedSize = sumCodecSizes(items.map(getFixedSize));
    const maxSize = sumCodecSizes(items.map(getMaxSize)) ?? void 0;
    return createEncoder({
      ...fixedSize === null ? {
        getSizeFromValue: (value) => items.map((item, index) => getEncodedSize(value[index], item)).reduce((all, one) => all + one, 0),
        maxSize
      } : { fixedSize },
      write: (value, bytes, offset) => {
        assertValidNumberOfItemsForCodec(config?.description ?? "tuple", items.length, value.length);
        items.forEach((item, index) => {
          offset = item.write(value[index], bytes, offset);
        });
        return offset;
      }
    });
  }
  function getUnionEncoder(variants, getIndexFromValue) {
    const fixedSize = getUnionFixedSize(variants);
    const write = (variant, bytes, offset) => {
      const index = getIndexFromValue(variant);
      assertValidVariantIndex(variants, index);
      return variants[index].write(variant, bytes, offset);
    };
    if (fixedSize !== null) {
      return createEncoder({ fixedSize, write });
    }
    const maxSize = getUnionMaxSize(variants);
    return createEncoder({
      ...maxSize !== null ? { maxSize } : {},
      getSizeFromValue: (variant) => {
        const index = getIndexFromValue(variant);
        assertValidVariantIndex(variants, index);
        return getEncodedSize(variant, variants[index]);
      },
      write
    });
  }
  function assertValidVariantIndex(variants, index) {
    if (typeof variants[index] === "undefined") {
      throw new SolanaError(SOLANA_ERROR__CODECS__UNION_VARIANT_OUT_OF_RANGE, {
        maxRange: variants.length - 1,
        minRange: 0,
        variant: index
      });
    }
  }
  function getUnionFixedSize(variants) {
    if (variants.length === 0) return 0;
    if (!isFixedSize(variants[0])) return null;
    const variantSize = variants[0].fixedSize;
    const sameSizedVariants = variants.every((variant) => isFixedSize(variant) && variant.fixedSize === variantSize);
    return sameSizedVariants ? variantSize : null;
  }
  function getUnionMaxSize(variants) {
    return maxCodecSizes(variants.map((variant) => getMaxSize(variant)));
  }
  function getUnitEncoder() {
    return createEncoder({
      fixedSize: 0,
      write: (_value, _bytes, offset) => offset
    });
  }
  function getNullableEncoder(item, config = {}) {
    const prefix = (() => {
      if (config.prefix === null) {
        return transformEncoder(getUnitEncoder(), (_boolean) => void 0);
      }
      return getBooleanEncoder({ size: config.prefix ?? getU8Encoder() });
    })();
    const noneValue = (() => {
      if (config.noneValue === "zeroes") {
        assertIsFixedSize(item);
        return fixEncoderSize(getUnitEncoder(), item.fixedSize);
      }
      if (!config.noneValue) {
        return getUnitEncoder();
      }
      return getConstantEncoder(config.noneValue);
    })();
    return getUnionEncoder(
      [
        transformEncoder(getTupleEncoder([prefix, noneValue]), (_value) => [
          false,
          void 0
        ]),
        transformEncoder(getTupleEncoder([prefix, item]), (value) => [true, value])
      ],
      (variant) => Number(variant !== null)
    );
  }
  function getPatternMatchEncoder(patterns) {
    return getUnionEncoder(
      patterns.map(([, encoder3]) => encoder3),
      (value) => {
        const index = patterns.findIndex(([predicate]) => predicate(value));
        if (index === -1) {
          throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_PATTERN_MATCH_VALUE);
        }
        return index;
      }
    );
  }
  function getPredicateEncoder(predicate, ifTrue, ifFalse) {
    return getUnionEncoder(
      [ifTrue, ifFalse],
      (value) => predicate(value) ? 0 : 1
    );
  }
  function getStructEncoder(fields) {
    const fieldCodecs = fields.map(([, codec]) => codec);
    const fixedSize = sumCodecSizes(fieldCodecs.map(getFixedSize));
    const maxSize = sumCodecSizes(fieldCodecs.map(getMaxSize)) ?? void 0;
    return createEncoder({
      ...fixedSize === null ? {
        getSizeFromValue: (value) => fields.map(([key, codec]) => getEncodedSize(value[key], codec)).reduce((all, one) => all + one, 0),
        maxSize
      } : { fixedSize },
      write: (struct, bytes, offset) => {
        fields.forEach(([key, codec]) => {
          offset = codec.write(struct[key], bytes, offset);
        });
        return offset;
      }
    });
  }

  // node_modules/@solana/instructions/dist/index.browser.mjs
  var AccountRole = /* @__PURE__ */ ((AccountRole2) => {
    AccountRole2[AccountRole2["WRITABLE_SIGNER"] = /* 3 */
    3] = "WRITABLE_SIGNER";
    AccountRole2[AccountRole2["READONLY_SIGNER"] = /* 2 */
    2] = "READONLY_SIGNER";
    AccountRole2[AccountRole2["WRITABLE"] = /* 1 */
    1] = "WRITABLE";
    AccountRole2[AccountRole2["READONLY"] = /* 0 */
    0] = "READONLY";
    return AccountRole2;
  })(AccountRole || {});
  var IS_SIGNER_BITMASK = 2;
  var IS_WRITABLE_BITMASK = 1;
  function isSignerRole(role) {
    return role >= 2;
  }
  function isWritableRole(role) {
    return (role & IS_WRITABLE_BITMASK) !== 0;
  }
  function mergeRoles(roleA, roleB) {
    return roleA | roleB;
  }
  function upgradeRoleToSigner(role) {
    return role | IS_SIGNER_BITMASK;
  }

  // node_modules/@solana/rpc-types/dist/index.browser.mjs
  function isBlockhash(putativeBlockhash) {
    return isAddress(putativeBlockhash);
  }
  function assertIsBlockhash(putativeBlockhash) {
    try {
      assertIsAddress(putativeBlockhash);
    } catch (error) {
      if (isSolanaError(error, SOLANA_ERROR__ADDRESSES__STRING_LENGTH_OUT_OF_RANGE)) {
        throw new SolanaError(SOLANA_ERROR__BLOCKHASH_STRING_LENGTH_OUT_OF_RANGE, error.context);
      }
      if (isSolanaError(error, SOLANA_ERROR__ADDRESSES__INVALID_BYTE_LENGTH)) {
        throw new SolanaError(SOLANA_ERROR__INVALID_BLOCKHASH_BYTE_LENGTH, error.context);
      }
      throw error;
    }
  }
  function blockhash(putativeBlockhash) {
    assertIsBlockhash(putativeBlockhash);
    return putativeBlockhash;
  }

  // node_modules/@solana/transaction-messages/dist/index.browser.mjs
  function isTransactionMessageWithBlockhashLifetime(transactionMessage) {
    return "lifetimeConstraint" in transactionMessage && typeof transactionMessage.lifetimeConstraint.blockhash === "string" && typeof transactionMessage.lifetimeConstraint.lastValidBlockHeight === "bigint" && isBlockhash(transactionMessage.lifetimeConstraint.blockhash);
  }
  function setTransactionMessageLifetimeUsingBlockhash(blockhashLifetimeConstraint, transactionMessage) {
    if ("lifetimeConstraint" in transactionMessage && transactionMessage.lifetimeConstraint && "blockhash" in transactionMessage.lifetimeConstraint && transactionMessage.lifetimeConstraint.blockhash === blockhashLifetimeConstraint.blockhash && transactionMessage.lifetimeConstraint.lastValidBlockHeight === blockhashLifetimeConstraint.lastValidBlockHeight) {
      return transactionMessage;
    }
    return Object.freeze({
      ...transactionMessage,
      lifetimeConstraint: Object.freeze(blockhashLifetimeConstraint)
    });
  }
  var MAX_SUPPORTED_TRANSACTION_VERSION = 1;
  var memoizedU8Encoder;
  function getMemoizedU8Encoder() {
    if (!memoizedU8Encoder) memoizedU8Encoder = getU8Encoder();
    return memoizedU8Encoder;
  }
  function getMessageHeaderEncoder() {
    return getStructEncoder([
      ["numSignerAccounts", getMemoizedU8Encoder()],
      ["numReadonlySignerAccounts", getMemoizedU8Encoder()],
      ["numReadonlyNonSignerAccounts", getMemoizedU8Encoder()]
    ]);
  }
  var memoizedGetInstructionEncoder;
  function getInstructionEncoder() {
    if (!memoizedGetInstructionEncoder) {
      memoizedGetInstructionEncoder = transformEncoder(
        getStructEncoder([
          ["programAddressIndex", getU8Encoder()],
          ["accountIndices", getArrayEncoder(getU8Encoder(), { size: getShortU16Encoder() })],
          ["data", addEncoderSizePrefix(getBytesEncoder(), getShortU16Encoder())]
        ]),
        // Convert an instruction to have all fields defined
        (instruction) => {
          if (instruction.accountIndices !== void 0 && instruction.data !== void 0) {
            return instruction;
          }
          return {
            ...instruction,
            accountIndices: instruction.accountIndices ?? [],
            data: instruction.data ?? new Uint8Array(0)
          };
        }
      );
    }
    return memoizedGetInstructionEncoder;
  }
  function assertValidBaseString2(alphabet4, testValue, givenValue = testValue) {
    if (!testValue.match(new RegExp(`^[${alphabet4}]*$`))) {
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
        alphabet: alphabet4,
        base: alphabet4.length,
        value: givenValue
      });
    }
  }
  var getBaseXEncoder2 = (alphabet4) => {
    return createEncoder({
      getSizeFromValue: (value) => {
        const [leadingZeroes, tailChars] = partitionLeadingZeroes2(value, alphabet4[0]);
        if (!tailChars) return value.length;
        const base10Number = getBigIntFromBaseX2(tailChars, alphabet4);
        return leadingZeroes.length + Math.ceil(base10Number.toString(16).length / 2);
      },
      write(value, bytes, offset) {
        assertValidBaseString2(alphabet4, value);
        if (value === "") return offset;
        const [leadingZeroes, tailChars] = partitionLeadingZeroes2(value, alphabet4[0]);
        if (!tailChars) {
          bytes.set(new Uint8Array(leadingZeroes.length).fill(0), offset);
          return offset + leadingZeroes.length;
        }
        let base10Number = getBigIntFromBaseX2(tailChars, alphabet4);
        const tailBytes = [];
        while (base10Number > 0n) {
          tailBytes.unshift(Number(base10Number % 256n));
          base10Number /= 256n;
        }
        const bytesToAdd = [...Array(leadingZeroes.length).fill(0), ...tailBytes];
        bytes.set(bytesToAdd, offset);
        return offset + bytesToAdd.length;
      }
    });
  };
  function partitionLeadingZeroes2(value, zeroCharacter) {
    const [leadingZeros, tailChars] = value.split(new RegExp(`((?!${zeroCharacter}).*)`));
    return [leadingZeros, tailChars];
  }
  function getBigIntFromBaseX2(value, alphabet4) {
    const base = BigInt(alphabet4.length);
    let sum = 0n;
    for (const char of value) {
      sum *= base;
      sum += BigInt(alphabet4.indexOf(char));
    }
    return sum;
  }
  var alphabet22 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  var getBase58Encoder2 = () => getBaseXEncoder2(alphabet22);
  function getLifetimeTokenEncoder() {
    return transformEncoder(
      getNullableEncoder(fixEncoderSize(getBase58Encoder2(), 32), {
        noneValue: "zeroes",
        prefix: null
      }),
      (token) => token ?? null
    );
  }
  function getMessageEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["header", getMessageHeaderEncoder()],
        ["staticAccounts", getArrayEncoder(getAddressEncoder(), { size: getShortU16Encoder() })],
        ["lifetimeToken", getLifetimeTokenEncoder()],
        ["instructions", getArrayEncoder(getInstructionEncoder(), { size: getShortU16Encoder() })]
      ]),
      (value) => ({
        ...value,
        lifetimeToken: "lifetimeToken" in value ? value.lifetimeToken : void 0
      })
    );
  }
  var VERSION_FLAG_MASK = 128;
  function getTransactionVersionEncoder() {
    return createEncoder({
      getSizeFromValue: (value) => value === "legacy" ? 0 : 1,
      maxSize: 1,
      write: (value, bytes, offset) => {
        if (value === "legacy") {
          return offset;
        }
        if (value < 0 || value > 127) {
          throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_OUT_OF_RANGE, {
            actualVersion: value
          });
        }
        if (value > MAX_SUPPORTED_TRANSACTION_VERSION) {
          throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
            unsupportedVersion: value
          });
        }
        bytes.set([value | VERSION_FLAG_MASK], offset);
        return offset + 1;
      }
    });
  }
  function getTransactionVersionDecoder() {
    return createDecoder({
      maxSize: 1,
      read: (bytes, offset) => {
        const firstByte = bytes[offset];
        if ((firstByte & VERSION_FLAG_MASK) === 0) {
          return ["legacy", offset];
        } else {
          const version = firstByte ^ VERSION_FLAG_MASK;
          if (version > MAX_SUPPORTED_TRANSACTION_VERSION) {
            throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
              unsupportedVersion: version
            });
          }
          return [version, offset + 1];
        }
      }
    });
  }
  var memoizedAddressTableLookupEncoder;
  function getAddressTableLookupEncoder() {
    if (!memoizedAddressTableLookupEncoder) {
      const indexEncoder = getArrayEncoder(getU8Encoder(), { size: getShortU16Encoder() });
      memoizedAddressTableLookupEncoder = getStructEncoder([
        ["lookupTableAddress", getAddressEncoder()],
        ["writableIndexes", indexEncoder],
        ["readonlyIndexes", indexEncoder]
      ]);
    }
    return memoizedAddressTableLookupEncoder;
  }
  function getMessageEncoder2() {
    return transformEncoder(
      getStructEncoder([
        ["version", getTransactionVersionEncoder()],
        ["header", getMessageHeaderEncoder()],
        ["staticAccounts", getArrayEncoder(getAddressEncoder(), { size: getShortU16Encoder() })],
        ["lifetimeToken", getLifetimeTokenEncoder()],
        ["instructions", getArrayEncoder(getInstructionEncoder(), { size: getShortU16Encoder() })],
        ["addressTableLookups", getArrayEncoder(getAddressTableLookupEncoder(), { size: getShortU16Encoder() })]
      ]),
      (value) => ({
        ...value,
        addressTableLookups: value.addressTableLookups ?? [],
        lifetimeToken: "lifetimeToken" in value ? value.lifetimeToken : void 0
      })
    );
  }
  var MIN_HEAP_SIZE = 32 * 1024;
  var MAX_HEAP_SIZE = 256 * 1024;
  var TRANSACTION_CONFIG_PRIORITY_FEE_LAMPORTS_BIT_MASK = 3;
  var TRANSACTION_CONFIG_COMPUTE_UNIT_LIMIT_BIT_MASK = 4;
  var TRANSACTION_CONFIG_LOADED_ACCOUNTS_DATA_SIZE_LIMIT_BIT_MASK = 8;
  var TRANSACTION_CONFIG_HEAP_SIZE_BIT_MASK = 16;
  function getCompiledTransactionConfigValueEncoder() {
    return getPatternMatchEncoder([
      [
        (value) => value.kind === "u32",
        transformEncoder(getStructEncoder([["value", getU32Encoder()]]), (value) => value)
      ],
      [
        (value) => value.kind === "u64",
        transformEncoder(getStructEncoder([["value", getU64Encoder()]]), (value) => value)
      ]
    ]);
  }
  function getCompiledTransactionConfigValuesEncoder() {
    return getArrayEncoder(getCompiledTransactionConfigValueEncoder(), { size: "remainder" });
  }
  function getInstructionHeaderEncoder() {
    return getStructEncoder([
      ["programAccountIndex", getU8Encoder()],
      ["numInstructionAccounts", getU8Encoder()],
      ["numInstructionDataBytes", getU16Encoder()]
    ]);
  }
  function getInstructionPayloadEncoder() {
    return getStructEncoder([
      ["instructionAccountIndices", getArrayEncoder(getU8Encoder(), { size: "remainder" })],
      ["instructionData", getBytesEncoder()]
    ]);
  }
  function getMessageEncoder3() {
    return transformEncoder(
      getStructEncoder([
        ["version", getTransactionVersionEncoder()],
        ["header", getMessageHeaderEncoder()],
        ["configMask", getU32Encoder()],
        ["lifetimeToken", getLifetimeTokenEncoder()],
        ["numInstructions", getU8Encoder()],
        ["numStaticAccounts", getU8Encoder()],
        ["staticAccounts", getArrayEncoder(getAddressEncoder(), { size: "remainder" })],
        ["configValues", getCompiledTransactionConfigValuesEncoder()],
        ["instructionHeaders", getArrayEncoder(getInstructionHeaderEncoder(), { size: "remainder" })],
        ["instructionPayloads", getArrayEncoder(getInstructionPayloadEncoder(), { size: "remainder" })]
      ]),
      (value) => ({
        ...value,
        lifetimeToken: "lifetimeToken" in value ? value.lifetimeToken : void 0
      })
    );
  }
  function getCompiledTransactionMessageEncoder() {
    return transformEncoder(
      getPatternMatchEncoder([
        [(m) => m.version === "legacy", getMessageEncoder()],
        [(m) => m.version === 0, getMessageEncoder2()],
        [(m) => m.version === 1, getMessageEncoder3()]
      ]),
      (value) => {
        if (value.version !== "legacy" && value.version > MAX_SUPPORTED_TRANSACTION_VERSION) {
          throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
            unsupportedVersion: value.version
          });
        }
        return value;
      }
    );
  }
  function upsert(addressMap, address2, update) {
    addressMap[address2] = update(addressMap[address2] ?? { role: AccountRole.READONLY });
  }
  var TYPE2 = Symbol("AddressMapTypeProperty");
  function getAddressMapFromInstructions(feePayer, instructions) {
    const addressMap = {
      [feePayer]: { [TYPE2]: 0, role: AccountRole.WRITABLE_SIGNER }
    };
    const addressesOfInvokedPrograms = /* @__PURE__ */ new Set();
    for (const instruction of instructions) {
      upsert(addressMap, instruction.programAddress, (entry) => {
        addressesOfInvokedPrograms.add(instruction.programAddress);
        if (TYPE2 in entry) {
          if (isWritableRole(entry.role)) {
            switch (entry[TYPE2]) {
              case 0:
                throw new SolanaError(SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_CANNOT_PAY_FEES, {
                  programAddress: instruction.programAddress
                });
              default:
                throw new SolanaError(SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE, {
                  programAddress: instruction.programAddress
                });
            }
          }
          if (entry[TYPE2] === 1) {
            return entry;
          }
        }
        return { [TYPE2]: 1, role: AccountRole.READONLY };
      });
      if (!instruction.accounts) {
        continue;
      }
      for (const account of instruction.accounts) {
        upsert(addressMap, account.address, (entry) => {
          const {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            address: _,
            ...accountMeta
          } = account;
          if (TYPE2 in entry) {
            switch (entry[TYPE2]) {
              case 0:
                return entry;
              case 1: {
                const nextRole = mergeRoles(entry.role, accountMeta.role);
                if (
                  // Check to see if this address represents a program that is invoked
                  // in this transaction.
                  addressesOfInvokedPrograms.has(account.address)
                ) {
                  if (isWritableRole(accountMeta.role)) {
                    throw new SolanaError(
                      SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE,
                      {
                        programAddress: account.address
                      }
                    );
                  }
                  if (entry.role !== nextRole) {
                    return {
                      ...entry,
                      role: nextRole
                    };
                  } else {
                    return entry;
                  }
                } else {
                  if (entry.role !== nextRole) {
                    return {
                      ...entry,
                      role: nextRole
                    };
                  } else {
                    return entry;
                  }
                }
              }
            }
          }
          return {
            ...accountMeta,
            [TYPE2]: 1
            /* STATIC */
          };
        });
      }
    }
    return addressMap;
  }
  function getOrderedAccountsFromAddressMap(addressMap) {
    let addressComparator;
    const orderedAccounts = Object.entries(addressMap).sort(([leftAddress, leftEntry], [rightAddress, rightEntry]) => {
      if (leftEntry[TYPE2] !== rightEntry[TYPE2]) {
        if (leftEntry[TYPE2] === 0) {
          return -1;
        } else if (rightEntry[TYPE2] === 0) {
          return 1;
        } else if (leftEntry[TYPE2] === 1) {
          return -1;
        } else if (rightEntry[TYPE2] === 1) {
          return 1;
        }
      }
      const leftIsSigner = isSignerRole(leftEntry.role);
      if (leftIsSigner !== isSignerRole(rightEntry.role)) {
        return leftIsSigner ? -1 : 1;
      }
      const leftIsWritable = isWritableRole(leftEntry.role);
      if (leftIsWritable !== isWritableRole(rightEntry.role)) {
        return leftIsWritable ? -1 : 1;
      }
      addressComparator ||= getAddressComparator();
      return addressComparator(leftAddress, rightAddress);
    }).map(([address2, addressMeta]) => ({
      address: address2,
      ...addressMeta
    }));
    return orderedAccounts;
  }
  function getCompiledMessageHeader(orderedAccounts) {
    let numReadonlyNonSignerAccounts = 0;
    let numReadonlySignerAccounts = 0;
    let numSignerAccounts = 0;
    for (const account of orderedAccounts) {
      if ("lookupTableAddress" in account) {
        break;
      }
      const accountIsWritable = isWritableRole(account.role);
      if (isSignerRole(account.role)) {
        numSignerAccounts++;
        if (!accountIsWritable) {
          numReadonlySignerAccounts++;
        }
      } else if (!accountIsWritable) {
        numReadonlyNonSignerAccounts++;
      }
    }
    return {
      numReadonlyNonSignerAccounts,
      numReadonlySignerAccounts,
      numSignerAccounts
    };
  }
  function getAccountIndex(orderedAccounts) {
    const out = {};
    for (const [index, account] of orderedAccounts.entries()) {
      out[account.address] = index;
    }
    return out;
  }
  function getCompiledInstructions(instructions, orderedAccounts) {
    const accountIndex = getAccountIndex(orderedAccounts);
    return instructions.map(({ accounts, data, programAddress }) => {
      return {
        programAddressIndex: accountIndex[programAddress],
        ...accounts ? { accountIndices: accounts.map(({ address: address2 }) => accountIndex[address2]) } : null,
        ...data ? { data } : null
      };
    });
  }
  function getCompiledLifetimeToken(lifetimeConstraint) {
    if ("nonce" in lifetimeConstraint) {
      return lifetimeConstraint.nonce;
    }
    return lifetimeConstraint.blockhash;
  }
  function compileTransactionMessage(transactionMessage) {
    const addressMap = getAddressMapFromInstructions(
      transactionMessage.feePayer.address,
      transactionMessage.instructions
    );
    const orderedAccounts = getOrderedAccountsFromAddressMap(addressMap);
    const numAccounts = orderedAccounts.length;
    if (numAccounts > 64) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES, {
        actualCount: numAccounts,
        maxAllowed: 64
      });
    }
    const numSigners = orderedAccounts.filter((account) => isSignerRole(account.role)).length;
    if (numSigners > 12) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES, {
        actualCount: numSigners,
        maxAllowed: 12
      });
    }
    const numInstructions = transactionMessage.instructions.length;
    if (numInstructions > 64) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS, {
        actualCount: numInstructions,
        maxAllowed: 64
      });
    }
    for (let i = 0; i < transactionMessage.instructions.length; i++) {
      const numAccountsInInstruction = transactionMessage.instructions[i].accounts?.length ?? 0;
      if (numAccountsInInstruction > 255) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION, {
          actualCount: numAccountsInInstruction,
          instructionIndex: i,
          maxAllowed: 255
        });
      }
    }
    const lifetimeConstraint = transactionMessage.lifetimeConstraint;
    return {
      ...lifetimeConstraint ? { lifetimeToken: getCompiledLifetimeToken(lifetimeConstraint) } : null,
      header: getCompiledMessageHeader(orderedAccounts),
      instructions: getCompiledInstructions(transactionMessage.instructions, orderedAccounts),
      staticAccounts: orderedAccounts.map((account) => account.address),
      version: transactionMessage.version
    };
  }
  function upsert2(addressMap, address2, update) {
    addressMap[address2] = update(addressMap[address2] ?? { role: AccountRole.READONLY });
  }
  var TYPE22 = Symbol("AddressMapTypeProperty");
  function getAddressMapFromInstructions2(feePayer, instructions) {
    const addressMap = {
      [feePayer]: { [TYPE22]: 0, role: AccountRole.WRITABLE_SIGNER }
    };
    const addressesOfInvokedPrograms = /* @__PURE__ */ new Set();
    for (const instruction of instructions) {
      upsert2(addressMap, instruction.programAddress, (entry) => {
        addressesOfInvokedPrograms.add(instruction.programAddress);
        if (TYPE22 in entry) {
          if (isWritableRole(entry.role)) {
            switch (entry[TYPE22]) {
              case 0:
                throw new SolanaError(SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_CANNOT_PAY_FEES, {
                  programAddress: instruction.programAddress
                });
              default:
                throw new SolanaError(SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE, {
                  programAddress: instruction.programAddress
                });
            }
          }
          if (entry[TYPE22] === 2) {
            return entry;
          }
        }
        return { [TYPE22]: 2, role: AccountRole.READONLY };
      });
      let addressComparator;
      if (!instruction.accounts) {
        continue;
      }
      for (const account of instruction.accounts) {
        upsert2(addressMap, account.address, (entry) => {
          const {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            address: _,
            ...accountMeta
          } = account;
          if (TYPE22 in entry) {
            switch (entry[TYPE22]) {
              case 0:
                return entry;
              case 1: {
                const nextRole = mergeRoles(entry.role, accountMeta.role);
                if ("lookupTableAddress" in accountMeta) {
                  const shouldReplaceEntry = (
                    // Consider using the new LOOKUP_TABLE if its address is different...
                    entry.lookupTableAddress !== accountMeta.lookupTableAddress && // ...and sorts before the existing one.
                    (addressComparator ||= getAddressComparator())(
                      accountMeta.lookupTableAddress,
                      entry.lookupTableAddress
                    ) < 0
                  );
                  if (shouldReplaceEntry) {
                    return {
                      [TYPE22]: 1,
                      ...accountMeta,
                      role: nextRole
                    };
                  }
                } else if (isSignerRole(accountMeta.role)) {
                  return {
                    [TYPE22]: 2,
                    role: nextRole
                  };
                }
                if (entry.role !== nextRole) {
                  return {
                    ...entry,
                    role: nextRole
                  };
                } else {
                  return entry;
                }
              }
              case 2: {
                const nextRole = mergeRoles(entry.role, accountMeta.role);
                if (
                  // Check to see if this address represents a program that is invoked
                  // in this transaction.
                  addressesOfInvokedPrograms.has(account.address)
                ) {
                  if (isWritableRole(accountMeta.role)) {
                    throw new SolanaError(
                      SOLANA_ERROR__TRANSACTION__INVOKED_PROGRAMS_MUST_NOT_BE_WRITABLE,
                      {
                        programAddress: account.address
                      }
                    );
                  }
                  if (entry.role !== nextRole) {
                    return {
                      ...entry,
                      role: nextRole
                    };
                  } else {
                    return entry;
                  }
                } else if ("lookupTableAddress" in accountMeta && // Static accounts can be 'upgraded' to lookup table accounts as
                // long as they are not require to sign the transaction.
                !isSignerRole(entry.role)) {
                  return {
                    ...accountMeta,
                    [TYPE22]: 1,
                    role: nextRole
                  };
                } else {
                  if (entry.role !== nextRole) {
                    return {
                      ...entry,
                      role: nextRole
                    };
                  } else {
                    return entry;
                  }
                }
              }
            }
          }
          if ("lookupTableAddress" in accountMeta) {
            return {
              ...accountMeta,
              [TYPE22]: 1
              /* LOOKUP_TABLE */
            };
          } else {
            return {
              ...accountMeta,
              [TYPE22]: 2
              /* STATIC */
            };
          }
        });
      }
    }
    return addressMap;
  }
  function getOrderedAccountsFromAddressMap2(addressMap) {
    let addressComparator;
    const orderedAccounts = Object.entries(addressMap).sort(([leftAddress, leftEntry], [rightAddress, rightEntry]) => {
      if (leftEntry[TYPE22] !== rightEntry[TYPE22]) {
        if (leftEntry[TYPE22] === 0) {
          return -1;
        } else if (rightEntry[TYPE22] === 0) {
          return 1;
        } else if (leftEntry[TYPE22] === 2) {
          return -1;
        } else if (rightEntry[TYPE22] === 2) {
          return 1;
        }
      }
      const leftIsSigner = isSignerRole(leftEntry.role);
      if (leftIsSigner !== isSignerRole(rightEntry.role)) {
        return leftIsSigner ? -1 : 1;
      }
      const leftIsWritable = isWritableRole(leftEntry.role);
      if (leftIsWritable !== isWritableRole(rightEntry.role)) {
        return leftIsWritable ? -1 : 1;
      }
      addressComparator ||= getAddressComparator();
      if (leftEntry[TYPE22] === 1 && rightEntry[TYPE22] === 1 && leftEntry.lookupTableAddress !== rightEntry.lookupTableAddress) {
        return addressComparator(leftEntry.lookupTableAddress, rightEntry.lookupTableAddress);
      } else {
        return addressComparator(leftAddress, rightAddress);
      }
    }).map(([address2, addressMeta]) => ({
      address: address2,
      ...addressMeta
    }));
    return orderedAccounts;
  }
  function getCompiledAddressTableLookups(orderedAccounts) {
    const index = {};
    for (const account of orderedAccounts) {
      if (!("lookupTableAddress" in account)) {
        continue;
      }
      const entry = index[account.lookupTableAddress] ||= {
        readonlyIndexes: [],
        writableIndexes: []
      };
      if (account.role === AccountRole.WRITABLE) {
        entry.writableIndexes.push(account.addressIndex);
      } else {
        entry.readonlyIndexes.push(account.addressIndex);
      }
    }
    return Object.keys(index).sort(getAddressComparator()).map((lookupTableAddress) => ({
      lookupTableAddress,
      ...index[lookupTableAddress]
    }));
  }
  function getAccountIndex2(orderedAccounts) {
    const out = {};
    for (const [index, account] of orderedAccounts.entries()) {
      out[account.address] = index;
    }
    return out;
  }
  function getCompiledInstructions2(instructions, orderedAccounts) {
    const accountIndex = getAccountIndex2(orderedAccounts);
    return instructions.map(({ accounts, data, programAddress }) => {
      return {
        programAddressIndex: accountIndex[programAddress],
        ...accounts ? { accountIndices: accounts.map(({ address: address2 }) => accountIndex[address2]) } : null,
        ...data ? { data } : null
      };
    });
  }
  function getCompiledStaticAccounts(orderedAccounts) {
    const firstLookupTableAccountIndex = orderedAccounts.findIndex((account) => "lookupTableAddress" in account);
    const orderedStaticAccounts = firstLookupTableAccountIndex === -1 ? orderedAccounts : orderedAccounts.slice(0, firstLookupTableAccountIndex);
    return orderedStaticAccounts.map(({ address: address2 }) => address2);
  }
  function compileTransactionMessage2(transactionMessage) {
    const addressMap = getAddressMapFromInstructions2(
      transactionMessage.feePayer.address,
      transactionMessage.instructions
    );
    const orderedAccounts = getOrderedAccountsFromAddressMap2(addressMap);
    const numAccounts = orderedAccounts.length;
    if (numAccounts > 64) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES, {
        actualCount: numAccounts,
        maxAllowed: 64
      });
    }
    const numSigners = orderedAccounts.filter((account) => isSignerRole(account.role)).length;
    if (numSigners > 12) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES, {
        actualCount: numSigners,
        maxAllowed: 12
      });
    }
    const numInstructions = transactionMessage.instructions.length;
    if (numInstructions > 64) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS, {
        actualCount: numInstructions,
        maxAllowed: 64
      });
    }
    for (let i = 0; i < transactionMessage.instructions.length; i++) {
      const numAccountsInInstruction = transactionMessage.instructions[i].accounts?.length ?? 0;
      if (numAccountsInInstruction > 255) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION, {
          actualCount: numAccountsInInstruction,
          instructionIndex: i,
          maxAllowed: 255
        });
      }
    }
    const lifetimeConstraint = transactionMessage.lifetimeConstraint;
    return {
      addressTableLookups: getCompiledAddressTableLookups(orderedAccounts),
      ...lifetimeConstraint ? { lifetimeToken: getCompiledLifetimeToken(lifetimeConstraint) } : null,
      header: getCompiledMessageHeader(orderedAccounts),
      instructions: getCompiledInstructions2(transactionMessage.instructions, orderedAccounts),
      staticAccounts: getCompiledStaticAccounts(orderedAccounts),
      version: transactionMessage.version
    };
  }
  function getTransactionConfigMask(config) {
    let mask = 0;
    if (config.priorityFeeLamports !== void 0) mask |= TRANSACTION_CONFIG_PRIORITY_FEE_LAMPORTS_BIT_MASK;
    if (config.computeUnitLimit !== void 0) mask |= TRANSACTION_CONFIG_COMPUTE_UNIT_LIMIT_BIT_MASK;
    if (config.loadedAccountsDataSizeLimit !== void 0)
      mask |= TRANSACTION_CONFIG_LOADED_ACCOUNTS_DATA_SIZE_LIMIT_BIT_MASK;
    if (config.heapSize !== void 0) mask |= TRANSACTION_CONFIG_HEAP_SIZE_BIT_MASK;
    return mask;
  }
  function getTransactionConfigValues(config) {
    const values = [];
    if (config.priorityFeeLamports !== void 0) {
      values.push({ kind: "u64", value: config.priorityFeeLamports });
    }
    if (config.computeUnitLimit !== void 0) {
      values.push({ kind: "u32", value: config.computeUnitLimit });
    }
    if (config.loadedAccountsDataSizeLimit !== void 0) {
      values.push({ kind: "u32", value: config.loadedAccountsDataSizeLimit });
    }
    if (config.heapSize !== void 0) {
      values.push({ kind: "u32", value: config.heapSize });
    }
    return values;
  }
  function getInstructionHeader(instruction, accountIndex) {
    return {
      numInstructionAccounts: instruction.accounts?.length ?? 0,
      numInstructionDataBytes: instruction.data?.byteLength ?? 0,
      programAccountIndex: accountIndex[instruction.programAddress]
    };
  }
  function getInstructionPayload(instruction, accountIndex) {
    return {
      instructionAccountIndices: instruction.accounts?.map(({ address: address2 }) => accountIndex[address2]) ?? [],
      instructionData: instruction.data ?? new Uint8Array()
    };
  }
  function compileTransactionMessage3(transactionMessage) {
    const addressMap = getAddressMapFromInstructions(
      transactionMessage.feePayer.address,
      transactionMessage.instructions
    );
    const orderedAccounts = getOrderedAccountsFromAddressMap(addressMap);
    const numAccounts = orderedAccounts.length;
    if (numAccounts > 64) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES, {
        actualCount: numAccounts,
        maxAllowed: 64
      });
    }
    const numSigners = orderedAccounts.filter((account) => isSignerRole(account.role)).length;
    if (numSigners > 12) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES, {
        actualCount: numSigners,
        maxAllowed: 12
      });
    }
    const numInstructions = transactionMessage.instructions.length;
    if (numInstructions > 64) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS, {
        actualCount: numInstructions,
        maxAllowed: 64
      });
    }
    for (let i = 0; i < transactionMessage.instructions.length; i++) {
      const numAccountsInInstruction = transactionMessage.instructions[i].accounts?.length ?? 0;
      if (numAccountsInInstruction > 255) {
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION, {
          actualCount: numAccountsInInstruction,
          instructionIndex: i,
          maxAllowed: 255
        });
      }
    }
    const accountIndex = getAccountIndex(orderedAccounts);
    const lifetimeConstraint = transactionMessage.lifetimeConstraint;
    return {
      version: 1,
      ...lifetimeConstraint ? { lifetimeToken: getCompiledLifetimeToken(lifetimeConstraint) } : null,
      configMask: getTransactionConfigMask(transactionMessage.config ?? {}),
      configValues: getTransactionConfigValues(transactionMessage.config ?? {}),
      header: getCompiledMessageHeader(orderedAccounts),
      instructionHeaders: transactionMessage.instructions.map(
        (instruction) => getInstructionHeader(instruction, accountIndex)
      ),
      instructionPayloads: transactionMessage.instructions.map(
        (instruction) => getInstructionPayload(instruction, accountIndex)
      ),
      numInstructions: transactionMessage.instructions.length,
      numStaticAccounts: orderedAccounts.length,
      staticAccounts: orderedAccounts.map((account) => account.address)
    };
  }
  function compileTransactionMessage4(transactionMessage) {
    const version = transactionMessage.version;
    if (version === "legacy") {
      return compileTransactionMessage(transactionMessage);
    } else if (version === 0) {
      return compileTransactionMessage2(transactionMessage);
    } else if (version === 1) {
      return compileTransactionMessage3(transactionMessage);
    } else {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__VERSION_NUMBER_NOT_SUPPORTED, {
        unsupportedVersion: version
      });
    }
  }
  function appendTransactionMessageInstructions(instructions, transactionMessage) {
    return Object.freeze({
      ...transactionMessage,
      instructions: Object.freeze([
        ...transactionMessage.instructions,
        ...instructions
      ])
    });
  }
  function createTransactionMessage(config) {
    return Object.freeze({
      instructions: Object.freeze([]),
      version: config.version
    });
  }
  var RECENT_BLOCKHASHES_SYSVAR_ADDRESS = "SysvarRecentB1ockHashes11111111111111111111";
  var SYSTEM_PROGRAM_ADDRESS = "11111111111111111111111111111111";
  function isAdvanceNonceAccountInstruction(instruction) {
    return instruction.programAddress === SYSTEM_PROGRAM_ADDRESS && // Test for `AdvanceNonceAccount` instruction data
    instruction.data != null && isAdvanceNonceAccountInstructionData(instruction.data) && // Test for exactly 3 accounts
    instruction.accounts?.length === 3 && // First account is nonce account address
    instruction.accounts[0].address != null && instruction.accounts[0].role === AccountRole.WRITABLE && // Second account is recent blockhashes sysvar
    instruction.accounts[1].address === RECENT_BLOCKHASHES_SYSVAR_ADDRESS && instruction.accounts[1].role === AccountRole.READONLY && // Third account is nonce authority account
    instruction.accounts[2].address != null && isSignerRole(instruction.accounts[2].role);
  }
  function isAdvanceNonceAccountInstructionData(data) {
    return data.byteLength === 4 && data[0] === 4 && data[1] === 0 && data[2] === 0 && data[3] === 0;
  }
  function isTransactionMessageWithDurableNonceLifetime(transactionMessage) {
    return "lifetimeConstraint" in transactionMessage && typeof transactionMessage.lifetimeConstraint.nonce === "string" && transactionMessage.instructions[0] != null && isAdvanceNonceAccountInstruction(transactionMessage.instructions[0]);
  }

  // node_modules/@solana/transactions/dist/index.browser.mjs
  function getSignaturesToEncode(signaturesMap) {
    const signatures = Object.values(signaturesMap);
    if (signatures.length === 0) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_SIGNATURES);
    }
    return signatures.map((signature) => {
      if (!signature) {
        return new Uint8Array(64).fill(0);
      }
      return signature;
    });
  }
  function getSignaturesEncoderWithSizePrefix() {
    return transformEncoder(
      getArrayEncoder(fixEncoderSize(getBytesEncoder(), 64), { size: getShortU16Encoder() }),
      getSignaturesToEncode
    );
  }
  function getSignaturesEncoderWithLength(size) {
    return transformEncoder(
      getArrayEncoder(fixEncoderSize(getBytesEncoder(), 64), { description: "signatures", size }),
      getSignaturesToEncode
    );
  }
  function getEnvelopeShapeFromMessageBytes(messageBytes) {
    if (messageBytes.length === 0) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__CANNOT_ENCODE_WITH_EMPTY_MESSAGE_BYTES);
    }
    const version = getTransactionVersionDecoder().decode(messageBytes);
    return version === 1 ? "messageFirst" : "signaturesFirst";
  }
  function getTransactionEncoder() {
    return getPredicateEncoder(
      (transaction) => getEnvelopeShapeFromMessageBytes(transaction.messageBytes) === "signaturesFirst",
      getTransactionEncoderWithSignaturesFirst(),
      getTransactionEncoderWithMessageFirst()
    );
  }
  function getTransactionEncoderWithSignaturesFirst() {
    return getStructEncoder([
      ["signatures", getSignaturesEncoderWithSizePrefix()],
      ["messageBytes", getBytesEncoder()]
    ]);
  }
  function getSignatureCountForVersionedOrThrow(messageBytes, offset) {
    if (messageBytes.length < offset + 2) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__MALFORMED_MESSAGE_BYTES, {
        messageBytes
      });
    }
    return messageBytes[offset + 1];
  }
  function getTransactionEncoderWithMessageFirst() {
    const bytesEncoder = getBytesEncoder();
    return createEncoder({
      getSizeFromValue: (transaction) => {
        const signatureCount = getSignatureCountForVersionedOrThrow(transaction.messageBytes, 0);
        return transaction.messageBytes.length + signatureCount * 64;
      },
      write: (transaction, bytes, offset) => {
        offset = bytesEncoder.write(transaction.messageBytes, bytes, offset);
        const signatureCount = getSignatureCountForVersionedOrThrow(transaction.messageBytes, 0);
        const signaturesEncoder = getSignaturesEncoderWithLength(signatureCount);
        offset = signaturesEncoder.write(transaction.signatures, bytes, offset);
        return offset;
      }
    });
  }
  function compileTransaction(transactionMessage) {
    const compiledMessage = compileTransactionMessage4(transactionMessage);
    const messageBytes = getCompiledTransactionMessageEncoder().encode(compiledMessage);
    const transactionSigners = compiledMessage.staticAccounts.slice(0, compiledMessage.header.numSignerAccounts);
    const signatures = {};
    for (const signerAddress of transactionSigners) {
      signatures[signerAddress] = null;
    }
    let lifetimeConstraint;
    if (isTransactionMessageWithBlockhashLifetime(transactionMessage)) {
      lifetimeConstraint = {
        blockhash: transactionMessage.lifetimeConstraint.blockhash,
        lastValidBlockHeight: transactionMessage.lifetimeConstraint.lastValidBlockHeight
      };
    } else if (isTransactionMessageWithDurableNonceLifetime(transactionMessage)) {
      lifetimeConstraint = {
        nonce: transactionMessage.lifetimeConstraint.nonce,
        nonceAccountAddress: transactionMessage.instructions[0].accounts[0].address
      };
    }
    return Object.freeze({
      ...lifetimeConstraint ? { lifetimeConstraint } : void 0,
      messageBytes,
      signatures: Object.freeze(signatures)
    });
  }
  var base58Decoder;
  function getSignatureFromTransaction(transaction) {
    if (!base58Decoder) base58Decoder = getBase58Decoder();
    const signatureBytes = Object.values(transaction.signatures)[0];
    if (!signatureBytes) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__FEE_PAYER_SIGNATURE_MISSING);
    }
    const transactionSignature = base58Decoder.decode(signatureBytes);
    return transactionSignature;
  }
  function getBase64EncodedWireTransaction(transaction) {
    const wireTransactionBytes = getTransactionEncoder().encode(transaction);
    return getBase64Decoder().decode(wireTransactionBytes);
  }

  // node_modules/@solana/signers/dist/index.browser.mjs
  function isTransactionModifyingSigner(value) {
    return "modifyAndSignTransactions" in value && typeof value.modifyAndSignTransactions === "function";
  }
  function isTransactionPartialSigner(value) {
    return "signTransactions" in value && typeof value.signTransactions === "function";
  }
  function isTransactionSendingSigner(value) {
    return "signAndSendTransactions" in value && typeof value.signAndSendTransactions === "function";
  }
  function isTransactionSigner(value) {
    return isTransactionPartialSigner(value) || isTransactionModifyingSigner(value) || isTransactionSendingSigner(value);
  }
  function setTransactionMessageFeePayerSigner(feePayer, transactionMessage) {
    Object.freeze(feePayer);
    const out = { ...transactionMessage, feePayer };
    Object.freeze(out);
    return out;
  }
  function createNoopSigner(address2) {
    const out = {
      address: address2,
      signMessages: (messages) => Promise.resolve(messages.map(() => Object.freeze({}))),
      signTransactions: (transactions) => Promise.resolve(transactions.map(() => Object.freeze({})))
    };
    return Object.freeze(out);
  }
  var o2 = globalThis.TextEncoder;

  // node_modules/@solana/program-client-core/dist/index.browser.mjs
  function getNonNullResolvedInstructionInput(inputName, value) {
    if (value === null || value === void 0) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_NON_NULL, {
        inputName
      });
    }
    return value;
  }
  function getAddressFromResolvedInstructionAccount(inputName, value) {
    const nonNullValue = getNonNullResolvedInstructionInput(inputName, value);
    if (typeof value === "object" && "address" in nonNullValue) {
      return nonNullValue.address;
    }
    if (Array.isArray(nonNullValue)) {
      return nonNullValue[0];
    }
    return nonNullValue;
  }
  function getAccountMetaFactory(programAddress, optionalAccountStrategy) {
    return (inputName, account) => {
      if (!account.value) {
        if (optionalAccountStrategy === "omitted") return;
        return Object.freeze({ address: programAddress, role: AccountRole.READONLY });
      }
      if (hasExplicitRole(account.value)) {
        return Object.freeze({
          address: account.value.address,
          role: account.value.role,
          ..."signer" in account.value && account.value.signer ? { signer: account.value.signer } : {}
        });
      }
      const idlIsSigner = account.isSigner ?? "either";
      const isSigner = idlIsSigner !== false && isResolvedInstructionAccountSigner(account.value);
      if (!isSigner && idlIsSigner === true) {
        throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__RESOLVED_INSTRUCTION_INPUT_MUST_BE_SIGNER, {
          inputName
        });
      }
      const writableRole = account.isWritable ? AccountRole.WRITABLE : AccountRole.READONLY;
      return Object.freeze({
        address: getAddressFromResolvedInstructionAccount(inputName, account.value),
        role: isSigner ? upgradeRoleToSigner(writableRole) : writableRole,
        ...isSigner ? { signer: account.value } : {}
      });
    };
  }
  function hasExplicitRole(value) {
    return typeof value === "object" && "role" in value && typeof value.role === "number";
  }
  function isResolvedInstructionAccountSigner(value) {
    return !!value && typeof value === "object" && "address" in value && typeof value.address === "string" && isTransactionSigner(value);
  }

  // node_modules/@solana-program/system/dist/src/index.mjs
  var TRANSFER_SOL_DISCRIMINATOR = 2;
  function getTransferSolInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["amount", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: TRANSFER_SOL_DISCRIMINATOR })
    );
  }
  function getTransferSolInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      source: { value: input.source ?? null, isSigner: true, isWritable: true },
      destination: { value: input.destination ?? null, isSigner: false, isWritable: true }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [getAccountMeta("source", accounts.source), getAccountMeta("destination", accounts.destination)],
      data: getTransferSolInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  var SYSTEM_PROGRAM_ADDRESS2 = "11111111111111111111111111111111";
  var SYSTEM_ERROR__ACCOUNT_ALREADY_IN_USE = 0;
  var SYSTEM_ERROR__RESULT_WITH_NEGATIVE_LAMPORTS = 1;
  var SYSTEM_ERROR__INVALID_PROGRAM_ID = 2;
  var SYSTEM_ERROR__INVALID_ACCOUNT_DATA_LENGTH = 3;
  var SYSTEM_ERROR__MAX_SEED_LENGTH_EXCEEDED = 4;
  var SYSTEM_ERROR__ADDRESS_WITH_SEED_MISMATCH = 5;
  var SYSTEM_ERROR__NONCE_NO_RECENT_BLOCKHASHES = 6;
  var SYSTEM_ERROR__NONCE_BLOCKHASH_NOT_EXPIRED = 7;
  var SYSTEM_ERROR__NONCE_UNEXPECTED_BLOCKHASH_VALUE = 8;
  var systemErrorMessages;
  if (true) {
    systemErrorMessages = {
      [SYSTEM_ERROR__ACCOUNT_ALREADY_IN_USE]: `an account with the same address already exists`,
      [SYSTEM_ERROR__ADDRESS_WITH_SEED_MISMATCH]: `provided address does not match addressed derived from seed`,
      [SYSTEM_ERROR__INVALID_ACCOUNT_DATA_LENGTH]: `cannot allocate account data of this length`,
      [SYSTEM_ERROR__INVALID_PROGRAM_ID]: `cannot assign account to this program id`,
      [SYSTEM_ERROR__MAX_SEED_LENGTH_EXCEEDED]: `length of requested seed is too long`,
      [SYSTEM_ERROR__NONCE_BLOCKHASH_NOT_EXPIRED]: `stored nonce is still in recent_blockhashes`,
      [SYSTEM_ERROR__NONCE_NO_RECENT_BLOCKHASHES]: `advancing stored nonce requires a populated RecentBlockhashes sysvar`,
      [SYSTEM_ERROR__NONCE_UNEXPECTED_BLOCKHASH_VALUE]: `specified nonce does not match stored nonce`,
      [SYSTEM_ERROR__RESULT_WITH_NEGATIVE_LAMPORTS]: `account does not have enough SOL to perform the operation`
    };
  }

  // node_modules/@solana-program/token-2022/dist/src/chunk-HS45TARA.mjs
  async function findAssociatedTokenPda(seeds, config = {}) {
    const {
      programAddress = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"
    } = config;
    return await getProgramDerivedAddress({
      programAddress,
      seeds: [
        getAddressEncoder().encode(seeds.owner),
        getAddressEncoder().encode(seeds.tokenProgram),
        getAddressEncoder().encode(seeds.mint)
      ]
    });
  }
  var CREATE_ASSOCIATED_TOKEN_IDEMPOTENT_DISCRIMINATOR = 1;
  function getCreateAssociatedTokenIdempotentInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: CREATE_ASSOCIATED_TOKEN_IDEMPOTENT_DISCRIMINATOR
    }));
  }
  function getCreateAssociatedTokenIdempotentInstruction(input, config) {
    const programAddress = config?.programAddress ?? ASSOCIATED_TOKEN_PROGRAM_ADDRESS;
    const originalAccounts = {
      payer: { value: input.payer ?? null, isWritable: true },
      ata: { value: input.ata ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false },
      mint: { value: input.mint ?? null, isWritable: false },
      systemProgram: { value: input.systemProgram ?? null, isWritable: false },
      tokenProgram: { value: input.tokenProgram ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    if (!accounts.tokenProgram.value) {
      accounts.tokenProgram.value = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
    }
    if (!accounts.systemProgram.value) {
      accounts.systemProgram.value = "11111111111111111111111111111111";
    }
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("payer", accounts.payer),
        getAccountMeta("ata", accounts.ata),
        getAccountMeta("owner", accounts.owner),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("systemProgram", accounts.systemProgram),
        getAccountMeta("tokenProgram", accounts.tokenProgram)
      ],
      data: getCreateAssociatedTokenIdempotentInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  var EMIT_TOKEN_METADATA_DISCRIMINATOR = new Uint8Array([
    250,
    166,
    180,
    250,
    13,
    12,
    184,
    70
  ]);
  var INITIALIZE_TOKEN_GROUP_DISCRIMINATOR = new Uint8Array([
    121,
    113,
    108,
    39,
    54,
    51,
    0,
    4
  ]);
  var INITIALIZE_TOKEN_GROUP_MEMBER_DISCRIMINATOR = new Uint8Array([
    152,
    32,
    222,
    176,
    223,
    237,
    116,
    134
  ]);
  var INITIALIZE_TOKEN_METADATA_DISCRIMINATOR = new Uint8Array([
    210,
    225,
    30,
    162,
    88,
    184,
    77,
    141
  ]);
  var REMOVE_TOKEN_METADATA_KEY_DISCRIMINATOR = new Uint8Array([
    234,
    18,
    32,
    56,
    89,
    141,
    37,
    181
  ]);
  var TRANSFER_CHECKED_DISCRIMINATOR = 12;
  function getTransferCheckedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()]
      ]),
      (value) => ({ ...value, discriminator: TRANSFER_CHECKED_DISCRIMINATOR })
    );
  }
  function getTransferCheckedInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      destination: { value: input.destination ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer) => ({
      address: signer.address,
      role: AccountRole.READONLY_SIGNER,
      signer
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("destination", accounts.destination),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getTransferCheckedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  var UPDATE_TOKEN_GROUP_MAX_SIZE_DISCRIMINATOR = new Uint8Array([
    108,
    37,
    171,
    143,
    248,
    30,
    18,
    110
  ]);
  var UPDATE_TOKEN_GROUP_UPDATE_AUTHORITY_DISCRIMINATOR = new Uint8Array([
    161,
    105,
    88,
    1,
    237,
    221,
    216,
    203
  ]);
  var UPDATE_TOKEN_METADATA_FIELD_DISCRIMINATOR = new Uint8Array([
    221,
    233,
    49,
    45,
    181,
    202,
    220,
    200
  ]);
  var UPDATE_TOKEN_METADATA_UPDATE_AUTHORITY_DISCRIMINATOR = new Uint8Array([
    215,
    228,
    166,
    228,
    84,
    100,
    86,
    123
  ]);
  var ASSOCIATED_TOKEN_PROGRAM_ADDRESS = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
  var TOKEN_2022_PROGRAM_ADDRESS = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";

  // node_modules/@solana-program/token-2022/dist/src/index.mjs
  var ASSOCIATED_TOKEN_ERROR__INVALID_OWNER = 0;
  var associatedTokenErrorMessages;
  if (true) {
    associatedTokenErrorMessages = {
      [ASSOCIATED_TOKEN_ERROR__INVALID_OWNER]: `Associated token account owner does not match address derivation`
    };
  }
  var TOKEN_2022_ERROR__NOT_RENT_EXEMPT = 0;
  var TOKEN_2022_ERROR__INSUFFICIENT_FUNDS = 1;
  var TOKEN_2022_ERROR__INVALID_MINT = 2;
  var TOKEN_2022_ERROR__MINT_MISMATCH = 3;
  var TOKEN_2022_ERROR__OWNER_MISMATCH = 4;
  var TOKEN_2022_ERROR__FIXED_SUPPLY = 5;
  var TOKEN_2022_ERROR__ALREADY_IN_USE = 6;
  var TOKEN_2022_ERROR__INVALID_NUMBER_OF_PROVIDED_SIGNERS = 7;
  var TOKEN_2022_ERROR__INVALID_NUMBER_OF_REQUIRED_SIGNERS = 8;
  var TOKEN_2022_ERROR__UNINITIALIZED_STATE = 9;
  var TOKEN_2022_ERROR__NATIVE_NOT_SUPPORTED = 10;
  var TOKEN_2022_ERROR__NON_NATIVE_HAS_BALANCE = 11;
  var TOKEN_2022_ERROR__INVALID_INSTRUCTION = 12;
  var TOKEN_2022_ERROR__INVALID_STATE = 13;
  var TOKEN_2022_ERROR__OVERFLOW = 14;
  var TOKEN_2022_ERROR__AUTHORITY_TYPE_NOT_SUPPORTED = 15;
  var TOKEN_2022_ERROR__MINT_CANNOT_FREEZE = 16;
  var TOKEN_2022_ERROR__ACCOUNT_FROZEN = 17;
  var TOKEN_2022_ERROR__MINT_DECIMALS_MISMATCH = 18;
  var TOKEN_2022_ERROR__NON_NATIVE_NOT_SUPPORTED = 19;
  var token2022ErrorMessages;
  if (true) {
    token2022ErrorMessages = {
      [TOKEN_2022_ERROR__ACCOUNT_FROZEN]: `Account is frozen`,
      [TOKEN_2022_ERROR__ALREADY_IN_USE]: `Already in use`,
      [TOKEN_2022_ERROR__AUTHORITY_TYPE_NOT_SUPPORTED]: `Account does not support specified authority type`,
      [TOKEN_2022_ERROR__FIXED_SUPPLY]: `Fixed supply`,
      [TOKEN_2022_ERROR__INSUFFICIENT_FUNDS]: `Insufficient funds`,
      [TOKEN_2022_ERROR__INVALID_INSTRUCTION]: `Invalid instruction`,
      [TOKEN_2022_ERROR__INVALID_MINT]: `Invalid Mint`,
      [TOKEN_2022_ERROR__INVALID_NUMBER_OF_PROVIDED_SIGNERS]: `Invalid number of provided signers`,
      [TOKEN_2022_ERROR__INVALID_NUMBER_OF_REQUIRED_SIGNERS]: `Invalid number of required signers`,
      [TOKEN_2022_ERROR__INVALID_STATE]: `State is invalid for requested operation`,
      [TOKEN_2022_ERROR__MINT_CANNOT_FREEZE]: `This token mint cannot freeze accounts`,
      [TOKEN_2022_ERROR__MINT_DECIMALS_MISMATCH]: `The provided decimals value different from the Mint decimals`,
      [TOKEN_2022_ERROR__MINT_MISMATCH]: `Account not associated with this Mint`,
      [TOKEN_2022_ERROR__NATIVE_NOT_SUPPORTED]: `Instruction does not support native tokens`,
      [TOKEN_2022_ERROR__NON_NATIVE_HAS_BALANCE]: `Non-native account can only be closed if its balance is zero`,
      [TOKEN_2022_ERROR__NON_NATIVE_NOT_SUPPORTED]: `Instruction does not support non-native tokens`,
      [TOKEN_2022_ERROR__NOT_RENT_EXEMPT]: `Lamport balance below rent-exempt threshold`,
      [TOKEN_2022_ERROR__OVERFLOW]: `Operation overflowed`,
      [TOKEN_2022_ERROR__OWNER_MISMATCH]: `Owner does not match`,
      [TOKEN_2022_ERROR__UNINITIALIZED_STATE]: `State is unititialized`
    };
  }
  var ACCOUNT_PDA_DISCRIMINATOR_OFFSET = 1 << 7;
  var EXTRA_ACCOUNT_METAS_ACCOUNT_DATA_PREFIX_SIZE = 8 + 4;
  var EXECUTE_INSTRUCTION_DISCRIMINATOR = new Uint8Array([105, 37, 101, 197, 75, 251, 102, 26]);
  var INITIALIZE_EXTRA_ACCOUNT_META_LIST_DISCRIMINATOR = new Uint8Array([43, 34, 13, 49, 167, 88, 235, 235]);
  var UPDATE_EXTRA_ACCOUNT_META_LIST_DISCRIMINATOR = new Uint8Array([157, 105, 42, 146, 102, 85, 241, 174]);
  var SECONDS_PER_YEAR = 60 * 60 * 24 * 365.24;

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
  async function solanaKey(secrets2) {
    if (!/^[0-9a-f]{64}$/i.test(secrets2?.cateKey ?? "")) throw new Error("Wallet contains an invalid Catecash key.");
    const cateKey = Uint8Array.from(secrets2.cateKey.match(/.{2}/g), (byte) => parseInt(byte, 16));
    try {
      const key = await crypto.subtle.importKey("raw", cateKey, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      return new Uint8Array(await crypto.subtle.sign("HMAC", key, encode.encode("Catecash Chrome Wallet Solana Ed25519 v1")));
    } finally {
      cateKey.fill(0);
    }
  }
  async function solanaAddress(secrets2) {
    const seed = await solanaKey(secrets2);
    try {
      return getAddressDecoder().decode(await getPublicKeyAsync(seed));
    } finally {
      seed.fill(0);
    }
  }
  function solanaAmount(text, decimals) {
    if (!/^(?:0|[1-9]\d{0,19})(?:\.\d{1,9})?$/.test(text)) throw new Error("Enter a valid amount.");
    const [whole, fraction = ""] = text.split(".");
    if (fraction.length > decimals) throw new Error(`Enter at most ${decimals} decimal places.`);
    const units = BigInt(whole + fraction.padEnd(decimals, "0"));
    if (units < 1n || units > MAX_U64) throw new Error("Amount is out of range.");
    return units;
  }
  function lamports(value) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error("Solana RPC returned an invalid lamport amount.");
    return BigInt(value);
  }
  async function verifiedRpc(cluster, fetchImpl) {
    if (!Object.hasOwn(SOLANA_NETWORKS, cluster)) throw new Error("Unknown Solana network.");
    const expected = SOLANA_NETWORKS[cluster];
    async function rpc(method, params = []) {
      const response = await fetchImpl(expected.rpc, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: AbortSignal.timeout(12e3)
      });
      if (!response.ok) throw new Error(`Solana RPC is unavailable (HTTP ${response.status}).`);
      const body = await response.json();
      if (body.error || !Object.hasOwn(body, "result")) throw new Error(`Solana RPC rejected ${method}.`);
      return body.result;
    }
    if (await rpc("getGenesisHash") !== expected.genesis) throw new Error("Solana RPC returned the wrong network.");
    return rpc;
  }
  async function associatedAccount(owner, mint) {
    const [ata] = await findAssociatedTokenPda({ owner, mint, tokenProgram: TOKEN_2022_PROGRAM_ADDRESS });
    return ata;
  }
  function isWallet(account) {
    return account === null || account?.owner === SYSTEM_PROGRAM_ADDRESS2 && account.executable === false && account.space === 0;
  }
  function tokenBalance(account, mint, owner, decimals = 6) {
    if (account === null) return 0n;
    const parsed = account?.data?.parsed;
    const amount = parsed?.info?.tokenAmount?.amount;
    if (account?.owner !== TOKEN_2022_PROGRAM_ADDRESS || parsed?.type !== "account" || parsed.info.mint !== mint || parsed.info.owner !== owner || parsed.info.state !== "initialized" || parsed.info.tokenAmount?.decimals !== decimals || (typeof amount !== "string" || !/^\d{1,20}$/.test(amount) || BigInt(amount) > MAX_U64)) {
      throw new Error("Solana RPC returned an unexpected token account.");
    }
    return BigInt(amount);
  }
  async function solanaBalances(cluster, owner, fetchImpl = fetch) {
    const rpc = await verifiedRpc(cluster, fetchImpl);
    const { mint } = SOLANA_NETWORKS[cluster];
    const ata = await associatedAccount(owner, mint);
    const holderAta = cluster === "mainnet" ? await associatedAccount(owner, CATECASH_SOLANA_MINT) : null;
    const [balance, token, holder] = await Promise.all([
      rpc("getBalance", [owner, CONFIRMED]),
      rpc("getAccountInfo", [ata, PARSED]),
      holderAta ? rpc("getAccountInfo", [holderAta, PARSED]) : Promise.resolve({ value: null })
    ]);
    return {
      SOL: lamports(balance.value),
      Catecoin: tokenBalance(token.value, mint, owner),
      CATECASH: holderAta ? tokenBalance(holder.value, CATECASH_SOLANA_MINT, owner) : 0n
    };
  }
  async function prepareSolanaSend({ cluster, asset, owner, recipient, amount }, fetchImpl = fetch) {
    if (!Object.hasOwn(SOLANA_DECIMALS, asset)) throw new Error("Unknown Solana asset.");
    if (asset === "CATECASH" && cluster !== "mainnet") throw new Error("CATECASH is available on Solana mainnet only.");
    const units = solanaAmount(amount, SOLANA_DECIMALS[asset]);
    const destination = address(recipient);
    if (destination === owner || await isOffCurveAddress(destination)) throw new Error("Choose a different Solana wallet address.");
    const rpc = await verifiedRpc(cluster, fetchImpl);
    const ownerAccount = await rpc("getAccountInfo", [destination, PARSED]);
    if (!isWallet(ownerAccount.value)) throw new Error("The recipient must be a Solana wallet address.");
    const payer = createNoopSigner(owner);
    const instructions = [];
    let recipientAta;
    if (asset === "SOL") {
      instructions.push(getTransferSolInstruction({ source: payer, destination, amount: units }));
    } else {
      const mint = asset === "CATECASH" ? CATECASH_SOLANA_MINT : SOLANA_NETWORKS[cluster].mint;
      const [source, ata] = await Promise.all([associatedAccount(owner, mint), associatedAccount(destination, mint)]);
      const [mintResponse, sourceResponse, recipientResponse] = await Promise.all(
        [mint, source, ata].map((key) => rpc("getAccountInfo", [key, PARSED]))
      );
      const mintAccount = mintResponse.value;
      if (mintAccount?.owner !== TOKEN_2022_PROGRAM_ADDRESS || mintAccount.data?.parsed?.type !== "mint" || mintAccount.data.parsed.info?.decimals !== SOLANA_DECIMALS[asset]) {
        throw new Error(`The pinned ${asset} mint is unavailable or has changed.`);
      }
      if (tokenBalance(sourceResponse.value, mint, owner) < units) throw new Error(`Insufficient ${asset} balance.`);
      if (recipientResponse.value === null) {
        recipientAta = ata;
        instructions.push(getCreateAssociatedTokenIdempotentInstruction({
          payer,
          ata,
          owner: destination,
          mint,
          tokenProgram: TOKEN_2022_PROGRAM_ADDRESS
        }));
      } else {
        tokenBalance(recipientResponse.value, mint, destination);
      }
      instructions.push(getTransferCheckedInstruction({
        source,
        destination: ata,
        authority: owner,
        mint,
        amount: units,
        decimals: SOLANA_DECIMALS[asset]
      }));
    }
    const { value: latest } = await rpc("getLatestBlockhash", [{ commitment: "finalized" }]);
    if (!Number.isSafeInteger(latest?.lastValidBlockHeight) || latest.lastValidBlockHeight < 1) throw new Error("Solana RPC returned an invalid block height.");
    let message = createTransactionMessage({ version: "legacy" });
    message = setTransactionMessageFeePayerSigner(payer, message);
    message = setTransactionMessageLifetimeUsingBlockhash({
      blockhash: blockhash(latest.blockhash),
      lastValidBlockHeight: BigInt(latest.lastValidBlockHeight)
    }, message);
    message = appendTransactionMessageInstructions(instructions, message);
    const unsigned = compileTransaction(message);
    const options = { encoding: "base64", sigVerify: false, commitment: "finalized" };
    if (recipientAta) options.accounts = { encoding: "base64", addresses: [recipientAta] };
    const [feeResponse, simulation] = await Promise.all([
      rpc("getFeeForMessage", [base64(unsigned.messageBytes), { commitment: "finalized" }]),
      rpc("simulateTransaction", [getBase64EncodedWireTransaction(unsigned), options])
    ]);
    if (!simulation.value || simulation.value.err !== null) throw new Error("The Solana transaction could not pass simulation. Check funds and try again.");
    const rent = recipientAta ? lamports(simulation.value.accounts?.[0]?.lamports) : 0n;
    return { message, fee: lamports(feeResponse.value), rent, owner, cluster, units };
  }
  async function submitSolanaSend(prepared, secrets2, fetchImpl = fetch, isCurrent = () => true) {
    const { message, owner, cluster } = prepared;
    const rpc = await verifiedRpc(cluster, fetchImpl);
    const height = await rpc("getBlockHeight", [CONFIRMED]);
    if (!Number.isSafeInteger(height) || height < 0 || BigInt(height) > message.lifetimeConstraint.lastValidBlockHeight) {
      throw new Error("The Solana quote expired. Review a new send.");
    }
    if (!isCurrent()) throw new Error("The active wallet changed.");
    const seed = await solanaKey(secrets2);
    try {
      if (getAddressDecoder().decode(await getPublicKeyAsync(seed)) !== owner) throw new Error("The active wallet changed.");
      const unsigned = compileTransaction(message);
      const signature = await signAsync(unsigned.messageBytes, seed);
      const signed = { ...unsigned, signatures: { [owner]: signature } };
      const expected = getSignatureFromTransaction(signed);
      if (!isCurrent()) throw new Error("The active wallet changed.");
      let result;
      try {
        result = await rpc("sendTransaction", [getBase64EncodedWireTransaction(signed), {
          encoding: "base64",
          skipPreflight: false,
          preflightCommitment: "finalized"
        }]);
      } catch {
        throw new Error(`Submission status is unknown. Check signature ${expected} before retrying.`);
      }
      if (result !== expected) throw new Error(`Submission status is unknown. Check signature ${expected} before retrying.`);
      return result;
    } finally {
      seed.fill(0);
    }
  }

  // src/popup.js
  var $2 = (id) => document.getElementById(id);
  var screens = ["home", "asset", "send", "review", "receive", "settings"];
  var titles = { home: "Catecash", asset: "Catecash", send: "Send", review: "Review send", receive: "Receive", settings: "Settings" };
  var vault = null;
  var secrets = null;
  var network = "testnet";
  var addresses = null;
  var currentScreen = "home";
  var reviewResolver = null;
  var solanaCluster = "mainnet";
  var solanaOwner = null;
  function notice(message, error = false) {
    $2("notice").textContent = message;
    $2("notice").classList.toggle("error", error);
  }
  function view(name) {
    for (const id of ["setup", "locked", "wallet"]) $2(id).hidden = id !== name;
    $2("refresh").hidden = name !== "wallet";
    $2("lock").hidden = name !== "wallet";
    $2("back").hidden = name !== "wallet" || currentScreen === "home";
    if (name !== "wallet") {
      $2("header-title").textContent = "Catecash";
      $2("header-subtitle").textContent = "Wallet 1";
      $2("unlock-password").type = "password";
      $2("toggle-unlock-password").textContent = "Show";
      $2("toggle-unlock-password").setAttribute("aria-label", "Show password");
    }
  }
  function navigate(screen) {
    if (!screens.includes(screen) || !secrets) return;
    if (currentScreen === "review" && screen !== "review" && reviewResolver) {
      const resolve = reviewResolver;
      reviewResolver = null;
      resolve(false);
    }
    currentScreen = screen;
    for (const name of screens) $2("screen-" + name).hidden = name !== screen;
    $2("header-title").textContent = titles[screen];
    $2("header-subtitle").textContent = screen === "asset" ? CATE_NETWORKS[network].label : "Wallet 1";
    $2("back").hidden = screen === "home";
    const tab = { asset: "home", review: "send" }[screen] ?? screen;
    document.querySelectorAll(".bottom-nav [data-screen]").forEach((button) => {
      const selected = button.dataset.screen === tab;
      button.classList.toggle("selected", selected);
      if (selected) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    notice("");
    const panel = $2("screen-" + screen);
    panel.scrollTop = 0;
    const title = panel.querySelector("h1");
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }
  async function run(button, action) {
    button.disabled = true;
    try {
      await action();
    } catch (error) {
      notice(error?.message || "Something went wrong.", true);
    } finally {
      button.disabled = false;
    }
  }
  function updateDetail() {
    if (!addresses) return;
    $2("detail-network").textContent = ("Catecash " + CATE_NETWORKS[network].label).toUpperCase();
    $2("detail-balance").textContent = $2("cate-balance").textContent + " CATE";
    $2("detail-address").textContent = addresses.cateAddress;
    $2("cate-row-network").textContent = CATE_NETWORKS[network].label;
  }
  var sendAsset;
  var sendSelection = 0;
  function chooseSendAsset(asset) {
    if (sendAsset !== asset) sendSelection += 1;
    sendAsset = asset;
    $2("send-picker").hidden = Boolean(asset);
    $2("change-send-asset").hidden = !asset;
    $2("send-cate-network").hidden = asset !== "cate";
    $2("cate-send-form").hidden = asset !== "cate";
    $2("cate20-panel").hidden = asset !== "tokens" || network !== "devnet";
    $2("solana-send-panel").hidden = asset !== "SOL" && asset !== "Catecoin" && asset !== "CATECASH";
    if (!$2("solana-send-panel").hidden) {
      $2("solana-asset").value = asset;
      $2("solana-send-title").textContent = "Send " + asset;
    }
  }
  function updateSolanaAssetChoice() {
    $2("send-holder-choice").hidden = solanaCluster !== "mainnet";
    if (solanaCluster !== "mainnet" && sendAsset === "CATECASH") chooseSendAsset(void 0);
  }
  function captureSendContext() {
    const wallet = secrets;
    const selection = sendSelection;
    return () => wallet === secrets && selection === sendSelection && currentScreen === "send";
  }
  function updateSendForm() {
    $2("send-network-note").textContent = "Catecash " + CATE_NETWORKS[network].label + " \xB7 transparent";
    $2("send-token-choice").hidden = network !== "devnet";
    chooseSendAsset(sendAsset === "tokens" && network !== "devnet" ? void 0 : sendAsset);
    if (network === "devnet" && addresses) void refreshTokens();
  }
  function pendingTokenKey(address2) {
    return "cate20Pending:" + address2;
  }
  async function tokenSnapshot(address2) {
    const key = pendingTokenKey(address2);
    const [account, saved] = await Promise.all([tokenAccount(address2), chrome.storage.local.get(key)]);
    const pending = saved[key];
    if (!pending) return { account };
    if (account.scannedHeight === account.tip && (BigInt(account.nextNonce) > BigInt(pending.nonce) || account.scannedHeight > pending.expiry)) {
      const mined = await tokenTransactionMined(pending.txid);
      await chrome.storage.local.remove(key);
      const message = mined ? "The CATE transaction is mined. Token balances are refreshed." : "The previous token request is no longer pending.";
      return { account, message };
    }
    return { account, pending };
  }
  async function refreshTokens() {
    if (network !== "devnet" || !secrets || !addresses) return;
    const address2 = addresses.cateAddress;
    const form = $2("cate20-send-form");
    const select = $2("cate20-ticker");
    const status = $2("cate20-status");
    const selection = select.value;
    form.hidden = true;
    status.textContent = "Loading DevNet tokens\u2026";
    try {
      const { account, pending, message } = await navigator.locks.request(
        pendingTokenKey(address2),
        () => tokenSnapshot(address2)
      );
      if (network !== "devnet" || address2 !== addresses?.cateAddress) return;
      select.replaceChildren(...account.tokens.map((token) => new Option(
        token.ticker.toUpperCase() + " \xB7 " + formatUnits(token.amount, token.decimals),
        token.ticker
      )));
      if (account.tokens.some((token) => token.ticker === selection)) select.value = selection;
      form.hidden = Boolean(pending) || !account.tokens.length;
      status.textContent = pending ? `Pending transaction ${pending.txid}` : message ?? (account.tokens.length ? "" : "This wallet has no DevNet tokens.");
    } catch (error) {
      if (network === "devnet" && address2 === addresses?.cateAddress) status.textContent = error.message;
    }
  }
  function updateReceive() {
    if (!addresses) return;
    $2("receive-network").textContent = "Catecash " + CATE_NETWORKS[network].label;
    $2("receive-address").textContent = addresses.cateAddress;
  }
  function reviewTransfer({ amount, ticker = "CATE", to, networkName, fee, inputs, rent }) {
    if (!secrets || currentScreen !== "send") return Promise.resolve(false);
    $2("review-amount").textContent = amount + " " + ticker;
    $2("review-network").textContent = networkName;
    $2("review-to").textContent = to;
    $2("review-fee").textContent = fee;
    $2("review-icon").textContent = ticker[0];
    $2("review-rent-row").hidden = rent == null;
    $2("review-rent").textContent = rent ?? "";
    $2("review-inputs-row").hidden = inputs == null;
    $2("review-inputs").textContent = inputs ?? "\u2014";
    return new Promise((resolve) => {
      reviewResolver = resolve;
      navigate("review");
    });
  }
  async function copyAddress() {
    if (!secrets || !addresses) return;
    await navigator.clipboard.writeText(addresses.cateAddress);
    notice("Address copied.");
  }
  async function enterWallet(nextSecrets) {
    secrets = nextSecrets;
    $2("keys").hidden = true;
    $2("keys").textContent = "";
    $2("cate-network").value = network;
    [addresses, solanaOwner] = await Promise.all([accountAddresses(secrets, network), solanaAddress(secrets)]);
    $2("solana-network").value = solanaCluster;
    $2("solana-receive-address").textContent = solanaOwner;
    updateSendForm();
    updateReceive();
    updateDetail();
    view("wallet");
    navigate("home");
    notice("Wallet unlocked. Save an encrypted backup before funding.");
    await refresh();
  }
  async function refresh() {
    if (!secrets || !addresses) return;
    $2("cate-balance").textContent = "Loading\u2026";
    try {
      $2("cate-balance").textContent = formatUnits(await cateBalance(network, addresses.cateAddress), 8);
    } catch {
      $2("cate-balance").textContent = "Unavailable";
      notice("Catecash balance service is unavailable. Address is still shown.", true);
    }
    updateDetail();
  }
  $2("create-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      const password = $2("create-password").value;
      if (password !== $2("confirm-password").value) throw new Error("Passwords do not match.");
      if (vault) throw new Error("A wallet already exists.");
      const created = await createAccounts();
      const encrypted = await encryptVault(created, password);
      await chrome.storage.local.set({ vault: encrypted, cateNetwork: network });
      vault = encrypted;
      $2("create-password").value = "";
      $2("confirm-password").value = "";
      await enterWallet(created);
    });
  });
  $2("unlock-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      const opened = await decryptVault(vault, $2("unlock-password").value);
      await accountAddresses(opened, network);
      $2("unlock-password").value = "";
      await enterWallet(opened);
    });
  });
  $2("toggle-unlock-password").addEventListener("click", () => {
    const input = $2("unlock-password"), button = $2("toggle-unlock-password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Hide" : "Show";
    button.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
  $2("restore-locked").addEventListener("click", () => $2("restore-file").click());
  $2("restore-file").addEventListener("change", (event) => {
    run($2("restore-locked"), async () => {
      const file = event.target.files?.[0];
      if (!file || file.size > 1e5) throw new Error("Choose a small encrypted wallet backup.");
      const candidate = JSON.parse(await file.text());
      const password = prompt("Enter the password for this encrypted backup:");
      if (password === null) return;
      const opened = await decryptVault(candidate, password);
      await accountAddresses(opened, network);
      if (vault && !confirm("Replace this browser\u2019s existing wallet with the imported backup? Save its backup first.")) return;
      await chrome.storage.local.set({ vault: candidate, cateNetwork: network });
      vault = candidate;
      await enterWallet(opened);
    });
    event.target.value = "";
  });
  $2("lock").addEventListener("click", () => {
    if (reviewResolver) {
      const resolve = reviewResolver;
      reviewResolver = null;
      resolve(false);
    }
    secrets = null;
    addresses = null;
    solanaOwner = null;
    $2("keys").textContent = "";
    $2("keys").hidden = true;
    $2("cate-balance").textContent = "\u2014";
    chooseSendAsset(void 0);
    currentScreen = "home";
    view("locked");
    notice("Wallet locked.");
  });
  $2("refresh").addEventListener("click", (event) => run(event.currentTarget, refresh));
  $2("back").addEventListener("click", () => navigate(currentScreen === "review" ? "send" : currentScreen === "asset" ? "home" : "home"));
  document.querySelectorAll("[data-screen]").forEach((button) => button.addEventListener("click", () => {
    if (button.dataset.screen === "send" && currentScreen !== "send") chooseSendAsset(void 0);
    navigate(button.dataset.screen);
  }));
  document.querySelectorAll("[data-send-choice]").forEach((button) => button.addEventListener("click", () => {
    const asset = button.dataset.sendChoice;
    chooseSendAsset(asset);
    if (asset === "SOL" || asset === "Catecoin" || asset === "CATECASH") void refreshSolanaBalances();
    $2("change-send-asset").focus();
  }));
  $2("change-send-asset").addEventListener("click", () => {
    const previous = sendAsset;
    chooseSendAsset(void 0);
    document.querySelector('[data-send-choice="' + previous + '"]')?.focus();
  });
  document.querySelectorAll("[data-receive-choice]").forEach((button) => button.addEventListener("click", () => {
    const solana = button.dataset.receiveChoice === "solana";
    $2("receive-cate-panel").hidden = solana;
    $2("receive-solana-panel").hidden = !solana;
    document.querySelectorAll("[data-receive-choice]").forEach((choice) => {
      choice.setAttribute("aria-pressed", String(choice === button));
    });
  }));
  document.querySelectorAll("[data-asset]").forEach((button) => button.addEventListener("click", () => {
    updateDetail();
    navigate("asset");
  }));
  $2("asset-send").addEventListener("click", () => {
    chooseSendAsset("cate");
    updateSendForm();
    navigate("send");
  });
  $2("asset-receive").addEventListener("click", () => {
    updateReceive();
    navigate("receive");
  });
  $2("detail-copy").addEventListener("click", () => run($2("detail-copy"), copyAddress));
  $2("receive-copy").addEventListener("click", () => run($2("receive-copy"), copyAddress));
  $2("cate-network").addEventListener("change", (event) => run(event.currentTarget, async () => {
    network = $2("cate-network").value;
    if (!CATE_NETWORKS[network]) throw new Error("Unknown network.");
    await chrome.storage.local.set({ cateNetwork: network });
    addresses = await accountAddresses(secrets, network);
    $2("cate-balance").textContent = "Loading\u2026";
    updateSendForm();
    updateReceive();
    updateDetail();
    try {
      $2("cate-balance").textContent = formatUnits(await cateBalance(network, addresses.cateAddress), 8);
      updateDetail();
      notice(`Viewing ${CATE_NETWORKS[network].label}.`);
    } catch {
      $2("cate-balance").textContent = "Unavailable";
      updateDetail();
      notice("Catecash balance service is unavailable.", true);
    }
  }));
  $2("review-confirm").addEventListener("click", () => {
    if (reviewResolver) {
      const resolve = reviewResolver;
      reviewResolver = null;
      navigate("send");
      resolve(true);
    }
  });
  $2("review-cancel").addEventListener("click", () => navigate("send"));
  function cateAtoms(text) {
    if (!/^(?:0|[1-9]\d*)(?:\.\d{1,8})?$/.test(text)) throw new Error("Enter a CATE amount with at most 8 decimals.");
    const [whole, fraction = ""] = text.split(".");
    const atoms = BigInt(whole) * 100000000n + BigInt(fraction.padEnd(8, "0"));
    if (atoms <= 0n) throw new Error("Amount must be greater than zero.");
    return atoms.toString();
  }
  $2("cate-send-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      if (!secrets) throw new Error("Unlock the wallet before sending.");
      const active = captureSendContext();
      const sendNetwork = network, sourceAddress = addresses.cateAddress, secretHex = secrets.cateKey;
      const isCurrent = () => active() && network === sendNetwork && addresses?.cateAddress === sourceAddress;
      const to = $2("cate-send-to").value.trim();
      const amount = cateAtoms($2("cate-send-amount").value.trim());
      const data = await spendableUtxos(sendNetwork, sourceAddress);
      const sign = await loadSigner();
      if (!isCurrent()) return;
      const transaction = sign({ network: sendNetwork, secret_hex: secretHex, destination: to, amount, tip_height: data.height, utxos: data.utxos });
      const approved = await reviewTransfer({
        amount: formatUnits(amount, 8),
        to,
        networkName: "Catecash " + CATE_NETWORKS[sendNetwork].label,
        fee: formatUnits(transaction.fee, 8) + " CATE",
        inputs: transaction.input_count
      });
      if (!isCurrent()) return;
      if (!approved) {
        notice("Catecash transaction canceled.");
        return;
      }
      const txid = await broadcastCate(sendNetwork, transaction.raw_hex);
      $2("cate-send-form").reset();
      navigate("home");
      await refresh();
      notice(`Catecash ${sendNetwork} transaction submitted: ${txid}`);
    });
  });
  $2("cate20-refresh").addEventListener("click", (event) => run(event.currentTarget, refreshTokens));
  $2("cate20-send-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      if (!secrets || network !== "devnet") throw new Error("Unlock the wallet on DevNet to send a token.");
      const active = captureSendContext();
      const address2 = addresses.cateAddress;
      const isCurrent = () => active() && network === "devnet" && addresses?.cateAddress === address2;
      const secretHex = secrets.cateKey;
      const key = pendingTokenKey(address2);
      const ticker = $2("cate20-ticker").value;
      const to = $2("cate20-recipient").value.trim();
      const text = $2("cate20-amount").value.trim();
      await navigator.locks.request(key, async () => {
        if (!isCurrent()) return;
        const [{ account, pending }, spendable] = await Promise.all([
          tokenSnapshot(address2),
          spendableUtxos("devnet", address2)
        ]);
        if (pending) throw new Error("Wait for the pending token transaction to settle.");
        assertFreshTokenAccount(account, spendable.height);
        const balance = account.tokens.find((token) => token.ticker === ticker);
        if (!balance) throw new Error("The selected token is no longer available.");
        const amount = tokenAmount(text, balance.decimals);
        if (BigInt(amount) > BigInt(balance.amount)) throw new Error("The amount exceeds the token balance.");
        const utxos = spendable.utxos.filter((utxo) => utxo.coinbase === false);
        if (!utxos.length) throw new Error("The network fee needs confirmed transparent CATE from a regular transfer.");
        const nonce = account.nextNonce;
        const sign = await loadSigner();
        if (!isCurrent()) return;
        const transaction = sign({
          network: "devnet",
          secret_hex: secretHex,
          destination: to,
          amount,
          tip_height: spendable.height,
          utxos,
          token: { ticker, nonce }
        });
        if (!/^[0-9a-f]{64}$/.test(transaction.txid)) throw new Error("The signer returned an invalid transaction ID.");
        const approved = await reviewTransfer({
          amount: formatUnits(amount, balance.decimals),
          ticker: ticker.toUpperCase(),
          to,
          networkName: "Catecash DevNet",
          fee: formatUnits(transaction.fee, 8) + " CATE",
          inputs: transaction.input_count
        });
        if (!approved || !isCurrent()) return;
        const [latest, tip] = await Promise.all([tokenAccount(address2), gatewayStatus("devnet")]);
        if (!isCurrent()) return;
        assertFreshTokenAccount(latest, tip.height);
        const currentBalance = latest.tokens.find((token) => token.ticker === ticker);
        if (latest.nextNonce !== nonce || currentBalance?.decimals !== balance.decimals || BigInt(currentBalance.amount) < BigInt(amount) || tip.height >= transaction.expiry_height) {
          throw new Error("The token account or chain tip changed during review. Refresh and try again.");
        }
        await chrome.storage.local.set({ [key]: { txid: transaction.txid, nonce, expiry: transaction.expiry_height } });
        if (!isCurrent()) {
          await chrome.storage.local.remove(key);
          return;
        }
        let txid;
        try {
          txid = await broadcastCate("devnet", transaction.raw_hex);
        } catch (error) {
          if (error.status === 422) await chrome.storage.local.remove(key);
          throw error;
        }
        if (txid !== transaction.txid) throw new Error("The gateway returned an unexpected transaction ID.");
        $2("cate20-send-form").reset();
        notice(`Token transaction submitted: ${txid}`);
      }).finally(() => {
        void refreshTokens();
      });
    });
  });
  async function refreshSolanaBalances() {
    const owner = solanaOwner;
    const cluster = solanaCluster;
    if (!owner) return;
    const status = $2("solana-balances");
    status.textContent = "Loading Solana balances\u2026";
    try {
      const result = await solanaBalances(cluster, owner);
      if (solanaOwner === owner && solanaCluster === cluster) {
        status.textContent = `${formatUnits(result.SOL, 9)} SOL \xB7 ${formatUnits(result.Catecoin, 6)} Catecoin \xB7 ${formatUnits(result.CATECASH, 6)} CATECASH`;
      }
    } catch {
      if (solanaOwner === owner && solanaCluster === cluster) status.textContent = "Solana balances unavailable.";
    }
  }
  $2("solana-network").addEventListener("change", (event) => run(event.currentTarget, async () => {
    solanaCluster = event.currentTarget.value;
    updateSolanaAssetChoice();
    await chrome.storage.local.set({ solanaCluster });
    await refreshSolanaBalances();
  }));
  $2("solana-receive-copy").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!secrets || !solanaOwner) return;
    await navigator.clipboard.writeText(solanaOwner);
    notice("Solana address copied.");
  }));
  $2("solana-send-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      if (!secrets || !solanaOwner) throw new Error("Unlock the wallet before sending.");
      const active = secrets;
      const sameSelection = captureSendContext();
      const owner = solanaOwner;
      const cluster = solanaCluster;
      const asset = $2("solana-asset").value;
      const recipient = $2("solana-recipient").value.trim();
      const amount = $2("solana-amount").value.trim();
      const isCurrent = () => sameSelection() && owner === solanaOwner && cluster === solanaCluster;
      const prepared = await prepareSolanaSend({ cluster, asset, owner, recipient, amount });
      if (!isCurrent()) return;
      const approved = await reviewTransfer({
        amount,
        ticker: asset,
        to: recipient,
        networkName: "Solana " + SOLANA_NETWORKS[cluster].label,
        fee: formatUnits(prepared.fee, 9) + " SOL",
        rent: prepared.rent ? formatUnits(prepared.rent, 9) + " SOL" : void 0
      });
      if (!approved || !isCurrent()) return;
      const signature = await submitSolanaSend(prepared, active, fetch, isCurrent);
      $2("solana-recipient").value = "";
      $2("solana-amount").value = "";
      notice(`${asset} submitted to Solana ${SOLANA_NETWORKS[cluster].label}: ${signature}`);
      if (isCurrent()) void refreshSolanaBalances();
    });
  });
  $2("download-backup").addEventListener("click", () => {
    if (!vault) return;
    const blob = new Blob([JSON.stringify(vault, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "catecash-wallet-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
    notice("Encrypted backup downloaded. Keep its password separately.");
  });
  $2("show-keys").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!secrets || !confirm("Reveal private keys on screen? Anyone who sees these can spend your funds.")) return;
    $2("keys").textContent = `Catecash ${CATE_NETWORKS[network].label} compressed WIF:
${await cateWif(secrets, network)}`;
    $2("keys").hidden = false;
  }));
  (async () => {
    try {
      const saved = await chrome.storage.local.get(["vault", "cateNetwork", "solanaCluster"]);
      vault = saved.vault ?? null;
      if (Object.hasOwn(SOLANA_NETWORKS, saved.solanaCluster)) solanaCluster = saved.solanaCluster;
      updateSolanaAssetChoice();
      network = CATE_NETWORKS[saved.cateNetwork] ? saved.cateNetwork : "testnet";
      view(vault ? "locked" : "setup");
    } catch {
      notice("Browser storage is unavailable.", true);
      view("setup");
    }
  })();
})();
