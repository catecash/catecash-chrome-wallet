(() => {
  // src/cate-keylib.mjs
  function Zt(n) {
    return n instanceof Uint8Array || ArrayBuffer.isView(n) && n.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in n && n.BYTES_PER_ELEMENT === 1;
  }
  function rt(n, t3 = "") {
    if (typeof n != "number") {
      let r = t3 && `"${t3}" `;
      throw new TypeError(`${r}expected number, got ${typeof n}`);
    }
    if (!Number.isSafeInteger(n) || n < 0) {
      let r = t3 && `"${t3}" `;
      throw new RangeError(`${r}expected integer >= 0, got ${n}`);
    }
  }
  function W(n, t3, r = "") {
    let e3 = Zt(n), o8 = n?.length, s = t3 !== void 0;
    if (!e3 || s && o8 !== t3) {
      let c = r && `"${r}" `, i = s ? ` of length ${t3}` : "", f = e3 ? `length=${o8}` : `type=${typeof n}`, a = c + "expected Uint8Array" + i + ", got " + f;
      throw e3 ? new RangeError(a) : new TypeError(a);
    }
    return n;
  }
  function At(n) {
    if (typeof n != "function" || typeof n.create != "function") throw new TypeError("Hash must wrapped by utils.createHasher");
    if (rt(n.outputLen), rt(n.blockLen), n.outputLen < 1) throw new Error('"outputLen" must be >= 1');
    if (n.blockLen < 1) throw new Error('"blockLen" must be >= 1');
  }
  function ht(n, t3 = true) {
    if (n.destroyed) throw new Error("Hash instance has been destroyed");
    if (t3 && n.finished) throw new Error("Hash#digest() has already been called");
  }
  function Ft(n, t3) {
    W(n, void 0, "digestInto() output");
    let r = t3.outputLen;
    if (n.length < r) throw new RangeError('"digestInto() output" expected to be of length >=' + r);
  }
  function P(...n) {
    for (let t3 = 0; t3 < n.length; t3++) n[t3].fill(0);
  }
  function Ot(n) {
    return new DataView(n.buffer, n.byteOffset, n.byteLength);
  }
  function G(n, t3) {
    return n << 32 - t3 | n >>> t3;
  }
  function wt(n, t3) {
    return n << t3 | n >>> 32 - t3 >>> 0;
  }
  var we = typeof Uint8Array.from([]).toHex == "function" && typeof Uint8Array.fromHex == "function";
  var fn = Array.from({ length: 256 }, (n, t3) => t3.toString(16).padStart(2, "0"));
  function It(n) {
    if (W(n), we) return n.toHex();
    let t3 = "";
    for (let r = 0; r < n.length; r++) t3 += fn[n[r]];
    return t3;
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
    } catch (o8) {
      throw o8 instanceof SyntaxError ? new RangeError(o8.message) : o8;
    }
    let t3 = n.length, r = t3 / 2;
    if (t3 % 2) throw new RangeError("hex string expected, got unpadded hex of length " + t3);
    let e3 = new Uint8Array(r);
    for (let o8 = 0, s = 0; o8 < r; o8++, s += 2) {
      let c = ye(n.charCodeAt(s)), i = ye(n.charCodeAt(s + 1));
      if (c === void 0 || i === void 0) {
        let f = n[s] + n[s + 1];
        throw new RangeError('hex string expected, got non-hex character "' + f + '" at index ' + s);
      }
      e3[o8] = c * 16 + i;
    }
    return e3;
  }
  function Ee(...n) {
    let t3 = 0;
    for (let e3 = 0; e3 < n.length; e3++) {
      let o8 = n[e3];
      W(o8), t3 += o8.length;
    }
    let r = new Uint8Array(t3);
    for (let e3 = 0, o8 = 0; e3 < n.length; e3++) {
      let s = n[e3];
      r.set(s, o8), o8 += s.length;
    }
    return r;
  }
  function Tt(n, t3 = {}) {
    let r = (o8, s) => n(s).update(o8).digest(), e3 = n(void 0);
    return r.outputLen = e3.outputLen, r.blockLen = e3.blockLen, r.canXOF = e3.canXOF, r.create = (o8) => n(o8), Object.assign(r, t3), Object.freeze(r);
  }
  function Be(n = 32) {
    rt(n, "bytesLength");
    let t3 = typeof globalThis == "object" ? globalThis.crypto : null;
    if (typeof t3?.getRandomValues != "function") throw new Error("crypto.getRandomValues must be defined");
    if (n > 65536) throw new RangeError(`"bytesLength" expected <= 65536, got ${n}`);
    return t3.getRandomValues(new Uint8Array(n));
  }
  var ve = (n) => ({ oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, n]) });
  function Kt(n, t3, r) {
    return n & t3 ^ ~n & r;
  }
  function Yt(n, t3, r) {
    return n & t3 ^ n & r ^ t3 & r;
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
    constructor(t3, r, e3, o8) {
      this.blockLen = t3, this.outputLen = r, this.padOffset = e3, this.isLE = o8, this.buffer = new Uint8Array(t3), this.view = Ot(this.buffer);
    }
    update(t3) {
      ht(this), W(t3);
      let { view: r, buffer: e3, blockLen: o8 } = this, s = t3.length;
      for (let c = 0; c < s; ) {
        let i = Math.min(o8 - this.pos, s - c);
        if (i === o8) {
          let f = Ot(t3);
          for (; o8 <= s - c; c += o8) this.process(f, c);
          continue;
        }
        e3.set(t3.subarray(c, c + i), this.pos), this.pos += i, c += i, this.pos === o8 && (this.process(r, 0), this.pos = 0);
      }
      return this.length += t3.length, this.roundClean(), this;
    }
    digestInto(t3) {
      ht(this), Ft(t3, this), this.finished = true;
      let { buffer: r, view: e3, blockLen: o8, isLE: s } = this, { pos: c } = this;
      r[c++] = 128, P(this.buffer.subarray(c)), this.padOffset > o8 - c && (this.process(e3, 0), c = 0);
      for (let h = c; h < o8; h++) r[h] = 0;
      e3.setBigUint64(o8 - 8, BigInt(this.length * 8), s), this.process(e3, 0);
      let i = Ot(t3), f = this.outputLen;
      if (f % 4) throw new Error("_sha2: outputLen must be aligned to 32bit");
      let a = f / 4, d = this.get();
      if (a > d.length) throw new Error("_sha2: outputLen bigger than state");
      for (let h = 0; h < a; h++) i.setUint32(4 * h, d[h], s);
    }
    digest() {
      let { buffer: t3, outputLen: r } = this;
      this.digestInto(t3);
      let e3 = t3.slice(0, r);
      return this.destroy(), e3;
    }
    _cloneInto(t3) {
      t3 ||= new this.constructor(), t3.set(...this.get());
      let { blockLen: r, buffer: e3, length: o8, finished: s, destroyed: c, pos: i } = this;
      return t3.destroyed = c, t3.finished = s, t3.length = o8, t3.pos = i, o8 % r && t3.buffer.set(e3), t3;
    }
    clone() {
      return this._cloneInto();
    }
  };
  var et = Uint32Array.from([1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225]);
  var an = Uint32Array.from([1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298]);
  var ot = new Uint32Array(64);
  var zt = class extends bt {
    constructor(t3) {
      super(64, t3, 8, false);
    }
    get() {
      let { A: t3, B: r, C: e3, D: o8, E: s, F: c, G: i, H: f } = this;
      return [t3, r, e3, o8, s, c, i, f];
    }
    set(t3, r, e3, o8, s, c, i, f) {
      this.A = t3 | 0, this.B = r | 0, this.C = e3 | 0, this.D = o8 | 0, this.E = s | 0, this.F = c | 0, this.G = i | 0, this.H = f | 0;
    }
    process(t3, r) {
      for (let h = 0; h < 16; h++, r += 4) ot[h] = t3.getUint32(r, false);
      for (let h = 16; h < 64; h++) {
        let v = ot[h - 15], p = ot[h - 2], S = G(v, 7) ^ G(v, 18) ^ v >>> 3, F = G(p, 17) ^ G(p, 19) ^ p >>> 10;
        ot[h] = F + ot[h - 7] + S + ot[h - 16] | 0;
      }
      let { A: e3, B: o8, C: s, D: c, E: i, F: f, G: a, H: d } = this;
      for (let h = 0; h < 64; h++) {
        let v = G(i, 6) ^ G(i, 11) ^ G(i, 25), p = d + v + Kt(i, f, a) + an[h] + ot[h] | 0, F = (G(e3, 2) ^ G(e3, 13) ^ G(e3, 22)) + Yt(e3, o8, s) | 0;
        d = a, a = f, f = i, i = c + p | 0, c = s, s = o8, o8 = e3, e3 = p + F | 0;
      }
      e3 = e3 + this.A | 0, o8 = o8 + this.B | 0, s = s + this.C | 0, c = c + this.D | 0, i = i + this.E | 0, f = f + this.F | 0, a = a + this.G | 0, d = d + this.H | 0, this.set(e3, o8, s, c, i, f, a, d);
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
  var D = (n, t3, r) => W(n, t3, r);
  var Xt = rt;
  var Wt = It;
  var nt = (...n) => Ee(...n);
  var Lt = (n) => Mt(n);
  var Pt = Zt;
  var Qt = (n) => Be(n);
  var _t = BigInt(0);
  var $t = BigInt(1);
  function it(n, t3 = "") {
    if (typeof n != "boolean") {
      let r = t3 && `"${t3}" `;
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
  function Et(n, t3 = "") {
    if (typeof n != "number") {
      let r = t3 && `"${t3}" `;
      throw new TypeError(r + "expected number, got type=" + typeof n);
    }
    if (!Number.isSafeInteger(n)) {
      let r = t3 && `"${t3}" `;
      throw new RangeError(r + "expected safe integer, got " + n);
    }
  }
  function Bt(n) {
    let t3 = Ut(n).toString(16);
    return t3.length & 1 ? "0" + t3 : t3;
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
  function qt(n, t3) {
    if (rt(t3), t3 === 0) throw new RangeError("zero length");
    n = Ut(n);
    let r = n.toString(16);
    if (r.length > t3 * 2) throw new RangeError("number too large");
    return Mt(r.padStart(t3 * 2, "0"));
  }
  function te(n, t3) {
    return qt(n, t3).reverse();
  }
  function un(n) {
    return Uint8Array.from(D(n));
  }
  var Ht = (n) => typeof n == "bigint" && _t <= n;
  function dn(n, t3, r) {
    return Ht(n) && Ht(t3) && Ht(r) && t3 <= n && n < r;
  }
  function ee(n, t3, r, e3) {
    if (!dn(t3, r, e3)) throw new RangeError("expected valid " + n + ": " + r + " <= n < " + e3 + ", got " + t3);
  }
  function xt(n) {
    if (n < _t) throw new Error("expected non-negative bigint, got " + n);
    let t3;
    for (t3 = 0; n > _t; n >>= $t, t3 += 1) ;
    return t3;
  }
  var vt = (n) => ($t << BigInt(n)) - $t;
  function Ae(n, t3, r) {
    if (rt(n, "hashLen"), rt(t3, "qByteLen"), typeof r != "function") throw new TypeError("hmacFn must be a function");
    let e3 = (R) => new Uint8Array(R), o8 = Uint8Array.of(), s = Uint8Array.of(0), c = Uint8Array.of(1), i = 1e3, f = e3(n), a = e3(n), d = 0, h = () => {
      f.fill(1), a.fill(0), d = 0;
    }, v = (...R) => r(a, nt(f, ...R)), p = (R = o8) => {
      a = v(s, R), f = v(), R.length !== 0 && (a = v(c, R), f = v());
    }, S = () => {
      if (d++ >= i) throw new Error("drbg: tried max amount of iterations");
      let R = 0, T = [];
      for (; R < t3; ) {
        f = v();
        let L = f.slice();
        T.push(L), R += f.length;
      }
      return nt(...T);
    };
    return (R, T) => {
      h(), p(R);
      let L;
      for (; (L = T(S())) === void 0; ) p();
      return h(), L;
    };
  }
  function ct(n, t3 = {}, r = {}) {
    if (Object.prototype.toString.call(n) !== "[object Object]") throw new TypeError("expected valid options object");
    function e3(s, c, i) {
      if (!i && c !== "function" && !Object.hasOwn(n, s)) throw new TypeError(`param "${s}" is invalid: expected own property`);
      let f = n[s];
      if (i && f === void 0) return;
      let a = typeof f;
      if (a !== c || f === null) throw new TypeError(`param "${s}" is invalid: expected ${c}, got ${a}`);
    }
    let o8 = (s, c) => Object.entries(s).forEach(([i, f]) => e3(i, f, c));
    o8(t3, false), o8(r, true);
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
  function $(n, t3) {
    if (t3 <= V) throw new Error("mod: expected positive modulus, got " + t3);
    let r = n % t3;
    return r >= V ? r : t3 + r;
  }
  function M(n, t3, r) {
    if (t3 < V) throw new Error("pow2: expected non-negative exponent, got " + t3);
    let e3 = n;
    for (; t3-- > V; ) e3 *= e3, e3 %= r;
    return e3;
  }
  function Fe(n, t3) {
    if (n === V) throw new Error("invert: expected non-zero number");
    if (t3 <= V) throw new Error("invert: expected positive modulus, got " + t3);
    let r = $(n, t3), e3 = t3, o8 = V, s = N, c = N, i = V;
    for (; r !== V; ) {
      let a = e3 / r, d = e3 - r * a, h = o8 - c * a, v = s - i * a;
      e3 = r, r = d, o8 = c, s = i, c = h, i = v;
    }
    if (e3 !== N) throw new Error("invert: does not exist");
    return $(o8, t3);
  }
  function ne(n, t3, r) {
    let e3 = n;
    if (!e3.eql(e3.sqr(t3), r)) throw new Error("Cannot find square root");
  }
  function qe(n, t3) {
    let r = n, e3 = (r.ORDER + N) / He, o8 = r.pow(t3, e3);
    return ne(r, o8, t3), o8;
  }
  function bn(n, t3) {
    let r = n, e3 = (r.ORDER - _e) / Le, o8 = r.mul(t3, ft), s = r.pow(o8, e3), c = r.mul(t3, s), i = r.mul(r.mul(c, ft), s), f = r.mul(c, r.sub(i, r.ONE));
    return ne(r, f, t3), f;
  }
  function pn(n) {
    let t3 = mt(n), r = Ne(n), e3 = r(t3, t3.neg(t3.ONE)), o8 = r(t3, e3), s = r(t3, t3.neg(e3)), c = (n + ln) / Ue;
    return ((i, f) => {
      let a = i, d = a.pow(f, c), h = a.mul(d, e3), v = a.mul(d, o8), p = a.mul(d, s), S = a.eql(a.sqr(h), f), F = a.eql(a.sqr(v), f);
      d = a.cmov(d, h, S), h = a.cmov(p, v, F);
      let R = a.eql(a.sqr(h), f), T = a.cmov(d, h, R);
      return ne(a, T, f), T;
    });
  }
  function Ne(n) {
    if (n < Te) throw new Error("sqrt is not defined for small field");
    let t3 = n - N, r = 0;
    for (; t3 % ft === V; ) t3 /= ft, r++;
    let e3 = ft, o8 = mt(n);
    for (; Oe(o8, e3) === 1; ) if (e3++ > 1e3) throw new Error("Cannot find square root: probably non-prime P");
    if (r === 1) return qe;
    let s = o8.pow(e3, t3), c = (t3 + N) / ft;
    return function(f, a) {
      let d = f;
      if (d.is0(a)) return a;
      if (Oe(d, a) !== 1) throw new Error("Cannot find square root");
      let h = r, v = d.mul(d.ONE, s), p = d.pow(a, t3), S = d.pow(a, c);
      for (; !d.eql(p, d.ONE); ) {
        if (d.is0(p)) return d.ZERO;
        let F = 1, R = d.sqr(p);
        for (; !d.eql(R, d.ONE); ) if (F++, R = d.sqr(R), F === h) throw new Error("Cannot find square root");
        let T = N << BigInt(h - F - 1), L = d.pow(v, T);
        h = F, v = d.sqr(L), p = d.mul(p, v), S = d.mul(S, L);
      }
      return S;
    };
  }
  function xn(n) {
    return n % He === Te ? qe : n % Le === _e ? bn : n % Ue === hn ? pn(n) : Ne(n);
  }
  var mn = ["create", "isValid", "is0", "neg", "inv", "sqrt", "sqr", "eql", "add", "sub", "mul", "pow", "div", "addN", "subN", "mulN", "sqrN"];
  function re(n) {
    let t3 = { ORDER: "bigint", BYTES: "number", BITS: "number" }, r = mn.reduce((e3, o8) => (e3[o8] = "function", e3), t3);
    if (ct(n, r), Et(n.BYTES, "BYTES"), Et(n.BITS, "BITS"), n.BYTES < 1 || n.BITS < 1) throw new Error("invalid field: expected BYTES/BITS > 0");
    if (n.ORDER <= N) throw new Error("invalid field: expected ORDER > 1, got " + n.ORDER);
    return n;
  }
  function gn(n, t3, r) {
    let e3 = n;
    if (r < V) throw new Error("invalid exponent, negatives unsupported");
    if (r === V) return e3.ONE;
    if (r === N) return t3;
    let o8 = e3.ONE, s = t3;
    for (; r > V; ) r & N && (o8 = e3.mul(o8, s)), s = e3.sqr(s), r >>= N;
    return o8;
  }
  function Dt(n, t3, r = false) {
    let e3 = n, o8 = new Array(t3.length).fill(r ? e3.ZERO : void 0), s = t3.reduce((i, f, a) => e3.is0(f) ? i : (o8[a] = i, e3.mul(i, f)), e3.ONE), c = e3.inv(s);
    return t3.reduceRight((i, f, a) => e3.is0(f) ? i : (o8[a] = e3.mul(i, o8[a]), e3.mul(i, f)), c), o8;
  }
  function Oe(n, t3) {
    let r = n, e3 = (r.ORDER - N) / ft, o8 = r.pow(t3, e3), s = r.eql(o8, r.ONE), c = r.eql(o8, r.ZERO), i = r.eql(o8, r.neg(r.ONE));
    if (!s && !c && !i) throw new Error("invalid Legendre symbol result");
    return s ? 1 : c ? 0 : -1;
  }
  function yn(n, t3) {
    if (t3 !== void 0 && Xt(t3), n <= V) throw new Error("invalid n length: expected positive n, got " + n);
    if (t3 !== void 0 && t3 < 1) throw new Error("invalid n length: expected positive bit length, got " + t3);
    let r = xt(n);
    if (t3 !== void 0 && t3 < r) throw new Error(`invalid n length: expected bit length (${r}) >= n.length (${t3})`);
    let e3 = t3 !== void 0 ? t3 : r, o8 = Math.ceil(e3 / 8);
    return { nBitLength: e3, nByteLength: o8 };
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
    constructor(t3, r = {}) {
      if (t3 <= N) throw new Error("invalid field: expected ORDER > 1, got " + t3);
      let e3;
      this.isLE = false, r != null && typeof r == "object" && (typeof r.BITS == "number" && (e3 = r.BITS), typeof r.sqrt == "function" && Object.defineProperty(this, "sqrt", { value: r.sqrt, enumerable: true }), typeof r.isLE == "boolean" && (this.isLE = r.isLE), r.allowedLengths && (this._lengths = Object.freeze(r.allowedLengths.slice())), typeof r.modFromBytes == "boolean" && (this._mod = r.modFromBytes));
      let { nBitLength: o8, nByteLength: s } = yn(t3, e3);
      if (s > 2048) throw new Error("invalid field: expected ORDER of <= 2048 bytes");
      this.ORDER = t3, this.BITS = o8, this.BYTES = s, Object.freeze(this);
    }
    create(t3) {
      return $(t3, this.ORDER);
    }
    isValid(t3) {
      if (typeof t3 != "bigint") throw new TypeError("invalid field element: expected bigint, got " + typeof t3);
      return V <= t3 && t3 < this.ORDER;
    }
    is0(t3) {
      return t3 === V;
    }
    isValidNot0(t3) {
      return !this.is0(t3) && this.isValid(t3);
    }
    isOdd(t3) {
      return (t3 & N) === N;
    }
    neg(t3) {
      return $(-t3, this.ORDER);
    }
    eql(t3, r) {
      return t3 === r;
    }
    sqr(t3) {
      return $(t3 * t3, this.ORDER);
    }
    add(t3, r) {
      return $(t3 + r, this.ORDER);
    }
    sub(t3, r) {
      return $(t3 - r, this.ORDER);
    }
    mul(t3, r) {
      return $(t3 * r, this.ORDER);
    }
    pow(t3, r) {
      return gn(this, t3, r);
    }
    div(t3, r) {
      return $(t3 * Fe(r, this.ORDER), this.ORDER);
    }
    sqrN(t3) {
      return t3 * t3;
    }
    addN(t3, r) {
      return t3 + r;
    }
    subN(t3, r) {
      return t3 - r;
    }
    mulN(t3, r) {
      return t3 * r;
    }
    inv(t3) {
      return Fe(t3, this.ORDER);
    }
    sqrt(t3) {
      let r = Ie.get(this);
      return r || Ie.set(this, r = xn(this.ORDER)), r(this, t3);
    }
    toBytes(t3) {
      return this.isLE ? te(t3, this.BYTES) : qt(t3, this.BYTES);
    }
    fromBytes(t3, r = false) {
      D(t3);
      let { _lengths: e3, BYTES: o8, isLE: s, ORDER: c, _mod: i } = this;
      if (e3) {
        if (t3.length < 1 || !e3.includes(t3.length) || t3.length > o8) throw new Error("Field.fromBytes: expected " + e3 + " bytes, got " + t3.length);
        let a = new Uint8Array(o8);
        a.set(t3, s ? 0 : a.length - t3.length), t3 = a;
      }
      if (t3.length !== o8) throw new Error("Field.fromBytes: expected " + o8 + " bytes, got " + t3.length);
      let f = s ? Jt(t3) : pt(t3);
      if (i && (f = $(f, c)), !r && !this.isValid(f)) throw new Error("invalid field element: outside of range 0..ORDER");
      return f;
    }
    invertBatch(t3) {
      return Dt(this, t3);
    }
    cmov(t3, r, e3) {
      return it(e3, "condition"), e3 ? r : t3;
    }
  };
  Object.freeze(Nt.prototype);
  function mt(n, t3 = {}) {
    return new Nt(n, t3);
  }
  function De(n) {
    if (typeof n != "bigint") throw new Error("field order must be bigint");
    if (n <= N) throw new Error("field order must be greater than 1");
    let t3 = xt(n - N);
    return Math.ceil(t3 / 8);
  }
  function oe(n) {
    let t3 = De(n);
    return t3 + Math.ceil(t3 / 2);
  }
  function se(n, t3, r = false) {
    D(n);
    let e3 = n.length, o8 = De(t3), s = Math.max(oe(t3), 16);
    if (e3 < s || e3 > 1024) throw new Error("expected " + s + "-1024 bytes of input, got " + e3);
    let c = r ? Jt(n) : pt(n), i = $(c, t3 - N) + N;
    return r ? te(i, o8) : qt(i, o8);
  }
  var gt = BigInt(0);
  var at = BigInt(1);
  function St(n, t3) {
    let r = t3.negate();
    return n ? r : t3;
  }
  function ae(n, t3) {
    let r = Dt(n.Fp, t3.map((e3) => e3.Z));
    return t3.map((e3, o8) => n.fromAffine(e3.toAffine(r[o8])));
  }
  function Ve(n, t3) {
    if (!Number.isSafeInteger(n) || n <= 0 || n > t3) throw new Error("invalid window size, expected [1.." + t3 + "], got W=" + n);
  }
  function ie(n, t3) {
    Ve(n, t3);
    let r = Math.ceil(t3 / n) + 1, e3 = 2 ** (n - 1), o8 = 2 ** n, s = vt(n), c = BigInt(n);
    return { windows: r, windowSize: e3, mask: s, maxNumber: o8, shiftBy: c };
  }
  function Ce(n, t3, r) {
    let { windowSize: e3, mask: o8, maxNumber: s, shiftBy: c } = r, i = Number(n & o8), f = n >> c;
    i > e3 && (i -= s, f += at);
    let a = t3 * e3, d = a + Math.abs(i) - 1, h = i === 0, v = i < 0, p = t3 % 2 !== 0;
    return { nextN: f, offset: d, isZero: h, isNeg: v, isNegF: p, offsetF: a };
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
    constructor(t3, r) {
      this.BASE = t3.BASE, this.ZERO = t3.ZERO, this.Fn = t3.Fn, this.bits = r;
    }
    _unsafeLadder(t3, r, e3 = this.ZERO) {
      let o8 = t3;
      for (; r > gt; ) r & at && (e3 = e3.add(o8)), o8 = o8.double(), r >>= at;
      return e3;
    }
    precomputeWindow(t3, r) {
      let { windows: e3, windowSize: o8 } = ie(r, this.bits), s = [], c = t3, i = c;
      for (let f = 0; f < e3; f++) {
        i = c, s.push(i);
        for (let a = 1; a < o8; a++) i = i.add(c), s.push(i);
        c = i.double();
      }
      return s;
    }
    wNAF(t3, r, e3) {
      if (!this.Fn.isValid(e3)) throw new Error("invalid scalar");
      let o8 = this.ZERO, s = this.BASE, c = ie(t3, this.bits);
      for (let i = 0; i < c.windows; i++) {
        let { nextN: f, offset: a, isZero: d, isNeg: h, isNegF: v, offsetF: p } = Ce(e3, i, c);
        e3 = f, d ? s = s.add(St(v, r[p])) : o8 = o8.add(St(h, r[a]));
      }
      return je(e3), { p: o8, f: s };
    }
    wNAFUnsafe(t3, r, e3, o8 = this.ZERO) {
      let s = ie(t3, this.bits);
      for (let c = 0; c < s.windows && e3 !== gt; c++) {
        let { nextN: i, offset: f, isZero: a, isNeg: d } = Ce(e3, c, s);
        if (e3 = i, !a) {
          let h = r[f];
          o8 = o8.add(d ? h.negate() : h);
        }
      }
      return je(e3), o8;
    }
    getPrecomputes(t3, r, e3) {
      let o8 = ce.get(r);
      return o8 || (o8 = this.precomputeWindow(r, t3), t3 !== 1 && (typeof e3 == "function" && (o8 = e3(o8)), ce.set(r, o8))), o8;
    }
    cached(t3, r, e3) {
      let o8 = fe(t3);
      return this.wNAF(o8, this.getPrecomputes(o8, t3, e3), r);
    }
    unsafe(t3, r, e3, o8) {
      let s = fe(t3);
      return s === 1 ? this._unsafeLadder(t3, r, o8) : this.wNAFUnsafe(s, this.getPrecomputes(s, t3, e3), r, o8);
    }
    createCache(t3, r) {
      Ve(r, this.bits), Ze.set(t3, r), ce.delete(t3);
    }
    hasCache(t3) {
      return fe(t3) !== 1;
    }
  };
  function Me(n, t3, r, e3) {
    let o8 = t3, s = n.ZERO, c = n.ZERO;
    for (; r > gt || e3 > gt; ) r & at && (s = s.add(o8)), e3 & at && (c = c.add(o8)), o8 = o8.double(), r >>= at, e3 >>= at;
    return { p1: s, p2: c };
  }
  function ke(n, t3, r) {
    if (t3) {
      if (t3.ORDER !== n) throw new Error("Field.ORDER must match order: Fp == p, Fn == n");
      return re(t3), t3;
    } else return mt(n, { isLE: r });
  }
  function Ke(n, t3, r = {}, e3) {
    if (e3 === void 0 && (e3 = n === "edwards"), !t3 || typeof t3 != "object") throw new Error(`expected valid ${n} CURVE object`);
    for (let f of ["p", "n", "h"]) {
      let a = t3[f];
      if (!(typeof a == "bigint" && a > gt)) throw new Error(`CURVE.${f} must be positive bigint`);
    }
    let o8 = ke(t3.p, r.Fp, e3), s = ke(t3.n, r.Fn, e3), i = ["Gx", "Gy", "a", n === "weierstrass" ? "b" : "d"];
    for (let f of i) if (!o8.isValid(t3[f])) throw new Error(`CURVE.${f} must be valid field element of CURVE.Fp`);
    return t3 = Object.freeze(Object.assign({}, t3)), { CURVE: t3, Fp: o8, Fn: s };
  }
  function Ye(n, t3) {
    return function(e3) {
      let o8 = n(e3);
      return { secretKey: o8, publicKey: t3(o8) };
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
    constructor(t3, r) {
      if (At(t3), W(r, void 0, "key"), this.iHash = t3.create(), typeof this.iHash.update != "function") throw new Error("Expected instance of class which extends utils.Hash");
      this.blockLen = this.iHash.blockLen, this.outputLen = this.iHash.outputLen;
      let e3 = this.blockLen, o8 = new Uint8Array(e3);
      o8.set(r.length > e3 ? t3.create().update(r).digest() : r);
      for (let s = 0; s < o8.length; s++) o8[s] ^= 54;
      this.iHash.update(o8), this.oHash = t3.create();
      for (let s = 0; s < o8.length; s++) o8[s] ^= 106;
      this.oHash.update(o8), P(o8);
    }
    update(t3) {
      return ht(this), this.iHash.update(t3), this;
    }
    digestInto(t3) {
      ht(this), Ft(t3, this), this.finished = true;
      let r = t3.subarray(0, this.outputLen);
      this.iHash.digestInto(r), this.oHash.update(r), this.oHash.digestInto(r), this.destroy();
    }
    digest() {
      let t3 = new Uint8Array(this.oHash.outputLen);
      return this.digestInto(t3), t3;
    }
    _cloneInto(t3) {
      t3 ||= Object.create(Object.getPrototypeOf(this), {});
      let { oHash: r, iHash: e3, finished: o8, destroyed: s, blockLen: c, outputLen: i } = this;
      return t3 = t3, t3.finished = o8, t3.destroyed = s, t3.blockLen = c, t3.outputLen = i, t3.oHash = r._cloneInto(t3.oHash), t3.iHash = e3._cloneInto(t3.iHash), t3;
    }
    clone() {
      return this._cloneInto();
    }
    destroy() {
      this.destroyed = true, this.oHash.destroy(), this.iHash.destroy();
    }
  };
  var ze = (() => {
    let n = ((t3, r, e3) => new jt(t3, r).update(e3).digest());
    return n.create = (t3, r) => new jt(t3, r), n;
  })();
  var Ge = (n, t3) => (n + (n >= 0 ? t3 : -t3) / $e) / t3;
  function wn(n, t3, r) {
    ee("scalar", n, Q, r);
    let [[e3, o8], [s, c]] = t3, i = Ge(c * n, r), f = Ge(-o8 * n, r), a = n - i * e3 - f * s, d = -i * o8 - f * c, h = a < Q, v = d < Q;
    h && (a = -a), v && (d = -d);
    let p = vt(Math.ceil(xt(r) / 2)) + st;
    if (a < Q || a >= p || d < Q || d >= p) throw new Error("splitScalar (endomorphism): failed for k");
    return { k1neg: h, k1: a, k2neg: v, k2: d };
  }
  function de(n) {
    if (!["compact", "recovered", "der"].includes(n)) throw new Error('Signature format must be "compact", "recovered", or "der"');
    return n;
  }
  function ue(n, t3) {
    ct(n);
    let r = {};
    for (let e3 of Object.keys(t3)) r[e3] = n[e3] === void 0 ? t3[e3] : n[e3];
    return it(r.lowS, "lowS"), it(r.prehash, "prehash"), r.format !== void 0 && de(r.format), r;
  }
  var le = class extends Error {
    constructor(t3 = "") {
      super(t3);
    }
  };
  var X = { Err: le, _tlv: { encode: (n, t3) => {
    let { Err: r } = X;
    if (Et(n, "tag"), n < 0 || n > 255) throw new r("tlv.encode: wrong tag");
    if (typeof t3 != "string") throw new TypeError('"data" expected string, got type=' + typeof t3);
    if (t3.length & 1) throw new r("tlv.encode: unpadded data");
    let e3 = t3.length / 2, o8 = Bt(e3);
    if (o8.length / 2 & 128) throw new r("tlv.encode: long form length too big");
    let s = e3 > 127 ? Bt(o8.length / 2 | 128) : "";
    return Bt(n) + s + o8 + t3;
  }, decode(n, t3) {
    let { Err: r } = X;
    t3 = D(t3, void 0, "DER data");
    let e3 = 0;
    if (n < 0 || n > 255) throw new r("tlv.encode: wrong tag");
    if (t3.length < 2 || t3[e3++] !== n) throw new r("tlv.decode: wrong tlv");
    let o8 = t3[e3++], s = !!(o8 & 128), c = 0;
    if (!s) c = o8;
    else {
      let f = o8 & 127;
      if (!f) throw new r("tlv.decode(long): indefinite length not supported");
      if (f > 4) throw new r("tlv.decode(long): byte length is too big");
      let a = t3.subarray(e3, e3 + f);
      if (a.length !== f) throw new r("tlv.decode: length bytes not complete");
      if (a[0] === 0) throw new r("tlv.decode(long): zero leftmost byte");
      for (let d of a) c = c << 8 | d;
      if (e3 += f, c < 128) throw new r("tlv.decode(long): not minimal encoding");
    }
    let i = t3.subarray(e3, e3 + c);
    if (i.length !== c) throw new r("tlv.decode: wrong value length");
    return { v: i, l: t3.subarray(e3 + c) };
  } }, _int: { encode(n) {
    let { Err: t3 } = X;
    if (Ut(n), n < Q) throw new t3("integer: negative integers are not allowed");
    let r = Bt(n);
    if (Number.parseInt(r[0], 16) & 8 && (r = "00" + r), r.length & 1) throw new t3("unexpected DER parsing assertion: unpadded hex");
    return r;
  }, decode(n) {
    let { Err: t3 } = X;
    if (n.length < 1) throw new t3("invalid signature integer: empty");
    if (n[0] & 128) throw new t3("invalid signature integer: negative");
    if (n.length > 1 && n[0] === 0 && !(n[1] & 128)) throw new t3("invalid signature integer: unnecessary leading zero");
    return pt(n);
  } }, toSig(n) {
    let { Err: t3, _int: r, _tlv: e3 } = X, o8 = D(n, void 0, "signature"), { v: s, l: c } = e3.decode(48, o8);
    if (c.length) throw new t3("invalid signature: left bytes after parsing");
    let { v: i, l: f } = e3.decode(2, s), { v: a, l: d } = e3.decode(2, f);
    if (d.length) throw new t3("invalid signature: left bytes after parsing");
    return { r: r.decode(i), s: r.decode(a) };
  }, hexFromSig(n) {
    let { _tlv: t3, _int: r } = X, e3 = t3.encode(2, r.encode(n.r)), o8 = t3.encode(2, r.encode(n.s)), s = e3 + o8;
    return t3.encode(48, s);
  } };
  Object.freeze(X._tlv);
  Object.freeze(X._int);
  Object.freeze(X);
  var Q = BigInt(0);
  var st = BigInt(1);
  var $e = BigInt(2);
  var kt = BigInt(3);
  var En = BigInt(4);
  function Xe(n, t3 = {}) {
    let r = Ke("weierstrass", n, t3), e3 = r.Fp, o8 = r.Fn, s = r.CURVE, { h: c, n: i } = s;
    ct(t3, {}, { allowInfinityPoint: "boolean", clearCofactor: "function", isTorsionFree: "function", fromBytes: "function", toBytes: "function", endo: "object" });
    let { endo: f, allowInfinityPoint: a } = t3;
    if (f && (!e3.is0(s.a) || typeof f.beta != "bigint" || !Array.isArray(f.basises))) throw new Error('invalid endo: expected "beta": bigint and "basises": array');
    let d = Pe(e3, o8);
    function h() {
      if (!e3.isOdd) throw new Error("compression is not supported: Field does not have .isOdd()");
    }
    function v(U, l, y) {
      if (a && l.is0()) return Uint8Array.of(0);
      let { x: E, y: b } = l.toAffine(), u = e3.toBytes(E);
      if (it(y, "isCompressed"), y) {
        h();
        let x = !e3.isOdd(b);
        return nt(We(x), u);
      } else return nt(Uint8Array.of(4), u, e3.toBytes(b));
    }
    function p(U) {
      D(U, void 0, "Point");
      let { publicKey: l, publicKeyUncompressed: y } = d, E = U.length, b = U[0], u = U.subarray(1);
      if (a && E === 1 && b === 0) return { x: e3.ZERO, y: e3.ZERO };
      if (E === l && (b === 2 || b === 3)) {
        let x = e3.fromBytes(u);
        if (!e3.isValid(x)) throw new Error("bad point: is not on curve, wrong x");
        let g = R(x), m;
        try {
          m = e3.sqrt(g);
        } catch (_) {
          let I = _ instanceof Error ? ": " + _.message : "";
          throw new Error("bad point: is not on curve, sqrt error" + I);
        }
        h();
        let w = e3.isOdd(m);
        return (b & 1) === 1 !== w && (m = e3.neg(m)), { x, y: m };
      } else if (E === y && b === 4) {
        let x = e3.BYTES, g = e3.fromBytes(u.subarray(0, x)), m = e3.fromBytes(u.subarray(x, x * 2));
        if (!T(g, m)) throw new Error("bad point: is not on curve");
        return { x: g, y: m };
      } else throw new Error(`bad point: got length ${E}, expected compressed=${l} or uncompressed=${y}`);
    }
    let S = t3.toBytes === void 0 ? v : t3.toBytes, F = t3.fromBytes === void 0 ? p : t3.fromBytes;
    function R(U) {
      let l = e3.sqr(U), y = e3.mul(l, U);
      return e3.add(e3.add(y, e3.mul(U, s.a)), s.b);
    }
    function T(U, l) {
      let y = e3.sqr(l), E = R(U);
      return e3.eql(y, E);
    }
    if (!T(s.Gx, s.Gy)) throw new Error("bad curve params: generator point");
    let L = e3.mul(e3.pow(s.a, kt), En), z = e3.mul(e3.sqr(s.b), BigInt(27));
    if (e3.is0(e3.add(L, z))) throw new Error("bad curve params: a or b");
    function K(U, l, y = false) {
      if (!e3.isValid(l) || y && e3.is0(l)) throw new Error(`bad point coordinate ${U}`);
      return l;
    }
    function H(U) {
      if (!(U instanceof O)) throw new Error("Weierstrass Point expected");
    }
    function Y(U) {
      if (!f || !f.basises) throw new Error("no endo");
      return wn(U, f.basises, o8.ORDER);
    }
    function ut(U, l, y, E, b) {
      return y = new O(e3.mul(y.X, U), y.Y, y.Z), l = St(E, l), y = St(b, y), l.add(y);
    }
    class O {
      static BASE = new O(s.Gx, s.Gy, e3.ONE);
      static ZERO = new O(e3.ZERO, e3.ONE, e3.ZERO);
      static Fp = e3;
      static Fn = o8;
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
        if (!l || !e3.isValid(y) || !e3.isValid(E)) throw new Error("invalid affine point");
        if (l instanceof O) throw new Error("projective point not allowed");
        return e3.is0(y) && e3.is0(E) ? O.ZERO : new O(y, E, e3.ONE);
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
          if (t3.allowInfinityPoint && e3.is0(l.X) && e3.eql(l.Y, e3.ONE) && e3.is0(l.Z)) return;
          throw new Error("bad point: ZERO");
        }
        let { x: y, y: E } = l.toAffine();
        if (!e3.isValid(y) || !e3.isValid(E)) throw new Error("bad point: x or y not field elements");
        if (!T(y, E)) throw new Error("bad point: equation left != right");
        if (!l.isTorsionFree()) throw new Error("bad point: not in prime-order subgroup");
      }
      hasEvenY() {
        let { y: l } = this.toAffine();
        if (!e3.isOdd) throw new Error("Field doesn't support isOdd");
        return !e3.isOdd(l);
      }
      equals(l) {
        H(l);
        let { X: y, Y: E, Z: b } = this, { X: u, Y: x, Z: g } = l, m = e3.eql(e3.mul(y, g), e3.mul(u, b)), w = e3.eql(e3.mul(E, g), e3.mul(x, b));
        return m && w;
      }
      negate() {
        return new O(this.X, e3.neg(this.Y), this.Z);
      }
      double() {
        let { a: l, b: y } = s, E = e3.mul(y, kt), { X: b, Y: u, Z: x } = this, g = e3.ZERO, m = e3.ZERO, w = e3.ZERO, B = e3.mul(b, b), _ = e3.mul(u, u), I = e3.mul(x, x), A = e3.mul(b, u);
        return A = e3.add(A, A), w = e3.mul(b, x), w = e3.add(w, w), g = e3.mul(l, w), m = e3.mul(E, I), m = e3.add(g, m), g = e3.sub(_, m), m = e3.add(_, m), m = e3.mul(g, m), g = e3.mul(A, g), w = e3.mul(E, w), I = e3.mul(l, I), A = e3.sub(B, I), A = e3.mul(l, A), A = e3.add(A, w), w = e3.add(B, B), B = e3.add(w, B), B = e3.add(B, I), B = e3.mul(B, A), m = e3.add(m, B), I = e3.mul(u, x), I = e3.add(I, I), B = e3.mul(I, A), g = e3.sub(g, B), w = e3.mul(I, _), w = e3.add(w, w), w = e3.add(w, w), new O(g, m, w);
      }
      add(l) {
        H(l);
        let { X: y, Y: E, Z: b } = this, { X: u, Y: x, Z: g } = l, m = e3.ZERO, w = e3.ZERO, B = e3.ZERO, _ = s.a, I = e3.mul(s.b, kt), A = e3.mul(y, u), C = e3.mul(E, x), j = e3.mul(b, g), k = e3.add(y, E), q = e3.add(u, x);
        k = e3.mul(k, q), q = e3.add(A, C), k = e3.sub(k, q), q = e3.add(y, b);
        let Z = e3.add(u, g);
        return q = e3.mul(q, Z), Z = e3.add(A, j), q = e3.sub(q, Z), Z = e3.add(E, b), m = e3.add(x, g), Z = e3.mul(Z, m), m = e3.add(C, j), Z = e3.sub(Z, m), B = e3.mul(_, q), m = e3.mul(I, j), B = e3.add(m, B), m = e3.sub(C, B), B = e3.add(C, B), w = e3.mul(m, B), C = e3.add(A, A), C = e3.add(C, A), j = e3.mul(_, j), q = e3.mul(I, q), C = e3.add(C, j), j = e3.sub(A, j), j = e3.mul(_, j), q = e3.add(q, j), A = e3.mul(C, q), w = e3.add(w, A), A = e3.mul(Z, q), m = e3.mul(k, m), m = e3.sub(m, A), A = e3.mul(k, C), B = e3.mul(Z, B), B = e3.add(B, A), new O(m, w, B);
      }
      subtract(l) {
        return H(l), this.add(l.negate());
      }
      is0() {
        return this.equals(O.ZERO);
      }
      multiply(l) {
        let { endo: y } = t3;
        if (!o8.isValidNot0(l)) throw new RangeError("invalid scalar: out of range");
        let E, b, u = (x) => J.cached(this, x, (g) => ae(O, g));
        if (y) {
          let { k1neg: x, k1: g, k2neg: m, k2: w } = Y(l), { p: B, f: _ } = u(g), { p: I, f: A } = u(w);
          b = _.add(A), E = ut(y.beta, B, I, x, m);
        } else {
          let { p: x, f: g } = u(l);
          E = x, b = g;
        }
        return ae(O, [E, b])[0];
      }
      multiplyUnsafe(l) {
        let { endo: y } = t3, E = this, b = l;
        if (!o8.isValid(b)) throw new RangeError("invalid scalar: out of range");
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
        if (e3.eql(x, e3.ONE)) return { x: b, y: u };
        let g = y.is0();
        E == null && (E = g ? e3.ONE : e3.inv(x));
        let m = e3.mul(b, E), w = e3.mul(u, E), B = e3.mul(x, E);
        if (g) return { x: e3.ZERO, y: e3.ZERO };
        if (!e3.eql(B, e3.ONE)) throw new Error("invZ was invalid");
        return { x: m, y: w };
      }
      isTorsionFree() {
        let { isTorsionFree: l } = t3;
        return c === st ? true : l ? l(O, this) : J.unsafe(this, i).is0();
      }
      clearCofactor() {
        let { clearCofactor: l } = t3;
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
    let dt = o8.BITS, J = new Ct(O, t3.endo ? Math.ceil(dt / 2) : dt);
    return dt >= 8 && O.BASE.precompute(8), Object.freeze(O.prototype), Object.freeze(O), O;
  }
  function We(n) {
    return Uint8Array.of(n ? 2 : 3);
  }
  function Pe(n, t3) {
    return { secretKey: t3.BYTES, publicKey: 1 + n.BYTES, publicKeyUncompressed: 1 + 2 * n.BYTES, publicKeyHasPrefix: true, signature: 2 * t3.BYTES };
  }
  function Bn(n, t3 = {}) {
    let { Fn: r } = n, e3 = t3.randomBytes === void 0 ? Qt : t3.randomBytes, o8 = Object.assign(Pe(n.Fp, r), { seed: Math.max(oe(r.ORDER), 16) });
    function s(p) {
      try {
        let S = r.fromBytes(p);
        return r.isValidNot0(S);
      } catch {
        return false;
      }
    }
    function c(p, S) {
      let { publicKey: F, publicKeyUncompressed: R } = o8;
      try {
        let T = p.length;
        return S === true && T !== F || S === false && T !== R ? false : !!n.fromBytes(p);
      } catch {
        return false;
      }
    }
    function i(p) {
      return p = p === void 0 ? e3(o8.seed) : p, se(D(p, o8.seed, "seed"), r.ORDER);
    }
    function f(p, S = true) {
      return n.BASE.multiply(r.fromBytes(p)).toBytes(S);
    }
    function a(p) {
      let { secretKey: S, publicKey: F, publicKeyUncompressed: R } = o8, T = r._lengths;
      if (!Pt(p)) return;
      let L = D(p, void 0, "key").length, z = L === F || L === R, K = L === S || !!T?.includes(L);
      if (!(z && K)) return z;
    }
    function d(p, S, F = true) {
      if (a(p) === true) throw new Error("first arg must be private key");
      if (a(S) === false) throw new Error("second arg must be public key");
      let R = r.fromBytes(p);
      return n.fromBytes(S).multiply(R).toBytes(F);
    }
    let h = { isValidSecretKey: s, isValidPublicKey: c, randomSecretKey: i }, v = Ye(i, f);
    return Object.freeze(h), Object.freeze(o8), Object.freeze({ getPublicKey: f, getSharedSecret: d, keygen: v, Point: n, utils: h, lengths: o8 });
  }
  function Qe(n, t3, r = {}) {
    let e3 = t3;
    At(e3), ct(r, {}, { hmac: "function", lowS: "boolean", randomBytes: "function", bits2int: "function", bits2int_modN: "function" }), r = Object.assign({}, r);
    let o8 = r.randomBytes === void 0 ? Qt : r.randomBytes, s = r.hmac === void 0 ? (b, u) => ze(e3, b, u) : r.hmac, { Fp: c, Fn: i } = n, { ORDER: f, BITS: a } = i, { keygen: d, getPublicKey: h, getSharedSecret: v, utils: p, lengths: S } = Bn(n, r), F = { prehash: true, lowS: typeof r.lowS == "boolean" ? r.lowS : true, format: "compact", extraEntropy: false }, R = f * $e + st < c.ORDER;
    function T(b) {
      let u = f >> st;
      return b > u;
    }
    function L(b, u) {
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
        if (this.r = L("r", u), this.s = L("s", x), g != null) {
          if (z(), ![0, 1, 2, 3].includes(g)) throw new Error("invalid recovery id");
          this.recovery = g;
        }
        Object.freeze(this);
      }
      static fromBytes(u, x = F.format) {
        K(u, x);
        let g;
        if (x === "der") {
          let { r: _, s: I } = X.toSig(D(u));
          return new H(_, I);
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
        let B = c.toBytes(w), _ = n.fromBytes(nt(We((m & 1) === 0), B)), I = i.inv(w), A = ut(D(u, void 0, "msgHash")), C = i.create(-A * I), j = i.create(g * I), k = n.BASE.multiplyUnsafe(C).add(_.multiplyUnsafe(j));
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
      return D(b, void 0, "message"), u ? D(e3(b), void 0, "prehashed message") : b;
    }
    function U(b, u, x) {
      let { lowS: g, prehash: m, extraEntropy: w } = ue(x, F);
      b = J(b, m);
      let B = ut(b), _ = i.fromBytes(u);
      if (!i.isValidNot0(_)) throw new Error("invalid private key");
      let I = [dt(_), dt(B)];
      if (w != null && w !== false) {
        let k = w === true ? o8(S.secretKey) : w;
        I.push(D(k, void 0, "extraEntropy"));
      }
      let A = nt(...I), C = B;
      function j(k) {
        let q = Y(k);
        if (!i.isValidNot0(q)) return;
        let Z = i.inv(q), lt = n.BASE.multiply(q).toAffine(), yt = i.create(lt.x);
        if (yt === Q) return;
        let Rt = i.create(Z * i.create(C + yt * _));
        if (Rt === Q) return;
        let me = (lt.x === yt ? 0 : 2) | Number(lt.y & st), ge = Rt;
        return g && T(Rt) && (ge = i.neg(Rt), me ^= 1), new H(yt, ge, R ? void 0 : me);
      }
      return { seed: A, k2sig: j };
    }
    function l(b, u, x = {}) {
      let { seed: g, k2sig: m } = U(b, u, x);
      return Ae(e3.outputLen, i.BYTES, s)(g, m).toBytes(x.format);
    }
    function y(b, u, x, g = {}) {
      let { lowS: m, prehash: w, format: B } = ue(g, F);
      if (x = D(x, void 0, "publicKey"), u = J(u, w), !Pt(b)) {
        let _ = b instanceof H ? ", use sig.toBytes()" : "";
        throw new Error("verify expects Uint8Array signature" + _);
      }
      K(b, B);
      try {
        let _ = H.fromBytes(b, B), I = n.fromBytes(x);
        if (m && _.hasHighS()) return false;
        let { r: A, s: C } = _, j = ut(u), k = i.inv(C), q = i.create(j * k), Z = i.create(A * k), lt = n.BASE.multiplyUnsafe(q).add(I.multiplyUnsafe(Z));
        return lt.is0() ? false : i.create(lt.x) === A;
      } catch {
        return false;
      }
    }
    function E(b, u, x = {}) {
      let { prehash: g } = ue(x, F);
      return u = J(u, g), H.fromBytes(b, "recovered").recoverPublicKey(u).toBytes();
    }
    return Object.freeze({ keygen: d, getPublicKey: h, getSharedSecret: v, utils: p, lengths: S, Point: n, sign: l, verify: y, recoverPublicKey: E, Signature: H, hash: e3 });
  }
  var be = { p: BigInt("0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f"), n: BigInt("0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141"), h: BigInt(1), a: BigInt(0), b: BigInt(7), Gx: BigInt("0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798"), Gy: BigInt("0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8") };
  var vn = { beta: BigInt("0x7ae96a2b657c07106e64479eac3434e99cf0497512f58995c1396c28719501ee"), basises: [[BigInt("0x3086d221a7d46bcde86c90e49284eb15"), -BigInt("0xe4437ed6010e88286f547fa90abfe4c3")], [BigInt("0x114ca50f7a8e2f3f657c1108d9d44cfd8"), BigInt("0x3086d221a7d46bcde86c90e49284eb15")]] };
  var Je = BigInt(2);
  function Sn(n) {
    let t3 = be.p, r = BigInt(3), e3 = BigInt(6), o8 = BigInt(11), s = BigInt(22), c = BigInt(23), i = BigInt(44), f = BigInt(88), a = n * n * n % t3, d = a * a * n % t3, h = M(d, r, t3) * d % t3, v = M(h, r, t3) * d % t3, p = M(v, Je, t3) * a % t3, S = M(p, o8, t3) * p % t3, F = M(S, s, t3) * S % t3, R = M(F, i, t3) * F % t3, T = M(R, f, t3) * R % t3, L = M(T, i, t3) * F % t3, z = M(L, r, t3) * d % t3, K = M(z, c, t3) * S % t3, H = M(K, e3, t3) * a % t3, Y = M(H, Je, t3);
    if (!he.eql(he.sqr(Y), n)) throw new Error("Cannot find square root");
    return Y;
  }
  var he = mt(be.p, { sqrt: Sn });
  var Rn = Xe(be, { Fp: he, endo: vn });
  var pe = Qe(Rn, Se);
  var An = Uint8Array.from([7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8]);
  var en = Uint8Array.from(new Array(16).fill(0).map((n, t3) => t3));
  var Fn = en.map((n) => (9 * n + 5) % 16);
  var nn = (() => {
    let r = [[en], [Fn]];
    for (let e3 = 0; e3 < 4; e3++) for (let o8 of r) o8.push(o8[e3].map((s) => An[s]));
    return r;
  })();
  var rn = nn[0];
  var on = nn[1];
  var sn = [[11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8], [12, 13, 11, 15, 6, 9, 9, 7, 12, 15, 11, 13, 7, 8, 7, 7], [13, 15, 14, 11, 7, 7, 6, 8, 13, 14, 13, 12, 5, 5, 6, 9], [14, 11, 12, 14, 8, 6, 5, 5, 15, 12, 15, 14, 9, 9, 8, 6], [15, 12, 13, 13, 9, 5, 8, 6, 14, 11, 12, 11, 8, 6, 5, 5]].map((n) => Uint8Array.from(n));
  var On = rn.map((n, t3) => n.map((r) => sn[t3][r]));
  var In = on.map((n, t3) => n.map((r) => sn[t3][r]));
  var Tn = Uint32Array.from([0, 1518500249, 1859775393, 2400959708, 2840853838]);
  var Hn = Uint32Array.from([1352829926, 1548603684, 1836072691, 2053994217, 0]);
  function tn(n, t3, r, e3) {
    return n === 0 ? t3 ^ r ^ e3 : n === 1 ? t3 & r | ~t3 & e3 : n === 2 ? (t3 | ~r) ^ e3 : n === 3 ? t3 & e3 | r & ~e3 : t3 ^ (r | ~e3);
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
      let { h0: t3, h1: r, h2: e3, h3: o8, h4: s } = this;
      return [t3, r, e3, o8, s];
    }
    set(t3, r, e3, o8, s) {
      this.h0 = t3 | 0, this.h1 = r | 0, this.h2 = e3 | 0, this.h3 = o8 | 0, this.h4 = s | 0;
    }
    process(t3, r) {
      for (let p = 0; p < 16; p++, r += 4) Vt[p] = t3.getUint32(r, true);
      let e3 = this.h0 | 0, o8 = e3, s = this.h1 | 0, c = s, i = this.h2 | 0, f = i, a = this.h3 | 0, d = a, h = this.h4 | 0, v = h;
      for (let p = 0; p < 5; p++) {
        let S = 4 - p, F = Tn[p], R = Hn[p], T = rn[p], L = on[p], z = On[p], K = In[p];
        for (let H = 0; H < 16; H++) {
          let Y = wt(e3 + tn(p, s, i, a) + Vt[T[H]] + F, z[H]) + h | 0;
          e3 = h, h = a, a = wt(i, 10) | 0, i = s, s = Y;
        }
        for (let H = 0; H < 16; H++) {
          let Y = wt(o8 + tn(S, c, f, d) + Vt[L[H]] + R, K[H]) + v | 0;
          o8 = v, v = d, d = wt(f, 10) | 0, f = c, c = Y;
        }
      }
      this.set(this.h1 + i + d | 0, this.h2 + a + v | 0, this.h3 + h + o8 | 0, this.h4 + e3 + c | 0, this.h0 + s + f | 0);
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
    mainnet: { name: "MAINNET CANDIDATE", address: [6, 132], wif: 210, notice: "Mainnet candidate \xB7 no public launch verified" }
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
    const shield = crypto.getRandomValues(new Uint8Array(32));
    try {
      return {
        cateKey: Array.from(cate, (b) => b.toString(16).padStart(2, "0")).join(""),
        shieldSeed: Array.from(shield, (b) => b.toString(16).padStart(2, "0")).join("")
      };
    } finally {
      cate.fill(0);
      shield.fill(0);
    }
  }
  function withShieldAccount(secrets2) {
    if (!secrets2 || !secretPattern.test(secrets2.cateKey)) throw new Error("Wallet contains an invalid Catecash key.");
    if (secretPattern.test(secrets2.shieldSeed ?? "")) return { secrets: secrets2, upgraded: false };
    if (secrets2.shieldSeed != null) throw new Error("Wallet contains an invalid Ironwood key.");
    const seed = crypto.getRandomValues(new Uint8Array(32));
    try {
      return { secrets: { ...secrets2, shieldSeed: Array.from(seed, (b) => b.toString(16).padStart(2, "0")).join("") }, upgraded: true };
    } finally {
      seed.fill(0);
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
    mainnet: { label: "Mainnet candidate", chain: "catecash-mainnet", genesis: "050bf7476db81684aeb38337fc931bd8bc4480fde43fb0a14fef172f85c5c323", explorer: "https://scan.catecash.com" },
    testnet: { label: "Testnet", chain: "catecash-testnet", genesis: "15999c77e978a180c2f3fe2ec8478f8123e5c923f20bedaaf1b156fc38c4dda2", explorer: "https://scan-testnet.catecash.com" },
    devnet: { label: "Devnet", chain: "catecash-devnet", genesis: "6b9c4d783359202111571c123309b2c0511d1bf9036f74dee4921f04e1f0a9cf", explorer: "https://scan-devnet.catecash.com" }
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
    const {
      memory,
      alloc,
      dealloc,
      sign_json: signJson,
      shield_json: shieldJson,
      shield_address_json: shieldAddressJson,
      scan_ironwood_json: scanIronwoodJson,
      shielded_send_json: shieldedSendJson,
      swap_prepare_json: swapPrepareJson,
      swap_claim_json: swapClaimJson,
      swap_lock_json: swapLockJson
    } = instance.exports;
    const invoke = (operation, request, needsEntropy, expectsTransaction, maxResult = 5e5) => {
      if (!["devnet", "testnet", "mainnet"].includes(request?.network)) throw new Error("Unknown Catecash network.");
      const input = encoder2.encode(JSON.stringify({
        ...request,
        ...needsEntropy ? { entropy_hex: Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("") } : {}
      }));
      const inputLength = input.length;
      const pointer = alloc(inputLength);
      if (!pointer) throw new Error("Catecash signer could not allocate memory.");
      new Uint8Array(memory.buffer, pointer, inputLength).set(input);
      input.fill(0);
      let resultPointer;
      try {
        resultPointer = operation(pointer, inputLength);
        if (!resultPointer) throw new Error("Catecash signer rejected the request.");
        const view2 = new DataView(memory.buffer);
        const size = view2.getUint32(resultPointer, true);
        if (size > maxResult) throw new Error("Catecash signer returned an oversized result.");
        const response = JSON.parse(decoder2.decode(new Uint8Array(memory.buffer, resultPointer + 4, size)));
        if (response.error) throw new Error(response.error);
        if (!response.ok || expectsTransaction && !response.ok.raw_hex) throw new Error("Catecash signer returned no result.");
        return response.ok;
      } finally {
        dealloc(pointer, inputLength);
        if (resultPointer) {
          const size = new DataView(memory.buffer).getUint32(resultPointer, true);
          if (size <= 16e6) dealloc(resultPointer, size + 4);
        }
      }
    };
    const sign = (request) => invoke(signJson, request, true, true);
    sign.shield = (request) => invoke(shieldJson, request, true, true);
    sign.shieldAddress = (request) => invoke(shieldAddressJson, request, false, false).address;
    sign.scanIronwood = (request) => invoke(scanIronwoodJson, request, false, false, 16e6);
    sign.shieldedSend = (request) => invoke(shieldedSendJson, request, true, true);
    sign.prepareSwap = (request) => invoke(swapPrepareJson, request, true, false);
    sign.claimSwap = (request) => invoke(swapClaimJson, request, false, false);
    sign.swapLock = (request) => invoke(swapLockJson, request, false, false);
    return sign;
  }
  async function loadSigner() {
    signerPromise ??= fetch(chrome.runtime.getURL("catecash_browser_engine.wasm")).then(async (response) => {
      if (!response.ok) throw new Error("Catecash signer module is missing.");
      return createSigner(await response.arrayBuffer());
    });
    return signerPromise;
  }

  // src/cate-gateway.js
  var URLS = {
    devnet: "http://127.0.0.1:34777",
    testnet: "https://plugin-wallet-test.catecash.com",
    mainnet: "https://wallet.catecash.com"
  };
  function gatewayUrl(network2) {
    const url = URLS[network2];
    if (!url) throw new Error("Unknown Catecash network.");
    return url;
  }
  function assertNetwork(data, network2) {
    const expected = CATE_NETWORKS[network2];
    if (!expected) throw new Error("Unknown Catecash network.");
    if (data?.chain !== expected.chain || data?.genesis !== expected.genesis || !Number.isSafeInteger(data.height)) throw new Error("Gateway has the wrong Catecash chain.");
    return data;
  }
  async function json(response) {
    if (!response.ok) {
      if (response.status === 422) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Catecash node rejected the transaction.");
      }
      throw new Error(`Catecash gateway returned HTTP ${response.status}.`);
    }
    return response.json();
  }
  async function readJson(url) {
    for (let attempt = 0; attempt < 3; attempt++) {
      let response;
      try {
        response = await fetch(url);
      } catch (error) {
        if (attempt === 2) throw new Error("Cannot reach the Catecash gateway. Try again shortly.", { cause: error });
      }
      if (response?.ok) return response.json();
      if (response && (![502, 503, 504].includes(response.status) || attempt === 2)) return json(response);
      await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
  }
  async function spendableUtxos(network2, address2) {
    const url = gatewayUrl(network2);
    const [status, data] = await Promise.all([
      readJson(url + "/status"),
      readJson(url + "/utxos/" + encodeURIComponent(address2))
    ]);
    assertNetwork(status, network2);
    assertNetwork(data, network2);
    if (data.address !== address2 || !Array.isArray(data.utxos) || Math.abs(status.height - data.height) > 2) throw new Error("Gateway returned inconsistent UTXOs.");
    const spendable = data.utxos.filter((utxo) => !utxo.coinbase);
    if (data.utxos.length > 0 && spendable.length === 0) {
      throw new Error("These funds are mined rewards. Catecash requires them to be shielded before a transparent send.");
    }
    return { ...data, utxos: spendable };
  }
  async function shieldSetup(network2, address2) {
    const data = assertNetwork(await readJson(gatewayUrl(network2) + "/shield-setup/" + encodeURIComponent(address2)), network2);
    if (data.address !== address2 || !/^[0-9a-fA-F]{64}$/.test(data.hash) || typeof data.tree_state_hex !== "string" || !/^[0-9a-fA-F]+$/.test(data.tree_state_hex) || !Array.isArray(data.rewards) || data.rewards.length > 20) throw new Error("Gateway returned invalid shield setup.");
    return data;
  }
  async function shieldCheckpoint(network2) {
    const data = assertNetwork(await readJson(gatewayUrl(network2) + "/shield-checkpoint"), network2);
    if (!/^[0-9a-fA-F]{64}$/.test(data.hash) || typeof data.tree_state_hex !== "string" || !/^[0-9a-fA-F]+$/.test(data.tree_state_hex)) throw new Error("Gateway returned invalid Ironwood checkpoint.");
    return { height: data.height, hash: data.hash, tree_hex: data.tree_state_hex, notes: [], balance: "0" };
  }
  async function gatewayStatus(network2) {
    return assertNetwork(await readJson(gatewayUrl(network2) + "/status"), network2);
  }
  async function cateTransaction(network2, txid) {
    if (!/^[0-9a-fA-F]{64}$/.test(txid)) throw new Error("Invalid Catecash transaction ID.");
    const result = assertNetwork(await readJson(gatewayUrl(network2) + "/tx/" + txid), network2);
    if (result.txid !== txid.toLowerCase() || !Number.isSafeInteger(result.confirmations) || !Array.isArray(result.vin) || !Array.isArray(result.vout) || typeof result.raw_hex !== "string" || !/^[0-9a-fA-F]+$/.test(result.raw_hex)) {
      throw new Error("Gateway returned an invalid transaction.");
    }
    return result;
  }
  async function cateAddressTxids(network2, address2, start, end) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{20,100}$/.test(address2) || !Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < start || end - start > 1e4) throw new Error("Invalid swap address or scan range.");
    const url = gatewayUrl(network2) + "/address-txids/" + encodeURIComponent(address2) + "?start=" + start + "&end=" + end;
    const result = assertNetwork(await readJson(url), network2);
    if (result.address !== address2 || result.start !== start || result.end !== end || !Array.isArray(result.txids) || result.txids.length > 100 || result.txids.some((txid) => !/^[0-9a-fA-F]{64}$/.test(txid))) {
      throw new Error("Gateway returned an invalid swap transaction index.");
    }
    return result;
  }
  async function shieldBlock(network2, height) {
    if (!Number.isSafeInteger(height) || height < 1) throw new Error("Invalid scan height.");
    const data = assertNetwork(await readJson(gatewayUrl(network2) + "/shield-block/" + height), network2);
    if (data.height !== height || !/^[0-9a-fA-F]{64}$/.test(data.hash) || typeof data.raw_hex !== "string" || !/^[0-9a-fA-F]+$/.test(data.raw_hex) || typeof data.tree_state_hex !== "string" || !/^[0-9a-fA-F]+$/.test(data.tree_state_hex)) {
      throw new Error("Gateway returned invalid Ironwood block.");
    }
    return data;
  }
  async function broadcastCate(network2, rawHex) {
    const url = gatewayUrl(network2);
    const expected = CATE_NETWORKS[network2];
    if (!expected) throw new Error("Unknown Catecash network.");
    const result = await json(await fetch(url + "/broadcast", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ raw_hex: rawHex, chain: expected.chain, genesis: expected.genesis })
    }));
    assertNetwork(result, network2);
    if (!/^[0-9a-fA-F]{64}$/.test(result.txid)) throw new Error("Gateway returned an invalid transaction ID.");
    return result.txid;
  }

  // src/ironwood-client.js
  var activeWorkers = /* @__PURE__ */ new Map();
  var nextId = 0;
  function stopIronwoodWork() {
    for (const [worker, reject] of activeWorkers) {
      worker.terminate();
      reject(new Error("Ironwood work stopped."));
    }
    activeWorkers.clear();
  }
  function runIronwood(operation, request, onProgress) {
    const worker = new Worker(chrome.runtime.getURL("ironwood-worker.js"));
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      activeWorkers.set(worker, reject);
      worker.onmessage = ({ data }) => {
        if (data.id !== id) return;
        if (data.progress) {
          onProgress?.(data.progress);
          return;
        }
        activeWorkers.delete(worker);
        worker.terminate();
        if (data.error) reject(new Error(data.error));
        else resolve(data.result);
      };
      worker.onerror = () => {
        activeWorkers.delete(worker);
        worker.terminate();
        reject(new Error("Ironwood worker failed."));
      };
      worker.postMessage({ id, operation, request, wasmUrl: chrome.runtime.getURL("catecash_browser_engine.wasm") });
    });
  }

  // src/ironwood-state.js
  var encoder3 = new TextEncoder();
  var decoder3 = new TextDecoder();
  var keyName = (network2) => `ironwoodScan_${network2}`;
  async function scanKey(seedHex, network2) {
    if (!/^[0-9a-fA-F]{64}$/.test(seedHex ?? "")) throw new Error("Wallet has no valid Ironwood key.");
    const seed = Uint8Array.from(seedHex.match(/../g), (item) => parseInt(item, 16));
    try {
      const material = await crypto.subtle.importKey("raw", seed, "HKDF", false, ["deriveKey"]);
      return crypto.subtle.deriveKey(
        {
          name: "HKDF",
          hash: "SHA-256",
          salt: encoder3.encode("Catecash browser Ironwood scan state v1"),
          info: encoder3.encode(network2)
        },
        material,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
      );
    } finally {
      seed.fill(0);
    }
  }
  async function saveScanState(seedHex, network2, state) {
    const key = await scanKey(seedHex, network2);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const clear = encoder3.encode(JSON.stringify(state));
    try {
      const cipher = new Uint8Array(await crypto.subtle.encrypt({
        name: "AES-GCM",
        iv,
        additionalData: encoder3.encode(keyName(network2))
      }, key, clear));
      await chrome.storage.local.set({ [keyName(network2)]: {
        version: 1,
        iv: Array.from(iv),
        cipher: Array.from(cipher)
      } });
    } finally {
      clear.fill(0);
    }
  }
  async function loadScanState(seedHex, network2) {
    const record = (await chrome.storage.local.get(keyName(network2)))[keyName(network2)];
    if (!record) return null;
    if (record.version !== 1 || !Array.isArray(record.iv) || record.iv.length !== 12 || !Array.isArray(record.cipher) || record.cipher.length < 17) throw new Error("Saved Ironwood scan is damaged.");
    const key = await scanKey(seedHex, network2);
    let clear;
    try {
      clear = new Uint8Array(await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: Uint8Array.from(record.iv),
          additionalData: encoder3.encode(keyName(network2))
        },
        key,
        Uint8Array.from(record.cipher)
      ));
      const state = JSON.parse(decoder3.decode(clear));
      if (!Number.isSafeInteger(state.height) || !/^[0-9a-fA-F]{64}$/.test(state.hash) || typeof state.tree_hex !== "string" || !Array.isArray(state.notes) || !/^(0|[1-9]\d*)$/.test(state.balance)) throw new Error("Saved Ironwood scan is damaged.");
      return state;
    } catch {
      throw new Error("Cannot open saved Ironwood scan. Restore the wallet backup and rescan.");
    } finally {
      clear?.fill(0);
    }
  }

  // src/idle-lock.js
  var DEFAULT_LOCK_MINUTES = 5;
  var LOCK_MINUTES = Object.freeze([5, 15, 30, 60, 120, 240, 480]);
  function lockMinutes(raw) {
    const minutes = Number(raw);
    return LOCK_MINUTES.includes(minutes) ? minutes : DEFAULT_LOCK_MINUTES;
  }
  function createIdleLock(onLock, now = Date.now, schedule = setTimeout, cancel = clearTimeout) {
    let minutes = DEFAULT_LOCK_MINUTES;
    let lastActivity = 0;
    let timer;
    let active = false;
    function check() {
      if (!active) return;
      const remaining = lastActivity + minutes * 6e4 - now();
      if (remaining <= 0) {
        stop();
        onLock();
      } else {
        cancel(timer);
        timer = schedule(check, remaining);
      }
    }
    function stop() {
      active = false;
      cancel(timer);
      timer = void 0;
    }
    return {
      start() {
        active = true;
        lastActivity = now();
        check();
      },
      activity() {
        if (active) {
          lastActivity = now();
          check();
        }
      },
      configure(raw) {
        minutes = lockMinutes(raw);
        check();
      },
      check,
      stop
    };
  }

  // src/qrcode.mjs
  var qrcode = function(typeNumber, errorCorrectionLevel) {
    const PAD0 = 236;
    const PAD1 = 17;
    let _typeNumber = typeNumber;
    const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    let _modules = null;
    let _moduleCount = 0;
    let _dataCache = null;
    const _dataList = [];
    const _this = {};
    const makeImpl = function(test, maskPattern) {
      _moduleCount = _typeNumber * 4 + 17;
      _modules = (function(moduleCount) {
        const modules = new Array(moduleCount);
        for (let row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (let col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      })(_moduleCount);
      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);
      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }
      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }
      mapData(_dataCache, maskPattern);
    };
    const setupPositionProbePattern = function(row, col) {
      for (let r = -1; r <= 7; r += 1) {
        if (row + r <= -1 || _moduleCount <= row + r) continue;
        for (let c = -1; c <= 7; c += 1) {
          if (col + c <= -1 || _moduleCount <= col + c) continue;
          if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };
    const getBestMaskPattern = function() {
      let minLostPoint = 0;
      let pattern = 0;
      for (let i = 0; i < 8; i += 1) {
        makeImpl(true, i);
        const lostPoint = QRUtil.getLostPoint(_this);
        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }
      return pattern;
    };
    const setupTimingPattern = function() {
      for (let r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = r % 2 == 0;
      }
      for (let c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = c % 2 == 0;
      }
    };
    const setupPositionAdjustPattern = function() {
      const pos = QRUtil.getPatternPosition(_typeNumber);
      for (let i = 0; i < pos.length; i += 1) {
        for (let j = 0; j < pos.length; j += 1) {
          const row = pos[i];
          const col = pos[j];
          if (_modules[row][col] != null) {
            continue;
          }
          for (let r = -2; r <= 2; r += 1) {
            for (let c = -2; c <= 2; c += 1) {
              if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };
    const setupTypeNumber = function(test) {
      const bits = QRUtil.getBCHTypeNumber(_typeNumber);
      for (let i = 0; i < 18; i += 1) {
        const mod2 = !test && (bits >> i & 1) == 1;
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod2;
      }
      for (let i = 0; i < 18; i += 1) {
        const mod2 = !test && (bits >> i & 1) == 1;
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod2;
      }
    };
    const setupTypeInfo = function(test, maskPattern) {
      const data = _errorCorrectionLevel << 3 | maskPattern;
      const bits = QRUtil.getBCHTypeInfo(data);
      for (let i = 0; i < 15; i += 1) {
        const mod2 = !test && (bits >> i & 1) == 1;
        if (i < 6) {
          _modules[i][8] = mod2;
        } else if (i < 8) {
          _modules[i + 1][8] = mod2;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod2;
        }
      }
      for (let i = 0; i < 15; i += 1) {
        const mod2 = !test && (bits >> i & 1) == 1;
        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod2;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod2;
        } else {
          _modules[8][15 - i - 1] = mod2;
        }
      }
      _modules[_moduleCount - 8][8] = !test;
    };
    const mapData = function(data, maskPattern) {
      let inc = -1;
      let row = _moduleCount - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      const maskFunc = QRUtil.getMaskFunction(maskPattern);
      for (let col = _moduleCount - 1; col > 0; col -= 2) {
        if (col == 6) col -= 1;
        while (true) {
          for (let c = 0; c < 2; c += 1) {
            if (_modules[row][col - c] == null) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) == 1;
              }
              const mask = maskFunc(row, col - c);
              if (mask) {
                dark = !dark;
              }
              _modules[row][col - c] = dark;
              bitIndex -= 1;
              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };
    const createBytes = function(buffer, rsBlocks) {
      let offset = 0;
      let maxDcCount = 0;
      let maxEcCount = 0;
      const dcdata = new Array(rsBlocks.length);
      const ecdata = new Array(rsBlocks.length);
      for (let r = 0; r < rsBlocks.length; r += 1) {
        const dcCount = rsBlocks[r].dataCount;
        const ecCount = rsBlocks[r].totalCount - dcCount;
        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);
        dcdata[r] = new Array(dcCount);
        for (let i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;
        const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
        const modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (let i = 0; i < ecdata[r].length; i += 1) {
          const modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
        }
      }
      let totalCodeCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }
      const data = new Array(totalCodeCount);
      let index = 0;
      for (let i = 0; i < maxDcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }
      for (let i = 0; i < maxEcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }
      return data;
    };
    const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
      const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
      const buffer = qrBitBuffer();
      for (let i = 0; i < dataList.length; i += 1) {
        const data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
        data.write(buffer);
      }
      let totalDataCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }
      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
      }
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }
      while (true) {
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }
      return createBytes(buffer, rsBlocks);
    };
    _this.addData = function(data, mode) {
      mode = mode || "Byte";
      let newData = null;
      switch (mode) {
        case "Numeric":
          newData = qrNumber(data);
          break;
        case "Alphanumeric":
          newData = qrAlphaNum(data);
          break;
        case "Byte":
          newData = qr8BitByte(data);
          break;
        case "Kanji":
          newData = qrKanji(data);
          break;
        default:
          throw "mode:" + mode;
      }
      _dataList.push(newData);
      _dataCache = null;
    };
    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + "," + col;
      }
      return _modules[row][col];
    };
    _this.getModuleCount = function() {
      return _moduleCount;
    };
    _this.make = function() {
      if (_typeNumber < 1) {
        let typeNumber2 = 1;
        for (; typeNumber2 < 40; typeNumber2++) {
          const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
          const buffer = qrBitBuffer();
          for (let i = 0; i < _dataList.length; i++) {
            const data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
            data.write(buffer);
          }
          let totalDataCount = 0;
          for (let i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }
          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }
        _typeNumber = typeNumber2;
      }
      makeImpl(false, getBestMaskPattern());
    };
    _this.createTableTag = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      let qrHtml = "";
      qrHtml += '<table style="';
      qrHtml += " border-width: 0px; border-style: none;";
      qrHtml += " border-collapse: collapse;";
      qrHtml += " padding: 0px; margin: " + margin + "px;";
      qrHtml += '">';
      qrHtml += "<tbody>";
      for (let r = 0; r < _this.getModuleCount(); r += 1) {
        qrHtml += "<tr>";
        for (let c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += " border-width: 0px; border-style: none;";
          qrHtml += " border-collapse: collapse;";
          qrHtml += " padding: 0px; margin: 0px;";
          qrHtml += " width: " + cellSize + "px;";
          qrHtml += " height: " + cellSize + "px;";
          qrHtml += " background-color: ";
          qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
          qrHtml += ";";
          qrHtml += '"/>';
        }
        qrHtml += "</tr>";
      }
      qrHtml += "</tbody>";
      qrHtml += "</table>";
      return qrHtml;
    };
    _this.createSvgTag = function(cellSize, margin, alt, title) {
      let opts = {};
      if (typeof arguments[0] == "object") {
        opts = arguments[0];
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      alt = typeof alt === "string" ? { text: alt } : alt || {};
      alt.text = alt.text || null;
      alt.id = alt.text ? alt.id || "qrcode-description" : null;
      title = typeof title === "string" ? { text: title } : title || {};
      title.text = title.text || null;
      title.id = title.text ? title.id || "qrcode-title" : null;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let c, mc, r, mr, qrSvg = "", rect;
      rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
      qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
      qrSvg += ">";
      qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
      qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';
      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c)) {
            mc = c * cellSize + margin;
            qrSvg += "M" + mc + "," + mr + rect;
          }
        }
      }
      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += "</svg>";
      return qrSvg;
    };
    _this.createDataURL = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          const c = Math.floor((x - min) / cellSize);
          const r = Math.floor((y - min) / cellSize);
          return _this.isDark(r, c) ? 0 : 1;
        } else {
          return 1;
        }
      });
    };
    _this.createImgTag = function(cellSize, margin, alt) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let img = "";
      img += "<img";
      img += ' src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += ' width="';
      img += size;
      img += '"';
      img += ' height="';
      img += size;
      img += '"';
      if (alt) {
        img += ' alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += "/>";
      return img;
    };
    const escapeXml = function(s) {
      let escaped = "";
      for (let i = 0; i < s.length; i += 1) {
        const c = s.charAt(i);
        switch (c) {
          case "<":
            escaped += "&lt;";
            break;
          case ">":
            escaped += "&gt;";
            break;
          case "&":
            escaped += "&amp;";
            break;
          case '"':
            escaped += "&quot;";
            break;
          default:
            escaped += c;
            break;
        }
      }
      return escaped;
    };
    const _createHalfASCII = function(margin) {
      const cellSize = 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r1, r2, p;
      const blocks = {
        "\u2588\u2588": "\u2588",
        "\u2588 ": "\u2580",
        " \u2588": "\u2584",
        "  ": " "
      };
      const blocksLastLineNoMargin = {
        "\u2588\u2588": "\u2580",
        "\u2588 ": "\u2580",
        " \u2588": " ",
        "  ": " "
      };
      let ascii = "";
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = "\u2588";
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = " ";
          }
          if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += " ";
          } else {
            p += "\u2588";
          }
          ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
        }
        ascii += "\n";
      }
      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;
      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }
      cellSize -= 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r, p;
      const white = Array(cellSize + 1).join("\u2588\u2588");
      const black = Array(cellSize + 1).join("  ");
      let ascii = "";
      let line = "";
      for (y = 0; y < size; y += 1) {
        r = Math.floor((y - min) / cellSize);
        line = "";
        for (x = 0; x < size; x += 1) {
          p = 1;
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }
          line += p ? white : black;
        }
        for (r = 0; r < cellSize; r += 1) {
          ascii += line + "\n";
        }
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      const length = _this.getModuleCount();
      for (let row = 0; row < length; row++) {
        for (let col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? "black" : "white";
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    };
    return _this;
  };
  qrcode.stringToBytes = function(s) {
    const bytes = [];
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charCodeAt(i);
      bytes.push(c & 255);
    }
    return bytes;
  };
  qrcode.createStringToBytes = function(unicodeData, numChars) {
    const unicodeMap = (function() {
      const bin = base64DecodeInputStream(unicodeData);
      const read = function() {
        const b = bin.read();
        if (b == -1) throw "eof";
        return b;
      };
      let count = 0;
      const unicodeMap2 = {};
      while (true) {
        const b0 = bin.read();
        if (b0 == -1) break;
        const b1 = read();
        const b2 = read();
        const b3 = read();
        const k = String.fromCharCode(b0 << 8 | b1);
        const v = b2 << 8 | b3;
        unicodeMap2[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + " != " + numChars;
      }
      return unicodeMap2;
    })();
    const unknownChar = "?".charCodeAt(0);
    return function(s) {
      const bytes = [];
      for (let i = 0; i < s.length; i += 1) {
        const c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          const b = unicodeMap[s.charAt(i)];
          if (typeof b == "number") {
            if ((b & 255) == b) {
              bytes.push(b);
            } else {
              bytes.push(b >>> 8);
              bytes.push(b & 255);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };
  var QRMode = {
    MODE_NUMBER: 1 << 0,
    MODE_ALPHA_NUM: 1 << 1,
    MODE_8BIT_BYTE: 1 << 2,
    MODE_KANJI: 1 << 3
  };
  var QRErrorCorrectionLevel = {
    L: 1,
    M: 0,
    Q: 3,
    H: 2
  };
  var QRMaskPattern = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7
  };
  var QRUtil = (function() {
    const PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    const _this = {};
    const getBCHDigit = function(data) {
      let digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };
    _this.getBCHTypeInfo = function(data) {
      let d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
      }
      return (data << 10 | d) ^ G15_MASK;
    };
    _this.getBCHTypeNumber = function(data) {
      let d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
      }
      return data << 12 | d;
    };
    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };
    _this.getMaskFunction = function(maskPattern) {
      switch (maskPattern) {
        case QRMaskPattern.PATTERN000:
          return function(i, j) {
            return (i + j) % 2 == 0;
          };
        case QRMaskPattern.PATTERN001:
          return function(i, j) {
            return i % 2 == 0;
          };
        case QRMaskPattern.PATTERN010:
          return function(i, j) {
            return j % 3 == 0;
          };
        case QRMaskPattern.PATTERN011:
          return function(i, j) {
            return (i + j) % 3 == 0;
          };
        case QRMaskPattern.PATTERN100:
          return function(i, j) {
            return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
          };
        case QRMaskPattern.PATTERN101:
          return function(i, j) {
            return i * j % 2 + i * j % 3 == 0;
          };
        case QRMaskPattern.PATTERN110:
          return function(i, j) {
            return (i * j % 2 + i * j % 3) % 2 == 0;
          };
        case QRMaskPattern.PATTERN111:
          return function(i, j) {
            return (i * j % 3 + (i + j) % 2) % 2 == 0;
          };
        default:
          throw "bad maskPattern:" + maskPattern;
      }
    };
    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      let a = qrPolynomial([1], 0);
      for (let i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
      }
      return a;
    };
    _this.getLengthInBits = function(mode, type) {
      if (1 <= type && type < 10) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 10;
          case QRMode.MODE_ALPHA_NUM:
            return 9;
          case QRMode.MODE_8BIT_BYTE:
            return 8;
          case QRMode.MODE_KANJI:
            return 8;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 27) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 12;
          case QRMode.MODE_ALPHA_NUM:
            return 11;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 10;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 41) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 14;
          case QRMode.MODE_ALPHA_NUM:
            return 13;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 12;
          default:
            throw "mode:" + mode;
        }
      } else {
        throw "type:" + type;
      }
    };
    _this.getLostPoint = function(qrcode2) {
      const moduleCount = qrcode2.getModuleCount();
      let lostPoint = 0;
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          let sameCount = 0;
          const dark = qrcode2.isDark(row, col);
          for (let r = -1; r <= 1; r += 1) {
            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }
            for (let c = -1; c <= 1; c += 1) {
              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }
              if (r == 0 && c == 0) {
                continue;
              }
              if (dark == qrcode2.isDark(row + r, col + c)) {
                sameCount += 1;
              }
            }
          }
          if (sameCount > 5) {
            lostPoint += 3 + sameCount - 5;
          }
        }
      }
      ;
      for (let row = 0; row < moduleCount - 1; row += 1) {
        for (let col = 0; col < moduleCount - 1; col += 1) {
          let count = 0;
          if (qrcode2.isDark(row, col)) count += 1;
          if (qrcode2.isDark(row + 1, col)) count += 1;
          if (qrcode2.isDark(row, col + 1)) count += 1;
          if (qrcode2.isDark(row + 1, col + 1)) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
            lostPoint += 40;
          }
        }
      }
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
            lostPoint += 40;
          }
        }
      }
      let darkCount = 0;
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount; row += 1) {
          if (qrcode2.isDark(row, col)) {
            darkCount += 1;
          }
        }
      }
      const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;
      return lostPoint;
    };
    return _this;
  })();
  var QRMath = (function() {
    const EXP_TABLE = new Array(256);
    const LOG_TABLE = new Array(256);
    for (let i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (let i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
    }
    for (let i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i]] = i;
    }
    const _this = {};
    _this.glog = function(n) {
      if (n < 1) {
        throw "glog(" + n + ")";
      }
      return LOG_TABLE[n];
    };
    _this.gexp = function(n) {
      while (n < 0) {
        n += 255;
      }
      while (n >= 256) {
        n -= 255;
      }
      return EXP_TABLE[n];
    };
    return _this;
  })();
  var qrPolynomial = function(num, shift) {
    if (typeof num.length == "undefined") {
      throw num.length + "/" + shift;
    }
    const _num = (function() {
      let offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      const _num2 = new Array(num.length - offset + shift);
      for (let i = 0; i < num.length - offset; i += 1) {
        _num2[i] = num[i + offset];
      }
      return _num2;
    })();
    const _this = {};
    _this.getAt = function(index) {
      return _num[index];
    };
    _this.getLength = function() {
      return _num.length;
    };
    _this.multiply = function(e3) {
      const num2 = new Array(_this.getLength() + e3.getLength() - 1);
      for (let i = 0; i < _this.getLength(); i += 1) {
        for (let j = 0; j < e3.getLength(); j += 1) {
          num2[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e3.getAt(j)));
        }
      }
      return qrPolynomial(num2, 0);
    };
    _this.mod = function(e3) {
      if (_this.getLength() - e3.getLength() < 0) {
        return _this;
      }
      const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e3.getAt(0));
      const num2 = new Array(_this.getLength());
      for (let i = 0; i < _this.getLength(); i += 1) {
        num2[i] = _this.getAt(i);
      }
      for (let i = 0; i < e3.getLength(); i += 1) {
        num2[i] ^= QRMath.gexp(QRMath.glog(e3.getAt(i)) + ratio);
      }
      return qrPolynomial(num2, 0).mod(e3);
    };
    return _this;
  };
  var QRRSBlock = (function() {
    const RS_BLOCK_TABLE = [
      // L
      // M
      // Q
      // H
      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],
      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];
    const qrRSBlock = function(totalCount, dataCount) {
      const _this2 = {};
      _this2.totalCount = totalCount;
      _this2.dataCount = dataCount;
      return _this2;
    };
    const _this = {};
    const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case QRErrorCorrectionLevel.L:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
        case QRErrorCorrectionLevel.M:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
        case QRErrorCorrectionLevel.Q:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
        case QRErrorCorrectionLevel.H:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
      const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
      if (typeof rsBlock == "undefined") {
        throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
      }
      const length = rsBlock.length / 3;
      const list = [];
      for (let i = 0; i < length; i += 1) {
        const count = rsBlock[i * 3 + 0];
        const totalCount = rsBlock[i * 3 + 1];
        const dataCount = rsBlock[i * 3 + 2];
        for (let j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount));
        }
      }
      return list;
    };
    return _this;
  })();
  var qrBitBuffer = function() {
    const _buffer = [];
    let _length = 0;
    const _this = {};
    _this.getBuffer = function() {
      return _buffer;
    };
    _this.getAt = function(index) {
      const bufIndex = Math.floor(index / 8);
      return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
    };
    _this.put = function(num, length) {
      for (let i = 0; i < length; i += 1) {
        _this.putBit((num >>> length - i - 1 & 1) == 1);
      }
    };
    _this.getLengthInBits = function() {
      return _length;
    };
    _this.putBit = function(bit) {
      const bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }
      if (bit) {
        _buffer[bufIndex] |= 128 >>> _length % 8;
      }
      _length += 1;
    };
    return _this;
  };
  var qrNumber = function(data) {
    const _mode = QRMode.MODE_NUMBER;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const data2 = _data;
      let i = 0;
      while (i + 2 < data2.length) {
        buffer.put(strToNum(data2.substring(i, i + 3)), 10);
        i += 3;
      }
      if (i < data2.length) {
        if (data2.length - i == 1) {
          buffer.put(strToNum(data2.substring(i, i + 1)), 4);
        } else if (data2.length - i == 2) {
          buffer.put(strToNum(data2.substring(i, i + 2)), 7);
        }
      }
    };
    const strToNum = function(s) {
      let num = 0;
      for (let i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i));
      }
      return num;
    };
    const chatToNum = function(c) {
      if ("0" <= c && c <= "9") {
        return c.charCodeAt(0) - "0".charCodeAt(0);
      }
      throw "illegal char :" + c;
    };
    return _this;
  };
  var qrAlphaNum = function(data) {
    const _mode = QRMode.MODE_ALPHA_NUM;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const s = _data;
      let i = 0;
      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
          11
        );
        i += 2;
      }
      if (i < s.length) {
        buffer.put(getCode(s.charAt(i)), 6);
      }
    };
    const getCode = function(c) {
      if ("0" <= c && c <= "9") {
        return c.charCodeAt(0) - "0".charCodeAt(0);
      } else if ("A" <= c && c <= "Z") {
        return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
      } else {
        switch (c) {
          case " ":
            return 36;
          case "$":
            return 37;
          case "%":
            return 38;
          case "*":
            return 39;
          case "+":
            return 40;
          case "-":
            return 41;
          case ".":
            return 42;
          case "/":
            return 43;
          case ":":
            return 44;
          default:
            throw "illegal char :" + c;
        }
      }
    };
    return _this;
  };
  var qr8BitByte = function(data) {
    const _mode = QRMode.MODE_8BIT_BYTE;
    const _data = data;
    const _bytes = qrcode.stringToBytes(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _bytes.length;
    };
    _this.write = function(buffer) {
      for (let i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };
    return _this;
  };
  var qrKanji = function(data) {
    const _mode = QRMode.MODE_KANJI;
    const _data = data;
    const stringToBytes2 = qrcode.stringToBytes;
    !(function(c, code) {
      const test = stringToBytes2(c);
      if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
        throw "sjis not supported.";
      }
    })("\u53CB", 38726);
    const _bytes = stringToBytes2(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };
    _this.write = function(buffer) {
      const data2 = _bytes;
      let i = 0;
      while (i + 1 < data2.length) {
        let c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
        if (33088 <= c && c <= 40956) {
          c -= 33088;
        } else if (57408 <= c && c <= 60351) {
          c -= 49472;
        } else {
          throw "illegal char at " + (i + 1) + "/" + c;
        }
        c = (c >>> 8 & 255) * 192 + (c & 255);
        buffer.put(c, 13);
        i += 2;
      }
      if (i < data2.length) {
        throw "illegal char at " + (i + 1);
      }
    };
    return _this;
  };
  var byteArrayOutputStream = function() {
    const _bytes = [];
    const _this = {};
    _this.writeByte = function(b) {
      _bytes.push(b & 255);
    };
    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };
    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (let i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };
    _this.writeString = function(s) {
      for (let i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i));
      }
    };
    _this.toByteArray = function() {
      return _bytes;
    };
    _this.toString = function() {
      let s = "";
      s += "[";
      for (let i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ",";
        }
        s += _bytes[i];
      }
      s += "]";
      return s;
    };
    return _this;
  };
  var base64EncodeOutputStream = function() {
    let _buffer = 0;
    let _buflen = 0;
    let _length = 0;
    let _base64 = "";
    const _this = {};
    const writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 63));
    };
    const encode = function(n) {
      if (n < 0) {
        throw "n:" + n;
      } else if (n < 26) {
        return 65 + n;
      } else if (n < 52) {
        return 97 + (n - 26);
      } else if (n < 62) {
        return 48 + (n - 52);
      } else if (n == 62) {
        return 43;
      } else if (n == 63) {
        return 47;
      } else {
        throw "n:" + n;
      }
    };
    _this.writeByte = function(n) {
      _buffer = _buffer << 8 | n & 255;
      _buflen += 8;
      _length += 1;
      while (_buflen >= 6) {
        writeEncoded(_buffer >>> _buflen - 6);
        _buflen -= 6;
      }
    };
    _this.flush = function() {
      if (_buflen > 0) {
        writeEncoded(_buffer << 6 - _buflen);
        _buffer = 0;
        _buflen = 0;
      }
      if (_length % 3 != 0) {
        const padlen = 3 - _length % 3;
        for (let i = 0; i < padlen; i += 1) {
          _base64 += "=";
        }
      }
    };
    _this.toString = function() {
      return _base64;
    };
    return _this;
  };
  var base64DecodeInputStream = function(str) {
    const _str = str;
    let _pos = 0;
    let _buffer = 0;
    let _buflen = 0;
    const _this = {};
    _this.read = function() {
      while (_buflen < 8) {
        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw "unexpected end of file./" + _buflen;
        }
        const c = _str.charAt(_pos);
        _pos += 1;
        if (c == "=") {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/)) {
          continue;
        }
        _buffer = _buffer << 6 | decode(c.charCodeAt(0));
        _buflen += 6;
      }
      const n = _buffer >>> _buflen - 8 & 255;
      _buflen -= 8;
      return n;
    };
    const decode = function(c) {
      if (65 <= c && c <= 90) {
        return c - 65;
      } else if (97 <= c && c <= 122) {
        return c - 97 + 26;
      } else if (48 <= c && c <= 57) {
        return c - 48 + 52;
      } else if (c == 43) {
        return 62;
      } else if (c == 47) {
        return 63;
      } else {
        throw "c:" + c;
      }
    };
    return _this;
  };
  var gifImage = function(width, height) {
    const _width = width;
    const _height = height;
    const _data = new Array(width * height);
    const _this = {};
    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };
    _this.write = function(out) {
      out.writeString("GIF87a");
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(128);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(255);
      out.writeByte(255);
      out.writeByte(255);
      out.writeString(",");
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);
      const lzwMinCodeSize = 2;
      const raster = getLZWRaster(lzwMinCodeSize);
      out.writeByte(lzwMinCodeSize);
      let offset = 0;
      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }
      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0);
      out.writeString(";");
    };
    const bitOutputStream = function(out) {
      const _out = out;
      let _bitLength = 0;
      let _bitBuffer = 0;
      const _this2 = {};
      _this2.write = function(data, length) {
        if (data >>> length != 0) {
          throw "length over";
        }
        while (_bitLength + length >= 8) {
          _out.writeByte(255 & (data << _bitLength | _bitBuffer));
          length -= 8 - _bitLength;
          data >>>= 8 - _bitLength;
          _bitBuffer = 0;
          _bitLength = 0;
        }
        _bitBuffer = data << _bitLength | _bitBuffer;
        _bitLength = _bitLength + length;
      };
      _this2.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };
      return _this2;
    };
    const getLZWRaster = function(lzwMinCodeSize) {
      const clearCode = 1 << lzwMinCodeSize;
      const endCode = (1 << lzwMinCodeSize) + 1;
      let bitLength = lzwMinCodeSize + 1;
      const table = lzwTable();
      for (let i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i));
      }
      table.add(String.fromCharCode(clearCode));
      table.add(String.fromCharCode(endCode));
      const byteOut = byteArrayOutputStream();
      const bitOut = bitOutputStream(byteOut);
      bitOut.write(clearCode, bitLength);
      let dataIndex = 0;
      let s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      while (dataIndex < _data.length) {
        const c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;
        if (table.contains(s + c)) {
          s = s + c;
        } else {
          bitOut.write(table.indexOf(s), bitLength);
          if (table.size() < 4095) {
            if (table.size() == 1 << bitLength) {
              bitLength += 1;
            }
            table.add(s + c);
          }
          s = c;
        }
      }
      bitOut.write(table.indexOf(s), bitLength);
      bitOut.write(endCode, bitLength);
      bitOut.flush();
      return byteOut.toByteArray();
    };
    const lzwTable = function() {
      const _map = {};
      let _size = 0;
      const _this2 = {};
      _this2.add = function(key) {
        if (_this2.contains(key)) {
          throw "dup key:" + key;
        }
        _map[key] = _size;
        _size += 1;
      };
      _this2.size = function() {
        return _size;
      };
      _this2.indexOf = function(key) {
        return _map[key];
      };
      _this2.contains = function(key) {
        return typeof _map[key] != "undefined";
      };
      return _this2;
    };
    return _this;
  };
  var createDataURL = function(width, height, getPixel) {
    const gif = gifImage(width, height);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y));
      }
    }
    const b = byteArrayOutputStream();
    gif.write(b);
    const base64 = base64EncodeOutputStream();
    const bytes = b.toByteArray();
    for (let i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();
    return "data:image/gif;base64," + base64;
  };
  var stringToBytes = qrcode.stringToBytes;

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
  function isSolanaError(e3, code) {
    const isSolanaError2 = e3 instanceof Error && e3.name === "SolanaError";
    if (isSolanaError2) {
      if (code !== void 0) {
        return e3.context.__code === code;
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
  function safeCaptureStackTrace(...args) {
    if ("captureStackTrace" in Error && typeof Error.captureStackTrace === "function") {
      Error.captureStackTrace(...args);
    }
  }
  function getSolanaErrorFromRpcError({ errorCodeBaseOffset, getErrorContext, orderedErrorNames, rpcEnumError }, constructorOpt) {
    let rpcErrorName;
    let rpcErrorContext;
    if (typeof rpcEnumError === "string") {
      rpcErrorName = rpcEnumError;
    } else {
      rpcErrorName = Object.keys(rpcEnumError)[0];
      rpcErrorContext = rpcEnumError[rpcErrorName];
    }
    const codeOffset = orderedErrorNames.indexOf(rpcErrorName);
    const errorCode = errorCodeBaseOffset + codeOffset;
    const errorContext = getErrorContext(errorCode, rpcErrorName, rpcErrorContext);
    const err = new SolanaError(errorCode, errorContext);
    safeCaptureStackTrace(err, constructorOpt);
    return err;
  }
  var ORDERED_ERROR_NAMES = [
    // Keep synced with RPC source: https://github.com/anza-xyz/solana-sdk/blob/master/instruction-error/src/lib.rs
    // If this list ever gets too large, consider implementing a compression strategy like this:
    // https://gist.github.com/steveluscher/aaa7cbbb5433b1197983908a40860c47
    "GenericError",
    "InvalidArgument",
    "InvalidInstructionData",
    "InvalidAccountData",
    "AccountDataTooSmall",
    "InsufficientFunds",
    "IncorrectProgramId",
    "MissingRequiredSignature",
    "AccountAlreadyInitialized",
    "UninitializedAccount",
    "UnbalancedInstruction",
    "ModifiedProgramId",
    "ExternalAccountLamportSpend",
    "ExternalAccountDataModified",
    "ReadonlyLamportChange",
    "ReadonlyDataModified",
    "DuplicateAccountIndex",
    "ExecutableModified",
    "RentEpochModified",
    "NotEnoughAccountKeys",
    "AccountDataSizeChanged",
    "AccountNotExecutable",
    "AccountBorrowFailed",
    "AccountBorrowOutstanding",
    "DuplicateAccountOutOfSync",
    "Custom",
    "InvalidError",
    "ExecutableDataModified",
    "ExecutableLamportChange",
    "ExecutableAccountNotRentExempt",
    "UnsupportedProgramId",
    "CallDepth",
    "MissingAccount",
    "ReentrancyNotAllowed",
    "MaxSeedLengthExceeded",
    "InvalidSeeds",
    "InvalidRealloc",
    "ComputationalBudgetExceeded",
    "PrivilegeEscalation",
    "ProgramEnvironmentSetupFailure",
    "ProgramFailedToComplete",
    "ProgramFailedToCompile",
    "Immutable",
    "IncorrectAuthority",
    "BorshIoError",
    "AccountNotRentExempt",
    "InvalidAccountOwner",
    "ArithmeticOverflow",
    "UnsupportedSysvar",
    "IllegalOwner",
    "MaxAccountsDataAllocationsExceeded",
    "MaxAccountsExceeded",
    "MaxInstructionTraceLengthExceeded",
    "BuiltinProgramsMustConsumeComputeUnits"
  ];
  function getSolanaErrorFromInstructionError(index, instructionError) {
    const numberIndex = Number(index);
    return getSolanaErrorFromRpcError(
      {
        errorCodeBaseOffset: 4615001,
        getErrorContext(errorCode, rpcErrorName, rpcErrorContext) {
          if (errorCode === SOLANA_ERROR__INSTRUCTION_ERROR__UNKNOWN) {
            return {
              errorName: rpcErrorName,
              index: numberIndex,
              ...rpcErrorContext !== void 0 ? { instructionErrorContext: rpcErrorContext } : null
            };
          } else if (errorCode === SOLANA_ERROR__INSTRUCTION_ERROR__CUSTOM) {
            return {
              code: Number(rpcErrorContext),
              index: numberIndex
            };
          }
          return { index: numberIndex };
        },
        orderedErrorNames: ORDERED_ERROR_NAMES,
        rpcEnumError: instructionError
      },
      getSolanaErrorFromInstructionError
    );
  }
  var ORDERED_ERROR_NAMES2 = [
    // Keep synced with RPC source: https://github.com/anza-xyz/agave/blob/master/sdk/src/transaction/error.rs
    // If this list ever gets too large, consider implementing a compression strategy like this:
    // https://gist.github.com/steveluscher/aaa7cbbb5433b1197983908a40860c47
    "AccountInUse",
    "AccountLoadedTwice",
    "AccountNotFound",
    "ProgramAccountNotFound",
    "InsufficientFundsForFee",
    "InvalidAccountForFee",
    "AlreadyProcessed",
    "BlockhashNotFound",
    // `InstructionError` intentionally omitted; delegated to `getSolanaErrorFromInstructionError`
    "CallChainTooDeep",
    "MissingSignatureForFee",
    "InvalidAccountIndex",
    "SignatureFailure",
    "InvalidProgramForExecution",
    "SanitizeFailure",
    "ClusterMaintenance",
    "AccountBorrowOutstanding",
    "WouldExceedMaxBlockCostLimit",
    "UnsupportedVersion",
    "InvalidWritableAccount",
    "WouldExceedMaxAccountCostLimit",
    "WouldExceedAccountDataBlockLimit",
    "TooManyAccountLocks",
    "AddressLookupTableNotFound",
    "InvalidAddressLookupTableOwner",
    "InvalidAddressLookupTableData",
    "InvalidAddressLookupTableIndex",
    "InvalidRentPayingAccount",
    "WouldExceedMaxVoteCostLimit",
    "WouldExceedAccountDataTotalLimit",
    "DuplicateInstruction",
    "InsufficientFundsForRent",
    "MaxLoadedAccountsDataSizeExceeded",
    "InvalidLoadedAccountsDataSizeLimit",
    "ResanitizationNeeded",
    "ProgramExecutionTemporarilyRestricted",
    "UnbalancedTransaction"
  ];
  function getSolanaErrorFromTransactionError(transactionError) {
    if (typeof transactionError === "object" && "InstructionError" in transactionError) {
      return getSolanaErrorFromInstructionError(
        ...transactionError.InstructionError
      );
    }
    return getSolanaErrorFromRpcError(
      {
        errorCodeBaseOffset: 7050001,
        getErrorContext(errorCode, rpcErrorName, rpcErrorContext) {
          if (errorCode === SOLANA_ERROR__TRANSACTION_ERROR__UNKNOWN) {
            return {
              errorName: rpcErrorName,
              ...rpcErrorContext !== void 0 ? { transactionErrorContext: rpcErrorContext } : null
            };
          } else if (errorCode === SOLANA_ERROR__TRANSACTION_ERROR__DUPLICATE_INSTRUCTION) {
            return {
              index: Number(rpcErrorContext)
            };
          } else if (errorCode === SOLANA_ERROR__TRANSACTION_ERROR__INSUFFICIENT_FUNDS_FOR_RENT || errorCode === SOLANA_ERROR__TRANSACTION_ERROR__PROGRAM_EXECUTION_TEMPORARILY_RESTRICTED) {
            return {
              accountIndex: Number(rpcErrorContext.account_index)
            };
          }
        },
        orderedErrorNames: ORDERED_ERROR_NAMES2,
        rpcEnumError: transactionError
      },
      getSolanaErrorFromTransactionError
    );
  }
  function getSolanaErrorFromJsonRpcError(putativeErrorResponse) {
    let out;
    if (isRpcErrorResponse(putativeErrorResponse)) {
      const { code: rawCode, data, message } = putativeErrorResponse;
      const code = Number(rawCode);
      if (code === SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE) {
        const { err, ...preflightErrorContext } = data;
        const causeObject = err ? { cause: getSolanaErrorFromTransactionError(err) } : null;
        out = new SolanaError(SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE, {
          ...preflightErrorContext,
          ...causeObject
        });
      } else {
        let errorContext;
        switch (code) {
          case SOLANA_ERROR__JSON_RPC__INTERNAL_ERROR:
          case SOLANA_ERROR__JSON_RPC__INVALID_PARAMS:
          case SOLANA_ERROR__JSON_RPC__INVALID_REQUEST:
          case SOLANA_ERROR__JSON_RPC__METHOD_NOT_FOUND:
          case SOLANA_ERROR__JSON_RPC__PARSE_ERROR:
          case SOLANA_ERROR__JSON_RPC__SCAN_ERROR:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_CLEANED_UP:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_NOT_AVAILABLE:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_BLOCK_STATUS_NOT_AVAILABLE_YET:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_FILTER_TRANSACTION_NOT_FOUND:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_KEY_EXCLUDED_FROM_SECONDARY_INDEX:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_LONG_TERM_STORAGE_SLOT_SKIPPED:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SLOT_SKIPPED:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_TRANSACTION_PRECOMPILE_VERIFICATION_FAILURE:
          case SOLANA_ERROR__JSON_RPC__SERVER_ERROR_UNSUPPORTED_TRANSACTION_VERSION:
            errorContext = { __serverMessage: message };
            break;
          default:
            if (typeof data === "object" && !Array.isArray(data)) {
              errorContext = data;
            }
        }
        out = new SolanaError(code, errorContext);
      }
    } else {
      const message = typeof putativeErrorResponse === "object" && putativeErrorResponse !== null && "message" in putativeErrorResponse && typeof putativeErrorResponse.message === "string" ? putativeErrorResponse.message : "Malformed JSON-RPC error with no message attribute";
      out = new SolanaError(SOLANA_ERROR__MALFORMED_JSON_RPC_ERROR, { error: putativeErrorResponse, message });
    }
    safeCaptureStackTrace(out, getSolanaErrorFromJsonRpcError);
    return out;
  }
  function isRpcErrorResponse(value) {
    return typeof value === "object" && value !== null && "code" in value && "message" in value && (typeof value.code === "number" || typeof value.code === "bigint") && typeof value.message === "string";
  }

  // node_modules/@solana/codecs-core/dist/index.browser.mjs
  function padBytes(bytes, length) {
    if (bytes.length >= length) return bytes;
    const paddedBytes = new Uint8Array(length).fill(0);
    paddedBytes.set(bytes);
    return paddedBytes;
  }
  var fixBytes = (bytes, length) => padBytes(bytes.length <= length ? bytes : bytes.slice(0, length), length);
  function containsBytes(data, bytes, offset) {
    const slice = (offset === 0 || offset <= -data.byteLength) && data.length === bytes.length ? data : data.slice(offset, offset + bytes.length);
    return bytesEqual(slice, bytes);
  }
  function bytesEqual(bytes1, bytes2) {
    return bytes1.length === bytes2.length && bytes1.every((value, index) => value === bytes2[index]);
  }
  function getEncodedSize(value, encoder4) {
    return "fixedSize" in encoder4 ? encoder4.fixedSize : encoder4.getSizeFromValue(value);
  }
  function createEncoder(encoder4) {
    return Object.freeze({
      ...encoder4,
      encode: (value) => {
        const bytes = new Uint8Array(getEncodedSize(value, encoder4));
        encoder4.write(value, bytes, 0);
        return bytes;
      }
    });
  }
  function createDecoder(decoder4) {
    return Object.freeze({
      ...decoder4,
      decode: (bytes, offset = 0) => decoder4.read(bytes, offset)[0]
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
  function combineCodec(encoder4, decoder4) {
    if (isFixedSize(encoder4) !== isFixedSize(decoder4)) {
      throw new SolanaError(SOLANA_ERROR__CODECS__ENCODER_DECODER_SIZE_COMPATIBILITY_MISMATCH);
    }
    if (isFixedSize(encoder4) && isFixedSize(decoder4) && encoder4.fixedSize !== decoder4.fixedSize) {
      throw new SolanaError(SOLANA_ERROR__CODECS__ENCODER_DECODER_FIXED_SIZE_MISMATCH, {
        decoderFixedSize: decoder4.fixedSize,
        encoderFixedSize: encoder4.fixedSize
      });
    }
    if (!isFixedSize(encoder4) && !isFixedSize(decoder4) && encoder4.maxSize !== decoder4.maxSize) {
      throw new SolanaError(SOLANA_ERROR__CODECS__ENCODER_DECODER_MAX_SIZE_MISMATCH, {
        decoderMaxSize: decoder4.maxSize,
        encoderMaxSize: encoder4.maxSize
      });
    }
    return {
      ...decoder4,
      ...encoder4,
      decode: decoder4.decode,
      encode: encoder4.encode,
      read: decoder4.read,
      write: encoder4.write
    };
  }
  function assertByteArrayIsNotEmptyForCodec(codecDescription, bytes, offset = 0) {
    if (bytes.length - offset <= 0) {
      throw new SolanaError(SOLANA_ERROR__CODECS__CANNOT_DECODE_EMPTY_BYTE_ARRAY, {
        codecDescription
      });
    }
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
  function assertByteArrayOffsetIsNotOutOfRange(codecDescription, offset, bytesLength) {
    if (offset < 0 || offset > bytesLength) {
      throw new SolanaError(SOLANA_ERROR__CODECS__OFFSET_OUT_OF_RANGE, {
        bytesLength,
        codecDescription,
        offset
      });
    }
  }
  function addEncoderSizePrefix(encoder4, prefix) {
    const write = ((value, bytes, offset) => {
      const encoderBytes = encoder4.encode(value);
      offset = prefix.write(encoderBytes.length, bytes, offset);
      bytes.set(encoderBytes, offset);
      return offset + encoderBytes.length;
    });
    if (isFixedSize(prefix) && isFixedSize(encoder4)) {
      return createEncoder({ ...encoder4, fixedSize: prefix.fixedSize + encoder4.fixedSize, write });
    }
    const prefixMaxSize = isFixedSize(prefix) ? prefix.fixedSize : prefix.maxSize ?? null;
    const encoderMaxSize = isFixedSize(encoder4) ? encoder4.fixedSize : encoder4.maxSize ?? null;
    const maxSize = prefixMaxSize !== null && encoderMaxSize !== null ? prefixMaxSize + encoderMaxSize : null;
    return createEncoder({
      ...encoder4,
      ...maxSize !== null ? { maxSize } : {},
      getSizeFromValue: (value) => {
        const encoderSize = getEncodedSize(value, encoder4);
        return getEncodedSize(encoderSize, prefix) + encoderSize;
      },
      write
    });
  }
  function addDecoderSizePrefix(decoder4, prefix) {
    const read = ((bytes, offset) => {
      const [bigintSize, decoderOffset] = prefix.read(bytes, offset);
      const size = Number(bigintSize);
      offset = decoderOffset;
      if (offset > 0 || bytes.length > size) {
        bytes = bytes.slice(offset, offset + size);
      }
      assertByteArrayHasEnoughBytesForCodec("addDecoderSizePrefix", size, bytes);
      return [decoder4.decode(bytes), offset + size];
    });
    if (isFixedSize(prefix) && isFixedSize(decoder4)) {
      return createDecoder({ ...decoder4, fixedSize: prefix.fixedSize + decoder4.fixedSize, read });
    }
    const prefixMaxSize = isFixedSize(prefix) ? prefix.fixedSize : prefix.maxSize ?? null;
    const decoderMaxSize = isFixedSize(decoder4) ? decoder4.fixedSize : decoder4.maxSize ?? null;
    const maxSize = prefixMaxSize !== null && decoderMaxSize !== null ? prefixMaxSize + decoderMaxSize : null;
    return createDecoder({ ...decoder4, ...maxSize !== null ? { maxSize } : {}, read });
  }
  function toArrayBuffer(bytes, offset, length) {
    let bytesOffset = bytes.byteOffset + (offset ?? 0);
    const bytesLength = length ?? bytes.byteLength;
    let buffer;
    if (typeof SharedArrayBuffer === "undefined") {
      buffer = bytes.buffer;
    } else if (bytes.buffer instanceof SharedArrayBuffer) {
      buffer = new ArrayBuffer(bytes.length);
      new Uint8Array(buffer).set(new Uint8Array(bytes));
      bytesOffset = offset ?? 0;
    } else {
      buffer = bytes.buffer;
    }
    return (bytesOffset === 0 || bytesOffset === -buffer.byteLength) && bytesLength === buffer.byteLength ? buffer : buffer.slice(bytesOffset, bytesOffset + bytesLength);
  }
  function fixEncoderSize(encoder4, fixedBytes) {
    return createEncoder({
      fixedSize: fixedBytes,
      write: (value, bytes, offset) => {
        const variableByteArray = encoder4.encode(value);
        const fixedByteArray = variableByteArray.length > fixedBytes ? variableByteArray.slice(0, fixedBytes) : variableByteArray;
        bytes.set(fixedByteArray, offset);
        return offset + fixedBytes;
      }
    });
  }
  function fixDecoderSize(decoder4, fixedBytes) {
    return createDecoder({
      fixedSize: fixedBytes,
      read: (bytes, offset) => {
        assertByteArrayHasEnoughBytesForCodec("fixCodecSize", fixedBytes, bytes, offset);
        if (offset > 0 || bytes.length > fixedBytes) {
          bytes = bytes.slice(offset, offset + fixedBytes);
        }
        if (isFixedSize(decoder4)) {
          bytes = fixBytes(bytes, decoder4.fixedSize);
        }
        const [value] = decoder4.read(bytes, 0);
        return [value, offset + fixedBytes];
      }
    });
  }
  function offsetEncoder(encoder4, config) {
    return createEncoder({
      ...encoder4,
      write: (value, bytes, preOffset) => {
        const wrapBytes = (offset) => modulo(offset, bytes.length);
        const newPreOffset = config.preOffset ? config.preOffset({ bytes, preOffset, wrapBytes }) : preOffset;
        assertByteArrayOffsetIsNotOutOfRange("offsetEncoder", newPreOffset, bytes.length);
        const postOffset = encoder4.write(value, bytes, newPreOffset);
        const newPostOffset = config.postOffset ? config.postOffset({ bytes, newPreOffset, postOffset, preOffset, wrapBytes }) : postOffset;
        assertByteArrayOffsetIsNotOutOfRange("offsetEncoder", newPostOffset, bytes.length);
        return newPostOffset;
      }
    });
  }
  function offsetDecoder(decoder4, config) {
    return createDecoder({
      ...decoder4,
      read: (bytes, preOffset) => {
        const wrapBytes = (offset) => modulo(offset, bytes.length);
        const newPreOffset = config.preOffset ? config.preOffset({ bytes, preOffset, wrapBytes }) : preOffset;
        assertByteArrayOffsetIsNotOutOfRange("offsetDecoder", newPreOffset, bytes.length);
        const [value, postOffset] = decoder4.read(bytes, newPreOffset);
        const newPostOffset = config.postOffset ? config.postOffset({ bytes, newPreOffset, postOffset, preOffset, wrapBytes }) : postOffset;
        assertByteArrayOffsetIsNotOutOfRange("offsetDecoder", newPostOffset, bytes.length);
        return [value, newPostOffset];
      }
    });
  }
  function modulo(dividend, divisor) {
    if (divisor === 0) return 0;
    return (dividend % divisor + divisor) % divisor;
  }
  function resizeEncoder(encoder4, resize) {
    if (isFixedSize(encoder4)) {
      const fixedSize = resize(encoder4.fixedSize);
      if (fixedSize < 0) {
        throw new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_POSITIVE_BYTE_LENGTH, {
          bytesLength: fixedSize,
          codecDescription: "resizeEncoder"
        });
      }
      return createEncoder({ ...encoder4, fixedSize });
    }
    return createEncoder({
      ...encoder4,
      getSizeFromValue: (value) => {
        const newSize = resize(encoder4.getSizeFromValue(value));
        if (newSize < 0) {
          throw new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_POSITIVE_BYTE_LENGTH, {
            bytesLength: newSize,
            codecDescription: "resizeEncoder"
          });
        }
        return newSize;
      }
    });
  }
  function resizeDecoder(decoder4, resize) {
    if (isFixedSize(decoder4)) {
      const fixedSize = resize(decoder4.fixedSize);
      if (fixedSize < 0) {
        throw new SolanaError(SOLANA_ERROR__CODECS__EXPECTED_POSITIVE_BYTE_LENGTH, {
          bytesLength: fixedSize,
          codecDescription: "resizeDecoder"
        });
      }
      return createDecoder({ ...decoder4, fixedSize });
    }
    return decoder4;
  }
  function padLeftEncoder(encoder4, offset) {
    return offsetEncoder(
      resizeEncoder(encoder4, (size) => size + offset),
      { preOffset: ({ preOffset }) => preOffset + offset }
    );
  }
  function padLeftDecoder(decoder4, offset) {
    return offsetDecoder(
      resizeDecoder(decoder4, (size) => size + offset),
      { preOffset: ({ preOffset }) => preOffset + offset }
    );
  }
  function transformEncoder(encoder4, unmap) {
    return createEncoder({
      ...isVariableSize(encoder4) ? { ...encoder4, getSizeFromValue: (value) => encoder4.getSizeFromValue(unmap(value)) } : encoder4,
      write: (value, bytes, offset) => encoder4.write(unmap(value), bytes, offset)
    });
  }
  function transformDecoder(decoder4, map) {
    return createDecoder({
      ...decoder4,
      read: (bytes, offset) => {
        const [value, newOffset] = decoder4.read(bytes, offset);
        return [map(value, bytes, offset), newOffset];
      }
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
  function assertIsWellFormedUtf8String(value) {
    const isWellFormed = value.isWellFormed;
    if (typeof isWellFormed === "function" && isWellFormed.call(value)) {
      return;
    }
    for (let index = 0; index < value.length; index++) {
      const unit = value.charCodeAt(index);
      if (unit < 55296 || unit > 57343) continue;
      const next = value.charCodeAt(index + 1);
      if (unit <= 56319 && next >= 56320 && next <= 57343) {
        index++;
        continue;
      }
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_UTF8_STRING, { index, value });
    }
  }
  function findMalformedUtf8SequenceOffset(bytes, offset = 0) {
    const length = bytes.length;
    let index = offset;
    while (index < length) {
      const lead = bytes[index];
      let count;
      let min = 128;
      let max = 191;
      if (lead < 128) {
        index++;
        continue;
      } else if (lead >= 194 && lead <= 223) {
        count = 1;
      } else if (lead >= 224 && lead <= 239) {
        count = 2;
        if (lead === 224) min = 160;
        if (lead === 237) max = 159;
      } else if (lead >= 240 && lead <= 244) {
        count = 3;
        if (lead === 240) min = 144;
        if (lead === 244) max = 143;
      } else {
        return index;
      }
      const start = index;
      index++;
      for (let i = 0; i < count; i++, index++) {
        if (index >= length) {
          return start;
        }
        const byte = bytes[index];
        const inRange = i === 0 ? byte >= min && byte <= max : byte >= 128 && byte <= 191;
        if (!inRange) {
          return start;
        }
      }
    }
    return -1;
  }
  function assertIsWellFormedUtf8Bytes(bytes, offset = 0) {
    const malformedOffset = findMalformedUtf8SequenceOffset(bytes, offset);
    if (malformedOffset !== -1) {
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_UTF8_BYTES, { bytes, offset: malformedOffset });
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
  var alphabet3 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var MAX_BYTES_PER_CHAR_CODE_CALL = 32768;
  function getBinaryString(bytes) {
    let binaryString = "";
    for (let offset = 0; offset < bytes.length; offset += MAX_BYTES_PER_CHAR_CODE_CALL) {
      binaryString += String.fromCharCode(...bytes.subarray(offset, offset + MAX_BYTES_PER_CHAR_CODE_CALL));
    }
    return binaryString;
  }
  var getBase64Encoder = () => {
    {
      return createEncoder({
        getSizeFromValue: (value) => {
          try {
            return atob(value).length;
          } catch {
            throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
              alphabet: alphabet3,
              base: 64,
              value
            });
          }
        },
        write(value, bytes, offset) {
          try {
            const bytesToAdd = atob(value).split("").map((c) => c.charCodeAt(0));
            bytes.set(bytesToAdd, offset);
            return bytesToAdd.length + offset;
          } catch {
            throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_STRING_FOR_BASE, {
              alphabet: alphabet3,
              base: 64,
              value
            });
          }
        }
      });
    }
  };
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
  var removeNullCharacters = (value) => (
    // eslint-disable-next-line no-control-regex
    value.replace(/\u0000/g, "")
  );
  var e = globalThis.TextDecoder;
  var o = globalThis.TextEncoder;
  var getUtf8Encoder = (config = {}) => {
    let textEncoder;
    return createEncoder({
      getSizeFromValue: (value) => (textEncoder ||= new o()).encode(value).length,
      write: (value, bytes, offset) => {
        if (config.fatal) {
          assertIsWellFormedUtf8String(value);
        }
        const bytesToAdd = (textEncoder ||= new o()).encode(value);
        bytes.set(bytesToAdd, offset);
        return offset + bytesToAdd.length;
      }
    });
  };
  var getUtf8Decoder = (config = {}) => {
    let textDecoder;
    return createDecoder({
      read(bytes, offset) {
        textDecoder ||= new e("utf-8", {
          fatal: config.fatal ?? false,
          ignoreBOM: config.ignoreBOM ?? false
        });
        let value = config.fatal ? decodeFatal(textDecoder, bytes, offset) : textDecoder.decode(bytes.slice(offset));
        if (!config.ignoreBOM && textDecoder.ignoreBOM === void 0 && value.charCodeAt(0) === 65279) {
          value = value.slice(1);
        }
        if (config.removeNullCharacters !== false) {
          value = removeNullCharacters(value);
        }
        return [value, bytes.length];
      }
    });
  };
  function decodeFatal(textDecoder, bytes, offset) {
    const slice = bytes.slice(offset);
    if (!textDecoder.fatal) {
      assertIsWellFormedUtf8Bytes(bytes, offset);
      return textDecoder.decode(slice);
    }
    try {
      return textDecoder.decode(slice);
    } catch {
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_UTF8_BYTES, {
        bytes,
        offset: findMalformedUtf8SequenceOffset(bytes, offset)
      });
    }
  }

  // node_modules/@solana/accounts/dist/index.browser.mjs
  var BASE_ACCOUNT_SIZE = 128;
  function decodeAccount(encodedAccount, decoder4) {
    try {
      if ("exists" in encodedAccount && !encodedAccount.exists) {
        return encodedAccount;
      }
      return Object.freeze({ ...encodedAccount, data: decoder4.decode(encodedAccount.data) });
    } catch {
      throw new SolanaError(SOLANA_ERROR__ACCOUNTS__FAILED_TO_DECODE_ACCOUNT, {
        address: encodedAccount.address
      });
    }
  }
  function parseBase64RpcAccount(address2, rpcAccount) {
    if (!rpcAccount) return Object.freeze({ address: address2, exists: false });
    const data = getBase64Encoder().encode(rpcAccount.data[0]);
    return Object.freeze({ ...parseBaseAccount(rpcAccount), address: address2, data, exists: true });
  }
  function parseBaseAccount(rpcAccount) {
    return Object.freeze({
      executable: rpcAccount.executable,
      lamports: rpcAccount.lamports,
      programAddress: rpcAccount.owner,
      space: rpcAccount.space
    });
  }
  async function fetchEncodedAccount(rpc4, address2, config = {}) {
    const { abortSignal, ...rpcConfig } = config;
    const response = await rpc4.getAccountInfo(address2, { ...rpcConfig, encoding: "base64" }).send({ abortSignal });
    return parseBase64RpcAccount(address2, response.value);
  }
  async function fetchEncodedAccounts(rpc4, addresses2, config = {}) {
    const { abortSignal, ...rpcConfig } = config;
    const response = await rpc4.getMultipleAccounts(addresses2, { ...rpcConfig, encoding: "base64" }).send({ abortSignal });
    return response.value.map((account, index) => parseBase64RpcAccount(addresses2[index], account));
  }
  function assertAccountExists(account) {
    if (!account.exists) {
      throw new SolanaError(SOLANA_ERROR__ACCOUNTS__ACCOUNT_NOT_FOUND, { address: account.address });
    }
  }
  function assertAccountsExist(accounts) {
    const missingAccounts = accounts.filter((a) => !a.exists);
    if (missingAccounts.length > 0) {
      const missingAddresses = missingAccounts.map((a) => a.address);
      throw new SolanaError(SOLANA_ERROR__ACCOUNTS__ONE_OR_MORE_ACCOUNTS_NOT_FOUND, { addresses: missingAddresses });
    }
  }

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
  function assertKeyExporterIsAvailable() {
    assertIsSecureContext();
    if (typeof globalThis.crypto === "undefined" || typeof globalThis.crypto.subtle?.exportKey !== "function") {
      throw new SolanaError(SOLANA_ERROR__SUBTLE_CRYPTO__EXPORT_FUNCTION_UNIMPLEMENTED);
    }
  }
  function assertSigningCapabilityIsAvailable() {
    assertIsSecureContext();
    if (typeof globalThis.crypto === "undefined" || typeof globalThis.crypto.subtle?.sign !== "function") {
      throw new SolanaError(SOLANA_ERROR__SUBTLE_CRYPTO__SIGN_FUNCTION_UNIMPLEMENTED);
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
  var P2 = 57896044618658097711785492504343953926634992332820282019728792003956564819949n;
  var RM1 = 19681161376707505956807079304988542015446066515923890162744021073123829784752n;
  function mod(a) {
    const r = a % P2;
    return r >= 0n ? r : P2 + r;
  }
  function pow2(x, power) {
    let r = x;
    while (power-- > 0n) {
      r *= r;
      r %= P2;
    }
    return r;
  }
  function pow_2_252_3(x) {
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
    return pow_p_5_8;
  }
  function uvRatio(u, v) {
    const v3 = mod(v * v * v);
    const v7 = mod(v3 * v3 * v);
    const pow = pow_2_252_3(u * v7);
    let x = mod(u * v3 * pow);
    const vx2 = mod(v * x * x);
    const root1 = x;
    const root2 = mod(x * RM1);
    const useRoot1 = vx2 === u;
    const useRoot2 = vx2 === mod(-u);
    const noRoot = vx2 === mod(-u * RM1);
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
    const x = uvRatio(u, v);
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
    const seedBytes2 = seeds.reduce((acc, seed, ii) => {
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
      new Uint8Array([...seedBytes2, ...programAddressBytes, ...PDA_MARKER_BYTES])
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
      } catch (e3) {
        if (isSolanaError(e3, SOLANA_ERROR__ADDRESSES__INVALID_SEEDS_POINT_ON_CURVE)) {
          bumpSeed--;
        } else {
          throw e3;
        }
      }
    }
    throw new SolanaError(SOLANA_ERROR__ADDRESSES__FAILED_TO_FIND_VIABLE_PDA_BUMP_SEED);
  }
  async function getAddressFromPublicKey(publicKey) {
    assertKeyExporterIsAvailable();
    if (publicKey.type !== "public" || publicKey.algorithm.name !== "Ed25519") {
      throw new SolanaError(SOLANA_ERROR__ADDRESSES__INVALID_ED25519_PUBLIC_KEY);
    }
    const publicKeyBytes = await crypto.subtle.exportKey("raw", publicKey);
    return getAddressDecoder().decode(new Uint8Array(publicKeyBytes));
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
  function numberDecoderFactory(input) {
    return createDecoder({
      fixedSize: input.size,
      read(bytes, offset = 0) {
        assertByteArrayIsNotEmptyForCodec(input.name, bytes, offset);
        assertByteArrayHasEnoughBytesForCodec(input.name, input.size, bytes, offset);
        const view2 = new DataView(toArrayBuffer(bytes, offset, input.size));
        return [input.get(view2, isLittleEndian(input.config)), offset + input.size];
      }
    });
  }
  var getF64Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "f64",
    set: (view2, value, le2) => view2.setFloat64(0, Number(value), le2),
    size: 8
  });
  var getF64Decoder = (config = {}) => numberDecoderFactory({
    config,
    get: (view2, le2) => view2.getFloat64(0, le2),
    name: "f64",
    size: 8
  });
  var getI16Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "i16",
    range: [-Number("0x7fff") - 1, Number("0x7fff")],
    set: (view2, value, le2) => view2.setInt16(0, Number(value), le2),
    size: 2
  });
  var getI16Decoder = (config = {}) => numberDecoderFactory({
    config,
    get: (view2, le2) => view2.getInt16(0, le2),
    name: "i16",
    size: 2
  });
  var getI64Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "i64",
    range: [-BigInt("0x7fffffffffffffff") - 1n, BigInt("0x7fffffffffffffff")],
    set: (view2, value, le2) => view2.setBigInt64(0, BigInt(value), le2),
    size: 8
  });
  var getI64Decoder = (config = {}) => numberDecoderFactory({
    config,
    get: (view2, le2) => view2.getBigInt64(0, le2),
    name: "i64",
    size: 8
  });
  var getI8Encoder = () => numberEncoderFactory({
    name: "i8",
    range: [-Number("0x7f") - 1, Number("0x7f")],
    set: (view2, value) => view2.setInt8(0, Number(value)),
    size: 1
  });
  var getI8Decoder = () => numberDecoderFactory({
    get: (view2) => view2.getInt8(0),
    name: "i8",
    size: 1
  });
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
  var getU16Decoder = (config = {}) => numberDecoderFactory({
    config,
    get: (view2, le2) => view2.getUint16(0, le2),
    name: "u16",
    size: 2
  });
  var getU32Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "u32",
    range: [0, Number("0xffffffff")],
    set: (view2, value, le2) => view2.setUint32(0, Number(value), le2),
    size: 4
  });
  var getU32Decoder = (config = {}) => numberDecoderFactory({
    config,
    get: (view2, le2) => view2.getUint32(0, le2),
    name: "u32",
    size: 4
  });
  var getU64Encoder = (config = {}) => numberEncoderFactory({
    config,
    name: "u64",
    range: [0n, BigInt("0xffffffffffffffff")],
    set: (view2, value, le2) => view2.setBigUint64(0, BigInt(value), le2),
    size: 8
  });
  var getU64Decoder = (config = {}) => numberDecoderFactory({
    config,
    get: (view2, le2) => view2.getBigUint64(0, le2),
    name: "u64",
    size: 8
  });
  var getU8Encoder = () => numberEncoderFactory({
    name: "u8",
    range: [0, Number("0xff")],
    set: (view2, value) => view2.setUint8(0, Number(value)),
    size: 1
  });
  var getU8Decoder = () => numberDecoderFactory({
    get: (view2) => view2.getUint8(0),
    name: "u8",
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
  function getArrayDecoder(item, config = {}) {
    const size = config.size ?? getU32Decoder();
    assertValidSize(size);
    const itemSize = getFixedSize(item);
    assertItemCodecSupportsSizeStrategy(config.description ?? "array", size, itemSize);
    const fixedSize = computeArrayLikeCodecSize(size, itemSize);
    const maxSize = computeArrayLikeCodecSize(size, getMaxSize(item)) ?? void 0;
    return createDecoder({
      ...fixedSize !== null ? { fixedSize } : { maxSize },
      read: (bytes, offset) => {
        const array = [];
        if (isPrefixSize(size) && !config.requireSizePrefix && offset >= bytes.length) {
          return [array, offset];
        }
        if (size === "remainder") {
          while (offset < bytes.length) {
            const [value, newOffset2] = item.read(bytes, offset);
            offset = newOffset2;
            array.push(value);
          }
          return [array, offset];
        }
        if (isSentinelSize(size)) {
          const { sentinel, strategy = "required" } = size;
          while (true) {
            if (offset + sentinel.length > bytes.length) {
              if (strategy === "required") {
                throw new SolanaError(SOLANA_ERROR__CODECS__SENTINEL_MISSING_AT_END_OF_BYTES, {
                  codecDescription: config.description ?? "array",
                  hexSentinel: hexBytes(sentinel),
                  sentinel
                });
              }
              break;
            }
            if (containsBytes(bytes, sentinel, offset)) {
              offset += sentinel.length;
              break;
            }
            const [value, newOffset2] = item.read(bytes, offset);
            offset = newOffset2;
            array.push(value);
          }
          return [array, offset];
        }
        const [resolvedSize, newOffset] = typeof size === "number" ? [size, offset] : size.read(bytes, offset);
        offset = newOffset;
        for (let i = 0; i < resolvedSize; i += 1) {
          const [value, newOffset2] = item.read(bytes, offset);
          offset = newOffset2;
          array.push(value);
        }
        return [array, offset];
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
  function hexBytes(bytes) {
    return bytes.reduce((str, byte) => str + byte.toString(16).padStart(2, "0"), "");
  }
  function getBooleanEncoder(config = {}) {
    return transformEncoder(config.size ?? getU8Encoder(), (value) => value ? 1 : 0);
  }
  function getBooleanDecoder(config = {}) {
    return transformDecoder(config.size ?? getU8Decoder(), (value) => Number(value) === 1);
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
  function getBytesDecoder() {
    return createDecoder({
      read: (bytes, offset) => {
        const slice = bytes.slice(offset);
        return [slice, offset + slice.length];
      }
    });
  }
  var getBase16Decoder = () => createDecoder({
    read(bytes, offset) {
      const value = bytes.slice(offset).reduce((str, byte) => str + byte.toString(16).padStart(2, "0"), "");
      return [value, bytes.length];
    }
  });
  function getConstantEncoder(constant) {
    return createEncoder({
      fixedSize: constant.length,
      write: (_, bytes, offset) => {
        bytes.set(constant, offset);
        return offset + constant.length;
      }
    });
  }
  function getConstantDecoder(constant) {
    return createDecoder({
      fixedSize: constant.length,
      read: (bytes, offset) => {
        const base16 = getBase16Decoder();
        if (!containsBytes(bytes, constant, offset)) {
          throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_CONSTANT, {
            constant,
            data: bytes,
            hexConstant: base16.decode(constant),
            hexData: base16.decode(bytes),
            offset
          });
        }
        return [void 0, offset + constant.length];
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
  function getTupleDecoder(items) {
    const fixedSize = sumCodecSizes(items.map(getFixedSize));
    const maxSize = sumCodecSizes(items.map(getMaxSize)) ?? void 0;
    return createDecoder({
      ...fixedSize === null ? { maxSize } : { fixedSize },
      read: (bytes, offset) => {
        const values = [];
        items.forEach((item) => {
          const [newValue, newOffset] = item.read(bytes, offset);
          values.push(newValue);
          offset = newOffset;
        });
        return [values, offset];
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
  function getUnionDecoder(variants, getIndexFromBytes) {
    const fixedSize = getUnionFixedSize(variants);
    const read = (bytes, offset) => {
      const index = getIndexFromBytes(bytes, offset);
      assertValidVariantIndex(variants, index);
      return variants[index].read(bytes, offset);
    };
    if (fixedSize !== null) {
      return createDecoder({ fixedSize, read });
    }
    const maxSize = getUnionMaxSize(variants);
    return createDecoder({ ...maxSize !== null ? { maxSize } : {}, read });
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
  function getDiscriminatedUnionEncoder(variants, config = {}) {
    const discriminatorProperty = config.discriminator ?? "__kind";
    const prefix = config.size ?? getU8Encoder();
    return getUnionEncoder(
      variants.map(
        ([, variant], index) => transformEncoder(getTupleEncoder([prefix, variant]), (value) => [index, value])
      ),
      (value) => getVariantDiscriminator(variants, value[discriminatorProperty])
    );
  }
  function getDiscriminatedUnionDecoder(variants, config = {}) {
    const discriminatorProperty = config.discriminator ?? "__kind";
    const prefix = config.size ?? getU8Decoder();
    return getUnionDecoder(
      variants.map(
        ([discriminator, variant]) => transformDecoder(getTupleDecoder([prefix, variant]), ([, value]) => ({
          [discriminatorProperty]: discriminator,
          ...value
        }))
      ),
      (bytes, offset) => Number(prefix.read(bytes, offset)[0])
    );
  }
  function getVariantDiscriminator(variants, discriminatorValue) {
    const discriminator = variants.findIndex(([key]) => discriminatorValue === key);
    if (discriminator < 0) {
      throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_DISCRIMINATED_UNION_VARIANT, {
        value: discriminatorValue,
        variants: variants.map(([key]) => key)
      });
    }
    return discriminator;
  }
  function getEnumStats(constructor) {
    const numericalValues = [...new Set(Object.values(constructor).filter((v) => typeof v === "number"))].sort();
    const enumRecord = Object.fromEntries(Object.entries(constructor).slice(numericalValues.length));
    const enumKeys = Object.keys(enumRecord);
    const enumValues = Object.values(enumRecord);
    const stringValues = [
      .../* @__PURE__ */ new Set([...enumKeys, ...enumValues.filter((v) => typeof v === "string")])
    ];
    return { enumKeys, enumRecord, enumValues, numericalValues, stringValues };
  }
  function getEnumIndexFromVariant({
    enumKeys,
    enumValues,
    variant
  }) {
    const valueIndex = findLastIndex(enumValues, (value) => value === variant);
    if (valueIndex >= 0) return valueIndex;
    return enumKeys.findIndex((key) => key === variant);
  }
  function getEnumIndexFromDiscriminator({
    discriminator,
    enumKeys,
    enumValues,
    useValuesAsDiscriminators
  }) {
    if (!useValuesAsDiscriminators) {
      return discriminator >= 0 && discriminator < enumKeys.length ? discriminator : -1;
    }
    return findLastIndex(enumValues, (value) => value === discriminator);
  }
  function findLastIndex(array, predicate) {
    let l = array.length;
    while (l--) {
      if (predicate(array[l], l, array)) return l;
    }
    return -1;
  }
  function formatNumericalValues(values) {
    if (values.length === 0) return "";
    let range = [values[0], values[0]];
    const ranges = [];
    for (let index = 1; index < values.length; index++) {
      const value = values[index];
      if (range[1] + 1 === value) {
        range[1] = value;
      } else {
        ranges.push(range[0] === range[1] ? `${range[0]}` : `${range[0]}-${range[1]}`);
        range = [value, value];
      }
    }
    ranges.push(range[0] === range[1] ? `${range[0]}` : `${range[0]}-${range[1]}`);
    return ranges.join(", ");
  }
  function getEnumEncoder(constructor, config = {}) {
    const prefix = config.size ?? getU8Encoder();
    const useValuesAsDiscriminators = config.useValuesAsDiscriminators ?? false;
    const { enumKeys, enumValues, numericalValues, stringValues } = getEnumStats(constructor);
    if (useValuesAsDiscriminators && enumValues.some((value) => typeof value === "string")) {
      throw new SolanaError(SOLANA_ERROR__CODECS__CANNOT_USE_LEXICAL_VALUES_AS_ENUM_DISCRIMINATORS, {
        stringValues: enumValues.filter((v) => typeof v === "string")
      });
    }
    return transformEncoder(prefix, (variant) => {
      const index = getEnumIndexFromVariant({ enumKeys, enumValues, variant });
      if (index < 0) {
        throw new SolanaError(SOLANA_ERROR__CODECS__INVALID_ENUM_VARIANT, {
          formattedNumericalValues: formatNumericalValues(numericalValues),
          numericalValues,
          stringValues,
          variant
        });
      }
      return useValuesAsDiscriminators ? enumValues[index] : index;
    });
  }
  function getEnumDecoder(constructor, config = {}) {
    const prefix = config.size ?? getU8Decoder();
    const useValuesAsDiscriminators = config.useValuesAsDiscriminators ?? false;
    const { enumKeys, enumValues, numericalValues } = getEnumStats(constructor);
    if (useValuesAsDiscriminators && enumValues.some((value) => typeof value === "string")) {
      throw new SolanaError(SOLANA_ERROR__CODECS__CANNOT_USE_LEXICAL_VALUES_AS_ENUM_DISCRIMINATORS, {
        stringValues: enumValues.filter((v) => typeof v === "string")
      });
    }
    return transformDecoder(prefix, (value) => {
      const discriminator = Number(value);
      const index = getEnumIndexFromDiscriminator({
        discriminator,
        enumKeys,
        enumValues,
        useValuesAsDiscriminators
      });
      if (index < 0) {
        const validDiscriminators = useValuesAsDiscriminators ? numericalValues : [...Array(enumKeys.length).keys()];
        throw new SolanaError(SOLANA_ERROR__CODECS__ENUM_DISCRIMINATOR_OUT_OF_RANGE, {
          discriminator,
          formattedValidDiscriminators: formatNumericalValues(validDiscriminators),
          validDiscriminators
        });
      }
      return enumValues[index];
    });
  }
  function getHiddenPrefixEncoder(encoder4, prefixedEncoders) {
    return transformEncoder(
      getTupleEncoder([...prefixedEncoders, encoder4]),
      (value) => [...prefixedEncoders.map(() => void 0), value]
    );
  }
  function getHiddenPrefixDecoder(decoder4, prefixedDecoders) {
    return transformDecoder(
      getTupleDecoder([...prefixedDecoders, decoder4]),
      (tuple) => tuple[tuple.length - 1]
    );
  }
  function getMapEncoder(key, value, config = {}) {
    return transformEncoder(
      getArrayEncoder(getTupleEncoder([key, value]), config),
      (map) => [...map.entries()]
    );
  }
  function getMapDecoder(key, value, config = {}) {
    return transformDecoder(
      getArrayDecoder(getTupleDecoder([key, value]), config),
      (entries) => new Map(entries)
    );
  }
  function getUnitEncoder() {
    return createEncoder({
      fixedSize: 0,
      write: (_value, _bytes, offset) => offset
    });
  }
  function getUnitDecoder() {
    return createDecoder({
      fixedSize: 0,
      read: (_bytes, offset) => [void 0, offset]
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
      patterns.map(([, encoder4]) => encoder4),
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
  function getStructDecoder(fields) {
    const fieldCodecs = fields.map(([, codec]) => codec);
    const fixedSize = sumCodecSizes(fieldCodecs.map(getFixedSize));
    const maxSize = sumCodecSizes(fieldCodecs.map(getMaxSize)) ?? void 0;
    return createDecoder({
      ...fixedSize === null ? { maxSize } : { fixedSize },
      read: (bytes, offset) => {
        const struct = {};
        fields.forEach(([key, codec]) => {
          const [value, newOffset] = codec.read(bytes, offset);
          offset = newOffset;
          struct[key] = value;
        });
        return [struct, offset];
      }
    });
  }

  // node_modules/@solana/options/dist/index.browser.mjs
  var some = (value) => ({ __option: "Some", value });
  var none = () => ({ __option: "None" });
  var isOption = (input) => !!(input && typeof input === "object" && "__option" in input && (input.__option === "Some" && "value" in input || input.__option === "None"));
  var isSome = (option) => option.__option === "Some";
  var isNone = (option) => option.__option === "None";
  function unwrapOption(option, fallback) {
    if (isSome(option)) return option.value;
    return fallback ? fallback() : null;
  }
  var wrapNullable = (nullable) => nullable !== null ? some(nullable) : none();
  function getOptionEncoder(item, config = {}) {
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
        transformEncoder(getTupleEncoder([prefix, item]), (value) => [
          true,
          isOption(value) && isSome(value) ? value.value : value
        ])
      ],
      (variant) => {
        const option = isOption(variant) ? variant : wrapNullable(variant);
        return Number(isSome(option));
      }
    );
  }
  function getOptionDecoder(item, config = {}) {
    const prefix = (() => {
      if (config.prefix === null) {
        return transformDecoder(getUnitDecoder(), () => false);
      }
      return getBooleanDecoder({ size: config.prefix ?? getU8Decoder() });
    })();
    const noneValue = (() => {
      if (config.noneValue === "zeroes") {
        assertIsFixedSize(item);
        return fixDecoderSize(getUnitDecoder(), item.fixedSize);
      }
      if (!config.noneValue) {
        return getUnitDecoder();
      }
      return getConstantDecoder(config.noneValue);
    })();
    return getUnionDecoder(
      [
        transformDecoder(getTupleDecoder([prefix, noneValue]), () => none()),
        transformDecoder(getTupleDecoder([prefix, item]), ([, value]) => some(value))
      ],
      (bytes, offset) => {
        if (config.prefix === null && !config.noneValue) {
          return Number(offset < bytes.length);
        }
        if (config.prefix === null && config.noneValue != null) {
          const zeroValue = config.noneValue === "zeroes" ? new Uint8Array(noneValue.fixedSize).fill(0) : config.noneValue;
          return containsBytes(bytes, zeroValue, offset) ? 0 : 1;
        }
        return Number(prefix.read(bytes, offset)[0]);
      }
    );
  }

  // node_modules/@solana/functional/dist/index.browser.mjs
  function pipe(init, ...fns) {
    return fns.reduce((acc, fn2) => fn2(acc), init);
  }

  // node_modules/@solana/instructions/dist/index.browser.mjs
  function assertIsInstructionWithAccounts(instruction) {
    if (instruction.accounts === void 0) {
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION__EXPECTED_TO_HAVE_ACCOUNTS, {
        data: instruction.data,
        programAddress: instruction.programAddress
      });
    }
  }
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
  function downgradeRoleToNonSigner(role) {
    return role & ~IS_SIGNER_BITMASK;
  }
  function downgradeRoleToReadonly(role) {
    return role & ~IS_WRITABLE_BITMASK;
  }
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
  function getCommitmentScore(commitment) {
    switch (commitment) {
      case "finalized":
        return 2;
      case "confirmed":
        return 1;
      case "processed":
        return 0;
      default:
        throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__SWITCH_MUST_BE_EXHAUSTIVE, {
          unexpectedValue: commitment
        });
    }
  }
  function commitmentComparator(a, b) {
    if (a === b) {
      return 0;
    }
    return getCommitmentScore(a) < getCommitmentScore(b) ? -1 : 1;
  }
  var maxU64Value = 18446744073709551615n;
  function assertIsLamports(putativeLamports) {
    if (putativeLamports < 0 || putativeLamports > maxU64Value) {
      throw new SolanaError(SOLANA_ERROR__LAMPORTS_OUT_OF_RANGE);
    }
  }
  function lamports(putativeLamports) {
    assertIsLamports(putativeLamports);
    return putativeLamports;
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
  var COMPUTE_BUDGET_PROGRAM_ADDRESS = "ComputeBudget111111111111111111111111111111";
  var MAX_COMPUTE_UNIT_LIMIT = 14e5;
  var SET_COMPUTE_UNIT_LIMIT_DISCRIMINATOR = 2;
  var SET_COMPUTE_UNIT_PRICE_DISCRIMINATOR = 3;
  var SET_LOADED_ACCOUNTS_DATA_SIZE_LIMIT_DISCRIMINATOR = 4;
  function getComputeBudgetInstruction(discriminator, value) {
    const data = getStructEncoder([
      ["discriminator", getU8Encoder()],
      ["value", getBytesEncoder()]
    ]).encode({ discriminator, value });
    return Object.freeze({
      data,
      programAddress: COMPUTE_BUDGET_PROGRAM_ADDRESS
    });
  }
  function isComputeBudgetInstruction(instruction, discriminator, expectedDataLength) {
    return instruction.programAddress === COMPUTE_BUDGET_PROGRAM_ADDRESS && "data" in instruction && instruction.data != null && instruction.data.byteLength === expectedDataLength && instruction.data[0] === discriminator;
  }
  function getSetComputeUnitLimitInstruction(units) {
    return getComputeBudgetInstruction(SET_COMPUTE_UNIT_LIMIT_DISCRIMINATOR, getU32Encoder().encode(units));
  }
  function isSetComputeUnitLimitInstruction(instruction) {
    return isComputeBudgetInstruction(instruction, SET_COMPUTE_UNIT_LIMIT_DISCRIMINATOR, 5);
  }
  function getComputeUnitLimitFromInstructionData(data) {
    return getU32Decoder().decode(data, 1);
  }
  function getSetComputeUnitPriceInstruction(microLamports) {
    return getComputeBudgetInstruction(SET_COMPUTE_UNIT_PRICE_DISCRIMINATOR, getU64Encoder().encode(microLamports));
  }
  function isSetComputeUnitPriceInstruction(instruction) {
    return isComputeBudgetInstruction(instruction, SET_COMPUTE_UNIT_PRICE_DISCRIMINATOR, 9);
  }
  function getPriorityFeeFromInstructionData(data) {
    return getU64Decoder().decode(data, 1);
  }
  function getSetLoadedAccountsDataSizeLimitInstruction(limit) {
    return getComputeBudgetInstruction(
      SET_LOADED_ACCOUNTS_DATA_SIZE_LIMIT_DISCRIMINATOR,
      getU32Encoder().encode(limit)
    );
  }
  function isSetLoadedAccountsDataSizeLimitInstruction(instruction) {
    return isComputeBudgetInstruction(instruction, SET_LOADED_ACCOUNTS_DATA_SIZE_LIMIT_DISCRIMINATOR, 5);
  }
  function getLoadedAccountsDataSizeLimitFromInstructionData(data) {
    return getU32Decoder().decode(data, 1);
  }
  function replaceTransactionMessageInstruction(index, newInstruction, transactionMessage) {
    const nextInstructions = [...transactionMessage.instructions];
    nextInstructions[index] = newInstruction;
    return Object.freeze({
      ...transactionMessage,
      instructions: Object.freeze(nextInstructions)
    });
  }
  function removeTransactionMessageInstruction(index, transactionMessage) {
    return Object.freeze({
      ...transactionMessage,
      instructions: Object.freeze([
        ...transactionMessage.instructions.slice(0, index),
        ...transactionMessage.instructions.slice(index + 1)
      ])
    });
  }
  var MIN_HEAP_SIZE = 32 * 1024;
  var MAX_HEAP_SIZE = 256 * 1024;
  function assertIsValidComputeUnitLimit(computeUnitLimit) {
    if (!Number.isInteger(computeUnitLimit) || computeUnitLimit < 0 || computeUnitLimit > MAX_COMPUTE_UNIT_LIMIT) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__COMPUTE_UNIT_LIMIT_OUT_OF_RANGE, {
        computeUnitLimit,
        maxComputeUnitLimit: MAX_COMPUTE_UNIT_LIMIT
      });
    }
  }
  function isV1ConfigEmpty(config) {
    return config.computeUnitLimit === void 0 && config.heapSize === void 0 && config.loadedAccountsDataSizeLimit === void 0 && config.priorityFeeLamports === void 0;
  }
  function areV1ConfigsEqual(config1, config2) {
    return config1.computeUnitLimit === config2.computeUnitLimit && config1.heapSize === config2.heapSize && config1.loadedAccountsDataSizeLimit === config2.loadedAccountsDataSizeLimit && config1.priorityFeeLamports === config2.priorityFeeLamports;
  }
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
  function appendTransactionMessageInstruction(instruction, transactionMessage) {
    return appendTransactionMessageInstructions([instruction], transactionMessage);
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
  function getTransactionMessageComputeUnitLimit(transactionMessage) {
    switch (transactionMessage.version) {
      case 1:
        return transactionMessage.config?.computeUnitLimit;
      default:
        return getTransactionMessageComputeUnitLimitUsingInstruction(transactionMessage);
    }
  }
  function getTransactionMessageComputeUnitLimitUsingInstruction(transactionMessage) {
    const instructions = transactionMessage.instructions;
    const existingInstruction = instructions.find(isSetComputeUnitLimitInstruction);
    return existingInstruction ? getComputeUnitLimitFromInstructionData(existingInstruction.data) : void 0;
  }
  function setTransactionMessageComputeUnitLimit(computeUnitLimit, transactionMessage) {
    if (computeUnitLimit !== void 0) {
      assertIsValidComputeUnitLimit(computeUnitLimit);
    }
    switch (transactionMessage.version) {
      case 1:
        return setTransactionMessageComputeUnitLimitUsingConfig(
          computeUnitLimit,
          transactionMessage
        );
      default:
        return setTransactionMessageComputeUnitLimitUsingInstruction(computeUnitLimit, transactionMessage);
    }
  }
  function setTransactionMessageComputeUnitLimitUsingConfig(computeUnitLimit, transactionMessage) {
    const mergedConfig = { ...transactionMessage.config ?? {}, computeUnitLimit };
    const nextConfig = isV1ConfigEmpty(mergedConfig) ? void 0 : Object.freeze(mergedConfig);
    if (nextConfig === void 0) {
      const { config, ...rest } = transactionMessage;
      return Object.freeze(rest);
    }
    if (transactionMessage.config && areV1ConfigsEqual(transactionMessage.config, nextConfig)) {
      return transactionMessage;
    }
    return Object.freeze({ ...transactionMessage, config: nextConfig });
  }
  function setTransactionMessageComputeUnitLimitUsingInstruction(computeUnitLimit, transactionMessage) {
    const existingIndex = transactionMessage.instructions.findIndex(isSetComputeUnitLimitInstruction);
    if (computeUnitLimit === void 0) {
      return existingIndex === -1 ? transactionMessage : removeTransactionMessageInstruction(existingIndex, transactionMessage);
    }
    if (getTransactionMessageComputeUnitLimit(transactionMessage) === computeUnitLimit) {
      return transactionMessage;
    }
    const newInstruction = getSetComputeUnitLimitInstruction(computeUnitLimit);
    return existingIndex === -1 ? appendTransactionMessageInstruction(newInstruction, transactionMessage) : replaceTransactionMessageInstruction(existingIndex, newInstruction, transactionMessage);
  }
  function getTransactionMessageComputeUnitPrice(transactionMessage) {
    const instructions = transactionMessage.instructions;
    const existingInstruction = instructions.find(isSetComputeUnitPriceInstruction);
    return existingInstruction ? getPriorityFeeFromInstructionData(existingInstruction.data) : void 0;
  }
  function setTransactionMessageComputeUnitPrice(computeUnitPrice, transactionMessage) {
    const existingIndex = transactionMessage.instructions.findIndex(isSetComputeUnitPriceInstruction);
    if (computeUnitPrice === void 0) {
      return existingIndex === -1 ? transactionMessage : removeTransactionMessageInstruction(existingIndex, transactionMessage);
    }
    if (getTransactionMessageComputeUnitPrice(transactionMessage) === computeUnitPrice) {
      return transactionMessage;
    }
    const newInstruction = getSetComputeUnitPriceInstruction(computeUnitPrice);
    return existingIndex === -1 ? appendTransactionMessageInstruction(newInstruction, transactionMessage) : replaceTransactionMessageInstruction(existingIndex, newInstruction, transactionMessage);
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
  function getTransactionMessageLoadedAccountsDataSizeLimit(transactionMessage) {
    switch (transactionMessage.version) {
      case 1:
        return transactionMessage.config?.loadedAccountsDataSizeLimit;
      default:
        return getTransactionMessageLoadedAccountsDataSizeLimitUsingInstruction(transactionMessage);
    }
  }
  function getTransactionMessageLoadedAccountsDataSizeLimitUsingInstruction(transactionMessage) {
    const instructions = transactionMessage.instructions;
    const existingInstruction = instructions.find(isSetLoadedAccountsDataSizeLimitInstruction);
    return existingInstruction ? getLoadedAccountsDataSizeLimitFromInstructionData(existingInstruction.data) : void 0;
  }
  function setTransactionMessageLoadedAccountsDataSizeLimit(loadedAccountsDataSizeLimit, transactionMessage) {
    switch (transactionMessage.version) {
      case 1:
        return setTransactionMessageLoadedAccountsDataSizeLimitUsingConfig(
          loadedAccountsDataSizeLimit,
          transactionMessage
        );
      default:
        return setTransactionMessageLoadedAccountsDataSizeLimitUsingInstruction(
          loadedAccountsDataSizeLimit,
          transactionMessage
        );
    }
  }
  function setTransactionMessageLoadedAccountsDataSizeLimitUsingConfig(loadedAccountsDataSizeLimit, transactionMessage) {
    const mergedConfig = { ...transactionMessage.config ?? {}, loadedAccountsDataSizeLimit };
    const nextConfig = isV1ConfigEmpty(mergedConfig) ? void 0 : Object.freeze(mergedConfig);
    if (nextConfig === void 0) {
      const { config, ...rest } = transactionMessage;
      return Object.freeze(rest);
    }
    if (transactionMessage.config && areV1ConfigsEqual(transactionMessage.config, nextConfig)) {
      return transactionMessage;
    }
    return Object.freeze({ ...transactionMessage, config: nextConfig });
  }
  function setTransactionMessageLoadedAccountsDataSizeLimitUsingInstruction(loadedAccountsDataSizeLimit, transactionMessage) {
    const existingIndex = transactionMessage.instructions.findIndex(isSetLoadedAccountsDataSizeLimitInstruction);
    if (loadedAccountsDataSizeLimit === void 0) {
      return existingIndex === -1 ? transactionMessage : removeTransactionMessageInstruction(existingIndex, transactionMessage);
    }
    if (getTransactionMessageLoadedAccountsDataSizeLimit(transactionMessage) === loadedAccountsDataSizeLimit) {
      return transactionMessage;
    }
    const newInstruction = getSetLoadedAccountsDataSizeLimitInstruction(loadedAccountsDataSizeLimit);
    return existingIndex === -1 ? appendTransactionMessageInstruction(newInstruction, transactionMessage) : replaceTransactionMessageInstruction(existingIndex, newInstruction, transactionMessage);
  }
  function setTransactionMessagePriorityFeeLamports(priorityFeeLamports, transactionMessage) {
    const mergedConfig = { ...transactionMessage.config ?? {}, priorityFeeLamports };
    const nextConfig = isV1ConfigEmpty(mergedConfig) ? void 0 : Object.freeze(mergedConfig);
    if (nextConfig === void 0) {
      const { config, ...rest } = transactionMessage;
      return Object.freeze(rest);
    }
    if (transactionMessage.config && areV1ConfigsEqual(transactionMessage.config, nextConfig)) {
      return transactionMessage;
    }
    return Object.freeze({ ...transactionMessage, config: nextConfig });
  }

  // node_modules/@solana/promises/dist/index.browser.mjs
  function isObject(value) {
    return value !== null && (typeof value === "object" || typeof value === "function");
  }
  function addRaceContender(contender) {
    const deferreds = /* @__PURE__ */ new Set();
    const record = { deferreds, settled: false };
    Promise.resolve(contender).then(
      (value) => {
        for (const { resolve } of deferreds) {
          resolve(value);
        }
        deferreds.clear();
        record.settled = true;
      },
      (err) => {
        for (const { reject } of deferreds) {
          reject(err);
        }
        deferreds.clear();
        record.settled = true;
      }
    );
    return record;
  }
  var wm = /* @__PURE__ */ new WeakMap();
  async function safeRace(contenders) {
    let deferred;
    const result = new Promise((resolve, reject) => {
      deferred = { reject, resolve };
      for (const contender of contenders) {
        if (!isObject(contender)) {
          Promise.resolve(contender).then(resolve, reject);
          continue;
        }
        let record = wm.get(contender);
        if (record === void 0) {
          record = addRaceContender(contender);
          record.deferreds.add(deferred);
          wm.set(contender, record);
        } else if (record.settled) {
          Promise.resolve(contender).then(resolve, reject);
        } else {
          record.deferreds.add(deferred);
        }
      }
    });
    return await result.finally(() => {
      for (const contender of contenders) {
        if (isObject(contender)) {
          const record = wm.get(contender);
          record.deferreds.delete(deferred);
        }
      }
    });
  }
  function getAbortablePromise(promise, abortSignal) {
    if (!abortSignal) {
      return promise;
    } else {
      return safeRace([
        // This promise only ever rejects if the signal is aborted. Otherwise it idles forever.
        // It's important that this come before the input promise; in the event of an abort, we
        // want to throw even if the input promise's result is ready
        new Promise((_, reject) => {
          if (abortSignal.aborted) {
            reject(abortSignal.reason);
          } else {
            abortSignal.addEventListener("abort", function() {
              reject(this.reason);
            });
          }
        }),
        promise
      ]);
    }
  }

  // node_modules/@solana/keys/dist/index.browser.mjs
  var ED25519_ALGORITHM_IDENTIFIER = (
    // Resist the temptation to convert this to a simple string; As of version 133.0.3, Firefox
    // requires the object form of `AlgorithmIdentifier` and will throw a `DOMException` otherwise.
    Object.freeze({ name: "Ed25519" })
  );
  function addPkcs8Header(bytes) {
    return new Uint8Array([
      /**
       * PKCS#8 header
       */
      48,
      // ASN.1 sequence tag
      46,
      // Length of sequence (46 more bytes)
      2,
      // ASN.1 integer tag
      1,
      // Length of integer
      0,
      // Version number
      48,
      // ASN.1 sequence tag
      5,
      // Length of sequence
      6,
      // ASN.1 object identifier tag
      3,
      // Length of object identifier
      // Edwards curve algorithms identifier https://oid-rep.orange-labs.fr/get/1.3.101.112
      43,
      // iso(1) / identified-organization(3) (The first node is multiplied by the decimal 40 and the result is added to the value of the second node)
      101,
      // thawte(101)
      // Ed25519 identifier
      112,
      // id-Ed25519(112)
      /**
       * Private key payload
       */
      4,
      // ASN.1 octet string tag
      34,
      // String length (34 more bytes)
      // Private key bytes as octet string
      4,
      // ASN.1 octet string tag
      32,
      // String length (32 bytes)
      ...bytes
    ]);
  }
  async function createPrivateKeyFromBytes(bytes, extractable = false) {
    const actualLength = bytes.byteLength;
    if (actualLength !== 32) {
      throw new SolanaError(SOLANA_ERROR__KEYS__INVALID_PRIVATE_KEY_BYTE_LENGTH, {
        actualLength
      });
    }
    const privateKeyBytesPkcs8 = addPkcs8Header(bytes);
    return await crypto.subtle.importKey("pkcs8", privateKeyBytesPkcs8, ED25519_ALGORITHM_IDENTIFIER, extractable, [
      "sign"
    ]);
  }
  async function getPublicKeyFromPrivateKey(privateKey, _extractable) {
    assertKeyExporterIsAvailable();
    if (privateKey.extractable === false) {
      throw new SolanaError(SOLANA_ERROR__SUBTLE_CRYPTO__CANNOT_EXPORT_NON_EXTRACTABLE_KEY, { key: privateKey });
    }
    const jwk = await crypto.subtle.exportKey("jwk", privateKey);
    return await crypto.subtle.importKey(
      "jwk",
      {
        crv: "Ed25519",
        ext: true,
        key_ops: ["verify"],
        kty: "OKP",
        x: jwk.x
      },
      "Ed25519",
      true,
      ["verify"]
    );
  }
  var P3 = 2n ** 255n - 19n;
  var SMALL_ORDER_Y_COORDINATES = /* @__PURE__ */ new Set([
    0n,
    1n,
    P3 - 1n,
    2707385501144840649318225287225658788936804267575313519463743609750303402022n,
    55188659117513257062467267217118295137698188065244968500265048394206261417927n
  ]);
  async function signBytes(key, data) {
    assertSigningCapabilityIsAvailable();
    const signedData = await crypto.subtle.sign(ED25519_ALGORITHM_IDENTIFIER, key, toArrayBuffer(data));
    return new Uint8Array(signedData);
  }
  async function createKeyPairFromPrivateKeyBytes(bytes, extractable = false) {
    const privateKeyPromise = createPrivateKeyFromBytes(bytes, extractable);
    const [publicKey, privateKey] = await Promise.all([
      // This nested promise makes things efficient by
      // creating the public key in parallel with the
      // second private key creation, if it is needed.
      (extractable ? privateKeyPromise : createPrivateKeyFromBytes(
        bytes,
        true
        /* extractable */
      )).then(
        async (privateKey2) => await getPublicKeyFromPrivateKey(privateKey2)
      ),
      privateKeyPromise
    ]);
    return { privateKey, publicKey };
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
  function isTransactionWithBlockhashLifetime(transaction) {
    return "lifetimeConstraint" in transaction && "blockhash" in transaction.lifetimeConstraint && typeof transaction.lifetimeConstraint.blockhash === "string" && typeof transaction.lifetimeConstraint.lastValidBlockHeight === "bigint" && isBlockhash(transaction.lifetimeConstraint.blockhash);
  }
  function assertIsTransactionWithBlockhashLifetime(transaction) {
    if (!isTransactionWithBlockhashLifetime(transaction)) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__EXPECTED_BLOCKHASH_LIFETIME);
    }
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
  async function partiallySignTransaction(keyPairs, transaction) {
    let newSignatures;
    let unexpectedSigners;
    await Promise.all(
      keyPairs.map(async (keyPair) => {
        const address2 = await getAddressFromPublicKey(keyPair.publicKey);
        const existingSignature = transaction.signatures[address2];
        if (existingSignature === void 0) {
          unexpectedSigners ||= /* @__PURE__ */ new Set();
          unexpectedSigners.add(address2);
          return;
        }
        if (unexpectedSigners) {
          return;
        }
        const newSignature = await signBytes(keyPair.privateKey, transaction.messageBytes);
        if (existingSignature !== null && bytesEqual(newSignature, existingSignature)) {
          return;
        }
        newSignatures ||= {};
        newSignatures[address2] = newSignature;
      })
    );
    if (unexpectedSigners && unexpectedSigners.size > 0) {
      const expectedSigners = Object.keys(transaction.signatures);
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__ADDRESSES_CANNOT_SIGN_TRANSACTION, {
        expectedAddresses: expectedSigners,
        unexpectedAddresses: [...unexpectedSigners]
      });
    }
    if (!newSignatures) {
      return transaction;
    }
    return Object.freeze({
      ...transaction,
      signatures: Object.freeze({
        ...transaction.signatures,
        ...newSignatures
      })
    });
  }
  function assertIsFullySignedTransaction(transaction) {
    const missingSigs = [];
    Object.entries(transaction.signatures).forEach(([address2, signatureBytes]) => {
      if (!signatureBytes) {
        missingSigs.push(address2);
      }
    });
    if (missingSigs.length > 0) {
      throw new SolanaError(SOLANA_ERROR__TRANSACTION__SIGNATURES_MISSING, {
        addresses: missingSigs
      });
    }
  }
  function getBase64EncodedWireTransaction(transaction) {
    const wireTransactionBytes = getTransactionEncoder().encode(transaction);
    return getBase64Decoder().decode(wireTransactionBytes);
  }
  var LEGACY_TRANSACTION_SIZE_LIMIT = 1232;
  var V1_TRANSACTION_SIZE_LIMIT = 4096;
  function getTransactionSize(transaction) {
    return getTransactionEncoder().getSizeFromValue(transaction);
  }
  function getTransactionMessageSize(transactionMessage) {
    return getTransactionSize(compileTransaction(transactionMessage));
  }
  function getTransactionMessageSizeLimit(transactionMessage) {
    return transactionMessage.version === 1 ? V1_TRANSACTION_SIZE_LIMIT : LEGACY_TRANSACTION_SIZE_LIMIT;
  }

  // node_modules/@solana/instruction-plans/dist/index.browser.mjs
  var DEFAULT_MAX_INSTRUCTIONS_PER_TRANSACTION = 16;
  var TRANSACTION_INSTRUCTION_LIMIT = 64;
  function resolveMaxInstructionsPerTransaction(maxInstructions) {
    if (maxInstructions !== void 0 && (maxInstructions <= 0 || !Number.isInteger(maxInstructions) || maxInstructions > TRANSACTION_INSTRUCTION_LIMIT)) {
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__INVALID_MAX_INSTRUCTIONS_PER_TRANSACTION, {
        maxInstructions,
        transactionInstructionLimit: TRANSACTION_INSTRUCTION_LIMIT
      });
    }
    return maxInstructions ?? DEFAULT_MAX_INSTRUCTIONS_PER_TRANSACTION;
  }
  function assertMaxInstructionsPerTransaction(numInstructions, maxInstructions) {
    if (numInstructions > maxInstructions) {
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED, {
        maxInstructions,
        numInstructions
      });
    }
  }
  function isMessagePackerErrorThatRequiresNewCandidate(error) {
    return isSolanaError(error, SOLANA_ERROR__INSTRUCTION_PLANS__MAX_INSTRUCTIONS_PER_TRANSACTION_EXCEEDED) || isSolanaError(error, SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN) || isSolanaError(error, SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_REJECTED_BY_PACKER) || isSolanaError(error, SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNT_ADDRESSES) || isSolanaError(error, SOLANA_ERROR__TRANSACTION__TOO_MANY_ACCOUNTS_IN_INSTRUCTION) || isSolanaError(error, SOLANA_ERROR__TRANSACTION__TOO_MANY_INSTRUCTIONS) || isSolanaError(error, SOLANA_ERROR__TRANSACTION__TOO_MANY_SIGNER_ADDRESSES);
  }
  function sequentialInstructionPlan(plans) {
    return Object.freeze({
      divisible: true,
      kind: "sequential",
      planType: "instructionPlan",
      plans: parseSingleInstructionPlans(plans)
    });
  }
  function singleInstructionPlan(instruction) {
    return Object.freeze({ instruction, kind: "single", planType: "instructionPlan" });
  }
  function parseSingleInstructionPlans(plans) {
    return plans.map((plan) => "kind" in plan ? plan : singleInstructionPlan(plan));
  }
  function isInstructionPlan(value) {
    return typeof value === "object" && value !== null && "planType" in value && typeof value.planType === "string" && value.planType === "instructionPlan";
  }
  function parallelTransactionPlan(plans) {
    return Object.freeze({ kind: "parallel", planType: "transactionPlan", plans: parseSingleTransactionPlans(plans) });
  }
  function sequentialTransactionPlan(plans) {
    return Object.freeze({
      divisible: true,
      kind: "sequential",
      planType: "transactionPlan",
      plans: parseSingleTransactionPlans(plans)
    });
  }
  function nonDivisibleSequentialTransactionPlan(plans) {
    return Object.freeze({
      divisible: false,
      kind: "sequential",
      planType: "transactionPlan",
      plans: parseSingleTransactionPlans(plans)
    });
  }
  function singleTransactionPlan(transactionMessage) {
    return Object.freeze({ kind: "single", message: transactionMessage, planType: "transactionPlan" });
  }
  function parseSingleTransactionPlans(plans) {
    return plans.map((plan) => "kind" in plan ? plan : singleTransactionPlan(plan));
  }
  function isTransactionPlan(value) {
    return typeof value === "object" && value !== null && "planType" in value && typeof value.planType === "string" && value.planType === "transactionPlan";
  }
  function isSingleTransactionPlan(plan) {
    return plan.kind === "single";
  }
  function assertIsSingleTransactionPlan(plan) {
    if (!isSingleTransactionPlan(plan)) {
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN, {
        actualKind: plan.kind,
        expectedKind: "single",
        transactionPlan: plan
      });
    }
  }
  function flattenTransactionPlan(transactionPlan) {
    if (transactionPlan.kind === "single") {
      return [transactionPlan];
    }
    return transactionPlan.plans.flatMap(flattenTransactionPlan);
  }
  function parseInstructionPlanInput(input) {
    if (Array.isArray(input) && input.length === 1) {
      return parseInstructionPlanInput(input[0]);
    }
    if (Array.isArray(input)) {
      return sequentialInstructionPlan(input.map(parseInstructionPlanInput));
    }
    return isInstructionPlan(input) ? input : singleInstructionPlan(input);
  }
  function parseTransactionPlanInput(input) {
    if (Array.isArray(input) && input.length === 1) {
      return parseTransactionPlanInput(input[0]);
    }
    if (Array.isArray(input)) {
      return sequentialTransactionPlan(input.map((item) => parseTransactionPlanInput(item)));
    }
    return isTransactionPlan(input) ? input : singleTransactionPlan(input);
  }
  function parseInstructionOrTransactionPlanInput(input) {
    if (Array.isArray(input) && input.length === 0) {
      return parseTransactionPlanInput(input);
    }
    if (Array.isArray(input) && isTransactionPlanInput(input[0])) {
      return parseTransactionPlanInput(input);
    }
    if (isTransactionPlanInput(input)) {
      return parseTransactionPlanInput(input);
    }
    return parseInstructionPlanInput(input);
  }
  function isTransactionPlanInput(value) {
    return isTransactionPlan(value) || isTransactionMessage(value);
  }
  function isTransactionMessage(value) {
    return typeof value === "object" && value !== null && "instructions" in value && Array.isArray(value.instructions) && "version" in value;
  }
  function withTransactionPlanResult(context, transactionPlanResult) {
    Object.defineProperty(context, "transactionPlanResult", {
      configurable: false,
      enumerable: false,
      value: transactionPlanResult,
      writable: false
    });
    return context;
  }
  function sequentialTransactionPlanResult(plans) {
    return Object.freeze({ divisible: true, kind: "sequential", planType: "transactionPlanResult", plans });
  }
  function nonDivisibleSequentialTransactionPlanResult(plans) {
    return Object.freeze({ divisible: false, kind: "sequential", planType: "transactionPlanResult", plans });
  }
  function parallelTransactionPlanResult(plans) {
    return Object.freeze({ kind: "parallel", planType: "transactionPlanResult", plans });
  }
  function successfulSingleTransactionPlanResult(plannedMessage, context) {
    return Object.freeze({
      context: Object.freeze({ ...context }),
      kind: "single",
      planType: "transactionPlanResult",
      plannedMessage,
      status: "successful"
    });
  }
  function failedSingleTransactionPlanResult(plannedMessage, error, context) {
    return Object.freeze({
      context: Object.freeze({ ...context ?? {} }),
      error,
      kind: "single",
      planType: "transactionPlanResult",
      plannedMessage,
      status: "failed"
    });
  }
  function canceledSingleTransactionPlanResult(plannedMessage, context) {
    return Object.freeze({
      context: Object.freeze({ ...context ?? {} }),
      kind: "single",
      planType: "transactionPlanResult",
      plannedMessage,
      status: "canceled"
    });
  }
  function isSingleTransactionPlanResult(plan) {
    return plan.kind === "single";
  }
  function assertIsSingleTransactionPlanResult(plan) {
    if (!isSingleTransactionPlanResult(plan)) {
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN_RESULT, {
        actualKind: plan.kind,
        expectedKind: "single",
        transactionPlanResult: plan
      });
    }
  }
  function isSuccessfulSingleTransactionPlanResult(plan) {
    return plan.kind === "single" && plan.status === "successful";
  }
  function assertIsSuccessfulSingleTransactionPlanResult(plan) {
    if (!isSuccessfulSingleTransactionPlanResult(plan)) {
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__UNEXPECTED_TRANSACTION_PLAN_RESULT, {
        actualKind: plan.kind === "single" ? `${plan.status} single` : plan.kind,
        expectedKind: "successful single",
        transactionPlanResult: plan
      });
    }
  }
  function isSuccessfulTransactionPlanResult(plan) {
    return everyTransactionPlanResult(
      plan,
      (r) => !isSingleTransactionPlanResult(r) || isSuccessfulSingleTransactionPlanResult(r)
    );
  }
  function everyTransactionPlanResult(transactionPlanResult, predicate) {
    if (!predicate(transactionPlanResult)) {
      return false;
    }
    if (transactionPlanResult.kind === "single") {
      return true;
    }
    return transactionPlanResult.plans.every((p) => everyTransactionPlanResult(p, predicate));
  }
  function flattenTransactionPlanResult(result) {
    if (result.kind === "single") {
      return [result];
    }
    return result.plans.flatMap(flattenTransactionPlanResult);
  }
  function createFailedToSendTransactionError(result, abortReason) {
    return new SolanaError(
      SOLANA_ERROR__FAILED_TO_SEND_TRANSACTION,
      getSingleFailureContext(
        result,
        abortReason,
        true
        /* includeSubmissionIndicator */
      )
    );
  }
  function createFailedToSignTransactionError(result, abortReason) {
    return new SolanaError(
      SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTION,
      getSingleFailureContext(
        result,
        abortReason,
        false
        /* includeSubmissionIndicator */
      )
    );
  }
  function createFailedToSendTransactionsError(result, abortReason) {
    return new SolanaError(
      SOLANA_ERROR__FAILED_TO_SEND_TRANSACTIONS,
      getMultipleFailuresContext(
        result,
        abortReason,
        true
        /* includeSubmissionIndicator */
      )
    );
  }
  function createFailedToSignTransactionsError(result, abortReason) {
    return new SolanaError(
      SOLANA_ERROR__FAILED_TO_SIGN_TRANSACTIONS,
      getMultipleFailuresContext(
        result,
        abortReason,
        false
        /* includeSubmissionIndicator */
      )
    );
  }
  function getSingleFailureContext(result, abortReason, includeSubmissionIndicator) {
    let causeMessage;
    let cause;
    let logs;
    let preflightData;
    if (result.status === "failed") {
      const unwrapped = unwrapErrorWithPreflightData(result.error);
      logs = unwrapped.logs;
      preflightData = unwrapped.preflightData;
      cause = unwrapped.unwrappedError;
      const indicator = includeSubmissionIndicator ? getFailedIndicator(!!preflightData, getSignatureFromContext(result.context)) : "";
      causeMessage = `${indicator}: ${cause.message}${formatLogSnippet(logs)}`;
    } else {
      cause = abortReason;
      causeMessage = abortReason != null ? `. Canceled with abort reason: ${String(abortReason)}` : ": Canceled";
    }
    return withTransactionPlanResult({ cause, causeMessage, logs, preflightData }, result);
  }
  function getMultipleFailuresContext(result, abortReason, includeSubmissionIndicator) {
    const flattenedResults = flattenTransactionPlanResult(result);
    const failedTransactions = flattenedResults.flatMap((singleResult, index) => {
      if (singleResult.status !== "failed") return [];
      const unwrapped = unwrapErrorWithPreflightData(singleResult.error);
      return [
        {
          error: unwrapped.unwrappedError,
          index,
          logs: unwrapped.logs,
          preflightData: unwrapped.preflightData
        }
      ];
    });
    let causeMessages;
    let cause;
    if (failedTransactions.length > 0) {
      cause = failedTransactions.length === 1 ? failedTransactions[0].error : void 0;
      const failureLines = failedTransactions.map(({ error, index, preflightData }) => {
        const indicator = includeSubmissionIndicator ? getFailedIndicator(!!preflightData, getSignatureFromContext(flattenedResults[index].context)) : "";
        return `
[Tx #${index + 1}${indicator}] ${error.message}`;
      });
      const logSnippet = failedTransactions.length === 1 ? formatLogSnippet(failedTransactions[0].logs) : "";
      causeMessages = `.${failureLines.join("")}${logSnippet}${logSnippet ? "" : "\n"}`;
    } else {
      cause = abortReason;
      causeMessages = abortReason != null ? `. Canceled with abort reason: ${String(abortReason)}` : ": Canceled";
    }
    return withTransactionPlanResult({ cause, causeMessages, failedTransactions }, result);
  }
  function createFailedToExecuteTransactionPlanError(result, abortReason) {
    const context = withTransactionPlanResult(
      {
        abortReason,
        // Deprecated: will be removed in a future version.
        cause: findErrorFromTransactionPlanResult(result) ?? abortReason
      },
      result
    );
    return new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN, context);
  }
  function unwrapErrorWithPreflightData(error) {
    const simulationCodes = [
      SOLANA_ERROR__JSON_RPC__SERVER_ERROR_SEND_TRANSACTION_PREFLIGHT_FAILURE,
      SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_COMPUTE_LIMIT
    ];
    if (isSolanaError(error) && simulationCodes.includes(error.context.__code)) {
      const { __code, ...preflightData } = error.context;
      return {
        logs: preflightData.logs ?? void 0,
        preflightData,
        unwrappedError: error.cause ?? error
      };
    }
    return { logs: void 0, preflightData: void 0, unwrappedError: error };
  }
  function findErrorFromTransactionPlanResult(result) {
    if (result.kind === "single") {
      return result.status === "failed" ? result.error : void 0;
    }
    for (const plan of result.plans) {
      const error = findErrorFromTransactionPlanResult(plan);
      if (error) {
        return error;
      }
    }
  }
  function formatLogSnippet(logs) {
    if (!logs || logs.length === 0) return "";
    const maxLines = 8;
    const lastLines = logs.slice(-maxLines);
    const header = logs.length > maxLines ? `

Logs (last ${maxLines} of ${logs.length}):` : "\n\nLogs:";
    return `${header}
${lastLines.map((line) => `  > ${line}
`).join("")}`;
  }
  function getSignatureFromContext(context) {
    return typeof context.signature === "string" ? context.signature : void 0;
  }
  function getFailedIndicator(isPreflight, signature) {
    if (isPreflight) return " (preflight)";
    if (signature) return ` (${signature})`;
    return "";
  }
  function createTransactionPlanExecutor(config) {
    return async (plan, { abortSignal } = {}) => {
      const traverseConfig = {
        ...config,
        abortSignal,
        canceled: abortSignal?.aborted ?? false
      };
      assertDivisibleSequentialPlansOnly(plan);
      const cancelHandler = () => {
        traverseConfig.canceled = true;
      };
      abortSignal?.addEventListener("abort", cancelHandler);
      const transactionPlanResult = await traverse(plan, traverseConfig);
      abortSignal?.removeEventListener("abort", cancelHandler);
      if (traverseConfig.canceled) {
        const abortReason = abortSignal?.aborted ? abortSignal.reason : void 0;
        throw createFailedToExecuteTransactionPlanError(transactionPlanResult, abortReason);
      }
      return transactionPlanResult;
    };
  }
  function createTransactionPlanExecutorWithConcurrentLeaves(config) {
    return async (transactionPlan, executorConfig) => {
      const transactionPlanResult = await traverseTransactionPlanLeavesConcurrently(
        transactionPlan,
        config.executeTransactionMessage,
        executorConfig
      );
      if (executorConfig?.abortSignal?.aborted || !isSuccessfulTransactionPlanResult(transactionPlanResult)) {
        const abortReason = executorConfig?.abortSignal?.aborted ? executorConfig.abortSignal.reason : void 0;
        throw createFailedToExecuteTransactionPlanError(transactionPlanResult, abortReason);
      }
      return transactionPlanResult;
    };
  }
  async function traverseTransactionPlanLeavesConcurrently(transactionPlan, executeTransactionMessage, executorConfig) {
    const kind = transactionPlan.kind;
    switch (kind) {
      case "single": {
        const context = {};
        if (executorConfig?.abortSignal?.aborted) {
          return canceledSingleTransactionPlanResult(transactionPlan.message, context);
        }
        try {
          const returnedContext = await getAbortablePromise(
            executeTransactionMessage(context, transactionPlan.message, {
              abortSignal: executorConfig?.abortSignal
            }),
            executorConfig?.abortSignal
          );
          return successfulSingleTransactionPlanResult(transactionPlan.message, {
            ...context,
            ...returnedContext
          });
        } catch (error) {
          return failedSingleTransactionPlanResult(transactionPlan.message, error, context);
        }
      }
      case "parallel":
      case "sequential": {
        const plans = await Promise.all(
          transactionPlan.plans.map(
            (plan) => traverseTransactionPlanLeavesConcurrently(plan, executeTransactionMessage, executorConfig)
          )
        );
        if (kind === "parallel") {
          return parallelTransactionPlanResult(plans);
        }
        return transactionPlan.divisible ? sequentialTransactionPlanResult(plans) : nonDivisibleSequentialTransactionPlanResult(plans);
      }
      default:
        throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND, { kind });
    }
  }
  async function traverse(transactionPlan, traverseConfig) {
    const kind = transactionPlan.kind;
    switch (kind) {
      case "sequential":
        return await traverseSequential(transactionPlan, traverseConfig);
      case "parallel":
        return await traverseParallel(transactionPlan, traverseConfig);
      case "single":
        return await traverseSingle(transactionPlan, traverseConfig);
      default:
        throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND, { kind });
    }
  }
  async function traverseSequential(transactionPlan, traverseConfig) {
    if (!transactionPlan.divisible) {
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__NON_DIVISIBLE_TRANSACTION_PLANS_NOT_SUPPORTED);
    }
    const results = [];
    for (const subPlan of transactionPlan.plans) {
      const result = await traverse(subPlan, traverseConfig);
      results.push(result);
    }
    return sequentialTransactionPlanResult(results);
  }
  async function traverseParallel(transactionPlan, traverseConfig) {
    const results = await Promise.all(transactionPlan.plans.map((plan) => traverse(plan, traverseConfig)));
    return parallelTransactionPlanResult(results);
  }
  async function traverseSingle(transactionPlan, traverseConfig) {
    const context = {};
    if (traverseConfig.canceled) {
      return canceledSingleTransactionPlanResult(transactionPlan.message, context);
    }
    try {
      const returnedContext = await getAbortablePromise(
        traverseConfig.executeTransactionMessage(context, transactionPlan.message, {
          abortSignal: traverseConfig.abortSignal
        }),
        traverseConfig.abortSignal
      );
      return successfulSingleTransactionPlanResult(transactionPlan.message, {
        ...context,
        ...returnedContext
      });
    } catch (error) {
      traverseConfig.canceled = true;
      return failedSingleTransactionPlanResult(transactionPlan.message, error, context);
    }
  }
  function assertDivisibleSequentialPlansOnly(transactionPlan) {
    const kind = transactionPlan.kind;
    switch (kind) {
      case "sequential":
        if (!transactionPlan.divisible) {
          throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__NON_DIVISIBLE_TRANSACTION_PLANS_NOT_SUPPORTED);
        }
        for (const subPlan of transactionPlan.plans) {
          assertDivisibleSequentialPlansOnly(subPlan);
        }
        return;
      case "parallel":
        for (const subPlan of transactionPlan.plans) {
          assertDivisibleSequentialPlansOnly(subPlan);
        }
        return;
      case "single":
      default:
        return;
    }
  }
  function createTransactionPlanner(config) {
    return async (instructionPlan, { abortSignal, maxInstructionsPerTransaction } = {}) => {
      const resolvedMaxInstructionsPerTransaction = resolveMaxInstructionsPerTransaction(
        maxInstructionsPerTransaction ?? config.maxInstructionsPerTransaction
      );
      const plan = await traverse2(instructionPlan, {
        abortSignal,
        createTransactionMessage: config.createTransactionMessage,
        maxInstructionsPerTransaction: resolvedMaxInstructionsPerTransaction,
        onTransactionMessageUpdated: config.onTransactionMessageUpdated ?? ((msg) => msg),
        parent: null,
        parentCandidates: []
      });
      if (!plan) {
        throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__EMPTY_INSTRUCTION_PLAN);
      }
      return freezeTransactionPlan(plan);
    };
  }
  async function traverse2(instructionPlan, context) {
    context.abortSignal?.throwIfAborted();
    const kind = instructionPlan.kind;
    switch (kind) {
      case "sequential":
        return await traverseSequential2(instructionPlan, context);
      case "parallel":
        return await traverseParallel2(instructionPlan, context);
      case "single":
        return await traverseSingle2(instructionPlan, context);
      case "messagePacker":
        return await traverseMessagePacker(instructionPlan, context);
      default:
        throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND, { kind });
    }
  }
  async function traverseSequential2(instructionPlan, context) {
    let candidate = null;
    const mustEntirelyFitInParentCandidate = context.parent && (context.parent.kind === "parallel" || !instructionPlan.divisible);
    if (mustEntirelyFitInParentCandidate) {
      const candidate2 = await selectAndMutateCandidate(
        context,
        context.parentCandidates,
        (message) => fitEntirePlanInsideMessage(context, instructionPlan, message)
      );
      if (candidate2) {
        return null;
      }
    } else {
      candidate = context.parentCandidates.length > 0 ? context.parentCandidates[0] : null;
    }
    const transactionPlans = [];
    for (const plan of instructionPlan.plans) {
      const transactionPlan = await traverse2(plan, {
        ...context,
        parent: instructionPlan,
        parentCandidates: candidate ? [candidate] : []
      });
      if (transactionPlan) {
        candidate = getSequentialCandidate(transactionPlan);
        const newPlans = transactionPlan.kind === "sequential" && (transactionPlan.divisible || !instructionPlan.divisible) ? transactionPlan.plans : [transactionPlan];
        transactionPlans.push(...newPlans);
      }
    }
    if (transactionPlans.length === 1) {
      return transactionPlans[0];
    }
    if (transactionPlans.length === 0) {
      return null;
    }
    return {
      divisible: instructionPlan.divisible,
      kind: "sequential",
      planType: "transactionPlan",
      plans: transactionPlans
    };
  }
  async function traverseParallel2(instructionPlan, context) {
    const candidates = [...context.parentCandidates];
    const transactionPlans = [];
    const sortedChildren = Array.from(instructionPlan.plans).sort(
      (a, b) => Number(a.kind === "messagePacker") - Number(b.kind === "messagePacker")
    );
    for (const plan of sortedChildren) {
      const transactionPlan = await traverse2(plan, {
        ...context,
        parent: instructionPlan,
        parentCandidates: candidates
      });
      if (transactionPlan) {
        candidates.push(...getParallelCandidates(transactionPlan));
        const newPlans = transactionPlan.kind === "parallel" ? transactionPlan.plans : [transactionPlan];
        transactionPlans.push(...newPlans);
      }
    }
    if (transactionPlans.length === 1) {
      return transactionPlans[0];
    }
    if (transactionPlans.length === 0) {
      return null;
    }
    return { kind: "parallel", planType: "transactionPlan", plans: transactionPlans };
  }
  async function traverseSingle2(instructionPlan, context) {
    const predicate = (message2) => appendTransactionMessageInstructions([instructionPlan.instruction], message2);
    const candidate = await selectAndMutateCandidate(context, context.parentCandidates, predicate);
    if (candidate) {
      return null;
    }
    const message = await createNewMessage(context, predicate);
    return { kind: "single", message, planType: "transactionPlan" };
  }
  async function traverseMessagePacker(instructionPlan, context) {
    const messagePacker = instructionPlan.getMessagePacker();
    const transactionPlans = [];
    const candidates = [...context.parentCandidates];
    const packMessageToCapacity = (message) => messagePacker.packMessageToCapacity(message, {
      maxInstructions: context.maxInstructionsPerTransaction
    });
    while (!messagePacker.done()) {
      const candidate = await selectAndMutateCandidate(context, candidates, packMessageToCapacity);
      if (!candidate) {
        const message = await createNewMessage(context, packMessageToCapacity);
        const newPlan = { kind: "single", message, planType: "transactionPlan" };
        transactionPlans.push(newPlan);
      }
    }
    if (transactionPlans.length === 1) {
      return transactionPlans[0];
    }
    if (transactionPlans.length === 0) {
      return null;
    }
    if (context.parent?.kind === "parallel") {
      return { kind: "parallel", planType: "transactionPlan", plans: transactionPlans };
    }
    return {
      divisible: context.parent?.kind === "sequential" ? context.parent.divisible : true,
      kind: "sequential",
      planType: "transactionPlan",
      plans: transactionPlans
    };
  }
  function getSequentialCandidate(latestPlan) {
    if (latestPlan.kind === "single") {
      return latestPlan;
    }
    if (latestPlan.kind === "sequential" && latestPlan.plans.length > 0) {
      return getSequentialCandidate(latestPlan.plans[latestPlan.plans.length - 1]);
    }
    return null;
  }
  function getParallelCandidates(latestPlan) {
    return flattenTransactionPlan(latestPlan);
  }
  async function selectAndMutateCandidate(context, candidates, predicate) {
    for (const candidate of candidates) {
      try {
        const message = await getAbortablePromise(
          Promise.resolve(
            context.onTransactionMessageUpdated(predicate(candidate.message), {
              abortSignal: context.abortSignal
            })
          ),
          context.abortSignal
        );
        if (getTransactionMessageSize(message) <= getTransactionMessageSizeLimit(message)) {
          assertMaxInstructionsPerTransaction(message.instructions.length, context.maxInstructionsPerTransaction);
          candidate.message = message;
          return candidate;
        }
      } catch (error) {
        if (!isMessagePackerErrorThatRequiresNewCandidate(error)) {
          throw error;
        }
      }
    }
    return null;
  }
  async function createNewMessage(context, predicate) {
    const newMessage = await getAbortablePromise(
      Promise.resolve(context.createTransactionMessage({ abortSignal: context.abortSignal })),
      context.abortSignal
    );
    const updatedMessage = await getAbortablePromise(
      Promise.resolve(
        context.onTransactionMessageUpdated(predicate(newMessage), { abortSignal: context.abortSignal })
      ),
      context.abortSignal
    );
    const updatedMessageSize = getTransactionMessageSize(updatedMessage);
    if (updatedMessageSize > getTransactionMessageSizeLimit(updatedMessage)) {
      const newMessageSize = getTransactionMessageSize(newMessage);
      throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN, {
        numBytesRequired: updatedMessageSize - newMessageSize,
        numFreeBytes: getTransactionMessageSizeLimit(newMessage) - newMessageSize
      });
    }
    assertMaxInstructionsPerTransaction(updatedMessage.instructions.length, context.maxInstructionsPerTransaction);
    return updatedMessage;
  }
  function freezeTransactionPlan(plan) {
    const kind = plan.kind;
    switch (kind) {
      case "single":
        return singleTransactionPlan(plan.message);
      case "sequential":
        return plan.divisible ? sequentialTransactionPlan(plan.plans.map(freezeTransactionPlan)) : nonDivisibleSequentialTransactionPlan(plan.plans.map(freezeTransactionPlan));
      case "parallel":
        return parallelTransactionPlan(plan.plans.map(freezeTransactionPlan));
      default:
        throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_TRANSACTION_PLAN_KIND, { kind });
    }
  }
  function fitEntirePlanInsideMessage(context, instructionPlan, message) {
    let newMessage = message;
    const kind = instructionPlan.kind;
    switch (kind) {
      case "sequential":
      case "parallel":
        for (const plan of instructionPlan.plans) {
          newMessage = fitEntirePlanInsideMessage(context, plan, newMessage);
        }
        return newMessage;
      case "single":
        newMessage = appendTransactionMessageInstructions([instructionPlan.instruction], message);
        const newMessageSize = getTransactionMessageSize(newMessage);
        if (newMessageSize > getTransactionMessageSizeLimit(newMessage)) {
          const baseMessageSize = getTransactionMessageSize(message);
          throw new SolanaError(SOLANA_ERROR__INSTRUCTION_PLANS__MESSAGE_CANNOT_ACCOMMODATE_PLAN, {
            numBytesRequired: newMessageSize - baseMessageSize,
            numFreeBytes: getTransactionMessageSizeLimit(message) - baseMessageSize
          });
        }
        assertMaxInstructionsPerTransaction(newMessage.instructions.length, context.maxInstructionsPerTransaction);
        return newMessage;
      case "messagePacker":
        const messagePacker = instructionPlan.getMessagePacker();
        while (!messagePacker.done()) {
          newMessage = messagePacker.packMessageToCapacity(newMessage, {
            maxInstructions: context.maxInstructionsPerTransaction
          });
          assertMaxInstructionsPerTransaction(
            newMessage.instructions.length,
            context.maxInstructionsPerTransaction
          );
        }
        return newMessage;
      default:
        throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__INVALID_INSTRUCTION_PLAN_KIND, { kind });
    }
  }

  // node_modules/@solana/plugin-core/dist/index.browser.mjs
  function createClient(value) {
    return addUse(value ?? {});
  }
  function addUse(value) {
    return Object.freeze(
      Object.defineProperties(
        {},
        {
          ...Object.getOwnPropertyDescriptors(value),
          use: {
            configurable: false,
            enumerable: true,
            value: function(plugin) {
              const result = plugin(value);
              return result instanceof Promise ? createAsyncClient(result) : addUse(result);
            },
            writable: false
          }
        }
      )
    );
  }
  function createAsyncClient(promise) {
    return Object.freeze({
      catch(onrejected) {
        return promise.then((v) => addUse(v)).catch(onrejected);
      },
      finally(onfinally) {
        return promise.then((v) => addUse(v)).finally(onfinally);
      },
      then(onfulfilled, onrejected) {
        return promise.then((v) => addUse(v)).then(onfulfilled, onrejected);
      },
      use(plugin) {
        return createAsyncClient(promise.then(plugin));
      }
    });
  }
  function extendClient(client, additions) {
    const result = Object.defineProperties({}, toConfigurableDescriptors(Object.getOwnPropertyDescriptors(client)));
    Object.defineProperties(result, Object.getOwnPropertyDescriptors(additions));
    return Object.freeze(result);
  }
  function toConfigurableDescriptors(descriptors) {
    const result = {};
    for (const key of Reflect.ownKeys(descriptors)) {
      result[key] = { ...descriptors[key], configurable: true };
    }
    return result;
  }

  // node_modules/@solana/rpc-spec-types/dist/index.browser.mjs
  var NODEJS_CUSTOM_INSPECT_SYMBOL = /* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom");
  var JAVASCRIPT_PROTOCOL_PROPERTY_NAMES = /* @__PURE__ */ new Set(
    [
      "then",
      "toJSON",
      NODEJS_CUSTOM_INSPECT_SYMBOL,
      Symbol.asyncIterator,
      Symbol.iterator,
      Symbol.toPrimitive,
      Symbol.toStringTag,
      Symbol.asyncDispose,
      Symbol.dispose
    ].filter((propertyName) => propertyName != null)
  );
  var OBJECT_PROTOTYPE_PROPERTY_NAMES = /* @__PURE__ */ new Set([
    "__defineGetter__",
    "__defineSetter__",
    "__lookupGetter__",
    "__lookupSetter__",
    "__proto__",
    "constructor",
    "hasOwnProperty",
    "isPrototypeOf",
    "propertyIsEnumerable",
    "toLocaleString",
    "toString",
    "valueOf"
  ]);
  function getNonRpcPropertyValue(propertyName, receiver) {
    if (JAVASCRIPT_PROTOCOL_PROPERTY_NAMES.has(propertyName)) {
      return void 0;
    }
    return Reflect.get(Object.prototype, propertyName, receiver);
  }
  function isNonRpcPropertyName(propertyName) {
    return JAVASCRIPT_PROTOCOL_PROPERTY_NAMES.has(propertyName) || OBJECT_PROTOTYPE_PROPERTY_NAMES.has(propertyName);
  }
  var BIGINT_VALUE_OBJECT_PATTERN = /^(-?)(\d+)(?:[eE]\+?(\d+))?$/;
  var MAX_BIGINT_DIGITS = 1e3;
  function parseJsonWithBigInts(json2) {
    return JSON.parse(wrapIntegersInBigIntValueObject(json2), (_, value) => {
      return isBigIntValueObject(value) ? unwrapBigIntValueObject(value) : value;
    });
  }
  function wrapIntegersInBigIntValueObject(json2) {
    const out = [];
    let inQuote = false;
    for (let ii = 0; ii < json2.length; ii++) {
      let isEscaped = false;
      if (json2[ii] === "\\") {
        out.push(json2[ii++]);
        isEscaped = !isEscaped;
      }
      if (json2[ii] === '"') {
        out.push(json2[ii]);
        if (!isEscaped) {
          inQuote = !inQuote;
        }
        continue;
      }
      if (!inQuote) {
        const consumedNumber = consumeNumber(json2, ii);
        if (consumedNumber?.length) {
          ii += consumedNumber.length - 1;
          if (consumedNumber.match(/\.|[eE]-/)) {
            out.push(consumedNumber);
          } else {
            out.push(wrapBigIntValueObject(consumedNumber));
          }
          continue;
        }
      }
      out.push(json2[ii]);
    }
    return out.join("");
  }
  function consumeNumber(json2, ii) {
    const JSON_NUMBER_REGEX = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;
    if (!json2[ii]?.match(/[-\d]/)) {
      return null;
    }
    const numberMatch = json2.slice(ii).match(JSON_NUMBER_REGEX);
    return numberMatch ? numberMatch[0] : null;
  }
  function wrapBigIntValueObject(value) {
    return `{"$n":"${value}"}`;
  }
  function unwrapBigIntValueObject({ $n }) {
    const match = $n.match(BIGINT_VALUE_OBJECT_PATTERN);
    if (match) {
      const [, sign, mantissa, exponent] = match;
      const digitCount = mantissa.length + (exponent ? Number(exponent) : 0);
      if (digitCount <= MAX_BIGINT_DIGITS) {
        return exponent ? BigInt(`${sign}${mantissa}`) * 10n ** BigInt(exponent) : BigInt($n);
      }
    }
    throw new SolanaError(SOLANA_ERROR__MALFORMED_BIGINT_STRING, { value: $n });
  }
  function isBigIntValueObject(value) {
    return !!value && typeof value === "object" && "$n" in value && typeof value.$n === "string";
  }
  var _nextMessageId = 0n;
  function getNextMessageId() {
    const id = _nextMessageId;
    _nextMessageId++;
    return id.toString();
  }
  function createRpcMessage(request) {
    return {
      id: getNextMessageId(),
      jsonrpc: "2.0",
      method: request.methodName,
      params: request.params
    };
  }
  function stringifyJsonWithBigInts(value, space) {
    return unwrapBigIntValueObject2(
      JSON.stringify(value, (_, v) => typeof v === "bigint" ? wrapBigIntValueObject2(v) : v, space)
    );
  }
  function wrapBigIntValueObject2(value) {
    return { $n: `${value}` };
  }
  function unwrapBigIntValueObject2(value) {
    return value.replace(/\{\s*"\$n"\s*:\s*"(-?\d+)"\s*\}/g, "$1");
  }

  // node_modules/@solana/subscribable/dist/index.browser.mjs
  var o2 = globalThis.AbortController;
  var t = globalThis.EventTarget;
  var IDLE_STATE = Object.freeze({
    data: void 0,
    error: void 0,
    status: "idle"
  });
  function createReactiveActionStore(fn2) {
    let state = IDLE_STATE;
    let currentController;
    const listeners = /* @__PURE__ */ new Set();
    function setState(next) {
      if (state.status === next.status && state.data === next.data && state.error === next.error) {
        return;
      }
      state = next;
      listeners.forEach((listener) => listener());
    }
    const dispatchAsyncWithSignal = async (userSignal, ...args) => {
      currentController?.abort();
      if (userSignal?.aborted) {
        setState({ data: state.data, error: userSignal.reason, status: "error" });
        throw userSignal.reason;
      }
      const controller = new o2();
      currentController = controller;
      const signal = userSignal ? AbortSignal.any([controller.signal, userSignal]) : controller.signal;
      const previousData = state.data;
      const previousError = state.error;
      setState({ data: previousData, error: previousError, status: "running" });
      try {
        const result = await getAbortablePromise(fn2(signal, ...args), signal);
        if (signal.aborted) {
          throw signal.reason;
        }
        setState({ data: result, error: void 0, status: "success" });
        return result;
      } catch (error) {
        if (controller.signal.aborted) {
          throw controller.signal.reason;
        }
        setState({ data: previousData, error, status: "error" });
        throw error;
      }
    };
    const dispatchAsync = (...args) => dispatchAsyncWithSignal(void 0, ...args);
    const dispatch = (...args) => {
      dispatchAsync(...args).catch(() => {
      });
    };
    return {
      dispatch,
      dispatchAsync,
      getState: () => state,
      reset: () => {
        currentController?.abort();
        currentController = void 0;
        setState(IDLE_STATE);
      },
      subscribe: (listener) => {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      withSignal: (signal) => ({
        dispatch: (...args) => {
          dispatchAsyncWithSignal(signal, ...args).catch(() => {
          });
        },
        dispatchAsync: (...args) => dispatchAsyncWithSignal(signal, ...args)
      })
    };
  }
  var EXPLICIT_ABORT_TOKEN;
  function createExplicitAbortToken() {
    return Symbol(
      true ? "This symbol is thrown from a socket's iterator when the connection is explicitly aborted by the user" : void 0
    );
  }
  var UNINITIALIZED = Symbol();
  function createAsyncIterableFromDataPublisher({
    abortSignal,
    dataChannelName,
    dataPublisher,
    errorChannelName
  }) {
    const iteratorState = /* @__PURE__ */ new Map();
    function publishErrorToAllIterators(reason) {
      for (const [iteratorKey, state] of iteratorState.entries()) {
        if (state.__hasPolled) {
          iteratorState.delete(iteratorKey);
          state.onError(reason);
        } else {
          state.publishQueue.push({
            __type: 1,
            err: reason
          });
        }
      }
    }
    const abortController = new o2();
    abortSignal.addEventListener("abort", () => {
      abortController.abort();
      publishErrorToAllIterators(EXPLICIT_ABORT_TOKEN ||= createExplicitAbortToken());
    });
    const options = { signal: abortController.signal };
    let firstError = UNINITIALIZED;
    dataPublisher.on(
      errorChannelName,
      (err) => {
        if (firstError === UNINITIALIZED) {
          firstError = err;
          abortController.abort();
          publishErrorToAllIterators(err);
        }
      },
      options
    );
    dataPublisher.on(
      dataChannelName,
      (data) => {
        iteratorState.forEach((state, iteratorKey) => {
          if (state.__hasPolled) {
            const { onData } = state;
            iteratorState.set(iteratorKey, { __hasPolled: false, publishQueue: [] });
            onData(data);
          } else {
            state.publishQueue.push({
              __type: 0,
              data
            });
          }
        });
      },
      options
    );
    return {
      async *[Symbol.asyncIterator]() {
        if (abortSignal.aborted) {
          return;
        }
        if (firstError !== UNINITIALIZED) {
          throw firstError;
        }
        const iteratorKey = Symbol();
        iteratorState.set(iteratorKey, { __hasPolled: false, publishQueue: [] });
        try {
          while (true) {
            const state = iteratorState.get(iteratorKey);
            if (!state) {
              throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__SUBSCRIPTION_ITERATOR_STATE_MISSING);
            }
            if (state.__hasPolled) {
              throw new SolanaError(
                SOLANA_ERROR__INVARIANT_VIOLATION__SUBSCRIPTION_ITERATOR_MUST_NOT_POLL_BEFORE_RESOLVING_EXISTING_MESSAGE_PROMISE
              );
            }
            const publishQueue = state.publishQueue;
            try {
              if (publishQueue.length) {
                state.publishQueue = [];
                for (const item of publishQueue) {
                  if (item.__type === 0) {
                    yield item.data;
                  } else {
                    throw item.err;
                  }
                }
              } else {
                yield await new Promise((resolve, reject) => {
                  iteratorState.set(iteratorKey, {
                    __hasPolled: true,
                    onData: resolve,
                    onError: reject
                  });
                });
              }
            } catch (e3) {
              if (e3 === (EXPLICIT_ABORT_TOKEN ||= createExplicitAbortToken())) {
                return;
              } else {
                throw e3;
              }
            }
          }
        } finally {
          iteratorState.delete(iteratorKey);
        }
      }
    };
  }
  function getDataPublisherFromEventEmitter(eventEmitter) {
    return {
      on(channelName, subscriber, options) {
        function innerListener(ev) {
          if (ev instanceof CustomEvent) {
            const data = ev.detail;
            subscriber(data);
          } else {
            subscriber();
          }
        }
        eventEmitter.addEventListener(channelName, innerListener, options);
        return () => {
          eventEmitter.removeEventListener(channelName, innerListener);
        };
      }
    };
  }
  function demultiplexDataPublisher(publisher, sourceChannelName, messageTransformer) {
    let innerPublisherState;
    const eventTarget = new t();
    const demultiplexedDataPublisher = getDataPublisherFromEventEmitter(eventTarget);
    return {
      ...demultiplexedDataPublisher,
      on(channelName, subscriber, options) {
        if (!innerPublisherState) {
          const innerPublisherUnsubscribe = publisher.on(sourceChannelName, (sourceMessage) => {
            const transformResult = messageTransformer(sourceMessage);
            if (!transformResult) {
              return;
            }
            const [destinationChannelName, message] = transformResult;
            eventTarget.dispatchEvent(
              new CustomEvent(destinationChannelName, {
                detail: message
              })
            );
          });
          innerPublisherState = {
            dispose: innerPublisherUnsubscribe,
            numSubscribers: 0
          };
        }
        innerPublisherState.numSubscribers++;
        const unsubscribe = demultiplexedDataPublisher.on(channelName, subscriber, options);
        let isActive = true;
        function handleUnsubscribe() {
          if (!isActive) {
            return;
          }
          isActive = false;
          options?.signal.removeEventListener("abort", handleUnsubscribe);
          innerPublisherState.numSubscribers--;
          if (innerPublisherState.numSubscribers === 0) {
            innerPublisherState.dispose();
            innerPublisherState = void 0;
          }
          unsubscribe();
        }
        options?.signal.addEventListener("abort", handleUnsubscribe);
        return handleUnsubscribe;
      }
    };
  }
  var IDLE_STATE2 = Object.freeze({
    data: void 0,
    error: void 0,
    status: "idle"
  });
  function createReactiveStoreFromDataPublisherFactory({
    createDataPublisher,
    dataChannelName,
    errorChannelName
  }) {
    let currentState = IDLE_STATE2;
    let currentInnerController;
    const subscribers = /* @__PURE__ */ new Set();
    function notify() {
      subscribers.forEach((cb) => cb());
    }
    function setState(next) {
      if (currentState.status === next.status && currentState.data === next.data && currentState.error === next.error) {
        return;
      }
      currentState = next;
      notify();
    }
    function performConnect(callerSignal) {
      currentInnerController?.abort();
      if (callerSignal?.aborted) {
        setState({ data: currentState.data, error: callerSignal.reason, status: "error" });
        return;
      }
      setState({ data: currentState.data, error: currentState.error, status: "loading" });
      const innerController = new o2();
      currentInnerController = innerController;
      const signal = callerSignal ? AbortSignal.any([innerController.signal, callerSignal]) : innerController.signal;
      if (callerSignal) {
        callerSignal.addEventListener(
          "abort",
          () => {
            if (innerController.signal.aborted) return;
            setState({ data: currentState.data, error: callerSignal.reason, status: "error" });
            innerController.abort(callerSignal.reason);
          },
          { signal: innerController.signal }
        );
      }
      createDataPublisher(signal).then(
        (publisher) => {
          if (signal.aborted) return;
          publisher.on(
            dataChannelName,
            (data) => {
              setState({ data, error: void 0, status: "loaded" });
            },
            { signal }
          );
          publisher.on(
            errorChannelName,
            (err) => {
              if (currentState.status === "error") return;
              setState({ data: currentState.data, error: err, status: "error" });
              innerController.abort(err);
            },
            { signal }
          );
        },
        (err) => {
          if (signal.aborted) return;
          setState({ data: currentState.data, error: err, status: "error" });
          innerController.abort(err);
        }
      );
    }
    function performReset() {
      currentInnerController?.abort();
      currentInnerController = void 0;
      setState(IDLE_STATE2);
    }
    return {
      connect() {
        performConnect(void 0);
      },
      getState() {
        return currentState;
      },
      reset: performReset,
      subscribe(callback) {
        subscribers.add(callback);
        return () => {
          subscribers.delete(callback);
        };
      },
      withSignal(signal) {
        return {
          connect() {
            performConnect(signal);
          }
        };
      }
    };
  }

  // node_modules/@solana/rpc-spec/dist/index.browser.mjs
  function createRpc(rpcConfig) {
    return makeProxy(rpcConfig);
  }
  function makeProxy(rpcConfig) {
    return new Proxy(rpcConfig.api, {
      defineProperty() {
        return false;
      },
      deleteProperty() {
        return false;
      },
      get(target, p, receiver) {
        if (isNonRpcPropertyName(p)) {
          return getNonRpcPropertyValue(p, receiver);
        }
        return function(...rawParams) {
          const methodName = p.toString();
          const getApiPlan = Reflect.get(target, methodName, receiver);
          if (!getApiPlan) {
            throw new SolanaError(SOLANA_ERROR__RPC__API_PLAN_MISSING_FOR_RPC_METHOD, {
              method: methodName,
              params: rawParams
            });
          }
          const apiPlan = getApiPlan(...rawParams);
          return createPendingRpcRequest(rpcConfig, apiPlan);
        };
      }
    });
  }
  function createPendingRpcRequest({ transport }, plan) {
    return {
      reactiveStore() {
        return createReactiveActionStore((signal) => plan.execute({ signal, transport }));
      },
      async send(options) {
        return await plan.execute({ signal: options?.abortSignal, transport });
      }
    };
  }
  function createJsonRpcApi(config) {
    return new Proxy({}, {
      defineProperty() {
        return false;
      },
      deleteProperty() {
        return false;
      },
      get(...args) {
        const [_, p] = args;
        if (isNonRpcPropertyName(p)) {
          return getNonRpcPropertyValue(p, args[2]);
        }
        const methodName = p.toString();
        return function(...rawParams) {
          const rawRequest = Object.freeze({ methodName, params: rawParams });
          const request = config?.requestTransformer ? config?.requestTransformer(rawRequest) : rawRequest;
          return Object.freeze({
            execute: async ({ signal, transport }) => {
              const payload = createRpcMessage(request);
              const response = await transport({ payload, signal });
              if (!config?.responseTransformer) {
                return response;
              }
              return config.responseTransformer(response, request);
            }
          });
        };
      }
    });
  }
  function isJsonRpcPayload(payload) {
    if (payload == null || typeof payload !== "object" || Array.isArray(payload)) {
      return false;
    }
    return "jsonrpc" in payload && payload.jsonrpc === "2.0" && "method" in payload && typeof payload.method === "string" && "params" in payload;
  }

  // node_modules/@solana/rpc-transformers/dist/index.browser.mjs
  function applyDefaultCommitment({
    commitmentPropertyName,
    params,
    optionsObjectPositionInParams,
    overrideCommitment
  }) {
    const paramInTargetPosition = params[optionsObjectPositionInParams];
    if (
      // There's no config.
      paramInTargetPosition === void 0 || // There is a config object.
      paramInTargetPosition && typeof paramInTargetPosition === "object" && !Array.isArray(paramInTargetPosition)
    ) {
      if (
        // The config object already has a commitment set.
        paramInTargetPosition && commitmentPropertyName in paramInTargetPosition
      ) {
        if (!paramInTargetPosition[commitmentPropertyName] || paramInTargetPosition[commitmentPropertyName] === "finalized") {
          const nextParams = [...params];
          const {
            [commitmentPropertyName]: _,
            // eslint-disable-line @typescript-eslint/no-unused-vars
            ...rest
          } = paramInTargetPosition;
          if (Object.keys(rest).length > 0) {
            nextParams[optionsObjectPositionInParams] = rest;
          } else {
            if (optionsObjectPositionInParams === nextParams.length - 1) {
              nextParams.length--;
            } else {
              nextParams[optionsObjectPositionInParams] = void 0;
            }
          }
          return nextParams;
        }
      } else if (overrideCommitment !== "finalized") {
        const nextParams = [...params];
        nextParams[optionsObjectPositionInParams] = {
          ...paramInTargetPosition,
          [commitmentPropertyName]: overrideCommitment
        };
        return nextParams;
      }
    }
    return params;
  }
  function getDefaultCommitmentRequestTransformer({
    defaultCommitment,
    optionsObjectPositionByMethod
  }) {
    return (request) => {
      const { params, methodName } = request;
      if (!Array.isArray(params)) {
        return request;
      }
      const optionsObjectPositionInParams = optionsObjectPositionByMethod[methodName];
      if (optionsObjectPositionInParams == null) {
        return request;
      }
      return Object.freeze({
        methodName,
        params: applyDefaultCommitment({
          commitmentPropertyName: methodName === "sendTransaction" ? "preflightCommitment" : "commitment",
          optionsObjectPositionInParams,
          overrideCommitment: defaultCommitment,
          params
        })
      });
    };
  }
  function getIntegerOverflowNodeVisitor(onIntegerOverflow) {
    return (value, { keyPath }) => {
      if (typeof value === "bigint") {
        if (onIntegerOverflow && (value > Number.MAX_SAFE_INTEGER || value < -Number.MAX_SAFE_INTEGER)) {
          onIntegerOverflow(keyPath, value);
        }
      }
      return value;
    };
  }
  var KEYPATH_WILDCARD = {};
  function getTreeWalker(visitors) {
    return function traverse3(node, state) {
      if (Array.isArray(node)) {
        return node.map((element, ii) => {
          const nextState = {
            ...state,
            keyPath: [...state.keyPath, ii]
          };
          return traverse3(element, nextState);
        });
      } else if (typeof node === "object" && node !== null) {
        const out = {};
        for (const propName in node) {
          if (!Object.prototype.hasOwnProperty.call(node, propName)) {
            continue;
          }
          const nextState = {
            ...state,
            keyPath: [...state.keyPath, propName]
          };
          out[propName] = traverse3(node[propName], nextState);
        }
        return out;
      } else {
        return visitors.reduce((acc, visitNode) => visitNode(acc, state), node);
      }
    };
  }
  function getTreeWalkerRequestTransformer(visitors, initialState) {
    return (request) => {
      const traverse3 = getTreeWalker(visitors);
      return Object.freeze({
        ...request,
        params: traverse3(request.params, initialState)
      });
    };
  }
  function getTreeWalkerResponseTransformer(visitors, initialState) {
    return (json2) => getTreeWalker(visitors)(json2, initialState);
  }
  function getIntegerOverflowRequestTransformer(onIntegerOverflow) {
    return (request) => {
      const transformer = getTreeWalkerRequestTransformer(
        [getIntegerOverflowNodeVisitor((...args) => onIntegerOverflow(request, ...args))],
        { keyPath: [] }
      );
      return transformer(request);
    };
  }
  var OPTIONS_OBJECT_POSITION_BY_METHOD = {
    accountNotifications: 1,
    blockNotifications: 1,
    getAccountInfo: 1,
    getBalance: 1,
    getBlock: 1,
    getBlockHeight: 0,
    getBlockProduction: 0,
    getBlocks: 2,
    getBlocksWithLimit: 2,
    getEpochInfo: 0,
    getFeeForMessage: 1,
    getInflationGovernor: 0,
    getInflationReward: 1,
    getLargestAccounts: 0,
    getLatestBlockhash: 0,
    getLeaderSchedule: 1,
    getMinimumBalanceForRentExemption: 1,
    getMultipleAccounts: 1,
    getProgramAccounts: 1,
    getSignaturesForAddress: 1,
    getSlot: 0,
    getSlotLeader: 0,
    getStakeMinimumDelegation: 0,
    getSupply: 0,
    getTokenAccountBalance: 1,
    getTokenAccountsByDelegate: 2,
    getTokenAccountsByOwner: 2,
    getTokenLargestAccounts: 1,
    getTokenSupply: 1,
    getTransaction: 1,
    getTransactionCount: 0,
    getVoteAccounts: 0,
    isBlockhashValid: 1,
    logsNotifications: 1,
    programNotifications: 1,
    requestAirdrop: 2,
    sendTransaction: 1,
    signatureNotifications: 1,
    simulateTransaction: 1
  };
  function getDefaultRequestTransformerForSolanaRpc(config) {
    const handleIntegerOverflow = config?.onIntegerOverflow;
    return (request) => {
      return pipe(
        request,
        handleIntegerOverflow ? getIntegerOverflowRequestTransformer(handleIntegerOverflow) : (r) => r,
        getDefaultCommitmentRequestTransformer({
          defaultCommitment: config?.defaultCommitment,
          optionsObjectPositionByMethod: OPTIONS_OBJECT_POSITION_BY_METHOD
        })
      );
    };
  }
  function getBigIntUpcastVisitor(allowedNumericKeyPaths) {
    return function upcastNodeToBigIntIfNumber(value, { keyPath }) {
      const isInteger = typeof value === "number" && Number.isInteger(value) || typeof value === "bigint";
      if (!isInteger) return value;
      if (keyPathIsAllowedToBeNumeric(keyPath, allowedNumericKeyPaths)) {
        return Number(value);
      } else {
        return BigInt(value);
      }
    };
  }
  function keyPathIsAllowedToBeNumeric(keyPath, allowedNumericKeyPaths) {
    return allowedNumericKeyPaths.some((prohibitedKeyPath) => {
      if (prohibitedKeyPath.length !== keyPath.length) {
        return false;
      }
      for (let ii = keyPath.length - 1; ii >= 0; ii--) {
        const keyPathPart = keyPath[ii];
        const prohibitedKeyPathPart = prohibitedKeyPath[ii];
        if (prohibitedKeyPathPart !== keyPathPart && (prohibitedKeyPathPart !== KEYPATH_WILDCARD || typeof keyPathPart !== "number")) {
          return false;
        }
      }
      return true;
    });
  }
  function getBigIntUpcastResponseTransformer(allowedNumericKeyPaths) {
    return getTreeWalkerResponseTransformer([getBigIntUpcastVisitor(allowedNumericKeyPaths)], { keyPath: [] });
  }
  function getResultResponseTransformer() {
    return (json2) => json2.result;
  }
  var jsonParsedTokenAccountsConfigs = [
    // parsed Token/Token22 token account
    ["data", "parsed", "info", "tokenAmount", "decimals"],
    ["data", "parsed", "info", "tokenAmount", "uiAmount"],
    ["data", "parsed", "info", "rentExemptReserve", "decimals"],
    ["data", "parsed", "info", "rentExemptReserve", "uiAmount"],
    ["data", "parsed", "info", "delegatedAmount", "decimals"],
    ["data", "parsed", "info", "delegatedAmount", "uiAmount"],
    ["data", "parsed", "info", "extensions", KEYPATH_WILDCARD, "state", "olderTransferFee", "transferFeeBasisPoints"],
    ["data", "parsed", "info", "extensions", KEYPATH_WILDCARD, "state", "newerTransferFee", "transferFeeBasisPoints"],
    ["data", "parsed", "info", "extensions", KEYPATH_WILDCARD, "state", "preUpdateAverageRate"],
    ["data", "parsed", "info", "extensions", KEYPATH_WILDCARD, "state", "currentRate"]
  ];
  var jsonParsedAccountsConfigs = [
    ...jsonParsedTokenAccountsConfigs,
    // parsed AddressTableLookup account
    ["data", "parsed", "info", "lastExtendedSlotStartIndex"],
    // parsed Config account
    ["data", "parsed", "info", "slashPenalty"],
    ["data", "parsed", "info", "warmupCooldownRate"],
    // parsed Token/Token22 mint account
    ["data", "parsed", "info", "decimals"],
    // parsed Token/Token22 multisig account
    ["data", "parsed", "info", "numRequiredSigners"],
    ["data", "parsed", "info", "numValidSigners"],
    // parsed Stake account
    ["data", "parsed", "info", "stake", "delegation", "warmupCooldownRate"],
    // parsed Sysvar rent account
    ["data", "parsed", "info", "exemptionThreshold"],
    ["data", "parsed", "info", "burnPercent"],
    // parsed Vote account
    ["data", "parsed", "info", "blockRevenueCommissionBps"],
    ["data", "parsed", "info", "commission"],
    ["data", "parsed", "info", "inflationRewardsCommissionBps"],
    ["data", "parsed", "info", "votes", KEYPATH_WILDCARD, "confirmationCount"],
    ["data", "parsed", "info", "votes", KEYPATH_WILDCARD, "latency"]
  ];
  var innerInstructionsConfigs = [
    ["index"],
    ["instructions", KEYPATH_WILDCARD, "accounts", KEYPATH_WILDCARD],
    ["instructions", KEYPATH_WILDCARD, "programIdIndex"],
    ["instructions", KEYPATH_WILDCARD, "stackHeight"]
  ];
  var tokenBalancesConfigs = [
    ["accountIndex"],
    ["uiTokenAmount", "decimals"],
    ["uiTokenAmount", "uiAmount"]
  ];
  var messageConfig = [
    ["addressTableLookups", KEYPATH_WILDCARD, "writableIndexes", KEYPATH_WILDCARD],
    ["addressTableLookups", KEYPATH_WILDCARD, "readonlyIndexes", KEYPATH_WILDCARD],
    ["header", "numReadonlySignedAccounts"],
    ["header", "numReadonlyUnsignedAccounts"],
    ["header", "numRequiredSignatures"],
    ["instructions", KEYPATH_WILDCARD, "accounts", KEYPATH_WILDCARD],
    ["instructions", KEYPATH_WILDCARD, "programIdIndex"],
    ["instructions", KEYPATH_WILDCARD, "stackHeight"],
    ["transactionConfig", "computeUnitLimit"],
    ["transactionConfig", "heapSize"],
    ["transactionConfig", "loadedAccountsDataSizeLimit"]
  ];
  function getSimulateTransactionAllowedNumericKeypaths() {
    return [
      ["loadedAccountsDataSize"],
      ...jsonParsedAccountsConfigs.map((c) => ["accounts", KEYPATH_WILDCARD, ...c]),
      ...innerInstructionsConfigs.map((c) => ["innerInstructions", KEYPATH_WILDCARD, ...c])
    ];
  }
  function getThrowSolanaErrorResponseTransformer() {
    return (json2, request) => {
      const jsonRpcResponse = json2;
      if ("error" in jsonRpcResponse) {
        const { error } = jsonRpcResponse;
        const isSendTransactionPreflightFailure = error && typeof error === "object" && "code" in error && (error.code === -32002 || error.code === -32002n);
        if (isSendTransactionPreflightFailure && "data" in error && error.data) {
          const treeWalker = getTreeWalkerResponseTransformer(
            [getBigIntUpcastVisitor(getSimulateTransactionAllowedNumericKeypaths())],
            { keyPath: [] }
          );
          const transformedData = treeWalker(error.data, request);
          const transformedError = { ...error, data: transformedData };
          throw getSolanaErrorFromJsonRpcError(transformedError);
        }
        throw getSolanaErrorFromJsonRpcError(jsonRpcResponse.error);
      }
      return jsonRpcResponse;
    };
  }
  function getDefaultResponseTransformerForSolanaRpc(config) {
    return (response, request) => {
      const methodName = request.methodName;
      const keyPaths = config?.allowedNumericKeyPaths && methodName ? config.allowedNumericKeyPaths[methodName] : void 0;
      return pipe(
        response,
        (r) => getThrowSolanaErrorResponseTransformer()(r, request),
        (r) => getResultResponseTransformer()(r, request),
        (r) => getBigIntUpcastResponseTransformer(keyPaths ?? [])(r, request)
      );
    };
  }
  function toAllowedNumericMethodName(methodName) {
    if (methodName.endsWith("Subscribe")) {
      return `${methodName.slice(0, -"Subscribe".length)}Notifications`;
    }
    if (methodName.endsWith("Notification") && !methodName.endsWith("Notifications")) {
      return `${methodName}s`;
    }
    return methodName;
  }
  function getDefaultResponseTransformerForSolanaRpcSubscriptions(config) {
    return (response, request) => {
      const methodName = toAllowedNumericMethodName(request.methodName);
      const keyPaths = config?.allowedNumericKeyPaths && methodName ? config.allowedNumericKeyPaths[methodName] : void 0;
      return pipe(response, (r) => getBigIntUpcastResponseTransformer(keyPaths ?? [])(r, request));
    };
  }

  // node_modules/@solana/rpc-api/dist/index.browser.mjs
  function createSolanaRpcApi(config) {
    return createJsonRpcApi({
      requestTransformer: getDefaultRequestTransformerForSolanaRpc(config),
      responseTransformer: getDefaultResponseTransformerForSolanaRpc({
        allowedNumericKeyPaths: getAllowedNumericKeypaths()
      })
    });
  }
  var memoizedKeypaths;
  function getAllowedNumericKeypaths() {
    if (!memoizedKeypaths) {
      memoizedKeypaths = {
        getAccountInfo: jsonParsedAccountsConfigs.map((c) => ["value", ...c]),
        getAgGenesisCert: [
          ["block", "blockId", KEYPATH_WILDCARD],
          ["signature", "bitmap", KEYPATH_WILDCARD],
          ["signature", "signature", KEYPATH_WILDCARD]
        ],
        getBlock: [
          ...tokenBalancesConfigs.flatMap((c) => [
            ["transactions", KEYPATH_WILDCARD, "meta", "preTokenBalances", KEYPATH_WILDCARD, ...c],
            ["transactions", KEYPATH_WILDCARD, "meta", "postTokenBalances", KEYPATH_WILDCARD, ...c]
          ]),
          ["transactions", KEYPATH_WILDCARD, "meta", "rewards", KEYPATH_WILDCARD, "commission"],
          ...innerInstructionsConfigs.map((c) => [
            "transactions",
            KEYPATH_WILDCARD,
            "meta",
            "innerInstructions",
            KEYPATH_WILDCARD,
            ...c
          ]),
          ...messageConfig.map((c) => ["transactions", KEYPATH_WILDCARD, "transaction", "message", ...c]),
          ["transactions", KEYPATH_WILDCARD, "version"],
          ["rewards", KEYPATH_WILDCARD, "commission"]
        ],
        getClusterNodes: [
          [KEYPATH_WILDCARD, "featureSet"],
          [KEYPATH_WILDCARD, "shredVersion"]
        ],
        getInflationGovernor: [["initial"], ["foundation"], ["foundationTerm"], ["taper"], ["terminal"]],
        getInflationRate: [["foundation"], ["total"], ["validator"]],
        getInflationReward: [[KEYPATH_WILDCARD, "commission"]],
        getMultipleAccounts: jsonParsedAccountsConfigs.map((c) => ["value", KEYPATH_WILDCARD, ...c]),
        getProgramAccounts: jsonParsedAccountsConfigs.flatMap((c) => [
          ["value", KEYPATH_WILDCARD, "account", ...c],
          [KEYPATH_WILDCARD, "account", ...c]
        ]),
        getRecentPerformanceSamples: [[KEYPATH_WILDCARD, "samplePeriodSecs"]],
        getSignaturesForAddress: [[KEYPATH_WILDCARD, "transactionIndex"]],
        getTokenAccountBalance: [
          ["value", "decimals"],
          ["value", "uiAmount"]
        ],
        getTokenAccountsByDelegate: jsonParsedTokenAccountsConfigs.map((c) => [
          "value",
          KEYPATH_WILDCARD,
          "account",
          ...c
        ]),
        getTokenAccountsByOwner: jsonParsedTokenAccountsConfigs.map((c) => [
          "value",
          KEYPATH_WILDCARD,
          "account",
          ...c
        ]),
        getTokenLargestAccounts: [
          ["value", KEYPATH_WILDCARD, "decimals"],
          ["value", KEYPATH_WILDCARD, "uiAmount"]
        ],
        getTokenSupply: [
          ["value", "decimals"],
          ["value", "uiAmount"]
        ],
        getTransaction: [
          ...tokenBalancesConfigs.flatMap((c) => [
            ["meta", "preTokenBalances", KEYPATH_WILDCARD, ...c],
            ["meta", "postTokenBalances", KEYPATH_WILDCARD, ...c]
          ]),
          ["meta", "rewards", KEYPATH_WILDCARD, "commission"],
          ...innerInstructionsConfigs.map((c) => ["meta", "innerInstructions", KEYPATH_WILDCARD, ...c]),
          ...messageConfig.map((c) => ["transaction", "message", ...c]),
          ["version"]
        ],
        getTransactionsForAddress: [
          ["data", KEYPATH_WILDCARD, "transactionIndex"],
          ...tokenBalancesConfigs.flatMap((c) => [
            ["data", KEYPATH_WILDCARD, "meta", "preTokenBalances", KEYPATH_WILDCARD, ...c],
            ["data", KEYPATH_WILDCARD, "meta", "postTokenBalances", KEYPATH_WILDCARD, ...c]
          ]),
          ["data", KEYPATH_WILDCARD, "meta", "rewards", KEYPATH_WILDCARD, "commission"],
          ...innerInstructionsConfigs.map((c) => [
            "data",
            KEYPATH_WILDCARD,
            "meta",
            "innerInstructions",
            KEYPATH_WILDCARD,
            ...c
          ]),
          ...messageConfig.map((c) => ["data", KEYPATH_WILDCARD, "transaction", "message", ...c]),
          ["data", KEYPATH_WILDCARD, "version"]
        ],
        getVersion: [["feature-set"]],
        getVoteAccounts: [
          ["current", KEYPATH_WILDCARD, "commission"],
          ["current", KEYPATH_WILDCARD, "inflationRewardsCommissionBps"],
          ["delinquent", KEYPATH_WILDCARD, "commission"],
          ["delinquent", KEYPATH_WILDCARD, "inflationRewardsCommissionBps"]
        ],
        simulateTransaction: [
          ["value", "loadedAccountsDataSize"],
          ...jsonParsedAccountsConfigs.map((c) => ["value", "accounts", KEYPATH_WILDCARD, ...c]),
          ...innerInstructionsConfigs.map((c) => ["value", "innerInstructions", KEYPATH_WILDCARD, ...c]),
          ...tokenBalancesConfigs.flatMap((c) => [
            ["value", "preTokenBalances", KEYPATH_WILDCARD, ...c],
            ["value", "postTokenBalances", KEYPATH_WILDCARD, ...c]
          ])
        ]
      };
    }
    return memoizedKeypaths;
  }

  // node_modules/@solana/rpc-transport-http/dist/index.browser.mjs
  var DISALLOWED_HEADERS = {
    accept: true,
    "content-length": true,
    "content-type": true
  };
  var FORBIDDEN_HEADERS = /* @__PURE__ */ Object.assign(
    {
      "accept-charset": true,
      "access-control-request-headers": true,
      "access-control-request-method": true,
      connection: true,
      "content-length": true,
      cookie: true,
      date: true,
      dnt: true,
      expect: true,
      host: true,
      "keep-alive": true,
      "permissions-policy": true,
      // Prefix matching is implemented in code, below.
      // 'proxy-': true,
      // 'sec-': true,
      referer: true,
      te: true,
      trailer: true,
      "transfer-encoding": true,
      upgrade: true,
      via: true
    },
    { "accept-encoding": true },
    { origin: true }
  );
  function assertIsAllowedHttpRequestHeaders(headers) {
    const badHeaders = Object.keys(headers).filter((headerName) => {
      const lowercaseHeaderName = headerName.toLowerCase();
      return DISALLOWED_HEADERS[headerName.toLowerCase()] === true || FORBIDDEN_HEADERS[headerName.toLowerCase()] === true || lowercaseHeaderName.startsWith("proxy-") || lowercaseHeaderName.startsWith("sec-");
    });
    if (badHeaders.length > 0) {
      throw new SolanaError(SOLANA_ERROR__RPC__TRANSPORT_HTTP_HEADER_FORBIDDEN, {
        headers: badHeaders
      });
    }
  }
  function normalizeHeaders(headers) {
    const out = {};
    for (const headerName in headers) {
      out[headerName.toLowerCase()] = headers[headerName];
    }
    return out;
  }
  var didWarnDispatcherWasSuppliedInNonNodeEnvironment = false;
  function warnDispatcherWasSuppliedInNonNodeEnvironment() {
    if (didWarnDispatcherWasSuppliedInNonNodeEnvironment) {
      return;
    }
    didWarnDispatcherWasSuppliedInNonNodeEnvironment = true;
    console.warn(
      "You have supplied a `Dispatcher` to `createHttpTransport()`. It has been ignored because Undici dispatchers only work in Node environments. To eliminate this warning, omit the `dispatcher_NODE_ONLY` property from your config when running in a non-Node environment."
    );
  }
  function createHttpTransport(config) {
    if ("dispatcher_NODE_ONLY" in config) {
      warnDispatcherWasSuppliedInNonNodeEnvironment();
    }
    const { fromJson, headers, toJson, url } = config;
    if (headers) {
      assertIsAllowedHttpRequestHeaders(headers);
    }
    let dispatcherConfig;
    const customHeaders = headers && normalizeHeaders(headers);
    return async function makeHttpRequest({
      payload,
      signal
    }) {
      const body = toJson ? toJson(payload) : JSON.stringify(payload);
      const requestInfo = {
        ...dispatcherConfig,
        body,
        headers: {
          ...customHeaders,
          // Keep these headers lowercase so they will override any user-supplied headers above.
          accept: "application/json",
          "content-type": "application/json; charset=utf-8"
        },
        method: "POST",
        signal
      };
      const response = await fetch(url, requestInfo);
      if (!response.ok) {
        throw new SolanaError(SOLANA_ERROR__RPC__TRANSPORT_HTTP_ERROR, {
          headers: response.headers,
          message: response.statusText,
          statusCode: response.status
        });
      }
      if (fromJson) {
        return fromJson(await response.text(), payload);
      }
      return await response.json();
    };
  }
  var SOLANA_RPC_METHODS = [
    "getAccountInfo",
    "getAgGenesisCert",
    "getBalance",
    "getBlock",
    "getBlockCommitment",
    "getBlockHeight",
    "getBlockProduction",
    "getBlocks",
    "getBlocksWithLimit",
    "getBlockTime",
    "getClusterNodes",
    "getEpochInfo",
    "getEpochSchedule",
    "getFeeForMessage",
    "getFirstAvailableBlock",
    "getGenesisHash",
    "getHealth",
    "getHighestSnapshotSlot",
    "getIdentity",
    "getInflationGovernor",
    "getInflationRate",
    "getInflationReward",
    "getLargestAccounts",
    "getLatestBlockhash",
    "getLeaderSchedule",
    "getMaxRetransmitSlot",
    "getMaxShredInsertSlot",
    "getMinimumBalanceForRentExemption",
    "getMultipleAccounts",
    "getProgramAccounts",
    "getRecentPerformanceSamples",
    "getRecentPrioritizationFees",
    "getSignaturesForAddress",
    "getSignatureStatuses",
    "getSlot",
    "getSlotLeader",
    "getSlotLeaders",
    "getStakeMinimumDelegation",
    "getSupply",
    "getTokenAccountBalance",
    "getTokenAccountsByDelegate",
    "getTokenAccountsByOwner",
    "getTokenLargestAccounts",
    "getTokenSupply",
    "getTransaction",
    "getTransactionCount",
    "getTransactionsForAddress",
    "getVersion",
    "getVoteAccounts",
    "index",
    "isBlockhashValid",
    "minimumLedgerSlot",
    "requestAirdrop",
    "sendTransaction",
    "simulateTransaction"
  ];
  function isSolanaRequest(payload) {
    return isJsonRpcPayload(payload) && SOLANA_RPC_METHODS.includes(payload.method);
  }
  function createHttpTransportForSolanaRpc(config) {
    return createHttpTransport({
      ...config,
      fromJson: (rawResponse, payload) => isSolanaRequest(payload) ? parseJsonWithBigInts(rawResponse) : JSON.parse(rawResponse),
      toJson: (payload) => isSolanaRequest(payload) ? stringifyJsonWithBigInts(payload) : JSON.stringify(payload)
    });
  }

  // node_modules/@solana/fast-stable-stringify/dist/index.browser.mjs
  var objToString = Object.prototype.toString;
  var objKeys = Object.keys || function(obj) {
    const keys = [];
    for (const name in obj) {
      keys.push(name);
    }
    return keys;
  };
  function stringify(val, isArrayProp) {
    let i, max, str, keys, key, propVal, toStr;
    if (val === true) {
      return "true";
    }
    if (val === false) {
      return "false";
    }
    switch (typeof val) {
      case "object":
        if (val === null) {
          return null;
        } else if ("toJSON" in val && typeof val.toJSON === "function") {
          return stringify(val.toJSON(), isArrayProp);
        } else {
          toStr = objToString.call(val);
          if (toStr === "[object Array]") {
            str = "[";
            max = val.length - 1;
            for (i = 0; i < max; i++) {
              str += stringify(val[i], true) + ",";
            }
            if (max > -1) {
              str += stringify(val[i], true);
            }
            return str + "]";
          } else if (toStr === "[object Object]") {
            keys = objKeys(val).sort();
            max = keys.length;
            str = "";
            i = 0;
            while (i < max) {
              key = keys[i];
              propVal = stringify(val[key], false);
              if (propVal !== void 0) {
                if (str) {
                  str += ",";
                }
                str += JSON.stringify(key) + ":" + propVal;
              }
              i++;
            }
            return "{" + str + "}";
          } else {
            return JSON.stringify(val);
          }
        }
      case "function":
      case "undefined":
        return isArrayProp ? null : void 0;
      case "bigint":
        return `${val.toString()}n`;
      case "string":
        return JSON.stringify(val);
      default:
        return isFinite(val) ? val : null;
    }
  }
  function index_default(val) {
    const returnVal = stringify(val, false);
    if (returnVal !== void 0) {
      return "" + returnVal;
    }
  }

  // node_modules/@solana/rpc/dist/index.browser.mjs
  function createSolanaJsonRpcIntegerOverflowError(methodName, keyPath, value) {
    let argumentLabel = "";
    if (typeof keyPath[0] === "number") {
      const argPosition = keyPath[0] + 1;
      const lastDigit = argPosition % 10;
      const lastTwoDigits = argPosition % 100;
      if (lastDigit == 1 && lastTwoDigits != 11) {
        argumentLabel = argPosition + "st";
      } else if (lastDigit == 2 && lastTwoDigits != 12) {
        argumentLabel = argPosition + "nd";
      } else if (lastDigit == 3 && lastTwoDigits != 13) {
        argumentLabel = argPosition + "rd";
      } else {
        argumentLabel = argPosition + "th";
      }
    } else {
      argumentLabel = `\`${keyPath[0].toString()}\``;
    }
    const path = keyPath.length > 1 ? keyPath.slice(1).map((pathPart) => typeof pathPart === "number" ? `[${pathPart}]` : pathPart).join(".") : void 0;
    const error = new SolanaError(SOLANA_ERROR__RPC__INTEGER_OVERFLOW, {
      argumentLabel,
      keyPath,
      methodName,
      optionalPathLabel: path ? ` at path \`${path}\`` : "",
      value,
      ...path !== void 0 ? { path } : void 0
    });
    safeCaptureStackTrace(error, createSolanaJsonRpcIntegerOverflowError);
    return error;
  }
  var DEFAULT_RPC_CONFIG = {
    defaultCommitment: "confirmed",
    onIntegerOverflow(request, keyPath, value) {
      throw createSolanaJsonRpcIntegerOverflowError(request.methodName, keyPath, value);
    }
  };
  var o3 = globalThis.AbortController;
  var EXPLICIT_ABORT_TOKEN2;
  function createExplicitAbortToken2() {
    return true ? {
      EXPLICIT_ABORT_TOKEN: "This object is thrown from the request that underlies a series of coalesced requests when the last request in that series aborts"
    } : {};
  }
  function getRpcTransportWithRequestCoalescing(transport, getDeduplicationKey) {
    let coalescedRequestsByDeduplicationKey;
    return async function makeCoalescedHttpRequest(request) {
      const { payload, signal } = request;
      const deduplicationKey = getDeduplicationKey(payload);
      if (deduplicationKey === void 0) {
        return await transport(request);
      }
      if (!coalescedRequestsByDeduplicationKey) {
        queueMicrotask(() => {
          coalescedRequestsByDeduplicationKey = void 0;
        });
        coalescedRequestsByDeduplicationKey = {};
      }
      if (coalescedRequestsByDeduplicationKey[deduplicationKey] == null) {
        const abortController = new o3();
        const responsePromise = (async () => {
          try {
            return await transport({
              ...request,
              signal: abortController.signal
            });
          } catch (e3) {
            if (e3 === (EXPLICIT_ABORT_TOKEN2 ||= createExplicitAbortToken2())) {
              return;
            }
            throw e3;
          }
        })();
        coalescedRequestsByDeduplicationKey[deduplicationKey] = {
          abortController,
          numConsumers: 0,
          responsePromise
        };
      }
      const coalescedRequest = coalescedRequestsByDeduplicationKey[deduplicationKey];
      coalescedRequest.numConsumers++;
      if (signal) {
        const responsePromise = coalescedRequest.responsePromise;
        return await new Promise((resolve, reject) => {
          const handleAbort = () => {
            signal.removeEventListener("abort", handleAbort);
            coalescedRequest.numConsumers -= 1;
            queueMicrotask(() => {
              if (coalescedRequest.numConsumers === 0) {
                const abortController = coalescedRequest.abortController;
                abortController.abort(EXPLICIT_ABORT_TOKEN2 ||= createExplicitAbortToken2());
              }
            });
            reject(signal.reason);
          };
          signal.addEventListener("abort", handleAbort);
          responsePromise.then(resolve).catch(reject).finally(() => {
            signal.removeEventListener("abort", handleAbort);
          });
        });
      } else {
        return await coalescedRequest.responsePromise;
      }
    };
  }
  function getSolanaRpcPayloadDeduplicationKey(payload) {
    return isJsonRpcPayload(payload) ? index_default([payload.method, payload.params]) : void 0;
  }
  function normalizeHeaders2(headers) {
    const out = {};
    for (const headerName in headers) {
      out[headerName.toLowerCase()] = headers[headerName];
    }
    return out;
  }
  function createDefaultRpcTransport(config) {
    return pipe(
      createHttpTransportForSolanaRpc({
        ...config,
        headers: {
          ...false,
          ...config.headers ? normalizeHeaders2(config.headers) : void 0,
          ...{
            // Keep these headers lowercase so they will override any user-supplied headers above.
            "solana-client": `js/${"8.6.0"}`
          }
        }
      }),
      (transport) => getRpcTransportWithRequestCoalescing(transport, getSolanaRpcPayloadDeduplicationKey)
    );
  }
  function createSolanaRpc(clusterUrl, config) {
    return createSolanaRpcFromTransport(createDefaultRpcTransport({ url: clusterUrl, ...config }));
  }
  function createSolanaRpcFromTransport(transport) {
    return createRpc({
      api: createSolanaRpcApi(DEFAULT_RPC_CONFIG),
      transport
    });
  }

  // node_modules/@solana/rpc-subscriptions-spec/dist/index.browser.mjs
  function createSubscriptionRpc(rpcConfig) {
    return new Proxy(rpcConfig.api, {
      defineProperty() {
        return false;
      },
      deleteProperty() {
        return false;
      },
      get(target, p, receiver) {
        if (isNonRpcPropertyName(p)) {
          return getNonRpcPropertyValue(p, receiver);
        }
        return function(...rawParams) {
          const notificationName = p.toString();
          const createRpcSubscriptionPlan = Reflect.get(target, notificationName, receiver);
          if (!createRpcSubscriptionPlan) {
            throw new SolanaError(SOLANA_ERROR__RPC_SUBSCRIPTIONS__CANNOT_CREATE_SUBSCRIPTION_PLAN, {
              notificationName
            });
          }
          const subscriptionPlan = createRpcSubscriptionPlan(...rawParams);
          return createPendingRpcSubscription(rpcConfig.transport, subscriptionPlan);
        };
      }
    });
  }
  function createPendingRpcSubscription(transport, subscriptionsPlan) {
    return {
      reactiveStore() {
        return createReactiveStoreFromDataPublisherFactory({
          createDataPublisher(signal) {
            return transport({ signal, ...subscriptionsPlan });
          },
          dataChannelName: "notification",
          errorChannelName: "error"
        });
      },
      async subscribe({ abortSignal }) {
        const notificationsDataPublisher = await transport({
          signal: abortSignal,
          ...subscriptionsPlan
        });
        return createAsyncIterableFromDataPublisher({
          abortSignal,
          dataChannelName: "notification",
          dataPublisher: notificationsDataPublisher,
          errorChannelName: "error"
        });
      }
    };
  }
  function createRpcSubscriptionsApi(config) {
    return new Proxy({}, {
      defineProperty() {
        return false;
      },
      deleteProperty() {
        return false;
      },
      get(...args) {
        const [_, p] = args;
        if (isNonRpcPropertyName(p)) {
          return getNonRpcPropertyValue(p, args[2]);
        }
        const methodName = p.toString();
        return function(...params) {
          const rawRequest = { methodName, params };
          const request = config.requestTransformer ? config.requestTransformer(rawRequest) : rawRequest;
          return {
            execute(planConfig) {
              return config.planExecutor({ ...planConfig, request });
            },
            request
          };
        };
      }
    });
  }
  function transformChannelInboundMessages(channel, transform) {
    return Object.freeze({
      ...channel,
      on(type, subscriber, options) {
        if (type !== "message") {
          return channel.on(
            type,
            subscriber,
            options
          );
        }
        return channel.on(
          "message",
          (message) => subscriber(transform(message)),
          options
        );
      }
    });
  }
  function transformChannelOutboundMessages(channel, transform) {
    return Object.freeze({
      ...channel,
      send: (message) => channel.send(transform(message))
    });
  }
  var o4 = globalThis.AbortController;
  function getApiMethodNameFromNotificationMethod(notificationMethod) {
    if (notificationMethod.endsWith("Notification") && !notificationMethod.endsWith("Notifications")) {
      return `${notificationMethod}s`;
    }
    return notificationMethod;
  }
  var subscriberCountBySubscriptionIdByChannel = /* @__PURE__ */ new WeakMap();
  function decrementSubscriberCountAndReturnNewCount(channel, subscriptionId) {
    return augmentSubscriberCountAndReturnNewCount(-1, channel, subscriptionId);
  }
  function incrementSubscriberCount(channel, subscriptionId) {
    augmentSubscriberCountAndReturnNewCount(1, channel, subscriptionId);
  }
  function getSubscriberCountBySubscriptionIdForChannel(channel) {
    let subscriberCountBySubscriptionId = subscriberCountBySubscriptionIdByChannel.get(channel);
    if (!subscriberCountBySubscriptionId) {
      subscriberCountBySubscriptionIdByChannel.set(channel, subscriberCountBySubscriptionId = {});
    }
    return subscriberCountBySubscriptionId;
  }
  function augmentSubscriberCountAndReturnNewCount(amount, channel, subscriptionId) {
    if (subscriptionId === void 0) {
      return;
    }
    const subscriberCountBySubscriptionId = getSubscriberCountBySubscriptionIdForChannel(channel);
    if (!subscriberCountBySubscriptionId[subscriptionId] && amount > 0) {
      subscriberCountBySubscriptionId[subscriptionId] = 0;
    }
    const newCount = amount + subscriberCountBySubscriptionId[subscriptionId];
    if (newCount <= 0) {
      delete subscriberCountBySubscriptionId[subscriptionId];
    } else {
      subscriberCountBySubscriptionId[subscriptionId] = newCount;
    }
    return newCount;
  }
  var cache = /* @__PURE__ */ new WeakMap();
  function getMemoizedDemultiplexedNotificationPublisherFromChannelAndResponseTransformer(channel, subscribeRequest, responseTransformer) {
    let publisherByResponseTransformer = cache.get(channel);
    if (!publisherByResponseTransformer) {
      cache.set(channel, publisherByResponseTransformer = /* @__PURE__ */ new WeakMap());
    }
    const responseTransformerKey = responseTransformer ?? channel;
    let publisher = publisherByResponseTransformer.get(responseTransformerKey);
    if (!publisher) {
      publisherByResponseTransformer.set(
        responseTransformerKey,
        publisher = demultiplexDataPublisher(channel, "message", (rawMessage) => {
          const message = rawMessage;
          if (!("method" in message)) {
            return;
          }
          const transformedNotification = responseTransformer ? responseTransformer(message.params.result, {
            methodName: getApiMethodNameFromNotificationMethod(message.method),
            params: subscribeRequest.params
          }) : message.params.result;
          return [`notification:${message.params.subscription}`, transformedNotification];
        })
      );
    }
    return publisher;
  }
  async function executeRpcPubSubSubscriptionPlan({
    channel,
    responseTransformer,
    signal,
    subscribeRequest,
    unsubscribeMethodName
  }) {
    let subscriptionId;
    channel.on(
      "error",
      () => {
        subscriptionId = void 0;
        subscriberCountBySubscriptionIdByChannel.delete(channel);
      },
      { signal }
    );
    const abortPromise = new Promise((_, reject) => {
      function handleAbort() {
        if (decrementSubscriberCountAndReturnNewCount(channel, subscriptionId) === 0) {
          const unsubscribePayload = createRpcMessage({
            methodName: unsubscribeMethodName,
            params: [subscriptionId]
          });
          subscriptionId = void 0;
          channel.send(unsubscribePayload).catch(() => {
          });
        }
        reject(this.reason);
      }
      if (signal.aborted) {
        handleAbort.call(signal);
      } else {
        signal.addEventListener("abort", handleAbort);
      }
    });
    const subscribePayload = createRpcMessage(subscribeRequest);
    await channel.send(subscribePayload);
    const subscriptionIdPromise = new Promise((resolve, reject) => {
      const abortController = new o4();
      signal.addEventListener("abort", abortController.abort.bind(abortController));
      const options = { signal: abortController.signal };
      channel.on(
        "error",
        (err) => {
          abortController.abort();
          reject(err);
        },
        options
      );
      channel.on(
        "message",
        (message) => {
          if (message && typeof message === "object" && "id" in message && message.id === subscribePayload.id) {
            abortController.abort();
            if ("error" in message) {
              reject(getSolanaErrorFromJsonRpcError(message.error));
            } else {
              resolve(message.result);
            }
          }
        },
        options
      );
    });
    subscriptionId = await safeRace([abortPromise, subscriptionIdPromise]);
    if (subscriptionId == null) {
      throw new SolanaError(SOLANA_ERROR__RPC_SUBSCRIPTIONS__EXPECTED_SERVER_SUBSCRIPTION_ID);
    }
    incrementSubscriberCount(channel, subscriptionId);
    const notificationPublisher = getMemoizedDemultiplexedNotificationPublisherFromChannelAndResponseTransformer(
      channel,
      subscribeRequest,
      responseTransformer
    );
    const notificationKey = `notification:${subscriptionId}`;
    return {
      on(type, listener, options) {
        switch (type) {
          case "notification":
            return notificationPublisher.on(
              notificationKey,
              listener,
              options
            );
          case "error":
            return channel.on(
              "error",
              listener,
              options
            );
          default:
            throw new SolanaError(SOLANA_ERROR__INVARIANT_VIOLATION__DATA_PUBLISHER_CHANNEL_UNIMPLEMENTED, {
              channelName: type,
              supportedChannelNames: ["notification", "error"]
            });
        }
      }
    };
  }

  // node_modules/@solana/rpc-subscriptions-api/dist/index.browser.mjs
  function createSolanaRpcSubscriptionsApi_INTERNAL(config) {
    const requestTransformer = getDefaultRequestTransformerForSolanaRpc(config);
    const responseTransformer = getDefaultResponseTransformerForSolanaRpcSubscriptions({
      allowedNumericKeyPaths: getAllowedNumericKeypaths2()
    });
    return createRpcSubscriptionsApi({
      planExecutor({ request, ...rest }) {
        return executeRpcPubSubSubscriptionPlan({
          ...rest,
          responseTransformer,
          subscribeRequest: { ...request, methodName: request.methodName.replace(/Notifications$/, "Subscribe") },
          unsubscribeMethodName: request.methodName.replace(/Notifications$/, "Unsubscribe")
        });
      },
      requestTransformer
    });
  }
  function createSolanaRpcSubscriptionsApi(config) {
    return createSolanaRpcSubscriptionsApi_INTERNAL(config);
  }
  var memoizedKeypaths2;
  function getAllowedNumericKeypaths2() {
    if (!memoizedKeypaths2) {
      memoizedKeypaths2 = {
        accountNotifications: jsonParsedAccountsConfigs.map((c) => ["value", ...c]),
        blockNotifications: [
          ...tokenBalancesConfigs.flatMap((c) => [
            [
              "value",
              "block",
              "transactions",
              KEYPATH_WILDCARD,
              "meta",
              "preTokenBalances",
              KEYPATH_WILDCARD,
              ...c
            ],
            [
              "value",
              "block",
              "transactions",
              KEYPATH_WILDCARD,
              "meta",
              "postTokenBalances",
              KEYPATH_WILDCARD,
              ...c
            ]
          ]),
          ["value", "block", "transactions", KEYPATH_WILDCARD, "meta", "rewards", KEYPATH_WILDCARD, "commission"],
          ...innerInstructionsConfigs.map((c) => [
            "value",
            "block",
            "transactions",
            KEYPATH_WILDCARD,
            "meta",
            "innerInstructions",
            KEYPATH_WILDCARD,
            ...c
          ]),
          ...messageConfig.map(
            (c) => ["value", "block", "transactions", KEYPATH_WILDCARD, "transaction", "message", ...c]
          ),
          ["value", "block", "transactions", KEYPATH_WILDCARD, "version"],
          ["value", "block", "rewards", KEYPATH_WILDCARD, "commission"]
        ],
        programNotifications: jsonParsedAccountsConfigs.flatMap((c) => [
          ["value", KEYPATH_WILDCARD, "account", ...c],
          [KEYPATH_WILDCARD, "account", ...c]
        ])
      };
    }
    return memoizedKeypaths2;
  }

  // node_modules/@solana/rpc-subscriptions-channel-websocket/dist/index.browser.mjs
  var t2 = globalThis.EventTarget;
  var e2 = globalThis.WebSocket;
  var NORMAL_CLOSURE_CODE = 1e3;
  function createWebSocketChannel({
    sendBufferHighWatermark,
    signal,
    url
  }) {
    if (signal.aborted) {
      return Promise.reject(signal.reason);
    }
    let bufferDrainWatcher;
    let hasConnected = false;
    const listenerRemovers = /* @__PURE__ */ new Set();
    function cleanupListeners() {
      listenerRemovers.forEach((r) => {
        r();
      });
      listenerRemovers.clear();
    }
    function handleAbort() {
      cleanupListeners();
      if (!hasConnected) {
        rejectOpen(signal.reason);
      }
      if (webSocket.readyState !== e2.CLOSED && webSocket.readyState !== e2.CLOSING) {
        webSocket.close(NORMAL_CLOSURE_CODE);
      }
    }
    function handleClose(ev) {
      cleanupListeners();
      bufferDrainWatcher?.onCancel();
      signal.removeEventListener("abort", handleAbort);
      webSocket.removeEventListener("close", handleClose);
      webSocket.removeEventListener("error", handleError);
      webSocket.removeEventListener("message", handleMessage);
      webSocket.removeEventListener("open", handleOpen);
      if (!signal.aborted && !(ev.wasClean && ev.code === NORMAL_CLOSURE_CODE)) {
        eventTarget.dispatchEvent(
          new CustomEvent("error", {
            detail: new SolanaError(SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CONNECTION_CLOSED, {
              cause: ev
            })
          })
        );
      }
    }
    function handleError(ev) {
      if (signal.aborted) {
        return;
      }
      if (!hasConnected) {
        const failedToConnectError = new SolanaError(SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_FAILED_TO_CONNECT, {
          errorEvent: ev
        });
        rejectOpen(failedToConnectError);
        eventTarget.dispatchEvent(
          new CustomEvent("error", {
            detail: failedToConnectError
          })
        );
      }
    }
    function handleMessage(ev) {
      if (signal.aborted) {
        return;
      }
      eventTarget.dispatchEvent(new CustomEvent("message", { detail: ev.data }));
    }
    const eventTarget = new t2();
    const dataPublisher = getDataPublisherFromEventEmitter(eventTarget);
    function handleOpen() {
      hasConnected = true;
      resolveOpen({
        ...dataPublisher,
        async send(message) {
          if (webSocket.readyState !== e2.OPEN) {
            throw new SolanaError(SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CONNECTION_CLOSED);
          }
          if (!bufferDrainWatcher && webSocket.bufferedAmount > sendBufferHighWatermark) {
            let onCancel;
            const promise = new Promise((resolve, reject) => {
              const intervalId = setInterval(() => {
                if (webSocket.readyState !== e2.OPEN || !(webSocket.bufferedAmount > sendBufferHighWatermark)) {
                  clearInterval(intervalId);
                  bufferDrainWatcher = void 0;
                  resolve();
                }
              }, 16);
              onCancel = () => {
                bufferDrainWatcher = void 0;
                clearInterval(intervalId);
                reject(
                  new SolanaError(
                    SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CLOSED_BEFORE_MESSAGE_BUFFERED
                  )
                );
              };
            });
            bufferDrainWatcher = {
              onCancel,
              promise
            };
          }
          if (bufferDrainWatcher) {
            if (ArrayBuffer.isView(message) && !(message instanceof DataView)) {
              const TypedArrayConstructor = message.constructor;
              message = new TypedArrayConstructor(message);
            }
            await bufferDrainWatcher.promise;
          }
          webSocket.send(message);
        }
      });
    }
    const webSocket = new e2(url);
    signal.addEventListener("abort", handleAbort);
    webSocket.addEventListener("close", handleClose);
    webSocket.addEventListener("error", handleError);
    webSocket.addEventListener("message", handleMessage);
    webSocket.addEventListener("open", handleOpen);
    let rejectOpen;
    let resolveOpen;
    return new Promise((resolve, reject) => {
      rejectOpen = reject;
      resolveOpen = resolve;
    });
  }

  // node_modules/@solana/rpc-subscriptions/dist/index.browser.mjs
  function createSolanaJsonRpcIntegerOverflowError2(methodName, keyPath, value) {
    let argumentLabel = "";
    if (typeof keyPath[0] === "number") {
      const argPosition = keyPath[0] + 1;
      const lastDigit = argPosition % 10;
      const lastTwoDigits = argPosition % 100;
      if (lastDigit == 1 && lastTwoDigits != 11) {
        argumentLabel = argPosition + "st";
      } else if (lastDigit == 2 && lastTwoDigits != 12) {
        argumentLabel = argPosition + "nd";
      } else if (lastDigit == 3 && lastTwoDigits != 13) {
        argumentLabel = argPosition + "rd";
      } else {
        argumentLabel = argPosition + "th";
      }
    } else {
      argumentLabel = `\`${keyPath[0].toString()}\``;
    }
    const path = keyPath.length > 1 ? keyPath.slice(1).map((pathPart) => typeof pathPart === "number" ? `[${pathPart}]` : pathPart).join(".") : void 0;
    const error = new SolanaError(SOLANA_ERROR__RPC__INTEGER_OVERFLOW, {
      argumentLabel,
      keyPath,
      methodName,
      optionalPathLabel: path ? ` at path \`${path}\`` : "",
      value,
      ...path !== void 0 ? { path } : void 0
    });
    safeCaptureStackTrace(error, createSolanaJsonRpcIntegerOverflowError2);
    return error;
  }
  var DEFAULT_RPC_SUBSCRIPTIONS_CONFIG = {
    defaultCommitment: "confirmed",
    onIntegerOverflow(request, keyPath, value) {
      throw createSolanaJsonRpcIntegerOverflowError2(request.methodName, keyPath, value);
    }
  };
  var o5 = globalThis.AbortController;
  var PING_PAYLOAD = {
    jsonrpc: "2.0",
    method: "ping"
  };
  function getRpcSubscriptionsChannelWithAutoping({
    abortSignal: callerAbortSignal,
    channel,
    intervalMs
  }) {
    let intervalId;
    function sendPing() {
      channel.send(PING_PAYLOAD).catch((e3) => {
        if (isSolanaError(e3, SOLANA_ERROR__RPC_SUBSCRIPTIONS__CHANNEL_CONNECTION_CLOSED)) {
          pingerAbortController.abort();
        }
      });
    }
    function restartPingTimer() {
      clearInterval(intervalId);
      intervalId = setInterval(sendPing, intervalMs);
    }
    const pingerAbortController = new o5();
    pingerAbortController.signal.addEventListener("abort", () => {
      clearInterval(intervalId);
    });
    callerAbortSignal.addEventListener("abort", () => {
      pingerAbortController.abort();
    });
    channel.on(
      "error",
      () => {
        pingerAbortController.abort();
      },
      { signal: pingerAbortController.signal }
    );
    channel.on("message", restartPingTimer, { signal: pingerAbortController.signal });
    if (globalThis.navigator.onLine) {
      restartPingTimer();
    }
    {
      globalThis.addEventListener(
        "offline",
        function handleOffline() {
          clearInterval(intervalId);
        },
        { signal: pingerAbortController.signal }
      );
      globalThis.addEventListener(
        "online",
        function handleOnline() {
          sendPing();
          restartPingTimer();
        },
        { signal: pingerAbortController.signal }
      );
    }
    return {
      ...channel,
      send(...args) {
        if (!pingerAbortController.signal.aborted) {
          restartPingTimer();
        }
        return channel.send(...args);
      }
    };
  }
  function createChannelPool() {
    return {
      entries: [],
      freeChannelIndex: -1
    };
  }
  function getChannelPoolingChannelCreator(createChannel, { maxSubscriptionsPerChannel, minChannels }) {
    const pool = createChannelPool();
    function recomputeFreeChannelIndex() {
      if (pool.entries.length < minChannels) {
        pool.freeChannelIndex = -1;
        return;
      }
      let mostFreeChannel;
      for (let ii = 0; ii < pool.entries.length; ii++) {
        const nextPoolIndex = (pool.freeChannelIndex + ii + 2) % pool.entries.length;
        const nextPoolEntry = (
          // Start from the item two positions after the current item. This way, the
          // search will finish on the item after the current one. This ensures that, if
          // any channels tie for having the most capacity, the one that will be chosen is
          // the one immediately to the current one's right (wrapping around).
          pool.entries[nextPoolIndex]
        );
        if (nextPoolEntry.subscriptionCount < maxSubscriptionsPerChannel && (!mostFreeChannel || mostFreeChannel.subscriptionCount >= nextPoolEntry.subscriptionCount)) {
          mostFreeChannel = {
            poolIndex: nextPoolIndex,
            subscriptionCount: nextPoolEntry.subscriptionCount
          };
        }
      }
      pool.freeChannelIndex = mostFreeChannel?.poolIndex ?? -1;
    }
    return function getExistingChannelWithMostCapacityOrCreateChannel({ abortSignal }) {
      let poolEntry;
      function destroyPoolEntry() {
        const index = pool.entries.findIndex((entry) => entry === poolEntry);
        if (index === -1) {
          return;
        }
        pool.entries.splice(index, 1);
        poolEntry.dispose();
        recomputeFreeChannelIndex();
      }
      if (pool.freeChannelIndex === -1) {
        const abortController = new o5();
        const newChannelPromise = createChannel({ abortSignal: abortController.signal });
        newChannelPromise.then((newChannel) => {
          newChannel.on("error", destroyPoolEntry, { signal: abortController.signal });
        }).catch(destroyPoolEntry);
        poolEntry = {
          channel: newChannelPromise,
          dispose() {
            abortController.abort();
          },
          subscriptionCount: 0
        };
        pool.entries.push(poolEntry);
      } else {
        poolEntry = pool.entries[pool.freeChannelIndex];
      }
      poolEntry.subscriptionCount++;
      abortSignal.addEventListener("abort", function destroyConsumer() {
        poolEntry.subscriptionCount--;
        if (poolEntry.subscriptionCount === 0) {
          destroyPoolEntry();
        } else if (pool.freeChannelIndex !== -1) {
          pool.freeChannelIndex--;
          recomputeFreeChannelIndex();
        }
      });
      recomputeFreeChannelIndex();
      return poolEntry.channel;
    };
  }
  function getRpcSubscriptionsChannelWithBigIntJSONSerialization(channel) {
    return pipe(
      channel,
      (c) => transformChannelInboundMessages(c, parseJsonWithBigInts),
      (c) => transformChannelOutboundMessages(c, stringifyJsonWithBigInts)
    );
  }
  function createDefaultSolanaRpcSubscriptionsChannelCreator(config) {
    return createDefaultRpcSubscriptionsChannelCreatorImpl({
      ...config,
      jsonSerializer: getRpcSubscriptionsChannelWithBigIntJSONSerialization
    });
  }
  function createDefaultRpcSubscriptionsChannelCreatorImpl(config) {
    if (/^wss?:/i.test(config.url) === false) {
      const protocolMatch = config.url.match(/^([^:]+):/);
      throw new DOMException(
        protocolMatch ? `Failed to construct 'WebSocket': The URL's scheme must be either 'ws' or 'wss'. '${protocolMatch[1]}:' is not allowed.` : `Failed to construct 'WebSocket': The URL '${config.url}' is invalid.`
      );
    }
    const { intervalMs, ...rest } = config;
    const createDefaultRpcSubscriptionsChannel = (({ abortSignal }) => {
      return createWebSocketChannel({
        ...rest,
        sendBufferHighWatermark: config.sendBufferHighWatermark ?? // Let 128KB of data into the WebSocket buffer before buffering it in the app.
        131072,
        signal: abortSignal
      }).then(config.jsonSerializer).then(
        (channel) => getRpcSubscriptionsChannelWithAutoping({
          abortSignal,
          channel,
          intervalMs: intervalMs ?? 5e3
        })
      );
    });
    return getChannelPoolingChannelCreator(createDefaultRpcSubscriptionsChannel, {
      maxSubscriptionsPerChannel: config.maxSubscriptionsPerChannel ?? /**
      * A note about this default. The idea here is that, because some RPC providers impose
      * an upper limit on the number of subscriptions you can make per channel, we must
      * choose a number low enough to avoid hitting that limit. Without knowing what provider
      * a given person is using, or what their limit is, we have to choose the lowest of all
      * known limits. As of this writing (October 2024) that is the public mainnet RPC node
      * (api.mainnet.solana.com) at 100 subscriptions.
      */
      100,
      minChannels: config.minChannels ?? 1
    });
  }
  function getRpcSubscriptionsTransportWithSubscriptionCoalescing(transport) {
    const cache2 = /* @__PURE__ */ new Map();
    return function rpcSubscriptionsTransportWithSubscriptionCoalescing(config) {
      const { request, signal } = config;
      const subscriptionConfigurationHash = index_default([request.methodName, request.params]);
      let cachedDataPublisherPromise = cache2.get(subscriptionConfigurationHash);
      if (!cachedDataPublisherPromise) {
        const abortController = new o5();
        const dataPublisherPromise = transport({
          ...config,
          signal: abortController.signal
        });
        dataPublisherPromise.then((dataPublisher) => {
          dataPublisher.on(
            "error",
            () => {
              cache2.delete(subscriptionConfigurationHash);
              abortController.abort();
            },
            { signal: abortController.signal }
          );
        }).catch(() => {
        });
        cache2.set(
          subscriptionConfigurationHash,
          cachedDataPublisherPromise = {
            abortController,
            dataPublisherPromise,
            numSubscribers: 0
          }
        );
      }
      cachedDataPublisherPromise.numSubscribers++;
      signal.addEventListener(
        "abort",
        () => {
          cachedDataPublisherPromise.numSubscribers--;
          if (cachedDataPublisherPromise.numSubscribers === 0) {
            queueMicrotask(() => {
              if (cachedDataPublisherPromise.numSubscribers === 0) {
                cache2.delete(subscriptionConfigurationHash);
                cachedDataPublisherPromise.abortController.abort();
              }
            });
          }
        },
        { signal: cachedDataPublisherPromise.abortController.signal }
      );
      return cachedDataPublisherPromise.dataPublisherPromise;
    };
  }
  function createDefaultRpcSubscriptionsTransport({
    createChannel
  }) {
    return pipe(
      createRpcSubscriptionsTransportFromChannelCreator(
        createChannel
      ),
      (transport) => getRpcSubscriptionsTransportWithSubscriptionCoalescing(transport)
    );
  }
  function createRpcSubscriptionsTransportFromChannelCreator(createChannel) {
    return (async ({ execute, signal }) => {
      const channel = await createChannel({ abortSignal: signal });
      return await execute({ channel, signal });
    });
  }
  function createSolanaRpcSubscriptionsImpl(clusterUrl, config) {
    const transport = createDefaultRpcSubscriptionsTransport({
      createChannel: createDefaultSolanaRpcSubscriptionsChannelCreator({ ...config, url: clusterUrl })
    });
    return createSolanaRpcSubscriptionsFromTransport(transport);
  }
  function createSolanaRpcSubscriptions(clusterUrl, config) {
    return createSolanaRpcSubscriptionsImpl(clusterUrl, config);
  }
  function createSolanaRpcSubscriptionsFromTransport(transport) {
    return createSubscriptionRpc({
      api: createSolanaRpcSubscriptionsApi(DEFAULT_RPC_SUBSCRIPTIONS_CONFIG),
      transport
    });
  }

  // node_modules/@solana/signers/dist/index.browser.mjs
  function deduplicateSigners(signers) {
    const deduplicated = {};
    signers.forEach((signer2) => {
      if (!deduplicated[signer2.address]) {
        deduplicated[signer2.address] = signer2;
      } else if (!signersAreEquivalent(deduplicated[signer2.address], signer2)) {
        throw new SolanaError(SOLANA_ERROR__SIGNER__ADDRESS_CANNOT_HAVE_MULTIPLE_SIGNERS, {
          address: signer2.address
        });
      }
    });
    return Object.values(deduplicated);
  }
  function signersAreEquivalent(a, b) {
    if (a === b) return true;
    const aKeys = Object.getOwnPropertyNames(a);
    const bKeys = Object.getOwnPropertyNames(b);
    if (aKeys.length !== bKeys.length) return false;
    return aKeys.every((key) => {
      if (!(key in b)) return false;
      const aVal = a[key];
      const bVal = b[key];
      if (typeof aVal === "function" && typeof bVal === "function") {
        return aVal.toString() === bVal.toString();
      }
      return aVal === bVal;
    });
  }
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
  function getSignersFromInstruction(instruction) {
    return deduplicateSigners(
      (instruction.accounts ?? []).flatMap((account) => account.signer ? [account.signer] : [])
    );
  }
  function getSignersFromTransactionMessage(transaction) {
    return deduplicateSigners([
      ...transaction.feePayer && isTransactionSigner(transaction.feePayer) ? [transaction.feePayer] : [],
      ...transaction.instructions.flatMap((instruction) => getSignersFromInstruction(instruction))
    ]);
  }
  function setTransactionMessageFeePayerSigner(feePayer, transactionMessage) {
    Object.freeze(feePayer);
    const out = { ...transactionMessage, feePayer };
    Object.freeze(out);
    return out;
  }
  async function createSignerFromKeyPair(keyPair) {
    const address2 = await getAddressFromPublicKey(keyPair.publicKey);
    const out = {
      address: address2,
      keyPair,
      signMessages: (messages) => Promise.all(
        messages.map(
          async (message) => Object.freeze({ [address2]: await signBytes(keyPair.privateKey, message.content) })
        )
      ),
      signTransactions: (transactions) => Promise.all(
        transactions.map(async (transaction) => {
          const signedTransaction = await partiallySignTransaction([keyPair], transaction);
          return Object.freeze({ [address2]: signedTransaction.signatures[address2] });
        })
      )
    };
    return Object.freeze(out);
  }
  async function createKeyPairSignerFromPrivateKeyBytes(bytes, extractable) {
    return await createSignerFromKeyPair(await createKeyPairFromPrivateKeyBytes(bytes, extractable));
  }
  async function partiallySignTransactionMessageWithSigners(transactionMessage, config) {
    return await partiallySignTransactionWithSigners(
      getSignersFromTransactionMessage(transactionMessage).filter(
        (signer2) => isTransactionModifyingSigner(signer2) || isTransactionPartialSigner(signer2)
      ),
      compileTransaction(transactionMessage),
      config
    );
  }
  async function signTransactionMessageWithSigners(transactionMessage, config) {
    const signedTransaction = await partiallySignTransactionMessageWithSigners(transactionMessage, config);
    assertIsFullySignedTransaction(signedTransaction);
    return signedTransaction;
  }
  async function partiallySignTransactionWithSigners(signers, transaction, config) {
    const { partialSigners, modifyingSigners } = categorizeTransactionSigners(deduplicateSigners(signers), {
      identifySendingSigner: false
    });
    return await signModifyingAndPartialTransactionSigners(transaction, modifyingSigners, partialSigners, config);
  }
  function categorizeTransactionSigners(signers, config = {}) {
    const identifySendingSigner = config.identifySendingSigner ?? true;
    const sendingSigner = identifySendingSigner ? identifyTransactionSendingSigner(signers) : null;
    const otherSigners = signers.filter(
      (signer2) => signer2 !== sendingSigner && (isTransactionModifyingSigner(signer2) || isTransactionPartialSigner(signer2))
    );
    const modifyingSigners = identifyTransactionModifyingSigners(otherSigners);
    const partialSigners = otherSigners.filter(isTransactionPartialSigner).filter((signer2) => !modifyingSigners.includes(signer2));
    return Object.freeze({ modifyingSigners, partialSigners, sendingSigner });
  }
  function identifyTransactionSendingSigner(signers) {
    const sendingSigners = signers.filter(isTransactionSendingSigner);
    if (sendingSigners.length === 0) return null;
    const sendingOnlySigners = sendingSigners.filter(
      (signer2) => !isTransactionModifyingSigner(signer2) && !isTransactionPartialSigner(signer2)
    );
    if (sendingOnlySigners.length > 0) {
      return sendingOnlySigners[0];
    }
    return sendingSigners[0];
  }
  function identifyTransactionModifyingSigners(signers) {
    const modifyingSigners = signers.filter(isTransactionModifyingSigner);
    if (modifyingSigners.length === 0) return [];
    const nonPartialSigners = modifyingSigners.filter((signer2) => !isTransactionPartialSigner(signer2));
    if (nonPartialSigners.length > 0) return nonPartialSigners;
    return [modifyingSigners[0]];
  }
  async function signModifyingAndPartialTransactionSigners(transaction, modifyingSigners = [], partialSigners = [], config) {
    const modifiedTransaction = await modifyingSigners.reduce(
      async (transaction2, modifyingSigner) => {
        config?.abortSignal?.throwIfAborted();
        const [tx] = await modifyingSigner.modifyAndSignTransactions([await transaction2], config);
        return Object.freeze(tx);
      },
      Promise.resolve(transaction)
    );
    config?.abortSignal?.throwIfAborted();
    const signatureDictionaries = await Promise.all(
      partialSigners.map(async (partialSigner) => {
        const [signatures] = await partialSigner.signTransactions([modifiedTransaction], config);
        return signatures;
      })
    );
    return Object.freeze({
      ...modifiedTransaction,
      signatures: Object.freeze(
        signatureDictionaries.reduce((signatures, signatureDictionary) => {
          return { ...signatures, ...signatureDictionary };
        }, modifiedTransaction.signatures ?? {})
      )
    });
  }
  var o6 = globalThis.TextEncoder;

  // node_modules/@solana/transaction-confirmation/dist/index.browser.mjs
  var o7 = globalThis.AbortController;
  function createBlockHeightExceedencePromiseFactory({
    rpc: rpc4,
    rpcSubscriptions
  }) {
    return async function getBlockHeightExceedencePromise({
      abortSignal: callerAbortSignal,
      commitment,
      lastValidBlockHeight
    }) {
      callerAbortSignal.throwIfAborted();
      const abortController = new o7();
      const handleAbort = () => {
        abortController.abort();
      };
      callerAbortSignal.addEventListener("abort", handleAbort, { signal: abortController.signal });
      async function getBlockHeightAndDifferenceBetweenSlotHeightAndBlockHeight() {
        const { absoluteSlot, blockHeight } = await rpc4.getEpochInfo({ commitment }).send({ abortSignal: abortController.signal });
        return {
          blockHeight,
          differenceBetweenSlotHeightAndBlockHeight: absoluteSlot - blockHeight
        };
      }
      try {
        const [slotNotifications, { blockHeight: initialBlockHeight, differenceBetweenSlotHeightAndBlockHeight }] = await Promise.all([
          rpcSubscriptions.slotNotifications().subscribe({ abortSignal: abortController.signal }),
          getBlockHeightAndDifferenceBetweenSlotHeightAndBlockHeight()
        ]);
        callerAbortSignal.throwIfAborted();
        let currentBlockHeight = initialBlockHeight;
        if (currentBlockHeight <= lastValidBlockHeight) {
          let lastKnownDifferenceBetweenSlotHeightAndBlockHeight = differenceBetweenSlotHeightAndBlockHeight;
          for await (const slotNotification of slotNotifications) {
            const { slot } = slotNotification;
            if (slot - lastKnownDifferenceBetweenSlotHeightAndBlockHeight > lastValidBlockHeight) {
              const {
                blockHeight: recheckedBlockHeight,
                differenceBetweenSlotHeightAndBlockHeight: currentDifferenceBetweenSlotHeightAndBlockHeight
              } = await getBlockHeightAndDifferenceBetweenSlotHeightAndBlockHeight();
              currentBlockHeight = recheckedBlockHeight;
              if (currentBlockHeight > lastValidBlockHeight) {
                break;
              } else {
                lastKnownDifferenceBetweenSlotHeightAndBlockHeight = currentDifferenceBetweenSlotHeightAndBlockHeight;
              }
            }
          }
        }
        callerAbortSignal.throwIfAborted();
        throw new SolanaError(SOLANA_ERROR__BLOCK_HEIGHT_EXCEEDED, {
          currentBlockHeight,
          lastValidBlockHeight
        });
      } finally {
        abortController.abort();
      }
    };
  }
  var NONCE_VALUE_OFFSET = 4 + // version(u32)
  4 + // state(u32)
  32;
  function createRecentSignatureConfirmationPromiseFactory({
    rpc: rpc4,
    rpcSubscriptions
  }) {
    return async function getRecentSignatureConfirmationPromise({
      abortSignal: callerAbortSignal,
      commitment,
      signature
    }) {
      const abortController = new o7();
      function handleAbort() {
        abortController.abort();
      }
      callerAbortSignal.addEventListener("abort", handleAbort, { signal: abortController.signal });
      const signatureStatusNotifications = await rpcSubscriptions.signatureNotifications(signature, { commitment }).subscribe({ abortSignal: abortController.signal });
      const signatureDidCommitPromise = (async () => {
        for await (const signatureStatusNotification of signatureStatusNotifications) {
          if (signatureStatusNotification.value.err) {
            throw getSolanaErrorFromTransactionError(signatureStatusNotification.value.err);
          } else {
            return;
          }
        }
      })();
      const signatureStatusLookupPromise = (async () => {
        const { value: signatureStatusResults } = await rpc4.getSignatureStatuses([signature]).send({ abortSignal: abortController.signal });
        const signatureStatus = signatureStatusResults[0];
        if (signatureStatus?.err) {
          throw getSolanaErrorFromTransactionError(signatureStatus.err);
        } else if (signatureStatus?.confirmationStatus && commitmentComparator(signatureStatus.confirmationStatus, commitment) >= 0) {
          return;
        } else {
          await new Promise(() => {
          });
        }
      })();
      try {
        return await safeRace([signatureDidCommitPromise, signatureStatusLookupPromise]);
      } finally {
        abortController.abort();
      }
    };
  }
  async function raceStrategies(signature, config, getSpecificStrategiesForRace) {
    const { abortSignal: callerAbortSignal, commitment, getRecentSignatureConfirmationPromise } = config;
    callerAbortSignal?.throwIfAborted();
    const abortController = new o7();
    if (callerAbortSignal) {
      const handleAbort = () => {
        abortController.abort();
      };
      callerAbortSignal.addEventListener("abort", handleAbort, { signal: abortController.signal });
    }
    try {
      const specificStrategies = getSpecificStrategiesForRace({
        ...config,
        abortSignal: abortController.signal
      });
      return await safeRace([
        getRecentSignatureConfirmationPromise({
          abortSignal: abortController.signal,
          commitment,
          signature
        }),
        ...specificStrategies
      ]);
    } finally {
      abortController.abort();
    }
  }
  async function waitForRecentTransactionConfirmation(config) {
    await raceStrategies(
      getSignatureFromTransaction(config.transaction),
      config,
      function getSpecificStrategiesForRace({
        abortSignal,
        commitment,
        getBlockHeightExceedencePromise,
        transaction
      }) {
        return [
          getBlockHeightExceedencePromise({
            abortSignal,
            commitment,
            lastValidBlockHeight: transaction.lifetimeConstraint.lastValidBlockHeight
          })
        ];
      }
    );
  }

  // node_modules/@solana/kit/dist/index.browser.mjs
  var IDLE_STATE3 = Object.freeze({
    data: void 0,
    error: void 0,
    status: "idle"
  });
  var PROVISORY_LIMIT = 0;
  var MAX_COMPUTE_UNIT_LIMIT2 = 14e5;
  var MAX_LOADED_ACCOUNTS_DATA_SIZE_LIMIT = 64 * 1024 * 1024;
  function estimateResourceLimitsFactory({
    rpc: rpc4
  }) {
    return async function estimateResourceLimits(transactionMessage, config) {
      const { abortSignal, ...simulateConfig } = config ?? {};
      const replaceRecentBlockhash = !isTransactionMessageWithDurableNonceLifetime(transactionMessage);
      const isDataSizeRequired = transactionMessage.version === 1;
      const transaction = pipe(
        transactionMessage,
        (m) => setTransactionMessageComputeUnitLimit(MAX_COMPUTE_UNIT_LIMIT2, m),
        (m) => isDataSizeRequired ? setTransactionMessageLoadedAccountsDataSizeLimit(MAX_LOADED_ACCOUNTS_DATA_SIZE_LIMIT, m) : m,
        compileTransaction
      );
      const wireTransactionBytes = getBase64EncodedWireTransaction(transaction);
      try {
        const response = await rpc4.simulateTransaction(wireTransactionBytes, {
          ...simulateConfig,
          encoding: "base64",
          replaceRecentBlockhash,
          sigVerify: false
        }).send({ abortSignal });
        const { err: transactionError, ...simulationResult } = response.value;
        if (simulationResult.unitsConsumed == null) {
          throw new SolanaError(SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_COMPUTE_LIMIT);
        }
        if (isDataSizeRequired && simulationResult.loadedAccountsDataSize == null) {
          throw new SolanaError(SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_LOADED_ACCOUNTS_DATA_SIZE_LIMIT);
        }
        if (transactionError) {
          throw new SolanaError(SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS, {
            ...simulationResult,
            cause: getSolanaErrorFromTransactionError(transactionError)
          });
        }
        const computeUnitLimit = simulationResult.unitsConsumed > 4294967295n ? 4294967295 : Number(simulationResult.unitsConsumed);
        if (isDataSizeRequired) {
          return {
            computeUnitLimit,
            loadedAccountsDataSizeLimit: simulationResult.loadedAccountsDataSize
          };
        }
        return simulationResult.loadedAccountsDataSize == null ? { computeUnitLimit } : { computeUnitLimit, loadedAccountsDataSizeLimit: simulationResult.loadedAccountsDataSize };
      } catch (e3) {
        if (isSolanaError(e3, SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS) || isSolanaError(e3, SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_LOADED_ACCOUNTS_DATA_SIZE_LIMIT)) {
          throw e3;
        }
        throw new SolanaError(SOLANA_ERROR__TRANSACTION__FAILED_TO_ESTIMATE_COMPUTE_LIMIT, {
          cause: e3
        });
      }
    };
  }
  function estimateAndSetResourceLimitsFactory(estimateResourceLimits) {
    return async function estimateAndSetResourceLimits(transactionMessage, config) {
      const existingComputeUnitLimit = getTransactionMessageComputeUnitLimit(transactionMessage);
      const computeUnitLimitIsExplicit = existingComputeUnitLimit !== void 0 && existingComputeUnitLimit !== PROVISORY_LIMIT && existingComputeUnitLimit !== MAX_COMPUTE_UNIT_LIMIT2;
      const isV1 = transactionMessage.version === 1;
      let loadedAccountsDataSizeLimitIsExplicit = true;
      if (isV1) {
        const existingLoadedAccountsDataSizeLimit = getTransactionMessageLoadedAccountsDataSizeLimit(transactionMessage);
        loadedAccountsDataSizeLimitIsExplicit = existingLoadedAccountsDataSizeLimit !== void 0 && existingLoadedAccountsDataSizeLimit !== PROVISORY_LIMIT;
      }
      if (computeUnitLimitIsExplicit && loadedAccountsDataSizeLimitIsExplicit) {
        return transactionMessage;
      }
      const estimate = await estimateResourceLimits(transactionMessage, config);
      let result = transactionMessage;
      if (!computeUnitLimitIsExplicit) {
        result = setTransactionMessageComputeUnitLimit(estimate.computeUnitLimit, result);
      }
      if (isV1 && !loadedAccountsDataSizeLimitIsExplicit && "loadedAccountsDataSizeLimit" in estimate) {
        result = setTransactionMessageLoadedAccountsDataSizeLimit(estimate.loadedAccountsDataSizeLimit, result);
      }
      return result;
    };
  }
  function fillTransactionMessageProvisoryResourceLimits(transactionMessage) {
    let result = transactionMessage;
    if (getTransactionMessageComputeUnitLimit(result) === void 0) {
      result = setTransactionMessageComputeUnitLimit(PROVISORY_LIMIT, result);
    }
    if (result.version === 1 && getTransactionMessageLoadedAccountsDataSizeLimit(result) === void 0) {
      result = setTransactionMessageLoadedAccountsDataSizeLimit(PROVISORY_LIMIT, result);
    }
    return result;
  }
  function getSendTransactionConfigWithAdjustedPreflightCommitment(commitment, config) {
    if (
      // The developer has supplied no value for `preflightCommitment`.
      !config?.preflightCommitment && // The value of `commitment` is lower than the server default of `preflightCommitment`.
      commitmentComparator(
        commitment,
        "finalized"
        /* default value of `preflightCommitment` */
      ) < 0
    ) {
      return {
        ...config,
        // In the common case, it is unlikely that you want to simulate a transaction at
        // `finalized` commitment when your standard of commitment for confirming the
        // transaction is lower. Cap the simulation commitment level to the level of the
        // confirmation commitment.
        preflightCommitment: commitment
      };
    }
    return config;
  }
  async function sendTransaction_INTERNAL_ONLY_DO_NOT_EXPORT({
    abortSignal,
    commitment,
    rpc: rpc4,
    transaction,
    ...sendTransactionConfig
  }) {
    const base64EncodedWireTransaction = getBase64EncodedWireTransaction(transaction);
    return await rpc4.sendTransaction(base64EncodedWireTransaction, {
      ...getSendTransactionConfigWithAdjustedPreflightCommitment(commitment, sendTransactionConfig),
      encoding: "base64"
    }).send({ abortSignal });
  }
  async function sendAndConfirmTransactionWithBlockhashLifetime_INTERNAL_ONLY_DO_NOT_EXPORT({
    abortSignal,
    commitment,
    confirmRecentTransaction,
    rpc: rpc4,
    transaction,
    ...sendTransactionConfig
  }) {
    const transactionSignature = await sendTransaction_INTERNAL_ONLY_DO_NOT_EXPORT({
      ...sendTransactionConfig,
      abortSignal,
      commitment,
      rpc: rpc4,
      transaction
    });
    await confirmRecentTransaction({
      abortSignal,
      commitment,
      transaction
    });
    return transactionSignature;
  }
  function sendAndConfirmTransactionFactory({
    rpc: rpc4,
    rpcSubscriptions
  }) {
    const getBlockHeightExceedencePromise = createBlockHeightExceedencePromiseFactory({
      rpc: rpc4,
      rpcSubscriptions
    });
    const getRecentSignatureConfirmationPromise = createRecentSignatureConfirmationPromiseFactory({
      rpc: rpc4,
      rpcSubscriptions
    });
    async function confirmRecentTransaction(config) {
      await waitForRecentTransactionConfirmation({
        ...config,
        getBlockHeightExceedencePromise,
        getRecentSignatureConfirmationPromise
      });
    }
    return async function sendAndConfirmTransaction(transaction, config) {
      await sendAndConfirmTransactionWithBlockhashLifetime_INTERNAL_ONLY_DO_NOT_EXPORT({
        ...config,
        confirmRecentTransaction,
        rpc: rpc4,
        transaction
      });
    };
  }

  // src/solana-order.js
  var LOCAL_SOLANA_RPC = "http://127.0.0.1:8899";
  var DEVNET_SOLANA_RPC = "https://api.devnet.solana.com";
  var DEVNET_SOLANA_GENESIS = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
  var DEVNET_SWAP_PROGRAM = "Ezb8BCcJm2daque4ZvJbfqzKeFT8V4br7YYSRooToG4k";
  var DEVNET_CATECOIN_MINT = "2HRmb6QN45SNNG3uxfqSSZS9cHQNu9iLyUUvTMpazm3t";
  var MAINNET_SOLANA_RPC = "https://api.mainnet-beta.solana.com";
  var MAINNET_SOLANA_GENESIS = "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d";
  var MAINNET_SWAP_PROGRAM = "6AgT9VcmLgLESMxqAGXyt82U8FMf68YmgBLSf5azsbZH";
  var MAINNET_CATECOIN_MINT = "4kShvfhLCUbNHbiG1PoYyi5e318jrUBtj3HSxqtRpump";
  var TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
  var UPGRADEABLE_LOADER = "BPFLoaderUpgradeab1e11111111111111111111111";
  var MAINNET_PROGRAM_HASH = "15c7744ca6cdd2ebb88148109d98aa7d7af4ec327f911a4b216fcd1e2b9e8479";
  var MAINNET_UPGRADE_AUTHORITY = "2UxeCco8B2DxhQDYEG3EG3b38MVZ4RYZNv4HMSjr2oEA";
  var ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  var ORDER_BYTES = 360;
  function base582(bytes) {
    let value = 0n;
    for (const byte of bytes) value = value << 8n | BigInt(byte);
    let result = "";
    while (value) {
      result = ALPHABET[Number(value % 58n)] + result;
      value /= 58n;
    }
    for (const byte of bytes) {
      if (byte !== 0) break;
      result = "1" + result;
    }
    return result;
  }
  function decodeBase58(value) {
    if (typeof value !== "string" || !value || value.length > 64) throw new Error("Invalid Solana address.");
    let number = 0n;
    for (const character of value) {
      const digit = ALPHABET.indexOf(character);
      if (digit < 0) throw new Error("Invalid Solana address.");
      number = number * 58n + BigInt(digit);
    }
    const bytes = [];
    while (number) {
      bytes.unshift(Number(number & 255n));
      number >>= 8n;
    }
    for (const character of value) {
      if (character !== "1") break;
      bytes.unshift(0);
    }
    if (bytes.length !== 32 || base582(bytes) !== value) throw new Error("Solana address must be 32 bytes.");
    return Uint8Array.from(bytes);
  }
  var hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  var equal = (a, b) => a.length === b.length && a.every((byte, index) => byte === b[index]);
  var empty = (bytes) => bytes.every((byte) => byte === 0);
  function accountBytes(account, owner, length, exact = true) {
    if (!account || account.owner !== owner || account.data?.[1] !== "base64") throw new Error("Solana account owner or encoding does not match.");
    const binary = atob(account.data[0]);
    if (exact ? binary.length !== length : binary.length < length) throw new Error("Solana account has the wrong data size.");
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  }
  function decodeOrder(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length !== ORDER_BYTES) throw new Error("Invalid order account size.");
    const view2 = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let offset = 0;
    const take = (length) => {
      const part = bytes.slice(offset, offset + length);
      offset += length;
      return part;
    };
    const version = bytes[offset++], status = bytes[offset++];
    const id = take(32), maker = take(32), mint = take(32), vault2 = take(32), cateGenesis = take(32);
    const cateAtoms2 = view2.getBigUint64(offset, true);
    offset += 8;
    const tokenAtoms = view2.getBigUint64(offset, true);
    offset += 8;
    const makerCateClaimKey = take(33), secretHash = take(32);
    const expiry = Number(view2.getBigInt64(offset, true));
    offset += 8;
    const tokenRefundTime = Number(view2.getBigInt64(offset, true));
    offset += 8;
    const taker = take(32), takerTokenAccount = take(32), cateRefundKey = take(33);
    const cateRefundHeight = view2.getUint32(offset, true);
    if (version !== 1 || status > 4 || cateAtoms2 === 0n || tokenAtoms === 0n || empty(id) || empty(secretHash) || ![2, 3].includes(makerCateClaimKey[0]) || status !== 0 && ![2, 3].includes(cateRefundKey[0])) throw new Error("Order fields are invalid.");
    return {
      status,
      id: hex(id),
      maker: base582(maker),
      mint: base582(mint),
      vault: base582(vault2),
      cateGenesis: hex(cateGenesis),
      cateAtoms: cateAtoms2.toString(),
      tokenAtoms: tokenAtoms.toString(),
      makerCateClaimKey: hex(makerCateClaimKey),
      secretHash: hex(secretHash),
      expiry,
      tokenRefundTime,
      taker: base582(taker),
      takerTokenAccount: base582(takerTokenAccount),
      cateRefundKey: hex(cateRefundKey),
      cateRefundHeight
    };
  }
  async function rpc(method, params, fetchImpl, endpoint) {
    let response;
    try {
      response = await fetchImpl(endpoint, {
        method: "POST",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
      });
    } catch {
      throw new Error("Solana RPC is unavailable.");
    }
    if (!response.ok) throw new Error(`Local Solana RPC returned HTTP ${response.status}.`);
    const body = await response.json();
    if (body.error || body.result == null) throw new Error(`Solana RPC rejected ${method}.`);
    return body.result;
  }
  function tokenAccount(account, mint, holder = null) {
    const bytes = accountBytes(account, TOKEN_2022_PROGRAM, 165, false);
    if (!equal(bytes.slice(0, 32), decodeBase58(mint)) || holder && !equal(bytes.slice(32, 64), decodeBase58(holder)) || bytes[108] !== 1) {
      throw new Error("Escrow or recipient token account does not match the order.");
    }
    return new DataView(bytes.buffer).getBigUint64(64, true);
  }
  async function mainnetAddresses(order, orderAddress) {
    const programAddress = address(MAINNET_SWAP_PROGRAM);
    const [derivedOrder] = await getProgramDerivedAddress({
      programAddress,
      seeds: ["order", decodeBase58(order.maker), Uint8Array.from(order.id.match(/../g), (pair) => parseInt(pair, 16))]
    });
    const [vault2] = await getProgramDerivedAddress({ programAddress, seeds: ["vault", decodeBase58(orderAddress)] });
    const [authority] = await getProgramDerivedAddress({ programAddress, seeds: ["authority", decodeBase58(orderAddress)] });
    const [asset] = await getProgramDerivedAddress({ programAddress, seeds: ["asset", decodeBase58(MAINNET_CATECOIN_MINT)] });
    if (derivedOrder !== orderAddress || vault2 !== order.vault) throw new Error("Order or vault address does not match the Mainnet program.");
    return { vault: vault2, authority, asset };
  }
  async function verifyMainnetProgram(fetchImpl = fetch) {
    const programInfo = await rpc(
      "getAccountInfo",
      [MAINNET_SWAP_PROGRAM, { encoding: "base64", commitment: "finalized" }],
      fetchImpl,
      MAINNET_SOLANA_RPC
    );
    const program = accountBytes(programInfo.value, UPGRADEABLE_LOADER, 36);
    if (new DataView(program.buffer).getUint32(0, true) !== 2) throw new Error("Mainnet program loader changed.");
    const dataAddress = base582(program.slice(4, 36));
    const dataInfo = await rpc(
      "getAccountInfo",
      [dataAddress, { encoding: "base64", commitment: "finalized", minContextSlot: programInfo.context.slot }],
      fetchImpl,
      MAINNET_SOLANA_RPC
    );
    const data = accountBytes(dataInfo.value, UPGRADEABLE_LOADER, 45, false);
    const view2 = new DataView(data.buffer);
    if (view2.getUint32(0, true) !== 3 || data[12] !== 1 || base582(data.slice(13, 45)) !== MAINNET_UPGRADE_AUTHORITY) {
      throw new Error("Mainnet program authority changed.");
    }
    const digest = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", data.slice(45))));
    if (digest !== MAINNET_PROGRAM_HASH) throw new Error("Mainnet swap program bytes changed.");
  }
  async function verifyOpenMainnetOrder(orderAddress, fetchImpl = fetch) {
    decodeBase58(orderAddress);
    if (await rpc("getGenesisHash", [], fetchImpl, MAINNET_SOLANA_RPC) !== MAINNET_SOLANA_GENESIS) {
      throw new Error("Solana RPC is not on the pinned Mainnet cluster.");
    }
    await verifyMainnetProgram(fetchImpl);
    const first = await rpc(
      "getAccountInfo",
      [orderAddress, { encoding: "base64", commitment: "finalized" }],
      fetchImpl,
      MAINNET_SOLANA_RPC
    );
    const order = decodeOrder(accountBytes(first.value, MAINNET_SWAP_PROGRAM, ORDER_BYTES));
    if (order.status !== 0 || order.mint !== MAINNET_CATECOIN_MINT || order.cateGenesis !== CATE_NETWORKS.mainnet.genesis || order.cateAtoms !== "100000000" || order.tokenAtoms !== "100000000" || order.expiry < Date.now() / 1e3 + 65 * 60 || order.tokenRefundTime < order.expiry + 6 * 60 * 60 + 15 * 60) {
      throw new Error("Mainnet order is unavailable or outside the 1 CATE test terms.");
    }
    const addresses2 = await mainnetAddresses(order, orderAddress);
    const accounts = await rpc("getMultipleAccounts", [
      [order.vault, addresses2.asset],
      { encoding: "base64", commitment: "finalized", minContextSlot: first.context.slot }
    ], fetchImpl, MAINNET_SOLANA_RPC);
    if (tokenAccount(accounts.value[0], MAINNET_CATECOIN_MINT, addresses2.authority) !== 100000000n) {
      throw new Error("Mainnet token escrow does not hold exactly 100 Catecoin.");
    }
    const asset = accountBytes(accounts.value[1], MAINNET_SWAP_PROGRAM, 67);
    if (asset[0] !== 1 || !equal(asset.slice(1, 33), decodeBase58(MAINNET_CATECOIN_MINT)) || !equal(asset.slice(33, 65), decodeBase58(TOKEN_2022_PROGRAM)) || asset[65] !== 0 || asset[66] !== 1) {
      throw new Error("The Catecoin asset is not enabled for new swaps.");
    }
    return {
      ...order,
      orderAddress,
      programId: MAINNET_SWAP_PROGRAM,
      assetAddress: addresses2.asset,
      slot: accounts.context.slot,
      tokenLabel: "Catecoin",
      solanaNetwork: "mainnet"
    };
  }
  async function verifyMatchedMainnetOrder(orderAddress, fetchImpl = fetch) {
    decodeBase58(orderAddress);
    if (await rpc("getGenesisHash", [], fetchImpl, MAINNET_SOLANA_RPC) !== MAINNET_SOLANA_GENESIS) {
      throw new Error("Solana RPC is not on the pinned Mainnet cluster.");
    }
    await verifyMainnetProgram(fetchImpl);
    const first = await rpc(
      "getAccountInfo",
      [orderAddress, { encoding: "base64", commitment: "finalized" }],
      fetchImpl,
      MAINNET_SOLANA_RPC
    );
    const initial = decodeOrder(accountBytes(first.value, MAINNET_SWAP_PROGRAM, ORDER_BYTES));
    const canonical = await mainnetAddresses(initial, orderAddress);
    const matched = await verifyAcceptedOrder({
      orderAddress,
      programId: MAINNET_SWAP_PROGRAM,
      mint: MAINNET_CATECOIN_MINT,
      cateNetwork: "mainnet",
      cateRefundKey: initial.cateRefundKey,
      solanaNetwork: "mainnet",
      claimWindow: true
    }, fetchImpl);
    if (matched.status !== 1 || matched.vault !== canonical.vault || matched.cateAtoms !== "100000000" || matched.tokenAtoms !== "100000000" || matched.tokenRefundTime <= Date.now() / 1e3 + 15 * 60) {
      throw new Error("Matched Mainnet order terms are invalid.");
    }
    return { ...matched, assetAddress: canonical.asset };
  }
  async function readMainnetOrder(orderAddress, fetchImpl = fetch) {
    decodeBase58(orderAddress);
    if (await rpc("getGenesisHash", [], fetchImpl, MAINNET_SOLANA_RPC) !== MAINNET_SOLANA_GENESIS) {
      throw new Error("Solana RPC is not on the pinned Mainnet cluster.");
    }
    await verifyMainnetProgram(fetchImpl);
    const info = await rpc(
      "getAccountInfo",
      [orderAddress, { encoding: "base64", commitment: "finalized" }],
      fetchImpl,
      MAINNET_SOLANA_RPC
    );
    if (info.value === null) return null;
    const order = decodeOrder(accountBytes(info.value, MAINNET_SWAP_PROGRAM, ORDER_BYTES));
    await mainnetAddresses(order, orderAddress);
    if (order.mint !== MAINNET_CATECOIN_MINT || order.cateGenesis !== CATE_NETWORKS.mainnet.genesis || order.cateAtoms !== "100000000" || order.tokenAtoms !== "100000000") {
      throw new Error("Mainnet order is not the fixed 1 CATE test offer.");
    }
    return { ...order, orderAddress, slot: info.context.slot };
  }
  async function verifyAcceptedOrder({ orderAddress, programId, mint, cateNetwork, cateRefundKey, solanaNetwork = "devnet", claimWindow = false }, fetchImpl = fetch) {
    if (!["devnet", "local", "mainnet"].includes(solanaNetwork)) throw new Error("Unknown Solana network.");
    if (cateNetwork !== (solanaNetwork === "mainnet" ? "mainnet" : "devnet")) throw new Error("Catecash and Solana networks must match.");
    const isDevnet = solanaNetwork === "devnet";
    const isMainnet = solanaNetwork === "mainnet";
    const endpoint = isDevnet ? DEVNET_SOLANA_RPC : isMainnet ? MAINNET_SOLANA_RPC : LOCAL_SOLANA_RPC;
    if (isDevnet && (programId !== DEVNET_SWAP_PROGRAM || mint !== DEVNET_CATECOIN_MINT)) {
      throw new Error("Solana Devnet program or mock Catecoin mint does not match the pinned deployment.");
    }
    if (isMainnet && (programId !== MAINNET_SWAP_PROGRAM || mint !== MAINNET_CATECOIN_MINT)) {
      throw new Error("Solana Mainnet program or Catecoin mint does not match the pinned deployment.");
    }
    for (const address2 of [orderAddress, programId, mint]) decodeBase58(address2);
    if (!/^(02|03)[0-9a-f]{64}$/i.test(cateRefundKey)) throw new Error("Invalid CATE refund key.");
    const genesis = await rpc("getGenesisHash", [], fetchImpl, endpoint);
    decodeBase58(genesis);
    if (isDevnet && genesis !== DEVNET_SOLANA_GENESIS) throw new Error("Solana RPC is not on the pinned Devnet cluster.");
    if (isMainnet && genesis !== MAINNET_SOLANA_GENESIS) throw new Error("Solana RPC is not on the pinned Mainnet cluster.");
    const first = await rpc("getAccountInfo", [orderAddress, { encoding: "base64", commitment: "finalized" }], fetchImpl, endpoint);
    const order = decodeOrder(accountBytes(first.value, programId, ORDER_BYTES));
    if (order.status !== 1) throw new Error("Order is not accepted on Solana.");
    if (order.cateAtoms !== order.tokenAtoms) throw new Error("Swap is not at the fixed 100 Catecoin per 1 Catecash rate.");
    if (order.mint !== mint || order.cateGenesis !== CATE_NETWORKS[cateNetwork].genesis) throw new Error("Order mint or Catecash network does not match.");
    if (order.cateRefundKey !== cateRefundKey.toLowerCase()) throw new Error("Order refund key does not belong to this CATE wallet.");
    if (order.cateRefundHeight === 0 || order.tokenRefundTime <= order.expiry || (claimWindow ? order.tokenRefundTime : order.expiry) <= Date.now() / 1e3) {
      throw new Error("Order deadline is invalid or expired.");
    }
    const accounts = await rpc("getMultipleAccounts", [
      [orderAddress, order.vault, order.takerTokenAccount, mint],
      { encoding: "base64", commitment: "finalized", minContextSlot: first.context.slot }
    ], fetchImpl, endpoint);
    if (!equal(accountBytes(accounts.value[0], programId, ORDER_BYTES), accountBytes(first.value, programId, ORDER_BYTES))) {
      throw new Error("Order changed while it was being verified.");
    }
    if (tokenAccount(accounts.value[1], mint) < BigInt(order.tokenAtoms)) {
      throw new Error("Token escrow is underfunded.");
    }
    tokenAccount(accounts.value[2], mint, order.taker);
    const mintBytes = accountBytes(accounts.value[3], TOKEN_2022_PROGRAM, 166, false);
    if (mintBytes[165] !== 1 || mintBytes.slice(82, 165).some((byte) => byte !== 0)) throw new Error("Unsupported Token-2022 mint layout.");
    let extensionOffset = 166;
    while (extensionOffset < mintBytes.length) {
      if (extensionOffset + 4 > mintBytes.length) throw new Error("Malformed Token-2022 mint extension.");
      const kind = mintBytes[extensionOffset] | mintBytes[extensionOffset + 1] << 8;
      const size = mintBytes[extensionOffset + 2] | mintBytes[extensionOffset + 3] << 8;
      extensionOffset += 4;
      if (kind === 0 && size === 0 && mintBytes.slice(extensionOffset).every((byte) => byte === 0)) break;
      if (![18, 19].includes(kind) || extensionOffset + size > mintBytes.length) throw new Error("Unsupported Token-2022 mint extension.");
      extensionOffset += size;
    }
    if (mintBytes[44] !== 6 || mintBytes[45] !== 1) throw new Error("Token mint must be initialized with 6 decimals.");
    return {
      ...order,
      orderAddress,
      programId,
      slot: accounts.context.slot,
      tokenLabel: isMainnet ? "Catecoin" : isDevnet ? "DEVNET MOCK Catecoin" : "mock token",
      solanaNetwork
    };
  }

  // node_modules/@solana/kit-plugin-signer/dist/index.browser.mjs
  function signer(signer2) {
    return (client) => extendClient(client, { identity: signer2, payer: signer2 });
  }

  // node_modules/@solana/kit-plugin-instruction-plan/dist/index.browser.mjs
  function transactionPlanner(transactionPlanner2) {
    return (client) => {
      const additions = {
        ...getTransactionPlanningFunctions(transactionPlanner2),
        transactionPlanner: transactionPlanner2
      };
      return extendClient(client, additions);
    };
  }
  function transactionPlanSendingExecutor(transactionPlanExecutor2) {
    return (client) => {
      if (!client.planTransaction || !client.planTransactions) {
        throw new Error(
          "Transaction planning functions are required on the client to send transactions. Please add a transaction planner plugin to your client before using this plugin."
        );
      }
      const additions = {
        ...getTransactionSendingFunctions(client, transactionPlanExecutor2),
        transactionPlanExecutor: transactionPlanExecutor2
      };
      return extendClient(client, additions);
    };
  }
  function transactionPlanSigningExecutor(transactionPlanExecutor2) {
    return (client) => {
      if (!client.planTransaction || !client.planTransactions) {
        throw new Error(
          "Transaction planning functions are required on the client to sign transactions. Please add a transaction planner plugin to your client before using this plugin."
        );
      }
      const additions = getTransactionSigningFunctions(
        client,
        transactionPlanExecutor2
      );
      return extendClient(client, additions);
    };
  }
  function getTransactionPlanningFunctions(planner) {
    const planTransactions = async (input, config = {}) => {
      const instructionPlan = parseInstructionPlanInput(input);
      config?.abortSignal?.throwIfAborted();
      return await planner(instructionPlan, config);
    };
    const planTransaction = async (input, config = {}) => {
      const transactionPlan = await planTransactions(input, config);
      assertIsSingleTransactionPlan(transactionPlan);
      return transactionPlan.message;
    };
    return { planTransaction, planTransactions };
  }
  function getTransactionSendingFunctions(client, executor) {
    const { executeTransaction, executeTransactions } = getTransactionExecutionFunctions(client, executor, {
      createTransactionError: createFailedToSendTransactionError,
      createTransactionsError: createFailedToSendTransactionsError
    });
    return { sendTransaction: executeTransaction, sendTransactions: executeTransactions };
  }
  function getTransactionSigningFunctions(client, executor) {
    const { executeTransaction, executeTransactions } = getTransactionExecutionFunctions(client, executor, {
      createTransactionError: createFailedToSignTransactionError,
      createTransactionsError: createFailedToSignTransactionsError
    });
    return { signTransaction: executeTransaction, signTransactions: executeTransactions };
  }
  function getTransactionExecutionFunctions(client, executor, errorFactories) {
    const executeTransactions = async (input, config = {}) => {
      const plan = parseInstructionOrTransactionPlanInput(input);
      config?.abortSignal?.throwIfAborted();
      const transactionPlan = isTransactionPlan(plan) ? plan : await client.planTransactions(plan, config);
      config?.abortSignal?.throwIfAborted();
      try {
        return await executor(transactionPlan, config);
      } catch (error) {
        if (!isSolanaError(error, SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN)) {
          throw error;
        }
        throw errorFactories.createTransactionsError(
          error.context.transactionPlanResult,
          error.context.abortReason
        );
      }
    };
    const executeTransaction = async (input, config = {}) => {
      const plan = parseInstructionOrTransactionPlanInput(input);
      config?.abortSignal?.throwIfAborted();
      const transactionPlan = isTransactionPlan(plan) ? plan : singleTransactionPlan(await client.planTransaction(plan, config));
      config?.abortSignal?.throwIfAborted();
      try {
        const result = await executor(transactionPlan, config);
        assertIsSuccessfulSingleTransactionPlanResult(result);
        return result;
      } catch (error) {
        if (!isSolanaError(error, SOLANA_ERROR__INSTRUCTION_PLANS__FAILED_TO_EXECUTE_TRANSACTION_PLAN)) {
          throw error;
        }
        assertIsSingleTransactionPlanResult(error.context.transactionPlanResult);
        throw errorFactories.createTransactionError(
          error.context.transactionPlanResult,
          error.context.abortReason
        );
      }
    };
    return { executeTransaction, executeTransactions };
  }

  // node_modules/@solana/kit-plugin-rpc/dist/index.browser.mjs
  function rpcGetMinimumBalance() {
    return (client) => {
      return extendClient(client, {
        getMinimumBalance: async (space, config) => {
          if (config?.withoutHeader) {
            const headerBalance = await client.rpc.getMinimumBalanceForRentExemption(0n).send();
            const lamportsPerByte = BigInt(headerBalance) / BigInt(BASE_ACCOUNT_SIZE);
            return lamports(lamportsPerByte * BigInt(space));
          }
          return await client.rpc.getMinimumBalanceForRentExemption(BigInt(space)).send();
        }
      });
    };
  }
  function rpcTransactionPlanSendingExecutor(config = {}) {
    return (client) => transactionPlanSendingExecutor(createSendingExecutor(client, config))(client);
  }
  function rpcTransactionPlanSigningExecutor(config = {}) {
    return (client) => transactionPlanSigningExecutor(createSigningExecutor(client, config))(client);
  }
  function createSendingExecutor(client, config) {
    if (!client.rpc || !client.rpcSubscriptions) {
      throw new Error(
        "An RPC instance with subscriptions is required on the client to create the RPC transaction plan executor. Please add the RPC plugin to your client before using this plugin."
      );
    }
    const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({
      rpc: client.rpc,
      rpcSubscriptions: client.rpcSubscriptions
    });
    const estimateResourceLimits = estimateResourceLimitsFactory({ rpc: client.rpc });
    const shouldEstimateResourceLimits = config.estimateResourceLimits ?? true;
    const getComputeUnitLimitFromEstimate = config.getComputeUnitLimitFromEstimate ?? getDefaultComputeUnitLimitFromEstimate;
    const skipPreflight = config.skipPreflight ?? false;
    return createTransactionPlanExecutor({
      executeTransactionMessage: limitFunction(async (context, transactionMessage, executorConfig) => {
        executorConfig?.abortSignal?.throwIfAborted();
        const { value: latestBlockhash } = await client.rpc.getLatestBlockhash().send(executorConfig);
        let didSimulateToEstimate = false;
        const estimateAndSetResourceLimits = estimateAndSetResourceLimitsFactory(
          bufferAndRecoverResourceLimits(
            estimateResourceLimits,
            getComputeUnitLimitFromEstimate,
            skipPreflight,
            () => {
              didSimulateToEstimate = true;
            }
          )
        );
        const signedTransaction = await pipe(
          transactionMessage,
          (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
          (tx) => context.message = tx,
          // Skip the estimation step entirely when disabled, so the
          // message is sent with exactly the resource limits it carries.
          async (tx) => shouldEstimateResourceLimits ? await estimateAndSetResourceLimits(tx, executorConfig) : tx,
          async (tx) => context.message = await tx,
          async (tx) => await signTransactionMessageWithSigners(await tx, executorConfig),
          async (tx) => context.transaction = await tx
        );
        assertIsTransactionWithBlockhashLifetime(signedTransaction);
        const signature = getSignatureFromTransaction(signedTransaction);
        context.signature = signature;
        await sendAndConfirmTransaction(signedTransaction, {
          commitment: "confirmed",
          skipPreflight: skipPreflight || didSimulateToEstimate,
          ...executorConfig
        });
        return context;
      }, config.maxConcurrency ?? 10)
    });
  }
  function createSigningExecutor(client, config) {
    if (!client.rpc) {
      throw new Error(
        "An RPC instance is required on the client to create the RPC transaction plan signing executor. Please add the RPC plugin to your client before using this plugin."
      );
    }
    const shouldEstimateResourceLimits = config.estimateResourceLimits ?? true;
    const getComputeUnitLimitFromEstimate = config.getComputeUnitLimitFromEstimate ?? getDefaultComputeUnitLimitFromEstimate;
    const estimateResourceLimits = estimateResourceLimitsFactory({ rpc: client.rpc });
    const estimateAndSetResourceLimits = estimateAndSetResourceLimitsFactory(
      bufferAndRecoverResourceLimits(
        estimateResourceLimits,
        getComputeUnitLimitFromEstimate,
        /* skipPreflight */
        false
      )
    );
    const executeTransactionMessage = limitFunction(
      async (context, transactionMessage, executorConfig, getLatestBlockhashPromise) => {
        executorConfig.abortSignal?.throwIfAborted();
        const { value: latestBlockhash } = await getLatestBlockhashPromise();
        let message = setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, transactionMessage);
        context.message = message;
        if (shouldEstimateResourceLimits) {
          message = await estimateAndSetResourceLimits(message, executorConfig);
          context.message = message;
        }
        const transaction = await partiallySignTransactionMessageWithSigners(message, executorConfig);
        context.transaction = transaction;
        const transactionBase64 = getBase64EncodedWireTransaction(transaction);
        context.transactionBase64 = transactionBase64;
        const signature = Object.values(transaction.signatures)[0] ? getSignatureFromTransaction(transaction) : void 0;
        if (signature) {
          context.signature = signature;
        }
        return {
          ...signature ? { signature } : {},
          message,
          transaction,
          transactionBase64
        };
      },
      config.maxConcurrency ?? 10
    );
    return async (transactionPlan, executorConfig = {}) => {
      let latestBlockhashPromise;
      const getLatestBlockhashPromise = () => latestBlockhashPromise ??= client.rpc.getLatestBlockhash().send(executorConfig);
      const executor = createTransactionPlanExecutorWithConcurrentLeaves({
        executeTransactionMessage: (context, transactionMessage) => executeTransactionMessage(context, transactionMessage, executorConfig, getLatestBlockhashPromise)
      });
      return await executor(transactionPlan, executorConfig);
    };
  }
  var MIN_COMPUTE_UNIT_BUFFER = 300;
  var MAX_COMPUTE_UNIT_LIMIT3 = 14e5;
  var COMPUTE_UNIT_MARGIN_CAP = 5e5;
  var MAX_COMPUTE_UNIT_MARGIN = 0.1;
  var MIN_COMPUTE_UNIT_MARGIN = 0.02;
  function getDefaultComputeUnitLimitFromEstimate(estimatedComputeUnits) {
    const progress = Math.min(estimatedComputeUnits / COMPUTE_UNIT_MARGIN_CAP, 1);
    const margin = MAX_COMPUTE_UNIT_MARGIN - (MAX_COMPUTE_UNIT_MARGIN - MIN_COMPUTE_UNIT_MARGIN) * progress;
    const extraComputeUnits = Math.ceil(estimatedComputeUnits * margin);
    return estimatedComputeUnits + Math.max(MIN_COMPUTE_UNIT_BUFFER, extraComputeUnits);
  }
  function bufferAndRecoverResourceLimits(estimateResourceLimits, getComputeUnitLimitFromEstimate, skipPreflight, onSimulate) {
    return async (transactionMessage, config) => {
      let estimate;
      try {
        estimate = await estimateResourceLimits(transactionMessage, config);
      } catch (error) {
        if (skipPreflight && isSolanaError(error, SOLANA_ERROR__TRANSACTION__FAILED_WHEN_SIMULATING_TO_ESTIMATE_RESOURCE_LIMITS)) {
          const bigintUnits = error.context.unitsConsumed ?? 0n;
          const computeUnitLimit = bigintUnits > 4294967295n ? 4294967295 : Number(bigintUnits);
          estimate = error.context.loadedAccountsDataSize == null ? { computeUnitLimit } : { computeUnitLimit, loadedAccountsDataSizeLimit: error.context.loadedAccountsDataSize };
        } else {
          throw error;
        }
      }
      onSimulate?.();
      return {
        ...estimate,
        computeUnitLimit: Math.min(
          MAX_COMPUTE_UNIT_LIMIT3,
          Math.ceil(getComputeUnitLimitFromEstimate(estimate.computeUnitLimit))
        )
      };
    };
  }
  function limitFunction(fn2, maxConcurrency) {
    let running = 0;
    const queue = [];
    function process2() {
      if (running >= maxConcurrency || queue.length === 0) return;
      running++;
      const { args, resolve, reject } = queue.shift();
      Promise.resolve(fn2(...args)).then(resolve).catch(reject).finally(() => {
        running--;
        process2();
      });
    }
    return function(...args) {
      return new Promise((resolve, reject) => {
        queue.push({ args, reject, resolve });
        process2();
      });
    };
  }
  function rpcTransactionPlanner(config = {}) {
    return (client) => transactionPlanner(createPlanner(client, config))(client);
  }
  function createPlanner(client, config) {
    switch (config.version) {
      case "legacy":
      case 0:
        return createLegacyPlanner(client, config);
      default:
        return createV1Planner(client, config);
    }
  }
  function createV1Planner(client, config) {
    const { estimateResourceLimits = true, priorityFeeLamports, version: _version, ...plannerConfig } = config;
    return createTransactionPlanner({
      ...plannerConfig,
      createTransactionMessage: () => pipe(
        createTransactionMessage({ version: 1 }),
        (tx) => setTransactionMessageFeePayerSigner(client.payer, tx),
        (tx) => estimateResourceLimits ? fillTransactionMessageProvisoryResourceLimits(tx) : tx,
        (tx) => priorityFeeLamports === void 0 ? tx : setTransactionMessagePriorityFeeLamports(priorityFeeLamports, tx)
      )
    });
  }
  function createLegacyPlanner(client, config) {
    const { estimateResourceLimits = true, microLamportsPerComputeUnit, version, ...plannerConfig } = config;
    return createTransactionPlanner({
      ...plannerConfig,
      createTransactionMessage: () => pipe(
        createTransactionMessage({ version }),
        (tx) => setTransactionMessageFeePayerSigner(client.payer, tx),
        (tx) => estimateResourceLimits ? fillTransactionMessageProvisoryResourceLimits(tx) : tx,
        (tx) => microLamportsPerComputeUnit === void 0 ? tx : setTransactionMessageComputeUnitPrice(microLamportsPerComputeUnit, tx)
      )
    });
  }
  function solanaRpc(config) {
    return (client) => pipe(
      client,
      solanaRpcConnection(config),
      rpcGetMinimumBalance(),
      rpcTransactionPlanner(config.transactionConfig),
      rpcTransactionPlanSigningExecutor({
        estimateResourceLimits: config.transactionConfig?.estimateResourceLimits,
        getComputeUnitLimitFromEstimate: config.getComputeUnitLimitFromEstimate,
        maxConcurrency: config.maxConcurrency
      }),
      rpcTransactionPlanSendingExecutor({
        estimateResourceLimits: config.transactionConfig?.estimateResourceLimits,
        getComputeUnitLimitFromEstimate: config.getComputeUnitLimitFromEstimate,
        maxConcurrency: config.maxConcurrency,
        skipPreflight: config.skipPreflight
      })
    );
  }
  var LOCAL_VALIDATOR_RPC_URL = "http://127.0.0.1:8899";
  var LOCAL_VALIDATOR_RPC_SUBSCRIPTIONS_URL = "ws://127.0.0.1:8900";
  var LOCAL_VALIDATOR_RPC_SUBSCRIPTIONS_URLS = {
    [LOCAL_VALIDATOR_RPC_URL]: LOCAL_VALIDATOR_RPC_SUBSCRIPTIONS_URL,
    "http://localhost:8899": "ws://localhost:8900"
  };
  function deriveRpcSubscriptionsUrl(rpcUrl) {
    return LOCAL_VALIDATOR_RPC_SUBSCRIPTIONS_URLS[rpcUrl] ?? rpcUrl.replace(/^http/, "ws");
  }
  function solanaRpcConnection(config) {
    const rpc22 = createSolanaRpc(config.rpcUrl, config.rpcConfig);
    const rpcSubscriptionsUrl = config.rpcSubscriptionsUrl ?? deriveRpcSubscriptionsUrl(config.rpcUrl);
    const rpcSubscriptions = createSolanaRpcSubscriptions(
      rpcSubscriptionsUrl,
      config.rpcSubscriptionsConfig
    );
    return (client) => extendClient(client, { rpc: rpc22, rpcSubscriptions });
  }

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
  function addSelfFetchFunctions(client, codec) {
    const fetchMaybe = async (address2, config) => {
      const maybeAccount = await fetchEncodedAccount(client.rpc, address2, config);
      return decodeAccount(maybeAccount, codec);
    };
    const fetchAllMaybe = async (addresses2, config) => {
      const maybeAccounts = await fetchEncodedAccounts(client.rpc, addresses2, config);
      return maybeAccounts.map((maybeAccount) => decodeAccount(maybeAccount, codec));
    };
    const fetch2 = async (address2, config) => {
      const maybeAccount = await fetchMaybe(address2, config);
      assertAccountExists(maybeAccount);
      return maybeAccount;
    };
    const fetchAll = async (addresses2, config) => {
      const maybeAccounts = await fetchAllMaybe(addresses2, config);
      assertAccountsExist(maybeAccounts);
      return maybeAccounts;
    };
    const out = { ...codec, fetch: fetch2, fetchAll, fetchAllMaybe, fetchMaybe };
    return Object.freeze(out);
  }
  function addSelfPlanAndSendFunctions(client, input) {
    if (isPromiseLike(input)) {
      const newInput = input;
      newInput.planTransaction = async (config) => await client.planTransaction(await input, config);
      newInput.planTransactions = async (config) => await client.planTransactions(await input, config);
      newInput.sendTransaction = async (config) => await client.sendTransaction(await input, config);
      newInput.sendTransactions = async (config) => await client.sendTransactions(await input, config);
      return newInput;
    }
    return Object.freeze({
      ...input,
      planTransaction: (config) => client.planTransaction(input, config),
      planTransactions: (config) => client.planTransactions(input, config),
      sendTransaction: (config) => client.sendTransaction(input, config),
      sendTransactions: (config) => client.sendTransactions(input, config)
    });
  }
  function isPromiseLike(item) {
    return !!item && (typeof item === "object" || typeof item === "function") && typeof item.then === "function";
  }

  // node_modules/@solana-program/system/dist/src/index.mjs
  var NonceState = /* @__PURE__ */ ((NonceState2) => {
    NonceState2[NonceState2["Uninitialized"] = 0] = "Uninitialized";
    NonceState2[NonceState2["Initialized"] = 1] = "Initialized";
    return NonceState2;
  })(NonceState || {});
  function getNonceStateEncoder() {
    return getEnumEncoder(NonceState, { size: getU32Encoder() });
  }
  function getNonceStateDecoder() {
    return getEnumDecoder(NonceState, { size: getU32Decoder() });
  }
  var NonceVersion = /* @__PURE__ */ ((NonceVersion2) => {
    NonceVersion2[NonceVersion2["Legacy"] = 0] = "Legacy";
    NonceVersion2[NonceVersion2["Current"] = 1] = "Current";
    return NonceVersion2;
  })(NonceVersion || {});
  function getNonceVersionEncoder() {
    return getEnumEncoder(NonceVersion, { size: getU32Encoder() });
  }
  function getNonceVersionDecoder() {
    return getEnumDecoder(NonceVersion, { size: getU32Decoder() });
  }
  function getNonceEncoder() {
    return getStructEncoder([
      ["version", getNonceVersionEncoder()],
      ["state", getNonceStateEncoder()],
      ["authority", getAddressEncoder()],
      ["blockhash", getAddressEncoder()],
      ["lamportsPerSignature", getU64Encoder()]
    ]);
  }
  function getNonceDecoder() {
    return getStructDecoder([
      ["version", getNonceVersionDecoder()],
      ["state", getNonceStateDecoder()],
      ["authority", getAddressDecoder()],
      ["blockhash", getAddressDecoder()],
      ["lamportsPerSignature", getU64Decoder()]
    ]);
  }
  function getNonceCodec() {
    return combineCodec(getNonceEncoder(), getNonceDecoder());
  }
  var ADVANCE_NONCE_ACCOUNT_DISCRIMINATOR = 4;
  function getAdvanceNonceAccountInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU32Encoder()]]), (value) => ({
      ...value,
      discriminator: ADVANCE_NONCE_ACCOUNT_DISCRIMINATOR
    }));
  }
  function getAdvanceNonceAccountInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU32Decoder()]]);
  }
  function getAdvanceNonceAccountInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      nonceAccount: { value: input.nonceAccount ?? null, isSigner: false, isWritable: true },
      recentBlockhashesSysvar: { value: input.recentBlockhashesSysvar ?? null, isSigner: false, isWritable: false },
      nonceAuthority: { value: input.nonceAuthority ?? null, isSigner: true, isWritable: false }
    };
    const accounts = originalAccounts;
    if (!accounts.recentBlockhashesSysvar.value) {
      accounts.recentBlockhashesSysvar.value = "SysvarRecentB1ockHashes11111111111111111111";
    }
    return Object.freeze({
      accounts: [
        getAccountMeta("nonceAccount", accounts.nonceAccount),
        getAccountMeta("recentBlockhashesSysvar", accounts.recentBlockhashesSysvar),
        getAccountMeta("nonceAuthority", accounts.nonceAuthority)
      ],
      data: getAdvanceNonceAccountInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseAdvanceNonceAccountInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        nonceAccount: getNextAccount(),
        recentBlockhashesSysvar: getNextAccount(),
        nonceAuthority: getNextAccount()
      },
      data: getAdvanceNonceAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ALLOCATE_DISCRIMINATOR = 8;
  function getAllocateInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["space", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: ALLOCATE_DISCRIMINATOR })
    );
  }
  function getAllocateInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["space", getU64Decoder()]
    ]);
  }
  function getAllocateInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = { newAccount: { value: input.newAccount ?? null, isSigner: true, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [getAccountMeta("newAccount", accounts.newAccount)],
      data: getAllocateInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseAllocateInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { newAccount: getNextAccount() },
      data: getAllocateInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ALLOCATE_WITH_SEED_DISCRIMINATOR = 9;
  function getAllocateWithSeedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["base", getAddressEncoder()],
        ["seed", addEncoderSizePrefix(getUtf8Encoder(), getU64Encoder())],
        ["space", getU64Encoder()],
        ["programAddress", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: ALLOCATE_WITH_SEED_DISCRIMINATOR })
    );
  }
  function getAllocateWithSeedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["base", getAddressDecoder()],
      ["seed", addDecoderSizePrefix(getUtf8Decoder(), getU64Decoder())],
      ["space", getU64Decoder()],
      ["programAddress", getAddressDecoder()]
    ]);
  }
  function getAllocateWithSeedInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      newAccount: { value: input.newAccount ?? null, isSigner: false, isWritable: true },
      baseAccount: { value: input.baseAccount ?? null, isSigner: true, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [
        getAccountMeta("newAccount", accounts.newAccount),
        getAccountMeta("baseAccount", accounts.baseAccount)
      ],
      data: getAllocateWithSeedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseAllocateWithSeedInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { newAccount: getNextAccount(), baseAccount: getNextAccount() },
      data: getAllocateWithSeedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ASSIGN_DISCRIMINATOR = 1;
  function getAssignInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["programAddress", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: ASSIGN_DISCRIMINATOR })
    );
  }
  function getAssignInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["programAddress", getAddressDecoder()]
    ]);
  }
  function getAssignInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = { account: { value: input.account ?? null, isSigner: true, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [getAccountMeta("account", accounts.account)],
      data: getAssignInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseAssignInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount() },
      data: getAssignInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ASSIGN_WITH_SEED_DISCRIMINATOR = 10;
  function getAssignWithSeedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["base", getAddressEncoder()],
        ["seed", addEncoderSizePrefix(getUtf8Encoder(), getU64Encoder())],
        ["programAddress", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: ASSIGN_WITH_SEED_DISCRIMINATOR })
    );
  }
  function getAssignWithSeedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["base", getAddressDecoder()],
      ["seed", addDecoderSizePrefix(getUtf8Decoder(), getU64Decoder())],
      ["programAddress", getAddressDecoder()]
    ]);
  }
  function getAssignWithSeedInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      account: { value: input.account ?? null, isSigner: false, isWritable: true },
      baseAccount: { value: input.baseAccount ?? null, isSigner: true, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [getAccountMeta("account", accounts.account), getAccountMeta("baseAccount", accounts.baseAccount)],
      data: getAssignWithSeedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseAssignWithSeedInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), baseAccount: getNextAccount() },
      data: getAssignWithSeedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var AUTHORIZE_NONCE_ACCOUNT_DISCRIMINATOR = 7;
  function getAuthorizeNonceAccountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["newNonceAuthority", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: AUTHORIZE_NONCE_ACCOUNT_DISCRIMINATOR })
    );
  }
  function getAuthorizeNonceAccountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["newNonceAuthority", getAddressDecoder()]
    ]);
  }
  function getAuthorizeNonceAccountInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      nonceAccount: { value: input.nonceAccount ?? null, isSigner: false, isWritable: true },
      nonceAuthority: { value: input.nonceAuthority ?? null, isSigner: true, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [
        getAccountMeta("nonceAccount", accounts.nonceAccount),
        getAccountMeta("nonceAuthority", accounts.nonceAuthority)
      ],
      data: getAuthorizeNonceAccountInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseAuthorizeNonceAccountInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { nonceAccount: getNextAccount(), nonceAuthority: getNextAccount() },
      data: getAuthorizeNonceAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CREATE_ACCOUNT_DISCRIMINATOR = 0;
  function getCreateAccountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["lamports", getU64Encoder()],
        ["space", getU64Encoder()],
        ["programAddress", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: CREATE_ACCOUNT_DISCRIMINATOR })
    );
  }
  function getCreateAccountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["lamports", getU64Decoder()],
      ["space", getU64Decoder()],
      ["programAddress", getAddressDecoder()]
    ]);
  }
  function getCreateAccountInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      payer: { value: input.payer ?? null, isSigner: true, isWritable: true },
      newAccount: { value: input.newAccount ?? null, isSigner: true, isWritable: true }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const byteDelta = [Number(args.space) + BASE_ACCOUNT_SIZE].reduce((a, b) => a + b, 0);
    return Object.freeze({
      accounts: [getAccountMeta("payer", accounts.payer), getAccountMeta("newAccount", accounts.newAccount)],
      byteDelta,
      data: getCreateAccountInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseCreateAccountInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { payer: getNextAccount(), newAccount: getNextAccount() },
      data: getCreateAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CREATE_ACCOUNT_ALLOW_PREFUND_DISCRIMINATOR = 13;
  function getCreateAccountAllowPrefundInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["lamports", getU64Encoder()],
        ["space", getU64Encoder()],
        ["programAddress", getAddressEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CREATE_ACCOUNT_ALLOW_PREFUND_DISCRIMINATOR,
        lamports: value.lamports ?? 0
      })
    );
  }
  function getCreateAccountAllowPrefundInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["lamports", getU64Decoder()],
      ["space", getU64Decoder()],
      ["programAddress", getAddressDecoder()]
    ]);
  }
  function getCreateAccountAllowPrefundInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      newAccount: { value: input.newAccount ?? null, isSigner: true, isWritable: true },
      payer: { value: input.payer ?? null, isSigner: true, isWritable: true }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const byteDelta = [Number(args.space) + BASE_ACCOUNT_SIZE].reduce((a, b) => a + b, 0);
    return Object.freeze({
      accounts: [getAccountMeta("newAccount", accounts.newAccount), getAccountMeta("payer", accounts.payer)].filter(
        (x) => x !== void 0
      ),
      byteDelta,
      data: getCreateAccountAllowPrefundInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseCreateAccountAllowPrefundInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 1;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { newAccount: getNextAccount(), payer: getNextOptionalAccount() },
      data: getCreateAccountAllowPrefundInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CREATE_ACCOUNT_WITH_SEED_DISCRIMINATOR = 3;
  function getCreateAccountWithSeedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["base", getAddressEncoder()],
        ["seed", addEncoderSizePrefix(getUtf8Encoder(), getU64Encoder())],
        ["amount", getU64Encoder()],
        ["space", getU64Encoder()],
        ["programAddress", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: CREATE_ACCOUNT_WITH_SEED_DISCRIMINATOR })
    );
  }
  function getCreateAccountWithSeedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["base", getAddressDecoder()],
      ["seed", addDecoderSizePrefix(getUtf8Decoder(), getU64Decoder())],
      ["amount", getU64Decoder()],
      ["space", getU64Decoder()],
      ["programAddress", getAddressDecoder()]
    ]);
  }
  function getCreateAccountWithSeedInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      payer: { value: input.payer ?? null, isSigner: true, isWritable: true },
      newAccount: { value: input.newAccount ?? null, isSigner: false, isWritable: true },
      baseAccount: { value: input.baseAccount ?? null, isSigner: true, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [
        getAccountMeta("payer", accounts.payer),
        getAccountMeta("newAccount", accounts.newAccount),
        getAccountMeta("baseAccount", accounts.baseAccount)
      ].filter((x) => x !== void 0),
      data: getCreateAccountWithSeedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseCreateAccountWithSeedInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 2;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { payer: getNextAccount(), newAccount: getNextAccount(), baseAccount: getNextOptionalAccount() },
      data: getCreateAccountWithSeedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_NONCE_ACCOUNT_DISCRIMINATOR = 6;
  function getInitializeNonceAccountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["nonceAuthority", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_NONCE_ACCOUNT_DISCRIMINATOR })
    );
  }
  function getInitializeNonceAccountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["nonceAuthority", getAddressDecoder()]
    ]);
  }
  function getInitializeNonceAccountInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      nonceAccount: { value: input.nonceAccount ?? null, isSigner: false, isWritable: true },
      recentBlockhashesSysvar: { value: input.recentBlockhashesSysvar ?? null, isSigner: false, isWritable: false },
      rentSysvar: { value: input.rentSysvar ?? null, isSigner: false, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.recentBlockhashesSysvar.value) {
      accounts.recentBlockhashesSysvar.value = "SysvarRecentB1ockHashes11111111111111111111";
    }
    if (!accounts.rentSysvar.value) {
      accounts.rentSysvar.value = "SysvarRent111111111111111111111111111111111";
    }
    return Object.freeze({
      accounts: [
        getAccountMeta("nonceAccount", accounts.nonceAccount),
        getAccountMeta("recentBlockhashesSysvar", accounts.recentBlockhashesSysvar),
        getAccountMeta("rentSysvar", accounts.rentSysvar)
      ],
      data: getInitializeNonceAccountInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeNonceAccountInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        nonceAccount: getNextAccount(),
        recentBlockhashesSysvar: getNextAccount(),
        rentSysvar: getNextAccount()
      },
      data: getInitializeNonceAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getTransferSolInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["amount", getU64Decoder()]
    ]);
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
  function parseTransferSolInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { source: getNextAccount(), destination: getNextAccount() },
      data: getTransferSolInstructionDataDecoder().decode(instruction.data)
    };
  }
  var TRANSFER_SOL_WITH_SEED_DISCRIMINATOR = 11;
  function getTransferSolWithSeedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["amount", getU64Encoder()],
        ["fromSeed", addEncoderSizePrefix(getUtf8Encoder(), getU64Encoder())],
        ["fromOwner", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: TRANSFER_SOL_WITH_SEED_DISCRIMINATOR })
    );
  }
  function getTransferSolWithSeedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["amount", getU64Decoder()],
      ["fromSeed", addDecoderSizePrefix(getUtf8Decoder(), getU64Decoder())],
      ["fromOwner", getAddressDecoder()]
    ]);
  }
  function getTransferSolWithSeedInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      source: { value: input.source ?? null, isSigner: false, isWritable: true },
      baseAccount: { value: input.baseAccount ?? null, isSigner: true, isWritable: false },
      destination: { value: input.destination ?? null, isSigner: false, isWritable: true }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("baseAccount", accounts.baseAccount),
        getAccountMeta("destination", accounts.destination)
      ],
      data: getTransferSolWithSeedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseTransferSolWithSeedInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { source: getNextAccount(), baseAccount: getNextAccount(), destination: getNextAccount() },
      data: getTransferSolWithSeedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPGRADE_NONCE_ACCOUNT_DISCRIMINATOR = 12;
  function getUpgradeNonceAccountInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU32Encoder()]]), (value) => ({
      ...value,
      discriminator: UPGRADE_NONCE_ACCOUNT_DISCRIMINATOR
    }));
  }
  function getUpgradeNonceAccountInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU32Decoder()]]);
  }
  function getUpgradeNonceAccountInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = { nonceAccount: { value: input.nonceAccount ?? null, isSigner: false, isWritable: true } };
    const accounts = originalAccounts;
    return Object.freeze({
      accounts: [getAccountMeta("nonceAccount", accounts.nonceAccount)],
      data: getUpgradeNonceAccountInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseUpgradeNonceAccountInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { nonceAccount: getNextAccount() },
      data: getUpgradeNonceAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var WITHDRAW_NONCE_ACCOUNT_DISCRIMINATOR = 5;
  function getWithdrawNonceAccountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["withdrawAmount", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: WITHDRAW_NONCE_ACCOUNT_DISCRIMINATOR })
    );
  }
  function getWithdrawNonceAccountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU32Decoder()],
      ["withdrawAmount", getU64Decoder()]
    ]);
  }
  function getWithdrawNonceAccountInstruction(input, config) {
    const programAddressInput = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS2;
    const programAddress = typeof programAddressInput === "string" ? programAddressInput : programAddressInput.address;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    const originalAccounts = {
      nonceAccount: { value: input.nonceAccount ?? null, isSigner: false, isWritable: true },
      recipientAccount: { value: input.recipientAccount ?? null, isSigner: false, isWritable: true },
      recentBlockhashesSysvar: { value: input.recentBlockhashesSysvar ?? null, isSigner: false, isWritable: false },
      rentSysvar: { value: input.rentSysvar ?? null, isSigner: false, isWritable: false },
      nonceAuthority: { value: input.nonceAuthority ?? null, isSigner: true, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.recentBlockhashesSysvar.value) {
      accounts.recentBlockhashesSysvar.value = "SysvarRecentB1ockHashes11111111111111111111";
    }
    if (!accounts.rentSysvar.value) {
      accounts.rentSysvar.value = "SysvarRent111111111111111111111111111111111";
    }
    return Object.freeze({
      accounts: [
        getAccountMeta("nonceAccount", accounts.nonceAccount),
        getAccountMeta("recipientAccount", accounts.recipientAccount),
        getAccountMeta("recentBlockhashesSysvar", accounts.recentBlockhashesSysvar),
        getAccountMeta("rentSysvar", accounts.rentSysvar),
        getAccountMeta("nonceAuthority", accounts.nonceAuthority)
      ],
      data: getWithdrawNonceAccountInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseWithdrawNonceAccountInstruction(instruction) {
    if (instruction.accounts.length < 5) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 5
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        nonceAccount: getNextAccount(),
        recipientAccount: getNextAccount(),
        recentBlockhashesSysvar: getNextAccount(),
        rentSysvar: getNextAccount(),
        nonceAuthority: getNextAccount()
      },
      data: getWithdrawNonceAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var SYSTEM_PROGRAM_ADDRESS2 = "11111111111111111111111111111111";
  function identifySystemInstruction(instruction) {
    const data = "data" in instruction ? instruction.data : instruction;
    if (containsBytes(data, getU32Encoder().encode(0), 0)) {
      return 0;
    }
    if (containsBytes(data, getU32Encoder().encode(1), 0)) {
      return 1;
    }
    if (containsBytes(data, getU32Encoder().encode(2), 0)) {
      return 2;
    }
    if (containsBytes(data, getU32Encoder().encode(3), 0)) {
      return 3;
    }
    if (containsBytes(data, getU32Encoder().encode(4), 0)) {
      return 4;
    }
    if (containsBytes(data, getU32Encoder().encode(5), 0)) {
      return 5;
    }
    if (containsBytes(data, getU32Encoder().encode(6), 0)) {
      return 6;
    }
    if (containsBytes(data, getU32Encoder().encode(7), 0)) {
      return 7;
    }
    if (containsBytes(data, getU32Encoder().encode(8), 0)) {
      return 8;
    }
    if (containsBytes(data, getU32Encoder().encode(9), 0)) {
      return 9;
    }
    if (containsBytes(data, getU32Encoder().encode(10), 0)) {
      return 10;
    }
    if (containsBytes(data, getU32Encoder().encode(11), 0)) {
      return 11;
    }
    if (containsBytes(data, getU32Encoder().encode(12), 0)) {
      return 12;
    }
    if (containsBytes(data, getU32Encoder().encode(13), 0)) {
      return 13;
    }
    throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_INSTRUCTION, {
      instructionData: data,
      programName: "system"
    });
  }
  function parseSystemInstruction(instruction) {
    const instructionType = identifySystemInstruction(instruction);
    switch (instructionType) {
      case 0: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 0, ...parseCreateAccountInstruction(instruction) };
      }
      case 1: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 1, ...parseAssignInstruction(instruction) };
      }
      case 2: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 2, ...parseTransferSolInstruction(instruction) };
      }
      case 3: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 3,
          ...parseCreateAccountWithSeedInstruction(instruction)
        };
      }
      case 4: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 4,
          ...parseAdvanceNonceAccountInstruction(instruction)
        };
      }
      case 5: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 5,
          ...parseWithdrawNonceAccountInstruction(instruction)
        };
      }
      case 6: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 6,
          ...parseInitializeNonceAccountInstruction(instruction)
        };
      }
      case 7: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 7,
          ...parseAuthorizeNonceAccountInstruction(instruction)
        };
      }
      case 8: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 8, ...parseAllocateInstruction(instruction) };
      }
      case 9: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 9,
          ...parseAllocateWithSeedInstruction(instruction)
        };
      }
      case 10: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 10,
          ...parseAssignWithSeedInstruction(instruction)
        };
      }
      case 11: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 11,
          ...parseTransferSolWithSeedInstruction(instruction)
        };
      }
      case 12: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 12,
          ...parseUpgradeNonceAccountInstruction(instruction)
        };
      }
      case 13: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 13,
          ...parseCreateAccountAllowPrefundInstruction(instruction)
        };
      }
      default:
        throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_INSTRUCTION_TYPE, {
          instructionType,
          programName: "system"
        });
    }
  }
  function systemProgram(config = {}) {
    return (client) => {
      return extendClient(client, {
        system: {
          accounts: { nonce: addSelfFetchFunctions(client, getNonceCodec()) },
          instructions: {
            createAccount: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getCreateAccountInstruction(
                { ...input, payer: input.payer ?? client.payer },
                { programAddress: instructionConfig?.programAddress ?? config.programAddress }
              )
            ),
            assign: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getAssignInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            transferSol: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getTransferSolInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            createAccountWithSeed: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getCreateAccountWithSeedInstruction(
                { ...input, payer: input.payer ?? client.payer },
                { programAddress: instructionConfig?.programAddress ?? config.programAddress }
              )
            ),
            advanceNonceAccount: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getAdvanceNonceAccountInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            withdrawNonceAccount: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getWithdrawNonceAccountInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            initializeNonceAccount: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getInitializeNonceAccountInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            authorizeNonceAccount: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getAuthorizeNonceAccountInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            allocate: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getAllocateInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            allocateWithSeed: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getAllocateWithSeedInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            assignWithSeed: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getAssignWithSeedInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            transferSolWithSeed: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getTransferSolWithSeedInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            upgradeNonceAccount: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getUpgradeNonceAccountInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            ),
            createAccountAllowPrefund: (input, instructionConfig) => addSelfPlanAndSendFunctions(
              client,
              getCreateAccountAllowPrefundInstruction(input, {
                programAddress: instructionConfig?.programAddress ?? config.programAddress
              })
            )
          },
          identifyInstruction: identifySystemInstruction,
          parseInstruction: parseSystemInstruction
        }
      });
    };
  }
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
  var AccountState = /* @__PURE__ */ ((AccountState2) => {
    AccountState2[AccountState2["Uninitialized"] = 0] = "Uninitialized";
    AccountState2[AccountState2["Initialized"] = 1] = "Initialized";
    AccountState2[AccountState2["Frozen"] = 2] = "Frozen";
    return AccountState2;
  })(AccountState || {});
  function getAccountStateEncoder() {
    return getEnumEncoder(AccountState);
  }
  function getAccountStateDecoder() {
    return getEnumDecoder(AccountState);
  }
  var AuthorityType = /* @__PURE__ */ ((AuthorityType2) => {
    AuthorityType2[AuthorityType2["MintTokens"] = 0] = "MintTokens";
    AuthorityType2[AuthorityType2["FreezeAccount"] = 1] = "FreezeAccount";
    AuthorityType2[AuthorityType2["AccountOwner"] = 2] = "AccountOwner";
    AuthorityType2[AuthorityType2["CloseAccount"] = 3] = "CloseAccount";
    AuthorityType2[AuthorityType2["TransferFeeConfig"] = 4] = "TransferFeeConfig";
    AuthorityType2[AuthorityType2["WithheldWithdraw"] = 5] = "WithheldWithdraw";
    AuthorityType2[AuthorityType2["CloseMint"] = 6] = "CloseMint";
    AuthorityType2[AuthorityType2["InterestRate"] = 7] = "InterestRate";
    AuthorityType2[AuthorityType2["PermanentDelegate"] = 8] = "PermanentDelegate";
    AuthorityType2[AuthorityType2["ConfidentialTransferMint"] = 9] = "ConfidentialTransferMint";
    AuthorityType2[AuthorityType2["TransferHookProgramId"] = 10] = "TransferHookProgramId";
    AuthorityType2[AuthorityType2["ConfidentialTransferFeeConfig"] = 11] = "ConfidentialTransferFeeConfig";
    AuthorityType2[AuthorityType2["MetadataPointer"] = 12] = "MetadataPointer";
    AuthorityType2[AuthorityType2["GroupPointer"] = 13] = "GroupPointer";
    AuthorityType2[AuthorityType2["GroupMemberPointer"] = 14] = "GroupMemberPointer";
    AuthorityType2[AuthorityType2["ScaledUiAmount"] = 15] = "ScaledUiAmount";
    AuthorityType2[AuthorityType2["Pause"] = 16] = "Pause";
    AuthorityType2[AuthorityType2["PermissionedBurn"] = 17] = "PermissionedBurn";
    return AuthorityType2;
  })(AuthorityType || {});
  function getAuthorityTypeEncoder() {
    return getEnumEncoder(AuthorityType);
  }
  function getAuthorityTypeDecoder() {
    return getEnumDecoder(AuthorityType);
  }
  function getDecryptableBalanceEncoder() {
    return fixEncoderSize(getBytesEncoder(), 36);
  }
  function getDecryptableBalanceDecoder() {
    return fixDecoderSize(getBytesDecoder(), 36);
  }
  function getEncryptedBalanceEncoder() {
    return fixEncoderSize(getBytesEncoder(), 64);
  }
  function getEncryptedBalanceDecoder() {
    return fixDecoderSize(getBytesDecoder(), 64);
  }
  var ExtensionType = /* @__PURE__ */ ((ExtensionType2) => {
    ExtensionType2[ExtensionType2["Uninitialized"] = 0] = "Uninitialized";
    ExtensionType2[ExtensionType2["TransferFeeConfig"] = 1] = "TransferFeeConfig";
    ExtensionType2[ExtensionType2["TransferFeeAmount"] = 2] = "TransferFeeAmount";
    ExtensionType2[ExtensionType2["MintCloseAuthority"] = 3] = "MintCloseAuthority";
    ExtensionType2[ExtensionType2["ConfidentialTransferMint"] = 4] = "ConfidentialTransferMint";
    ExtensionType2[ExtensionType2["ConfidentialTransferAccount"] = 5] = "ConfidentialTransferAccount";
    ExtensionType2[ExtensionType2["DefaultAccountState"] = 6] = "DefaultAccountState";
    ExtensionType2[ExtensionType2["ImmutableOwner"] = 7] = "ImmutableOwner";
    ExtensionType2[ExtensionType2["MemoTransfer"] = 8] = "MemoTransfer";
    ExtensionType2[ExtensionType2["NonTransferable"] = 9] = "NonTransferable";
    ExtensionType2[ExtensionType2["InterestBearingConfig"] = 10] = "InterestBearingConfig";
    ExtensionType2[ExtensionType2["CpiGuard"] = 11] = "CpiGuard";
    ExtensionType2[ExtensionType2["PermanentDelegate"] = 12] = "PermanentDelegate";
    ExtensionType2[ExtensionType2["NonTransferableAccount"] = 13] = "NonTransferableAccount";
    ExtensionType2[ExtensionType2["TransferHook"] = 14] = "TransferHook";
    ExtensionType2[ExtensionType2["TransferHookAccount"] = 15] = "TransferHookAccount";
    ExtensionType2[ExtensionType2["ConfidentialTransferFee"] = 16] = "ConfidentialTransferFee";
    ExtensionType2[ExtensionType2["ConfidentialTransferFeeAmount"] = 17] = "ConfidentialTransferFeeAmount";
    ExtensionType2[ExtensionType2["MetadataPointer"] = 18] = "MetadataPointer";
    ExtensionType2[ExtensionType2["TokenMetadata"] = 19] = "TokenMetadata";
    ExtensionType2[ExtensionType2["GroupPointer"] = 20] = "GroupPointer";
    ExtensionType2[ExtensionType2["TokenGroup"] = 21] = "TokenGroup";
    ExtensionType2[ExtensionType2["GroupMemberPointer"] = 22] = "GroupMemberPointer";
    ExtensionType2[ExtensionType2["TokenGroupMember"] = 23] = "TokenGroupMember";
    ExtensionType2[ExtensionType2["ConfidentialMintBurn"] = 24] = "ConfidentialMintBurn";
    ExtensionType2[ExtensionType2["ScaledUiAmountConfig"] = 25] = "ScaledUiAmountConfig";
    ExtensionType2[ExtensionType2["PausableConfig"] = 26] = "PausableConfig";
    ExtensionType2[ExtensionType2["PausableAccount"] = 27] = "PausableAccount";
    ExtensionType2[ExtensionType2["PermissionedBurn"] = 28] = "PermissionedBurn";
    return ExtensionType2;
  })(ExtensionType || {});
  function getExtensionTypeEncoder() {
    return getEnumEncoder(ExtensionType, { size: getU16Encoder() });
  }
  function getExtensionTypeDecoder() {
    return getEnumDecoder(ExtensionType, { size: getU16Decoder() });
  }
  function getTokenMetadataFieldEncoder() {
    return getDiscriminatedUnionEncoder([
      ["Name", getUnitEncoder()],
      ["Symbol", getUnitEncoder()],
      ["Uri", getUnitEncoder()],
      [
        "Key",
        getStructEncoder([["fields", getTupleEncoder([addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())])]])
      ]
    ]);
  }
  function getTokenMetadataFieldDecoder() {
    return getDiscriminatedUnionDecoder([
      ["Name", getUnitDecoder()],
      ["Symbol", getUnitDecoder()],
      ["Uri", getUnitDecoder()],
      [
        "Key",
        getStructDecoder([["fields", getTupleDecoder([addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())])]])
      ]
    ]);
  }
  function getTransferFeeEncoder() {
    return getStructEncoder([
      ["epoch", getU64Encoder()],
      ["maximumFee", getU64Encoder()],
      ["transferFeeBasisPoints", getU16Encoder()]
    ]);
  }
  function getTransferFeeDecoder() {
    return getStructDecoder([
      ["epoch", getU64Decoder()],
      ["maximumFee", getU64Decoder()],
      ["transferFeeBasisPoints", getU16Decoder()]
    ]);
  }
  function getExtensionEncoder() {
    return getDiscriminatedUnionEncoder(
      [
        ["Uninitialized", getUnitEncoder()],
        [
          "TransferFeeConfig",
          addEncoderSizePrefix(
            getStructEncoder([
              ["transferFeeConfigAuthority", getAddressEncoder()],
              ["withdrawWithheldAuthority", getAddressEncoder()],
              ["withheldAmount", getU64Encoder()],
              ["olderTransferFee", getTransferFeeEncoder()],
              ["newerTransferFee", getTransferFeeEncoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "TransferFeeAmount",
          addEncoderSizePrefix(getStructEncoder([["withheldAmount", getU64Encoder()]]), getU16Encoder())
        ],
        [
          "MintCloseAuthority",
          addEncoderSizePrefix(getStructEncoder([["closeAuthority", getAddressEncoder()]]), getU16Encoder())
        ],
        [
          "ConfidentialTransferMint",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
              ["autoApproveNewAccounts", getBooleanEncoder()],
              [
                "auditorElgamalPubkey",
                getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })
              ]
            ]),
            getU16Encoder()
          )
        ],
        [
          "ConfidentialTransferAccount",
          addEncoderSizePrefix(
            getStructEncoder([
              ["approved", getBooleanEncoder()],
              ["elgamalPubkey", getAddressEncoder()],
              ["pendingBalanceLow", getEncryptedBalanceEncoder()],
              ["pendingBalanceHigh", getEncryptedBalanceEncoder()],
              ["availableBalance", getEncryptedBalanceEncoder()],
              ["decryptableAvailableBalance", getDecryptableBalanceEncoder()],
              ["allowConfidentialCredits", getBooleanEncoder()],
              ["allowNonConfidentialCredits", getBooleanEncoder()],
              ["pendingBalanceCreditCounter", getU64Encoder()],
              ["maximumPendingBalanceCreditCounter", getU64Encoder()],
              ["expectedPendingBalanceCreditCounter", getU64Encoder()],
              ["actualPendingBalanceCreditCounter", getU64Encoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "DefaultAccountState",
          addEncoderSizePrefix(getStructEncoder([["state", getAccountStateEncoder()]]), getU16Encoder())
        ],
        ["ImmutableOwner", addEncoderSizePrefix(getStructEncoder([]), getU16Encoder())],
        [
          "MemoTransfer",
          addEncoderSizePrefix(
            getStructEncoder([["requireIncomingTransferMemos", getBooleanEncoder()]]),
            getU16Encoder()
          )
        ],
        ["NonTransferable", addEncoderSizePrefix(getStructEncoder([]), getU16Encoder())],
        [
          "InterestBearingConfig",
          addEncoderSizePrefix(
            getStructEncoder([
              ["rateAuthority", getAddressEncoder()],
              ["initializationTimestamp", getU64Encoder()],
              ["preUpdateAverageRate", getI16Encoder()],
              ["lastUpdateTimestamp", getU64Encoder()],
              ["currentRate", getI16Encoder()]
            ]),
            getU16Encoder()
          )
        ],
        ["CpiGuard", addEncoderSizePrefix(getStructEncoder([["lockCpi", getBooleanEncoder()]]), getU16Encoder())],
        [
          "PermanentDelegate",
          addEncoderSizePrefix(getStructEncoder([["delegate", getAddressEncoder()]]), getU16Encoder())
        ],
        ["NonTransferableAccount", addEncoderSizePrefix(getStructEncoder([]), getU16Encoder())],
        [
          "TransferHook",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getAddressEncoder()],
              ["programId", getAddressEncoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "TransferHookAccount",
          addEncoderSizePrefix(getStructEncoder([["transferring", getBooleanEncoder()]]), getU16Encoder())
        ],
        [
          "ConfidentialTransferFee",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
              ["elgamalPubkey", getAddressEncoder()],
              ["harvestToMintEnabled", getBooleanEncoder()],
              ["withheldAmount", getEncryptedBalanceEncoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "ConfidentialTransferFeeAmount",
          addEncoderSizePrefix(
            getStructEncoder([["withheldAmount", getEncryptedBalanceEncoder()]]),
            getU16Encoder()
          )
        ],
        [
          "MetadataPointer",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
              [
                "metadataAddress",
                getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })
              ]
            ]),
            getU16Encoder()
          )
        ],
        [
          "TokenMetadata",
          addEncoderSizePrefix(
            getStructEncoder([
              [
                "updateAuthority",
                getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })
              ],
              ["mint", getAddressEncoder()],
              ["name", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())],
              ["symbol", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())],
              ["uri", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())],
              [
                "additionalMetadata",
                getMapEncoder(
                  addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder()),
                  addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())
                )
              ]
            ]),
            getU16Encoder()
          )
        ],
        [
          "GroupPointer",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
              ["groupAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
            ]),
            getU16Encoder()
          )
        ],
        [
          "TokenGroup",
          addEncoderSizePrefix(
            getStructEncoder([
              [
                "updateAuthority",
                getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })
              ],
              ["mint", getAddressEncoder()],
              ["size", getU64Encoder()],
              ["maxSize", getU64Encoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "GroupMemberPointer",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
              ["memberAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
            ]),
            getU16Encoder()
          )
        ],
        [
          "TokenGroupMember",
          addEncoderSizePrefix(
            getStructEncoder([
              ["mint", getAddressEncoder()],
              ["group", getAddressEncoder()],
              ["memberNumber", getU64Encoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "ConfidentialMintBurn",
          addEncoderSizePrefix(
            getStructEncoder([
              ["confidentialSupply", getEncryptedBalanceEncoder()],
              ["decryptableSupply", getDecryptableBalanceEncoder()],
              ["supplyElgamalPubkey", getAddressEncoder()],
              ["pendingBurn", getEncryptedBalanceEncoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "ScaledUiAmountConfig",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getAddressEncoder()],
              ["multiplier", getF64Encoder()],
              ["newMultiplierEffectiveTimestamp", getU64Encoder()],
              ["newMultiplier", getF64Encoder()]
            ]),
            getU16Encoder()
          )
        ],
        [
          "PausableConfig",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
              ["paused", getBooleanEncoder()]
            ]),
            getU16Encoder()
          )
        ],
        ["PausableAccount", addEncoderSizePrefix(getStructEncoder([]), getU16Encoder())],
        [
          "PermissionedBurn",
          addEncoderSizePrefix(
            getStructEncoder([
              ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
            ]),
            getU16Encoder()
          )
        ]
      ],
      { size: getU16Encoder() }
    );
  }
  function getExtensionDecoder() {
    return getDiscriminatedUnionDecoder(
      [
        ["Uninitialized", getUnitDecoder()],
        [
          "TransferFeeConfig",
          addDecoderSizePrefix(
            getStructDecoder([
              ["transferFeeConfigAuthority", getAddressDecoder()],
              ["withdrawWithheldAuthority", getAddressDecoder()],
              ["withheldAmount", getU64Decoder()],
              ["olderTransferFee", getTransferFeeDecoder()],
              ["newerTransferFee", getTransferFeeDecoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "TransferFeeAmount",
          addDecoderSizePrefix(getStructDecoder([["withheldAmount", getU64Decoder()]]), getU16Decoder())
        ],
        [
          "MintCloseAuthority",
          addDecoderSizePrefix(getStructDecoder([["closeAuthority", getAddressDecoder()]]), getU16Decoder())
        ],
        [
          "ConfidentialTransferMint",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
              ["autoApproveNewAccounts", getBooleanDecoder()],
              [
                "auditorElgamalPubkey",
                getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })
              ]
            ]),
            getU16Decoder()
          )
        ],
        [
          "ConfidentialTransferAccount",
          addDecoderSizePrefix(
            getStructDecoder([
              ["approved", getBooleanDecoder()],
              ["elgamalPubkey", getAddressDecoder()],
              ["pendingBalanceLow", getEncryptedBalanceDecoder()],
              ["pendingBalanceHigh", getEncryptedBalanceDecoder()],
              ["availableBalance", getEncryptedBalanceDecoder()],
              ["decryptableAvailableBalance", getDecryptableBalanceDecoder()],
              ["allowConfidentialCredits", getBooleanDecoder()],
              ["allowNonConfidentialCredits", getBooleanDecoder()],
              ["pendingBalanceCreditCounter", getU64Decoder()],
              ["maximumPendingBalanceCreditCounter", getU64Decoder()],
              ["expectedPendingBalanceCreditCounter", getU64Decoder()],
              ["actualPendingBalanceCreditCounter", getU64Decoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "DefaultAccountState",
          addDecoderSizePrefix(getStructDecoder([["state", getAccountStateDecoder()]]), getU16Decoder())
        ],
        ["ImmutableOwner", addDecoderSizePrefix(getStructDecoder([]), getU16Decoder())],
        [
          "MemoTransfer",
          addDecoderSizePrefix(
            getStructDecoder([["requireIncomingTransferMemos", getBooleanDecoder()]]),
            getU16Decoder()
          )
        ],
        ["NonTransferable", addDecoderSizePrefix(getStructDecoder([]), getU16Decoder())],
        [
          "InterestBearingConfig",
          addDecoderSizePrefix(
            getStructDecoder([
              ["rateAuthority", getAddressDecoder()],
              ["initializationTimestamp", getU64Decoder()],
              ["preUpdateAverageRate", getI16Decoder()],
              ["lastUpdateTimestamp", getU64Decoder()],
              ["currentRate", getI16Decoder()]
            ]),
            getU16Decoder()
          )
        ],
        ["CpiGuard", addDecoderSizePrefix(getStructDecoder([["lockCpi", getBooleanDecoder()]]), getU16Decoder())],
        [
          "PermanentDelegate",
          addDecoderSizePrefix(getStructDecoder([["delegate", getAddressDecoder()]]), getU16Decoder())
        ],
        ["NonTransferableAccount", addDecoderSizePrefix(getStructDecoder([]), getU16Decoder())],
        [
          "TransferHook",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getAddressDecoder()],
              ["programId", getAddressDecoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "TransferHookAccount",
          addDecoderSizePrefix(getStructDecoder([["transferring", getBooleanDecoder()]]), getU16Decoder())
        ],
        [
          "ConfidentialTransferFee",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
              ["elgamalPubkey", getAddressDecoder()],
              ["harvestToMintEnabled", getBooleanDecoder()],
              ["withheldAmount", getEncryptedBalanceDecoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "ConfidentialTransferFeeAmount",
          addDecoderSizePrefix(
            getStructDecoder([["withheldAmount", getEncryptedBalanceDecoder()]]),
            getU16Decoder()
          )
        ],
        [
          "MetadataPointer",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
              [
                "metadataAddress",
                getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })
              ]
            ]),
            getU16Decoder()
          )
        ],
        [
          "TokenMetadata",
          addDecoderSizePrefix(
            getStructDecoder([
              [
                "updateAuthority",
                getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })
              ],
              ["mint", getAddressDecoder()],
              ["name", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())],
              ["symbol", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())],
              ["uri", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())],
              [
                "additionalMetadata",
                getMapDecoder(
                  addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder()),
                  addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())
                )
              ]
            ]),
            getU16Decoder()
          )
        ],
        [
          "GroupPointer",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
              ["groupAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
            ]),
            getU16Decoder()
          )
        ],
        [
          "TokenGroup",
          addDecoderSizePrefix(
            getStructDecoder([
              [
                "updateAuthority",
                getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })
              ],
              ["mint", getAddressDecoder()],
              ["size", getU64Decoder()],
              ["maxSize", getU64Decoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "GroupMemberPointer",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
              ["memberAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
            ]),
            getU16Decoder()
          )
        ],
        [
          "TokenGroupMember",
          addDecoderSizePrefix(
            getStructDecoder([
              ["mint", getAddressDecoder()],
              ["group", getAddressDecoder()],
              ["memberNumber", getU64Decoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "ConfidentialMintBurn",
          addDecoderSizePrefix(
            getStructDecoder([
              ["confidentialSupply", getEncryptedBalanceDecoder()],
              ["decryptableSupply", getDecryptableBalanceDecoder()],
              ["supplyElgamalPubkey", getAddressDecoder()],
              ["pendingBurn", getEncryptedBalanceDecoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "ScaledUiAmountConfig",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getAddressDecoder()],
              ["multiplier", getF64Decoder()],
              ["newMultiplierEffectiveTimestamp", getU64Decoder()],
              ["newMultiplier", getF64Decoder()]
            ]),
            getU16Decoder()
          )
        ],
        [
          "PausableConfig",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
              ["paused", getBooleanDecoder()]
            ]),
            getU16Decoder()
          )
        ],
        ["PausableAccount", addDecoderSizePrefix(getStructDecoder([]), getU16Decoder())],
        [
          "PermissionedBurn",
          addDecoderSizePrefix(
            getStructDecoder([
              ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
            ]),
            getU16Decoder()
          )
        ]
      ],
      { size: getU16Decoder() }
    );
  }
  function getMintEncoder() {
    return getStructEncoder([
      ["mintAuthority", getOptionEncoder(getAddressEncoder(), { prefix: getU32Encoder(), noneValue: "zeroes" })],
      ["supply", getU64Encoder()],
      ["decimals", getU8Encoder()],
      ["isInitialized", getBooleanEncoder()],
      ["freezeAuthority", getOptionEncoder(getAddressEncoder(), { prefix: getU32Encoder(), noneValue: "zeroes" })],
      [
        "extensions",
        getOptionEncoder(
          getHiddenPrefixEncoder(getArrayEncoder(getExtensionEncoder(), { size: "remainder" }), [
            getConstantEncoder(padLeftEncoder(getU8Encoder(), 83).encode(1))
          ]),
          { prefix: null }
        )
      ]
    ]);
  }
  function getMintDecoder() {
    return getStructDecoder([
      ["mintAuthority", getOptionDecoder(getAddressDecoder(), { prefix: getU32Decoder(), noneValue: "zeroes" })],
      ["supply", getU64Decoder()],
      ["decimals", getU8Decoder()],
      ["isInitialized", getBooleanDecoder()],
      ["freezeAuthority", getOptionDecoder(getAddressDecoder(), { prefix: getU32Decoder(), noneValue: "zeroes" })],
      [
        "extensions",
        getOptionDecoder(
          getHiddenPrefixDecoder(getArrayDecoder(getExtensionDecoder(), { size: "remainder" }), [
            getConstantDecoder(padLeftEncoder(getU8Encoder(), 83).encode(1))
          ]),
          { prefix: null }
        )
      ]
    ]);
  }
  function getMintCodec() {
    return combineCodec(getMintEncoder(), getMintDecoder());
  }
  function decodeMint(encodedAccount) {
    return decodeAccount(encodedAccount, getMintDecoder());
  }
  async function fetchMint(rpc4, address2, config) {
    const maybeAccount = await fetchMaybeMint(rpc4, address2, config);
    assertAccountExists(maybeAccount);
    return maybeAccount;
  }
  async function fetchMaybeMint(rpc4, address2, config) {
    const maybeAccount = await fetchEncodedAccount(rpc4, address2, config);
    return decodeMint(maybeAccount);
  }
  function getMultisigEncoder() {
    return getStructEncoder([
      ["m", getU8Encoder()],
      ["n", getU8Encoder()],
      ["isInitialized", getBooleanEncoder()],
      ["signers", getArrayEncoder(getAddressEncoder(), { size: 11 })]
    ]);
  }
  function getMultisigDecoder() {
    return getStructDecoder([
      ["m", getU8Decoder()],
      ["n", getU8Decoder()],
      ["isInitialized", getBooleanDecoder()],
      ["signers", getArrayDecoder(getAddressDecoder(), { size: 11 })]
    ]);
  }
  function getMultisigCodec() {
    return combineCodec(getMultisigEncoder(), getMultisigDecoder());
  }
  function getTokenEncoder() {
    return getStructEncoder([
      ["mint", getAddressEncoder()],
      ["owner", getAddressEncoder()],
      ["amount", getU64Encoder()],
      ["delegate", getOptionEncoder(getAddressEncoder(), { prefix: getU32Encoder(), noneValue: "zeroes" })],
      ["state", getAccountStateEncoder()],
      ["isNative", getOptionEncoder(getU64Encoder(), { prefix: getU32Encoder(), noneValue: "zeroes" })],
      ["delegatedAmount", getU64Encoder()],
      ["closeAuthority", getOptionEncoder(getAddressEncoder(), { prefix: getU32Encoder(), noneValue: "zeroes" })],
      [
        "extensions",
        getOptionEncoder(
          getHiddenPrefixEncoder(getArrayEncoder(getExtensionEncoder(), { size: "remainder" }), [
            getConstantEncoder(getU8Encoder().encode(2))
          ]),
          { prefix: null }
        )
      ]
    ]);
  }
  function getTokenDecoder() {
    return getStructDecoder([
      ["mint", getAddressDecoder()],
      ["owner", getAddressDecoder()],
      ["amount", getU64Decoder()],
      ["delegate", getOptionDecoder(getAddressDecoder(), { prefix: getU32Decoder(), noneValue: "zeroes" })],
      ["state", getAccountStateDecoder()],
      ["isNative", getOptionDecoder(getU64Decoder(), { prefix: getU32Decoder(), noneValue: "zeroes" })],
      ["delegatedAmount", getU64Decoder()],
      ["closeAuthority", getOptionDecoder(getAddressDecoder(), { prefix: getU32Decoder(), noneValue: "zeroes" })],
      [
        "extensions",
        getOptionDecoder(
          getHiddenPrefixDecoder(getArrayDecoder(getExtensionDecoder(), { size: "remainder" }), [
            getConstantDecoder(getU8Encoder().encode(2))
          ]),
          { prefix: null }
        )
      ]
    ]);
  }
  function getTokenCodec() {
    return combineCodec(getTokenEncoder(), getTokenDecoder());
  }
  var APPLY_CONFIDENTIAL_PENDING_BALANCE_DISCRIMINATOR = 27;
  var APPLY_CONFIDENTIAL_PENDING_BALANCE_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 8;
  function getApplyConfidentialPendingBalanceInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["expectedPendingBalanceCreditCounter", getU64Encoder()],
        ["newDecryptableAvailableBalance", getDecryptableBalanceEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: APPLY_CONFIDENTIAL_PENDING_BALANCE_DISCRIMINATOR,
        confidentialTransferDiscriminator: APPLY_CONFIDENTIAL_PENDING_BALANCE_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getApplyConfidentialPendingBalanceInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["expectedPendingBalanceCreditCounter", getU64Decoder()],
      ["newDecryptableAvailableBalance", getDecryptableBalanceDecoder()]
    ]);
  }
  function getApplyConfidentialPendingBalanceInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getApplyConfidentialPendingBalanceInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseApplyConfidentialPendingBalanceInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), authority: getNextAccount() },
      data: getApplyConfidentialPendingBalanceInstructionDataDecoder().decode(instruction.data)
    };
  }
  var APPLY_CONFIDENTIAL_PENDING_BURN_DISCRIMINATOR = 42;
  var APPLY_CONFIDENTIAL_PENDING_BURN_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR = 5;
  function getApplyConfidentialPendingBurnInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialMintBurnDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: APPLY_CONFIDENTIAL_PENDING_BURN_DISCRIMINATOR,
        confidentialMintBurnDiscriminator: APPLY_CONFIDENTIAL_PENDING_BURN_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR
      })
    );
  }
  function getApplyConfidentialPendingBurnInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialMintBurnDiscriminator", getU8Decoder()]
    ]);
  }
  function getApplyConfidentialPendingBurnInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getApplyConfidentialPendingBurnInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseApplyConfidentialPendingBurnInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getApplyConfidentialPendingBurnInstructionDataDecoder().decode(instruction.data)
    };
  }
  var APPROVE_DISCRIMINATOR = 4;
  function getApproveInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: APPROVE_DISCRIMINATOR })
    );
  }
  function getApproveInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()]
    ]);
  }
  function getApproveInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      delegate: { value: input.delegate ?? null, isWritable: false },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("delegate", accounts.delegate),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getApproveInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseApproveInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { source: getNextAccount(), delegate: getNextAccount(), owner: getNextAccount() },
      data: getApproveInstructionDataDecoder().decode(instruction.data)
    };
  }
  var APPROVE_CHECKED_DISCRIMINATOR = 13;
  function getApproveCheckedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()]
      ]),
      (value) => ({ ...value, discriminator: APPROVE_CHECKED_DISCRIMINATOR })
    );
  }
  function getApproveCheckedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()]
    ]);
  }
  function getApproveCheckedInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      delegate: { value: input.delegate ?? null, isWritable: false },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("delegate", accounts.delegate),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getApproveCheckedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseApproveCheckedInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        source: getNextAccount(),
        mint: getNextAccount(),
        delegate: getNextAccount(),
        owner: getNextAccount()
      },
      data: getApproveCheckedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var APPROVE_CONFIDENTIAL_TRANSFER_ACCOUNT_DISCRIMINATOR = 27;
  var APPROVE_CONFIDENTIAL_TRANSFER_ACCOUNT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 3;
  function getApproveConfidentialTransferAccountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: APPROVE_CONFIDENTIAL_TRANSFER_ACCOUNT_DISCRIMINATOR,
        confidentialTransferDiscriminator: APPROVE_CONFIDENTIAL_TRANSFER_ACCOUNT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getApproveConfidentialTransferAccountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()]
    ]);
  }
  function getApproveConfidentialTransferAccountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority)
      ],
      data: getApproveConfidentialTransferAccountInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseApproveConfidentialTransferAccountInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), mint: getNextAccount(), authority: getNextAccount() },
      data: getApproveConfidentialTransferAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var BATCH_DISCRIMINATOR = 255;
  function getBatchInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        [
          "data",
          getArrayEncoder(
            getStructEncoder([
              ["numberOfAccounts", getU8Encoder()],
              ["instructionData", addEncoderSizePrefix(getBytesEncoder(), getU8Encoder())]
            ]),
            { size: "remainder" }
          )
        ]
      ]),
      (value) => ({ ...value, discriminator: BATCH_DISCRIMINATOR })
    );
  }
  function getBatchInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      [
        "data",
        getArrayDecoder(
          getStructDecoder([
            ["numberOfAccounts", getU8Decoder()],
            ["instructionData", addDecoderSizePrefix(getBytesDecoder(), getU8Decoder())]
          ]),
          { size: "remainder" }
        )
      ]
    ]);
  }
  function getBatchInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const args = { ...input };
    return Object.freeze({
      data: getBatchInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseBatchInstruction(instruction) {
    return {
      programAddress: instruction.programAddress,
      data: getBatchInstructionDataDecoder().decode(instruction.data)
    };
  }
  var BURN_DISCRIMINATOR = 8;
  function getBurnInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: BURN_DISCRIMINATOR })
    );
  }
  function getBurnInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()]
    ]);
  }
  function getBurnInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getBurnInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseBurnInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), mint: getNextAccount(), authority: getNextAccount() },
      data: getBurnInstructionDataDecoder().decode(instruction.data)
    };
  }
  var BURN_CHECKED_DISCRIMINATOR = 15;
  function getBurnCheckedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()]
      ]),
      (value) => ({ ...value, discriminator: BURN_CHECKED_DISCRIMINATOR })
    );
  }
  function getBurnCheckedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()]
    ]);
  }
  function getBurnCheckedInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getBurnCheckedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseBurnCheckedInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), mint: getNextAccount(), authority: getNextAccount() },
      data: getBurnCheckedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CLOSE_ACCOUNT_DISCRIMINATOR = 9;
  function getCloseAccountInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: CLOSE_ACCOUNT_DISCRIMINATOR
    }));
  }
  function getCloseAccountInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getCloseAccountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      destination: { value: input.destination ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("destination", accounts.destination),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getCloseAccountInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseCloseAccountInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), destination: getNextAccount(), owner: getNextAccount() },
      data: getCloseAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIDENTIAL_BURN_DISCRIMINATOR = 42;
  var CONFIDENTIAL_BURN_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR = 4;
  function getConfidentialBurnInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialMintBurnDiscriminator", getU8Encoder()],
        ["newDecryptableAvailableBalance", getDecryptableBalanceEncoder()],
        ["burnAmountAuditorCiphertextLo", getEncryptedBalanceEncoder()],
        ["burnAmountAuditorCiphertextHi", getEncryptedBalanceEncoder()],
        ["equalityProofInstructionOffset", getI8Encoder()],
        ["ciphertextValidityProofInstructionOffset", getI8Encoder()],
        ["rangeProofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIDENTIAL_BURN_DISCRIMINATOR,
        confidentialMintBurnDiscriminator: CONFIDENTIAL_BURN_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR
      })
    );
  }
  function getConfidentialBurnInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialMintBurnDiscriminator", getU8Decoder()],
      ["newDecryptableAvailableBalance", getDecryptableBalanceDecoder()],
      ["burnAmountAuditorCiphertextLo", getEncryptedBalanceDecoder()],
      ["burnAmountAuditorCiphertextHi", getEncryptedBalanceDecoder()],
      ["equalityProofInstructionOffset", getI8Decoder()],
      ["ciphertextValidityProofInstructionOffset", getI8Decoder()],
      ["rangeProofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getConfidentialBurnInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: true },
      instructionsSysvar: { value: input.instructionsSysvar ?? null, isWritable: false },
      equalityRecord: { value: input.equalityRecord ?? null, isWritable: false },
      ciphertextValidityRecord: { value: input.ciphertextValidityRecord ?? null, isWritable: false },
      rangeRecord: { value: input.rangeRecord ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("instructionsSysvar", accounts.instructionsSysvar),
        getAccountMeta("equalityRecord", accounts.equalityRecord),
        getAccountMeta("ciphertextValidityRecord", accounts.ciphertextValidityRecord),
        getAccountMeta("rangeRecord", accounts.rangeRecord),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ].filter((x) => x !== void 0),
      data: getConfidentialBurnInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseConfidentialBurnInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 3;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        mint: getNextAccount(),
        instructionsSysvar: getNextOptionalAccount(),
        equalityRecord: getNextOptionalAccount(),
        ciphertextValidityRecord: getNextOptionalAccount(),
        rangeRecord: getNextOptionalAccount(),
        authority: getNextAccount()
      },
      data: getConfidentialBurnInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIDENTIAL_DEPOSIT_DISCRIMINATOR = 27;
  var CONFIDENTIAL_DEPOSIT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 5;
  function getConfidentialDepositInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIDENTIAL_DEPOSIT_DISCRIMINATOR,
        confidentialTransferDiscriminator: CONFIDENTIAL_DEPOSIT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getConfidentialDepositInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()]
    ]);
  }
  function getConfidentialDepositInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getConfidentialDepositInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseConfidentialDepositInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), mint: getNextAccount(), authority: getNextAccount() },
      data: getConfidentialDepositInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIDENTIAL_MINT_DISCRIMINATOR = 42;
  var CONFIDENTIAL_MINT_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR = 3;
  function getConfidentialMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialMintBurnDiscriminator", getU8Encoder()],
        ["newDecryptableSupply", getDecryptableBalanceEncoder()],
        ["mintAmountAuditorCiphertextLo", getEncryptedBalanceEncoder()],
        ["mintAmountAuditorCiphertextHi", getEncryptedBalanceEncoder()],
        ["equalityProofInstructionOffset", getI8Encoder()],
        ["ciphertextValidityProofInstructionOffset", getI8Encoder()],
        ["rangeProofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIDENTIAL_MINT_DISCRIMINATOR,
        confidentialMintBurnDiscriminator: CONFIDENTIAL_MINT_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR
      })
    );
  }
  function getConfidentialMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialMintBurnDiscriminator", getU8Decoder()],
      ["newDecryptableSupply", getDecryptableBalanceDecoder()],
      ["mintAmountAuditorCiphertextLo", getEncryptedBalanceDecoder()],
      ["mintAmountAuditorCiphertextHi", getEncryptedBalanceDecoder()],
      ["equalityProofInstructionOffset", getI8Decoder()],
      ["ciphertextValidityProofInstructionOffset", getI8Decoder()],
      ["rangeProofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getConfidentialMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: true },
      instructionsSysvar: { value: input.instructionsSysvar ?? null, isWritable: false },
      equalityRecord: { value: input.equalityRecord ?? null, isWritable: false },
      ciphertextValidityRecord: { value: input.ciphertextValidityRecord ?? null, isWritable: false },
      rangeRecord: { value: input.rangeRecord ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("instructionsSysvar", accounts.instructionsSysvar),
        getAccountMeta("equalityRecord", accounts.equalityRecord),
        getAccountMeta("ciphertextValidityRecord", accounts.ciphertextValidityRecord),
        getAccountMeta("rangeRecord", accounts.rangeRecord),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ].filter((x) => x !== void 0),
      data: getConfidentialMintInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseConfidentialMintInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 3;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        mint: getNextAccount(),
        instructionsSysvar: getNextOptionalAccount(),
        equalityRecord: getNextOptionalAccount(),
        ciphertextValidityRecord: getNextOptionalAccount(),
        rangeRecord: getNextOptionalAccount(),
        authority: getNextAccount()
      },
      data: getConfidentialMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 27;
  var CONFIDENTIAL_TRANSFER_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 7;
  function getConfidentialTransferInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["newSourceDecryptableAvailableBalance", getDecryptableBalanceEncoder()],
        ["transferAmountAuditorCiphertextLo", getEncryptedBalanceEncoder()],
        ["transferAmountAuditorCiphertextHi", getEncryptedBalanceEncoder()],
        ["equalityProofInstructionOffset", getI8Encoder()],
        ["ciphertextValidityProofInstructionOffset", getI8Encoder()],
        ["rangeProofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIDENTIAL_TRANSFER_DISCRIMINATOR,
        confidentialTransferDiscriminator: CONFIDENTIAL_TRANSFER_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getConfidentialTransferInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["newSourceDecryptableAvailableBalance", getDecryptableBalanceDecoder()],
      ["transferAmountAuditorCiphertextLo", getEncryptedBalanceDecoder()],
      ["transferAmountAuditorCiphertextHi", getEncryptedBalanceDecoder()],
      ["equalityProofInstructionOffset", getI8Decoder()],
      ["ciphertextValidityProofInstructionOffset", getI8Decoder()],
      ["rangeProofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getConfidentialTransferInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      sourceToken: { value: input.sourceToken ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      destinationToken: { value: input.destinationToken ?? null, isWritable: true },
      instructionsSysvar: { value: input.instructionsSysvar ?? null, isWritable: false },
      equalityRecord: { value: input.equalityRecord ?? null, isWritable: false },
      ciphertextValidityRecord: { value: input.ciphertextValidityRecord ?? null, isWritable: false },
      rangeRecord: { value: input.rangeRecord ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [
        getAccountMeta("sourceToken", accounts.sourceToken),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("destinationToken", accounts.destinationToken),
        getAccountMeta("instructionsSysvar", accounts.instructionsSysvar),
        getAccountMeta("equalityRecord", accounts.equalityRecord),
        getAccountMeta("ciphertextValidityRecord", accounts.ciphertextValidityRecord),
        getAccountMeta("rangeRecord", accounts.rangeRecord),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ].filter((x) => x !== void 0),
      data: getConfidentialTransferInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseConfidentialTransferInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 4;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        sourceToken: getNextAccount(),
        mint: getNextAccount(),
        destinationToken: getNextAccount(),
        instructionsSysvar: getNextOptionalAccount(),
        equalityRecord: getNextOptionalAccount(),
        ciphertextValidityRecord: getNextOptionalAccount(),
        rangeRecord: getNextOptionalAccount(),
        authority: getNextAccount()
      },
      data: getConfidentialTransferInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIDENTIAL_TRANSFER_WITH_FEE_DISCRIMINATOR = 27;
  var CONFIDENTIAL_TRANSFER_WITH_FEE_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 13;
  function getConfidentialTransferWithFeeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["newSourceDecryptableAvailableBalance", getDecryptableBalanceEncoder()],
        ["transferAmountAuditorCiphertextLo", getEncryptedBalanceEncoder()],
        ["transferAmountAuditorCiphertextHi", getEncryptedBalanceEncoder()],
        ["equalityProofInstructionOffset", getI8Encoder()],
        ["transferAmountCiphertextValidityProofInstructionOffset", getI8Encoder()],
        ["feeSigmaProofInstructionOffset", getI8Encoder()],
        ["feeCiphertextValidityProofInstructionOffset", getI8Encoder()],
        ["rangeProofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIDENTIAL_TRANSFER_WITH_FEE_DISCRIMINATOR,
        confidentialTransferDiscriminator: CONFIDENTIAL_TRANSFER_WITH_FEE_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getConfidentialTransferWithFeeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["newSourceDecryptableAvailableBalance", getDecryptableBalanceDecoder()],
      ["transferAmountAuditorCiphertextLo", getEncryptedBalanceDecoder()],
      ["transferAmountAuditorCiphertextHi", getEncryptedBalanceDecoder()],
      ["equalityProofInstructionOffset", getI8Decoder()],
      ["transferAmountCiphertextValidityProofInstructionOffset", getI8Decoder()],
      ["feeSigmaProofInstructionOffset", getI8Decoder()],
      ["feeCiphertextValidityProofInstructionOffset", getI8Decoder()],
      ["rangeProofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getConfidentialTransferWithFeeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      sourceToken: { value: input.sourceToken ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      destinationToken: { value: input.destinationToken ?? null, isWritable: true },
      instructionsSysvar: { value: input.instructionsSysvar ?? null, isWritable: false },
      equalityRecord: { value: input.equalityRecord ?? null, isWritable: false },
      transferAmountCiphertextValidityRecord: {
        value: input.transferAmountCiphertextValidityRecord ?? null,
        isWritable: false
      },
      feeSigmaRecord: { value: input.feeSigmaRecord ?? null, isWritable: false },
      feeCiphertextValidityRecord: { value: input.feeCiphertextValidityRecord ?? null, isWritable: false },
      rangeRecord: { value: input.rangeRecord ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [
        getAccountMeta("sourceToken", accounts.sourceToken),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("destinationToken", accounts.destinationToken),
        getAccountMeta("instructionsSysvar", accounts.instructionsSysvar),
        getAccountMeta("equalityRecord", accounts.equalityRecord),
        getAccountMeta("transferAmountCiphertextValidityRecord", accounts.transferAmountCiphertextValidityRecord),
        getAccountMeta("feeSigmaRecord", accounts.feeSigmaRecord),
        getAccountMeta("feeCiphertextValidityRecord", accounts.feeCiphertextValidityRecord),
        getAccountMeta("rangeRecord", accounts.rangeRecord),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ].filter((x) => x !== void 0),
      data: getConfidentialTransferWithFeeInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseConfidentialTransferWithFeeInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 4;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        sourceToken: getNextAccount(),
        mint: getNextAccount(),
        destinationToken: getNextAccount(),
        instructionsSysvar: getNextOptionalAccount(),
        equalityRecord: getNextOptionalAccount(),
        transferAmountCiphertextValidityRecord: getNextOptionalAccount(),
        feeSigmaRecord: getNextOptionalAccount(),
        feeCiphertextValidityRecord: getNextOptionalAccount(),
        rangeRecord: getNextOptionalAccount(),
        authority: getNextAccount()
      },
      data: getConfidentialTransferWithFeeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIDENTIAL_WITHDRAW_DISCRIMINATOR = 27;
  var CONFIDENTIAL_WITHDRAW_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 6;
  function getConfidentialWithdrawInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()],
        ["newDecryptableAvailableBalance", getDecryptableBalanceEncoder()],
        ["equalityProofInstructionOffset", getI8Encoder()],
        ["rangeProofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIDENTIAL_WITHDRAW_DISCRIMINATOR,
        confidentialTransferDiscriminator: CONFIDENTIAL_WITHDRAW_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getConfidentialWithdrawInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()],
      ["newDecryptableAvailableBalance", getDecryptableBalanceDecoder()],
      ["equalityProofInstructionOffset", getI8Decoder()],
      ["rangeProofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getConfidentialWithdrawInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      instructionsSysvar: { value: input.instructionsSysvar ?? null, isWritable: false },
      equalityRecord: { value: input.equalityRecord ?? null, isWritable: false },
      rangeRecord: { value: input.rangeRecord ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("instructionsSysvar", accounts.instructionsSysvar),
        getAccountMeta("equalityRecord", accounts.equalityRecord),
        getAccountMeta("rangeRecord", accounts.rangeRecord),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ].filter((x) => x !== void 0),
      data: getConfidentialWithdrawInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseConfidentialWithdrawInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 3;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        mint: getNextAccount(),
        instructionsSysvar: getNextOptionalAccount(),
        equalityRecord: getNextOptionalAccount(),
        rangeRecord: getNextOptionalAccount(),
        authority: getNextAccount()
      },
      data: getConfidentialWithdrawInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_DISCRIMINATOR = 27;
  var CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 2;
  function getConfigureConfidentialTransferAccountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["decryptableZeroBalance", getDecryptableBalanceEncoder()],
        ["maximumPendingBalanceCreditCounter", getU64Encoder()],
        ["proofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_DISCRIMINATOR,
        confidentialTransferDiscriminator: CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getConfigureConfidentialTransferAccountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["decryptableZeroBalance", getDecryptableBalanceDecoder()],
      ["maximumPendingBalanceCreditCounter", getU64Decoder()],
      ["proofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getConfigureConfidentialTransferAccountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      instructionsSysvarOrContextState: { value: input.instructionsSysvarOrContextState ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.instructionsSysvarOrContextState.value) {
      accounts.instructionsSysvarOrContextState.value = "Sysvar1nstructions1111111111111111111111111";
    }
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("instructionsSysvarOrContextState", accounts.instructionsSysvarOrContextState),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getConfigureConfidentialTransferAccountInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseConfigureConfidentialTransferAccountInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        mint: getNextAccount(),
        instructionsSysvarOrContextState: getNextAccount(),
        authority: getNextAccount()
      },
      data: getConfigureConfidentialTransferAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_WITH_REGISTRY_DISCRIMINATOR = 27;
  var CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_WITH_REGISTRY_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 14;
  function getConfigureConfidentialTransferAccountWithRegistryInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_WITH_REGISTRY_DISCRIMINATOR,
        confidentialTransferDiscriminator: CONFIGURE_CONFIDENTIAL_TRANSFER_ACCOUNT_WITH_REGISTRY_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getConfigureConfidentialTransferAccountWithRegistryInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()]
    ]);
  }
  function getConfigureConfidentialTransferAccountWithRegistryInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      elgamalRegistry: { value: input.elgamalRegistry ?? null, isWritable: false },
      payer: { value: input.payer ?? null, isWritable: true },
      systemProgram: { value: input.systemProgram ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("elgamalRegistry", accounts.elgamalRegistry),
        getAccountMeta("payer", accounts.payer),
        getAccountMeta("systemProgram", accounts.systemProgram)
      ].filter((x) => x !== void 0),
      data: getConfigureConfidentialTransferAccountWithRegistryInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseConfigureConfidentialTransferAccountWithRegistryInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 3;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        mint: getNextAccount(),
        elgamalRegistry: getNextAccount(),
        payer: getNextOptionalAccount(),
        systemProgram: getNextOptionalAccount()
      },
      data: getConfigureConfidentialTransferAccountWithRegistryInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  var CREATE_NATIVE_MINT_DISCRIMINATOR = 31;
  function getCreateNativeMintInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: CREATE_NATIVE_MINT_DISCRIMINATOR
    }));
  }
  function getCreateNativeMintInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getCreateNativeMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      payer: { value: input.payer ?? null, isWritable: true },
      nativeMint: { value: input.nativeMint ?? null, isWritable: true },
      systemProgram: { value: input.systemProgram ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    if (!accounts.systemProgram.value) {
      accounts.systemProgram.value = "11111111111111111111111111111111";
    }
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("payer", accounts.payer),
        getAccountMeta("nativeMint", accounts.nativeMint),
        getAccountMeta("systemProgram", accounts.systemProgram)
      ],
      data: getCreateNativeMintInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseCreateNativeMintInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { payer: getNextAccount(), nativeMint: getNextAccount(), systemProgram: getNextAccount() },
      data: getCreateNativeMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var DISABLE_CONFIDENTIAL_CREDITS_DISCRIMINATOR = 27;
  var DISABLE_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 10;
  function getDisableConfidentialCreditsInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: DISABLE_CONFIDENTIAL_CREDITS_DISCRIMINATOR,
        confidentialTransferDiscriminator: DISABLE_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getDisableConfidentialCreditsInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()]
    ]);
  }
  function getDisableConfidentialCreditsInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getDisableConfidentialCreditsInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseDisableConfidentialCreditsInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), authority: getNextAccount() },
      data: getDisableConfidentialCreditsInstructionDataDecoder().decode(instruction.data)
    };
  }
  var DISABLE_CPI_GUARD_DISCRIMINATOR = 34;
  var DISABLE_CPI_GUARD_CPI_GUARD_DISCRIMINATOR = 1;
  function getDisableCpiGuardInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["cpiGuardDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: DISABLE_CPI_GUARD_DISCRIMINATOR,
        cpiGuardDiscriminator: DISABLE_CPI_GUARD_CPI_GUARD_DISCRIMINATOR
      })
    );
  }
  function getDisableCpiGuardInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["cpiGuardDiscriminator", getU8Decoder()]
    ]);
  }
  function getDisableCpiGuardInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getDisableCpiGuardInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseDisableCpiGuardInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), owner: getNextAccount() },
      data: getDisableCpiGuardInstructionDataDecoder().decode(instruction.data)
    };
  }
  var DISABLE_HARVEST_TO_MINT_DISCRIMINATOR = 37;
  var DISABLE_HARVEST_TO_MINT_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 5;
  function getDisableHarvestToMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferFeeDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: DISABLE_HARVEST_TO_MINT_DISCRIMINATOR,
        confidentialTransferFeeDiscriminator: DISABLE_HARVEST_TO_MINT_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getDisableHarvestToMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferFeeDiscriminator", getU8Decoder()]
    ]);
  }
  function getDisableHarvestToMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getDisableHarvestToMintInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseDisableHarvestToMintInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getDisableHarvestToMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var DISABLE_MEMO_TRANSFERS_DISCRIMINATOR = 30;
  var DISABLE_MEMO_TRANSFERS_MEMO_TRANSFERS_DISCRIMINATOR = 1;
  function getDisableMemoTransfersInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["memoTransfersDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: DISABLE_MEMO_TRANSFERS_DISCRIMINATOR,
        memoTransfersDiscriminator: DISABLE_MEMO_TRANSFERS_MEMO_TRANSFERS_DISCRIMINATOR
      })
    );
  }
  function getDisableMemoTransfersInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["memoTransfersDiscriminator", getU8Decoder()]
    ]);
  }
  function getDisableMemoTransfersInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getDisableMemoTransfersInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseDisableMemoTransfersInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), owner: getNextAccount() },
      data: getDisableMemoTransfersInstructionDataDecoder().decode(instruction.data)
    };
  }
  var DISABLE_NON_CONFIDENTIAL_CREDITS_DISCRIMINATOR = 27;
  var DISABLE_NON_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 12;
  function getDisableNonConfidentialCreditsInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: DISABLE_NON_CONFIDENTIAL_CREDITS_DISCRIMINATOR,
        confidentialTransferDiscriminator: DISABLE_NON_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getDisableNonConfidentialCreditsInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()]
    ]);
  }
  function getDisableNonConfidentialCreditsInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getDisableNonConfidentialCreditsInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseDisableNonConfidentialCreditsInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), authority: getNextAccount() },
      data: getDisableNonConfidentialCreditsInstructionDataDecoder().decode(instruction.data)
    };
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
  function getEmitTokenMetadataInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["start", getOptionEncoder(getU64Encoder())],
        ["end", getOptionEncoder(getU64Encoder())]
      ]),
      (value) => ({
        ...value,
        discriminator: EMIT_TOKEN_METADATA_DISCRIMINATOR,
        start: value.start ?? none(),
        end: value.end ?? none()
      })
    );
  }
  function getEmitTokenMetadataInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["start", getOptionDecoder(getU64Decoder())],
      ["end", getOptionDecoder(getU64Decoder())]
    ]);
  }
  function getEmitTokenMetadataInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { metadata: { value: input.metadata ?? null, isWritable: false } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("metadata", accounts.metadata)],
      data: getEmitTokenMetadataInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseEmitTokenMetadataInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { metadata: getNextAccount() },
      data: getEmitTokenMetadataInstructionDataDecoder().decode(instruction.data)
    };
  }
  var EMPTY_CONFIDENTIAL_TRANSFER_ACCOUNT_DISCRIMINATOR = 27;
  var EMPTY_CONFIDENTIAL_TRANSFER_ACCOUNT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 4;
  function getEmptyConfidentialTransferAccountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["proofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: EMPTY_CONFIDENTIAL_TRANSFER_ACCOUNT_DISCRIMINATOR,
        confidentialTransferDiscriminator: EMPTY_CONFIDENTIAL_TRANSFER_ACCOUNT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getEmptyConfidentialTransferAccountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["proofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getEmptyConfidentialTransferAccountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      instructionsSysvarOrContextState: { value: input.instructionsSysvarOrContextState ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.instructionsSysvarOrContextState.value) {
      accounts.instructionsSysvarOrContextState.value = "Sysvar1nstructions1111111111111111111111111";
    }
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("instructionsSysvarOrContextState", accounts.instructionsSysvarOrContextState),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getEmptyConfidentialTransferAccountInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseEmptyConfidentialTransferAccountInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        instructionsSysvarOrContextState: getNextAccount(),
        authority: getNextAccount()
      },
      data: getEmptyConfidentialTransferAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ENABLE_CONFIDENTIAL_CREDITS_DISCRIMINATOR = 27;
  var ENABLE_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 9;
  function getEnableConfidentialCreditsInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: ENABLE_CONFIDENTIAL_CREDITS_DISCRIMINATOR,
        confidentialTransferDiscriminator: ENABLE_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getEnableConfidentialCreditsInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()]
    ]);
  }
  function getEnableConfidentialCreditsInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getEnableConfidentialCreditsInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseEnableConfidentialCreditsInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), authority: getNextAccount() },
      data: getEnableConfidentialCreditsInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ENABLE_CPI_GUARD_DISCRIMINATOR = 34;
  var ENABLE_CPI_GUARD_CPI_GUARD_DISCRIMINATOR = 0;
  function getEnableCpiGuardInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["cpiGuardDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: ENABLE_CPI_GUARD_DISCRIMINATOR,
        cpiGuardDiscriminator: ENABLE_CPI_GUARD_CPI_GUARD_DISCRIMINATOR
      })
    );
  }
  function getEnableCpiGuardInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["cpiGuardDiscriminator", getU8Decoder()]
    ]);
  }
  function getEnableCpiGuardInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getEnableCpiGuardInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseEnableCpiGuardInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), owner: getNextAccount() },
      data: getEnableCpiGuardInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ENABLE_HARVEST_TO_MINT_DISCRIMINATOR = 37;
  var ENABLE_HARVEST_TO_MINT_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 4;
  function getEnableHarvestToMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferFeeDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: ENABLE_HARVEST_TO_MINT_DISCRIMINATOR,
        confidentialTransferFeeDiscriminator: ENABLE_HARVEST_TO_MINT_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getEnableHarvestToMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferFeeDiscriminator", getU8Decoder()]
    ]);
  }
  function getEnableHarvestToMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getEnableHarvestToMintInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseEnableHarvestToMintInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getEnableHarvestToMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ENABLE_MEMO_TRANSFERS_DISCRIMINATOR = 30;
  var ENABLE_MEMO_TRANSFERS_MEMO_TRANSFERS_DISCRIMINATOR = 0;
  function getEnableMemoTransfersInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["memoTransfersDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: ENABLE_MEMO_TRANSFERS_DISCRIMINATOR,
        memoTransfersDiscriminator: ENABLE_MEMO_TRANSFERS_MEMO_TRANSFERS_DISCRIMINATOR
      })
    );
  }
  function getEnableMemoTransfersInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["memoTransfersDiscriminator", getU8Decoder()]
    ]);
  }
  function getEnableMemoTransfersInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getEnableMemoTransfersInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseEnableMemoTransfersInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), owner: getNextAccount() },
      data: getEnableMemoTransfersInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ENABLE_NON_CONFIDENTIAL_CREDITS_DISCRIMINATOR = 27;
  var ENABLE_NON_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 11;
  function getEnableNonConfidentialCreditsInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: ENABLE_NON_CONFIDENTIAL_CREDITS_DISCRIMINATOR,
        confidentialTransferDiscriminator: ENABLE_NON_CONFIDENTIAL_CREDITS_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getEnableNonConfidentialCreditsInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()]
    ]);
  }
  function getEnableNonConfidentialCreditsInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getEnableNonConfidentialCreditsInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseEnableNonConfidentialCreditsInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { token: getNextAccount(), authority: getNextAccount() },
      data: getEnableNonConfidentialCreditsInstructionDataDecoder().decode(instruction.data)
    };
  }
  var FREEZE_ACCOUNT_DISCRIMINATOR = 10;
  function getFreezeAccountInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: FREEZE_ACCOUNT_DISCRIMINATOR
    }));
  }
  function getFreezeAccountInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getFreezeAccountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getFreezeAccountInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseFreezeAccountInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), mint: getNextAccount(), owner: getNextAccount() },
      data: getFreezeAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var GET_ACCOUNT_DATA_SIZE_DISCRIMINATOR = 21;
  function getGetAccountDataSizeInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: GET_ACCOUNT_DATA_SIZE_DISCRIMINATOR
    }));
  }
  function getGetAccountDataSizeInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getGetAccountDataSizeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: false } };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getGetAccountDataSizeInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseGetAccountDataSizeInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getGetAccountDataSizeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var HARVEST_WITHHELD_TOKENS_TO_MINT_DISCRIMINATOR = 26;
  var HARVEST_WITHHELD_TOKENS_TO_MINT_TRANSFER_FEE_DISCRIMINATOR = 4;
  function getHarvestWithheldTokensToMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferFeeDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: HARVEST_WITHHELD_TOKENS_TO_MINT_DISCRIMINATOR,
        transferFeeDiscriminator: HARVEST_WITHHELD_TOKENS_TO_MINT_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getHarvestWithheldTokensToMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferFeeDiscriminator", getU8Decoder()]
    ]);
  }
  function getHarvestWithheldTokensToMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = args.sources.map((address2) => ({ address: address2, role: AccountRole.WRITABLE }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint), ...remainingAccounts],
      data: getHarvestWithheldTokensToMintInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseHarvestWithheldTokensToMintInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getHarvestWithheldTokensToMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var HARVEST_WITHHELD_TOKENS_TO_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 37;
  var HARVEST_WITHHELD_TOKENS_TO_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 3;
  function getHarvestWithheldTokensToMintForConfidentialTransferFeeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferFeeDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: HARVEST_WITHHELD_TOKENS_TO_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR,
        confidentialTransferFeeDiscriminator: HARVEST_WITHHELD_TOKENS_TO_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getHarvestWithheldTokensToMintForConfidentialTransferFeeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferFeeDiscriminator", getU8Decoder()]
    ]);
  }
  function getHarvestWithheldTokensToMintForConfidentialTransferFeeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.sources ?? []).map((address2) => ({
      address: address2,
      role: AccountRole.WRITABLE
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint), ...remainingAccounts],
      data: getHarvestWithheldTokensToMintForConfidentialTransferFeeInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseHarvestWithheldTokensToMintForConfidentialTransferFeeInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getHarvestWithheldTokensToMintForConfidentialTransferFeeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_ACCOUNT_DISCRIMINATOR = 1;
  function getInitializeAccountInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: INITIALIZE_ACCOUNT_DISCRIMINATOR
    }));
  }
  function getInitializeAccountInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getInitializeAccountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      owner: { value: input.owner ?? null, isWritable: false },
      rent: { value: input.rent ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    if (!accounts.rent.value) {
      accounts.rent.value = "SysvarRent111111111111111111111111111111111";
    }
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("owner", accounts.owner),
        getAccountMeta("rent", accounts.rent)
      ],
      data: getInitializeAccountInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseInitializeAccountInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        account: getNextAccount(),
        mint: getNextAccount(),
        owner: getNextAccount(),
        rent: getNextAccount()
      },
      data: getInitializeAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_ACCOUNT2_DISCRIMINATOR = 16;
  function getInitializeAccount2InstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["owner", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_ACCOUNT2_DISCRIMINATOR })
    );
  }
  function getInitializeAccount2InstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["owner", getAddressDecoder()]
    ]);
  }
  function getInitializeAccount2Instruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      rent: { value: input.rent ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.rent.value) {
      accounts.rent.value = "SysvarRent111111111111111111111111111111111";
    }
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("rent", accounts.rent)
      ],
      data: getInitializeAccount2InstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseInitializeAccount2Instruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), mint: getNextAccount(), rent: getNextAccount() },
      data: getInitializeAccount2InstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_ACCOUNT3_DISCRIMINATOR = 18;
  function getInitializeAccount3InstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["owner", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_ACCOUNT3_DISCRIMINATOR })
    );
  }
  function getInitializeAccount3InstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["owner", getAddressDecoder()]
    ]);
  }
  function getInitializeAccount3Instruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("account", accounts.account), getAccountMeta("mint", accounts.mint)],
      data: getInitializeAccount3InstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseInitializeAccount3Instruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), mint: getNextAccount() },
      data: getInitializeAccount3InstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR = 42;
  var INITIALIZE_CONFIDENTIAL_MINT_BURN_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR = 0;
  function getInitializeConfidentialMintBurnInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialMintBurnDiscriminator", getU8Encoder()],
        ["supplyElgamalPubkey", getAddressEncoder()],
        ["decryptableSupply", getDecryptableBalanceEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR,
        confidentialMintBurnDiscriminator: INITIALIZE_CONFIDENTIAL_MINT_BURN_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR
      })
    );
  }
  function getInitializeConfidentialMintBurnInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialMintBurnDiscriminator", getU8Decoder()],
      ["supplyElgamalPubkey", getAddressDecoder()],
      ["decryptableSupply", getDecryptableBalanceDecoder()]
    ]);
  }
  function getInitializeConfidentialMintBurnInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeConfidentialMintBurnInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeConfidentialMintBurnInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeConfidentialMintBurnInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 37;
  var INITIALIZE_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 0;
  function getInitializeConfidentialTransferFeeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferFeeDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["withdrawWithheldAuthorityElGamalPubkey", getAddressEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR,
        confidentialTransferFeeDiscriminator: INITIALIZE_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getInitializeConfidentialTransferFeeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferFeeDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["withdrawWithheldAuthorityElGamalPubkey", getAddressDecoder()]
    ]);
  }
  function getInitializeConfidentialTransferFeeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeConfidentialTransferFeeInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeConfidentialTransferFeeInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeConfidentialTransferFeeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_CONFIDENTIAL_TRANSFER_MINT_DISCRIMINATOR = 27;
  var INITIALIZE_CONFIDENTIAL_TRANSFER_MINT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 0;
  function getInitializeConfidentialTransferMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["autoApproveNewAccounts", getBooleanEncoder()],
        ["auditorElgamalPubkey", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_CONFIDENTIAL_TRANSFER_MINT_DISCRIMINATOR,
        confidentialTransferDiscriminator: INITIALIZE_CONFIDENTIAL_TRANSFER_MINT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getInitializeConfidentialTransferMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["autoApproveNewAccounts", getBooleanDecoder()],
      ["auditorElgamalPubkey", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getInitializeConfidentialTransferMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeConfidentialTransferMintInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeConfidentialTransferMintInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeConfidentialTransferMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR = 28;
  var INITIALIZE_DEFAULT_ACCOUNT_STATE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR = 0;
  function getInitializeDefaultAccountStateInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["defaultAccountStateDiscriminator", getU8Encoder()],
        ["state", getAccountStateEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR,
        defaultAccountStateDiscriminator: INITIALIZE_DEFAULT_ACCOUNT_STATE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR
      })
    );
  }
  function getInitializeDefaultAccountStateInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["defaultAccountStateDiscriminator", getU8Decoder()],
      ["state", getAccountStateDecoder()]
    ]);
  }
  function getInitializeDefaultAccountStateInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeDefaultAccountStateInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeDefaultAccountStateInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeDefaultAccountStateInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_GROUP_MEMBER_POINTER_DISCRIMINATOR = 41;
  var INITIALIZE_GROUP_MEMBER_POINTER_GROUP_MEMBER_POINTER_DISCRIMINATOR = 0;
  function getInitializeGroupMemberPointerInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["groupMemberPointerDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["memberAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_GROUP_MEMBER_POINTER_DISCRIMINATOR,
        groupMemberPointerDiscriminator: INITIALIZE_GROUP_MEMBER_POINTER_GROUP_MEMBER_POINTER_DISCRIMINATOR
      })
    );
  }
  function getInitializeGroupMemberPointerInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["groupMemberPointerDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["memberAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getInitializeGroupMemberPointerInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeGroupMemberPointerInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeGroupMemberPointerInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeGroupMemberPointerInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_GROUP_POINTER_DISCRIMINATOR = 40;
  var INITIALIZE_GROUP_POINTER_GROUP_POINTER_DISCRIMINATOR = 0;
  function getInitializeGroupPointerInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["groupPointerDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["groupAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_GROUP_POINTER_DISCRIMINATOR,
        groupPointerDiscriminator: INITIALIZE_GROUP_POINTER_GROUP_POINTER_DISCRIMINATOR
      })
    );
  }
  function getInitializeGroupPointerInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["groupPointerDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["groupAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getInitializeGroupPointerInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeGroupPointerInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeGroupPointerInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeGroupPointerInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_IMMUTABLE_OWNER_DISCRIMINATOR = 22;
  function getInitializeImmutableOwnerInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: INITIALIZE_IMMUTABLE_OWNER_DISCRIMINATOR
    }));
  }
  function getInitializeImmutableOwnerInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getInitializeImmutableOwnerInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { account: { value: input.account ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("account", accounts.account)],
      data: getInitializeImmutableOwnerInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseInitializeImmutableOwnerInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount() },
      data: getInitializeImmutableOwnerInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_INTEREST_BEARING_MINT_DISCRIMINATOR = 33;
  var INITIALIZE_INTEREST_BEARING_MINT_INTEREST_BEARING_MINT_DISCRIMINATOR = 0;
  function getInitializeInterestBearingMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["interestBearingMintDiscriminator", getU8Encoder()],
        ["rateAuthority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["rate", getI16Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_INTEREST_BEARING_MINT_DISCRIMINATOR,
        interestBearingMintDiscriminator: INITIALIZE_INTEREST_BEARING_MINT_INTEREST_BEARING_MINT_DISCRIMINATOR
      })
    );
  }
  function getInitializeInterestBearingMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["interestBearingMintDiscriminator", getU8Decoder()],
      ["rateAuthority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["rate", getI16Decoder()]
    ]);
  }
  function getInitializeInterestBearingMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeInterestBearingMintInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeInterestBearingMintInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeInterestBearingMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_METADATA_POINTER_DISCRIMINATOR = 39;
  var INITIALIZE_METADATA_POINTER_METADATA_POINTER_DISCRIMINATOR = 0;
  function getInitializeMetadataPointerInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["metadataPointerDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["metadataAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_METADATA_POINTER_DISCRIMINATOR,
        metadataPointerDiscriminator: INITIALIZE_METADATA_POINTER_METADATA_POINTER_DISCRIMINATOR
      })
    );
  }
  function getInitializeMetadataPointerInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["metadataPointerDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["metadataAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getInitializeMetadataPointerInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeMetadataPointerInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeMetadataPointerInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeMetadataPointerInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_MINT_DISCRIMINATOR = 0;
  function getInitializeMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["decimals", getU8Encoder()],
        ["mintAuthority", getAddressEncoder()],
        ["freezeAuthority", getOptionEncoder(getAddressEncoder())]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_MINT_DISCRIMINATOR,
        freezeAuthority: value.freezeAuthority ?? none()
      })
    );
  }
  function getInitializeMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["decimals", getU8Decoder()],
      ["mintAuthority", getAddressDecoder()],
      ["freezeAuthority", getOptionDecoder(getAddressDecoder())]
    ]);
  }
  function getInitializeMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      rent: { value: input.rent ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.rent.value) {
      accounts.rent.value = "SysvarRent111111111111111111111111111111111";
    }
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint), getAccountMeta("rent", accounts.rent)],
      data: getInitializeMintInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseInitializeMintInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), rent: getNextAccount() },
      data: getInitializeMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_MINT2_DISCRIMINATOR = 20;
  function getInitializeMint2InstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["decimals", getU8Encoder()],
        ["mintAuthority", getAddressEncoder()],
        ["freezeAuthority", getOptionEncoder(getAddressEncoder())]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_MINT2_DISCRIMINATOR,
        freezeAuthority: value.freezeAuthority ?? none()
      })
    );
  }
  function getInitializeMint2InstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["decimals", getU8Decoder()],
      ["mintAuthority", getAddressDecoder()],
      ["freezeAuthority", getOptionDecoder(getAddressDecoder())]
    ]);
  }
  function getInitializeMint2Instruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeMint2InstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseInitializeMint2Instruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeMint2InstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_MINT_CLOSE_AUTHORITY_DISCRIMINATOR = 25;
  function getInitializeMintCloseAuthorityInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["closeAuthority", getOptionEncoder(getAddressEncoder())]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_MINT_CLOSE_AUTHORITY_DISCRIMINATOR })
    );
  }
  function getInitializeMintCloseAuthorityInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["closeAuthority", getOptionDecoder(getAddressDecoder())]
    ]);
  }
  function getInitializeMintCloseAuthorityInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeMintCloseAuthorityInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeMintCloseAuthorityInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeMintCloseAuthorityInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_MULTISIG_DISCRIMINATOR = 2;
  function getInitializeMultisigInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["m", getU8Encoder()]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_MULTISIG_DISCRIMINATOR })
    );
  }
  function getInitializeMultisigInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["m", getU8Decoder()]
    ]);
  }
  function getInitializeMultisigInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      multisig: { value: input.multisig ?? null, isWritable: true },
      rent: { value: input.rent ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.rent.value) {
      accounts.rent.value = "SysvarRent111111111111111111111111111111111";
    }
    const remainingAccounts = args.signers.map((address2) => ({ address: address2, role: AccountRole.READONLY }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("multisig", accounts.multisig),
        getAccountMeta("rent", accounts.rent),
        ...remainingAccounts
      ],
      data: getInitializeMultisigInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseInitializeMultisigInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { multisig: getNextAccount(), rent: getNextAccount() },
      data: getInitializeMultisigInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_MULTISIG2_DISCRIMINATOR = 19;
  function getInitializeMultisig2InstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["m", getU8Encoder()]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_MULTISIG2_DISCRIMINATOR })
    );
  }
  function getInitializeMultisig2InstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["m", getU8Decoder()]
    ]);
  }
  function getInitializeMultisig2Instruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { multisig: { value: input.multisig ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = args.signers.map((address2) => ({ address: address2, role: AccountRole.READONLY }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("multisig", accounts.multisig), ...remainingAccounts],
      data: getInitializeMultisig2InstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseInitializeMultisig2Instruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { multisig: getNextAccount() },
      data: getInitializeMultisig2InstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_NON_TRANSFERABLE_MINT_DISCRIMINATOR = 32;
  function getInitializeNonTransferableMintInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: INITIALIZE_NON_TRANSFERABLE_MINT_DISCRIMINATOR
    }));
  }
  function getInitializeNonTransferableMintInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getInitializeNonTransferableMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeNonTransferableMintInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseInitializeNonTransferableMintInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeNonTransferableMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_PAUSABLE_CONFIG_DISCRIMINATOR = 44;
  var INITIALIZE_PAUSABLE_CONFIG_PAUSABLE_DISCRIMINATOR = 0;
  function getInitializePausableConfigInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["pausableDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_PAUSABLE_CONFIG_DISCRIMINATOR,
        pausableDiscriminator: INITIALIZE_PAUSABLE_CONFIG_PAUSABLE_DISCRIMINATOR
      })
    );
  }
  function getInitializePausableConfigInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["pausableDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getInitializePausableConfigInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializePausableConfigInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializePausableConfigInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializePausableConfigInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_PERMANENT_DELEGATE_DISCRIMINATOR = 35;
  function getInitializePermanentDelegateInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["delegate", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_PERMANENT_DELEGATE_DISCRIMINATOR })
    );
  }
  function getInitializePermanentDelegateInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["delegate", getAddressDecoder()]
    ]);
  }
  function getInitializePermanentDelegateInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializePermanentDelegateInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializePermanentDelegateInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializePermanentDelegateInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_PERMISSIONED_BURN_DISCRIMINATOR = 46;
  var INITIALIZE_PERMISSIONED_BURN_PERMISSIONED_BURN_DISCRIMINATOR = 0;
  function getInitializePermissionedBurnInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["permissionedBurnDiscriminator", getU8Encoder()],
        ["authority", getAddressEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_PERMISSIONED_BURN_DISCRIMINATOR,
        permissionedBurnDiscriminator: INITIALIZE_PERMISSIONED_BURN_PERMISSIONED_BURN_DISCRIMINATOR
      })
    );
  }
  function getInitializePermissionedBurnInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["permissionedBurnDiscriminator", getU8Decoder()],
      ["authority", getAddressDecoder()]
    ]);
  }
  function getInitializePermissionedBurnInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializePermissionedBurnInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializePermissionedBurnInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializePermissionedBurnInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_SCALED_UI_AMOUNT_MINT_DISCRIMINATOR = 43;
  var INITIALIZE_SCALED_UI_AMOUNT_MINT_SCALED_UI_AMOUNT_MINT_DISCRIMINATOR = 0;
  function getInitializeScaledUiAmountMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["scaledUiAmountMintDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["multiplier", getF64Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_SCALED_UI_AMOUNT_MINT_DISCRIMINATOR,
        scaledUiAmountMintDiscriminator: INITIALIZE_SCALED_UI_AMOUNT_MINT_SCALED_UI_AMOUNT_MINT_DISCRIMINATOR
      })
    );
  }
  function getInitializeScaledUiAmountMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["scaledUiAmountMintDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["multiplier", getF64Decoder()]
    ]);
  }
  function getInitializeScaledUiAmountMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeScaledUiAmountMintInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeScaledUiAmountMintInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeScaledUiAmountMintInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getInitializeTokenGroupInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["updateAuthority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["maxSize", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_TOKEN_GROUP_DISCRIMINATOR })
    );
  }
  function getInitializeTokenGroupInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["updateAuthority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["maxSize", getU64Decoder()]
    ]);
  }
  function getInitializeTokenGroupInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      group: { value: input.group ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      mintAuthority: { value: input.mintAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("group", accounts.group),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("mintAuthority", accounts.mintAuthority)
      ],
      data: getInitializeTokenGroupInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseInitializeTokenGroupInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { group: getNextAccount(), mint: getNextAccount(), mintAuthority: getNextAccount() },
      data: getInitializeTokenGroupInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getInitializeTokenGroupMemberInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", fixEncoderSize(getBytesEncoder(), 8)]]), (value) => ({
      ...value,
      discriminator: INITIALIZE_TOKEN_GROUP_MEMBER_DISCRIMINATOR
    }));
  }
  function getInitializeTokenGroupMemberInstructionDataDecoder() {
    return getStructDecoder([["discriminator", fixDecoderSize(getBytesDecoder(), 8)]]);
  }
  function getInitializeTokenGroupMemberInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      member: { value: input.member ?? null, isWritable: true },
      memberMint: { value: input.memberMint ?? null, isWritable: false },
      memberMintAuthority: { value: input.memberMintAuthority ?? null, isWritable: false },
      group: { value: input.group ?? null, isWritable: true },
      groupUpdateAuthority: { value: input.groupUpdateAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("member", accounts.member),
        getAccountMeta("memberMint", accounts.memberMint),
        getAccountMeta("memberMintAuthority", accounts.memberMintAuthority),
        getAccountMeta("group", accounts.group),
        getAccountMeta("groupUpdateAuthority", accounts.groupUpdateAuthority)
      ],
      data: getInitializeTokenGroupMemberInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseInitializeTokenGroupMemberInstruction(instruction) {
    if (instruction.accounts.length < 5) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 5
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        member: getNextAccount(),
        memberMint: getNextAccount(),
        memberMintAuthority: getNextAccount(),
        group: getNextAccount(),
        groupUpdateAuthority: getNextAccount()
      },
      data: getInitializeTokenGroupMemberInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getInitializeTokenMetadataInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["name", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())],
        ["symbol", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())],
        ["uri", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())]
      ]),
      (value) => ({ ...value, discriminator: INITIALIZE_TOKEN_METADATA_DISCRIMINATOR })
    );
  }
  function getInitializeTokenMetadataInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["name", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())],
      ["symbol", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())],
      ["uri", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())]
    ]);
  }
  function getInitializeTokenMetadataInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      metadata: { value: input.metadata ?? null, isWritable: true },
      updateAuthority: { value: input.updateAuthority ?? null, isWritable: false },
      mint: { value: input.mint ?? null, isWritable: false },
      mintAuthority: { value: input.mintAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("metadata", accounts.metadata),
        getAccountMeta("updateAuthority", accounts.updateAuthority),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("mintAuthority", accounts.mintAuthority)
      ],
      data: getInitializeTokenMetadataInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeTokenMetadataInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        metadata: getNextAccount(),
        updateAuthority: getNextAccount(),
        mint: getNextAccount(),
        mintAuthority: getNextAccount()
      },
      data: getInitializeTokenMetadataInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_TRANSFER_FEE_CONFIG_DISCRIMINATOR = 26;
  var INITIALIZE_TRANSFER_FEE_CONFIG_TRANSFER_FEE_DISCRIMINATOR = 0;
  function getInitializeTransferFeeConfigInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferFeeDiscriminator", getU8Encoder()],
        ["transferFeeConfigAuthority", getOptionEncoder(getAddressEncoder())],
        ["withdrawWithheldAuthority", getOptionEncoder(getAddressEncoder())],
        ["transferFeeBasisPoints", getU16Encoder()],
        ["maximumFee", getU64Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_TRANSFER_FEE_CONFIG_DISCRIMINATOR,
        transferFeeDiscriminator: INITIALIZE_TRANSFER_FEE_CONFIG_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getInitializeTransferFeeConfigInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferFeeDiscriminator", getU8Decoder()],
      ["transferFeeConfigAuthority", getOptionDecoder(getAddressDecoder())],
      ["withdrawWithheldAuthority", getOptionDecoder(getAddressDecoder())],
      ["transferFeeBasisPoints", getU16Decoder()],
      ["maximumFee", getU64Decoder()]
    ]);
  }
  function getInitializeTransferFeeConfigInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeTransferFeeConfigInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeTransferFeeConfigInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeTransferFeeConfigInstructionDataDecoder().decode(instruction.data)
    };
  }
  var INITIALIZE_TRANSFER_HOOK_DISCRIMINATOR = 36;
  var INITIALIZE_TRANSFER_HOOK_TRANSFER_HOOK_DISCRIMINATOR = 0;
  function getInitializeTransferHookInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferHookDiscriminator", getU8Encoder()],
        ["authority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })],
        ["programId", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: INITIALIZE_TRANSFER_HOOK_DISCRIMINATOR,
        transferHookDiscriminator: INITIALIZE_TRANSFER_HOOK_TRANSFER_HOOK_DISCRIMINATOR
      })
    );
  }
  function getInitializeTransferHookInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferHookDiscriminator", getU8Decoder()],
      ["authority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })],
      ["programId", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getInitializeTransferHookInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: true } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getInitializeTransferHookInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseInitializeTransferHookInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getInitializeTransferHookInstructionDataDecoder().decode(instruction.data)
    };
  }
  var MINT_TO_DISCRIMINATOR = 7;
  function getMintToInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: MINT_TO_DISCRIMINATOR })
    );
  }
  function getMintToInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()]
    ]);
  }
  function getMintToInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      token: { value: input.token ?? null, isWritable: true },
      mintAuthority: { value: input.mintAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("token", accounts.token),
        getAccountMeta("mintAuthority", accounts.mintAuthority),
        ...remainingAccounts
      ],
      data: getMintToInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseMintToInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), token: getNextAccount(), mintAuthority: getNextAccount() },
      data: getMintToInstructionDataDecoder().decode(instruction.data)
    };
  }
  var MINT_TO_CHECKED_DISCRIMINATOR = 14;
  function getMintToCheckedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()]
      ]),
      (value) => ({ ...value, discriminator: MINT_TO_CHECKED_DISCRIMINATOR })
    );
  }
  function getMintToCheckedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()]
    ]);
  }
  function getMintToCheckedInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      token: { value: input.token ?? null, isWritable: true },
      mintAuthority: { value: input.mintAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("token", accounts.token),
        getAccountMeta("mintAuthority", accounts.mintAuthority),
        ...remainingAccounts
      ],
      data: getMintToCheckedInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseMintToCheckedInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), token: getNextAccount(), mintAuthority: getNextAccount() },
      data: getMintToCheckedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var PAUSE_DISCRIMINATOR = 44;
  var PAUSE_PAUSABLE_DISCRIMINATOR = 1;
  function getPauseInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["pausableDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: PAUSE_DISCRIMINATOR,
        pausableDiscriminator: PAUSE_PAUSABLE_DISCRIMINATOR
      })
    );
  }
  function getPauseInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["pausableDiscriminator", getU8Decoder()]
    ]);
  }
  function getPauseInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint), getAccountMeta("authority", accounts.authority)],
      data: getPauseInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parsePauseInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getPauseInstructionDataDecoder().decode(instruction.data)
    };
  }
  var PERMISSIONED_BURN_DISCRIMINATOR = 46;
  var PERMISSIONED_BURN_PERMISSIONED_BURN_DISCRIMINATOR = 1;
  function getPermissionedBurnInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["permissionedBurnDiscriminator", getU8Encoder()],
        ["amount", getU64Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: PERMISSIONED_BURN_DISCRIMINATOR,
        permissionedBurnDiscriminator: PERMISSIONED_BURN_PERMISSIONED_BURN_DISCRIMINATOR
      })
    );
  }
  function getPermissionedBurnInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["permissionedBurnDiscriminator", getU8Decoder()],
      ["amount", getU64Decoder()]
    ]);
  }
  function getPermissionedBurnInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: true },
      permissionedBurnAuthority: { value: input.permissionedBurnAuthority ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("permissionedBurnAuthority", accounts.permissionedBurnAuthority),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getPermissionedBurnInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parsePermissionedBurnInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        account: getNextAccount(),
        mint: getNextAccount(),
        permissionedBurnAuthority: getNextAccount(),
        authority: getNextAccount()
      },
      data: getPermissionedBurnInstructionDataDecoder().decode(instruction.data)
    };
  }
  var PERMISSIONED_BURN_CHECKED_DISCRIMINATOR = 46;
  var PERMISSIONED_BURN_CHECKED_PERMISSIONED_BURN_DISCRIMINATOR = 2;
  function getPermissionedBurnCheckedInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["permissionedBurnDiscriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: PERMISSIONED_BURN_CHECKED_DISCRIMINATOR,
        permissionedBurnDiscriminator: PERMISSIONED_BURN_CHECKED_PERMISSIONED_BURN_DISCRIMINATOR
      })
    );
  }
  function getPermissionedBurnCheckedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["permissionedBurnDiscriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()]
    ]);
  }
  function getPermissionedBurnCheckedInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: true },
      permissionedBurnAuthority: { value: input.permissionedBurnAuthority ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("permissionedBurnAuthority", accounts.permissionedBurnAuthority),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getPermissionedBurnCheckedInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parsePermissionedBurnCheckedInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        account: getNextAccount(),
        mint: getNextAccount(),
        permissionedBurnAuthority: getNextAccount(),
        authority: getNextAccount()
      },
      data: getPermissionedBurnCheckedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var PERMISSIONED_CONFIDENTIAL_BURN_DISCRIMINATOR = 46;
  var PERMISSIONED_CONFIDENTIAL_BURN_PERMISSIONED_BURN_DISCRIMINATOR = 3;
  function getPermissionedConfidentialBurnInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["permissionedBurnDiscriminator", getU8Encoder()],
        ["newDecryptableAvailableBalance", getDecryptableBalanceEncoder()],
        ["burnAmountAuditorCiphertextLo", getEncryptedBalanceEncoder()],
        ["burnAmountAuditorCiphertextHi", getEncryptedBalanceEncoder()],
        ["equalityProofInstructionOffset", getI8Encoder()],
        ["ciphertextValidityProofInstructionOffset", getI8Encoder()],
        ["rangeProofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: PERMISSIONED_CONFIDENTIAL_BURN_DISCRIMINATOR,
        permissionedBurnDiscriminator: PERMISSIONED_CONFIDENTIAL_BURN_PERMISSIONED_BURN_DISCRIMINATOR
      })
    );
  }
  function getPermissionedConfidentialBurnInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["permissionedBurnDiscriminator", getU8Decoder()],
      ["newDecryptableAvailableBalance", getDecryptableBalanceDecoder()],
      ["burnAmountAuditorCiphertextLo", getEncryptedBalanceDecoder()],
      ["burnAmountAuditorCiphertextHi", getEncryptedBalanceDecoder()],
      ["equalityProofInstructionOffset", getI8Decoder()],
      ["ciphertextValidityProofInstructionOffset", getI8Decoder()],
      ["rangeProofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getPermissionedConfidentialBurnInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: true },
      instructionsSysvar: { value: input.instructionsSysvar ?? null, isWritable: false },
      equalityRecord: { value: input.equalityRecord ?? null, isWritable: false },
      ciphertextValidityRecord: { value: input.ciphertextValidityRecord ?? null, isWritable: false },
      rangeRecord: { value: input.rangeRecord ?? null, isWritable: false },
      permissionedBurnAuthority: { value: input.permissionedBurnAuthority ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("instructionsSysvar", accounts.instructionsSysvar),
        getAccountMeta("equalityRecord", accounts.equalityRecord),
        getAccountMeta("ciphertextValidityRecord", accounts.ciphertextValidityRecord),
        getAccountMeta("rangeRecord", accounts.rangeRecord),
        getAccountMeta("permissionedBurnAuthority", accounts.permissionedBurnAuthority),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ].filter((x) => x !== void 0),
      data: getPermissionedConfidentialBurnInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parsePermissionedConfidentialBurnInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 4;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        mint: getNextAccount(),
        instructionsSysvar: getNextOptionalAccount(),
        equalityRecord: getNextOptionalAccount(),
        ciphertextValidityRecord: getNextOptionalAccount(),
        rangeRecord: getNextOptionalAccount(),
        permissionedBurnAuthority: getNextAccount(),
        authority: getNextAccount()
      },
      data: getPermissionedConfidentialBurnInstructionDataDecoder().decode(instruction.data)
    };
  }
  var REALLOCATE_DISCRIMINATOR = 29;
  function getReallocateInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["newExtensionTypes", getArrayEncoder(getExtensionTypeEncoder(), { size: "remainder" })]
      ]),
      (value) => ({ ...value, discriminator: REALLOCATE_DISCRIMINATOR })
    );
  }
  function getReallocateInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["newExtensionTypes", getArrayDecoder(getExtensionTypeDecoder(), { size: "remainder" })]
    ]);
  }
  function getReallocateInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      token: { value: input.token ?? null, isWritable: true },
      payer: { value: input.payer ?? null, isWritable: true },
      systemProgram: { value: input.systemProgram ?? null, isWritable: false },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.systemProgram.value) {
      accounts.systemProgram.value = "11111111111111111111111111111111";
    }
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("token", accounts.token),
        getAccountMeta("payer", accounts.payer),
        getAccountMeta("systemProgram", accounts.systemProgram),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getReallocateInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseReallocateInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        token: getNextAccount(),
        payer: getNextAccount(),
        systemProgram: getNextAccount(),
        owner: getNextAccount()
      },
      data: getReallocateInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getRemoveTokenMetadataKeyInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["idempotent", getBooleanEncoder()],
        ["key", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())]
      ]),
      (value) => ({
        ...value,
        discriminator: REMOVE_TOKEN_METADATA_KEY_DISCRIMINATOR,
        idempotent: value.idempotent ?? false
      })
    );
  }
  function getRemoveTokenMetadataKeyInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["idempotent", getBooleanDecoder()],
      ["key", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())]
    ]);
  }
  function getRemoveTokenMetadataKeyInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      metadata: { value: input.metadata ?? null, isWritable: true },
      updateAuthority: { value: input.updateAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("metadata", accounts.metadata),
        getAccountMeta("updateAuthority", accounts.updateAuthority)
      ],
      data: getRemoveTokenMetadataKeyInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseRemoveTokenMetadataKeyInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { metadata: getNextAccount(), updateAuthority: getNextAccount() },
      data: getRemoveTokenMetadataKeyInstructionDataDecoder().decode(instruction.data)
    };
  }
  var RESUME_DISCRIMINATOR = 44;
  var RESUME_PAUSABLE_DISCRIMINATOR = 2;
  function getResumeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["pausableDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: RESUME_DISCRIMINATOR,
        pausableDiscriminator: RESUME_PAUSABLE_DISCRIMINATOR
      })
    );
  }
  function getResumeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["pausableDiscriminator", getU8Decoder()]
    ]);
  }
  function getResumeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint), getAccountMeta("authority", accounts.authority)],
      data: getResumeInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseResumeInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getResumeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var REVOKE_DISCRIMINATOR = 5;
  function getRevokeInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: REVOKE_DISCRIMINATOR
    }));
  }
  function getRevokeInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getRevokeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getRevokeInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseRevokeInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { source: getNextAccount(), owner: getNextAccount() },
      data: getRevokeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var ROTATE_SUPPLY_ELGAMAL_PUBKEY_DISCRIMINATOR = 42;
  var ROTATE_SUPPLY_ELGAMAL_PUBKEY_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR = 1;
  function getRotateSupplyElgamalPubkeyInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialMintBurnDiscriminator", getU8Encoder()],
        ["newSupplyElgamalPubkey", getAddressEncoder()],
        ["proofInstructionOffset", getI8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: ROTATE_SUPPLY_ELGAMAL_PUBKEY_DISCRIMINATOR,
        confidentialMintBurnDiscriminator: ROTATE_SUPPLY_ELGAMAL_PUBKEY_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR
      })
    );
  }
  function getRotateSupplyElgamalPubkeyInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialMintBurnDiscriminator", getU8Decoder()],
      ["newSupplyElgamalPubkey", getAddressDecoder()],
      ["proofInstructionOffset", getI8Decoder()]
    ]);
  }
  function getRotateSupplyElgamalPubkeyInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      instructionsSysvarOrContextState: { value: input.instructionsSysvarOrContextState ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    if (!accounts.instructionsSysvarOrContextState.value) {
      accounts.instructionsSysvarOrContextState.value = "Sysvar1nstructions1111111111111111111111111";
    }
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("instructionsSysvarOrContextState", accounts.instructionsSysvarOrContextState),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getRotateSupplyElgamalPubkeyInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseRotateSupplyElgamalPubkeyInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        mint: getNextAccount(),
        instructionsSysvarOrContextState: getNextAccount(),
        authority: getNextAccount()
      },
      data: getRotateSupplyElgamalPubkeyInstructionDataDecoder().decode(instruction.data)
    };
  }
  var SET_AUTHORITY_DISCRIMINATOR = 6;
  function getSetAuthorityInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["authorityType", getAuthorityTypeEncoder()],
        ["newAuthority", getOptionEncoder(getAddressEncoder())]
      ]),
      (value) => ({ ...value, discriminator: SET_AUTHORITY_DISCRIMINATOR })
    );
  }
  function getSetAuthorityInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["authorityType", getAuthorityTypeDecoder()],
      ["newAuthority", getOptionDecoder(getAddressDecoder())]
    ]);
  }
  function getSetAuthorityInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      owned: { value: input.owned ?? null, isWritable: true },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("owned", accounts.owned),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getSetAuthorityInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseSetAuthorityInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { owned: getNextAccount(), owner: getNextAccount() },
      data: getSetAuthorityInstructionDataDecoder().decode(instruction.data)
    };
  }
  var SET_TRANSFER_FEE_DISCRIMINATOR = 26;
  var SET_TRANSFER_FEE_TRANSFER_FEE_DISCRIMINATOR = 5;
  function getSetTransferFeeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferFeeDiscriminator", getU8Encoder()],
        ["transferFeeBasisPoints", getU16Encoder()],
        ["maximumFee", getU64Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: SET_TRANSFER_FEE_DISCRIMINATOR,
        transferFeeDiscriminator: SET_TRANSFER_FEE_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getSetTransferFeeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferFeeDiscriminator", getU8Decoder()],
      ["transferFeeBasisPoints", getU16Decoder()],
      ["maximumFee", getU64Decoder()]
    ]);
  }
  function getSetTransferFeeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      transferFeeConfigAuthority: { value: input.transferFeeConfigAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("transferFeeConfigAuthority", accounts.transferFeeConfigAuthority),
        ...remainingAccounts
      ],
      data: getSetTransferFeeInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseSetTransferFeeInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), transferFeeConfigAuthority: getNextAccount() },
      data: getSetTransferFeeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var SYNC_NATIVE_DISCRIMINATOR = 17;
  function getSyncNativeInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: SYNC_NATIVE_DISCRIMINATOR
    }));
  }
  function getSyncNativeInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getSyncNativeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      rent: { value: input.rent ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    if (!accounts.rent.value) {
      accounts.rent.value = "SysvarRent111111111111111111111111111111111";
    }
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [getAccountMeta("account", accounts.account), getAccountMeta("rent", accounts.rent)].filter(
        (x) => x !== void 0
      ),
      data: getSyncNativeInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseSyncNativeInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    let optionalAccountsRemaining = instruction.accounts.length - 1;
    const getNextOptionalAccount = () => {
      if (optionalAccountsRemaining === 0) return void 0;
      optionalAccountsRemaining -= 1;
      return getNextAccount();
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), rent: getNextOptionalAccount() },
      data: getSyncNativeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var THAW_ACCOUNT_DISCRIMINATOR = 11;
  function getThawAccountInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: THAW_ACCOUNT_DISCRIMINATOR
    }));
  }
  function getThawAccountInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getThawAccountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      account: { value: input.account ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      owner: { value: input.owner ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("account", accounts.account),
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("owner", accounts.owner),
        ...remainingAccounts
      ],
      data: getThawAccountInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseThawAccountInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { account: getNextAccount(), mint: getNextAccount(), owner: getNextAccount() },
      data: getThawAccountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var TRANSFER_DISCRIMINATOR = 3;
  function getTransferInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: TRANSFER_DISCRIMINATOR })
    );
  }
  function getTransferInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()]
    ]);
  }
  function getTransferInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      destination: { value: input.destination ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("destination", accounts.destination),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getTransferInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseTransferInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { source: getNextAccount(), destination: getNextAccount(), authority: getNextAccount() },
      data: getTransferInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getTransferCheckedInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()]
    ]);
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
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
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
  function parseTransferCheckedInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        source: getNextAccount(),
        mint: getNextAccount(),
        destination: getNextAccount(),
        authority: getNextAccount()
      },
      data: getTransferCheckedInstructionDataDecoder().decode(instruction.data)
    };
  }
  var TRANSFER_CHECKED_WITH_FEE_DISCRIMINATOR = 26;
  var TRANSFER_CHECKED_WITH_FEE_TRANSFER_FEE_DISCRIMINATOR = 1;
  function getTransferCheckedWithFeeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferFeeDiscriminator", getU8Encoder()],
        ["amount", getU64Encoder()],
        ["decimals", getU8Encoder()],
        ["fee", getU64Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: TRANSFER_CHECKED_WITH_FEE_DISCRIMINATOR,
        transferFeeDiscriminator: TRANSFER_CHECKED_WITH_FEE_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getTransferCheckedWithFeeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferFeeDiscriminator", getU8Decoder()],
      ["amount", getU64Decoder()],
      ["decimals", getU8Decoder()],
      ["fee", getU64Decoder()]
    ]);
  }
  function getTransferCheckedWithFeeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      mint: { value: input.mint ?? null, isWritable: false },
      destination: { value: input.destination ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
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
      data: getTransferCheckedWithFeeInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseTransferCheckedWithFeeInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        source: getNextAccount(),
        mint: getNextAccount(),
        destination: getNextAccount(),
        authority: getNextAccount()
      },
      data: getTransferCheckedWithFeeInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UI_AMOUNT_TO_AMOUNT_DISCRIMINATOR = 24;
  function getUiAmountToAmountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["uiAmount", getUtf8Encoder()]
      ]),
      (value) => ({ ...value, discriminator: UI_AMOUNT_TO_AMOUNT_DISCRIMINATOR })
    );
  }
  function getUiAmountToAmountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["uiAmount", getUtf8Decoder()]
    ]);
  }
  function getUiAmountToAmountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: false } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getUiAmountToAmountInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseUiAmountToAmountInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getUiAmountToAmountInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UNWRAP_LAMPORTS_DISCRIMINATOR = 45;
  function getUnwrapLamportsInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getOptionEncoder(getU64Encoder())]
      ]),
      (value) => ({ ...value, discriminator: UNWRAP_LAMPORTS_DISCRIMINATOR })
    );
  }
  function getUnwrapLamportsInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getOptionDecoder(getU64Decoder())]
    ]);
  }
  function getUnwrapLamportsInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      destination: { value: input.destination ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("destination", accounts.destination),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getUnwrapLamportsInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseUnwrapLamportsInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { source: getNextAccount(), destination: getNextAccount(), authority: getNextAccount() },
      data: getUnwrapLamportsInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_CONFIDENTIAL_MINT_BURN_DECRYPTABLE_SUPPLY_DISCRIMINATOR = 42;
  var UPDATE_CONFIDENTIAL_MINT_BURN_DECRYPTABLE_SUPPLY_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR = 2;
  function getUpdateConfidentialMintBurnDecryptableSupplyInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialMintBurnDiscriminator", getU8Encoder()],
        ["newDecryptableSupply", getDecryptableBalanceEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_CONFIDENTIAL_MINT_BURN_DECRYPTABLE_SUPPLY_DISCRIMINATOR,
        confidentialMintBurnDiscriminator: UPDATE_CONFIDENTIAL_MINT_BURN_DECRYPTABLE_SUPPLY_CONFIDENTIAL_MINT_BURN_DISCRIMINATOR
      })
    );
  }
  function getUpdateConfidentialMintBurnDecryptableSupplyInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialMintBurnDiscriminator", getU8Decoder()],
      ["newDecryptableSupply", getDecryptableBalanceDecoder()]
    ]);
  }
  function getUpdateConfidentialMintBurnDecryptableSupplyInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getUpdateConfidentialMintBurnDecryptableSupplyInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateConfidentialMintBurnDecryptableSupplyInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getUpdateConfidentialMintBurnDecryptableSupplyInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_CONFIDENTIAL_TRANSFER_MINT_DISCRIMINATOR = 27;
  var UPDATE_CONFIDENTIAL_TRANSFER_MINT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR = 1;
  function getUpdateConfidentialTransferMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferDiscriminator", getU8Encoder()],
        ["autoApproveNewAccounts", getBooleanEncoder()],
        ["auditorElgamalPubkey", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_CONFIDENTIAL_TRANSFER_MINT_DISCRIMINATOR,
        confidentialTransferDiscriminator: UPDATE_CONFIDENTIAL_TRANSFER_MINT_CONFIDENTIAL_TRANSFER_DISCRIMINATOR
      })
    );
  }
  function getUpdateConfidentialTransferMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferDiscriminator", getU8Decoder()],
      ["autoApproveNewAccounts", getBooleanDecoder()],
      ["auditorElgamalPubkey", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getUpdateConfidentialTransferMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint), getAccountMeta("authority", accounts.authority)],
      data: getUpdateConfidentialTransferMintInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateConfidentialTransferMintInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getUpdateConfidentialTransferMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR = 28;
  var UPDATE_DEFAULT_ACCOUNT_STATE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR = 1;
  function getUpdateDefaultAccountStateInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["defaultAccountStateDiscriminator", getU8Encoder()],
        ["state", getAccountStateEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR,
        defaultAccountStateDiscriminator: UPDATE_DEFAULT_ACCOUNT_STATE_DEFAULT_ACCOUNT_STATE_DISCRIMINATOR
      })
    );
  }
  function getUpdateDefaultAccountStateInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["defaultAccountStateDiscriminator", getU8Decoder()],
      ["state", getAccountStateDecoder()]
    ]);
  }
  function getUpdateDefaultAccountStateInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      freezeAuthority: { value: input.freezeAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("freezeAuthority", accounts.freezeAuthority),
        ...remainingAccounts
      ],
      data: getUpdateDefaultAccountStateInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateDefaultAccountStateInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), freezeAuthority: getNextAccount() },
      data: getUpdateDefaultAccountStateInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_GROUP_MEMBER_POINTER_DISCRIMINATOR = 41;
  var UPDATE_GROUP_MEMBER_POINTER_GROUP_MEMBER_POINTER_DISCRIMINATOR = 1;
  function getUpdateGroupMemberPointerInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["groupMemberPointerDiscriminator", getU8Encoder()],
        ["memberAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_GROUP_MEMBER_POINTER_DISCRIMINATOR,
        groupMemberPointerDiscriminator: UPDATE_GROUP_MEMBER_POINTER_GROUP_MEMBER_POINTER_DISCRIMINATOR
      })
    );
  }
  function getUpdateGroupMemberPointerInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["groupMemberPointerDiscriminator", getU8Decoder()],
      ["memberAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getUpdateGroupMemberPointerInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      groupMemberPointerAuthority: { value: input.groupMemberPointerAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("groupMemberPointerAuthority", accounts.groupMemberPointerAuthority),
        ...remainingAccounts
      ],
      data: getUpdateGroupMemberPointerInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateGroupMemberPointerInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), groupMemberPointerAuthority: getNextAccount() },
      data: getUpdateGroupMemberPointerInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_GROUP_POINTER_DISCRIMINATOR = 40;
  var UPDATE_GROUP_POINTER_GROUP_POINTER_DISCRIMINATOR = 1;
  function getUpdateGroupPointerInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["groupPointerDiscriminator", getU8Encoder()],
        ["groupAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_GROUP_POINTER_DISCRIMINATOR,
        groupPointerDiscriminator: UPDATE_GROUP_POINTER_GROUP_POINTER_DISCRIMINATOR
      })
    );
  }
  function getUpdateGroupPointerInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["groupPointerDiscriminator", getU8Decoder()],
      ["groupAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getUpdateGroupPointerInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      groupPointerAuthority: { value: input.groupPointerAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("groupPointerAuthority", accounts.groupPointerAuthority),
        ...remainingAccounts
      ],
      data: getUpdateGroupPointerInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseUpdateGroupPointerInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), groupPointerAuthority: getNextAccount() },
      data: getUpdateGroupPointerInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_METADATA_POINTER_DISCRIMINATOR = 39;
  var UPDATE_METADATA_POINTER_METADATA_POINTER_DISCRIMINATOR = 1;
  function getUpdateMetadataPointerInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["metadataPointerDiscriminator", getU8Encoder()],
        ["metadataAddress", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_METADATA_POINTER_DISCRIMINATOR,
        metadataPointerDiscriminator: UPDATE_METADATA_POINTER_METADATA_POINTER_DISCRIMINATOR
      })
    );
  }
  function getUpdateMetadataPointerInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["metadataPointerDiscriminator", getU8Decoder()],
      ["metadataAddress", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getUpdateMetadataPointerInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      metadataPointerAuthority: { value: input.metadataPointerAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("metadataPointerAuthority", accounts.metadataPointerAuthority),
        ...remainingAccounts
      ],
      data: getUpdateMetadataPointerInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseUpdateMetadataPointerInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), metadataPointerAuthority: getNextAccount() },
      data: getUpdateMetadataPointerInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_MULTIPLIER_SCALED_UI_MINT_DISCRIMINATOR = 43;
  var UPDATE_MULTIPLIER_SCALED_UI_MINT_SCALED_UI_AMOUNT_MINT_DISCRIMINATOR = 1;
  function getUpdateMultiplierScaledUiMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["scaledUiAmountMintDiscriminator", getU8Encoder()],
        ["multiplier", getF64Encoder()],
        ["effectiveTimestamp", getI64Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_MULTIPLIER_SCALED_UI_MINT_DISCRIMINATOR,
        scaledUiAmountMintDiscriminator: UPDATE_MULTIPLIER_SCALED_UI_MINT_SCALED_UI_AMOUNT_MINT_DISCRIMINATOR
      })
    );
  }
  function getUpdateMultiplierScaledUiMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["scaledUiAmountMintDiscriminator", getU8Decoder()],
      ["multiplier", getF64Decoder()],
      ["effectiveTimestamp", getI64Decoder()]
    ]);
  }
  function getUpdateMultiplierScaledUiMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: true }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getUpdateMultiplierScaledUiMintInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateMultiplierScaledUiMintInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getUpdateMultiplierScaledUiMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_RATE_INTEREST_BEARING_MINT_DISCRIMINATOR = 33;
  var UPDATE_RATE_INTEREST_BEARING_MINT_INTEREST_BEARING_MINT_DISCRIMINATOR = 1;
  function getUpdateRateInterestBearingMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["interestBearingMintDiscriminator", getU8Encoder()],
        ["rate", getI16Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_RATE_INTEREST_BEARING_MINT_DISCRIMINATOR,
        interestBearingMintDiscriminator: UPDATE_RATE_INTEREST_BEARING_MINT_INTEREST_BEARING_MINT_DISCRIMINATOR
      })
    );
  }
  function getUpdateRateInterestBearingMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["interestBearingMintDiscriminator", getU8Decoder()],
      ["rate", getI16Decoder()]
    ]);
  }
  function getUpdateRateInterestBearingMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      rateAuthority: { value: input.rateAuthority ?? null, isWritable: true }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("rateAuthority", accounts.rateAuthority),
        ...remainingAccounts
      ],
      data: getUpdateRateInterestBearingMintInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateRateInterestBearingMintInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), rateAuthority: getNextAccount() },
      data: getUpdateRateInterestBearingMintInstructionDataDecoder().decode(instruction.data)
    };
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
  function getUpdateTokenGroupMaxSizeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["maxSize", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: UPDATE_TOKEN_GROUP_MAX_SIZE_DISCRIMINATOR })
    );
  }
  function getUpdateTokenGroupMaxSizeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["maxSize", getU64Decoder()]
    ]);
  }
  function getUpdateTokenGroupMaxSizeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      group: { value: input.group ?? null, isWritable: true },
      updateAuthority: { value: input.updateAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("group", accounts.group),
        getAccountMeta("updateAuthority", accounts.updateAuthority)
      ],
      data: getUpdateTokenGroupMaxSizeInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateTokenGroupMaxSizeInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { group: getNextAccount(), updateAuthority: getNextAccount() },
      data: getUpdateTokenGroupMaxSizeInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getUpdateTokenGroupUpdateAuthorityInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["newUpdateAuthority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({ ...value, discriminator: UPDATE_TOKEN_GROUP_UPDATE_AUTHORITY_DISCRIMINATOR })
    );
  }
  function getUpdateTokenGroupUpdateAuthorityInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["newUpdateAuthority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getUpdateTokenGroupUpdateAuthorityInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      group: { value: input.group ?? null, isWritable: true },
      updateAuthority: { value: input.updateAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("group", accounts.group),
        getAccountMeta("updateAuthority", accounts.updateAuthority)
      ],
      data: getUpdateTokenGroupUpdateAuthorityInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateTokenGroupUpdateAuthorityInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { group: getNextAccount(), updateAuthority: getNextAccount() },
      data: getUpdateTokenGroupUpdateAuthorityInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getUpdateTokenMetadataFieldInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["field", getTokenMetadataFieldEncoder()],
        ["value", addEncoderSizePrefix(getUtf8Encoder(), getU32Encoder())]
      ]),
      (value) => ({ ...value, discriminator: UPDATE_TOKEN_METADATA_FIELD_DISCRIMINATOR })
    );
  }
  function getUpdateTokenMetadataFieldInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["field", getTokenMetadataFieldDecoder()],
      ["value", addDecoderSizePrefix(getUtf8Decoder(), getU32Decoder())]
    ]);
  }
  function getUpdateTokenMetadataFieldInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      metadata: { value: input.metadata ?? null, isWritable: true },
      updateAuthority: { value: input.updateAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("metadata", accounts.metadata),
        getAccountMeta("updateAuthority", accounts.updateAuthority)
      ],
      data: getUpdateTokenMetadataFieldInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateTokenMetadataFieldInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { metadata: getNextAccount(), updateAuthority: getNextAccount() },
      data: getUpdateTokenMetadataFieldInstructionDataDecoder().decode(instruction.data)
    };
  }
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
  function getUpdateTokenMetadataUpdateAuthorityInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", fixEncoderSize(getBytesEncoder(), 8)],
        ["newUpdateAuthority", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({ ...value, discriminator: UPDATE_TOKEN_METADATA_UPDATE_AUTHORITY_DISCRIMINATOR })
    );
  }
  function getUpdateTokenMetadataUpdateAuthorityInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", fixDecoderSize(getBytesDecoder(), 8)],
      ["newUpdateAuthority", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getUpdateTokenMetadataUpdateAuthorityInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      metadata: { value: input.metadata ?? null, isWritable: true },
      updateAuthority: { value: input.updateAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("metadata", accounts.metadata),
        getAccountMeta("updateAuthority", accounts.updateAuthority)
      ],
      data: getUpdateTokenMetadataUpdateAuthorityInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseUpdateTokenMetadataUpdateAuthorityInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { metadata: getNextAccount(), updateAuthority: getNextAccount() },
      data: getUpdateTokenMetadataUpdateAuthorityInstructionDataDecoder().decode(instruction.data)
    };
  }
  var UPDATE_TRANSFER_HOOK_DISCRIMINATOR = 36;
  var UPDATE_TRANSFER_HOOK_TRANSFER_HOOK_DISCRIMINATOR = 1;
  function getUpdateTransferHookInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferHookDiscriminator", getU8Encoder()],
        ["programId", getOptionEncoder(getAddressEncoder(), { prefix: null, noneValue: "zeroes" })]
      ]),
      (value) => ({
        ...value,
        discriminator: UPDATE_TRANSFER_HOOK_DISCRIMINATOR,
        transferHookDiscriminator: UPDATE_TRANSFER_HOOK_TRANSFER_HOOK_DISCRIMINATOR
      })
    );
  }
  function getUpdateTransferHookInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferHookDiscriminator", getU8Decoder()],
      ["programId", getOptionDecoder(getAddressDecoder(), { prefix: null, noneValue: "zeroes" })]
    ]);
  }
  function getUpdateTransferHookInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getUpdateTransferHookInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseUpdateTransferHookInstruction(instruction) {
    if (instruction.accounts.length < 2) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 2
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount(), authority: getNextAccount() },
      data: getUpdateTransferHookInstructionDataDecoder().decode(instruction.data)
    };
  }
  var WITHDRAW_EXCESS_LAMPORTS_DISCRIMINATOR = 38;
  function getWithdrawExcessLamportsInstructionDataEncoder() {
    return transformEncoder(getStructEncoder([["discriminator", getU8Encoder()]]), (value) => ({
      ...value,
      discriminator: WITHDRAW_EXCESS_LAMPORTS_DISCRIMINATOR
    }));
  }
  function getWithdrawExcessLamportsInstructionDataDecoder() {
    return getStructDecoder([["discriminator", getU8Decoder()]]);
  }
  function getWithdrawExcessLamportsInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      source: { value: input.source ?? null, isWritable: true },
      destination: { value: input.destination ?? null, isWritable: true },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("source", accounts.source),
        getAccountMeta("destination", accounts.destination),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getWithdrawExcessLamportsInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseWithdrawExcessLamportsInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { source: getNextAccount(), destination: getNextAccount(), authority: getNextAccount() },
      data: getWithdrawExcessLamportsInstructionDataDecoder().decode(instruction.data)
    };
  }
  var WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_DISCRIMINATOR = 26;
  var WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_TRANSFER_FEE_DISCRIMINATOR = 3;
  function getWithdrawWithheldTokensFromAccountsInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferFeeDiscriminator", getU8Encoder()],
        ["numTokenAccounts", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_DISCRIMINATOR,
        transferFeeDiscriminator: WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getWithdrawWithheldTokensFromAccountsInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferFeeDiscriminator", getU8Decoder()],
      ["numTokenAccounts", getU8Decoder()]
    ]);
  }
  function getWithdrawWithheldTokensFromAccountsInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: false },
      feeReceiver: { value: input.feeReceiver ?? null, isWritable: true },
      withdrawWithheldAuthority: { value: input.withdrawWithheldAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = [
      ...(args.multiSigners ?? []).map((signer2) => ({
        address: signer2.address,
        role: AccountRole.READONLY_SIGNER,
        signer: signer2
      })),
      ...args.sources.map((address2) => ({ address: address2, role: AccountRole.WRITABLE }))
    ];
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("feeReceiver", accounts.feeReceiver),
        getAccountMeta("withdrawWithheldAuthority", accounts.withdrawWithheldAuthority),
        ...remainingAccounts
      ],
      data: getWithdrawWithheldTokensFromAccountsInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseWithdrawWithheldTokensFromAccountsInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        mint: getNextAccount(),
        feeReceiver: getNextAccount(),
        withdrawWithheldAuthority: getNextAccount()
      },
      data: getWithdrawWithheldTokensFromAccountsInstructionDataDecoder().decode(instruction.data)
    };
  }
  var WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_FOR_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 37;
  var WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_FOR_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 2;
  function getWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferFeeDiscriminator", getU8Encoder()],
        ["numTokenAccounts", getU8Encoder()],
        ["proofInstructionOffset", getI8Encoder()],
        ["newDecryptableAvailableBalance", getDecryptableBalanceEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_FOR_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR,
        confidentialTransferFeeDiscriminator: WITHDRAW_WITHHELD_TOKENS_FROM_ACCOUNTS_FOR_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferFeeDiscriminator", getU8Decoder()],
      ["numTokenAccounts", getU8Decoder()],
      ["proofInstructionOffset", getI8Decoder()],
      ["newDecryptableAvailableBalance", getDecryptableBalanceDecoder()]
    ]);
  }
  function getWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: false },
      destination: { value: input.destination ?? null, isWritable: true },
      instructionsSysvarOrContextState: { value: input.instructionsSysvarOrContextState ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("destination", accounts.destination),
        getAccountMeta("instructionsSysvarOrContextState", accounts.instructionsSysvarOrContextState),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        mint: getNextAccount(),
        destination: getNextAccount(),
        instructionsSysvarOrContextState: getNextAccount(),
        authority: getNextAccount()
      },
      data: getWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstructionDataDecoder().decode(
        instruction.data
      )
    };
  }
  var WITHDRAW_WITHHELD_TOKENS_FROM_MINT_DISCRIMINATOR = 26;
  var WITHDRAW_WITHHELD_TOKENS_FROM_MINT_TRANSFER_FEE_DISCRIMINATOR = 2;
  function getWithdrawWithheldTokensFromMintInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["transferFeeDiscriminator", getU8Encoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: WITHDRAW_WITHHELD_TOKENS_FROM_MINT_DISCRIMINATOR,
        transferFeeDiscriminator: WITHDRAW_WITHHELD_TOKENS_FROM_MINT_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getWithdrawWithheldTokensFromMintInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["transferFeeDiscriminator", getU8Decoder()]
    ]);
  }
  function getWithdrawWithheldTokensFromMintInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      feeReceiver: { value: input.feeReceiver ?? null, isWritable: true },
      withdrawWithheldAuthority: { value: input.withdrawWithheldAuthority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("feeReceiver", accounts.feeReceiver),
        getAccountMeta("withdrawWithheldAuthority", accounts.withdrawWithheldAuthority),
        ...remainingAccounts
      ],
      data: getWithdrawWithheldTokensFromMintInstructionDataEncoder().encode({}),
      programAddress
    });
  }
  function parseWithdrawWithheldTokensFromMintInstruction(instruction) {
    if (instruction.accounts.length < 3) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 3
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        mint: getNextAccount(),
        feeReceiver: getNextAccount(),
        withdrawWithheldAuthority: getNextAccount()
      },
      data: getWithdrawWithheldTokensFromMintInstructionDataDecoder().decode(instruction.data)
    };
  }
  var WITHDRAW_WITHHELD_TOKENS_FROM_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 37;
  var WITHDRAW_WITHHELD_TOKENS_FROM_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR = 1;
  function getWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["confidentialTransferFeeDiscriminator", getU8Encoder()],
        ["proofInstructionOffset", getI8Encoder()],
        ["newDecryptableAvailableBalance", getDecryptableBalanceEncoder()]
      ]),
      (value) => ({
        ...value,
        discriminator: WITHDRAW_WITHHELD_TOKENS_FROM_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR,
        confidentialTransferFeeDiscriminator: WITHDRAW_WITHHELD_TOKENS_FROM_MINT_FOR_CONFIDENTIAL_TRANSFER_FEE_CONFIDENTIAL_TRANSFER_FEE_DISCRIMINATOR
      })
    );
  }
  function getWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["confidentialTransferFeeDiscriminator", getU8Decoder()],
      ["proofInstructionOffset", getI8Decoder()],
      ["newDecryptableAvailableBalance", getDecryptableBalanceDecoder()]
    ]);
  }
  function getWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = {
      mint: { value: input.mint ?? null, isWritable: true },
      destination: { value: input.destination ?? null, isWritable: true },
      instructionsSysvarOrContextState: { value: input.instructionsSysvarOrContextState ?? null, isWritable: false },
      authority: { value: input.authority ?? null, isWritable: false }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const remainingAccounts = (args.multiSigners ?? []).map((signer2) => ({
      address: signer2.address,
      role: AccountRole.READONLY_SIGNER,
      signer: signer2
    }));
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [
        getAccountMeta("mint", accounts.mint),
        getAccountMeta("destination", accounts.destination),
        getAccountMeta("instructionsSysvarOrContextState", accounts.instructionsSysvarOrContextState),
        getAccountMeta("authority", accounts.authority),
        ...remainingAccounts
      ],
      data: getWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstructionDataEncoder().encode(
        args
      ),
      programAddress
    });
  }
  function parseWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstruction(instruction) {
    if (instruction.accounts.length < 4) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 4
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: {
        mint: getNextAccount(),
        destination: getNextAccount(),
        instructionsSysvarOrContextState: getNextAccount(),
        authority: getNextAccount()
      },
      data: getWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstructionDataDecoder().decode(
        instruction.data
      )
    };
  }
  var ASSOCIATED_TOKEN_PROGRAM_ADDRESS = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
  var TOKEN_2022_PROGRAM_ADDRESS = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
  function identifyToken2022Account(account) {
    const data = "data" in account ? account.data : account;
    if (data.length === 82) {
      return 0;
    }
    if (data.length === 165) {
      return 1;
    }
    if (data.length === 355) {
      return 2;
    }
    throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_ACCOUNT, {
      accountData: data,
      programName: "token-2022"
    });
  }
  function identifyToken2022Instruction(instruction) {
    const data = "data" in instruction ? instruction.data : instruction;
    if (containsBytes(data, getU8Encoder().encode(0), 0)) {
      return 0;
    }
    if (containsBytes(data, getU8Encoder().encode(1), 0)) {
      return 1;
    }
    if (containsBytes(data, getU8Encoder().encode(2), 0)) {
      return 2;
    }
    if (containsBytes(data, getU8Encoder().encode(3), 0)) {
      return 3;
    }
    if (containsBytes(data, getU8Encoder().encode(4), 0)) {
      return 4;
    }
    if (containsBytes(data, getU8Encoder().encode(5), 0)) {
      return 5;
    }
    if (containsBytes(data, getU8Encoder().encode(6), 0)) {
      return 6;
    }
    if (containsBytes(data, getU8Encoder().encode(7), 0)) {
      return 7;
    }
    if (containsBytes(data, getU8Encoder().encode(8), 0)) {
      return 8;
    }
    if (containsBytes(data, getU8Encoder().encode(9), 0)) {
      return 9;
    }
    if (containsBytes(data, getU8Encoder().encode(10), 0)) {
      return 10;
    }
    if (containsBytes(data, getU8Encoder().encode(11), 0)) {
      return 11;
    }
    if (containsBytes(data, getU8Encoder().encode(12), 0)) {
      return 12;
    }
    if (containsBytes(data, getU8Encoder().encode(13), 0)) {
      return 13;
    }
    if (containsBytes(data, getU8Encoder().encode(14), 0)) {
      return 14;
    }
    if (containsBytes(data, getU8Encoder().encode(15), 0)) {
      return 15;
    }
    if (containsBytes(data, getU8Encoder().encode(16), 0)) {
      return 16;
    }
    if (containsBytes(data, getU8Encoder().encode(17), 0)) {
      return 17;
    }
    if (containsBytes(data, getU8Encoder().encode(18), 0)) {
      return 18;
    }
    if (containsBytes(data, getU8Encoder().encode(19), 0)) {
      return 19;
    }
    if (containsBytes(data, getU8Encoder().encode(20), 0)) {
      return 20;
    }
    if (containsBytes(data, getU8Encoder().encode(21), 0)) {
      return 21;
    }
    if (containsBytes(data, getU8Encoder().encode(22), 0)) {
      return 22;
    }
    if (containsBytes(data, getU8Encoder().encode(23), 0)) {
      return 23;
    }
    if (containsBytes(data, getU8Encoder().encode(24), 0)) {
      return 24;
    }
    if (containsBytes(data, getU8Encoder().encode(25), 0)) {
      return 25;
    }
    if (containsBytes(data, getU8Encoder().encode(26), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 26;
    }
    if (containsBytes(data, getU8Encoder().encode(26), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 27;
    }
    if (containsBytes(data, getU8Encoder().encode(26), 0) && containsBytes(data, getU8Encoder().encode(2), 1)) {
      return 28;
    }
    if (containsBytes(data, getU8Encoder().encode(26), 0) && containsBytes(data, getU8Encoder().encode(3), 1)) {
      return 29;
    }
    if (containsBytes(data, getU8Encoder().encode(26), 0) && containsBytes(data, getU8Encoder().encode(4), 1)) {
      return 30;
    }
    if (containsBytes(data, getU8Encoder().encode(26), 0) && containsBytes(data, getU8Encoder().encode(5), 1)) {
      return 31;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 32;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 33;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(2), 1)) {
      return 34;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(3), 1)) {
      return 35;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(4), 1)) {
      return 36;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(5), 1)) {
      return 37;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(6), 1)) {
      return 38;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(7), 1)) {
      return 39;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(8), 1)) {
      return 40;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(9), 1)) {
      return 41;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(10), 1)) {
      return 42;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(11), 1)) {
      return 43;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(12), 1)) {
      return 44;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(13), 1)) {
      return 45;
    }
    if (containsBytes(data, getU8Encoder().encode(27), 0) && containsBytes(data, getU8Encoder().encode(14), 1)) {
      return 46;
    }
    if (containsBytes(data, getU8Encoder().encode(28), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 47;
    }
    if (containsBytes(data, getU8Encoder().encode(28), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 48;
    }
    if (containsBytes(data, getU8Encoder().encode(29), 0)) {
      return 49;
    }
    if (containsBytes(data, getU8Encoder().encode(30), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 50;
    }
    if (containsBytes(data, getU8Encoder().encode(30), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 51;
    }
    if (containsBytes(data, getU8Encoder().encode(31), 0)) {
      return 52;
    }
    if (containsBytes(data, getU8Encoder().encode(32), 0)) {
      return 53;
    }
    if (containsBytes(data, getU8Encoder().encode(33), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 54;
    }
    if (containsBytes(data, getU8Encoder().encode(33), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 55;
    }
    if (containsBytes(data, getU8Encoder().encode(34), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 56;
    }
    if (containsBytes(data, getU8Encoder().encode(34), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 57;
    }
    if (containsBytes(data, getU8Encoder().encode(35), 0)) {
      return 58;
    }
    if (containsBytes(data, getU8Encoder().encode(36), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 59;
    }
    if (containsBytes(data, getU8Encoder().encode(36), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 60;
    }
    if (containsBytes(data, getU8Encoder().encode(37), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 61;
    }
    if (containsBytes(data, getU8Encoder().encode(37), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 62;
    }
    if (containsBytes(data, getU8Encoder().encode(37), 0) && containsBytes(data, getU8Encoder().encode(2), 1)) {
      return 63;
    }
    if (containsBytes(data, getU8Encoder().encode(37), 0) && containsBytes(data, getU8Encoder().encode(3), 1)) {
      return 64;
    }
    if (containsBytes(data, getU8Encoder().encode(37), 0) && containsBytes(data, getU8Encoder().encode(4), 1)) {
      return 65;
    }
    if (containsBytes(data, getU8Encoder().encode(37), 0) && containsBytes(data, getU8Encoder().encode(5), 1)) {
      return 66;
    }
    if (containsBytes(data, getU8Encoder().encode(38), 0)) {
      return 67;
    }
    if (containsBytes(data, getU8Encoder().encode(39), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 68;
    }
    if (containsBytes(data, getU8Encoder().encode(39), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 69;
    }
    if (containsBytes(data, getU8Encoder().encode(40), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 70;
    }
    if (containsBytes(data, getU8Encoder().encode(40), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 71;
    }
    if (containsBytes(data, getU8Encoder().encode(41), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 72;
    }
    if (containsBytes(data, getU8Encoder().encode(41), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 73;
    }
    if (containsBytes(data, getU8Encoder().encode(42), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 74;
    }
    if (containsBytes(data, getU8Encoder().encode(42), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 75;
    }
    if (containsBytes(data, getU8Encoder().encode(42), 0) && containsBytes(data, getU8Encoder().encode(2), 1)) {
      return 76;
    }
    if (containsBytes(data, getU8Encoder().encode(42), 0) && containsBytes(data, getU8Encoder().encode(3), 1)) {
      return 77;
    }
    if (containsBytes(data, getU8Encoder().encode(42), 0) && containsBytes(data, getU8Encoder().encode(4), 1)) {
      return 78;
    }
    if (containsBytes(data, getU8Encoder().encode(42), 0) && containsBytes(data, getU8Encoder().encode(5), 1)) {
      return 79;
    }
    if (containsBytes(data, getU8Encoder().encode(43), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 80;
    }
    if (containsBytes(data, getU8Encoder().encode(43), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 81;
    }
    if (containsBytes(data, getU8Encoder().encode(44), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 82;
    }
    if (containsBytes(data, getU8Encoder().encode(44), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 83;
    }
    if (containsBytes(data, getU8Encoder().encode(44), 0) && containsBytes(data, getU8Encoder().encode(2), 1)) {
      return 84;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([210, 225, 30, 162, 88, 184, 77, 141])),
      0
    )) {
      return 85;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([221, 233, 49, 45, 181, 202, 220, 200])),
      0
    )) {
      return 86;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([234, 18, 32, 56, 89, 141, 37, 181])),
      0
    )) {
      return 87;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([215, 228, 166, 228, 84, 100, 86, 123])),
      0
    )) {
      return 88;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([250, 166, 180, 250, 13, 12, 184, 70])),
      0
    )) {
      return 89;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([121, 113, 108, 39, 54, 51, 0, 4])),
      0
    )) {
      return 90;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([108, 37, 171, 143, 248, 30, 18, 110])),
      0
    )) {
      return 91;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([161, 105, 88, 1, 237, 221, 216, 203])),
      0
    )) {
      return 92;
    }
    if (containsBytes(
      data,
      fixEncoderSize(getBytesEncoder(), 8).encode(new Uint8Array([152, 32, 222, 176, 223, 237, 116, 134])),
      0
    )) {
      return 93;
    }
    if (containsBytes(data, getU8Encoder().encode(45), 0)) {
      return 94;
    }
    if (containsBytes(data, getU8Encoder().encode(46), 0) && containsBytes(data, getU8Encoder().encode(0), 1)) {
      return 95;
    }
    if (containsBytes(data, getU8Encoder().encode(46), 0) && containsBytes(data, getU8Encoder().encode(1), 1)) {
      return 96;
    }
    if (containsBytes(data, getU8Encoder().encode(46), 0) && containsBytes(data, getU8Encoder().encode(2), 1)) {
      return 97;
    }
    if (containsBytes(data, getU8Encoder().encode(46), 0) && containsBytes(data, getU8Encoder().encode(3), 1)) {
      return 98;
    }
    if (containsBytes(data, getU8Encoder().encode(255), 0)) {
      return 99;
    }
    throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__FAILED_TO_IDENTIFY_INSTRUCTION, {
      instructionData: data,
      programName: "token-2022"
    });
  }
  function parseToken2022Instruction(instruction) {
    const instructionType = identifyToken2022Instruction(instruction);
    switch (instructionType) {
      case 0: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 0,
          ...parseInitializeMintInstruction(instruction)
        };
      }
      case 1: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 1,
          ...parseInitializeAccountInstruction(instruction)
        };
      }
      case 2: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 2,
          ...parseInitializeMultisigInstruction(instruction)
        };
      }
      case 3: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 3, ...parseTransferInstruction(instruction) };
      }
      case 4: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 4, ...parseApproveInstruction(instruction) };
      }
      case 5: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 5, ...parseRevokeInstruction(instruction) };
      }
      case 6: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 6, ...parseSetAuthorityInstruction(instruction) };
      }
      case 7: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 7, ...parseMintToInstruction(instruction) };
      }
      case 8: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 8, ...parseBurnInstruction(instruction) };
      }
      case 9: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 9, ...parseCloseAccountInstruction(instruction) };
      }
      case 10: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 10,
          ...parseFreezeAccountInstruction(instruction)
        };
      }
      case 11: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 11, ...parseThawAccountInstruction(instruction) };
      }
      case 12: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 12,
          ...parseTransferCheckedInstruction(instruction)
        };
      }
      case 13: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 13,
          ...parseApproveCheckedInstruction(instruction)
        };
      }
      case 14: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 14,
          ...parseMintToCheckedInstruction(instruction)
        };
      }
      case 15: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 15, ...parseBurnCheckedInstruction(instruction) };
      }
      case 16: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 16,
          ...parseInitializeAccount2Instruction(instruction)
        };
      }
      case 17: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 17, ...parseSyncNativeInstruction(instruction) };
      }
      case 18: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 18,
          ...parseInitializeAccount3Instruction(instruction)
        };
      }
      case 19: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 19,
          ...parseInitializeMultisig2Instruction(instruction)
        };
      }
      case 20: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 20,
          ...parseInitializeMint2Instruction(instruction)
        };
      }
      case 21: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 21,
          ...parseGetAccountDataSizeInstruction(instruction)
        };
      }
      case 22: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 22,
          ...parseInitializeImmutableOwnerInstruction(instruction)
        };
      }
      case 23: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 23,
          ...parseAmountToUiAmountInstruction(instruction)
        };
      }
      case 24: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 24,
          ...parseUiAmountToAmountInstruction(instruction)
        };
      }
      case 25: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 25,
          ...parseInitializeMintCloseAuthorityInstruction(instruction)
        };
      }
      case 26: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 26,
          ...parseInitializeTransferFeeConfigInstruction(instruction)
        };
      }
      case 27: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 27,
          ...parseTransferCheckedWithFeeInstruction(instruction)
        };
      }
      case 28: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 28,
          ...parseWithdrawWithheldTokensFromMintInstruction(instruction)
        };
      }
      case 29: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 29,
          ...parseWithdrawWithheldTokensFromAccountsInstruction(instruction)
        };
      }
      case 30: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 30,
          ...parseHarvestWithheldTokensToMintInstruction(instruction)
        };
      }
      case 31: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 31,
          ...parseSetTransferFeeInstruction(instruction)
        };
      }
      case 32: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 32,
          ...parseInitializeConfidentialTransferMintInstruction(instruction)
        };
      }
      case 33: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 33,
          ...parseUpdateConfidentialTransferMintInstruction(instruction)
        };
      }
      case 34: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 34,
          ...parseConfigureConfidentialTransferAccountInstruction(instruction)
        };
      }
      case 35: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 35,
          ...parseApproveConfidentialTransferAccountInstruction(instruction)
        };
      }
      case 36: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 36,
          ...parseEmptyConfidentialTransferAccountInstruction(instruction)
        };
      }
      case 37: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 37,
          ...parseConfidentialDepositInstruction(instruction)
        };
      }
      case 38: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 38,
          ...parseConfidentialWithdrawInstruction(instruction)
        };
      }
      case 39: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 39,
          ...parseConfidentialTransferInstruction(instruction)
        };
      }
      case 40: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 40,
          ...parseApplyConfidentialPendingBalanceInstruction(instruction)
        };
      }
      case 41: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 41,
          ...parseEnableConfidentialCreditsInstruction(instruction)
        };
      }
      case 42: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 42,
          ...parseDisableConfidentialCreditsInstruction(instruction)
        };
      }
      case 43: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 43,
          ...parseEnableNonConfidentialCreditsInstruction(instruction)
        };
      }
      case 44: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 44,
          ...parseDisableNonConfidentialCreditsInstruction(instruction)
        };
      }
      case 45: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 45,
          ...parseConfidentialTransferWithFeeInstruction(instruction)
        };
      }
      case 46: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 46,
          ...parseConfigureConfidentialTransferAccountWithRegistryInstruction(instruction)
        };
      }
      case 47: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 47,
          ...parseInitializeDefaultAccountStateInstruction(instruction)
        };
      }
      case 48: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 48,
          ...parseUpdateDefaultAccountStateInstruction(instruction)
        };
      }
      case 49: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 49, ...parseReallocateInstruction(instruction) };
      }
      case 50: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 50,
          ...parseEnableMemoTransfersInstruction(instruction)
        };
      }
      case 51: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 51,
          ...parseDisableMemoTransfersInstruction(instruction)
        };
      }
      case 52: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 52,
          ...parseCreateNativeMintInstruction(instruction)
        };
      }
      case 53: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 53,
          ...parseInitializeNonTransferableMintInstruction(instruction)
        };
      }
      case 54: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 54,
          ...parseInitializeInterestBearingMintInstruction(instruction)
        };
      }
      case 55: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 55,
          ...parseUpdateRateInterestBearingMintInstruction(instruction)
        };
      }
      case 56: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 56,
          ...parseEnableCpiGuardInstruction(instruction)
        };
      }
      case 57: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 57,
          ...parseDisableCpiGuardInstruction(instruction)
        };
      }
      case 58: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 58,
          ...parseInitializePermanentDelegateInstruction(instruction)
        };
      }
      case 59: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 59,
          ...parseInitializeTransferHookInstruction(instruction)
        };
      }
      case 60: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 60,
          ...parseUpdateTransferHookInstruction(instruction)
        };
      }
      case 61: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 61,
          ...parseInitializeConfidentialTransferFeeInstruction(instruction)
        };
      }
      case 62: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 62,
          ...parseWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstruction(instruction)
        };
      }
      case 63: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 63,
          ...parseWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstruction(instruction)
        };
      }
      case 64: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 64,
          ...parseHarvestWithheldTokensToMintForConfidentialTransferFeeInstruction(instruction)
        };
      }
      case 65: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 65,
          ...parseEnableHarvestToMintInstruction(instruction)
        };
      }
      case 66: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 66,
          ...parseDisableHarvestToMintInstruction(instruction)
        };
      }
      case 67: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 67,
          ...parseWithdrawExcessLamportsInstruction(instruction)
        };
      }
      case 68: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 68,
          ...parseInitializeMetadataPointerInstruction(instruction)
        };
      }
      case 69: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 69,
          ...parseUpdateMetadataPointerInstruction(instruction)
        };
      }
      case 70: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 70,
          ...parseInitializeGroupPointerInstruction(instruction)
        };
      }
      case 71: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 71,
          ...parseUpdateGroupPointerInstruction(instruction)
        };
      }
      case 72: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 72,
          ...parseInitializeGroupMemberPointerInstruction(instruction)
        };
      }
      case 73: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 73,
          ...parseUpdateGroupMemberPointerInstruction(instruction)
        };
      }
      case 74: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 74,
          ...parseInitializeConfidentialMintBurnInstruction(instruction)
        };
      }
      case 75: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 75,
          ...parseRotateSupplyElgamalPubkeyInstruction(instruction)
        };
      }
      case 76: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 76,
          ...parseUpdateConfidentialMintBurnDecryptableSupplyInstruction(instruction)
        };
      }
      case 77: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 77,
          ...parseConfidentialMintInstruction(instruction)
        };
      }
      case 78: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 78,
          ...parseConfidentialBurnInstruction(instruction)
        };
      }
      case 79: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 79,
          ...parseApplyConfidentialPendingBurnInstruction(instruction)
        };
      }
      case 80: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 80,
          ...parseInitializeScaledUiAmountMintInstruction(instruction)
        };
      }
      case 81: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 81,
          ...parseUpdateMultiplierScaledUiMintInstruction(instruction)
        };
      }
      case 82: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 82,
          ...parseInitializePausableConfigInstruction(instruction)
        };
      }
      case 83: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 83, ...parsePauseInstruction(instruction) };
      }
      case 84: {
        assertIsInstructionWithAccounts(instruction);
        return { instructionType: 84, ...parseResumeInstruction(instruction) };
      }
      case 85: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 85,
          ...parseInitializeTokenMetadataInstruction(instruction)
        };
      }
      case 86: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 86,
          ...parseUpdateTokenMetadataFieldInstruction(instruction)
        };
      }
      case 87: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 87,
          ...parseRemoveTokenMetadataKeyInstruction(instruction)
        };
      }
      case 88: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 88,
          ...parseUpdateTokenMetadataUpdateAuthorityInstruction(instruction)
        };
      }
      case 89: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 89,
          ...parseEmitTokenMetadataInstruction(instruction)
        };
      }
      case 90: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 90,
          ...parseInitializeTokenGroupInstruction(instruction)
        };
      }
      case 91: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 91,
          ...parseUpdateTokenGroupMaxSizeInstruction(instruction)
        };
      }
      case 92: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 92,
          ...parseUpdateTokenGroupUpdateAuthorityInstruction(instruction)
        };
      }
      case 93: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 93,
          ...parseInitializeTokenGroupMemberInstruction(instruction)
        };
      }
      case 94: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 94,
          ...parseUnwrapLamportsInstruction(instruction)
        };
      }
      case 95: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 95,
          ...parseInitializePermissionedBurnInstruction(instruction)
        };
      }
      case 96: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 96,
          ...parsePermissionedBurnInstruction(instruction)
        };
      }
      case 97: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 97,
          ...parsePermissionedBurnCheckedInstruction(instruction)
        };
      }
      case 98: {
        assertIsInstructionWithAccounts(instruction);
        return {
          instructionType: 98,
          ...parsePermissionedConfidentialBurnInstruction(instruction)
        };
      }
      case 99: {
        return { instructionType: 99, ...parseBatchInstruction(instruction) };
      }
      default:
        throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__UNRECOGNIZED_INSTRUCTION_TYPE, {
          instructionType,
          programName: "token-2022"
        });
    }
  }
  function token2022Program() {
    return (client) => {
      return extendClient(client, {
        token2022: {
          accounts: {
            mint: addSelfFetchFunctions(client, getMintCodec()),
            token: addSelfFetchFunctions(client, getTokenCodec()),
            multisig: addSelfFetchFunctions(client, getMultisigCodec())
          },
          instructions: {
            initializeMint: (input) => addSelfPlanAndSendFunctions(client, getInitializeMintInstruction(input)),
            initializeAccount: (input) => addSelfPlanAndSendFunctions(client, getInitializeAccountInstruction(input)),
            initializeMultisig: (input) => addSelfPlanAndSendFunctions(client, getInitializeMultisigInstruction(input)),
            transfer: (input) => addSelfPlanAndSendFunctions(client, getTransferInstruction(input)),
            approve: (input) => addSelfPlanAndSendFunctions(client, getApproveInstruction(input)),
            revoke: (input) => addSelfPlanAndSendFunctions(client, getRevokeInstruction(input)),
            setAuthority: (input) => addSelfPlanAndSendFunctions(client, getSetAuthorityInstruction(input)),
            mintTo: (input) => addSelfPlanAndSendFunctions(client, getMintToInstruction(input)),
            burn: (input) => addSelfPlanAndSendFunctions(client, getBurnInstruction(input)),
            closeAccount: (input) => addSelfPlanAndSendFunctions(client, getCloseAccountInstruction(input)),
            freezeAccount: (input) => addSelfPlanAndSendFunctions(client, getFreezeAccountInstruction(input)),
            thawAccount: (input) => addSelfPlanAndSendFunctions(client, getThawAccountInstruction(input)),
            transferChecked: (input) => addSelfPlanAndSendFunctions(client, getTransferCheckedInstruction(input)),
            approveChecked: (input) => addSelfPlanAndSendFunctions(client, getApproveCheckedInstruction(input)),
            mintToChecked: (input) => addSelfPlanAndSendFunctions(client, getMintToCheckedInstruction(input)),
            burnChecked: (input) => addSelfPlanAndSendFunctions(client, getBurnCheckedInstruction(input)),
            initializeAccount2: (input) => addSelfPlanAndSendFunctions(client, getInitializeAccount2Instruction(input)),
            syncNative: (input) => addSelfPlanAndSendFunctions(client, getSyncNativeInstruction(input)),
            initializeAccount3: (input) => addSelfPlanAndSendFunctions(client, getInitializeAccount3Instruction(input)),
            initializeMultisig2: (input) => addSelfPlanAndSendFunctions(client, getInitializeMultisig2Instruction(input)),
            initializeMint2: (input) => addSelfPlanAndSendFunctions(client, getInitializeMint2Instruction(input)),
            getAccountDataSize: (input) => addSelfPlanAndSendFunctions(client, getGetAccountDataSizeInstruction(input)),
            initializeImmutableOwner: (input) => addSelfPlanAndSendFunctions(client, getInitializeImmutableOwnerInstruction(input)),
            amountToUiAmount: (input) => addSelfPlanAndSendFunctions(client, getAmountToUiAmountInstruction(input)),
            uiAmountToAmount: (input) => addSelfPlanAndSendFunctions(client, getUiAmountToAmountInstruction(input)),
            initializeMintCloseAuthority: (input) => addSelfPlanAndSendFunctions(client, getInitializeMintCloseAuthorityInstruction(input)),
            initializeTransferFeeConfig: (input) => addSelfPlanAndSendFunctions(client, getInitializeTransferFeeConfigInstruction(input)),
            transferCheckedWithFee: (input) => addSelfPlanAndSendFunctions(client, getTransferCheckedWithFeeInstruction(input)),
            withdrawWithheldTokensFromMint: (input) => addSelfPlanAndSendFunctions(client, getWithdrawWithheldTokensFromMintInstruction(input)),
            withdrawWithheldTokensFromAccounts: (input) => addSelfPlanAndSendFunctions(client, getWithdrawWithheldTokensFromAccountsInstruction(input)),
            harvestWithheldTokensToMint: (input) => addSelfPlanAndSendFunctions(client, getHarvestWithheldTokensToMintInstruction(input)),
            setTransferFee: (input) => addSelfPlanAndSendFunctions(client, getSetTransferFeeInstruction(input)),
            initializeConfidentialTransferMint: (input) => addSelfPlanAndSendFunctions(client, getInitializeConfidentialTransferMintInstruction(input)),
            updateConfidentialTransferMint: (input) => addSelfPlanAndSendFunctions(client, getUpdateConfidentialTransferMintInstruction(input)),
            configureConfidentialTransferAccount: (input) => addSelfPlanAndSendFunctions(client, getConfigureConfidentialTransferAccountInstruction(input)),
            approveConfidentialTransferAccount: (input) => addSelfPlanAndSendFunctions(client, getApproveConfidentialTransferAccountInstruction(input)),
            emptyConfidentialTransferAccount: (input) => addSelfPlanAndSendFunctions(client, getEmptyConfidentialTransferAccountInstruction(input)),
            confidentialDeposit: (input) => addSelfPlanAndSendFunctions(client, getConfidentialDepositInstruction(input)),
            confidentialWithdraw: (input) => addSelfPlanAndSendFunctions(client, getConfidentialWithdrawInstruction(input)),
            confidentialTransfer: (input) => addSelfPlanAndSendFunctions(client, getConfidentialTransferInstruction(input)),
            applyConfidentialPendingBalance: (input) => addSelfPlanAndSendFunctions(client, getApplyConfidentialPendingBalanceInstruction(input)),
            enableConfidentialCredits: (input) => addSelfPlanAndSendFunctions(client, getEnableConfidentialCreditsInstruction(input)),
            disableConfidentialCredits: (input) => addSelfPlanAndSendFunctions(client, getDisableConfidentialCreditsInstruction(input)),
            enableNonConfidentialCredits: (input) => addSelfPlanAndSendFunctions(client, getEnableNonConfidentialCreditsInstruction(input)),
            disableNonConfidentialCredits: (input) => addSelfPlanAndSendFunctions(client, getDisableNonConfidentialCreditsInstruction(input)),
            confidentialTransferWithFee: (input) => addSelfPlanAndSendFunctions(client, getConfidentialTransferWithFeeInstruction(input)),
            configureConfidentialTransferAccountWithRegistry: (input) => addSelfPlanAndSendFunctions(
              client,
              getConfigureConfidentialTransferAccountWithRegistryInstruction(input)
            ),
            initializeDefaultAccountState: (input) => addSelfPlanAndSendFunctions(client, getInitializeDefaultAccountStateInstruction(input)),
            updateDefaultAccountState: (input) => addSelfPlanAndSendFunctions(client, getUpdateDefaultAccountStateInstruction(input)),
            reallocate: (input) => addSelfPlanAndSendFunctions(client, getReallocateInstruction(input)),
            enableMemoTransfers: (input) => addSelfPlanAndSendFunctions(client, getEnableMemoTransfersInstruction(input)),
            disableMemoTransfers: (input) => addSelfPlanAndSendFunctions(client, getDisableMemoTransfersInstruction(input)),
            createNativeMint: (input) => addSelfPlanAndSendFunctions(client, getCreateNativeMintInstruction(input)),
            initializeNonTransferableMint: (input) => addSelfPlanAndSendFunctions(client, getInitializeNonTransferableMintInstruction(input)),
            initializeInterestBearingMint: (input) => addSelfPlanAndSendFunctions(client, getInitializeInterestBearingMintInstruction(input)),
            updateRateInterestBearingMint: (input) => addSelfPlanAndSendFunctions(client, getUpdateRateInterestBearingMintInstruction(input)),
            enableCpiGuard: (input) => addSelfPlanAndSendFunctions(client, getEnableCpiGuardInstruction(input)),
            disableCpiGuard: (input) => addSelfPlanAndSendFunctions(client, getDisableCpiGuardInstruction(input)),
            initializePermanentDelegate: (input) => addSelfPlanAndSendFunctions(client, getInitializePermanentDelegateInstruction(input)),
            initializeTransferHook: (input) => addSelfPlanAndSendFunctions(client, getInitializeTransferHookInstruction(input)),
            updateTransferHook: (input) => addSelfPlanAndSendFunctions(client, getUpdateTransferHookInstruction(input)),
            initializeConfidentialTransferFee: (input) => addSelfPlanAndSendFunctions(client, getInitializeConfidentialTransferFeeInstruction(input)),
            withdrawWithheldTokensFromMintForConfidentialTransferFee: (input) => addSelfPlanAndSendFunctions(
              client,
              getWithdrawWithheldTokensFromMintForConfidentialTransferFeeInstruction(input)
            ),
            withdrawWithheldTokensFromAccountsForConfidentialTransferFee: (input) => addSelfPlanAndSendFunctions(
              client,
              getWithdrawWithheldTokensFromAccountsForConfidentialTransferFeeInstruction(input)
            ),
            harvestWithheldTokensToMintForConfidentialTransferFee: (input) => addSelfPlanAndSendFunctions(
              client,
              getHarvestWithheldTokensToMintForConfidentialTransferFeeInstruction(input)
            ),
            enableHarvestToMint: (input) => addSelfPlanAndSendFunctions(client, getEnableHarvestToMintInstruction(input)),
            disableHarvestToMint: (input) => addSelfPlanAndSendFunctions(client, getDisableHarvestToMintInstruction(input)),
            withdrawExcessLamports: (input) => addSelfPlanAndSendFunctions(client, getWithdrawExcessLamportsInstruction(input)),
            initializeMetadataPointer: (input) => addSelfPlanAndSendFunctions(client, getInitializeMetadataPointerInstruction(input)),
            updateMetadataPointer: (input) => addSelfPlanAndSendFunctions(client, getUpdateMetadataPointerInstruction(input)),
            initializeGroupPointer: (input) => addSelfPlanAndSendFunctions(client, getInitializeGroupPointerInstruction(input)),
            updateGroupPointer: (input) => addSelfPlanAndSendFunctions(client, getUpdateGroupPointerInstruction(input)),
            initializeGroupMemberPointer: (input) => addSelfPlanAndSendFunctions(client, getInitializeGroupMemberPointerInstruction(input)),
            updateGroupMemberPointer: (input) => addSelfPlanAndSendFunctions(client, getUpdateGroupMemberPointerInstruction(input)),
            initializeConfidentialMintBurn: (input) => addSelfPlanAndSendFunctions(client, getInitializeConfidentialMintBurnInstruction(input)),
            rotateSupplyElgamalPubkey: (input) => addSelfPlanAndSendFunctions(client, getRotateSupplyElgamalPubkeyInstruction(input)),
            updateConfidentialMintBurnDecryptableSupply: (input) => addSelfPlanAndSendFunctions(
              client,
              getUpdateConfidentialMintBurnDecryptableSupplyInstruction(input)
            ),
            confidentialMint: (input) => addSelfPlanAndSendFunctions(client, getConfidentialMintInstruction(input)),
            confidentialBurn: (input) => addSelfPlanAndSendFunctions(client, getConfidentialBurnInstruction(input)),
            applyConfidentialPendingBurn: (input) => addSelfPlanAndSendFunctions(client, getApplyConfidentialPendingBurnInstruction(input)),
            initializeScaledUiAmountMint: (input) => addSelfPlanAndSendFunctions(client, getInitializeScaledUiAmountMintInstruction(input)),
            updateMultiplierScaledUiMint: (input) => addSelfPlanAndSendFunctions(client, getUpdateMultiplierScaledUiMintInstruction(input)),
            initializePausableConfig: (input) => addSelfPlanAndSendFunctions(client, getInitializePausableConfigInstruction(input)),
            pause: (input) => addSelfPlanAndSendFunctions(client, getPauseInstruction(input)),
            resume: (input) => addSelfPlanAndSendFunctions(client, getResumeInstruction(input)),
            initializeTokenMetadata: (input) => addSelfPlanAndSendFunctions(client, getInitializeTokenMetadataInstruction(input)),
            updateTokenMetadataField: (input) => addSelfPlanAndSendFunctions(client, getUpdateTokenMetadataFieldInstruction(input)),
            removeTokenMetadataKey: (input) => addSelfPlanAndSendFunctions(client, getRemoveTokenMetadataKeyInstruction(input)),
            updateTokenMetadataUpdateAuthority: (input) => addSelfPlanAndSendFunctions(client, getUpdateTokenMetadataUpdateAuthorityInstruction(input)),
            emitTokenMetadata: (input) => addSelfPlanAndSendFunctions(client, getEmitTokenMetadataInstruction(input)),
            initializeTokenGroup: (input) => addSelfPlanAndSendFunctions(client, getInitializeTokenGroupInstruction(input)),
            updateTokenGroupMaxSize: (input) => addSelfPlanAndSendFunctions(client, getUpdateTokenGroupMaxSizeInstruction(input)),
            updateTokenGroupUpdateAuthority: (input) => addSelfPlanAndSendFunctions(client, getUpdateTokenGroupUpdateAuthorityInstruction(input)),
            initializeTokenGroupMember: (input) => addSelfPlanAndSendFunctions(client, getInitializeTokenGroupMemberInstruction(input)),
            unwrapLamports: (input) => addSelfPlanAndSendFunctions(client, getUnwrapLamportsInstruction(input)),
            initializePermissionedBurn: (input) => addSelfPlanAndSendFunctions(client, getInitializePermissionedBurnInstruction(input)),
            permissionedBurn: (input) => addSelfPlanAndSendFunctions(client, getPermissionedBurnInstruction(input)),
            permissionedBurnChecked: (input) => addSelfPlanAndSendFunctions(client, getPermissionedBurnCheckedInstruction(input)),
            permissionedConfidentialBurn: (input) => addSelfPlanAndSendFunctions(client, getPermissionedConfidentialBurnInstruction(input)),
            batch: (input) => addSelfPlanAndSendFunctions(client, getBatchInstruction(input))
          },
          identifyAccount: identifyToken2022Account,
          identifyInstruction: identifyToken2022Instruction,
          parseInstruction: parseToken2022Instruction
        }
      });
    };
  }
  var AMOUNT_TO_UI_AMOUNT_DISCRIMINATOR = 23;
  function getAmountToUiAmountInstructionDataEncoder() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU8Encoder()],
        ["amount", getU64Encoder()]
      ]),
      (value) => ({ ...value, discriminator: AMOUNT_TO_UI_AMOUNT_DISCRIMINATOR })
    );
  }
  function getAmountToUiAmountInstructionDataDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["amount", getU64Decoder()]
    ]);
  }
  function getAmountToUiAmountInstruction(input, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const originalAccounts = { mint: { value: input.mint ?? null, isWritable: false } };
    const accounts = originalAccounts;
    const args = { ...input };
    const getAccountMeta = getAccountMetaFactory(programAddress, "programId");
    return Object.freeze({
      accounts: [getAccountMeta("mint", accounts.mint)],
      data: getAmountToUiAmountInstructionDataEncoder().encode(args),
      programAddress
    });
  }
  function parseAmountToUiAmountInstruction(instruction) {
    if (instruction.accounts.length < 1) {
      throw new SolanaError(SOLANA_ERROR__PROGRAM_CLIENTS__INSUFFICIENT_ACCOUNT_METAS, {
        actualAccountMetas: instruction.accounts.length,
        expectedAccountMetas: 1
      });
    }
    let accountIndex = 0;
    const getNextAccount = () => {
      const accountMeta = instruction.accounts[accountIndex];
      accountIndex += 1;
      return accountMeta;
    };
    return {
      programAddress: instruction.programAddress,
      accounts: { mint: getNextAccount() },
      data: getAmountToUiAmountInstructionDataDecoder().decode(instruction.data)
    };
  }

  // node_modules/@solana-program/token-2022/node_modules/@solana-program/system/dist/src/index.mjs
  var CREATE_ACCOUNT_DISCRIMINATOR2 = 0;
  function getCreateAccountInstructionDataEncoder2() {
    return transformEncoder(
      getStructEncoder([
        ["discriminator", getU32Encoder()],
        ["lamports", getU64Encoder()],
        ["space", getU64Encoder()],
        ["programAddress", getAddressEncoder()]
      ]),
      (value) => ({ ...value, discriminator: CREATE_ACCOUNT_DISCRIMINATOR2 })
    );
  }
  function getCreateAccountInstruction2(input, config) {
    const programAddress = config?.programAddress ?? SYSTEM_PROGRAM_ADDRESS3;
    const originalAccounts = {
      payer: { value: input.payer ?? null, isWritable: true },
      newAccount: { value: input.newAccount ?? null, isWritable: true }
    };
    const accounts = originalAccounts;
    const args = { ...input };
    const byteDelta = [Number(args.space) + BASE_ACCOUNT_SIZE].reduce((a, b) => a + b, 0);
    const getAccountMeta = getAccountMetaFactory(programAddress, "omitted");
    return Object.freeze({
      accounts: [getAccountMeta("payer", accounts.payer), getAccountMeta("newAccount", accounts.newAccount)],
      byteDelta,
      data: getCreateAccountInstructionDataEncoder2().encode(args),
      programAddress
    });
  }
  var SYSTEM_PROGRAM_ADDRESS3 = "11111111111111111111111111111111";
  var SYSTEM_ERROR__ACCOUNT_ALREADY_IN_USE2 = 0;
  var SYSTEM_ERROR__RESULT_WITH_NEGATIVE_LAMPORTS2 = 1;
  var SYSTEM_ERROR__INVALID_PROGRAM_ID2 = 2;
  var SYSTEM_ERROR__INVALID_ACCOUNT_DATA_LENGTH2 = 3;
  var SYSTEM_ERROR__MAX_SEED_LENGTH_EXCEEDED2 = 4;
  var SYSTEM_ERROR__ADDRESS_WITH_SEED_MISMATCH2 = 5;
  var SYSTEM_ERROR__NONCE_NO_RECENT_BLOCKHASHES2 = 6;
  var SYSTEM_ERROR__NONCE_BLOCKHASH_NOT_EXPIRED2 = 7;
  var SYSTEM_ERROR__NONCE_UNEXPECTED_BLOCKHASH_VALUE2 = 8;
  var systemErrorMessages2;
  if (true) {
    systemErrorMessages2 = {
      [SYSTEM_ERROR__ACCOUNT_ALREADY_IN_USE2]: `an account with the same address already exists`,
      [SYSTEM_ERROR__ADDRESS_WITH_SEED_MISMATCH2]: `provided address does not match addressed derived from seed`,
      [SYSTEM_ERROR__INVALID_ACCOUNT_DATA_LENGTH2]: `cannot allocate account data of this length`,
      [SYSTEM_ERROR__INVALID_PROGRAM_ID2]: `cannot assign account to this program id`,
      [SYSTEM_ERROR__MAX_SEED_LENGTH_EXCEEDED2]: `length of requested seed is too long`,
      [SYSTEM_ERROR__NONCE_BLOCKHASH_NOT_EXPIRED2]: `stored nonce is still in recent_blockhashes`,
      [SYSTEM_ERROR__NONCE_NO_RECENT_BLOCKHASHES2]: `advancing stored nonce requires a populated RecentBlockhashes sysvar`,
      [SYSTEM_ERROR__NONCE_UNEXPECTED_BLOCKHASH_VALUE2]: `specified nonce does not match stored nonce`,
      [SYSTEM_ERROR__RESULT_WITH_NEGATIVE_LAMPORTS2]: `account does not have enough SOL to perform the operation`
    };
  }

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
  function getBatchInstruction2(instructions, config) {
    const programAddress = config?.programAddress ?? TOKEN_2022_PROGRAM_ADDRESS;
    const hasNestedBatchInstruction = instructions.some(
      (instruction) => instruction.programAddress === programAddress && instruction.data?.[0] === BATCH_DISCRIMINATOR
    );
    if (hasNestedBatchInstruction) {
      throw new Error("Batch instructions cannot be nested within other batch instructions.");
    }
    const accounts = instructions.flatMap((instruction) => instruction.accounts ?? []);
    const data = instructions.map((instruction) => ({
      numberOfAccounts: instruction.accounts?.length ?? 0,
      instructionData: instruction.data ?? new Uint8Array()
    }));
    return Object.freeze({
      ...getBatchInstruction({ data }, config),
      accounts
    });
  }
  function getPreInitializeInstructionsForMintExtensions(mint, extensions) {
    return extensions.flatMap((extension2) => {
      switch (extension2.__kind) {
        case "ConfidentialTransferMint":
          return [
            getInitializeConfidentialTransferMintInstruction({
              mint,
              ...extension2
            })
          ];
        case "ConfidentialMintBurn":
          return [
            getInitializeConfidentialMintBurnInstruction({
              mint,
              supplyElgamalPubkey: extension2.supplyElgamalPubkey,
              decryptableSupply: extension2.decryptableSupply
            })
          ];
        case "DefaultAccountState":
          return [
            getInitializeDefaultAccountStateInstruction({
              mint,
              state: extension2.state
            })
          ];
        case "TransferFeeConfig":
          return [
            getInitializeTransferFeeConfigInstruction({
              mint,
              transferFeeConfigAuthority: extension2.transferFeeConfigAuthority,
              withdrawWithheldAuthority: extension2.withdrawWithheldAuthority,
              transferFeeBasisPoints: extension2.newerTransferFee.transferFeeBasisPoints,
              maximumFee: extension2.newerTransferFee.maximumFee
            })
          ];
        case "MetadataPointer":
          return [
            getInitializeMetadataPointerInstruction({
              mint,
              authority: extension2.authority,
              metadataAddress: extension2.metadataAddress
            })
          ];
        case "InterestBearingConfig":
          return [
            getInitializeInterestBearingMintInstruction({
              mint,
              rateAuthority: extension2.rateAuthority,
              rate: extension2.currentRate
            })
          ];
        case "ScaledUiAmountConfig":
          return [
            getInitializeScaledUiAmountMintInstruction({
              mint,
              authority: extension2.authority,
              multiplier: extension2.multiplier
            })
          ];
        case "PausableConfig":
          return [
            getInitializePausableConfigInstruction({
              mint,
              authority: extension2.authority
            })
          ];
        case "PermissionedBurn": {
          const authority = isOption(extension2.authority) ? extension2.authority : wrapNullable(extension2.authority);
          if (isNone(authority)) {
            throw new Error("PermissionedBurn extension requires a permissioned burn authority");
          }
          return [
            getInitializePermissionedBurnInstruction({
              mint,
              authority: authority.value
            })
          ];
        }
        case "GroupPointer":
          return [
            getInitializeGroupPointerInstruction({
              mint,
              authority: extension2.authority,
              groupAddress: extension2.groupAddress
            })
          ];
        case "GroupMemberPointer":
          return [
            getInitializeGroupMemberPointerInstruction({
              mint,
              authority: extension2.authority,
              memberAddress: extension2.memberAddress
            })
          ];
        case "NonTransferable":
          return getInitializeNonTransferableMintInstruction({ mint });
        case "TransferHook":
          return [
            getInitializeTransferHookInstruction({
              mint,
              authority: extension2.authority,
              programId: extension2.programId
            })
          ];
        case "PermanentDelegate":
          return getInitializePermanentDelegateInstruction({
            mint,
            delegate: extension2.delegate
          });
        case "ConfidentialTransferFee":
          return [
            getInitializeConfidentialTransferFeeInstruction({
              mint,
              authority: extension2.authority,
              withdrawWithheldAuthorityElGamalPubkey: extension2.elgamalPubkey
            })
          ];
        case "MintCloseAuthority":
          return getInitializeMintCloseAuthorityInstruction({
            closeAuthority: extension2.closeAuthority,
            mint
          });
        default:
          return [];
      }
    });
  }
  function getPostInitializeInstructionsForMintExtensions(mint, authority, extensions) {
    return extensions.flatMap((extension2) => {
      switch (extension2.__kind) {
        case "TokenMetadata":
          const tokenMetadataUpdateAuthority = isOption(extension2.updateAuthority) ? extension2.updateAuthority : wrapNullable(extension2.updateAuthority);
          if (isNone(tokenMetadataUpdateAuthority)) {
            return [];
          }
          return [
            getInitializeTokenMetadataInstruction({
              metadata: mint,
              updateAuthority: tokenMetadataUpdateAuthority.value,
              mint,
              mintAuthority: authority,
              name: extension2.name,
              symbol: extension2.symbol,
              uri: extension2.uri
            })
          ];
        case "TokenGroup":
          return [
            getInitializeTokenGroupInstruction({
              group: mint,
              updateAuthority: isOption(extension2.updateAuthority) ? extension2.updateAuthority : wrapNullable(extension2.updateAuthority),
              mint,
              mintAuthority: authority,
              maxSize: extension2.maxSize
            })
          ];
        default:
          return [];
      }
    });
  }
  function getPostInitializeInstructionsForTokenExtensions(token, owner, extensions, multiSigners) {
    return extensions.flatMap((extension2) => {
      switch (extension2.__kind) {
        case "MemoTransfer":
          return [
            extension2.requireIncomingTransferMemos ? getEnableMemoTransfersInstruction({ owner, token, multiSigners }) : getDisableMemoTransfersInstruction({
              owner,
              token,
              multiSigners
            })
          ];
        case "CpiGuard":
          return [
            extension2.lockCpi ? getEnableCpiGuardInstruction({ owner, token, multiSigners }) : getDisableCpiGuardInstruction({
              owner,
              token,
              multiSigners
            })
          ];
        default:
          return [];
      }
    });
  }
  var MINT_BASE_SIZE = 82;
  function getMintSize(extensions) {
    if (extensions == null) return MINT_BASE_SIZE;
    const tvlEncoder = getHiddenPrefixEncoder(getArrayEncoder(getExtensionEncoder(), { size: "remainder" }), [
      getConstantEncoder(padLeftEncoder(getU8Encoder(), 83).encode(1))
    ]);
    return MINT_BASE_SIZE + tvlEncoder.encode(extensions).length;
  }
  var POST_INITIALIZE_EXTENSIONS = ["TokenMetadata", "TokenGroup", "TokenGroupMember"];
  async function getCreateMintInstructionPlan(client, input, config) {
    const extensions = input.extensions ?? [];
    const space = input.extensions ? getMintSize(input.extensions.filter((e3) => !POST_INITIALIZE_EXTENSIONS.includes(e3.__kind))) : getMintSize();
    const rentSpace = getMintSize(input.extensions);
    const lamports2 = input.mintAccountLamports ?? await client.getMinimumBalance(rentSpace);
    return sequentialInstructionPlan([
      getCreateAccountInstruction2(
        {
          payer: input.payer,
          newAccount: input.newMint,
          lamports: lamports2,
          space,
          programAddress: config?.tokenProgram ?? TOKEN_2022_PROGRAM_ADDRESS
        },
        {
          programAddress: config?.systemProgram
        }
      ),
      ...getPreInitializeInstructionsForMintExtensions(input.newMint.address, extensions),
      getInitializeMintInstruction(
        {
          mint: input.newMint.address,
          decimals: input.decimals ?? 0,
          mintAuthority: input.mintAuthority.address,
          freezeAuthority: input.freezeAuthority
        },
        {
          programAddress: config?.tokenProgram
        }
      ),
      ...getPostInitializeInstructionsForMintExtensions(input.newMint.address, input.mintAuthority, extensions)
    ]);
  }
  var TOKEN_BASE_SIZE = 165;
  function getTokenSize(extensions) {
    if (extensions == null) return TOKEN_BASE_SIZE;
    const tvlEncoder = getHiddenPrefixEncoder(getArrayEncoder(getExtensionEncoder(), { size: "remainder" }), [
      getConstantEncoder(getU8Encoder().encode(2))
    ]);
    return TOKEN_BASE_SIZE + tvlEncoder.encode(extensions).length;
  }
  async function getCreateTokenInstructionPlan(client, input, config) {
    const extensions = input.extensions ?? [];
    const space = getTokenSize(input.extensions);
    const owner = typeof input.owner === "string" ? input.owner : input.owner.address;
    const lamports2 = input.tokenAccountLamports ?? await client.getMinimumBalance(space);
    return sequentialInstructionPlan([
      getCreateAccountInstruction2(
        {
          payer: input.payer,
          newAccount: input.newToken,
          lamports: lamports2,
          space,
          programAddress: config?.tokenProgram ?? TOKEN_2022_PROGRAM_ADDRESS
        },
        {
          programAddress: config?.systemProgram
        }
      ),
      getInitializeAccountInstruction(
        {
          account: input.newToken.address,
          mint: input.mint,
          owner
        },
        {
          programAddress: config?.tokenProgram
        }
      ),
      ...getPostInitializeInstructionsForTokenExtensions(
        input.newToken.address,
        input.owner,
        extensions,
        input.multiSigners
      )
    ]);
  }
  function getMintToATAInstructionPlan(input, config) {
    return sequentialInstructionPlan([
      getCreateAssociatedTokenIdempotentInstruction(
        {
          payer: input.payer,
          ata: input.ata,
          owner: input.owner,
          mint: input.mint,
          systemProgram: config?.systemProgram,
          tokenProgram: config?.tokenProgram ?? TOKEN_2022_PROGRAM_ADDRESS
        },
        {
          programAddress: config?.associatedTokenProgram
        }
      ),
      getMintToCheckedInstruction(
        {
          mint: input.mint,
          token: input.ata,
          mintAuthority: input.mintAuthority,
          amount: input.amount,
          decimals: input.decimals,
          multiSigners: input.multiSigners
        },
        {
          programAddress: config?.tokenProgram
        }
      )
    ]);
  }
  async function getMintToATAInstructionPlanAsync(input, config) {
    const tokenProgram = config?.tokenProgram ?? TOKEN_2022_PROGRAM_ADDRESS;
    let ata = input.ata;
    if (!ata) {
      [ata] = await findAssociatedTokenPda({
        owner: input.owner,
        tokenProgram,
        mint: input.mint
      });
    }
    return getMintToATAInstructionPlan(
      {
        ...input,
        ata
      },
      config
    );
  }
  var EXTRA_ACCOUNT_METAS_SEED = "extra-account-metas";
  async function findExtraAccountMetaListPda(seeds, config) {
    return await getProgramDerivedAddress({
      programAddress: config.programAddress,
      seeds: [EXTRA_ACCOUNT_METAS_SEED, getAddressEncoder().encode(seeds.mint)]
    });
  }
  var PUBLIC_KEY_LENGTH = 32;
  var ADDRESS_CONFIG_SIZE = 32;
  var PROGRAM_PDA_DISCRIMINATOR = 1;
  var ACCOUNT_PDA_DISCRIMINATOR_OFFSET = 1 << 7;
  function getRawExtraAccountMetaDecoder() {
    return getStructDecoder([
      ["discriminator", getU8Decoder()],
      ["addressConfig", fixDecoderSize(getBytesDecoder(), ADDRESS_CONFIG_SIZE)],
      ["isSigner", getBooleanDecoder()],
      ["isWritable", getBooleanDecoder()]
    ]);
  }
  function unpackAddressConfig(discriminator, addressConfig) {
    if (discriminator === 0) {
      return { __kind: "Literal", address: getAddressDecoder().decode(addressConfig) };
    }
    if (discriminator === 2) {
      return { __kind: "PubkeyData", pubkeyData: getExtraAccountMetaPubkeyDataDecoder().decode(addressConfig) };
    }
    if (discriminator === PROGRAM_PDA_DISCRIMINATOR) {
      return { __kind: "ProgramPda", seeds: getExtraAccountMetaSeedsDecoder().decode(addressConfig) };
    }
    const accountIndex = discriminator - ACCOUNT_PDA_DISCRIMINATOR_OFFSET;
    if (accountIndex < 0) {
      throw new Error(`Invalid transfer hook extra account meta: unknown discriminator ${discriminator}.`);
    }
    return { __kind: "AccountPda", accountIndex, seeds: getExtraAccountMetaSeedsDecoder().decode(addressConfig) };
  }
  function getExtraAccountMetaDecoder() {
    return transformDecoder(getRawExtraAccountMetaDecoder(), (raw) => ({
      config: unpackAddressConfig(raw.discriminator, raw.addressConfig),
      isSigner: raw.isSigner,
      isWritable: raw.isWritable
    }));
  }
  var EXTRA_ACCOUNT_METAS_ACCOUNT_DATA_PREFIX_SIZE = 8 + 4;
  function getExtraAccountMetasDecoder() {
    const decoder4 = padLeftDecoder(
      getArrayDecoder(getExtraAccountMetaDecoder(), { size: getU32Decoder() }),
      EXTRA_ACCOUNT_METAS_ACCOUNT_DATA_PREFIX_SIZE
    );
    return createDecoder({
      ...decoder4,
      read: (bytes, offset) => {
        if (bytes.length - offset < EXTRA_ACCOUNT_METAS_ACCOUNT_DATA_PREFIX_SIZE) {
          throw new Error(
            `Invalid transfer hook validation account: data is shorter than the expected ${EXTRA_ACCOUNT_METAS_ACCOUNT_DATA_PREFIX_SIZE}-byte account prefix.`
          );
        }
        return decoder4.read(bytes, offset);
      }
    });
  }
  function getExtraAccountMetaSeedDecoder() {
    return getUnionDecoder(
      [
        transformDecoder(
          getTupleDecoder([getU8Decoder(), addDecoderSizePrefix(getBytesDecoder(), getU8Decoder())]),
          ([, bytes]) => ({ __kind: "Literal", bytes })
        ),
        transformDecoder(
          getTupleDecoder([getU8Decoder(), getU8Decoder(), getU8Decoder()]),
          ([, index, length]) => ({ __kind: "InstructionData", index, length })
        ),
        transformDecoder(getTupleDecoder([getU8Decoder(), getU8Decoder()]), ([, index]) => ({
          __kind: "AccountKey",
          index
        })),
        transformDecoder(
          getTupleDecoder([getU8Decoder(), getU8Decoder(), getU8Decoder(), getU8Decoder()]),
          ([, accountIndex, dataIndex, length]) => ({
            __kind: "AccountData",
            accountIndex,
            dataIndex,
            length
          })
        )
      ],
      // Peek the `u8` discriminator (1..4) and map it to the variant array index (0..3), throwing
      // a clear error for an unknown discriminator rather than kit's index-based one.
      (bytes, offset) => {
        const discriminator = getU8Decoder().read(bytes, offset)[0];
        if (discriminator < 1 || discriminator > 4) {
          throw new Error(`Invalid transfer hook seed: unknown discriminator ${discriminator}.`);
        }
        return discriminator - 1;
      }
    );
  }
  function getExtraAccountMetaSeedsDecoder() {
    const seedDecoder = getExtraAccountMetaSeedDecoder();
    return createDecoder({
      read: (bytes, offset) => {
        const seeds = [];
        while (offset < bytes.length && bytes[offset] !== 0) {
          const [seed, nextOffset] = seedDecoder.read(bytes, offset);
          seeds.push(seed);
          offset = nextOffset;
        }
        return [seeds, offset];
      }
    });
  }
  async function resolveSeed(seed, previousMetas, instructionData, rpc4) {
    switch (seed.__kind) {
      case "Literal":
        return seed.bytes;
      case "InstructionData":
        if (instructionData.length < seed.index + seed.length) {
          throw new Error(
            "Invalid transfer hook seed: instruction data is shorter than the seed's declared offset/length."
          );
        }
        return instructionData.slice(seed.index, seed.index + seed.length);
      case "AccountKey":
        if (previousMetas.length <= seed.index) {
          throw new Error(
            "Invalid transfer hook seed: account-key seed references an out-of-bounds account index."
          );
        }
        return getAddressEncoder().encode(previousMetas[seed.index]);
      case "AccountData": {
        if (previousMetas.length <= seed.accountIndex) {
          throw new Error(
            "Invalid transfer hook seed: account-data seed references an out-of-bounds account index."
          );
        }
        const account = await fetchEncodedAccount(rpc4, previousMetas[seed.accountIndex]);
        if (!account.exists) {
          throw new Error(
            `Invalid transfer hook seed: account ${previousMetas[seed.accountIndex]} required by an account-data seed was not found.`
          );
        }
        if (account.data.length < seed.dataIndex + seed.length) {
          throw new Error(
            "Invalid transfer hook seed: account data is shorter than the seed's declared offset/length."
          );
        }
        return account.data.slice(seed.dataIndex, seed.dataIndex + seed.length);
      }
    }
  }
  async function resolveSeeds(seeds, previousMetas, instructionData, rpc4) {
    return await Promise.all(seeds.map((seed) => resolveSeed(seed, previousMetas, instructionData, rpc4)));
  }
  function getExtraAccountMetaPubkeyDataDecoder() {
    return getUnionDecoder(
      [
        transformDecoder(
          getTupleDecoder([getU8Decoder(), getU8Decoder()]),
          ([, index]) => ({ __kind: "InstructionData", index })
        ),
        transformDecoder(
          getTupleDecoder([getU8Decoder(), getU8Decoder(), getU8Decoder()]),
          ([, accountIndex, dataIndex]) => ({
            __kind: "AccountData",
            accountIndex,
            dataIndex
          })
        )
      ],
      // Peek the `u8` discriminator (1..2) and map it to the variant array index (0..1), throwing
      // a clear error for a `0` or unknown discriminator rather than kit's index-based one.
      (bytes, offset) => {
        const discriminator = getU8Decoder().read(bytes, offset)[0];
        if (discriminator < 1 || discriminator > 2) {
          throw new Error(`Invalid transfer hook pubkey data: unknown discriminator ${discriminator}.`);
        }
        return discriminator - 1;
      }
    );
  }
  async function resolvePubkeyData(config, previousMetas, instructionData, rpc4) {
    if (config.__kind === "InstructionData") {
      if (instructionData.length < config.index + PUBLIC_KEY_LENGTH) {
        throw new Error(
          "Invalid transfer hook pubkey data: instruction data is too small to contain a pubkey at the declared offset."
        );
      }
      return getAddressDecoder().decode(instructionData, config.index);
    }
    if (previousMetas.length <= config.accountIndex) {
      throw new Error(
        "Invalid transfer hook pubkey data: account-data source references an out-of-bounds account index."
      );
    }
    const account = await fetchEncodedAccount(rpc4, previousMetas[config.accountIndex]);
    if (!account.exists) {
      throw new Error(
        `Invalid transfer hook pubkey data: account ${previousMetas[config.accountIndex]} was not found.`
      );
    }
    if (account.data.length < config.dataIndex + PUBLIC_KEY_LENGTH) {
      throw new Error(
        "Invalid transfer hook pubkey data: account data is too small to contain a pubkey at the declared offset."
      );
    }
    return getAddressDecoder().decode(account.data, config.dataIndex);
  }
  async function resolveExtraAccountMeta(extraMeta, previousMetas, instructionData, transferHookProgramAddress, rpc4) {
    const { config, isSigner, isWritable } = extraMeta;
    switch (config.__kind) {
      case "Literal":
        return { address: config.address, isSigner, isWritable };
      case "PubkeyData": {
        const address2 = await resolvePubkeyData(config.pubkeyData, previousMetas, instructionData, rpc4);
        return { address: address2, isSigner, isWritable };
      }
      case "ProgramPda":
      case "AccountPda": {
        let programAddress;
        if (config.__kind === "ProgramPda") {
          programAddress = transferHookProgramAddress;
        } else {
          if (previousMetas.length <= config.accountIndex) {
            throw new Error(
              "Invalid transfer hook extra account meta: account-index config references an out-of-bounds account index."
            );
          }
          programAddress = previousMetas[config.accountIndex];
        }
        const seeds = await resolveSeeds(config.seeds, previousMetas, instructionData, rpc4);
        const [address2] = await getProgramDerivedAddress({ programAddress, seeds });
        return { address: address2, isSigner, isWritable };
      }
    }
  }
  function accountRoleFromBooleans(isSigner, isWritable) {
    if (isSigner && isWritable) return AccountRole.WRITABLE_SIGNER;
    if (isSigner) return AccountRole.READONLY_SIGNER;
    if (isWritable) return AccountRole.WRITABLE;
    return AccountRole.READONLY;
  }
  function deEscalateAccountMeta(accountMeta, accountMetas) {
    const highestExistingRole = accountMetas.filter((x) => x.address === accountMeta.address).reduce((acc, x) => acc === void 0 ? x.role : mergeRoles(acc, x.role), void 0);
    if (highestExistingRole === void 0) {
      return accountMeta;
    }
    let role = accountMeta.role;
    if (!isSignerRole(highestExistingRole) && isSignerRole(role)) {
      role = downgradeRoleToNonSigner(role);
    }
    if (!isWritableRole(highestExistingRole) && isWritableRole(role)) {
      role = downgradeRoleToReadonly(role);
    }
    return { address: accountMeta.address, role };
  }
  var EXECUTE_INSTRUCTION_DISCRIMINATOR = new Uint8Array([105, 37, 101, 197, 75, 251, 102, 26]);
  function getExecuteInstructionData(amount) {
    const data = new Uint8Array(16);
    data.set(EXECUTE_INSTRUCTION_DISCRIMINATOR, 0);
    data.set(getU64Encoder().encode(amount), 8);
    return data;
  }
  async function resolveExtraAccountMetasForExecute(input) {
    const [validateStatePubkey] = input.validateStatePubkey ? [input.validateStatePubkey] : await findExtraAccountMetaListPda({ mint: input.mint }, { programAddress: input.transferHookProgramAddress });
    const validateStateAccount = await fetchEncodedAccount(input.rpc, validateStatePubkey);
    if (!validateStateAccount.exists) {
      return [];
    }
    const validateStateData = getExtraAccountMetasDecoder().decode(validateStateAccount.data);
    const instructionData = getExecuteInstructionData(BigInt(input.amount));
    const baseMetas = [
      input.source,
      input.mint,
      input.destination,
      input.owner,
      validateStatePubkey
    ].map((address2) => ({ address: address2, role: AccountRole.READONLY }));
    const previousAddresses = baseMetas.map((meta) => meta.address);
    const resolvedMetas = [];
    for (const extraAccountMeta of validateStateData) {
      const resolved = await resolveExtraAccountMeta(
        extraAccountMeta,
        previousAddresses,
        instructionData,
        input.transferHookProgramAddress,
        input.rpc
      );
      const role = accountRoleFromBooleans(resolved.isSigner, resolved.isWritable);
      const deEscalated = deEscalateAccountMeta({ address: resolved.address, role }, [
        ...baseMetas,
        ...resolvedMetas
      ]);
      resolvedMetas.push(deEscalated);
      previousAddresses.push(resolved.address);
    }
    return [
      ...resolvedMetas,
      { address: input.transferHookProgramAddress, role: AccountRole.READONLY },
      { address: validateStatePubkey, role: AccountRole.READONLY }
    ];
  }
  var INITIALIZE_EXTRA_ACCOUNT_META_LIST_DISCRIMINATOR = new Uint8Array([43, 34, 13, 49, 167, 88, 235, 235]);
  var UPDATE_EXTRA_ACCOUNT_META_LIST_DISCRIMINATOR = new Uint8Array([157, 105, 42, 146, 102, 85, 241, 174]);
  async function getTransferCheckedWithTransferHookInstructionAsync(client, input, config) {
    const programAddress = config?.tokenProgram ?? TOKEN_2022_PROGRAM_ADDRESS;
    const instruction = getTransferCheckedInstruction(
      {
        amount: input.amount,
        authority: input.authority,
        decimals: input.decimals,
        destination: input.destination,
        mint: input.mint,
        multiSigners: input.multiSigners,
        source: input.source
      },
      { programAddress }
    );
    const { data: mint } = await fetchMint(client.rpc, input.mint);
    const transferHook = (unwrapOption(mint.extensions) ?? []).find(
      (extension2) => extension2.__kind === "TransferHook"
    );
    if (!transferHook) {
      return instruction;
    }
    const owner = typeof input.authority === "string" ? input.authority : input.authority.address;
    const extraMetas = await resolveExtraAccountMetasForExecute({
      amount: input.amount,
      destination: input.destination,
      mint: input.mint,
      owner,
      rpc: client.rpc,
      source: input.source,
      transferHookProgramAddress: transferHook.programId
    });
    return { ...instruction, accounts: [...instruction.accounts, ...extraMetas] };
  }
  function getTransferToATAInstructionPlan(input, config) {
    return sequentialInstructionPlan([
      getCreateAssociatedTokenIdempotentInstruction(
        {
          payer: input.payer,
          ata: input.destination,
          owner: input.recipient,
          mint: input.mint,
          systemProgram: config?.systemProgram,
          tokenProgram: config?.tokenProgram ?? TOKEN_2022_PROGRAM_ADDRESS
        },
        {
          programAddress: config?.associatedTokenProgram
        }
      ),
      getTransferCheckedInstruction(
        {
          source: input.source,
          mint: input.mint,
          destination: input.destination,
          authority: input.authority,
          amount: input.amount,
          decimals: input.decimals,
          multiSigners: input.multiSigners
        },
        {
          programAddress: config?.tokenProgram
        }
      )
    ]);
  }
  async function getTransferToATAInstructionPlanAsync(input, config) {
    const tokenProgram = config?.tokenProgram ?? TOKEN_2022_PROGRAM_ADDRESS;
    let destination = input.destination;
    if (!destination) {
      [destination] = await findAssociatedTokenPda({
        owner: input.recipient,
        tokenProgram,
        mint: input.mint
      });
    }
    let source = input.source;
    if (!source) {
      const authorityAddress = typeof input.authority === "string" ? input.authority : input.authority.address;
      const [sourceAta] = await findAssociatedTokenPda({
        owner: authorityAddress,
        tokenProgram,
        mint: input.mint
      });
      source = sourceAta;
    }
    return getTransferToATAInstructionPlan(
      {
        ...input,
        source,
        destination
      },
      config
    );
  }
  function token2022Program2() {
    return (client) => {
      return pipe(
        client,
        token2022Program(),
        (c) => extendClient(c, {
          token2022: {
            ...c.token2022,
            instructions: {
              ...c.token2022.instructions,
              batch: (input, config) => addSelfPlanAndSendFunctions(client, getBatchInstruction2(input, config)),
              createMint: (input, config) => addSelfPlanAndSendFunctions(
                client,
                getCreateMintInstructionPlan(
                  client,
                  { ...input, payer: input.payer ?? client.payer },
                  config
                )
              ),
              createToken: (input, config) => addSelfPlanAndSendFunctions(
                client,
                getCreateTokenInstructionPlan(
                  client,
                  { ...input, payer: input.payer ?? client.payer },
                  config
                )
              ),
              mintToATA: (input, config) => addSelfPlanAndSendFunctions(
                client,
                getMintToATAInstructionPlanAsync(
                  { ...input, payer: input.payer ?? client.payer },
                  config
                )
              ),
              transferToATA: (input, config) => addSelfPlanAndSendFunctions(
                client,
                getTransferToATAInstructionPlanAsync(
                  { ...input, payer: input.payer ?? client.payer },
                  config
                )
              ),
              transferCheckedWithTransferHook: (input, config) => addSelfPlanAndSendFunctions(
                client,
                getTransferCheckedWithTransferHookInstructionAsync(client, input, config)
              )
            }
          }
        })
      );
    };
  }
  var SECONDS_PER_YEAR = 60 * 60 * 24 * 365.24;

  // src/solana-wallet.js
  var SOLANA_CLUSTERS = Object.freeze({
    devnet: { rpc: DEVNET_SOLANA_RPC, genesis: DEVNET_SOLANA_GENESIS, mint: DEVNET_CATECOIN_MINT, token: "Mock Catecoin" },
    mainnet: { rpc: "https://api.mainnet-beta.solana.com", genesis: "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d", mint: "4kShvfhLCUbNHbiG1PoYyi5e318jrUBtj3HSxqtRpump", token: "Catecoin" }
  });
  var CATECASH_SOLANA_MINT = "5wZHKNWLCBMoSaM5ZYYCinP1muTQiAS5fzwxeZ2Gpump";
  function createSolanaSeed() {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    try {
      return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    } finally {
      bytes.fill(0);
    }
  }
  function seedBytes(seed) {
    if (typeof seed !== "string" || !/^[0-9a-f]{64}$/i.test(seed)) throw new Error("Invalid Solana wallet key.");
    return Uint8Array.from(seed.match(/../g), (byte) => parseInt(byte, 16));
  }
  async function walletSigner(seed) {
    const bytes = seedBytes(seed);
    try {
      return await createKeyPairSignerFromPrivateKeyBytes(bytes);
    } finally {
      bytes.fill(0);
    }
  }
  async function solanaAddress(seed) {
    return (await walletSigner(seed)).address;
  }
  function tokenAmount(input, decimals) {
    if (typeof input !== "string" || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(input)) throw new Error("Enter a positive amount.");
    const [whole, fraction = ""] = input.split(".");
    if (fraction.length > decimals) throw new Error(`Amount has more than ${decimals} decimal places.`);
    const units = BigInt(whole) * 10n ** BigInt(decimals) + BigInt(fraction + "0".repeat(decimals - fraction.length) || "0");
    if (units < 1n || units > 18446744073709551615n) throw new Error("Amount is out of range.");
    return units;
  }
  function clusterFor(cluster) {
    const config = SOLANA_CLUSTERS[cluster];
    if (!config) throw new Error("Unknown Solana network.");
    return config;
  }
  async function rpc2(config, method, params) {
    const response = await fetch(config.rpc, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
    });
    if (!response.ok) throw new Error(`Solana RPC returned HTTP ${response.status}.`);
    const body = await response.json();
    if (body.error || body.result == null) throw new Error(`Solana RPC rejected ${method}.`);
    return body.result;
  }
  async function verifyCluster(config) {
    if (await rpc2(config, "getGenesisHash", []) !== config.genesis) throw new Error("Solana RPC returned the wrong network.");
  }
  async function verifyMint(config, mint = config.mint) {
    const account = (await rpc2(config, "getAccountInfo", [mint, { encoding: "jsonParsed", commitment: "confirmed" }])).value;
    const info = account?.data?.parsed?.info;
    if (account?.owner !== TOKEN_2022_PROGRAM_ADDRESS || account.data?.parsed?.type !== "mint" || info?.decimals !== 6) {
      throw new Error("The pinned Solana token mint is unavailable or has changed.");
    }
  }
  async function solanaBalances(seed, cluster) {
    const config = clusterFor(cluster);
    const owner = await solanaAddress(seed);
    await verifyCluster(config);
    const [sol, tokens, catecashTokens] = await Promise.all([
      rpc2(config, "getBalance", [owner, { commitment: "confirmed" }]),
      rpc2(config, "getTokenAccountsByOwner", [owner, { mint: config.mint }, { encoding: "jsonParsed", commitment: "confirmed" }]),
      cluster === "mainnet" ? rpc2(config, "getTokenAccountsByOwner", [owner, { mint: CATECASH_SOLANA_MINT }, { encoding: "jsonParsed", commitment: "confirmed" }]) : Promise.resolve(null)
    ]);
    const sumToken = (result, mint) => result.value.reduce((sum, account) => {
      const info = account.account.data?.parsed?.info;
      if (account.account.owner !== TOKEN_2022_PROGRAM_ADDRESS || info?.owner !== owner || info?.mint !== mint || info?.tokenAmount?.decimals !== 6 || !/^(?:0|[1-9]\d*)$/.test(info?.tokenAmount?.amount ?? "")) {
        throw new Error("Unexpected Solana token account.");
      }
      return sum + BigInt(info.tokenAmount.amount);
    }, 0n);
    return {
      owner,
      sol: BigInt(sol.value),
      catecoin: sumToken(tokens, config.mint),
      catecash: catecashTokens ? sumToken(catecashTokens, CATECASH_SOLANA_MINT) : 0n
    };
  }
  async function sendSolana(seed, cluster, asset, recipient, amount) {
    const config = clusterFor(cluster);
    decodeBase58(recipient);
    const destination = address(recipient);
    const authority = await walletSigner(seed);
    if (destination === authority.address) throw new Error("Choose another recipient.");
    if (!["SOL", "Catecoin", "CATECASH"].includes(asset) || asset === "CATECASH" && cluster !== "mainnet") throw new Error("Unknown Solana asset.");
    const units = tokenAmount(amount, asset === "SOL" ? 9 : 6);
    await verifyCluster(config);
    const client = createClient().use(signer(authority)).use(solanaRpc({ rpcUrl: config.rpc })).use(systemProgram()).use(token2022Program2());
    const plan = asset === "SOL" ? client.system.instructions.transferSol({ source: authority, destination, amount: units }) : client.token2022.instructions.transferToATA({ mint: address(asset === "CATECASH" ? CATECASH_SOLANA_MINT : config.mint), authority, recipient: destination, amount: units, decimals: 6 });
    if (asset !== "SOL") await verifyMint(config, asset === "CATECASH" ? CATECASH_SOLANA_MINT : config.mint);
    const message = await plan.planTransaction();
    const latest = (await rpc2(config, "getLatestBlockhash", [{ commitment: "confirmed" }])).value;
    const signed = await signTransactionMessageWithSigners(setTransactionMessageLifetimeUsingBlockhash(latest, message));
    return rpc2(config, "sendTransaction", [getBase64EncodedWireTransaction(signed), { encoding: "base64", skipPreflight: false, preflightCommitment: "confirmed" }]);
  }

  // src/solana-swap.js
  var hexBytes2 = (value) => Uint8Array.from(value.match(/../g), (pair) => parseInt(pair, 16));
  async function rpc3(method, params) {
    const response = await fetch(MAINNET_SOLANA_RPC, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
    });
    if (!response.ok) throw new Error(`Solana RPC returned HTTP ${response.status}.`);
    const body = await response.json();
    if (body.error || body.result == null) throw new Error(`Solana RPC rejected ${method}.`);
    return body.result;
  }
  async function accountSigner(seed) {
    if (typeof seed !== "string" || !/^[0-9a-f]{64}$/i.test(seed)) throw new Error("Invalid Solana key.");
    const bytes = hexBytes2(seed);
    try {
      return await createKeyPairSignerFromPrivateKeyBytes(bytes);
    } finally {
      bytes.fill(0);
    }
  }
  async function confirmFinalized(signature) {
    for (let attempt = 0; attempt < 90; attempt++) {
      const status = (await rpc3("getSignatureStatuses", [[signature], { searchTransactionHistory: true }])).value[0];
      if (status?.err) throw new Error("Solana transaction failed on chain.");
      if (status?.confirmationStatus === "finalized") return;
      await new Promise((resolve) => setTimeout(resolve, 1e3));
    }
    throw new Error("Solana finalization timed out. Recheck the order before retrying.");
  }
  async function submit(signer2, instructions) {
    const latest = (await rpc3("getLatestBlockhash", [{ commitment: "confirmed" }])).value;
    const lifetime = { blockhash: blockhash(latest.blockhash), lastValidBlockHeight: BigInt(latest.lastValidBlockHeight) };
    const message = appendTransactionMessageInstructions(
      instructions,
      setTransactionMessageLifetimeUsingBlockhash(
        lifetime,
        setTransactionMessageFeePayerSigner(signer2, createTransactionMessage({ version: 0 }))
      )
    );
    const signed = await signTransactionMessageWithSigners(message);
    const signature = await rpc3("sendTransaction", [
      getBase64EncodedWireTransaction(signed),
      { encoding: "base64", skipPreflight: false, preflightCommitment: "confirmed" }
    ]);
    await confirmFinalized(signature);
    return signature;
  }
  async function verifyCluster2() {
    if (await rpc3("getGenesisHash", []) !== MAINNET_SOLANA_GENESIS) throw new Error("Solana RPC is not Mainnet.");
  }
  async function swapAddresses(maker, id) {
    const programAddress = address(MAINNET_SWAP_PROGRAM);
    const [order] = await getProgramDerivedAddress({ programAddress, seeds: ["order", decodeBase58(maker), id] });
    const [vault2] = await getProgramDerivedAddress({ programAddress, seeds: ["vault", decodeBase58(order)] });
    const [authority] = await getProgramDerivedAddress({ programAddress, seeds: ["authority", decodeBase58(order)] });
    const [asset] = await getProgramDerivedAddress({ programAddress, seeds: ["asset", decodeBase58(MAINNET_CATECOIN_MINT)] });
    return { order, vault: vault2, authority, asset };
  }
  async function mainnetOrderAddress(seed, orderId) {
    if (!/^[0-9a-f]{64}$/i.test(orderId)) throw new Error("Invalid order ID.");
    const maker = await accountSigner(seed);
    return (await swapAddresses(maker.address, hexBytes2(orderId))).order;
  }
  async function postMainnetSwap(seed, cateClaimKey, secretHash, orderId, expiry, refundTime) {
    if (!/^(02|03)[0-9a-f]{64}$/i.test(cateClaimKey) || !/^[0-9a-f]{64}$/i.test(secretHash) || !/^[0-9a-f]{64}$/i.test(orderId)) {
      throw new Error("Invalid maker swap keys or order ID.");
    }
    const now = Math.floor(Date.now() / 1e3);
    if (!Number.isSafeInteger(expiry) || !Number.isSafeInteger(refundTime) || expiry < now + 2 * 60 * 60 || refundTime < expiry + 6 * 60 * 60 + 15 * 60) {
      throw new Error("Mainnet swap deadlines are too short.");
    }
    await verifyCluster2();
    await verifyMainnetProgram();
    const maker = await accountSigner(seed);
    const addresses2 = await swapAddresses(maker.address, hexBytes2(orderId));
    const [source] = await findAssociatedTokenPda({
      owner: maker.address,
      tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS),
      mint: address(MAINNET_CATECOIN_MINT)
    });
    const balance = await rpc3("getTokenAccountBalance", [source, { commitment: "finalized" }]);
    if (BigInt(balance.value.amount) < 100000000n) throw new Error("At least 100 Catecoin is needed to offer 1 CATE.");
    const data = new Uint8Array(162);
    const view2 = new DataView(data.buffer);
    data[0] = 0;
    data.set(hexBytes2(orderId), 1);
    data.set(hexBytes2("050bf7476db81684aeb38337fc931bd8bc4480fde43fb0a14fef172f85c5c323"), 33);
    view2.setBigUint64(65, 100000000n, true);
    view2.setBigUint64(73, 100000000n, true);
    data.set(hexBytes2(cateClaimKey), 81);
    data.set(hexBytes2(secretHash), 114);
    view2.setBigInt64(146, BigInt(expiry), true);
    view2.setBigInt64(154, BigInt(refundTime), true);
    const ix = {
      programAddress: address(MAINNET_SWAP_PROGRAM),
      data,
      accounts: [
        { address: maker.address, role: AccountRole.WRITABLE_SIGNER },
        { address: addresses2.order, role: AccountRole.WRITABLE },
        { address: addresses2.vault, role: AccountRole.WRITABLE },
        { address: source, role: AccountRole.WRITABLE },
        { address: address(MAINNET_CATECOIN_MINT), role: AccountRole.READONLY },
        { address: address(TOKEN_2022_PROGRAM_ADDRESS), role: AccountRole.READONLY },
        { address: address("11111111111111111111111111111111"), role: AccountRole.READONLY },
        { address: addresses2.asset, role: AccountRole.READONLY }
      ]
    };
    const signature = await submit(maker, [ix]);
    const account = await rpc3("getAccountInfo", [addresses2.order, { encoding: "base64", commitment: "finalized" }]);
    if (account.value?.owner !== MAINNET_SWAP_PROGRAM) throw new Error("Posted order owner does not match.");
    const bytes = Uint8Array.from(atob(account.value.data[0]), (char) => char.charCodeAt(0));
    const order = decodeOrder(bytes);
    if (order.status !== 0 || order.id !== orderId.toLowerCase() || order.maker !== maker.address || order.secretHash !== secretHash.toLowerCase() || order.vault !== addresses2.vault) {
      throw new Error("Posted order terms changed.");
    }
    return { orderAddress: addresses2.order, signature, sourceTokenAccount: source };
  }
  async function recoverMainnetSwap(seed, orderAddress, orderId, mode) {
    if (!["cancel", "refund"].includes(mode) || !/^[0-9a-f]{64}$/i.test(orderId)) {
      throw new Error("Invalid Solana recovery request.");
    }
    await verifyCluster2();
    await verifyMainnetProgram();
    const maker = await accountSigner(seed);
    const addresses2 = await swapAddresses(maker.address, hexBytes2(orderId));
    if (addresses2.order !== orderAddress) throw new Error("Order does not belong to this maker account.");
    const [source] = await findAssociatedTokenPda({
      owner: maker.address,
      tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS),
      mint: address(MAINNET_CATECOIN_MINT)
    });
    const ix = {
      programAddress: address(MAINNET_SWAP_PROGRAM),
      data: Uint8Array.of(mode === "cancel" ? 2 : 4),
      accounts: [
        { address: maker.address, role: AccountRole.READONLY_SIGNER },
        { address: address(orderAddress), role: AccountRole.WRITABLE },
        { address: addresses2.vault, role: AccountRole.WRITABLE },
        { address: source, role: AccountRole.WRITABLE },
        { address: address(MAINNET_CATECOIN_MINT), role: AccountRole.READONLY },
        { address: addresses2.authority, role: AccountRole.READONLY },
        { address: address(TOKEN_2022_PROGRAM_ADDRESS), role: AccountRole.READONLY },
        { address: maker.address, role: AccountRole.WRITABLE },
        { address: addresses2.asset, role: AccountRole.READONLY }
      ]
    };
    return { signature: await submit(maker, [ix]), orderAddress };
  }
  async function acceptMainnetSwap(seed, orderAddress, cateRefundKey, cateRefundHeight) {
    await verifyCluster2();
    const order = await verifyOpenMainnetOrder(orderAddress);
    const taker = await accountSigner(seed);
    if (order.maker === taker.address) throw new Error("Maker and taker must use different accounts.");
    if (!/^(02|03)[0-9a-f]{64}$/i.test(cateRefundKey) || !Number.isSafeInteger(cateRefundHeight) || cateRefundHeight < 1) {
      throw new Error("Invalid CATE refund terms.");
    }
    const [recipient] = await findAssociatedTokenPda({
      owner: taker.address,
      tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS),
      mint: address(MAINNET_CATECOIN_MINT)
    });
    const createRecipient = getCreateAssociatedTokenIdempotentInstruction({
      payer: taker,
      ata: recipient,
      owner: taker.address,
      mint: address(MAINNET_CATECOIN_MINT),
      tokenProgram: address(TOKEN_2022_PROGRAM_ADDRESS)
    });
    const data = new Uint8Array(38);
    data[0] = 1;
    data.set(hexBytes2(cateRefundKey), 1);
    new DataView(data.buffer).setUint32(34, cateRefundHeight, true);
    const accept = {
      programAddress: address(MAINNET_SWAP_PROGRAM),
      data,
      accounts: [
        { address: taker.address, role: AccountRole.READONLY_SIGNER },
        { address: address(orderAddress), role: AccountRole.WRITABLE },
        { address: recipient, role: AccountRole.READONLY },
        { address: address(order.assetAddress), role: AccountRole.READONLY }
      ]
    };
    const signature = await submit(taker, [createRecipient, accept]);
    const matched = await verifyAcceptedOrder({
      orderAddress,
      programId: MAINNET_SWAP_PROGRAM,
      mint: MAINNET_CATECOIN_MINT,
      cateNetwork: "mainnet",
      cateRefundKey,
      solanaNetwork: "mainnet"
    });
    if (matched.taker !== taker.address || matched.takerTokenAccount !== recipient || matched.cateRefundHeight !== cateRefundHeight || matched.id !== order.id || matched.secretHash !== order.secretHash) {
      throw new Error("Accepted order differs from the offer.");
    }
    return { order: matched, signature, recipient };
  }
  async function claimMainnetSwap(seed, orderAddress, cateRefundKey, secretHex) {
    if (!/^[0-9a-f]{64}$/i.test(secretHex)) throw new Error("Invalid revealed CATE secret.");
    await verifyCluster2();
    await verifyMainnetProgram();
    const taker = await accountSigner(seed);
    const order = await verifyAcceptedOrder({
      orderAddress,
      programId: MAINNET_SWAP_PROGRAM,
      mint: MAINNET_CATECOIN_MINT,
      cateNetwork: "mainnet",
      cateRefundKey,
      solanaNetwork: "mainnet",
      claimWindow: true
    });
    if (order.taker !== taker.address) throw new Error("This is not your Solana order.");
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", hexBytes2(secretHex)));
    if (Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("") !== order.secretHash) {
      throw new Error("Revealed CATE secret does not match the Solana order.");
    }
    const programAddress = address(MAINNET_SWAP_PROGRAM);
    const [authority] = await getProgramDerivedAddress({ programAddress, seeds: ["authority", decodeBase58(orderAddress)] });
    const [asset] = await getProgramDerivedAddress({ programAddress, seeds: ["asset", decodeBase58(MAINNET_CATECOIN_MINT)] });
    const data = new Uint8Array(33);
    data[0] = 3;
    data.set(hexBytes2(secretHex), 1);
    const claim = {
      programAddress,
      data,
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

  // src/swap-claim.js
  var fromHex = (value) => Uint8Array.from(value.match(/../g), (pair) => parseInt(pair, 16));
  var toHex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  function pushAt(bytes, start) {
    let length = bytes[start], offset = start + 1;
    if (length === 76) {
      length = bytes[offset];
      offset++;
    }
    if (!Number.isSafeInteger(length) || length < 1 || offset + length > bytes.length) {
      throw new Error("CATE claim script has an invalid push.");
    }
    return { data: bytes.slice(offset, offset + length), next: offset + length };
  }
  async function revealedSwapSecret({
    fundingTxid,
    claimTxid,
    lockScriptHex,
    redeemScriptHex,
    cateAtoms: cateAtoms2,
    secretHash
  }, getTransaction = cateTransaction) {
    for (const value of [fundingTxid, claimTxid, secretHash]) {
      if (!/^[0-9a-f]{64}$/i.test(value)) throw new Error("Invalid swap transaction or hash.");
    }
    if (!/^(?:[0-9a-f]{2})+$/i.test(lockScriptHex) || !/^(?:[0-9a-f]{2})+$/i.test(redeemScriptHex) || !Number.isSafeInteger(cateAtoms2) || cateAtoms2 < 1e6) {
      throw new Error("Invalid saved swap lock.");
    }
    const [funding, claim] = await Promise.all([
      getTransaction("mainnet", fundingTxid),
      getTransaction("mainnet", claimTxid)
    ]);
    if (funding.confirmations < 10 || claim.confirmations < 3 || funding.vout?.[0]?.index !== 0 || funding.vout[0].value !== String(cateAtoms2) || funding.vout[0].script_hex?.toLowerCase() !== lockScriptHex.toLowerCase()) {
      throw new Error("CATE funding lock is not confirmed or does not match the saved swap.");
    }
    const input = claim.vin?.find((item) => item.txid?.toLowerCase() === fundingTxid.toLowerCase() && item.vout === 0);
    if (!input || !/^(?:[0-9a-f]{2})+$/i.test(input.script_sig_hex ?? "")) {
      throw new Error("CATE claim does not spend this swap lock.");
    }
    const bytes = fromHex(input.script_sig_hex);
    const signature = pushAt(bytes, 0);
    if (signature.data.length < 9 || signature.data.at(-1) !== 1) throw new Error("Invalid CATE claim signature encoding.");
    const secret = pushAt(bytes, signature.next);
    if (secret.data.length !== 32 || bytes[secret.next] !== 81) throw new Error("CATE claim did not use the secret branch.");
    const redeem = pushAt(bytes, secret.next + 1);
    if (redeem.next !== bytes.length || toHex(redeem.data) !== redeemScriptHex.toLowerCase()) {
      throw new Error("CATE claim used a different redeem script.");
    }
    const digest = toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", secret.data)));
    if (digest !== secretHash.toLowerCase()) throw new Error("Revealed secret does not match the Solana order.");
    return toHex(secret.data);
  }
  async function findRevealedSwapSecret({ fundingTxid, lockAddress, ...terms }, getTransaction = cateTransaction, getAddressTxids = cateAddressTxids, getStatus = gatewayStatus) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{20,100}$/.test(lockAddress)) throw new Error("Invalid swap lock address.");
    const funding = await getTransaction("mainnet", fundingTxid);
    if (funding.confirmations < 10) return null;
    const tip = await getStatus("mainnet");
    const index = await getAddressTxids("mainnet", lockAddress, funding.height, tip.height);
    for (const claimTxid of index.txids) {
      if (claimTxid.toLowerCase() === fundingTxid.toLowerCase()) continue;
      try {
        const secret = await revealedSwapSecret({ fundingTxid, claimTxid, ...terms }, getTransaction);
        return { claimTxid, secret };
      } catch {
      }
    }
    return null;
  }

  // src/popup.js
  var $2 = (id) => document.getElementById(id);
  var screens = ["home", "asset", "send", "review", "receive", "shield", "trade", "solana", "settings"];
  var titles = { home: "Catecash", asset: "Catecash", send: "Send", review: "Review send", receive: "Receive", shield: "Shield", trade: "Trade", solana: "Solana", settings: "Settings" };
  var vault = null;
  var secrets = null;
  var network = "mainnet";
  var addresses = null;
  var solanaEnabled = false;
  var solanaBackupReady = false;
  var currentScreen = "home";
  var reviewResolver = null;
  var shieldAddress = null;
  var shieldBackupReady = false;
  var scanPromise = null;
  var scanState = null;
  var shieldRewardAvailable = false;
  var tradeOffer = null;
  var idleLock = createIdleLock(() => lockWallet("Wallet locked after inactivity."));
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
    if (["solana", "trade"].includes(screen) && (!solanaEnabled || !secrets.solanaSeed)) return;
    if (screen === "trade" && network !== "mainnet") return;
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
    document.querySelectorAll(".bottom-nav [data-screen]").forEach((button) => button.classList.toggle("selected", button.dataset.screen === screen));
    notice("");
    $2("wallet").scrollIntoView({ block: "start" });
    if (screen === "shield") loadShieldCandidate().catch((error) => notice(error.message, true));
    if (screen === "trade") {
      clearTradeResult();
      renderSwapRecords();
    }
    if (screen === "solana") refreshSolana().catch((error) => notice(error.message, true));
  }
  function updateSolanaVisibility() {
    $2("solana-home").hidden = !solanaEnabled || !secrets?.solanaSeed;
    document.querySelectorAll('[data-screen="trade"]').forEach((button) => {
      button.hidden = network !== "mainnet" || !solanaEnabled || !secrets?.solanaSeed;
    });
    $2("solana-enabled").checked = solanaEnabled;
    $2("solana-backup-note").hidden = !solanaEnabled || solanaBackupReady;
    $2("solana-copy").disabled = !solanaBackupReady;
    $2("solana-send-form").querySelector('button[type="submit"]').disabled = !solanaBackupReady;
  }
  async function refreshSolana() {
    if (!solanaEnabled || !secrets?.solanaSeed) return;
    const activeSecrets = secrets, cluster = $2("solana-network").value;
    const owner = await solanaAddress(activeSecrets.solanaSeed);
    $2("solana-address").textContent = owner;
    $2("solana-sol").textContent = "Loading\u2026";
    $2("solana-catecoin").textContent = "Loading\u2026";
    $2("solana-catecash").textContent = "Loading\u2026";
    const balance = await solanaBalances(activeSecrets.solanaSeed, cluster);
    if (secrets !== activeSecrets || $2("solana-network").value !== cluster) return;
    $2("solana-sol").textContent = formatUnits(balance.sol.toString(), 9) + " SOL";
    $2("solana-catecoin").textContent = formatUnits(balance.catecoin.toString(), 6) + " " + SOLANA_CLUSTERS[cluster].token;
    $2("solana-catecash").textContent = cluster === "mainnet" ? formatUnits(balance.catecash.toString(), 6) + " CATECASH" : "CATECASH \xB7 Mainnet only";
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
    $2("total-network").textContent = "Catecash " + CATE_NETWORKS[network].label + " \xB7 transparent account";
  }
  function updateBalance(balance) {
    $2("cate-balance").textContent = balance;
    $2("total-balance").textContent = balance + " CATE";
    updateDetail();
  }
  function showShieldedBalance(state, complete) {
    $2("shielded-balance").textContent = state ? formatUnits(state.balance, 8) + " CATE" : "\u2014 CATE";
    $2("shielded-sync").textContent = state ? complete ? `Synced through block ${state.height}.` : `Scanning from block ${state.height}\u2026` : "Shielded balance unavailable.";
  }
  async function initialScanState(activeSecrets, selectedNetwork) {
    const saved = await loadScanState(activeSecrets.shieldSeed, selectedNetwork);
    if (saved) return saved;
    const birth = activeSecrets.shieldBirth?.[selectedNetwork];
    if (birth) return { ...birth, notes: [], balance: "0" };
    const first = await shieldBlock(selectedNetwork, 1);
    return { height: 1, hash: first.hash, tree_hex: first.tree_state_hex, notes: [], balance: "0" };
  }
  async function syncShielded() {
    if (scanPromise) return scanPromise;
    if (!secrets?.shieldSeed) throw new Error("This wallet has no Ironwood account.");
    const activeSecrets = secrets, selectedNetwork = network;
    const task = (async () => {
      let state = await initialScanState(activeSecrets, selectedNetwork);
      const tip = (await gatewayStatus(selectedNetwork)).height;
      if (state.height > tip) throw new Error("Saved Ironwood scan is ahead of the network.");
      while (state.height < tip) {
        if (secrets !== activeSecrets || network !== selectedNetwork) return null;
        state = await runIronwood(
          "scan",
          {
            network: selectedNetwork,
            shield_seed_hex: activeSecrets.shieldSeed,
            state,
            targetHeight: tip,
            maxBlocks: 25
          },
          ({ height, targetHeight }) => {
            if (secrets === activeSecrets && network === selectedNetwork) $2("shielded-sync").textContent = `Scanning block ${height} of ${targetHeight}\u2026`;
          }
        );
        if (secrets !== activeSecrets || network !== selectedNetwork) return null;
        await saveScanState(activeSecrets.shieldSeed, selectedNetwork, state);
        scanState = state;
        showShieldedBalance(state, false);
      }
      if (secrets === activeSecrets && network === selectedNetwork) {
        scanState = state;
        showShieldedBalance(state, true);
      }
      return state;
    })();
    scanPromise = task;
    try {
      return await task;
    } finally {
      if (scanPromise === task) scanPromise = null;
    }
  }
  async function prepareShieldSecrets(opened, password, creating = false) {
    const upgraded = withShieldAccount(opened);
    if (!creating && !upgraded.upgraded) return { prepared: upgraded.secrets, changed: false };
    const prepared = { ...upgraded.secrets };
    try {
      const birth = await shieldCheckpoint(network);
      prepared.shieldBirth = { ...prepared.shieldBirth ?? {}, [network]: birth };
    } catch {
    }
    const encrypted = await encryptVault(prepared, password);
    await chrome.storage.local.set({ vault: encrypted, cateNetwork: network, shieldBackupReady: false });
    vault = encrypted;
    shieldBackupReady = false;
    return { prepared, changed: true };
  }
  function updateSendForm() {
    $2("send-network-note").textContent = "Catecash " + CATE_NETWORKS[network].label;
  }
  function clearTradeResult() {
    $2("trade-result").hidden = true;
  }
  function showTradeOrder(order) {
    $2("trade-result").querySelector(".trade-result-head strong").textContent = order.status === 0 ? "Available and funded" : "Accepted and funded";
    $2("trade-cate").textContent = formatUnits(order.cateAtoms, 8);
    $2("trade-token").textContent = formatUnits(order.tokenAtoms, 6);
    $2("trade-id").textContent = order.id;
    $2("trade-recipient").textContent = order.status === 0 ? "Your Solana account after acceptance" : order.takerTokenAccount;
    $2("trade-claim-key").textContent = order.makerCateClaimKey;
    $2("trade-hash").textContent = order.secretHash;
    const refundHeight = order.cateRefundHeight || order.plannedRefundHeight;
    $2("trade-refund-height").textContent = refundHeight ? `${refundHeight} \xB7 ${refundHeight - order.cateTipHeight} blocks left` : "Set on acceptance";
    $2("trade-expiry").textContent = new Date(order.expiry * 1e3).toLocaleString();
    $2("trade-refund-time").textContent = new Date(order.tokenRefundTime * 1e3).toLocaleString();
    $2("trade-slot").textContent = `Confirmed at Solana slot ${order.slot}`;
    $2("trade-token-label").textContent = order.tokenLabel;
    $2("trade-result").hidden = false;
  }
  var randomHex = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  var hexFrom = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  async function sha256Hex(hex2) {
    return hexFrom(new Uint8Array(await crypto.subtle.digest(
      "SHA-256",
      Uint8Array.from(hex2.match(/../g), (pair) => parseInt(pair, 16))
    )));
  }
  function catePublicKey(secretHex) {
    const bytes = Uint8Array.from(secretHex.match(/../g), (pair) => parseInt(pair, 16));
    try {
      return hexFrom(hr(bytes));
    } finally {
      bytes.fill(0);
    }
  }
  function swapRecords() {
    return Array.isArray(secrets?.swaps) ? secrets.swaps : [];
  }
  function downloadSwapBackup(encrypted, orderId) {
    const blob = new Blob([JSON.stringify(encrypted, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url;
    link.download = `catecash-swap-backup-${orderId.slice(0, 8)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  async function saveSwapRecord(record) {
    if (swapRecords().some((item) => item.orderAddress === record.orderAddress)) {
      throw new Error("This order already has a saved recovery record.");
    }
    const password = prompt("Enter the wallet password to encrypt and back up this swap recovery record:");
    if (password === null) return false;
    const opened = await decryptVault(vault, password);
    if (opened.cateKey !== secrets?.cateKey || opened.solanaSeed !== secrets?.solanaSeed) {
      throw new Error("Unlocked wallet changed. Lock and reopen it before swapping.");
    }
    const next = { ...secrets, swaps: [...swapRecords(), record] };
    const encrypted = await encryptVault(next, password);
    await chrome.storage.local.set({ vault: encrypted });
    vault = encrypted;
    secrets = next;
    downloadSwapBackup(encrypted, record.orderId);
    renderSwapRecords();
    return true;
  }
  function renderSwapRecords() {
    const root = $2("trade-records");
    root.replaceChildren();
    const records = swapRecords();
    if (!records.length) {
      const empty2 = document.createElement("p");
      empty2.className = "muted";
      empty2.textContent = "No swaps saved in this wallet.";
      root.append(empty2);
      return;
    }
    for (const record of records) {
      const card = document.createElement("div");
      card.className = "trade-saved-item";
      const label = document.createElement("strong");
      label.textContent = record.role === "maker" ? "Offer 100 Catecoin \u2192 1 CATE" : "Pay 1 CATE \u2192 100 Catecoin";
      const code = document.createElement("code");
      code.textContent = record.orderAddress;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary wide";
      button.textContent = "Check and continue";
      button.addEventListener("click", () => run(button, () => continueSwap(record)));
      card.append(label, code, button);
      root.append(card);
    }
  }
  async function acceptAndFundSwap(record) {
    const activeSecrets = secrets;
    const status = await gatewayStatus("mainnet");
    if (status.height >= record.refundHeight - 60) throw new Error("CATE refund height is too close. Prepare a fresh offer.");
    const open = await verifyOpenMainnetOrder(record.orderAddress);
    if (open.id !== record.orderId || open.secretHash !== record.secretHash || open.makerCateClaimKey !== record.makerCateClaimKey) throw new Error("Offer changed after refund preparation.");
    if (!confirm("Accept this Mainnet order and lock 1 CATE? Your encrypted backup must contain the saved refund transaction.")) return;
    if (secrets !== activeSecrets) return;
    const accepted = await acceptMainnetSwap(
      activeSecrets.solanaSeed,
      record.orderAddress,
      record.cateRefundKey,
      record.refundHeight
    );
    if (accepted.order.cateRefundHeight !== record.refundHeight) throw new Error("Accepted CATE refund terms changed.");
    const txid = await broadcastCate("mainnet", record.fundingHex);
    if (txid.toLowerCase() !== record.fundingTxid) throw new Error("CATE gateway returned a different lock transaction.");
    notice(`CATE lock submitted: ${txid}. Check this swap again after the maker claims CATE.`);
  }
  async function continueTakerSwap(record, order) {
    const activeSecrets = secrets;
    const owner = await solanaAddress(activeSecrets.solanaSeed);
    if (order.status === 0) {
      await acceptAndFundSwap(record);
      return;
    }
    if (![1, 2, 4].includes(order.status) || order.taker !== owner || order.cateRefundKey !== record.cateRefundKey || order.cateRefundHeight !== record.refundHeight || order.secretHash !== record.secretHash) throw new Error("Onchain swap does not match this recovery record.");
    if (order.status === 2) {
      notice("This swap has settled. Your Catecoin was released.");
      await refreshSolana();
      return;
    }
    let funding;
    try {
      funding = await cateTransaction("mainnet", record.fundingTxid);
    } catch {
      const tip2 = await gatewayStatus("mainnet");
      if (tip2.height >= record.refundHeight - 60 || Date.now() / 1e3 >= order.expiry - 15 * 60) {
        throw new Error("The CATE lock was not found and its safe funding window has closed. Do not broadcast it.");
      }
      if (!confirm("Solana acceptance is finalized, but the CATE lock is not visible. Broadcast the saved CATE funding transaction now?")) return;
      const txid = await broadcastCate("mainnet", record.fundingHex);
      if (txid.toLowerCase() !== record.fundingTxid) throw new Error("CATE gateway returned a different lock transaction.");
      notice(`CATE lock submitted: ${txid}`);
      return;
    }
    if (funding.vout?.[0]?.value !== "100000000" || funding.vout[0].script_hex?.toLowerCase() !== record.lockScriptHex) {
      throw new Error("CATE lock on chain does not match the saved HTLC.");
    }
    const revealed = await findRevealedSwapSecret({
      fundingTxid: record.fundingTxid,
      lockAddress: record.lockAddress,
      lockScriptHex: record.lockScriptHex,
      redeemScriptHex: record.redeemScriptHex,
      cateAtoms: 1e8,
      secretHash: record.secretHash
    });
    if (revealed && order.status === 1) {
      if (!confirm("The maker claimed CATE and revealed the secret. Claim your 100 Catecoin now?")) return;
      if (secrets !== activeSecrets) return;
      const result = await claimMainnetSwap(
        activeSecrets.solanaSeed,
        record.orderAddress,
        record.cateRefundKey,
        revealed.secret
      );
      notice(`100 Catecoin claim finalized: ${result.signature}`);
      await refreshSolana();
      return;
    }
    const tip = await gatewayStatus("mainnet");
    if (tip.height >= record.refundHeight && order.status !== 2) {
      if (!confirm("The CATE refund height has arrived. Broadcast your saved CATE refund?")) return;
      const txid = await broadcastCate("mainnet", record.refundHex);
      if (txid.toLowerCase() !== record.refundTxid) throw new Error("CATE refund transaction ID changed.");
      notice(`CATE refund submitted: ${txid}`);
      return;
    }
    notice(`CATE lock has ${funding.confirmations} confirmations. Waiting for the maker's CATE claim.`);
  }
  async function continueMakerSwap(record, order) {
    const activeSecrets = secrets;
    const owner = await solanaAddress(activeSecrets.solanaSeed);
    if (order.maker !== owner || order.id !== record.orderId || order.secretHash !== record.secretHash || order.makerCateClaimKey !== record.makerCateClaimKey) {
      throw new Error("Onchain offer does not match this wallet.");
    }
    if (order.status === 0) {
      if (!confirm("Offer is open. Press OK to keep it posted, or Cancel to recover the 100 Catecoin.")) {
        const recovered = await recoverMainnetSwap(activeSecrets.solanaSeed, record.orderAddress, record.orderId, "cancel");
        notice(`Open offer canceled and Catecoin recovered: ${recovered.signature}`);
        return;
      }
      notice(`Offer is open. Share this Solana order address: ${record.orderAddress}`);
      return;
    }
    if (order.status === 2) {
      notice("This offer settled. The taker claimed the 100 Catecoin.");
      return;
    }
    if (order.status === 3 || order.status === 4) {
      notice("This offer was recovered on Solana.");
      return;
    }
    if (Date.now() / 1e3 >= order.tokenRefundTime) {
      const recovered = await recoverMainnetSwap(activeSecrets.solanaSeed, record.orderAddress, record.orderId, "refund");
      notice(`Catecoin refunded after the swap deadline: ${recovered.signature}`);
      return;
    }
    const matched = await verifyMatchedMainnetOrder(record.orderAddress);
    const sign = await loadSigner();
    const lock = sign.swapLock({
      network: "mainnet",
      maker_claim_key_hex: record.makerCateClaimKey,
      taker_refund_key_hex: matched.cateRefundKey,
      secret_hash_hex: record.secretHash,
      refund_height: matched.cateRefundHeight
    });
    const utxos = await spendableUtxos("mainnet", lock.lock_address);
    const coin = utxos.utxos.find((item) => item.value === "100000000" && item.script_hex.toLowerCase() === lock.lock_script_hex);
    if (!coin) {
      notice("The CATE lock is not ten blocks deep yet. Check this offer again shortly.");
      return;
    }
    if (utxos.height >= matched.cateRefundHeight - 20) throw new Error("Too close to the CATE refund height to claim safely.");
    const funding = await cateTransaction("mainnet", coin.txid);
    if (funding.confirmations < 10 || funding.vout?.[0]?.script_hex?.toLowerCase() !== lock.lock_script_hex) {
      throw new Error("CATE lock has not passed the confirmation check.");
    }
    const claim = sign.claimSwap({
      network: "mainnet",
      maker_secret_hex: activeSecrets.cateKey,
      taker_refund_key_hex: matched.cateRefundKey,
      swap_secret_hex: record.swapSecretHex,
      funding_hex: funding.raw_hex,
      cate_atoms: 1e8,
      refund_height: matched.cateRefundHeight,
      tx_expiry_height: utxos.height + 5e3
    });
    if (claim.funding_txid.toLowerCase() !== coin.txid.toLowerCase() || claim.lock_address !== lock.lock_address) {
      throw new Error("Prepared CATE claim does not match the lock.");
    }
    if (!confirm("Claim 1 CATE? This reveals the secret, allowing the taker to collect 100 Catecoin.")) return;
    if (secrets !== activeSecrets) return;
    const txid = await broadcastCate("mainnet", claim.claim_hex);
    if (txid.toLowerCase() !== claim.claim_txid) throw new Error("CATE claim transaction ID changed.");
    notice(`CATE claim submitted: ${txid}`);
  }
  async function continueSwap(record) {
    if (!secrets || network !== "mainnet" || !solanaEnabled || !secrets.solanaSeed) {
      throw new Error("Unlock the Mainnet wallet and enable Solana first.");
    }
    const order = await readMainnetOrder(record.orderAddress);
    if (!order && record.role === "maker" && Number.isSafeInteger(record.expiry) && record.expiry > Date.now() / 1e3 + 2 * 60 * 60) {
      if (!confirm("This saved offer is not on Solana yet. Post its 100 Catecoin now?")) return;
      const posted = await postMainnetSwap(
        secrets.solanaSeed,
        record.makerCateClaimKey,
        record.secretHash,
        record.orderId,
        record.expiry,
        record.tokenRefundTime
      );
      notice(`Offer finalized. Share this address: ${posted.orderAddress}`);
      return;
    }
    if (!order) throw new Error("Saved swap order is missing on Solana or its posting window passed.");
    if (record.role === "taker") return continueTakerSwap(record, order);
    if (record.role === "maker") return continueMakerSwap(record, order);
    throw new Error("Unknown saved swap role.");
  }
  function updateReceive() {
    if (!addresses) return;
    $2("receive-network").textContent = "Catecash " + CATE_NETWORKS[network].label;
    $2("receive-address").textContent = addresses.cateAddress;
    const qr = qrcode(0, "M");
    qr.addData(addresses.cateAddress);
    qr.make();
    const count = qr.getModuleCount();
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${count + 8} ${count + 8}`);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const plate = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    plate.setAttribute("width", String(count + 8));
    plate.setAttribute("height", String(count + 8));
    plate.setAttribute("fill", "#fff");
    svg.append(plate);
    const marks = document.createElementNS("http://www.w3.org/2000/svg", "path");
    let path = "";
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) path += `M${col + 4} ${row + 4}h1v1h-1z`;
      }
    }
    marks.setAttribute("d", path);
    marks.setAttribute("fill", "#000");
    svg.append(marks);
    $2("receive-qr").replaceChildren(svg);
  }
  function reviewTransfer({ amount, to, networkName, fee, inputs, source = "Transparent" }) {
    if (!secrets || currentScreen !== "send") return Promise.resolve(false);
    $2("review-amount").textContent = amount + " CATE";
    $2("review-network").textContent = networkName;
    $2("review-source").textContent = source;
    $2("review-to").textContent = to;
    $2("review-fee").textContent = fee;
    $2("review-inputs-row").hidden = inputs == null;
    $2("review-inputs").textContent = inputs ?? "\u2014";
    return new Promise((resolve) => {
      reviewResolver = resolve;
      navigate("review");
    });
  }
  async function loadShieldCandidate() {
    if (!secrets || !addresses || currentScreen !== "shield") return;
    shieldRewardAvailable = false;
    updateShieldControls();
    $2("shield-reward").textContent = "Checking mature mining rewards\u2026";
    const activeSecrets = secrets, selectedNetwork = network;
    const setup = await shieldSetup(selectedNetwork, addresses.cateAddress);
    if (secrets !== activeSecrets || network !== selectedNetwork || currentScreen !== "shield") return;
    shieldRewardAvailable = setup.rewards.length > 0;
    $2("shield-reward").textContent = setup.rewards.length ? formatUnits(setup.rewards[0].value, 8) + " CATE" : "No mature reward available";
    updateShieldControls();
  }
  function updateShieldControls() {
    $2("shield-backup-warning").hidden = shieldBackupReady;
    $2("shield-confirm").disabled = !shieldAddress || !shieldRewardAvailable || !shieldBackupReady;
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
    if (secrets.solanaSeed) await solanaAddress(secrets.solanaSeed);
    updateSolanaVisibility();
    $2("cate-network").value = network;
    addresses = await accountAddresses(secrets, network);
    try {
      shieldAddress = await runIronwood("address", { network, shield_seed_hex: secrets.shieldSeed });
    } catch {
      shieldAddress = null;
    }
    $2("shield-address").textContent = shieldAddress ?? "Ironwood engine unavailable";
    $2("shield-copy").disabled = !shieldBackupReady || !shieldAddress;
    updateShieldControls();
    updateSendForm();
    updateReceive();
    updateDetail();
    clearTradeResult();
    renderSwapRecords();
    idleLock.start();
    view("wallet");
    navigate("home");
    if (!shieldAddress) notice("Ironwood engine is unavailable. Transparent funds remain accessible.", true);
    else if (!shieldBackupReady) notice("Download a fresh encrypted backup before shielding.");
    await refresh();
  }
  async function refresh() {
    if (!secrets || !addresses) return;
    const selectedNetwork = network, selectedAddress = addresses;
    updateBalance("Loading\u2026");
    try {
      const balance = formatUnits(await cateBalance(selectedNetwork, selectedAddress.cateAddress), 8);
      if (secrets && network === selectedNetwork && addresses === selectedAddress) updateBalance(balance);
    } catch {
      if (secrets && network === selectedNetwork && addresses === selectedAddress) {
        updateBalance("Unavailable");
        notice("Catecash balance service is unavailable. Address is still shown.", true);
      }
    }
    showShieldedBalance(scanState, false);
    syncShielded().catch((error) => {
      if (secrets && network === selectedNetwork) {
        showShieldedBalance(null, false);
        notice(error.message, true);
      }
    });
  }
  $2("create-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      const password = $2("create-password").value;
      if (password !== $2("confirm-password").value) throw new Error("Passwords do not match.");
      if (vault) throw new Error("A wallet already exists.");
      const created = await createAccounts();
      const { prepared } = await prepareShieldSecrets(created, password, true);
      $2("create-password").value = "";
      $2("confirm-password").value = "";
      await enterWallet(prepared);
    });
  });
  $2("unlock-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      const password = $2("unlock-password").value;
      const opened = await decryptVault(vault, password);
      await accountAddresses(opened, network);
      const { prepared } = await prepareShieldSecrets(opened, password);
      $2("unlock-password").value = "";
      await enterWallet(prepared);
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
      if (opened.solanaSeed) await solanaAddress(opened.solanaSeed);
      if (vault && !confirm("Replace this browser\u2019s existing wallet with the imported backup? Save its backup first.")) return;
      await chrome.storage.local.set({ vault: candidate, cateNetwork: network, shieldBackupReady: Boolean(opened.shieldSeed), solanaEnabled: false, solanaBackupReady: Boolean(opened.solanaSeed) });
      vault = candidate;
      shieldBackupReady = Boolean(opened.shieldSeed);
      solanaEnabled = false;
      solanaBackupReady = Boolean(opened.solanaSeed);
      await chrome.storage.local.remove(["ironwoodScan_mainnet", "ironwoodScan_testnet", "ironwoodScan_devnet"]);
      await chrome.storage.local.remove(["ironwoodPending_mainnet", "ironwoodPending_testnet", "ironwoodPending_devnet"]);
      const { prepared } = await prepareShieldSecrets(opened, password);
      await enterWallet(prepared);
    });
    event.target.value = "";
  });
  function lockWallet(message = "Wallet locked.") {
    idleLock.stop();
    stopIronwoodWork();
    scanState = null;
    scanPromise = null;
    shieldAddress = null;
    shieldRewardAvailable = false;
    if (reviewResolver) {
      const resolve = reviewResolver;
      reviewResolver = null;
      resolve(false);
    }
    secrets = null;
    addresses = null;
    $2("keys").textContent = "";
    $2("keys").hidden = true;
    $2("solana-address").textContent = "\u2014";
    $2("solana-send-form").reset();
    $2("receive-qr").replaceChildren();
    updateBalance("\u2014");
    $2("cate-send-form").reset();
    clearTradeResult();
    tradeOffer = null;
    $2("trade-taker-actions").hidden = true;
    currentScreen = "home";
    view("locked");
    notice(message);
  }
  $2("lock").addEventListener("click", () => lockWallet());
  for (const name of ["pointerdown", "keydown"]) document.addEventListener(name, () => idleLock.activity());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) idleLock.check();
  });
  $2("refresh").addEventListener("click", (event) => run(event.currentTarget, refresh));
  $2("solana-enabled").addEventListener("change", (event) => run(event.currentTarget, async () => {
    const enabled = event.currentTarget.checked;
    if (enabled && !secrets.solanaSeed) {
      const password = prompt("Enter the wallet password to add a Solana account to your encrypted backup:");
      if (password === null) {
        event.currentTarget.checked = false;
        return;
      }
      await decryptVault(vault, password);
      const next = { ...secrets, solanaSeed: createSolanaSeed() };
      const encrypted = await encryptVault(next, password);
      await chrome.storage.local.set({ vault: encrypted, solanaEnabled: true, solanaBackupReady: false });
      vault = encrypted;
      secrets = next;
      solanaBackupReady = false;
    } else await chrome.storage.local.set({ solanaEnabled: enabled });
    solanaEnabled = enabled;
    updateSolanaVisibility();
    notice(enabled && !solanaBackupReady ? "Download a new encrypted backup before receiving Solana assets." : enabled ? "Solana wallet enabled." : "Solana wallet hidden. Its key remains in the encrypted backup.");
  }).finally(() => {
    event.currentTarget.checked = solanaEnabled;
  }));
  $2("solana-network").addEventListener("change", (event) => {
    const catecashOption = $2("solana-asset").querySelector('option[value="CATECASH"]');
    catecashOption.disabled = event.currentTarget.value !== "mainnet";
    if (catecashOption.disabled && $2("solana-asset").value === "CATECASH") $2("solana-asset").value = "SOL";
    run(event.currentTarget, refreshSolana);
  });
  $2("solana-copy").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!solanaBackupReady) throw new Error("Download the encrypted backup first.");
    await navigator.clipboard.writeText($2("solana-address").textContent);
    notice("Solana address copied.");
  }));
  $2("solana-send-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      if (!solanaBackupReady || !secrets?.solanaSeed || !solanaEnabled) throw new Error("Back up and enable the Solana account first.");
      const cluster = $2("solana-network").value, asset = $2("solana-asset").value;
      const recipient = $2("solana-to").value.trim(), amount = $2("solana-amount").value.trim();
      if (!confirm(`Send ${amount} ${asset} on Solana ${cluster} to ${recipient}? A network fee is paid in SOL. This cannot be reversed.`)) return;
      const activeSecrets = secrets;
      const signature = await sendSolana(activeSecrets.solanaSeed, cluster, asset, recipient, amount);
      if (secrets !== activeSecrets) return;
      $2("solana-send-form").reset();
      notice(`Solana transaction submitted: ${signature}`);
      await refreshSolana();
    });
  });
  $2("back").addEventListener("click", () => navigate(currentScreen === "review" ? "send" : currentScreen === "asset" ? "home" : "home"));
  document.querySelectorAll("[data-screen]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.screen)));
  document.querySelectorAll("[data-asset]").forEach((button) => button.addEventListener("click", () => {
    updateDetail();
    navigate("asset");
  }));
  $2("asset-send").addEventListener("click", () => {
    updateSendForm();
    navigate("send");
  });
  $2("asset-receive").addEventListener("click", () => {
    updateReceive();
    navigate("receive");
  });
  $2("shield-copy").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!shieldBackupReady) throw new Error("Download the encrypted backup before sharing this address.");
    if (!shieldAddress) throw new Error("Ironwood address is unavailable.");
    await navigator.clipboard.writeText(shieldAddress);
    notice("Ironwood address copied.");
  }));
  $2("shield-confirm").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!shieldBackupReady) throw new Error("Download the updated encrypted backup before shielding.");
    if (!secrets || !addresses || !shieldAddress) throw new Error("Unlock the wallet first.");
    const activeSecrets = secrets, selectedNetwork = network, expectedAddress = shieldAddress;
    const setup = await shieldSetup(selectedNetwork, addresses.cateAddress);
    const utxo = setup.rewards[0];
    if (!utxo) throw new Error("No mature mining reward is available to shield.");
    notice("Generating Ironwood proof. This can take a minute.");
    const transaction = await runIronwood("shield", {
      network: selectedNetwork,
      secret_hex: activeSecrets.cateKey,
      shield_seed_hex: activeSecrets.shieldSeed,
      tip_height: setup.height,
      tree_height: setup.height,
      tree_state_hex: setup.tree_state_hex,
      utxo,
      destination: null
    });
    if (secrets !== activeSecrets || network !== selectedNetwork || shieldAddress !== expectedAddress) return;
    if (transaction.shielded_address !== expectedAddress || transaction.source_address !== addresses.cateAddress) {
      throw new Error("Shield transaction account does not match the wallet.");
    }
    const approved = confirm(`Shield ${formatUnits(transaction.amount, 8)} CATE from your mining reward?

Fee: ${formatUnits(transaction.fee, 8)} CATE
Destination: ${transaction.shielded_address}`);
    if (!approved) {
      notice("Shielding canceled.");
      return;
    }
    const txid = await broadcastCate(selectedNetwork, transaction.raw_hex);
    if (secrets !== activeSecrets) return;
    navigate("home");
    await refresh();
    notice(`Shield transaction submitted: ${txid}. Balance appears after confirmation and scan.`);
  }));
  $2("detail-copy").addEventListener("click", () => run($2("detail-copy"), copyAddress));
  $2("receive-copy").addEventListener("click", () => run($2("receive-copy"), copyAddress));
  $2("trade-order-form").addEventListener("submit", (event) => {
    event.preventDefault();
    run(event.submitter, async () => {
      if (!secrets || network !== "mainnet" || !solanaEnabled || !secrets.solanaSeed) throw new Error("Enable Solana in the Mainnet wallet first.");
      clearTradeResult();
      const orderAddress = $2("trade-order").value.trim();
      const order = await verifyOpenMainnetOrder(orderAddress);
      if (order.maker === await solanaAddress(secrets.solanaSeed)) throw new Error("You cannot accept your own offer. Use the saved maker record to track it.");
      const cateStatus = await gatewayStatus("mainnet");
      tradeOffer = { ...order, cateTipHeight: cateStatus.height };
      await chrome.storage.local.set({ localTradeConfig: { orderAddress } });
      showTradeOrder(tradeOffer);
      $2("trade-taker-actions").hidden = false;
      $2("trade-prepare").hidden = swapRecords().some((item) => item.orderAddress === orderAddress);
      notice("Funded Mainnet offer verified. Prepare and save the CATE refund before accepting.");
    });
  });
  function updateTradeNetwork() {
    $2("trade-local-fields").hidden = true;
    $2("trade-mode").textContent = "MAINNET";
    $2("trade-check-label").textContent = "Verify funded offer";
    $2("trade-pair-token").textContent = "Catecoin";
    $2("trade-info-text").textContent = "Each swap has a funded maker and one taker. The fixed rate is 100 Catecoin for 1 CATE.";
    clearTradeResult();
    tradeOffer = null;
    $2("trade-taker-actions").hidden = true;
  }
  $2("trade-solana-network").addEventListener("change", updateTradeNetwork);
  $2("trade-direction").addEventListener("change", () => {
    const maker = $2("trade-direction").value === "make";
    $2("trade-maker-actions").hidden = !maker;
    $2("trade-order-form").hidden = maker;
    $2("trade-result").hidden = true;
    $2("trade-taker-actions").hidden = true;
    $2("trade-pair-token").textContent = maker ? "CATE" : "Catecoin";
    tradeOffer = null;
  });
  $2("trade-prepare").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!tradeOffer || network !== "mainnet" || !solanaBackupReady) throw new Error("Verify an open offer and back up the Solana wallet first.");
    const activeSecrets = secrets;
    const order = await verifyOpenMainnetOrder(tradeOffer.orderAddress);
    if (order.id !== tradeOffer.id || order.secretHash !== tradeOffer.secretHash) throw new Error("Offer changed. Verify it again.");
    const coins = await spendableUtxos("mainnet", addresses.cateAddress);
    const coin = coins.utxos.filter((item) => BigInt(item.value) >= 100010000n).sort((a, b) => BigInt(a.value) < BigInt(b.value) ? -1 : 1)[0];
    if (!coin) throw new Error("A confirmed transparent CATE output of at least 1.0001 CATE is needed.");
    const refundHeight = coins.height + 864;
    const sign = await loadSigner();
    const prepared = sign.prepareSwap({
      network: "mainnet",
      secret_hex: activeSecrets.cateKey,
      maker_claim_key_hex: order.makerCateClaimKey,
      secret_hash_hex: order.secretHash,
      cate_atoms: 1e8,
      tip_height: coins.height,
      refund_height: refundHeight,
      tx_expiry_height: refundHeight + 5e3,
      utxo: coin
    });
    if (secrets !== activeSecrets || network !== "mainnet") return;
    const record = {
      role: "taker",
      orderId: order.id,
      orderAddress: order.orderAddress,
      secretHash: order.secretHash,
      makerCateClaimKey: order.makerCateClaimKey,
      cateRefundKey: prepared.taker_refund_key_hex,
      refundHeight,
      fundingHex: prepared.funding_hex,
      fundingTxid: prepared.funding_txid,
      refundHex: prepared.refund_hex,
      refundTxid: prepared.refund_txid,
      lockAddress: prepared.lock_address,
      lockScriptHex: prepared.lock_script_hex,
      redeemScriptHex: prepared.redeem_script_hex,
      fundingHeight: coins.height
    };
    if (!await saveSwapRecord(record)) return;
    $2("trade-prepare").hidden = true;
    $2("trade-accept").hidden = false;
    notice("Encrypted lock and refund backup saved. Check its downloaded file, then accept and fund.");
  }));
  $2("trade-accept").addEventListener("click", (event) => run(event.currentTarget, async () => {
    const record = swapRecords().find((item) => item.role === "taker" && item.orderAddress === tradeOffer?.orderAddress);
    if (!record) throw new Error("No saved refund record for this offer.");
    await acceptAndFundSwap(record);
  }));
  $2("trade-post").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!secrets || network !== "mainnet" || !solanaEnabled || !solanaBackupReady) throw new Error("Back up and enable the Mainnet Solana wallet first.");
    const activeSecrets = secrets;
    const orderId = randomHex(), swapSecretHex = randomHex();
    const orderAddress = await mainnetOrderAddress(activeSecrets.solanaSeed, orderId);
    const now = Math.floor(Date.now() / 1e3);
    const record = {
      role: "maker",
      orderId,
      orderAddress,
      swapSecretHex,
      expiry: now + 2 * 60 * 60 + 60,
      tokenRefundTime: now + 8 * 60 * 60 + 16 * 60,
      secretHash: await sha256Hex(swapSecretHex),
      makerCateClaimKey: catePublicKey(activeSecrets.cateKey)
    };
    if (!confirm("Offer 100 Catecoin for 1 CATE on Mainnet? The tokens will be held by the swap program until settlement or recovery.")) return;
    if (secrets !== activeSecrets || !await saveSwapRecord(record)) return;
    const posted = await postMainnetSwap(
      secrets.solanaSeed,
      record.makerCateClaimKey,
      record.secretHash,
      orderId,
      record.expiry,
      record.tokenRefundTime
    );
    $2("trade-order").value = posted.orderAddress;
    notice(`Offer finalized. Share this order address with a counterparty: ${posted.orderAddress}`);
  }));
  $2("cate-network").addEventListener("change", (event) => run(event.currentTarget, async () => {
    const selectedNetwork = $2("cate-network").value;
    if (!CATE_NETWORKS[selectedNetwork]) throw new Error("Unknown network.");
    const selectedAddresses = await accountAddresses(secrets, selectedNetwork);
    stopIronwoodWork();
    scanState = null;
    scanPromise = null;
    shieldRewardAvailable = false;
    await chrome.storage.local.set({ cateNetwork: selectedNetwork });
    if (!secrets) return;
    network = selectedNetwork;
    addresses = selectedAddresses;
    clearTradeResult();
    updateSolanaVisibility();
    try {
      shieldAddress = await runIronwood("address", { network, shield_seed_hex: secrets.shieldSeed });
    } catch {
      shieldAddress = null;
    }
    $2("shield-address").textContent = shieldAddress ?? "Ironwood engine unavailable";
    $2("shield-copy").disabled = !shieldBackupReady || !shieldAddress;
    updateSendForm();
    updateReceive();
    updateDetail();
    notice(`Viewing ${CATE_NETWORKS[network].label}.`);
    await refresh();
  }));
  $2("lock-minutes").addEventListener("change", (event) => run(event.currentTarget, async () => {
    const minutes = lockMinutes($2("lock-minutes").value);
    await chrome.storage.local.set({ lockMinutes: minutes });
    $2("lock-minutes").value = String(minutes);
    idleLock.configure(minutes);
    notice(`Auto-lock set to ${$2("lock-minutes").selectedOptions[0].textContent.toLowerCase()}.`);
  }));
  $2("open-mode")?.addEventListener("change", (event) => run(event.currentTarget, async () => {
    const mode = $2("open-mode").value;
    if (mode !== "sidepanel" && mode !== "popup") throw new Error("Unknown opening mode.");
    await chrome.storage.local.set({ openMode: mode });
    notice(`Wallet will open in the ${mode === "popup" ? "popup" : "side panel"} next time.`);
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
      const sendNetwork = network, sourceAddress = addresses.cateAddress, secretHex = secrets.cateKey, activeSecrets = secrets;
      const to = $2("cate-send-to").value.trim();
      const amount = cateAtoms($2("cate-send-amount").value.trim());
      if ($2("send-source").value === "shielded") {
        notice("Scanning and generating the Ironwood spend proof. This can take a minute.");
        const state = await syncShielded();
        if (!state || secrets !== activeSecrets || network !== sendNetwork) return;
        const tip = (await gatewayStatus(sendNetwork)).height;
        if (tip - state.height > 2) throw new Error("Ironwood scan is behind the chain. Refresh and try again.");
        const pendingKey = `ironwoodPending_${sendNetwork}`;
        const pending = (await chrome.storage.local.get(pendingKey))[pendingKey];
        if (pending && (tip > pending.expiry_height || !state.notes.some((note) => note.nullifier_hex === pending.nullifier_hex))) {
          await chrome.storage.local.remove(pendingKey);
        }
        const pendingNullifier = pending && tip <= pending.expiry_height ? pending.nullifier_hex : null;
        const candidate = state.notes.filter((note) => note.nullifier_hex !== pendingNullifier && tip - note.received_height + 1 >= 10 && BigInt(note.value) >= BigInt(amount) + 11000n).sort((a, b) => BigInt(a.value) < BigInt(b.value) ? -1 : 1)[0];
        if (!candidate) throw new Error("No confirmed Ironwood note covers this amount plus the fee.");
        const transaction2 = await runIronwood("send", {
          network: sendNetwork,
          shield_seed_hex: activeSecrets.shieldSeed,
          destination: to,
          amount,
          tip_height: tip,
          tree_state_hex: state.tree_hex,
          note: candidate
        });
        if (secrets !== activeSecrets || network !== sendNetwork) return;
        const approved2 = await reviewTransfer({
          amount: formatUnits(amount, 8),
          to,
          networkName: "Catecash " + CATE_NETWORKS[sendNetwork].label,
          fee: formatUnits(transaction2.fee, 8) + " CATE",
          source: "Ironwood shielded account",
          inputs: 1
        });
        if (!approved2) {
          if (secrets === activeSecrets) notice("Catecash transaction canceled.");
          return;
        }
        if (secrets !== activeSecrets || network !== sendNetwork) return;
        const txid2 = await broadcastCate(sendNetwork, transaction2.raw_hex);
        if (secrets !== activeSecrets) return;
        await chrome.storage.local.set({ [pendingKey]: {
          txid: txid2,
          nullifier_hex: candidate.nullifier_hex,
          expiry_height: transaction2.expiry_height
        } });
        $2("cate-send-form").reset();
        navigate("home");
        await refresh();
        notice(`Ironwood send submitted: ${txid2}`);
        return;
      }
      if (/^(?:cate[a-z]*|CATE[A-Z]*)1/.test(to)) throw new Error("Transparent funds can only be sent to a transparent address. Choose Ironwood to send to a shielded recipient.");
      const data = await spendableUtxos(sendNetwork, sourceAddress);
      if (secrets !== activeSecrets || network !== sendNetwork) return;
      const sign = await loadSigner();
      if (secrets !== activeSecrets || network !== sendNetwork) return;
      const transaction = sign({ network: sendNetwork, secret_hex: secretHex, destination: to, amount, tip_height: data.height, utxos: data.utxos });
      const approved = await reviewTransfer({
        amount: formatUnits(amount, 8),
        to,
        networkName: "Catecash " + CATE_NETWORKS[sendNetwork].label,
        fee: formatUnits(transaction.fee, 8) + " CATE",
        inputs: transaction.input_count,
        source: "Ordinary transparent balance"
      });
      if (!approved) {
        if (secrets === activeSecrets) notice("Catecash transaction canceled.");
        return;
      }
      if (secrets !== activeSecrets || network !== sendNetwork) return;
      const txid = await broadcastCate(sendNetwork, transaction.raw_hex);
      if (secrets !== activeSecrets) return;
      $2("cate-send-form").reset();
      navigate("home");
      await refresh();
      notice(`Catecash ${sendNetwork} transaction submitted: ${txid}`);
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
    shieldBackupReady = true;
    chrome.storage.local.set({ shieldBackupReady: true });
    if (secrets?.solanaSeed) {
      solanaBackupReady = true;
      chrome.storage.local.set({ solanaBackupReady: true });
      updateSolanaVisibility();
    }
    $2("shield-copy").disabled = false;
    updateShieldControls();
    notice("Encrypted backup downloaded. Keep its password separately.");
  });
  $2("show-keys").addEventListener("click", (event) => run(event.currentTarget, async () => {
    if (!secrets || !confirm("Reveal private keys on screen? Anyone who sees these can spend your funds.")) return;
    const activeSecrets = secrets, selectedNetwork = network;
    const wif = await cateWif(activeSecrets, selectedNetwork);
    if (secrets !== activeSecrets || network !== selectedNetwork) return;
    $2("keys").textContent = `Catecash ${CATE_NETWORKS[network].label} compressed WIF:
${wif}`;
    $2("keys").hidden = false;
  }));
  (async () => {
    try {
      const saved = await chrome.storage.local.get(["vault", "cateNetwork", "lockMinutes", "openMode", "shieldBackupReady", "solanaEnabled", "solanaBackupReady", "localTradeConfig"]);
      vault = saved.vault ?? null;
      shieldBackupReady = saved.shieldBackupReady === true;
      solanaEnabled = saved.solanaEnabled === true;
      solanaBackupReady = saved.solanaBackupReady === true;
      network = CATE_NETWORKS[saved.cateNetwork] ? saved.cateNetwork : "mainnet";
      const minutes = lockMinutes(saved.lockMinutes);
      $2("lock-minutes").value = String(minutes);
      if ($2("open-mode")) $2("open-mode").value = saved.openMode === "popup" ? "popup" : "sidepanel";
      for (const [id, field] of [["trade-order", "orderAddress"], ["trade-program", "programId"], ["trade-mint", "mint"]]) {
        if (typeof saved.localTradeConfig?.[field] === "string") $2(id).value = saved.localTradeConfig[field];
      }
      $2("trade-solana-network").value = "mainnet";
      updateTradeNetwork();
      idleLock.configure(minutes);
      view(vault ? "locked" : "setup");
    } catch {
      notice("Browser storage is unavailable.", true);
      view("setup");
    }
  })();
})();
