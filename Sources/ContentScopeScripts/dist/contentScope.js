/*! © DuckDuckGo ContentScopeScripts apple https://github.com/duckduckgo/content-scope-scripts/ */
"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __typeError = (msg) => {
    throw TypeError(msg);
  };
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
  var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
  var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
  var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
  var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
  var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
  var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

  // ../node_modules/seedrandom/lib/alea.js
  var require_alea = __commonJS({
    "../node_modules/seedrandom/lib/alea.js"(exports, module) {
      //! Copyright (C) 2010 by Johannes Baagøe <baagoe@baagoe.org>
      //!
      //! Permission is hereby granted, free of charge, to any person obtaining a copy
      //! of this software and associated documentation files (the "Software"), to deal
      //! in the Software without restriction, including without limitation the rights
      //! to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
      //! copies of the Software, and to permit persons to whom the Software is
      //! furnished to do so, subject to the following conditions:
      //!
      //! The above copyright notice and this permission notice shall be included in
      //! all copies or substantial portions of the Software.
      //!
      //! THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
      //! IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
      //! FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
      //! AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
      //! LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
      //! OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
      //! THE SOFTWARE.
      (function(global, module2, define2) {
        function Alea(seed) {
          var me2 = this, mash = Mash();
          me2.next = function() {
            var t = 2091639 * me2.s0 + me2.c * 23283064365386963e-26;
            me2.s0 = me2.s1;
            me2.s1 = me2.s2;
            return me2.s2 = t - (me2.c = t | 0);
          };
          me2.c = 1;
          me2.s0 = mash(" ");
          me2.s1 = mash(" ");
          me2.s2 = mash(" ");
          me2.s0 -= mash(seed);
          if (me2.s0 < 0) {
            me2.s0 += 1;
          }
          me2.s1 -= mash(seed);
          if (me2.s1 < 0) {
            me2.s1 += 1;
          }
          me2.s2 -= mash(seed);
          if (me2.s2 < 0) {
            me2.s2 += 1;
          }
          mash = null;
        }
        function copy2(f, t) {
          t.c = f.c;
          t.s0 = f.s0;
          t.s1 = f.s1;
          t.s2 = f.s2;
          return t;
        }
        function impl(seed, opts) {
          var xg = new Alea(seed), state = opts && opts.state, prng = xg.next;
          prng.int32 = function() {
            return xg.next() * 4294967296 | 0;
          };
          prng.double = function() {
            return prng() + (prng() * 2097152 | 0) * 11102230246251565e-32;
          };
          prng.quick = prng;
          if (state) {
            if (typeof state == "object") copy2(state, xg);
            prng.state = function() {
              return copy2(xg, {});
            };
          }
          return prng;
        }
        function Mash() {
          var n = 4022871197;
          var mash = function(data) {
            data = String(data);
            for (var i = 0; i < data.length; i++) {
              n += data.charCodeAt(i);
              var h = 0.02519603282416938 * n;
              n = h >>> 0;
              h -= n;
              h *= n;
              n = h >>> 0;
              h -= n;
              n += h * 4294967296;
            }
            return (n >>> 0) * 23283064365386963e-26;
          };
          return mash;
        }
        if (module2 && module2.exports) {
          module2.exports = impl;
        } else if (define2 && define2.amd) {
          define2(function() {
            return impl;
          });
        } else {
          this.alea = impl;
        }
      })(
        exports,
        typeof module == "object" && module,
        // present in node.js
        typeof define == "function" && define
        // present with an AMD loader
      );
    }
  });

  // ../node_modules/seedrandom/lib/xor128.js
  var require_xor128 = __commonJS({
    "../node_modules/seedrandom/lib/xor128.js"(exports, module) {
      (function(global, module2, define2) {
        function XorGen(seed) {
          var me2 = this, strseed = "";
          me2.x = 0;
          me2.y = 0;
          me2.z = 0;
          me2.w = 0;
          me2.next = function() {
            var t = me2.x ^ me2.x << 11;
            me2.x = me2.y;
            me2.y = me2.z;
            me2.z = me2.w;
            return me2.w ^= me2.w >>> 19 ^ t ^ t >>> 8;
          };
          if (seed === (seed | 0)) {
            me2.x = seed;
          } else {
            strseed += seed;
          }
          for (var k = 0; k < strseed.length + 64; k++) {
            me2.x ^= strseed.charCodeAt(k) | 0;
            me2.next();
          }
        }
        function copy2(f, t) {
          t.x = f.x;
          t.y = f.y;
          t.z = f.z;
          t.w = f.w;
          return t;
        }
        function impl(seed, opts) {
          var xg = new XorGen(seed), state = opts && opts.state, prng = function() {
            return (xg.next() >>> 0) / 4294967296;
          };
          prng.double = function() {
            do {
              var top = xg.next() >>> 11, bot = (xg.next() >>> 0) / 4294967296, result = (top + bot) / (1 << 21);
            } while (result === 0);
            return result;
          };
          prng.int32 = xg.next;
          prng.quick = prng;
          if (state) {
            if (typeof state == "object") copy2(state, xg);
            prng.state = function() {
              return copy2(xg, {});
            };
          }
          return prng;
        }
        if (module2 && module2.exports) {
          module2.exports = impl;
        } else if (define2 && define2.amd) {
          define2(function() {
            return impl;
          });
        } else {
          this.xor128 = impl;
        }
      })(
        exports,
        typeof module == "object" && module,
        // present in node.js
        typeof define == "function" && define
        // present with an AMD loader
      );
    }
  });

  // ../node_modules/seedrandom/lib/xorwow.js
  var require_xorwow = __commonJS({
    "../node_modules/seedrandom/lib/xorwow.js"(exports, module) {
      (function(global, module2, define2) {
        function XorGen(seed) {
          var me2 = this, strseed = "";
          me2.next = function() {
            var t = me2.x ^ me2.x >>> 2;
            me2.x = me2.y;
            me2.y = me2.z;
            me2.z = me2.w;
            me2.w = me2.v;
            return (me2.d = me2.d + 362437 | 0) + (me2.v = me2.v ^ me2.v << 4 ^ (t ^ t << 1)) | 0;
          };
          me2.x = 0;
          me2.y = 0;
          me2.z = 0;
          me2.w = 0;
          me2.v = 0;
          if (seed === (seed | 0)) {
            me2.x = seed;
          } else {
            strseed += seed;
          }
          for (var k = 0; k < strseed.length + 64; k++) {
            me2.x ^= strseed.charCodeAt(k) | 0;
            if (k == strseed.length) {
              me2.d = me2.x << 10 ^ me2.x >>> 4;
            }
            me2.next();
          }
        }
        function copy2(f, t) {
          t.x = f.x;
          t.y = f.y;
          t.z = f.z;
          t.w = f.w;
          t.v = f.v;
          t.d = f.d;
          return t;
        }
        function impl(seed, opts) {
          var xg = new XorGen(seed), state = opts && opts.state, prng = function() {
            return (xg.next() >>> 0) / 4294967296;
          };
          prng.double = function() {
            do {
              var top = xg.next() >>> 11, bot = (xg.next() >>> 0) / 4294967296, result = (top + bot) / (1 << 21);
            } while (result === 0);
            return result;
          };
          prng.int32 = xg.next;
          prng.quick = prng;
          if (state) {
            if (typeof state == "object") copy2(state, xg);
            prng.state = function() {
              return copy2(xg, {});
            };
          }
          return prng;
        }
        if (module2 && module2.exports) {
          module2.exports = impl;
        } else if (define2 && define2.amd) {
          define2(function() {
            return impl;
          });
        } else {
          this.xorwow = impl;
        }
      })(
        exports,
        typeof module == "object" && module,
        // present in node.js
        typeof define == "function" && define
        // present with an AMD loader
      );
    }
  });

  // ../node_modules/seedrandom/lib/xorshift7.js
  var require_xorshift7 = __commonJS({
    "../node_modules/seedrandom/lib/xorshift7.js"(exports, module) {
      (function(global, module2, define2) {
        function XorGen(seed) {
          var me2 = this;
          me2.next = function() {
            var X = me2.x, i = me2.i, t, v2, w2;
            t = X[i];
            t ^= t >>> 7;
            v2 = t ^ t << 24;
            t = X[i + 1 & 7];
            v2 ^= t ^ t >>> 10;
            t = X[i + 3 & 7];
            v2 ^= t ^ t >>> 3;
            t = X[i + 4 & 7];
            v2 ^= t ^ t << 7;
            t = X[i + 7 & 7];
            t = t ^ t << 13;
            v2 ^= t ^ t << 9;
            X[i] = v2;
            me2.i = i + 1 & 7;
            return v2;
          };
          function init2(me3, seed2) {
            var j2, w2, X = [];
            if (seed2 === (seed2 | 0)) {
              w2 = X[0] = seed2;
            } else {
              seed2 = "" + seed2;
              for (j2 = 0; j2 < seed2.length; ++j2) {
                X[j2 & 7] = X[j2 & 7] << 15 ^ seed2.charCodeAt(j2) + X[j2 + 1 & 7] << 13;
              }
            }
            while (X.length < 8) X.push(0);
            for (j2 = 0; j2 < 8 && X[j2] === 0; ++j2) ;
            if (j2 == 8) w2 = X[7] = -1;
            else w2 = X[j2];
            me3.x = X;
            me3.i = 0;
            for (j2 = 256; j2 > 0; --j2) {
              me3.next();
            }
          }
          init2(me2, seed);
        }
        function copy2(f, t) {
          t.x = f.x.slice();
          t.i = f.i;
          return t;
        }
        function impl(seed, opts) {
          if (seed == null) seed = +/* @__PURE__ */ new Date();
          var xg = new XorGen(seed), state = opts && opts.state, prng = function() {
            return (xg.next() >>> 0) / 4294967296;
          };
          prng.double = function() {
            do {
              var top = xg.next() >>> 11, bot = (xg.next() >>> 0) / 4294967296, result = (top + bot) / (1 << 21);
            } while (result === 0);
            return result;
          };
          prng.int32 = xg.next;
          prng.quick = prng;
          if (state) {
            if (state.x) copy2(state, xg);
            prng.state = function() {
              return copy2(xg, {});
            };
          }
          return prng;
        }
        if (module2 && module2.exports) {
          module2.exports = impl;
        } else if (define2 && define2.amd) {
          define2(function() {
            return impl;
          });
        } else {
          this.xorshift7 = impl;
        }
      })(
        exports,
        typeof module == "object" && module,
        // present in node.js
        typeof define == "function" && define
        // present with an AMD loader
      );
    }
  });

  // ../node_modules/seedrandom/lib/xor4096.js
  var require_xor4096 = __commonJS({
    "../node_modules/seedrandom/lib/xor4096.js"(exports, module) {
      (function(global, module2, define2) {
        function XorGen(seed) {
          var me2 = this;
          me2.next = function() {
            var w2 = me2.w, X = me2.X, i = me2.i, t, v2;
            me2.w = w2 = w2 + 1640531527 | 0;
            v2 = X[i + 34 & 127];
            t = X[i = i + 1 & 127];
            v2 ^= v2 << 13;
            t ^= t << 17;
            v2 ^= v2 >>> 15;
            t ^= t >>> 12;
            v2 = X[i] = v2 ^ t;
            me2.i = i;
            return v2 + (w2 ^ w2 >>> 16) | 0;
          };
          function init2(me3, seed2) {
            var t, v2, i, j2, w2, X = [], limit = 128;
            if (seed2 === (seed2 | 0)) {
              v2 = seed2;
              seed2 = null;
            } else {
              seed2 = seed2 + "\0";
              v2 = 0;
              limit = Math.max(limit, seed2.length);
            }
            for (i = 0, j2 = -32; j2 < limit; ++j2) {
              if (seed2) v2 ^= seed2.charCodeAt((j2 + 32) % seed2.length);
              if (j2 === 0) w2 = v2;
              v2 ^= v2 << 10;
              v2 ^= v2 >>> 15;
              v2 ^= v2 << 4;
              v2 ^= v2 >>> 13;
              if (j2 >= 0) {
                w2 = w2 + 1640531527 | 0;
                t = X[j2 & 127] ^= v2 + w2;
                i = 0 == t ? i + 1 : 0;
              }
            }
            if (i >= 128) {
              X[(seed2 && seed2.length || 0) & 127] = -1;
            }
            i = 127;
            for (j2 = 4 * 128; j2 > 0; --j2) {
              v2 = X[i + 34 & 127];
              t = X[i = i + 1 & 127];
              v2 ^= v2 << 13;
              t ^= t << 17;
              v2 ^= v2 >>> 15;
              t ^= t >>> 12;
              X[i] = v2 ^ t;
            }
            me3.w = w2;
            me3.X = X;
            me3.i = i;
          }
          init2(me2, seed);
        }
        function copy2(f, t) {
          t.i = f.i;
          t.w = f.w;
          t.X = f.X.slice();
          return t;
        }
        ;
        function impl(seed, opts) {
          if (seed == null) seed = +/* @__PURE__ */ new Date();
          var xg = new XorGen(seed), state = opts && opts.state, prng = function() {
            return (xg.next() >>> 0) / 4294967296;
          };
          prng.double = function() {
            do {
              var top = xg.next() >>> 11, bot = (xg.next() >>> 0) / 4294967296, result = (top + bot) / (1 << 21);
            } while (result === 0);
            return result;
          };
          prng.int32 = xg.next;
          prng.quick = prng;
          if (state) {
            if (state.X) copy2(state, xg);
            prng.state = function() {
              return copy2(xg, {});
            };
          }
          return prng;
        }
        if (module2 && module2.exports) {
          module2.exports = impl;
        } else if (define2 && define2.amd) {
          define2(function() {
            return impl;
          });
        } else {
          this.xor4096 = impl;
        }
      })(
        exports,
        // window object or global
        typeof module == "object" && module,
        // present in node.js
        typeof define == "function" && define
        // present with an AMD loader
      );
    }
  });

  // ../node_modules/seedrandom/lib/tychei.js
  var require_tychei = __commonJS({
    "../node_modules/seedrandom/lib/tychei.js"(exports, module) {
      (function(global, module2, define2) {
        function XorGen(seed) {
          var me2 = this, strseed = "";
          me2.next = function() {
            var b2 = me2.b, c = me2.c, d = me2.d, a2 = me2.a;
            b2 = b2 << 25 ^ b2 >>> 7 ^ c;
            c = c - d | 0;
            d = d << 24 ^ d >>> 8 ^ a2;
            a2 = a2 - b2 | 0;
            me2.b = b2 = b2 << 20 ^ b2 >>> 12 ^ c;
            me2.c = c = c - d | 0;
            me2.d = d << 16 ^ c >>> 16 ^ a2;
            return me2.a = a2 - b2 | 0;
          };
          me2.a = 0;
          me2.b = 0;
          me2.c = 2654435769 | 0;
          me2.d = 1367130551;
          if (seed === Math.floor(seed)) {
            me2.a = seed / 4294967296 | 0;
            me2.b = seed | 0;
          } else {
            strseed += seed;
          }
          for (var k = 0; k < strseed.length + 20; k++) {
            me2.b ^= strseed.charCodeAt(k) | 0;
            me2.next();
          }
        }
        function copy2(f, t) {
          t.a = f.a;
          t.b = f.b;
          t.c = f.c;
          t.d = f.d;
          return t;
        }
        ;
        function impl(seed, opts) {
          var xg = new XorGen(seed), state = opts && opts.state, prng = function() {
            return (xg.next() >>> 0) / 4294967296;
          };
          prng.double = function() {
            do {
              var top = xg.next() >>> 11, bot = (xg.next() >>> 0) / 4294967296, result = (top + bot) / (1 << 21);
            } while (result === 0);
            return result;
          };
          prng.int32 = xg.next;
          prng.quick = prng;
          if (state) {
            if (typeof state == "object") copy2(state, xg);
            prng.state = function() {
              return copy2(xg, {});
            };
          }
          return prng;
        }
        if (module2 && module2.exports) {
          module2.exports = impl;
        } else if (define2 && define2.amd) {
          define2(function() {
            return impl;
          });
        } else {
          this.tychei = impl;
        }
      })(
        exports,
        typeof module == "object" && module,
        // present in node.js
        typeof define == "function" && define
        // present with an AMD loader
      );
    }
  });

  // (disabled):crypto
  var require_crypto = __commonJS({
    "(disabled):crypto"() {
    }
  });

  // ../node_modules/seedrandom/seedrandom.js
  var require_seedrandom = __commonJS({
    "../node_modules/seedrandom/seedrandom.js"(exports, module) {
      /*!
      Copyright 2019 David Bau.
      
      Permission is hereby granted, free of charge, to any person obtaining
      a copy of this software and associated documentation files (the
      "Software"), to deal in the Software without restriction, including
      without limitation the rights to use, copy, modify, merge, publish,
      distribute, sublicense, and/or sell copies of the Software, and to
      permit persons to whom the Software is furnished to do so, subject to
      the following conditions:
      
      The above copyright notice and this permission notice shall be
      included in all copies or substantial portions of the Software.
      
      THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
      EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
      MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
      IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
      CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
      TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
      SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
      
      */
      (function(global, pool, math) {
        var width = 256, chunks = 6, digits = 52, rngname = "random", startdenom = math.pow(width, chunks), significance = math.pow(2, digits), overflow = significance * 2, mask = width - 1, nodecrypto;
        function seedrandom(seed, options, callback) {
          var key = [];
          options = options == true ? { entropy: true } : options || {};
          var shortseed = mixkey(flatten(
            options.entropy ? [seed, tostring(pool)] : seed == null ? autoseed() : seed,
            3
          ), key);
          var arc4 = new ARC4(key);
          var prng = function() {
            var n = arc4.g(chunks), d = startdenom, x2 = 0;
            while (n < significance) {
              n = (n + x2) * width;
              d *= width;
              x2 = arc4.g(1);
            }
            while (n >= overflow) {
              n /= 2;
              d /= 2;
              x2 >>>= 1;
            }
            return (n + x2) / d;
          };
          prng.int32 = function() {
            return arc4.g(4) | 0;
          };
          prng.quick = function() {
            return arc4.g(4) / 4294967296;
          };
          prng.double = prng;
          mixkey(tostring(arc4.S), pool);
          return (options.pass || callback || function(prng2, seed2, is_math_call, state) {
            if (state) {
              if (state.S) {
                copy2(state, arc4);
              }
              prng2.state = function() {
                return copy2(arc4, {});
              };
            }
            if (is_math_call) {
              math[rngname] = prng2;
              return seed2;
            } else return prng2;
          })(
            prng,
            shortseed,
            "global" in options ? options.global : this == math,
            options.state
          );
        }
        function ARC4(key) {
          var t, keylen = key.length, me2 = this, i = 0, j2 = me2.i = me2.j = 0, s = me2.S = [];
          if (!keylen) {
            key = [keylen++];
          }
          while (i < width) {
            s[i] = i++;
          }
          for (i = 0; i < width; i++) {
            s[i] = s[j2 = mask & j2 + key[i % keylen] + (t = s[i])];
            s[j2] = t;
          }
          (me2.g = function(count) {
            var t2, r = 0, i2 = me2.i, j3 = me2.j, s2 = me2.S;
            while (count--) {
              t2 = s2[i2 = mask & i2 + 1];
              r = r * width + s2[mask & (s2[i2] = s2[j3 = mask & j3 + t2]) + (s2[j3] = t2)];
            }
            me2.i = i2;
            me2.j = j3;
            return r;
          })(width);
        }
        function copy2(f, t) {
          t.i = f.i;
          t.j = f.j;
          t.S = f.S.slice();
          return t;
        }
        ;
        function flatten(obj, depth) {
          var result = [], typ = typeof obj, prop;
          if (depth && typ == "object") {
            for (prop in obj) {
              try {
                result.push(flatten(obj[prop], depth - 1));
              } catch (e) {
              }
            }
          }
          return result.length ? result : typ == "string" ? obj : obj + "\0";
        }
        function mixkey(seed, key) {
          var stringseed = seed + "", smear, j2 = 0;
          while (j2 < stringseed.length) {
            key[mask & j2] = mask & (smear ^= key[mask & j2] * 19) + stringseed.charCodeAt(j2++);
          }
          return tostring(key);
        }
        function autoseed() {
          try {
            var out;
            if (nodecrypto && (out = nodecrypto.randomBytes)) {
              out = out(width);
            } else {
              out = new Uint8Array(width);
              (global.crypto || global.msCrypto).getRandomValues(out);
            }
            return tostring(out);
          } catch (e) {
            var browser = global.navigator, plugins = browser && browser.plugins;
            return [+/* @__PURE__ */ new Date(), global, plugins, global.screen, tostring(pool)];
          }
        }
        function tostring(a2) {
          return String.fromCharCode.apply(0, a2);
        }
        mixkey(math.random(), pool);
        if (typeof module == "object" && module.exports) {
          module.exports = seedrandom;
          try {
            nodecrypto = require_crypto();
          } catch (ex) {
          }
        } else if (typeof define == "function" && define.amd) {
          define(function() {
            return seedrandom;
          });
        } else {
          math["seed" + rngname] = seedrandom;
        }
      })(
        // global: `self` in browsers (including strict mode and web workers),
        // otherwise `this` in Node and other environments
        typeof self !== "undefined" ? self : exports,
        [],
        // pool: entropy pool starts empty
        Math
        // math: package containing random, pow, and seedrandom
      );
    }
  });

  // ../node_modules/seedrandom/index.js
  var require_seedrandom2 = __commonJS({
    "../node_modules/seedrandom/index.js"(exports, module) {
      var alea = require_alea();
      var xor128 = require_xor128();
      var xorwow = require_xorwow();
      var xorshift7 = require_xorshift7();
      var xor4096 = require_xor4096();
      var tychei = require_tychei();
      var sr = require_seedrandom();
      sr.alea = alea;
      sr.xor128 = xor128;
      sr.xorwow = xorwow;
      sr.xorshift7 = xorshift7;
      sr.xor4096 = xor4096;
      sr.tychei = tychei;
      module.exports = sr;
    }
  });

  // src/captured-globals.js
  var Set2 = globalThis.Set;
  var Reflect2 = globalThis.Reflect;
  var customElementsGet = globalThis.customElements?.get.bind(globalThis.customElements);
  var customElementsDefine = globalThis.customElements?.define.bind(globalThis.customElements);
  var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  var getOwnPropertyDescriptors = Object.getOwnPropertyDescriptors;
  var getPrototypeOf = Object.getPrototypeOf;
  var isArray = Array.isArray;
  var numberIsFinite = Number.isFinite;
  var numberIsNaN = Number.isNaN;
  var toString = Object.prototype.toString;
  var objectKeys = Object.keys;
  var objectEntries = Object.entries;
  var objectFromEntries = Object.fromEntries;
  var objectDefineProperty = Object.defineProperty;
  var URL2 = globalThis.URL;
  var Proxy2 = globalThis.Proxy;
  var functionToString = Function.prototype.toString;
  var TypeError2 = globalThis.TypeError;
  var Symbol2 = globalThis.Symbol;
  var hasOwnProperty = Object.prototype.hasOwnProperty;
  var dispatchEvent2 = globalThis.dispatchEvent?.bind(globalThis);
  var performanceNow = globalThis.performance?.now?.bind(globalThis.performance) ?? Date.now;
  var addEventListener = globalThis.addEventListener?.bind(globalThis);
  var removeEventListener = globalThis.removeEventListener?.bind(globalThis);
  var CustomEvent2 = globalThis.CustomEvent;
  var NodePrototype = globalThis.Node?.prototype;
  var Promise2 = globalThis.Promise;
  var String2 = globalThis.String;
  var Map2 = globalThis.Map;
  var Error2 = globalThis.Error;
  var randomUUID = globalThis.crypto?.randomUUID?.bind(globalThis.crypto);
  var console2 = globalThis.console;
  var consoleLog = console2.log.bind(console2);
  var consoleWarn = console2.warn.bind(console2);
  var consoleError = console2.error.bind(console2);
  var TextEncoder = globalThis.TextEncoder;
  var TextDecoder = globalThis.TextDecoder;
  var Uint8Array2 = globalThis.Uint8Array;
  var Uint16Array = globalThis.Uint16Array;
  var Uint32Array2 = globalThis.Uint32Array;
  var JSONstringify = JSON.stringify;
  var JSONparse = JSON.parse;
  var atob = globalThis.atob?.bind(globalThis);
  var DOMException2 = globalThis.DOMException;
  var charCodeAt = globalThis.String.prototype.charCodeAt;
  var ReflectDeleteProperty = Reflect2.deleteProperty.bind(Reflect2);
  var ReflectApply = Reflect2.apply.bind(Reflect2);
  var ReflectGet = Reflect2.get.bind(Reflect2);
  var getRandomValues = globalThis.crypto?.getRandomValues?.bind(globalThis.crypto);
  var generateKey = globalThis.crypto?.subtle?.generateKey?.bind(globalThis.crypto?.subtle);
  var exportKey = globalThis.crypto?.subtle?.exportKey?.bind(globalThis.crypto?.subtle);
  var importKey = globalThis.crypto?.subtle?.importKey?.bind(globalThis.crypto?.subtle);
  var encrypt = globalThis.crypto?.subtle?.encrypt?.bind(globalThis.crypto?.subtle);
  var decrypt = globalThis.crypto?.subtle?.decrypt?.bind(globalThis.crypto?.subtle);
  var NO_ARGS = [];
  function captureGetter(prototype, name) {
    const getter = prototype && getOwnPropertyDescriptor(prototype, name)?.get;
    if (!getter) return (target) => target[name];
    return (target) => ReflectApply(getter, target, NO_ARGS);
  }

  // src/features.js
  var baseFeatures = (
    /** @type {FeatureName[]} */
    [
      "fingerprintingAudio",
      "fingerprintingBattery",
      "fingerprintingCanvas",
      "googleRejected",
      "gpc",
      "fingerprintingHardware",
      "referrer",
      "fingerprintingScreenSize",
      "fingerprintingTemporaryStorage",
      "navigatorInterface",
      "elementHiding",
      "exceptionHandler",
      "apiManipulation"
    ]
  );
  var otherFeatures = (
    /** @type {FeatureName[]} */
    [
      "clickToLoad",
      "contextMenu",
      "cookie",
      "messageBridge",
      "duckPlayer",
      "duckPlayerNative",
      "duckAiDataClearing",
      "duckAiChatHistory",
      "harmfulApis",
      "webCompat",
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "windowsPermissionUsage",
      "uaChBrands",
      "brokerProtection",
      "performanceMetrics",
      "breakageReporting",
      "autofillImport",
      "favicon",
      "webTelemetry",
      "pageContext",
      "print",
      "pageObserver",
      "hover",
      "browserUiLock",
      "trackerProtection",
      "tabSuspension",
      "autofillPasskeys",
      "textSelection",
      "chromeWebstorePatching",
      "selectionTools",
      "segmentSkip",
      "pageTranslation"
    ]
  );
  var featureConfigDependencies = {
    trackerProtection: ["contentBlocking", "trackerAllowlist", "clickToLoad"],
    breakageReporting: ["webInterferenceDetection"],
    cookie: ["adClickAttribution"],
    segmentSkip: ["webInterferenceDetection"]
  };
  var platformSupport = {
    apple: [
      "webDetectionMainWorld",
      "webCompat",
      "duckPlayerNative",
      ...baseFeatures,
      "pageContext",
      "print",
      "trackerProtection",
      "textSelection"
    ],
    "apple-isolated": [
      "webDetection",
      "contextMenu",
      "duckPlayer",
      "duckPlayerNative",
      "breakageReporting",
      "performanceMetrics",
      "clickToLoad",
      "messageBridge",
      "favicon",
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "webTelemetry",
      "pageObserver",
      "hover",
      "tabSuspension",
      "chromeWebstorePatching",
      "browserUiLock",
      "segmentSkip",
      "selectionTools"
    ],
    "apple-broker-protection": ["brokerProtection"],
    "apple-ai-clear": ["duckAiDataClearing"],
    // Its own bundle: native injects it only when the user translates a page.
    "apple-page-translation": ["pageTranslation"],
    "apple-ai-history": ["duckAiChatHistory"],
    android: [
      "webDetection",
      ...baseFeatures,
      "webCompat",
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "breakageReporting",
      "duckPlayer",
      "messageBridge",
      "pageContext",
      "browserUiLock",
      "segmentSkip"
    ],
    "android-broker-protection": ["brokerProtection"],
    "android-ai-clear": ["duckAiDataClearing"],
    "android-page-translation": ["pageTranslation"],
    "android-ai-history": ["duckAiChatHistory"],
    "android-autofill-import": ["autofillImport"],
    "android-adsjs": [
      "webDetection",
      "apiManipulation",
      "webCompat",
      "fingerprintingHardware",
      "fingerprintingScreenSize",
      "fingerprintingTemporaryStorage",
      "fingerprintingAudio",
      "fingerprintingBattery",
      "gpc",
      "webEvents",
      "breakageReporting"
    ],
    windows: [
      "cookie",
      "webDetection",
      ...baseFeatures,
      "webEvents",
      "webInterferenceDetection",
      "detectorPerf",
      "webTelemetry",
      "windowsPermissionUsage",
      "uaChBrands",
      "duckPlayer",
      "brokerProtection",
      "breakageReporting",
      "messageBridge",
      "webCompat",
      "pageContext",
      "duckAiDataClearing",
      "performanceMetrics",
      "duckAiChatHistory",
      "autofillPasskeys",
      "chromeWebstorePatching",
      "selectionTools",
      "segmentSkip"
    ],
    firefox: ["cookie", "webDetection", ...baseFeatures, "clickToLoad", "webEvents", "webInterferenceDetection", "breakageReporting"],
    chrome: ["cookie", "webDetection", ...baseFeatures, "clickToLoad", "webEvents", "webInterferenceDetection", "breakageReporting"],
    "chrome-mv3": ["cookie", "webDetection", ...baseFeatures, "clickToLoad", "webEvents", "webInterferenceDetection", "breakageReporting"],
    integration: ["webDetection", ...baseFeatures, ...otherFeatures]
  };

  // src/utils.js
  var globalObj = typeof window === "undefined" ? globalThis : window;
  var Error3 = globalObj.Error;
  var messageSecret;
  var isAppleSiliconCache = null;
  var OriginalCustomEvent = typeof CustomEvent === "undefined" ? null : CustomEvent;
  var originalWindowDispatchEvent = typeof window === "undefined" ? null : window.dispatchEvent.bind(window);
  function registerMessageSecret(secret) {
    messageSecret = secret;
  }
  function getInjectionElement() {
    return document.head || document.documentElement;
  }
  function createStyleElement(css) {
    const style = document.createElement("style");
    style.innerText = css;
    return style;
  }
  function injectGlobalStyles(css) {
    const style = createStyleElement(css);
    getInjectionElement().appendChild(style);
  }
  function getGlobal() {
    return globalObj;
  }
  function nextRandom(v2) {
    return Math.abs(v2 >> 1 | (v2 << 62 ^ v2 << 61) & ~(~0 << 63) << 62);
  }
  var exemptionLists = {};
  function shouldExemptUrl(type, url) {
    const list = exemptionLists[type];
    if (!list) return false;
    for (const regex of list) {
      if (regex.test(url)) {
        return true;
      }
    }
    return false;
  }
  var debug = false;
  function initStringExemptionLists(args) {
    const { stringExemptionLists } = args;
    debug = args.debug || false;
    for (const type in stringExemptionLists) {
      exemptionLists[type] = [];
      const exemptions = stringExemptionLists[type];
      if (!exemptions) continue;
      for (const stringExemption of exemptions) {
        exemptionLists[type].push(new RegExp(stringExemption));
      }
    }
  }
  function isBeingFramed() {
    if (globalThis.location && "ancestorOrigins" in globalThis.location) {
      return globalThis.location.ancestorOrigins.length > 0;
    }
    return globalThis.top !== globalThis.window;
  }
  function getTabUrl() {
    let framingURLString = null;
    try {
      framingURLString = globalThis.top.location.href;
    } catch {
      framingURLString = getTopLevelOriginFromFrameAncestors() ?? globalThis.document.referrer;
    }
    let framingURL;
    try {
      framingURL = new URL(framingURLString);
    } catch {
      framingURL = null;
    }
    return framingURL;
  }
  function getTopLevelOriginFromFrameAncestors() {
    if ("ancestorOrigins" in globalThis.location && globalThis.location.ancestorOrigins.length) {
      return globalThis.location.ancestorOrigins.item(globalThis.location.ancestorOrigins.length - 1);
    }
    return null;
  }
  function getTabHostname() {
    const topURLString = getTabUrl()?.hostname;
    return topURLString || null;
  }
  function matchHostname(hostname, exceptionDomain) {
    return hostname === exceptionDomain || hostname.endsWith(`.${exceptionDomain}`);
  }
  var lineTest = /(\()?(https?:[^)]+):[0-9]+:[0-9]+(\))?/;
  function getStackTraceUrls(stack) {
    const urls = new Set2();
    if (!stack) return urls;
    try {
      const errorLines = stack.split("\n");
      for (const line of errorLines) {
        const res = line.match(lineTest);
        if (res && res[2]) {
          urls.add(new URL(res[2], location.href));
        }
      }
    } catch (e) {
    }
    return urls;
  }
  function getStackTraceOrigins(stack) {
    const urls = getStackTraceUrls(stack);
    const origins = new Set2();
    for (const url of urls) {
      origins.add(url.hostname);
    }
    return origins;
  }
  function shouldExemptMethod(type) {
    const typeExemptions = exemptionLists[type];
    if (!typeExemptions || typeExemptions.length === 0) {
      return false;
    }
    const stack = getStack();
    if (!stack) return false;
    const errorFiles = getStackTraceUrls(stack);
    for (const path of errorFiles) {
      if (shouldExemptUrl(type, path.href)) {
        return true;
      }
    }
    return false;
  }
  function iterateDataKey(key, callback) {
    let item = key.charCodeAt(0);
    for (let i = 0; i < key.length; i++) {
      let byte = key.charCodeAt(i);
      for (let j2 = 8; j2 >= 0; j2--) {
        const res = callback(item, byte);
        if (res === null) {
          return;
        }
        item = nextRandom(item);
        byte = byte >> 1;
      }
    }
  }
  function isFeatureBroken(args, feature) {
    const isFeatureEnabled = args.site.enabledFeatures?.includes(feature) ?? false;
    if (isPlatformSpecificFeature(feature)) {
      return !isFeatureEnabled;
    }
    return args.site.isBroken || args.site.allowlisted || !isFeatureEnabled;
  }
  function camelcase(dashCaseText) {
    return dashCaseText.replace(/-(.)/g, (_2, letter) => {
      return letter.toUpperCase();
    });
  }
  function isAppleSilicon() {
    if (isAppleSiliconCache !== null) {
      return isAppleSiliconCache;
    }
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl");
    const compressedTextureValue = gl?.getSupportedExtensions()?.indexOf("WEBGL_compressed_texture_etc");
    isAppleSiliconCache = typeof compressedTextureValue === "number" && compressedTextureValue !== -1;
    return isAppleSiliconCache;
  }
  function processAttrByCriteria(configSetting) {
    let bestOption;
    for (const item of configSetting) {
      if (item.criteria) {
        if (item.criteria.arch === "AppleSilicon" && isAppleSilicon()) {
          bestOption = item;
          break;
        }
      } else {
        bestOption = item;
      }
    }
    return bestOption;
  }
  var functionMap = {
    /** Useful for debugging APIs in the wild, shouldn't be used */
    debug: (...args) => {
      console.log("debugger", ...args);
      debugger;
    },
    noop: () => {
    }
  };
  function processAttr(configSetting, defaultValue) {
    if (typeof defaultValue === "number" && isNaN(defaultValue)) {
      defaultValue = void 0;
    }
    if (configSetting === void 0) {
      return defaultValue;
    }
    const configSettingType = typeof configSetting;
    switch (configSettingType) {
      case "object":
        if (Array.isArray(configSetting)) {
          const selectedSetting = processAttrByCriteria(configSetting);
          if (selectedSetting === void 0) {
            return defaultValue;
          }
          return processAttr(selectedSetting, defaultValue);
        }
        if (!configSetting.type) {
          return defaultValue;
        }
        if (configSetting.type === "function") {
          if (configSetting.functionName && functionMap[configSetting.functionName]) {
            return functionMap[configSetting.functionName];
          }
          if (configSetting.functionValue) {
            const functionValue = configSetting.functionValue;
            return () => processAttr(functionValue, void 0);
          }
        }
        if (configSetting.type === "undefined") {
          return void 0;
        }
        if (configSetting.async) {
          return DDGPromise.resolve(configSetting.value);
        }
        return configSetting.value;
      default:
        return defaultValue;
    }
  }
  function getStack() {
    return new Error3().stack;
  }
  function debugSerialize(argsArray) {
    const maxSerializedSize = 1e3;
    const serializedArgs = argsArray.map((arg) => {
      try {
        const serializableOut = JSON.stringify(arg);
        if (serializableOut.length > maxSerializedSize) {
          return `<truncated, length: ${serializableOut.length}, value: ${serializableOut.substring(0, maxSerializedSize)}...>`;
        }
        return serializableOut;
      } catch (e) {
        return "<unserializable>";
      }
    });
    return JSON.stringify(serializedArgs);
  }
  var DDGProxy = class {
    /**
     * @param {import('./content-feature').default} feature
     * @param {P} objectScope
     * @param {K} property
     * @param {ProxyObject<P, K>} proxyObject
     */
    constructor(feature, objectScope, property, proxyObject) {
      this.objectScope = objectScope;
      this.property = property;
      this.feature = feature;
      this.featureName = feature.name;
      this.camelFeatureName = camelcase(this.featureName);
      const outputHandler = (...args) => {
        this.feature.addDebugFlag();
        const isExempt = shouldExemptMethod(this.camelFeatureName);
        if (debug) {
          postDebugMessage(this.camelFeatureName, {
            isProxy: true,
            action: isExempt ? "ignore" : "restrict",
            kind: this.property,
            documentUrl: document.location.href,
            stack: getStack(),
            args: debugSerialize(args[2])
          });
        }
        if (isExempt) {
          return DDGReflect.apply(args[0], args[1], args[2]);
        }
        return proxyObject.apply(...args);
      };
      const getMethod = (target, prop, receiver) => {
        this.feature.addDebugFlag();
        if (prop === "toString") {
          const method = Reflect.get(target, prop, receiver).bind(target);
          Object.defineProperty(method, "toString", {
            value: String.toString.bind(String.toString),
            enumerable: false
          });
          return method;
        }
        return DDGReflect.get(target, prop, receiver);
      };
      this._native = objectScope[property];
      const handler = {};
      handler.apply = outputHandler;
      handler.get = getMethod;
      this.internal = new globalObj.Proxy(objectScope[property], handler);
    }
    // Actually apply the proxy to the native property
    overload() {
      Reflect.set(this.objectScope, this.property, this.internal);
    }
    overloadDescriptor() {
      this.feature.defineProperty(this.objectScope, this.property, {
        value: this.internal,
        writable: true,
        enumerable: true,
        configurable: true
      });
    }
  };
  var maxCounter = /* @__PURE__ */ new Map();
  function numberOfTimesDebugged(feature) {
    const current = maxCounter.get(feature) ?? 0;
    maxCounter.set(feature, current + 1);
    return current + 1;
  }
  var DEBUG_MAX_TIMES = 5e3;
  function postDebugMessage(feature, message, allowNonDebug = false) {
    if (!debug && !allowNonDebug) {
      return;
    }
    if (numberOfTimesDebugged(feature) > DEBUG_MAX_TIMES) {
      return;
    }
    if (message.stack) {
      const scriptOrigins = [...getStackTraceOrigins(message.stack)];
      message.scriptOrigins = scriptOrigins;
    }
    globalObj.postMessage({
      action: feature,
      message
    });
  }
  var DDGPromise = globalObj.Promise;
  var DDGReflect = globalObj.Reflect;
  function isUnprotectedDomain(topLevelHostname, featureList) {
    let unprotectedDomain = false;
    if (!topLevelHostname) {
      return false;
    }
    const domainParts = topLevelHostname.split(".");
    if (domainParts.length === 1) {
      return featureList.some((entry) => entry.domain === topLevelHostname);
    }
    while (domainParts.length > 1 && !unprotectedDomain) {
      const partialDomain = domainParts.join(".");
      unprotectedDomain = featureList.filter((domain) => domain.domain === partialDomain).length > 0;
      domainParts.shift();
    }
    return unprotectedDomain;
  }
  function computeLimitedSiteObject() {
    const tabURL = getTabUrl();
    return {
      domain: tabURL?.hostname || null,
      url: tabURL?.href || null
    };
  }
  function getPlatformVersion(preferences) {
    if (preferences.platform?.version !== void 0 && preferences.platform?.version !== "") {
      return preferences.platform.version;
    }
    if (preferences.versionNumber) {
      return preferences.versionNumber;
    }
    if (preferences.versionString) {
      return preferences.versionString;
    }
    return void 0;
  }
  function parseVersionString(versionString) {
    return versionString.split(".").map(Number);
  }
  function satisfiesMinVersion(minVersionString, applicationVersionString) {
    const minVersions = parseVersionString(minVersionString);
    const currentVersions = parseVersionString(applicationVersionString);
    const maxLength = Math.max(minVersions.length, currentVersions.length);
    for (let i = 0; i < maxLength; i++) {
      const minNumberPart = minVersions[i] || 0;
      const currentVersionPart = currentVersions[i] || 0;
      if (currentVersionPart > minNumberPart) {
        return true;
      }
      if (currentVersionPart < minNumberPart) {
        return false;
      }
    }
    return true;
  }
  function isSupportedVersion(minSupportedVersion, currentVersion) {
    if (typeof currentVersion === "string" && typeof minSupportedVersion === "string") {
      if (satisfiesMinVersion(minSupportedVersion, currentVersion)) {
        return true;
      }
    } else if (typeof currentVersion === "number" && typeof minSupportedVersion === "number") {
      if (minSupportedVersion <= currentVersion) {
        return true;
      }
    }
    return false;
  }
  function isMaxSupportedVersion(maxSupportedVersion, currentVersion) {
    if (typeof currentVersion === "string" && typeof maxSupportedVersion === "string") {
      if (satisfiesMinVersion(currentVersion, maxSupportedVersion)) {
        return true;
      }
    } else if (typeof currentVersion === "number" && typeof maxSupportedVersion === "number") {
      if (maxSupportedVersion >= currentVersion) {
        return true;
      }
    }
    return false;
  }
  function processConfig(data, userList, preferences, platformSpecificFeatures2 = [], injectName = "apple") {
    const bundledFeatureNames = injectName ? platformSupport[injectName] : void 0;
    if (bundledFeatureNames) {
      data = pruneConfigFeatures(data, bundledFeatureNames, featureConfigDependencies);
    }
    const topLevelHostname = getTabHostname();
    const site = computeLimitedSiteObject();
    const allowlisted = userList.filter((domain) => domain === topLevelHostname).length > 0;
    const output = { ...preferences };
    if (output.platform) {
      const version = getPlatformVersion(preferences);
      if (version) {
        output.platform.version = version;
      }
    }
    const enabledFeatures = computeEnabledFeatures(data, topLevelHostname, preferences.platform, platformSpecificFeatures2);
    const isBroken = isUnprotectedDomain(topLevelHostname, data.unprotectedTemporary);
    output.site = Object.assign(site, {
      isBroken,
      allowlisted,
      enabledFeatures
    });
    output.featureSettings = parseFeatureSettings(data, enabledFeatures);
    output.bundledConfig = data;
    output.messagingContextName = output.messagingContextName || "contentScopeScripts";
    return output;
  }
  function getLoadArgs(processedConfig) {
    const { platform, site, bundledConfig, messagingConfig, messageSecret: messageSecret2, messagingContextName, currentCohorts } = processedConfig;
    return { platform, site, bundledConfig, messagingConfig, messageSecret: messageSecret2, messagingContextName, currentCohorts };
  }
  function isStateEnabled(state, platform) {
    switch (state) {
      case "enabled":
        return true;
      case "disabled":
        return false;
      case "internal":
        return platform?.internal === true;
      case "preview":
        return platform?.preview === true;
      default:
        return false;
    }
  }
  function pruneConfigFeatures(data, featureNames, dependencies = {}) {
    if (!data?.features) return data;
    const keep = new Set2(featureNames);
    for (const featureName of featureNames) {
      for (const dependency of dependencies[featureName] ?? []) {
        keep.add(dependency);
      }
    }
    const features = {};
    for (const [featureName, feature] of Object.entries(data.features)) {
      if (keep.has(featureName)) {
        features[featureName] = feature;
      }
    }
    return { ...data, features };
  }
  function computeEnabledFeatures(data, topLevelHostname, platform, platformSpecificFeatures2 = []) {
    const remoteFeatureNames = Object.keys(data.features);
    const platformSpecificFeaturesNotInRemoteConfig = platformSpecificFeatures2.filter(
      (featureName) => !remoteFeatureNames.includes(featureName)
    );
    const enabledFeatures = remoteFeatureNames.filter((featureName) => {
      const feature = data.features[featureName];
      if (!feature) return false;
      if (feature.minSupportedVersion && platform?.version) {
        if (!isSupportedVersion(feature.minSupportedVersion, platform.version)) {
          return false;
        }
      }
      if (feature.maxSupportedVersion && platform?.version) {
        if (!isMaxSupportedVersion(feature.maxSupportedVersion, platform.version)) {
          return false;
        }
      }
      if (isSelfGatingFeature(featureName)) {
        return isStateEnabled(feature.state, platform);
      }
      return isStateEnabled(feature.state, platform) && !isUnprotectedDomain(topLevelHostname, feature.exceptions);
    }).concat(platformSpecificFeaturesNotInRemoteConfig);
    return enabledFeatures;
  }
  function parseFeatureSettings(data, enabledFeatures) {
    const featureSettings = {};
    const remoteFeatureNames = Object.keys(data.features);
    remoteFeatureNames.forEach((featureName) => {
      if (!enabledFeatures.includes(featureName)) {
        return;
      }
      const feature = data.features[featureName];
      if (!feature) return;
      featureSettings[featureName] = feature.settings;
    });
    return featureSettings;
  }
  function isGloballyDisabled(args) {
    return args.site.allowlisted || args.site.isBroken;
  }
  var platformSpecificFeatures = [
    "contextMenu",
    "navigatorInterface",
    "windowsPermissionUsage",
    "messageBridge",
    "favicon",
    "breakageReporting",
    "print",
    "webInterferenceDetection",
    "webDetection",
    "webDetectionMainWorld",
    "webEvents",
    "detectorPerf",
    "pageObserver",
    "hover",
    "trackerProtection",
    // only enabled on apple platforms
    "textSelection",
    "uaChBrands",
    "chromeWebstorePatching",
    "selectionTools",
    "pageTranslation"
    // native triggers it; runs without a config entry and on sites with protections off
  ];
  var selfGatingFeatures = ["trackerProtection", "uaChBrands"];
  function isPlatformSpecificFeature(featureName) {
    return platformSpecificFeatures.includes(
      /** @type {import('./features.js').FeatureName} */
      featureName
    );
  }
  function isSelfGatingFeature(featureName) {
    return selfGatingFeatures.includes(
      /** @type {import('./features.js').FeatureName} */
      featureName
    );
  }
  function createCustomEvent(eventName, eventDetail) {
    return new OriginalCustomEvent(eventName, eventDetail);
  }
  function legacySendMessage(messageType, options) {
    return originalWindowDispatchEvent && originalWindowDispatchEvent(
      createCustomEvent("sendMessageProxy" + messageSecret, { detail: JSON.stringify({ messageType, options }) })
    );
  }
  function isDuckAi() {
    const tabUrl = getTabUrl();
    const domains = ["duckduckgo.com", "duck.ai", "duck.co"];
    if (tabUrl?.hostname && domains.some((domain) => matchHostname(tabUrl?.hostname, domain))) {
      const url = new URL(tabUrl?.href);
      return url.searchParams.has("duckai") || url.searchParams.get("ia") === "chat";
    }
    return false;
  }

  // src/performance.js
  var PerformanceMonitor = class {
    constructor() {
      this.marks = [];
    }
    /**
     * Create performance marker
     * @param {string} name
     * @returns {PerformanceMark}
     */
    mark(name) {
      const mark = new PerformanceMark(name);
      this.marks.push(mark);
      return mark;
    }
    /**
     * Measure all performance markers
     */
    measureAll() {
      this.marks.forEach((mark) => {
        mark.measure();
      });
    }
  };
  var PerformanceMark = class {
    /**
     * @param {string} name
     */
    constructor(name) {
      this.name = name;
      performance.mark(this.name + "Start");
    }
    end() {
      performance.mark(this.name + "End");
    }
    measure() {
      performance.measure(this.name, this.name + "Start", this.name + "End");
    }
  };

  // src/wrapper-utils.js
  var ddgShimMark = /* @__PURE__ */ Symbol("ddgShimMark");
  function defineProperty(object, propertyName, descriptor) {
    objectDefineProperty(object, propertyName, descriptor);
  }
  function wrapToString(newFn, origFn, mockValue) {
    if (typeof newFn !== "function" || typeof origFn !== "function") {
      return newFn;
    }
    return new Proxy(newFn, { get: toStringGetTrap(origFn, mockValue) });
  }
  function toStringGetTrap(targetFn, mockValue) {
    return function get(target, prop, receiver) {
      if (prop === "toString") {
        const origToString = Reflect.get(targetFn, "toString", targetFn);
        const toStringProxy = new Proxy(origToString, {
          apply(target2, thisArg, argumentsList) {
            if (thisArg === receiver) {
              if (mockValue) {
                return mockValue;
              }
              return Reflect.apply(target2, targetFn, argumentsList);
            } else {
              return Reflect.apply(target2, thisArg, argumentsList);
            }
          },
          get(target2, prop2, receiver2) {
            if (prop2 === "toString") {
              const origToStringToString = Reflect.get(origToString, "toString", origToString);
              const toStringToStringProxy = new Proxy(origToStringToString, {
                apply(target3, thisArg, argumentsList) {
                  if (thisArg === toStringProxy) {
                    return Reflect.apply(target3, origToString, argumentsList);
                  } else {
                    return Reflect.apply(target3, thisArg, argumentsList);
                  }
                }
              });
              return toStringToStringProxy;
            }
            return Reflect.get(target2, prop2, receiver2);
          }
        });
        return toStringProxy;
      }
      return Reflect.get(target, prop, receiver);
    };
  }
  function wrapFunction(functionValue, realTarget) {
    return new Proxy(realTarget, {
      get(target, prop, receiver) {
        if (prop === "toString") {
          const method = Reflect.get(target, prop, receiver).bind(target);
          Object.defineProperty(method, "toString", {
            value: functionToString.bind(functionToString),
            enumerable: false
          });
          return method;
        }
        return Reflect.get(target, prop, receiver);
      },
      apply(_2, thisArg, argumentsList) {
        return Reflect.apply(functionValue, thisArg, argumentsList);
      }
    });
  }
  function mergePropertyDescriptors(origDescriptor, partialDescriptor) {
    if ("value" in origDescriptor && "value" in partialDescriptor || "get" in origDescriptor && "get" in partialDescriptor || "set" in origDescriptor && "set" in partialDescriptor) {
      const merged = {
        ...origDescriptor,
        ...partialDescriptor
      };
      if ("value" in merged) {
        return (
          /** @type {import('./wrapper-utils').StrictPropertyDescriptor} */
          {
            value: merged.value,
            writable: typeof merged.writable === "boolean" ? merged.writable : true,
            configurable: typeof merged.configurable === "boolean" ? merged.configurable : true,
            enumerable: typeof merged.enumerable === "boolean" ? merged.enumerable : true
          }
        );
      }
      return (
        /** @type {import('./wrapper-utils').StrictPropertyDescriptor} */
        {
          get: merged.get,
          set: merged.set,
          configurable: typeof merged.configurable === "boolean" ? merged.configurable : true,
          enumerable: typeof merged.enumerable === "boolean" ? merged.enumerable : true
        }
      );
    }
    return void 0;
  }
  function wrapProperty(object, propertyName, descriptor, definePropertyFn) {
    if (!object) {
      return;
    }
    const origDescriptor = getOwnPropertyDescriptor(object, propertyName);
    if (!origDescriptor) {
      return;
    }
    const merged = mergePropertyDescriptors(origDescriptor, descriptor);
    if (!merged) {
      throw new Error(`Property descriptor for ${propertyName} may only include the following keys: ${objectKeys(origDescriptor)}`);
    }
    definePropertyFn(object, propertyName, merged);
    return origDescriptor;
  }
  function wrapMethod(object, propertyName, wrapperFn, definePropertyFn) {
    if (!object) {
      return;
    }
    const origDescriptor = getOwnPropertyDescriptor(object, propertyName);
    if (!origDescriptor) {
      return;
    }
    const origFn = origDescriptor.value;
    if (!origFn || typeof origFn !== "function") {
      throw new Error(`Property ${propertyName} does not look like a method`);
    }
    const newFn = wrapToString(
      /** @this {any} */
      function() {
        return wrapperFn.call(this, origFn, ...arguments);
      },
      origFn
    );
    definePropertyFn(object, propertyName, {
      ...origDescriptor,
      value: newFn
    });
    maskMethodIdentity(object, propertyName, origDescriptor);
    return origDescriptor;
  }
  function maskMethodIdentity(object, propertyName, origDescriptor) {
    try {
      const origFn = (
        /** @type {{ value?: unknown } | undefined} */
        origDescriptor?.value
      );
      const wrappedFn = (
        /** @type {{ value?: unknown } | undefined} */
        getOwnPropertyDescriptor(object, propertyName)?.value
      );
      if (typeof origFn !== "function" || typeof wrappedFn !== "function") {
        return;
      }
      objectDefineProperty(wrappedFn, "name", { value: origFn.name, configurable: true });
      objectDefineProperty(wrappedFn, "length", { value: origFn.length, configurable: true });
    } catch {
    }
  }
  function shimInterface(interfaceName, ImplClass, options, definePropertyFn, injectName) {
    const g = globalThis;
    if (injectName === "integration") {
      if (!g.origInterfaceDescriptors) g.origInterfaceDescriptors = {};
      const descriptor = Object.getOwnPropertyDescriptor(globalThis, interfaceName);
      g.origInterfaceDescriptors[interfaceName] = descriptor;
      g.ddgShimMark = ddgShimMark;
    }
    const defaultOptions = {
      allowConstructorCall: false,
      disallowConstructor: false,
      constructorErrorMessage: "Illegal constructor",
      wrapToString: true
    };
    const fullOptions = {
      interfaceDescriptorOptions: { writable: true, enumerable: false, configurable: true, value: ImplClass },
      ...defaultOptions,
      ...options
    };
    const proxyHandler = {};
    if (fullOptions.allowConstructorCall) {
      proxyHandler.apply = function(target, _thisArg, argumentsList) {
        return Reflect.construct(target, argumentsList, target);
      };
    }
    if (fullOptions.disallowConstructor) {
      proxyHandler.construct = function() {
        throw new TypeError(fullOptions.constructorErrorMessage);
      };
    }
    if (fullOptions.wrapToString) {
      for (const [prop, descriptor] of objectEntries(getOwnPropertyDescriptors(ImplClass.prototype))) {
        if (prop !== "constructor" && descriptor.writable && typeof descriptor.value === "function") {
          ImplClass.prototype[prop] = new Proxy(descriptor.value, {
            get: toStringGetTrap(descriptor.value, `function ${prop}() { [native code] }`)
          });
        }
      }
      Object.assign(proxyHandler, {
        get: toStringGetTrap(ImplClass, `function ${interfaceName}() { [native code] }`)
      });
    }
    const Interface = new Proxy(ImplClass, proxyHandler);
    if (ImplClass.prototype?.constructor === ImplClass) {
      const descriptor = getOwnPropertyDescriptor(ImplClass.prototype, "constructor");
      if (descriptor.writable) {
        ImplClass.prototype.constructor = Interface;
      }
    }
    if (injectName === "integration") {
      definePropertyFn(ImplClass, ddgShimMark, {
        value: true,
        configurable: false,
        enumerable: false,
        writable: false
      });
    }
    definePropertyFn(ImplClass, "name", {
      value: interfaceName,
      configurable: true,
      enumerable: false,
      writable: false
    });
    definePropertyFn(globalThis, interfaceName, { ...fullOptions.interfaceDescriptorOptions, value: Interface });
  }
  function shimProperty(baseObject, propertyName, implInstance, readOnly, definePropertyFn, injectName) {
    const ImplClass = implInstance.constructor;
    const g = globalThis;
    if (injectName === "integration") {
      if (!g.origPropDescriptors) g.origPropDescriptors = [];
      const descriptor2 = Object.getOwnPropertyDescriptor(baseObject, propertyName);
      g.origPropDescriptors.push([baseObject, propertyName, descriptor2]);
      g.ddgShimMark = ddgShimMark;
      if (ImplClass[ddgShimMark] !== true) {
        throw new TypeError("implInstance must be an instance of a shimmed class");
      }
    }
    const proxiedInstance = new Proxy(implInstance, {
      get: toStringGetTrap(implInstance, `[object ${ImplClass.name}]`)
    });
    let descriptor;
    if (readOnly) {
      const getter = function get() {
        return proxiedInstance;
      };
      const proxiedGetter = new Proxy(getter, {
        get: toStringGetTrap(getter, `function get ${propertyName}() { [native code] }`)
      });
      descriptor = {
        configurable: true,
        enumerable: true,
        get: proxiedGetter
      };
    } else {
      descriptor = {
        configurable: true,
        enumerable: true,
        writable: true,
        value: proxiedInstance
      };
    }
    definePropertyFn(baseObject, propertyName, descriptor);
  }

  // ../messaging/lib/windows.js
  var WindowsMessagingTransport = class {
    /**
     * @param {WindowsMessagingConfig} config
     * @param {import('../index.js').MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
      this.globals = {
        window,
        JSONparse: window.JSON.parse,
        JSONstringify: window.JSON.stringify,
        Promise: window.Promise,
        Error: window.Error,
        String: window.String
      };
      for (const [methodName, fn] of Object.entries(this.config.methods)) {
        if (typeof fn !== "function") {
          throw new Error("cannot create WindowsMessagingTransport, missing the method: " + methodName);
        }
      }
    }
    /**
     * @param {import('../index.js').NotificationMessage} msg
     */
    notify(msg) {
      const data = this.globals.JSONparse(this.globals.JSONstringify(msg.params || {}));
      const notification = WindowsNotification.fromNotification(msg, data);
      this.config.methods.postMessage(notification);
    }
    /**
     * @param {import('../index.js').RequestMessage} msg
     * @param {{signal?: AbortSignal}} opts
     * @return {Promise<any>}
     */
    request(msg, opts = {}) {
      const data = this.globals.JSONparse(this.globals.JSONstringify(msg.params || {}));
      const outgoing = WindowsRequestMessage.fromRequest(msg, data);
      this.config.methods.postMessage(outgoing);
      const comparator = (eventData) => {
        return eventData.featureName === msg.featureName && eventData.context === msg.context && eventData.id === msg.id;
      };
      function isMessageResponse(data2) {
        if ("result" in data2) return true;
        if ("error" in data2) return true;
        return false;
      }
      return new this.globals.Promise((resolve, reject) => {
        try {
          this._subscribe(comparator, opts, (value, unsubscribe) => {
            unsubscribe();
            if (!isMessageResponse(value)) {
              console.warn("unknown response type", value);
              return reject(new this.globals.Error("unknown response"));
            }
            if (value.result) {
              return resolve(value.result);
            }
            const message = this.globals.String(value.error?.message || "unknown error");
            reject(new this.globals.Error(message));
          });
        } catch (e) {
          reject(e);
        }
      });
    }
    /**
     * @param {import('../index.js').Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      const comparator = (eventData) => {
        return eventData.featureName === msg.featureName && eventData.context === msg.context && eventData.subscriptionName === msg.subscriptionName;
      };
      const cb = (eventData) => {
        return callback(eventData.params);
      };
      return this._subscribe(comparator, {}, cb);
    }
    /**
     * @typedef {import('../index.js').MessageResponse | import('../index.js').SubscriptionEvent} Incoming
     */
    /**
     * @param {(eventData: any) => boolean} comparator
     * @param {{signal?: AbortSignal}} options
     * @param {(value: Incoming, unsubscribe: (()=>void)) => void} callback
     * @internal
     */
    _subscribe(comparator, options, callback) {
      if (options?.signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }
      let teardown;
      const idHandler = (event) => {
        if (this.messagingContext.env === "production") {
          if (event.origin !== null && event.origin !== void 0) {
            console.warn("ignoring because evt.origin is not `null` or `undefined`");
            return;
          }
        }
        if (!event.data) {
          console.warn("data absent from message");
          return;
        }
        if (comparator(event.data)) {
          if (!teardown) throw new Error("unreachable");
          callback(event.data, teardown);
        }
      };
      const abortHandler = () => {
        teardown?.();
        throw new DOMException("Aborted", "AbortError");
      };
      this.config.methods.addEventListener("message", idHandler);
      options?.signal?.addEventListener("abort", abortHandler);
      teardown = () => {
        this.config.methods.removeEventListener("message", idHandler);
        options?.signal?.removeEventListener("abort", abortHandler);
      };
      return () => {
        teardown?.();
      };
    }
  };
  var WindowsMessagingConfig = class {
    /**
     * @param {object} params
     * @param {WindowsInteropMethods} params.methods
     * @internal
     */
    constructor(params) {
      this.methods = params.methods;
      this.platform = "windows";
    }
  };
  var WindowsNotification = class {
    /**
     * @param {object} params
     * @param {string} params.Feature
     * @param {string} params.SubFeatureName
     * @param {string} params.Name
     * @param {Record<string, any>} [params.Data]
     * @internal
     */
    constructor(params) {
      this.Feature = params.Feature;
      this.SubFeatureName = params.SubFeatureName;
      this.Name = params.Name;
      this.Data = params.Data;
    }
    /**
     * Helper to convert a {@link NotificationMessage} to a format that Windows can support
     * @param {NotificationMessage} notification
     * @returns {WindowsNotification}
     */
    static fromNotification(notification, data) {
      const output = {
        Data: data,
        Feature: notification.context,
        SubFeatureName: notification.featureName,
        Name: notification.method
      };
      return output;
    }
  };
  var WindowsRequestMessage = class {
    /**
     * @param {object} params
     * @param {string} params.Feature
     * @param {string} params.SubFeatureName
     * @param {string} params.Name
     * @param {Record<string, any>} [params.Data]
     * @param {string} [params.Id]
     * @internal
     */
    constructor(params) {
      this.Feature = params.Feature;
      this.SubFeatureName = params.SubFeatureName;
      this.Name = params.Name;
      this.Data = params.Data;
      this.Id = params.Id;
    }
    /**
     * Helper to convert a {@link RequestMessage} to a format that Windows can support
     * @param {RequestMessage} msg
     * @param {Record<string, any>} data
     * @returns {WindowsRequestMessage}
     */
    static fromRequest(msg, data) {
      const output = {
        Data: data,
        Feature: msg.context,
        SubFeatureName: msg.featureName,
        Name: msg.method,
        Id: msg.id
      };
      return output;
    }
  };

  // ../messaging/schema.js
  var RequestMessage = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {string} params.method
     * @param {string} params.id
     * @param {Record<string, any>} [params.params]
     * @internal
     */
    constructor(params) {
      this.context = params.context;
      this.featureName = params.featureName;
      this.method = params.method;
      this.id = params.id;
      this.params = params.params;
    }
  };
  var NotificationMessage = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {string} params.method
     * @param {Record<string, any>} [params.params]
     * @internal
     */
    constructor(params) {
      this.context = params.context;
      this.featureName = params.featureName;
      this.method = params.method;
      this.params = params.params;
    }
  };
  var Subscription = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {string} params.subscriptionName
     * @internal
     */
    constructor(params) {
      this.context = params.context;
      this.featureName = params.featureName;
      this.subscriptionName = params.subscriptionName;
    }
  };
  function isResponseFor(request, data) {
    if ("result" in data) {
      return data.featureName === request.featureName && data.context === request.context && data.id === request.id;
    }
    if ("error" in data) {
      if ("message" in data.error) {
        return true;
      }
    }
    return false;
  }
  function isSubscriptionEventFor(sub, data) {
    if ("subscriptionName" in data) {
      return data.featureName === sub.featureName && data.context === sub.context && data.subscriptionName === sub.subscriptionName;
    }
    return false;
  }

  // src/navigator-global.js
  function ensureNavigatorDuckDuckGo({ defineProperty: defineProperty2 = objectDefineProperty } = {}) {
    if (navigator.duckduckgo) {
      return navigator.duckduckgo;
    }
    const target = { messageHandlers: {} };
    defineProperty2(Navigator.prototype, "duckduckgo", {
      value: target,
      enumerable: true,
      configurable: false,
      writable: false
    });
    return target;
  }

  // ../messaging/lib/webkit.js
  var WebkitMessagingTransport = class {
    /**
     * @param {WebkitMessagingConfig} config
     * @param {import('../index.js').MessagingContext} messagingContext
     */
    constructor(config, messagingContext) {
      /**
       * Null-prototype cache so a hostile page that pollutes `Object.prototype`
       * cannot supply a callable from there if `capture` ever misses a handler.
       *
       * Uses the `{ __proto__: null }` literal rather than `Object.create(null)`
       * because the latter is a method dispatch through `globalThis.Object`, which
       * page JS could replace before this class field runs if transport
       * construction is deferred (`Messaging` is lazy on `ContentFeature.messaging`).
       * The `__proto__: null` literal is a syntactic construct, not method
       * dispatch, so it always yields a true null-prototype object.
       * @type {Record<string, { handler: any, postMessage: Function }>}
       */
      __publicField(
        this,
        "capturedWebkitHandlers",
        /** @type {any} */
        { __proto__: null }
      );
      this.messagingContext = messagingContext;
      this.config = config;
      this.captureWebkitHandlers(this.config.webkitMessageHandlerNames);
    }
    /**
     * Sends message to the webkit layer (fire and forget)
     * @param {String} handler
     * @param {*} data
     * @returns {*}
     * @throws {MissingHandler}
     * @internal
     */
    wkSend(handler, data = {}) {
      const captured2 = this.capturedWebkitHandlers[handler];
      if (!captured2 || typeof captured2.postMessage !== "function") {
        throw new MissingHandler(`Missing webkit handler: '${handler}'`, handler);
      }
      return ReflectApply(captured2.postMessage, captured2.handler, [data]);
    }
    /**
     * Sends message to the webkit layer and waits for the specified response
     * @param {String} handler
     * @param {import('../index.js').RequestMessage} data
     * @returns {Promise<*>}
     * @internal
     */
    async wkSendAndWait(handler, data) {
      const response = await this.wkSend(handler, data);
      return JSONparse(response || "{}");
    }
    /**
     * @param {import('../index.js').NotificationMessage} msg
     * @returns {Promise<void>}
     */
    async notify(msg) {
      await this.wkSend(msg.context, msg);
    }
    /**
     * @param {import('../index.js').RequestMessage} msg
     */
    async request(msg) {
      const data = await this.wkSendAndWait(msg.context, msg);
      if (isResponseFor(msg, data)) {
        if (data.result) {
          return data.result || {};
        }
        if (data.error) {
          throw new Error2(data.error.message);
        }
      }
      throw new Error2("an unknown error occurred");
    }
    /**
     * Capture the `postMessage` method on each webkit messageHandler so the
     * transport can call them later without re-reading `window.webkit.messageHandlers`.
     * Makes the transport resilient to later removal or replacement of
     * `window.webkit.messageHandlers` (e.g. by privacy hardening that nullifies
     * the namespace for site JS to reduce fingerprinting surface).
     *
     * Stores the handler object and its `postMessage` function as a pair so
     * `wkSend` can dispatch via the captured `ReflectApply` rather than calling
     * `.bind()` here. `.bind` is a method on the page-mutable
     * `Function.prototype` — if transport construction is deferred (`Messaging`
     * is lazy on `ContentFeature.messaging`) page JS could replace
     * `Function.prototype.bind` first and have the cache store an attacker-
     * controlled function. Storing the unbound pair sidesteps that.
     *
     * @param {string[]} handlerNames
     */
    captureWebkitHandlers(handlerNames) {
      const handlers = window.webkit.messageHandlers;
      if (!handlers) throw new MissingHandler("window.webkit.messageHandlers was absent", "all");
      for (const webkitMessageHandlerName of handlerNames) {
        const handler = handlers[webkitMessageHandlerName];
        if (typeof handler?.postMessage === "function") {
          this.capturedWebkitHandlers[webkitMessageHandlerName] = {
            handler,
            postMessage: handler.postMessage
          };
        }
      }
    }
    /**
     * @param {import('../index.js').Subscription} msg
     * @param {(value: unknown) => void} callback
     */
    subscribe(msg, callback) {
      const target = ensureNavigatorDuckDuckGo().messageHandlers;
      if (msg.subscriptionName in target) {
        throw new Error2(`A subscription with the name ${msg.subscriptionName} already exists`);
      }
      objectDefineProperty(target, msg.subscriptionName, {
        enumerable: false,
        configurable: true,
        writable: false,
        value: (data) => {
          if (data && isSubscriptionEventFor(msg, data)) {
            callback(data.params);
          } else {
            console.warn("Received a message that did not match the subscription", data);
          }
        }
      });
      return () => {
        ReflectDeleteProperty(target, msg.subscriptionName);
      };
    }
  };
  var WebkitMessagingConfig = class {
    /**
     * @param {object} params
     * @param {string[]} params.webkitMessageHandlerNames
     * @internal
     */
    constructor(params) {
      this.webkitMessageHandlerNames = params.webkitMessageHandlerNames;
    }
  };

  // ../messaging/lib/android.js
  var AndroidMessagingTransport = class {
    /**
     * @param {AndroidMessagingConfig} config
     * @param {MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
    }
    /**
     * @param {NotificationMessage} msg
     */
    notify(msg) {
      try {
        this.config.sendMessageThrows?.(JSON.stringify(msg));
      } catch (e) {
        console.error(".notify failed", e);
      }
    }
    /**
     * @param {RequestMessage} msg
     * @return {Promise<any>}
     */
    request(msg) {
      return new Promise((resolve, reject) => {
        const unsub = this.config.subscribe(msg.id, handler);
        try {
          this.config.sendMessageThrows?.(JSON.stringify(msg));
        } catch (e) {
          unsub();
          reject(new Error("request failed to send: " + e.message || "unknown error"));
        }
        function handler(data) {
          if (isResponseFor(msg, data)) {
            if (data.result) {
              resolve(data.result || {});
              return unsub();
            }
            if (data.error) {
              reject(new Error(data.error.message));
              return unsub();
            }
            unsub();
            throw new Error("unreachable: must have `result` or `error` key by this point");
          }
        }
      });
    }
    /**
     * @param {Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      const unsub = this.config.subscribe(msg.subscriptionName, (data) => {
        if (isSubscriptionEventFor(msg, data)) {
          callback(data.params || {});
        }
      });
      return () => {
        unsub();
      };
    }
  };
  var AndroidMessagingConfig = class {
    /**
     * @param {object} params
     * @param {Record<string, any>} params.target
     * @param {boolean} params.debug
     * @param {string} params.messageSecret - a secret to ensure that messages are only
     * processed by the correct handler
     * @param {string} params.javascriptInterface - the name of the javascript interface
     * registered on the native side
     * @param {string} params.messageCallback - the name of the callback that the native
     * side will use to send messages back to the javascript side
     */
    constructor(params) {
      /** @type {(json: string, secret: string) => void} */
      __publicField(this, "_capturedHandler");
      this.target = params.target;
      this.debug = params.debug;
      this.javascriptInterface = params.javascriptInterface;
      this.messageSecret = params.messageSecret;
      this.messageCallback = params.messageCallback;
      this.listeners = new globalThis.Map();
      this._captureGlobalHandler();
      this._assignHandlerMethod();
    }
    /**
     * The transport can call this to transmit a JSON payload along with a secret
     * to the native Android handler.
     *
     * Note: This can throw - it's up to the transport to handle the error.
     *
     * @type {(json: string) => void}
     * @throws
     * @internal
     */
    sendMessageThrows(json) {
      this._capturedHandler(json, this.messageSecret);
    }
    /**
     * A subscription on Android is just a named listener. All messages from
     * android -> are delivered through a single function, and this mapping is used
     * to route the messages to the correct listener.
     *
     * Note: Use this to implement request->response by unsubscribing after the first
     * response.
     *
     * @param {string} id
     * @param {(msg: MessageResponse | SubscriptionEvent) => void} callback
     * @returns {() => void}
     * @internal
     */
    subscribe(id, callback) {
      this.listeners.set(id, callback);
      return () => {
        this.listeners.delete(id);
      };
    }
    /**
     * Accept incoming messages and try to deliver it to a registered listener.
     *
     * This code is defensive to prevent any single handler from affecting another if
     * it throws (producer interference).
     *
     * @param {MessageResponse | SubscriptionEvent} payload
     * @internal
     */
    _dispatch(payload) {
      if (!payload) return this._log("no response");
      if ("id" in payload) {
        if (this.listeners.has(payload.id)) {
          this._tryCatch(() => this.listeners.get(payload.id)?.(payload));
        } else {
          this._log("no listeners for ", payload);
        }
      }
      if ("subscriptionName" in payload) {
        if (this.listeners.has(payload.subscriptionName)) {
          this._tryCatch(() => this.listeners.get(payload.subscriptionName)?.(payload));
        } else {
          this._log("no subscription listeners for ", payload);
        }
      }
    }
    /**
     *
     * @param {(...args: any[]) => any} fn
     * @param {string} [context]
     */
    _tryCatch(fn, context = "none") {
      try {
        return fn();
      } catch (e) {
        if (this.debug) {
          console.error("AndroidMessagingConfig error:", context);
          console.error(e);
        }
      }
    }
    /**
     * @param {...any} args
     */
    _log(...args) {
      if (this.debug) {
        console.log("AndroidMessagingConfig", ...args);
      }
    }
    /**
     * Capture the global handler and remove it from the global object.
     */
    _captureGlobalHandler() {
      const { target, javascriptInterface } = this;
      if (Object.prototype.hasOwnProperty.call(target, javascriptInterface)) {
        this._capturedHandler = target[javascriptInterface].process.bind(target[javascriptInterface]);
        delete target[javascriptInterface];
      } else {
        this._capturedHandler = () => {
          this._log("Android messaging interface not available", javascriptInterface);
        };
      }
    }
    /**
     * Assign the incoming handler method to the global object.
     * This is the method that Android will call to deliver messages.
     */
    _assignHandlerMethod() {
      const responseHandler = (providedSecret, response) => {
        if (providedSecret === this.messageSecret) {
          this._dispatch(response);
        }
      };
      Object.defineProperty(this.target, this.messageCallback, {
        value: responseHandler
      });
    }
  };

  // ../messaging/lib/extension.js
  var ExtensionMessagingTransport = class {
    /**
     * @param {ExtensionMessagingConfig} config
     * @param {import('../index.js').MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
    }
    /**
     * @param {import('../index.js').NotificationMessage} msg
     */
    notify(msg) {
      this.config.postMessage(msg);
    }
    /**
     * @param {import('../index.js').RequestMessage} msg
     * @param {{signal?: AbortSignal}} opts
     * @return {Promise<any>}
     */
    request(msg, { signal } = {}) {
      return new Promise((resolve, reject) => {
        if (signal?.aborted) return reject(new DOMException("Aborted", "AbortError"));
        const off = this.config.onMessage((data) => {
          if (data.id !== msg.id || data.context !== msg.context || data.featureName !== msg.featureName) return;
          cleanup();
          if (data.error) return reject(new Error(String(data.error.message || "unknown error")));
          resolve(data.result);
        });
        const onAbort = () => {
          cleanup();
          reject(new DOMException("Aborted", "AbortError"));
        };
        const onDisconnect = () => {
          cleanup();
          reject(new Error(`${msg.method}: disconnected before a response was received`));
        };
        const port = this.config.postMessage(msg);
        const cleanup = () => {
          off();
          signal?.removeEventListener("abort", onAbort);
          port.onDisconnect.removeListener(onDisconnect);
        };
        port.onDisconnect.addListener(onDisconnect);
        signal?.addEventListener("abort", onAbort);
      });
    }
    /**
     * @param {import('../index.js').Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      return this.config.onMessage((data) => {
        if (data.subscriptionName !== msg.subscriptionName || data.context !== msg.context || data.featureName !== msg.featureName)
          return;
        callback(data.params);
      });
    }
  };
  var ExtensionMessagingConfig = class {
    /**
     * @param {object} params
     * @param {string} params.portName
     * @internal
     */
    constructor(params) {
      /** @type {chrome.runtime.Port?} */
      __publicField(this, "port", null);
      /** @type {Set<(data: any) => void>} */
      __publicField(this, "handlers", /* @__PURE__ */ new Set());
      /** Whether the runtime.onMessage listener is registered. */
      __publicField(this, "listening", false);
      this.platform = "chrome-mv3";
      this.portName = params.portName;
    }
    connect() {
      const port = chrome.runtime.connect({ name: this.portName });
      this.port = port;
      port.onMessage.addListener((msg) => {
        for (const handler of this.handlers) {
          handler(msg);
        }
      });
      port.onDisconnect.addListener(() => {
        if (this.port === port) this.port = null;
      });
      return port;
    }
    /**
     * Post a message, connecting first if there is no open port.
     * @param {any} msg
     * @returns {chrome.runtime.Port} the port the message was posted on
     */
    postMessage(msg) {
      if (this.port) {
        try {
          this.port.postMessage(msg);
          return this.port;
        } catch {
          this.port = null;
        }
      }
      const port = this.connect();
      port.postMessage(msg);
      return port;
    }
    /**
     * @param {(data: any) => void} handler
     * @returns {() => void}
     */
    onMessage(handler) {
      if (!this.listening) {
        this.listening = true;
        chrome.runtime.onMessage.addListener((msg) => {
          if (msg?.subscriptionName) {
            for (const fn of this.handlers) {
              fn(msg);
            }
          }
        });
      }
      this.handlers.add(handler);
      return () => this.handlers.delete(handler);
    }
  };

  // ../messaging/lib/android-adsjs.js
  var AndroidAdsjsMessagingTransport = class {
    /**
     * @param {AndroidAdsjsMessagingConfig} config
     * @param {MessagingContext} messagingContext
     * @internal
     */
    constructor(config, messagingContext) {
      this.messagingContext = messagingContext;
      this.config = config;
    }
    /**
     * @param {NotificationMessage} msg
     */
    notify(msg) {
      try {
        this.config.sendMessageThrows?.(msg);
      } catch (e) {
        console.error(".notify failed", e);
      }
    }
    /**
     * @param {RequestMessage} msg
     * @return {Promise<any>}
     */
    request(msg) {
      return new Promise((resolve, reject) => {
        const unsub = this.config.subscribe(msg.id, handler);
        try {
          this.config.sendMessageThrows?.(msg);
        } catch (e) {
          unsub();
          reject(new Error("request failed to send: " + e.message || "unknown error"));
        }
        function handler(data) {
          if (isResponseFor(msg, data)) {
            if (data.result) {
              resolve(data.result || {});
              return unsub();
            }
            if (data.error) {
              reject(new Error(data.error.message));
              return unsub();
            }
            unsub();
            throw new Error("unreachable: must have `result` or `error` key by this point");
          }
        }
      });
    }
    /**
     * @param {Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      const unsub = this.config.subscribe(msg.subscriptionName, (data) => {
        if (isSubscriptionEventFor(msg, data)) {
          callback(data.params || {});
        }
      });
      return () => {
        unsub();
      };
    }
  };
  var AndroidAdsjsMessagingConfig = class {
    /**
     * @param {object} params
     * @param {Record<string, any>} params.target
     * @param {boolean} params.debug
     * @param {string} params.objectName - the object name for addWebMessageListener
     */
    constructor(params) {
      /** @type {{
       * postMessage: (message: string) => void,
       * addEventListener: (type: string, listener: (event: MessageEvent) => void) => void,
       * } | null} */
      __publicField(this, "_capturedHandler");
      this.target = params.target;
      this.debug = params.debug;
      this.objectName = params.objectName;
      this.listeners = new globalThis.Map();
      this._captureGlobalHandler();
      this._setupEventListener();
    }
    /**
     * The transport can call this to transmit a JSON payload along with a secret
     * to the native Android handler via postMessage.
     *
     * Note: This can throw - it's up to the transport to handle the error.
     *
     * @type {(json: object) => void}
     * @throws
     * @internal
     */
    sendMessageThrows(message) {
      if (!this.objectName) {
        throw new Error("Object name not set for WebMessageListener");
      }
      if (this._capturedHandler && this._capturedHandler.postMessage) {
        this._capturedHandler.postMessage(JSON.stringify(message));
      } else {
        throw new Error("postMessage not available");
      }
    }
    /**
     * A subscription on Android is just a named listener. All messages from
     * android -> are delivered through a single function, and this mapping is used
     * to route the messages to the correct listener.
     *
     * Note: Use this to implement request->response by unsubscribing after the first
     * response.
     *
     * @param {string} id
     * @param {(msg: MessageResponse | SubscriptionEvent) => void} callback
     * @returns {() => void}
     * @internal
     */
    subscribe(id, callback) {
      this.listeners.set(id, callback);
      return () => {
        this.listeners.delete(id);
      };
    }
    /**
     * Accept incoming messages and try to deliver it to a registered listener.
     *
     * This code is defensive to prevent any single handler from affecting another if
     * it throws (producer interference).
     *
     * @param {MessageResponse | SubscriptionEvent} payload
     * @internal
     */
    _dispatch(payload) {
      if (!payload) return this._log("no response");
      if ("id" in payload) {
        if (this.listeners.has(payload.id)) {
          this._tryCatch(() => this.listeners.get(payload.id)?.(payload));
        } else {
          this._log("no listeners for ", payload);
        }
      }
      if ("subscriptionName" in payload) {
        if (this.listeners.has(payload.subscriptionName)) {
          this._tryCatch(() => this.listeners.get(payload.subscriptionName)?.(payload));
        } else {
          this._log("no subscription listeners for ", payload);
        }
      }
    }
    /**
     *
     * @param {(...args: any[]) => any} fn
     * @param {string} [context]
     */
    _tryCatch(fn, context = "none") {
      try {
        return fn();
      } catch (e) {
        if (this.debug) {
          console.error("AndroidAdsjsMessagingConfig error:", context);
          console.error(e);
        }
      }
    }
    /**
     * @param {...any} args
     */
    _log(...args) {
      if (this.debug) {
        console.log("AndroidAdsjsMessagingConfig", ...args);
      }
    }
    /**
     * Capture the global handler and remove it from the global object.
     */
    _captureGlobalHandler() {
      const { target, objectName } = this;
      if (Object.prototype.hasOwnProperty.call(target, objectName)) {
        this._capturedHandler = target[objectName];
        delete target[objectName];
      } else {
        this._capturedHandler = null;
        this._log("Android adsjs messaging interface not available", objectName);
      }
    }
    /**
     * Set up event listener for incoming messages from the captured handler.
     */
    _setupEventListener() {
      if (!this._capturedHandler || !this._capturedHandler.addEventListener) {
        this._log("No event listener support available");
        return;
      }
      this._capturedHandler.addEventListener("message", (event) => {
        try {
          const data = (
            /** @type {MessageEvent} */
            event.data
          );
          if (typeof data === "string") {
            const parsedData = JSON.parse(data);
            this._dispatch(parsedData);
          }
        } catch (e) {
          this._log("Error processing incoming message:", e);
        }
      });
    }
    /**
     * Send an initial ping message to the platform to establish communication.
     * This is a fire-and-forget notification that signals the JavaScript side is ready.
     * Only sends in top context (not in frames) and if the messaging interface is available.
     *
     * @param {MessagingContext} messagingContext
     * @returns {boolean} true if ping was sent, false if in frame or interface not ready
     */
    sendInitialPing(messagingContext) {
      if (isBeingFramed()) {
        this._log("Skipping initial ping - running in frame context");
        return false;
      }
      try {
        const message = new RequestMessage({
          id: "initialPing",
          context: messagingContext.context,
          featureName: "messaging",
          method: "initialPing"
        });
        this.sendMessageThrows(message);
        this._log("Initial ping sent successfully");
        return true;
      } catch (e) {
        this._log("Failed to send initial ping:", e);
        return false;
      }
    }
  };

  // ../messaging/index.js
  var MessagingContext = class {
    /**
     * @param {object} params
     * @param {string} params.context
     * @param {string} params.featureName
     * @param {"production" | "development"} params.env
     * @internal
     */
    constructor(params) {
      this.context = params.context;
      this.featureName = params.featureName;
      this.env = params.env;
    }
  };
  var Messaging = class {
    /**
     * @param {MessagingContext} messagingContext
     * @param {MessagingConfig} config
     */
    constructor(messagingContext, config) {
      this.messagingContext = messagingContext;
      this.transport = getTransport(config, this.messagingContext);
    }
    /**
     * Send a 'fire-and-forget' message.
     *
     * @example
     *
     * ```ts
     * const messaging = new Messaging(config)
     * messaging.notify("foo", {bar: "baz"})
     * ```
     * @param {string} name
     * @param {Record<string, any>} [data]
     */
    notify(name, data = {}) {
      try {
        const message = new NotificationMessage({
          context: this.messagingContext.context,
          featureName: this.messagingContext.featureName,
          method: name,
          params: data
        });
        const maybeAsyncResult = this.transport.notify(message);
        if (isPromiseLike(maybeAsyncResult)) {
          void handleAsyncNotificationResult(maybeAsyncResult, this.messagingContext.env, name, data);
        }
      } catch (e) {
        logNotificationError(this.messagingContext.env, name, data, e);
      }
    }
    /**
     * Send a request and wait for a response
     * @throws {Error}
     *
     * @example
     * ```
     * const messaging = new Messaging(config)
     * const response = await messaging.request("foo", {bar: "baz"})
     * ```
     *
     * @param {string} name
     * @param {Record<string, any>} [data]
     * @return {Promise<any>}
     */
    request(name, data = {}) {
      const id = globalThis?.crypto?.randomUUID?.() || name + ".response";
      const message = new RequestMessage({
        context: this.messagingContext.context,
        featureName: this.messagingContext.featureName,
        method: name,
        params: data,
        id
      });
      return this.transport.request(message);
    }
    /**
     * @param {string} name
     * @param {(value: unknown) => void} callback
     * @return {() => void}
     */
    subscribe(name, callback) {
      const msg = new Subscription({
        context: this.messagingContext.context,
        featureName: this.messagingContext.featureName,
        subscriptionName: name
      });
      return this.transport.subscribe(msg, callback);
    }
  };
  var TestTransportConfig = class {
    /**
     * @param {MessagingTransport} impl
     */
    constructor(impl) {
      this.impl = impl;
    }
  };
  var TestTransport = class {
    /**
     * @param {TestTransportConfig} config
     * @param {MessagingContext} messagingContext
     */
    constructor(config, messagingContext) {
      this.config = config;
      this.messagingContext = messagingContext;
    }
    notify(msg) {
      return this.config.impl.notify(msg);
    }
    request(msg) {
      return this.config.impl.request(msg);
    }
    subscribe(msg, callback) {
      return this.config.impl.subscribe(msg, callback);
    }
  };
  function getTransport(config, messagingContext) {
    if (config instanceof WebkitMessagingConfig) {
      return new WebkitMessagingTransport(config, messagingContext);
    }
    if (config instanceof WindowsMessagingConfig) {
      return new WindowsMessagingTransport(config, messagingContext);
    }
    if (config instanceof AndroidMessagingConfig) {
      return new AndroidMessagingTransport(config, messagingContext);
    }
    if (config instanceof AndroidAdsjsMessagingConfig) {
      return new AndroidAdsjsMessagingTransport(config, messagingContext);
    }
    if (config instanceof ExtensionMessagingConfig) {
      return new ExtensionMessagingTransport(config, messagingContext);
    }
    if (config instanceof TestTransportConfig) {
      return new TestTransport(config, messagingContext);
    }
    throw new Error("unreachable");
  }
  function isPromiseLike(value) {
    return value !== null && value !== void 0 && typeof /** @type {{then?: unknown}} */
    value.then === "function";
  }
  async function handleAsyncNotificationResult(result, env, name, data) {
    try {
      await result;
    } catch (error) {
      logNotificationError(env, name, data, error);
    }
  }
  function logNotificationError(env, name, data, error) {
    if (env === "development") {
      try {
        console.error("[Messaging] Failed to send notification:", error);
        console.error("[Messaging] Message details:", { name, data });
      } catch {
      }
    }
  }
  var MissingHandler = class extends Error {
    /**
     * @param {string} message
     * @param {string} handlerName
     */
    constructor(message, handlerName) {
      super(message);
      this.handlerName = handlerName;
    }
  };

  // src/sendmessage-transport.js
  var sharedTransport = null;
  function extensionConstructMessagingConfig() {
    return new TestTransportConfig(getSharedMessagingTransport());
  }
  function getSharedMessagingTransport() {
    if (!sharedTransport) {
      sharedTransport = new SendMessageMessagingTransport();
    }
    return sharedTransport;
  }
  var SendMessageMessagingTransport = class {
    constructor() {
      /**
       * Queue of callbacks to be called with messages sent from the Platform.
       * This is used to connect requests with responses and to trigger subscriptions callbacks.
       */
      __publicField(this, "_queue", /* @__PURE__ */ new Set());
      this.globals = {
        window: globalThis,
        globalThis,
        JSONparse: globalThis.JSON.parse,
        JSONstringify: globalThis.JSON.stringify,
        Promise: globalThis.Promise,
        Error: globalThis.Error,
        String: globalThis.String
      };
    }
    /**
     * Callback for update() handler. This connects messages sent from the Platform
     * with callback functions in the _queue.
     * @param {unknown} response
     */
    onResponse(response) {
      this._queue.forEach((subscription) => subscription(response));
    }
    /**
     * @param {import('@duckduckgo/messaging').NotificationMessage} msg
     */
    notify(msg) {
      let params = msg.params;
      if (msg.method === "setYoutubePreviewsEnabled") {
        params = msg.params?.youtubePreviewsEnabled;
      }
      if (msg.method === "updateYouTubeCTLAddedFlag") {
        params = msg.params?.youTubeCTLAddedFlag;
      }
      legacySendMessage(msg.method, params);
    }
    /**
     * @param {import('@duckduckgo/messaging').RequestMessage} req
     * @return {Promise<any>}
     */
    request(req) {
      let comparator = (eventData) => {
        return eventData.responseMessageType === req.method;
      };
      let params = req.params;
      if (req.method === "getYouTubeVideoDetails") {
        comparator = (eventData) => {
          return eventData.responseMessageType === req.method && eventData.response && eventData.response.videoURL === req.params?.videoURL;
        };
        params = req.params?.videoURL;
      }
      legacySendMessage(req.method, params);
      return new this.globals.Promise((resolve) => {
        this._subscribe(comparator, (msgRes, unsubscribe) => {
          unsubscribe();
          return resolve(msgRes.response);
        });
      });
    }
    /**
     * @param {import('@duckduckgo/messaging').Subscription} msg
     * @param {(value: unknown | undefined) => void} callback
     */
    subscribe(msg, callback) {
      const comparator = (eventData) => {
        return eventData.messageType === msg.subscriptionName || eventData.responseMessageType === msg.subscriptionName;
      };
      const cb = (eventData) => {
        return callback(eventData.response);
      };
      return this._subscribe(comparator, cb);
    }
    /**
     * @param {(eventData: any) => boolean} comparator
     * @param {(value: any, unsubscribe: (()=>void)) => void} callback
     * @internal
     */
    _subscribe(comparator, callback) {
      let teardown;
      const idHandler = (event) => {
        if (!event) {
          console.warn("no message available");
          return;
        }
        if (comparator(event)) {
          if (!teardown) throw new this.globals.Error("unreachable");
          callback(event, teardown);
        }
      };
      this._queue.add(idHandler);
      teardown = () => {
        this._queue.delete(idHandler);
      };
      return () => {
        teardown?.();
      };
    }
  };

  // src/trackers.js
  function isTrackerOrigin(trackerLookup, originHostname = getGlobal().document.location.hostname) {
    const parts = originHostname.split(".").reverse();
    let node = trackerLookup;
    for (const sub of parts) {
      const next = node[sub];
      if (next === 1) {
        return true;
      } else if (next) {
        node = next;
      } else {
        return false;
      }
    }
    return false;
  }

  // ../node_modules/immutable-json-patch/lib/esm/typeguards.js
  function isJSONArray(value) {
    return Array.isArray(value);
  }
  function isJSONObject(value) {
    return value !== null && typeof value === "object" && (value.constructor === void 0 || // for example Object.create(null)
    value.constructor.name === "Object");
  }

  // ../node_modules/immutable-json-patch/lib/esm/utils.js
  function isEqual(a2, b2) {
    return JSON.stringify(a2) === JSON.stringify(b2);
  }
  function initial(array) {
    return array.slice(0, array.length - 1);
  }
  function last(array) {
    return array[array.length - 1];
  }
  function isObjectOrArray(value) {
    return typeof value === "object" && value !== null;
  }

  // ../node_modules/immutable-json-patch/lib/esm/immutabilityHelpers.js
  function shallowClone(value) {
    if (isJSONArray(value)) {
      const copy2 = value.slice();
      Object.getOwnPropertySymbols(value).forEach((symbol) => {
        copy2[symbol] = value[symbol];
      });
      return copy2;
    }
    if (isJSONObject(value)) {
      const copy2 = {
        ...value
      };
      Object.getOwnPropertySymbols(value).forEach((symbol) => {
        copy2[symbol] = value[symbol];
      });
      return copy2;
    }
    return value;
  }
  function applyProp(object, key, value) {
    if (object[key] === value) {
      return object;
    }
    const updatedObject = shallowClone(object);
    updatedObject[key] = value;
    return updatedObject;
  }
  function getIn(object, path) {
    let value = object;
    let i = 0;
    while (i < path.length) {
      if (isJSONObject(value)) {
        value = value[path[i]];
      } else if (isJSONArray(value)) {
        value = value[Number.parseInt(path[i], 10)];
      } else {
        value = void 0;
      }
      i++;
    }
    return value;
  }
  function setIn(object, path, value, createPath = false) {
    if (path.length === 0) {
      return value;
    }
    const key = path[0];
    const updatedValue = setIn(object ? object[key] : void 0, path.slice(1), value, createPath);
    if (isJSONObject(object) || isJSONArray(object)) {
      return applyProp(object, key, updatedValue);
    }
    if (createPath) {
      const newObject = IS_INTEGER_REGEX.test(key) ? [] : {};
      newObject[key] = updatedValue;
      return newObject;
    }
    throw new Error("Path does not exist");
  }
  var IS_INTEGER_REGEX = /^\d+$/;
  function updateIn(object, path, transform) {
    if (path.length === 0) {
      return transform(object);
    }
    if (!isObjectOrArray(object)) {
      throw new Error("Path doesn't exist");
    }
    const key = path[0];
    const updatedValue = updateIn(object[key], path.slice(1), transform);
    return applyProp(object, key, updatedValue);
  }
  function deleteIn(object, path) {
    if (path.length === 0) {
      return object;
    }
    if (!isObjectOrArray(object)) {
      throw new Error("Path does not exist");
    }
    if (path.length === 1) {
      const key2 = path[0];
      if (!(key2 in object)) {
        return object;
      }
      const updatedObject = shallowClone(object);
      if (isJSONArray(updatedObject)) {
        updatedObject.splice(Number.parseInt(key2, 10), 1);
      }
      if (isJSONObject(updatedObject)) {
        delete updatedObject[key2];
      }
      return updatedObject;
    }
    const key = path[0];
    const updatedValue = deleteIn(object[key], path.slice(1));
    return applyProp(object, key, updatedValue);
  }
  function insertAt(document2, path, value) {
    const parentPath = path.slice(0, path.length - 1);
    const index = path[path.length - 1];
    return updateIn(document2, parentPath, (items) => {
      if (!Array.isArray(items)) {
        throw new TypeError(`Array expected at path ${JSON.stringify(parentPath)}`);
      }
      const updatedItems = shallowClone(items);
      updatedItems.splice(Number.parseInt(index, 10), 0, value);
      return updatedItems;
    });
  }
  function existsIn(document2, path) {
    if (document2 === void 0) {
      return false;
    }
    if (path.length === 0) {
      return true;
    }
    if (document2 === null) {
      return false;
    }
    return existsIn(document2[path[0]], path.slice(1));
  }

  // ../node_modules/immutable-json-patch/lib/esm/jsonPointer.js
  function parseJSONPointer(pointer) {
    const path = pointer.split("/");
    path.shift();
    return path.map((p) => p.replace(/~1/g, "/").replace(/~0/g, "~"));
  }
  function compileJSONPointer(path) {
    return path.map(compileJSONPointerProp).join("");
  }
  function compileJSONPointerProp(pathProp) {
    return `/${String(pathProp).replace(/~/g, "~0").replace(/\//g, "~1")}`;
  }

  // ../node_modules/immutable-json-patch/lib/esm/immutableJSONPatch.js
  function immutableJSONPatch(document2, operations, options) {
    let updatedDocument = document2;
    for (let i = 0; i < operations.length; i++) {
      validateJSONPatchOperation(operations[i]);
      let operation = operations[i];
      if (options?.before) {
        const result = options.before(updatedDocument, operation);
        if (result !== void 0) {
          if (result.document !== void 0) {
            updatedDocument = result.document;
          }
          if (result.json !== void 0) {
            throw new Error('Deprecation warning: returned object property ".json" has been renamed to ".document"');
          }
          if (result.operation !== void 0) {
            operation = result.operation;
          }
        }
      }
      const previousDocument = updatedDocument;
      const path = parsePath(updatedDocument, operation.path);
      if (operation.op === "add") {
        updatedDocument = add(updatedDocument, path, operation.value);
      } else if (operation.op === "remove") {
        updatedDocument = remove(updatedDocument, path);
      } else if (operation.op === "replace") {
        updatedDocument = replace(updatedDocument, path, operation.value);
      } else if (operation.op === "copy") {
        updatedDocument = copy(updatedDocument, path, parseFrom(operation.from));
      } else if (operation.op === "move") {
        updatedDocument = move(updatedDocument, path, parseFrom(operation.from));
      } else if (operation.op === "test") {
        test(updatedDocument, path, operation.value);
      } else {
        throw new Error(`Unknown JSONPatch operation ${JSON.stringify(operation)}`);
      }
      if (options?.after) {
        const result = options.after(updatedDocument, operation, previousDocument);
        if (result !== void 0) {
          updatedDocument = result;
        }
      }
    }
    return updatedDocument;
  }
  function replace(document2, path, value) {
    return existsIn(document2, path) ? setIn(document2, path, value) : document2;
  }
  function remove(document2, path) {
    return deleteIn(document2, path);
  }
  function add(document2, path, value) {
    if (isArrayItem(document2, path)) {
      return insertAt(document2, path, value);
    }
    return setIn(document2, path, value);
  }
  function copy(document2, path, from) {
    const value = getIn(document2, from);
    if (isArrayItem(document2, path)) {
      return insertAt(document2, path, value);
    }
    return setIn(document2, path, value);
  }
  function move(document2, path, from) {
    const value = getIn(document2, from);
    const removedJson = deleteIn(document2, from);
    return isArrayItem(removedJson, path) ? insertAt(removedJson, path, value) : setIn(removedJson, path, value);
  }
  function test(document2, path, value) {
    if (value === void 0) {
      throw new Error(`Test failed: no value provided (path: "${compileJSONPointer(path)}")`);
    }
    if (!existsIn(document2, path)) {
      throw new Error(`Test failed: path not found (path: "${compileJSONPointer(path)}")`);
    }
    const actualValue = getIn(document2, path);
    if (!isEqual(actualValue, value)) {
      throw new Error(`Test failed, value differs (path: "${compileJSONPointer(path)}")`);
    }
  }
  function isArrayItem(document2, path) {
    if (path.length === 0) {
      return false;
    }
    const parent = getIn(document2, initial(path));
    return Array.isArray(parent);
  }
  function resolvePathIndex(document2, path) {
    if (last(path) !== "-") {
      return path;
    }
    const parentPath = initial(path);
    const parent = getIn(document2, parentPath);
    return parentPath.concat(parent.length);
  }
  function validateJSONPatchOperation(operation) {
    const ops = ["add", "remove", "replace", "copy", "move", "test"];
    if (!ops.includes(operation.op)) {
      throw new Error(`Unknown JSONPatch op ${JSON.stringify(operation.op)}`);
    }
    if (typeof operation.path !== "string") {
      throw new Error(`Required property "path" missing or not a string in operation ${JSON.stringify(operation)}`);
    }
    if (operation.op === "copy" || operation.op === "move") {
      if (typeof operation.from !== "string") {
        throw new Error(`Required property "from" missing or not a string in operation ${JSON.stringify(operation)}`);
      }
    }
  }
  function parsePath(document2, pointer) {
    return resolvePathIndex(document2, parseJSONPointer(pointer));
  }
  function parseFrom(fromPointer) {
    return parseJSONPointer(fromPointer);
  }

  // ../node_modules/urlpattern-polyfill/dist/urlpattern.js
  var Pe = Object.defineProperty;
  var a = (e, t) => Pe(e, "name", { value: t, configurable: true });
  var P = class {
    constructor(t, r, n, c, l, f) {
      __publicField(this, "type", 3);
      __publicField(this, "name", "");
      __publicField(this, "prefix", "");
      __publicField(this, "value", "");
      __publicField(this, "suffix", "");
      __publicField(this, "modifier", 3);
      this.type = t, this.name = r, this.prefix = n, this.value = c, this.suffix = l, this.modifier = f;
    }
    hasCustomName() {
      return this.name !== "" && typeof this.name != "number";
    }
  };
  a(P, "Part");
  var Re = /[$_\p{ID_Start}]/u;
  var Ee = /[$_\u200C\u200D\p{ID_Continue}]/u;
  var v = ".*";
  function Oe(e, t) {
    return (t ? /^[\x00-\xFF]*$/ : /^[\x00-\x7F]*$/).test(e);
  }
  a(Oe, "isASCII");
  function D(e, t = false) {
    let r = [], n = 0;
    for (; n < e.length; ) {
      let c = e[n], l = a(function(f) {
        if (!t) throw new TypeError(f);
        r.push({ type: "INVALID_CHAR", index: n, value: e[n++] });
      }, "ErrorOrInvalid");
      if (c === "*") {
        r.push({ type: "ASTERISK", index: n, value: e[n++] });
        continue;
      }
      if (c === "+" || c === "?") {
        r.push({ type: "OTHER_MODIFIER", index: n, value: e[n++] });
        continue;
      }
      if (c === "\\") {
        r.push({ type: "ESCAPED_CHAR", index: n++, value: e[n++] });
        continue;
      }
      if (c === "{") {
        r.push({ type: "OPEN", index: n, value: e[n++] });
        continue;
      }
      if (c === "}") {
        r.push({ type: "CLOSE", index: n, value: e[n++] });
        continue;
      }
      if (c === ":") {
        let f = "", s = n + 1;
        for (; s < e.length; ) {
          let i = e.substr(s, 1);
          if (s === n + 1 && Re.test(i) || s !== n + 1 && Ee.test(i)) {
            f += e[s++];
            continue;
          }
          break;
        }
        if (!f) {
          l(`Missing parameter name at ${n}`);
          continue;
        }
        r.push({ type: "NAME", index: n, value: f }), n = s;
        continue;
      }
      if (c === "(") {
        let f = 1, s = "", i = n + 1, o = false;
        if (e[i] === "?") {
          l(`Pattern cannot start with "?" at ${i}`);
          continue;
        }
        for (; i < e.length; ) {
          if (!Oe(e[i], false)) {
            l(`Invalid character '${e[i]}' at ${i}.`), o = true;
            break;
          }
          if (e[i] === "\\") {
            s += e[i++] + e[i++];
            continue;
          }
          if (e[i] === ")") {
            if (f--, f === 0) {
              i++;
              break;
            }
          } else if (e[i] === "(" && (f++, e[i + 1] !== "?")) {
            l(`Capturing groups are not allowed at ${i}`), o = true;
            break;
          }
          s += e[i++];
        }
        if (o) continue;
        if (f) {
          l(`Unbalanced pattern at ${n}`);
          continue;
        }
        if (!s) {
          l(`Missing pattern at ${n}`);
          continue;
        }
        r.push({ type: "REGEX", index: n, value: s }), n = i;
        continue;
      }
      r.push({ type: "CHAR", index: n, value: e[n++] });
    }
    return r.push({ type: "END", index: n, value: "" }), r;
  }
  a(D, "lexer");
  function F(e, t = {}) {
    let r = D(e);
    t.delimiter ??= "/#?", t.prefixes ??= "./";
    let n = `[^${x(t.delimiter)}]+?`, c = [], l = 0, f = 0, s = "", i = /* @__PURE__ */ new Set(), o = a((u) => {
      if (f < r.length && r[f].type === u) return r[f++].value;
    }, "tryConsume"), h = a(() => o("OTHER_MODIFIER") ?? o("ASTERISK"), "tryConsumeModifier"), p = a((u) => {
      let d = o(u);
      if (d !== void 0) return d;
      let { type: g, index: y } = r[f];
      throw new TypeError(`Unexpected ${g} at ${y}, expected ${u}`);
    }, "mustConsume"), A = a(() => {
      let u = "", d;
      for (; d = o("CHAR") ?? o("ESCAPED_CHAR"); ) u += d;
      return u;
    }, "consumeText"), xe = a((u) => u, "DefaultEncodePart"), N = t.encodePart || xe, H = "", $ = a((u) => {
      H += u;
    }, "appendToPendingFixedValue"), M = a(() => {
      H.length && (c.push(new P(3, "", "", N(H), "", 3)), H = "");
    }, "maybeAddPartFromPendingFixedValue"), X = a((u, d, g, y, Z) => {
      let m = 3;
      switch (Z) {
        case "?":
          m = 1;
          break;
        case "*":
          m = 0;
          break;
        case "+":
          m = 2;
          break;
      }
      if (!d && !g && m === 3) {
        $(u);
        return;
      }
      if (M(), !d && !g) {
        if (!u) return;
        c.push(new P(3, "", "", N(u), "", m));
        return;
      }
      let S;
      g ? g === "*" ? S = v : S = g : S = n;
      let k = 2;
      S === n ? (k = 1, S = "") : S === v && (k = 0, S = "");
      let E;
      if (d ? E = d : g && (E = l++), i.has(E)) throw new TypeError(`Duplicate name '${E}'.`);
      i.add(E), c.push(new P(k, E, N(u), S, N(y), m));
    }, "addPart");
    for (; f < r.length; ) {
      let u = o("CHAR"), d = o("NAME"), g = o("REGEX");
      if (!d && !g && (g = o("ASTERISK")), d || g) {
        let m = u ?? "";
        t.prefixes.indexOf(m) === -1 && ($(m), m = ""), M();
        let S = h();
        X(m, d, g, "", S);
        continue;
      }
      let y = u ?? o("ESCAPED_CHAR");
      if (y) {
        $(y);
        continue;
      }
      if (o("OPEN")) {
        let m = A(), S = o("NAME"), k = o("REGEX");
        !S && !k && (k = o("ASTERISK"));
        let E = A();
        p("CLOSE");
        let be = h();
        X(m, S, k, E, be);
        continue;
      }
      M(), p("END");
    }
    return c;
  }
  a(F, "parse");
  function x(e) {
    return e.replace(/([.+*?^${}()[\]|/\\])/g, "\\$1");
  }
  a(x, "escapeString");
  function B(e) {
    return e && e.ignoreCase ? "ui" : "u";
  }
  a(B, "flags");
  function q(e, t, r) {
    return W(F(e, r), t, r);
  }
  a(q, "stringToRegexp");
  function T(e) {
    switch (e) {
      case 0:
        return "*";
      case 1:
        return "?";
      case 2:
        return "+";
      case 3:
        return "";
    }
  }
  a(T, "modifierToString");
  function W(e, t, r = {}) {
    r.delimiter ??= "/#?", r.prefixes ??= "./", r.sensitive ??= false, r.strict ??= false, r.end ??= true, r.start ??= true, r.endsWith = "";
    let n = r.start ? "^" : "";
    for (let s of e) {
      if (s.type === 3) {
        s.modifier === 3 ? n += x(s.value) : n += `(?:${x(s.value)})${T(s.modifier)}`;
        continue;
      }
      t && t.push(s.name);
      let i = `[^${x(r.delimiter)}]+?`, o = s.value;
      if (s.type === 1 ? o = i : s.type === 0 && (o = v), !s.prefix.length && !s.suffix.length) {
        s.modifier === 3 || s.modifier === 1 ? n += `(${o})${T(s.modifier)}` : n += `((?:${o})${T(s.modifier)})`;
        continue;
      }
      if (s.modifier === 3 || s.modifier === 1) {
        n += `(?:${x(s.prefix)}(${o})${x(s.suffix)})`, n += T(s.modifier);
        continue;
      }
      n += `(?:${x(s.prefix)}`, n += `((?:${o})(?:`, n += x(s.suffix), n += x(s.prefix), n += `(?:${o}))*)${x(s.suffix)})`, s.modifier === 0 && (n += "?");
    }
    let c = `[${x(r.endsWith)}]|$`, l = `[${x(r.delimiter)}]`;
    if (r.end) return r.strict || (n += `${l}?`), r.endsWith.length ? n += `(?=${c})` : n += "$", new RegExp(n, B(r));
    r.strict || (n += `(?:${l}(?=${c}))?`);
    let f = false;
    if (e.length) {
      let s = e[e.length - 1];
      s.type === 3 && s.modifier === 3 && (f = r.delimiter.indexOf(s) > -1);
    }
    return f || (n += `(?=${l}|${c})`), new RegExp(n, B(r));
  }
  a(W, "partsToRegexp");
  var b = { delimiter: "", prefixes: "", sensitive: true, strict: true };
  var J = { delimiter: ".", prefixes: "", sensitive: true, strict: true };
  var Q = { delimiter: "/", prefixes: "/", sensitive: true, strict: true };
  function ee(e, t) {
    return e.length ? e[0] === "/" ? true : !t || e.length < 2 ? false : (e[0] == "\\" || e[0] == "{") && e[1] == "/" : false;
  }
  a(ee, "isAbsolutePathname");
  function te(e, t) {
    return e.startsWith(t) ? e.substring(t.length, e.length) : e;
  }
  a(te, "maybeStripPrefix");
  function ke(e, t) {
    return e.endsWith(t) ? e.substr(0, e.length - t.length) : e;
  }
  a(ke, "maybeStripSuffix");
  function _(e) {
    return !e || e.length < 2 ? false : e[0] === "[" || (e[0] === "\\" || e[0] === "{") && e[1] === "[";
  }
  a(_, "treatAsIPv6Hostname");
  var re = ["ftp", "file", "http", "https", "ws", "wss"];
  function U(e) {
    if (!e) return true;
    for (let t of re) if (e.test(t)) return true;
    return false;
  }
  a(U, "isSpecialScheme");
  function ne(e, t) {
    if (e = te(e, "#"), t || e === "") return e;
    let r = new URL("https://example.com");
    return r.hash = e, r.hash ? r.hash.substring(1, r.hash.length) : "";
  }
  a(ne, "canonicalizeHash");
  function se(e, t) {
    if (e = te(e, "?"), t || e === "") return e;
    let r = new URL("https://example.com");
    return r.search = e, r.search ? r.search.substring(1, r.search.length) : "";
  }
  a(se, "canonicalizeSearch");
  function ie(e, t) {
    return t || e === "" ? e : _(e) ? K(e) : j(e);
  }
  a(ie, "canonicalizeHostname");
  function ae(e, t) {
    if (t || e === "") return e;
    let r = new URL("https://example.com");
    return r.password = e, r.password;
  }
  a(ae, "canonicalizePassword");
  function oe(e, t) {
    if (t || e === "") return e;
    let r = new URL("https://example.com");
    return r.username = e, r.username;
  }
  a(oe, "canonicalizeUsername");
  function ce(e, t, r) {
    if (r || e === "") return e;
    if (t && !re.includes(t)) return new URL(`${t}:${e}`).pathname;
    let n = e[0] == "/";
    return e = new URL(n ? e : "/-" + e, "https://example.com").pathname, n || (e = e.substring(2, e.length)), e;
  }
  a(ce, "canonicalizePathname");
  function le(e, t, r) {
    return z(t) === e && (e = ""), r || e === "" ? e : G(e);
  }
  a(le, "canonicalizePort");
  function fe(e, t) {
    return e = ke(e, ":"), t || e === "" ? e : w(e);
  }
  a(fe, "canonicalizeProtocol");
  function z(e) {
    switch (e) {
      case "ws":
      case "http":
        return "80";
      case "wws":
      case "https":
        return "443";
      case "ftp":
        return "21";
      default:
        return "";
    }
  }
  a(z, "defaultPortForProtocol");
  function w(e) {
    if (e === "") return e;
    if (/^[-+.A-Za-z0-9]*$/.test(e)) return e.toLowerCase();
    throw new TypeError(`Invalid protocol '${e}'.`);
  }
  a(w, "protocolEncodeCallback");
  function he(e) {
    if (e === "") return e;
    let t = new URL("https://example.com");
    return t.username = e, t.username;
  }
  a(he, "usernameEncodeCallback");
  function ue(e) {
    if (e === "") return e;
    let t = new URL("https://example.com");
    return t.password = e, t.password;
  }
  a(ue, "passwordEncodeCallback");
  function j(e) {
    if (e === "") return e;
    if (/[\t\n\r #%/:<>?@[\]^\\|]/g.test(e)) throw new TypeError(`Invalid hostname '${e}'`);
    let t = new URL("https://example.com");
    return t.hostname = e, t.hostname;
  }
  a(j, "hostnameEncodeCallback");
  function K(e) {
    if (e === "") return e;
    if (/[^0-9a-fA-F[\]:]/g.test(e)) throw new TypeError(`Invalid IPv6 hostname '${e}'`);
    return e.toLowerCase();
  }
  a(K, "ipv6HostnameEncodeCallback");
  function G(e) {
    if (e === "" || /^[0-9]*$/.test(e) && parseInt(e) <= 65535) return e;
    throw new TypeError(`Invalid port '${e}'.`);
  }
  a(G, "portEncodeCallback");
  function de(e) {
    if (e === "") return e;
    let t = new URL("https://example.com");
    return t.pathname = e[0] !== "/" ? "/-" + e : e, e[0] !== "/" ? t.pathname.substring(2, t.pathname.length) : t.pathname;
  }
  a(de, "standardURLPathnameEncodeCallback");
  function pe(e) {
    return e === "" ? e : new URL(`data:${e}`).pathname;
  }
  a(pe, "pathURLPathnameEncodeCallback");
  function ge(e) {
    if (e === "") return e;
    let t = new URL("https://example.com");
    return t.search = e, t.search.substring(1, t.search.length);
  }
  a(ge, "searchEncodeCallback");
  function me(e) {
    if (e === "") return e;
    let t = new URL("https://example.com");
    return t.hash = e, t.hash.substring(1, t.hash.length);
  }
  a(me, "hashEncodeCallback");
  var _i, _n, _t, _e, _s, _l, _o, _d, _p, _g, _C_instances, r_fn, R_fn, b_fn, u_fn, m_fn, a_fn, P_fn, E_fn, S_fn, O_fn, k_fn, x_fn, h_fn, f_fn, T_fn, A_fn, y_fn, w_fn, c_fn, C_fn, _a;
  var C = (_a = class {
    constructor(t) {
      __privateAdd(this, _C_instances);
      __privateAdd(this, _i);
      __privateAdd(this, _n, []);
      __privateAdd(this, _t, {});
      __privateAdd(this, _e, 0);
      __privateAdd(this, _s, 1);
      __privateAdd(this, _l, 0);
      __privateAdd(this, _o, 0);
      __privateAdd(this, _d, 0);
      __privateAdd(this, _p, 0);
      __privateAdd(this, _g, false);
      __privateSet(this, _i, t);
    }
    get result() {
      return __privateGet(this, _t);
    }
    parse() {
      for (__privateSet(this, _n, D(__privateGet(this, _i), true)); __privateGet(this, _e) < __privateGet(this, _n).length; __privateSet(this, _e, __privateGet(this, _e) + __privateGet(this, _s))) {
        if (__privateSet(this, _s, 1), __privateGet(this, _n)[__privateGet(this, _e)].type === "END") {
          if (__privateGet(this, _o) === 0) {
            __privateMethod(this, _C_instances, b_fn).call(this), __privateMethod(this, _C_instances, f_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 9, 1) : __privateMethod(this, _C_instances, h_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 8, 1) : __privateMethod(this, _C_instances, r_fn).call(this, 7, 0);
            continue;
          } else if (__privateGet(this, _o) === 2) {
            __privateMethod(this, _C_instances, u_fn).call(this, 5);
            continue;
          }
          __privateMethod(this, _C_instances, r_fn).call(this, 10, 0);
          break;
        }
        if (__privateGet(this, _d) > 0) if (__privateMethod(this, _C_instances, A_fn).call(this)) __privateSet(this, _d, __privateGet(this, _d) - 1);
        else continue;
        if (__privateMethod(this, _C_instances, T_fn).call(this)) {
          __privateSet(this, _d, __privateGet(this, _d) + 1);
          continue;
        }
        switch (__privateGet(this, _o)) {
          case 0:
            __privateMethod(this, _C_instances, P_fn).call(this) && __privateMethod(this, _C_instances, u_fn).call(this, 1);
            break;
          case 1:
            if (__privateMethod(this, _C_instances, P_fn).call(this)) {
              __privateMethod(this, _C_instances, C_fn).call(this);
              let t = 7, r = 1;
              __privateMethod(this, _C_instances, E_fn).call(this) ? (t = 2, r = 3) : __privateGet(this, _g) && (t = 2), __privateMethod(this, _C_instances, r_fn).call(this, t, r);
            }
            break;
          case 2:
            __privateMethod(this, _C_instances, S_fn).call(this) ? __privateMethod(this, _C_instances, u_fn).call(this, 3) : (__privateMethod(this, _C_instances, x_fn).call(this) || __privateMethod(this, _C_instances, h_fn).call(this) || __privateMethod(this, _C_instances, f_fn).call(this)) && __privateMethod(this, _C_instances, u_fn).call(this, 5);
            break;
          case 3:
            __privateMethod(this, _C_instances, O_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 4, 1) : __privateMethod(this, _C_instances, S_fn).call(this) && __privateMethod(this, _C_instances, r_fn).call(this, 5, 1);
            break;
          case 4:
            __privateMethod(this, _C_instances, S_fn).call(this) && __privateMethod(this, _C_instances, r_fn).call(this, 5, 1);
            break;
          case 5:
            __privateMethod(this, _C_instances, y_fn).call(this) ? __privateSet(this, _p, __privateGet(this, _p) + 1) : __privateMethod(this, _C_instances, w_fn).call(this) && __privateSet(this, _p, __privateGet(this, _p) - 1), __privateMethod(this, _C_instances, k_fn).call(this) && !__privateGet(this, _p) ? __privateMethod(this, _C_instances, r_fn).call(this, 6, 1) : __privateMethod(this, _C_instances, x_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 7, 0) : __privateMethod(this, _C_instances, h_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 8, 1) : __privateMethod(this, _C_instances, f_fn).call(this) && __privateMethod(this, _C_instances, r_fn).call(this, 9, 1);
            break;
          case 6:
            __privateMethod(this, _C_instances, x_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 7, 0) : __privateMethod(this, _C_instances, h_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 8, 1) : __privateMethod(this, _C_instances, f_fn).call(this) && __privateMethod(this, _C_instances, r_fn).call(this, 9, 1);
            break;
          case 7:
            __privateMethod(this, _C_instances, h_fn).call(this) ? __privateMethod(this, _C_instances, r_fn).call(this, 8, 1) : __privateMethod(this, _C_instances, f_fn).call(this) && __privateMethod(this, _C_instances, r_fn).call(this, 9, 1);
            break;
          case 8:
            __privateMethod(this, _C_instances, f_fn).call(this) && __privateMethod(this, _C_instances, r_fn).call(this, 9, 1);
            break;
          case 9:
            break;
          case 10:
            break;
        }
      }
      __privateGet(this, _t).hostname !== void 0 && __privateGet(this, _t).port === void 0 && (__privateGet(this, _t).port = "");
    }
  }, _i = new WeakMap(), _n = new WeakMap(), _t = new WeakMap(), _e = new WeakMap(), _s = new WeakMap(), _l = new WeakMap(), _o = new WeakMap(), _d = new WeakMap(), _p = new WeakMap(), _g = new WeakMap(), _C_instances = new WeakSet(), r_fn = function(t, r) {
    switch (__privateGet(this, _o)) {
      case 0:
        break;
      case 1:
        __privateGet(this, _t).protocol = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 2:
        break;
      case 3:
        __privateGet(this, _t).username = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 4:
        __privateGet(this, _t).password = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 5:
        __privateGet(this, _t).hostname = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 6:
        __privateGet(this, _t).port = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 7:
        __privateGet(this, _t).pathname = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 8:
        __privateGet(this, _t).search = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 9:
        __privateGet(this, _t).hash = __privateMethod(this, _C_instances, c_fn).call(this);
        break;
      case 10:
        break;
    }
    __privateGet(this, _o) !== 0 && t !== 10 && ([1, 2, 3, 4].includes(__privateGet(this, _o)) && [6, 7, 8, 9].includes(t) && (__privateGet(this, _t).hostname ??= ""), [1, 2, 3, 4, 5, 6].includes(__privateGet(this, _o)) && [8, 9].includes(t) && (__privateGet(this, _t).pathname ??= __privateGet(this, _g) ? "/" : ""), [1, 2, 3, 4, 5, 6, 7].includes(__privateGet(this, _o)) && t === 9 && (__privateGet(this, _t).search ??= "")), __privateMethod(this, _C_instances, R_fn).call(this, t, r);
  }, R_fn = function(t, r) {
    __privateSet(this, _o, t), __privateSet(this, _l, __privateGet(this, _e) + r), __privateSet(this, _e, __privateGet(this, _e) + r), __privateSet(this, _s, 0);
  }, b_fn = function() {
    __privateSet(this, _e, __privateGet(this, _l)), __privateSet(this, _s, 0);
  }, u_fn = function(t) {
    __privateMethod(this, _C_instances, b_fn).call(this), __privateSet(this, _o, t);
  }, m_fn = function(t) {
    return t < 0 && (t = __privateGet(this, _n).length - t), t < __privateGet(this, _n).length ? __privateGet(this, _n)[t] : __privateGet(this, _n)[__privateGet(this, _n).length - 1];
  }, a_fn = function(t, r) {
    let n = __privateMethod(this, _C_instances, m_fn).call(this, t);
    return n.value === r && (n.type === "CHAR" || n.type === "ESCAPED_CHAR" || n.type === "INVALID_CHAR");
  }, P_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), ":");
  }, E_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e) + 1, "/") && __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e) + 2, "/");
  }, S_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), "@");
  }, O_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), ":");
  }, k_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), ":");
  }, x_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), "/");
  }, h_fn = function() {
    if (__privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), "?")) return true;
    if (__privateGet(this, _n)[__privateGet(this, _e)].value !== "?") return false;
    let t = __privateMethod(this, _C_instances, m_fn).call(this, __privateGet(this, _e) - 1);
    return t.type !== "NAME" && t.type !== "REGEX" && t.type !== "CLOSE" && t.type !== "ASTERISK";
  }, f_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), "#");
  }, T_fn = function() {
    return __privateGet(this, _n)[__privateGet(this, _e)].type == "OPEN";
  }, A_fn = function() {
    return __privateGet(this, _n)[__privateGet(this, _e)].type == "CLOSE";
  }, y_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), "[");
  }, w_fn = function() {
    return __privateMethod(this, _C_instances, a_fn).call(this, __privateGet(this, _e), "]");
  }, c_fn = function() {
    let t = __privateGet(this, _n)[__privateGet(this, _e)], r = __privateMethod(this, _C_instances, m_fn).call(this, __privateGet(this, _l)).index;
    return __privateGet(this, _i).substring(r, t.index);
  }, C_fn = function() {
    let t = {};
    Object.assign(t, b), t.encodePart = w;
    let r = q(__privateMethod(this, _C_instances, c_fn).call(this), void 0, t);
    __privateSet(this, _g, U(r));
  }, _a);
  a(C, "Parser");
  var V = ["protocol", "username", "password", "hostname", "port", "pathname", "search", "hash"];
  var O = "*";
  function Se(e, t) {
    if (typeof e != "string") throw new TypeError("parameter 1 is not of type 'string'.");
    let r = new URL(e, t);
    return { protocol: r.protocol.substring(0, r.protocol.length - 1), username: r.username, password: r.password, hostname: r.hostname, port: r.port, pathname: r.pathname, search: r.search !== "" ? r.search.substring(1, r.search.length) : void 0, hash: r.hash !== "" ? r.hash.substring(1, r.hash.length) : void 0 };
  }
  a(Se, "extractValues");
  function R(e, t) {
    return t ? I(e) : e;
  }
  a(R, "processBaseURLString");
  function L(e, t, r) {
    let n;
    if (typeof t.baseURL == "string") try {
      n = new URL(t.baseURL), t.protocol === void 0 && (e.protocol = R(n.protocol.substring(0, n.protocol.length - 1), r)), !r && t.protocol === void 0 && t.hostname === void 0 && t.port === void 0 && t.username === void 0 && (e.username = R(n.username, r)), !r && t.protocol === void 0 && t.hostname === void 0 && t.port === void 0 && t.username === void 0 && t.password === void 0 && (e.password = R(n.password, r)), t.protocol === void 0 && t.hostname === void 0 && (e.hostname = R(n.hostname, r)), t.protocol === void 0 && t.hostname === void 0 && t.port === void 0 && (e.port = R(n.port, r)), t.protocol === void 0 && t.hostname === void 0 && t.port === void 0 && t.pathname === void 0 && (e.pathname = R(n.pathname, r)), t.protocol === void 0 && t.hostname === void 0 && t.port === void 0 && t.pathname === void 0 && t.search === void 0 && (e.search = R(n.search.substring(1, n.search.length), r)), t.protocol === void 0 && t.hostname === void 0 && t.port === void 0 && t.pathname === void 0 && t.search === void 0 && t.hash === void 0 && (e.hash = R(n.hash.substring(1, n.hash.length), r));
    } catch {
      throw new TypeError(`invalid baseURL '${t.baseURL}'.`);
    }
    if (typeof t.protocol == "string" && (e.protocol = fe(t.protocol, r)), typeof t.username == "string" && (e.username = oe(t.username, r)), typeof t.password == "string" && (e.password = ae(t.password, r)), typeof t.hostname == "string" && (e.hostname = ie(t.hostname, r)), typeof t.port == "string" && (e.port = le(t.port, e.protocol, r)), typeof t.pathname == "string") {
      if (e.pathname = t.pathname, n && !ee(e.pathname, r)) {
        let c = n.pathname.lastIndexOf("/");
        c >= 0 && (e.pathname = R(n.pathname.substring(0, c + 1), r) + e.pathname);
      }
      e.pathname = ce(e.pathname, e.protocol, r);
    }
    return typeof t.search == "string" && (e.search = se(t.search, r)), typeof t.hash == "string" && (e.hash = ne(t.hash, r)), e;
  }
  a(L, "applyInit");
  function I(e) {
    return e.replace(/([+*?:{}()\\])/g, "\\$1");
  }
  a(I, "escapePatternString");
  function Te(e) {
    return e.replace(/([.+*?^${}()[\]|/\\])/g, "\\$1");
  }
  a(Te, "escapeRegexpString");
  function Ae(e, t) {
    t.delimiter ??= "/#?", t.prefixes ??= "./", t.sensitive ??= false, t.strict ??= false, t.end ??= true, t.start ??= true, t.endsWith = "";
    let r = ".*", n = `[^${Te(t.delimiter)}]+?`, c = /[$_\u200C\u200D\p{ID_Continue}]/u, l = "";
    for (let f = 0; f < e.length; ++f) {
      let s = e[f];
      if (s.type === 3) {
        if (s.modifier === 3) {
          l += I(s.value);
          continue;
        }
        l += `{${I(s.value)}}${T(s.modifier)}`;
        continue;
      }
      let i = s.hasCustomName(), o = !!s.suffix.length || !!s.prefix.length && (s.prefix.length !== 1 || !t.prefixes.includes(s.prefix)), h = f > 0 ? e[f - 1] : null, p = f < e.length - 1 ? e[f + 1] : null;
      if (!o && i && s.type === 1 && s.modifier === 3 && p && !p.prefix.length && !p.suffix.length) if (p.type === 3) {
        let A = p.value.length > 0 ? p.value[0] : "";
        o = c.test(A);
      } else o = !p.hasCustomName();
      if (!o && !s.prefix.length && h && h.type === 3) {
        let A = h.value[h.value.length - 1];
        o = t.prefixes.includes(A);
      }
      o && (l += "{"), l += I(s.prefix), i && (l += `:${s.name}`), s.type === 2 ? l += `(${s.value})` : s.type === 1 ? i || (l += `(${n})`) : s.type === 0 && (!i && (!h || h.type === 3 || h.modifier !== 3 || o || s.prefix !== "") ? l += "*" : l += `(${r})`), s.type === 1 && i && s.suffix.length && c.test(s.suffix[0]) && (l += "\\"), l += I(s.suffix), o && (l += "}"), s.modifier !== 3 && (l += T(s.modifier));
    }
    return l;
  }
  a(Ae, "partsToPattern");
  var _i2, _n2, _t2, _e2, _s2, _l2, _a2;
  var Y = (_a2 = class {
    constructor(t = {}, r, n) {
      __privateAdd(this, _i2);
      __privateAdd(this, _n2, {});
      __privateAdd(this, _t2, {});
      __privateAdd(this, _e2, {});
      __privateAdd(this, _s2, {});
      __privateAdd(this, _l2, false);
      try {
        let c;
        if (typeof r == "string" ? c = r : n = r, typeof t == "string") {
          let i = new C(t);
          if (i.parse(), t = i.result, c === void 0 && typeof t.protocol != "string") throw new TypeError("A base URL must be provided for a relative constructor string.");
          t.baseURL = c;
        } else {
          if (!t || typeof t != "object") throw new TypeError("parameter 1 is not of type 'string' and cannot convert to dictionary.");
          if (c) throw new TypeError("parameter 1 is not of type 'string'.");
        }
        typeof n > "u" && (n = { ignoreCase: false });
        let l = { ignoreCase: n.ignoreCase === true }, f = { pathname: O, protocol: O, username: O, password: O, hostname: O, port: O, search: O, hash: O };
        __privateSet(this, _i2, L(f, t, true)), z(__privateGet(this, _i2).protocol) === __privateGet(this, _i2).port && (__privateGet(this, _i2).port = "");
        let s;
        for (s of V) {
          if (!(s in __privateGet(this, _i2))) continue;
          let i = {}, o = __privateGet(this, _i2)[s];
          switch (__privateGet(this, _t2)[s] = [], s) {
            case "protocol":
              Object.assign(i, b), i.encodePart = w;
              break;
            case "username":
              Object.assign(i, b), i.encodePart = he;
              break;
            case "password":
              Object.assign(i, b), i.encodePart = ue;
              break;
            case "hostname":
              Object.assign(i, J), _(o) ? i.encodePart = K : i.encodePart = j;
              break;
            case "port":
              Object.assign(i, b), i.encodePart = G;
              break;
            case "pathname":
              U(__privateGet(this, _n2).protocol) ? (Object.assign(i, Q, l), i.encodePart = de) : (Object.assign(i, b, l), i.encodePart = pe);
              break;
            case "search":
              Object.assign(i, b, l), i.encodePart = ge;
              break;
            case "hash":
              Object.assign(i, b, l), i.encodePart = me;
              break;
          }
          try {
            __privateGet(this, _s2)[s] = F(o, i), __privateGet(this, _n2)[s] = W(__privateGet(this, _s2)[s], __privateGet(this, _t2)[s], i), __privateGet(this, _e2)[s] = Ae(__privateGet(this, _s2)[s], i), __privateSet(this, _l2, __privateGet(this, _l2) || __privateGet(this, _s2)[s].some((h) => h.type === 2));
          } catch {
            throw new TypeError(`invalid ${s} pattern '${__privateGet(this, _i2)[s]}'.`);
          }
        }
      } catch (c) {
        throw new TypeError(`Failed to construct 'URLPattern': ${c.message}`);
      }
    }
    get [Symbol.toStringTag]() {
      return "URLPattern";
    }
    test(t = {}, r) {
      let n = { pathname: "", protocol: "", username: "", password: "", hostname: "", port: "", search: "", hash: "" };
      if (typeof t != "string" && r) throw new TypeError("parameter 1 is not of type 'string'.");
      if (typeof t > "u") return false;
      try {
        typeof t == "object" ? n = L(n, t, false) : n = L(n, Se(t, r), false);
      } catch {
        return false;
      }
      let c;
      for (c of V) if (!__privateGet(this, _n2)[c].exec(n[c])) return false;
      return true;
    }
    exec(t = {}, r) {
      let n = { pathname: "", protocol: "", username: "", password: "", hostname: "", port: "", search: "", hash: "" };
      if (typeof t != "string" && r) throw new TypeError("parameter 1 is not of type 'string'.");
      if (typeof t > "u") return;
      try {
        typeof t == "object" ? n = L(n, t, false) : n = L(n, Se(t, r), false);
      } catch {
        return null;
      }
      let c = {};
      r ? c.inputs = [t, r] : c.inputs = [t];
      let l;
      for (l of V) {
        let f = __privateGet(this, _n2)[l].exec(n[l]);
        if (!f) return null;
        let s = {};
        for (let [i, o] of __privateGet(this, _t2)[l].entries()) if (typeof o == "string" || typeof o == "number") {
          let h = f[i + 1];
          s[o] = h;
        }
        c[l] = { input: n[l] ?? "", groups: s };
      }
      return c;
    }
    static compareComponent(t, r, n) {
      let c = a((i, o) => {
        for (let h of ["type", "modifier", "prefix", "value", "suffix"]) {
          if (i[h] < o[h]) return -1;
          if (i[h] === o[h]) continue;
          return 1;
        }
        return 0;
      }, "comparePart"), l = new P(3, "", "", "", "", 3), f = new P(0, "", "", "", "", 3), s = a((i, o) => {
        let h = 0;
        for (; h < Math.min(i.length, o.length); ++h) {
          let p = c(i[h], o[h]);
          if (p) return p;
        }
        return i.length === o.length ? 0 : c(i[h] ?? l, o[h] ?? l);
      }, "comparePartList");
      return !__privateGet(r, _e2)[t] && !__privateGet(n, _e2)[t] ? 0 : __privateGet(r, _e2)[t] && !__privateGet(n, _e2)[t] ? s(__privateGet(r, _s2)[t], [f]) : !__privateGet(r, _e2)[t] && __privateGet(n, _e2)[t] ? s([f], __privateGet(n, _s2)[t]) : s(__privateGet(r, _s2)[t], __privateGet(n, _s2)[t]);
    }
    get protocol() {
      return __privateGet(this, _e2).protocol;
    }
    get username() {
      return __privateGet(this, _e2).username;
    }
    get password() {
      return __privateGet(this, _e2).password;
    }
    get hostname() {
      return __privateGet(this, _e2).hostname;
    }
    get port() {
      return __privateGet(this, _e2).port;
    }
    get pathname() {
      return __privateGet(this, _e2).pathname;
    }
    get search() {
      return __privateGet(this, _e2).search;
    }
    get hash() {
      return __privateGet(this, _e2).hash;
    }
    get hasRegExpGroups() {
      return __privateGet(this, _l2);
    }
  }, _i2 = new WeakMap(), _n2 = new WeakMap(), _t2 = new WeakMap(), _e2 = new WeakMap(), _s2 = new WeakMap(), _l2 = new WeakMap(), _a2);
  a(Y, "URLPattern");

  // ../node_modules/urlpattern-polyfill/index.js
  if (!globalThis.URLPattern) {
    globalThis.URLPattern = Y;
  }

  // src/config-feature.js
  var RELEASE_VERSION_PATTERN = /^\d+\.\d+\.\d+$/;
  var _bundledConfig, _args;
  var ConfigFeature = class {
    /**
     * @param {string} name
     * @param {import('./content-scope-features.js').LoadArgs} args
     */
    constructor(name, args) {
      /** @type {import('./utils.js').RemoteConfig | undefined} */
      __privateAdd(this, _bundledConfig);
      /** @type {string} */
      __publicField(this, "name");
      /**
       * @type {{
       *   debug?: boolean,
       *   platform: import('./utils.js').Platform,
       *   desktopModeEnabled?: boolean,
       *   forcedZoomEnabled?: boolean,
       *   featureSettings?: Record<string, unknown>,
       *   assets?: import('./content-feature.js').AssetConfig | undefined,
       *   site: import('./content-feature.js').Site,
       *   messagingConfig?: import('@duckduckgo/messaging').MessagingConfig,
       *   messagingContextName: string,
       *   currentCohorts?: Array<{feature: string, cohort: string, subfeature: string}>,
       *   trackerData?: import('./features/tracker-protection/tracker-resolver.js').TrackerData,
       *   disableScriptSurrogateInjection?: boolean,
       * } | null}
       */
      __privateAdd(this, _args);
      this.name = name;
      const { bundledConfig, site, platform } = args;
      __privateSet(this, _bundledConfig, bundledConfig);
      __privateSet(this, _args, args);
      if (__privateGet(this, _bundledConfig) && __privateGet(this, _args)) {
        const enabledFeatures = computeEnabledFeatures(__privateGet(this, _bundledConfig), site.domain, platform);
        __privateGet(this, _args).featureSettings = parseFeatureSettings(__privateGet(this, _bundledConfig), enabledFeatures);
      }
    }
    /**
     * Call this when the top URL has changed, to recompute the site object.
     * This is used to update the path matching for urlPattern.
     */
    recomputeSiteObject() {
      if (__privateGet(this, _args)) {
        __privateGet(this, _args).site = computeLimitedSiteObject();
      }
    }
    get args() {
      return __privateGet(this, _args);
    }
    set args(args) {
      __privateSet(this, _args, args);
    }
    get featureSettings() {
      return __privateGet(this, _args)?.featureSettings;
    }
    /**
     * Getter for injectName, will be overridden by subclasses (namely ContentFeature)
     * @returns {string | undefined}
     */
    get injectName() {
      return void 0;
    }
    /**
     * Getter for the C-S-S release version, will be overridden by subclasses (namely ContentFeature)
     * @returns {string | null}
     */
    get contentScopeScriptsVersion() {
      return null;
    }
    /**
     * Given a config key, interpret the value as a list of conditionals objects, and return the elements that match the current page
     * Consider in your feature using patchSettings instead as per `getFeatureSetting`.
     * @param {string} featureKeyName
     * @return {ConditionalSettingEntry[]}
     * @protected
     */
    matchConditionalFeatureSetting(featureKeyName) {
      const conditionalChanges = this._getFeatureSettings()?.[featureKeyName] || [];
      return conditionalChanges.filter((rule) => {
        let condition = rule.condition;
        if (condition === void 0 && rule.domain !== void 0) {
          condition = this._domainToConditonBlocks(rule.domain);
        }
        if (condition === void 0) return true;
        return this._matchConditionalBlockOrArray(condition);
      });
    }
    /**
     * Takes a list of domains and returns a list of condition blocks
     * @param {string|string[]} domain
     * @returns {ConditionBlock[]}
     */
    _domainToConditonBlocks(domain) {
      if (Array.isArray(domain)) {
        return domain.map((domain2) => ({ domain: domain2 }));
      } else {
        return [{ domain }];
      }
    }
    /**
     * Takes multiple conditional blocks and returns true if any apply.
     * @param {ConditionBlockOrArray} conditionBlock
     * @returns {boolean}
     */
    _matchConditionalBlockOrArray(conditionBlock) {
      if (Array.isArray(conditionBlock)) {
        return conditionBlock.some((block) => this._matchConditionalBlock(block));
      }
      return this._matchConditionalBlock(conditionBlock);
    }
    /**
     * Takes a conditional block and returns true if it applies.
     * All conditions must be met to return true.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchConditionalBlock(conditionBlock) {
      const conditionChecks = {
        domain: this._matchDomainConditional,
        context: this._matchContextConditional,
        urlPattern: this._matchUrlPatternConditional,
        experiment: this._matchExperimentConditional,
        minSupportedVersion: this._matchMinSupportedVersion,
        maxSupportedVersion: this._matchMaxSupportedVersion,
        minContentScopeScriptsVersion: this._matchMinContentScopeScriptsVersion,
        maxContentScopeScriptsVersion: this._matchMaxContentScopeScriptsVersion,
        injectName: this._matchInjectNameConditional,
        internal: this._matchInternalConditional,
        preview: this._matchPreviewConditional
      };
      for (const key in conditionBlock) {
        if (!conditionChecks[key]) {
          return false;
        } else if (!conditionChecks[key].call(this, conditionBlock)) {
          return false;
        }
      }
      return true;
    }
    /**
     * Takes a condition block and returns true if the current experiment matches the experimentName and cohort.
     * Expects:
     * ```json
     * {
     *   "experiment": {
     *      "experimentName": "experimentName",
     *      "cohort": "cohort-name"
     *    }
     * }
     * ```
     * Where featureName "contentScopeExperiments" has a subfeature "experimentName" and cohort "cohort-name"
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchExperimentConditional(conditionBlock) {
      if (!conditionBlock.experiment) return false;
      const experiment = conditionBlock.experiment;
      if (!experiment.experimentName || !experiment.cohort) return false;
      const currentCohorts = this.args?.currentCohorts;
      if (!currentCohorts) return false;
      return currentCohorts.some((cohort) => {
        return cohort.feature === "contentScopeExperiments" && cohort.subfeature === experiment.experimentName && cohort.cohort === experiment.cohort;
      });
    }
    /**
     * Takes a condition block and returns true if the current context matches the context.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchContextConditional(conditionBlock) {
      if (!conditionBlock.context) return false;
      const isFrame = window.self !== window.top;
      if (conditionBlock.context.frame && isFrame) {
        return true;
      }
      if (conditionBlock.context.top && !isFrame) {
        return true;
      }
      return false;
    }
    /**
     * Takes a condtion block and returns true if the current url matches the urlPattern.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchUrlPatternConditional(conditionBlock) {
      const url = this.args?.site.url;
      if (!url) return false;
      if (typeof conditionBlock.urlPattern === "string") {
        return new Y(conditionBlock.urlPattern, url).test(url);
      }
      const pattern = new Y(conditionBlock.urlPattern);
      return pattern.test(url);
    }
    /**
     * Takes a condition block and returns true if the current domain matches the domain.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchDomainConditional(conditionBlock) {
      if (!conditionBlock.domain) return false;
      const domain = this.args?.site.domain;
      if (!domain) return false;
      if (Array.isArray(conditionBlock.domain)) {
        return false;
      }
      return matchHostname(domain, conditionBlock.domain);
    }
    /**
     * Takes a condition block and returns true if the current inject name matches the injectName.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchInjectNameConditional(conditionBlock) {
      if (!conditionBlock.injectName) return false;
      const currentInjectName = this.injectName;
      if (!currentInjectName) return false;
      return conditionBlock.injectName === currentInjectName;
    }
    /**
     * Takes a condition block and returns true if the internal state matches the condition.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchInternalConditional(conditionBlock) {
      if (conditionBlock.internal === void 0) return false;
      const isInternal = __privateGet(this, _args)?.platform?.internal;
      if (isInternal === void 0) return false;
      return Boolean(conditionBlock.internal) === Boolean(isInternal);
    }
    /**
     * Takes a condition block and returns true if the preview state matches the condition.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchPreviewConditional(conditionBlock) {
      if (conditionBlock.preview === void 0) return false;
      const isPreview = __privateGet(this, _args)?.platform?.preview;
      if (isPreview === void 0) return false;
      return Boolean(conditionBlock.preview) === Boolean(isPreview);
    }
    /**
     * Takes a condition block and returns true if the platform version satisfies the `minSupportedFeature`
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchMinSupportedVersion(conditionBlock) {
      if (!conditionBlock.minSupportedVersion) return false;
      return isSupportedVersion(conditionBlock.minSupportedVersion, __privateGet(this, _args)?.platform?.version);
    }
    /**
     * Takes a condition block and returns true if the platform version satisfies the `maxSupportedFeature`
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchMaxSupportedVersion(conditionBlock) {
      if (!conditionBlock.maxSupportedVersion) return false;
      return isMaxSupportedVersion(conditionBlock.maxSupportedVersion, __privateGet(this, _args)?.platform?.version);
    }
    /**
     * Takes a condition block and returns true if the C-S-S version satisfies the `minContentScopeScriptsVersion`.
     * Unversioned builds count as newer than every release, so they always match.
     * A value not in `major.minor.patch` form never matches.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchMinContentScopeScriptsVersion(conditionBlock) {
      const minVersion = conditionBlock.minContentScopeScriptsVersion;
      if (typeof minVersion !== "string" || !RELEASE_VERSION_PATTERN.test(minVersion)) return false;
      const contentScopeScriptsVersion = this.contentScopeScriptsVersion;
      if (!contentScopeScriptsVersion) return true;
      return isSupportedVersion(minVersion, contentScopeScriptsVersion);
    }
    /**
     * Takes a condition block and returns true if the C-S-S version satisfies the `maxContentScopeScriptsVersion`.
     * Unversioned builds count as newer than every release, so they never match.
     * A value not in `major.minor.patch` form never matches.
     * @param {ConditionBlock} conditionBlock
     * @returns {boolean}
     */
    _matchMaxContentScopeScriptsVersion(conditionBlock) {
      const maxVersion = conditionBlock.maxContentScopeScriptsVersion;
      if (typeof maxVersion !== "string" || !RELEASE_VERSION_PATTERN.test(maxVersion)) return false;
      const contentScopeScriptsVersion = this.contentScopeScriptsVersion;
      if (!contentScopeScriptsVersion) return false;
      return isMaxSupportedVersion(maxVersion, contentScopeScriptsVersion);
    }
    /**
     * Check if a state value is enabled for the current platform.
     * @param {import('./utils.js').FeatureState | undefined} state
     * @returns {boolean}
     */
    _isStateEnabled(state) {
      return isStateEnabled(state, __privateGet(this, _args)?.platform);
    }
    /**
     * Return the settings object for a feature
     * @param {string} [featureName] - The name of the feature to get the settings for; defaults to the name of the feature
     * @returns {any}
     */
    _getFeatureSettings(featureName) {
      const camelFeatureName = featureName || camelcase(this.name);
      return this.featureSettings?.[camelFeatureName];
    }
    /**
     * For simple boolean settings, return true if the setting is 'enabled'
     * For objects, verify the 'state' field is 'enabled'.
     * This allows for future forwards compatibility with more complex settings if required.
     * For example:
     * ```json
     * {
     *    "toggle": "enabled"
     * }
     * ```
     * Could become later (without breaking changes):
     * ```json
     * {
     *   "toggle": {
     *       "state": "enabled",
     *       "someOtherKey": 1
     *   }
     * }
     * ```
     * State values can be: 'enabled', 'disabled', 'internal', or 'preview'.
     * 'internal' and 'preview' are enabled based on platform flags.
     * This also supports domain overrides as per `getFeatureSetting`.
     * @param {string} featureKeyName
     * @param {import('./utils.js').FeatureState} [defaultState]
     * @param {string} [featureName]
     * @returns {boolean}
     */
    getFeatureSettingEnabled(featureKeyName, defaultState, featureName) {
      const result = this.getFeatureSetting(featureKeyName, featureName) || defaultState;
      if (typeof result === "object") {
        return this._isStateEnabled(result.state);
      }
      return this._isStateEnabled(result);
    }
    /**
     * Return a specific setting from the feature settings
     * If the "settings" key within the config has a "conditionalChanges" key, it will be used to override the settings.
     * This uses JSONPatch to apply the patches to settings before getting the setting value.
     * For example.com getFeatureSettings('val') will return 1:
     * ```json
     *  {
     *      "settings": {
     *         "conditionalChanges": [
     *             {
     *                "domain": "example.com",
     *                "patchSettings": [
     *                    { "op": "replace", "path": "/val", "value": 1 }
     *                ]
     *             }
     *         ]
     *      }
     *  }
     * ```
     * "domain" can either be a string or an array of strings.
     * Additionally we support urlPattern for more complex matching.
     * For example.com getFeatureSettings('val') will return 1:
     * ```json
     * {
     *    "settings": {
     *       "conditionalChanges": [
     *          {
     *            "condition": {
     *                "urlPattern": "https://example.com/*",
     *            },
     *            "patchSettings": [
     *                { "op": "replace", "path": "/val", "value": 1 }
     *            ]
     *          }
     *       ]
     *   }
     * }
     * ```
     * We also support multiple conditions:
     * ```json
     * {
     *    "settings": {
     *       "conditionalChanges": [
     *          {
     *            "condition": [
     *                {
     *                    "urlPattern": "https://example.com/*",
     *                },
     *                {
     *                    "urlPattern": "https://other.com/path/something",
     *                },
     *            ],
     *            "patchSettings": [
     *                { "op": "replace", "path": "/val", "value": 1 }
     *            ]
     *          }
     *       ]
     *   }
     * }
     * ```
     *
     * For boolean states you should consider using getFeatureSettingEnabled.
     * @param {string} featureKeyName
     * @param {string} [featureName]
     * @returns {any}
     */
    getFeatureSetting(featureKeyName, featureName) {
      let result = this._getFeatureSettings(featureName);
      if (featureKeyName in ["domains", "conditionalChanges"]) {
        throw new Error(`${featureKeyName} is a reserved feature setting key name`);
      }
      let conditionalMatches = [];
      if (result?.conditionalChanges) {
        conditionalMatches = this.matchConditionalFeatureSetting("conditionalChanges");
      } else {
        conditionalMatches = this.matchConditionalFeatureSetting("domains");
      }
      for (const match of conditionalMatches) {
        if (match.patchSettings === void 0) {
          continue;
        }
        try {
          result = immutableJSONPatch(result, match.patchSettings);
        } catch (e) {
          console.error("Error applying patch settings", e);
        }
      }
      return result?.[featureKeyName];
    }
    /**
     * @returns {import('./utils.js').RemoteConfig | undefined}
     **/
    get bundledConfig() {
      return __privateGet(this, _bundledConfig);
    }
  };
  _bundledConfig = new WeakMap();
  _args = new WeakMap();

  // src/content-feature.js
  function createDeferred() {
    let res;
    const promise = new Promise((resolve) => {
      res = resolve;
    });
    return { promise, resolve: res };
  }
  var CallFeatureMethodError = class extends Error {
    /**
     * @param {string} message
     */
    constructor(message) {
      super(message);
      Object.setPrototypeOf(this, new.target.prototype);
      this.name = new.target.name;
    }
  };
  var _messaging, _isDebugFlagSet, _importConfig, _features, _ready;
  var ContentFeature = class extends ConfigFeature {
    /**
     * @param {string} featureName
     * @param {*} importConfig
     * @param {Partial<FeatureMap>} features
     * @param {*} args
     */
    constructor(featureName, importConfig, features, args) {
      super(featureName, args);
      /** @type {import('../../messaging').Messaging | undefined} */
      // eslint-disable-next-line no-unused-private-class-members
      __privateAdd(this, _messaging);
      /** @type {boolean} */
      __privateAdd(this, _isDebugFlagSet, false);
      /**
       * Set this to true if you wish to listen to top level URL changes for config matching.
       * @type {boolean}
       */
      __publicField(this, "listenForUrlChanges", false);
      /**
       * Set this to true if you wish to get update calls (legacy).
       * @type {boolean}
       */
      __publicField(this, "listenForUpdateChanges", false);
      /**
       * Set this to true if you wish to receive configuration updates from initial ping responses (Android only).
       * @type {boolean}
       */
      __publicField(this, "listenForConfigUpdates", false);
      /** @type {ImportMeta} */
      __privateAdd(this, _importConfig);
      /**
       * @type {Partial<FeatureMap>}
       */
      __privateAdd(this, _features);
      /** @type {ReturnType<typeof createDeferred>} */
      __privateAdd(this, _ready);
      /**
       * @template {string} K
       * @typedef {K[] & {__brand: 'exposeMethods'}} ExposeMethods
       */
      /**
       * Methods that are exposed for inter-feature communication.
       *
       * Use `this._declareExposeMethods([...names])` to declare which methods are exposed.
       *
       * @type {ExposeMethods<string> | undefined}
       */
      __publicField(this, "_exposedMethods");
      this.setArgs(this.args);
      this.monitor = new PerformanceMonitor();
      __privateSet(this, _features, features);
      __privateSet(this, _importConfig, importConfig);
      __privateSet(this, _ready, createDeferred());
    }
    get isDebug() {
      return this.args?.debug || false;
    }
    get shouldLog() {
      return this.isDebug;
    }
    /**
     * Returns a promise that resolves when the feature has been initialised with `init`.
     *
     * @returns {Promise<ReadyStatus>}
     */
    get _ready() {
      return __privateGet(this, _ready).promise;
    }
    /**
     * Logging utility for this feature (Stolen some inspo from DuckPlayer logger, will unify in the future)
     */
    get log() {
      const shouldLog = this.shouldLog;
      const prefix = `${this.name.padEnd(20, " ")} |`;
      return {
        // These are getters to have the call site be the reported line number.
        get info() {
          if (!shouldLog) {
            return () => {
            };
          }
          return consoleLog.bind(console, prefix);
        },
        get warn() {
          if (!shouldLog) {
            return () => {
            };
          }
          return consoleWarn.bind(console, prefix);
        },
        get error() {
          if (!shouldLog) {
            return () => {
            };
          }
          return consoleError.bind(console, prefix);
        }
      };
    }
    get desktopModeEnabled() {
      return this.args?.desktopModeEnabled || false;
    }
    get forcedZoomEnabled() {
      return this.args?.forcedZoomEnabled || false;
    }
    /**
     * @param {import('./utils').Platform} platform
     */
    set platform(platform) {
      this._platform = platform;
    }
    get platform() {
      return this._platform;
    }
    /**
     * @type {AssetConfig | undefined}
     */
    get assetConfig() {
      return this.args?.assets;
    }
    /**
     * @returns {import('./trackers.js').TrackerNode | {}}
     **/
    get trackerLookup() {
      return __privateGet(this, _importConfig).trackerLookup || {};
    }
    /**
     * @returns {ImportMeta['injectName']}
     */
    get injectName() {
      return __privateGet(this, _importConfig).injectName;
    }
    /**
     * @returns {string | null}
     */
    get contentScopeScriptsVersion() {
      return __privateGet(this, _importConfig).contentScopeScriptsVersion ?? null;
    }
    /**
     * @returns {boolean}
     */
    get documentOriginIsTracker() {
      return isTrackerOrigin(this.trackerLookup);
    }
    /**
     * Declares which methods may be called on the feature instance from other features.
     *
     * @template {keyof typeof this} K
     * @param {K[]} methods
     * @returns {ExposeMethods<K>}
     */
    _declareExposedMethods(methods) {
      for (const method of methods) {
        if (typeof this[method] !== "function") {
          throw new Error(`'${method.toString()}' is not a method of feature '${this.name}'`);
        }
      }
      return methods;
    }
    /**
     * Run an exposed method of another feature.
     *
     * Waits for the feature to be initialized before calling the method.
     *
     * `args` are the arguments to pass to the feature method.
     *
     * NOTE: be aware of potential circular dependencies. Check that the feature
     * you are calling is not calling you back.
     *
     * @template {keyof FeatureMap} FeatureName
     * @template {FeatureMap[FeatureName]} Feature
     * @template {keyof Feature & (Feature['_exposedMethods'] extends ExposeMethods<infer K> ? K : never)} MethodName
     * @param {FeatureName} featureName
     * @param {MethodName} methodName
     * @param {Feature[MethodName] extends (...args: infer Args) => any ? Args : never} args
     * @returns {Promise<ReturnType<Feature[MethodName]> | CallFeatureMethodError>}
     */
    async callFeatureMethod(featureName, methodName, ...args) {
      const feature = __privateGet(this, _features)[featureName];
      if (!feature) return new CallFeatureMethodError(`Feature not found: '${featureName}'`);
      if (!(feature._exposedMethods !== void 0 && feature._exposedMethods.some((mn) => mn === methodName)))
        return new CallFeatureMethodError(`'${methodName}' is not exposed by feature '${featureName}'`);
      const method = (
        /** @type {Feature} */
        feature[methodName]
      );
      if (!method) return new CallFeatureMethodError(`'${methodName}' not found in feature '${featureName}'`);
      if (!(method instanceof Function))
        return new CallFeatureMethodError(`'${methodName}' is not a function in feature '${featureName}'`);
      const isReady = await feature._ready;
      if (isReady.status === "skipped") {
        return new CallFeatureMethodError(`Initialisation of feature '${featureName}' was skipped: ${isReady.reason}`);
      }
      if (isReady.status === "error") {
        return new CallFeatureMethodError(`Initialisation of feature '${featureName}' failed: ${isReady.error}`);
      }
      return method.call(feature, ...args);
    }
    /**
     * @deprecated as we should make this internal to the class and not used externally
     * @return {MessagingContext}
     */
    _createMessagingContext() {
      if (!this.args) throw new Error("messaging requires args to be set");
      return new MessagingContext({
        context: this.args.messagingContextName,
        env: this.isDebug ? "development" : "production",
        featureName: this.name
      });
    }
    /**
     * Lazily create a messaging instance for the given Platform + feature combo
     *
     * @return {import('@duckduckgo/messaging').Messaging}
     */
    get messaging() {
      if (this._messaging) return this._messaging;
      const messagingContext = this._createMessagingContext();
      let messagingConfig = this.args?.messagingConfig;
      if (!messagingConfig) {
        if (this.platform?.name !== "extension") throw new Error("Only extension messaging supported, all others should be passed in");
        messagingConfig = extensionConstructMessagingConfig();
      }
      this._messaging = new Messaging(messagingContext, messagingConfig);
      return this._messaging;
    }
    /**
     * Get the value of a config setting.
     * If the value is not set, return the default value.
     * If the value is not an object, return the value.
     * If the value is an object, check its type property.
     * @param {string} attrName
     * @param {unknown} defaultValue - The default value to use if the config setting is not set
     * @returns The value of the config setting or the default value
     */
    getFeatureAttr(attrName, defaultValue) {
      const configSetting = this.getFeatureSetting(attrName);
      return processAttr(configSetting, defaultValue);
    }
    /**
     * @param {unknown} [_args]
     */
    init(_args2) {
    }
    /**
     * @param {object} args
     */
    async callInit(args) {
      const mark = this.monitor.mark(this.name + "CallInit");
      try {
        this.setArgs(args);
        await this.init(this.args);
        __privateGet(this, _ready).resolve({ status: "ready" });
      } catch (error) {
        __privateGet(this, _ready).resolve({ status: "error", error: String(error) });
        throw error;
      } finally {
        mark.end();
        this.measure();
      }
    }
    /**
     * Mark this feature as skipped (not initialized).
     *
     * This allows inter-feature communication to fail fast instead of hanging indefinitely.
     *
     * @param {string} reason - The reason the feature was skipped
     */
    markFeatureAsSkipped(reason) {
      __privateGet(this, _ready).resolve({ status: "skipped", reason });
    }
    /**
     * @param {any} args
     */
    setArgs(args) {
      this.args = args;
      this.platform = args.platform;
    }
    /**
     * @param {unknown} [_args]
     */
    load(_args2) {
    }
    /**
     * This is a wrapper around `this.messaging.notify` that applies the
     * auto-generated types from the `src/types` folder. It's used
     * to provide per-feature type information based on the schemas
     * in `src/messages`
     *
     * @type {import("@duckduckgo/messaging").Messaging['notify']}
     */
    notify(...args) {
      const [name, params] = args;
      this.messaging.notify(name, params);
    }
    /**
     * This is a wrapper around `this.messaging.request` that applies the
     * auto-generated types from the `src/types` folder. It's used
     * to provide per-feature type information based on the schemas
     * in `src/messages`
     *
     * @type {import("@duckduckgo/messaging").Messaging['request']}
     */
    request(...args) {
      const [name, params] = args;
      return this.messaging.request(name, params);
    }
    /**
     * This is a wrapper around `this.messaging.subscribe` that applies the
     * auto-generated types from the `src/types` folder. It's used
     * to provide per-feature type information based on the schemas
     * in `src/messages`
     *
     * @type {import("@duckduckgo/messaging").Messaging['subscribe']}
     */
    subscribe(...args) {
      const [name, cb] = args;
      return this.messaging.subscribe(name, cb);
    }
    /**
     * Load the feature. A throw from `load` is caught, so the features after this one still load.
     *
     * @returns {boolean} whether `load` returned without throwing
     */
    callLoad() {
      const mark = this.monitor.mark(this.name + "CallLoad");
      try {
        this.load(this.args);
        return true;
      } catch (error) {
        this.log.error("load failed:", error);
        return false;
      } finally {
        mark.end();
      }
    }
    measure() {
      if (this.isDebug) {
        this.monitor.measureAll();
      }
    }
    /**
     * @deprecated - use messaging instead.
     */
    update() {
    }
    /**
     * Called when user preferences are merged from initial ping response. (Android only)
     * Override this method in your feature to handle user preference updates.
     * This only happens once during initialization when the platform responds with user-specific settings.
     * @param {object} _updatedConfig - The configuration with merged user preferences
     */
    onUserPreferencesMerged(_updatedConfig) {
    }
    /**
     * Register a flag that will be added to page breakage reports
     */
    addDebugFlag() {
      if (__privateGet(this, _isDebugFlagSet)) return;
      __privateSet(this, _isDebugFlagSet, true);
      try {
        this.messaging?.notify("addDebugFlag", {
          flag: this.name
        });
      } catch (_e3) {
      }
    }
    /**
     * Define a property descriptor with debug flags.
     * Mainly used for defining new properties. For overriding existing properties, consider using wrapProperty(), wrapMethod() and wrapConstructor().
     * @param {object} object - object whose property we are wrapping (most commonly a prototype, e.g. globalThis.BatteryManager.prototype)
     * @param {string | symbol} propertyName
     * @param {import('./wrapper-utils').StrictPropertyDescriptor} descriptor - requires all descriptor options to be defined because we can't validate correctness based on TS types
     */
    defineProperty(object, propertyName, descriptor) {
      const addDebugFlag = this.addDebugFlag.bind(this);
      const wrapWithDebugFlag = (fn) => {
        const wrapper = new Proxy2(fn, {
          apply(_2, thisArg, argumentsList) {
            addDebugFlag();
            return Reflect2.apply(fn, thisArg, argumentsList);
          }
        });
        return (
          /** @type {F} */
          wrapToString(wrapper, fn)
        );
      };
      if ("value" in descriptor && typeof descriptor.value === "function") {
        descriptor.value = wrapWithDebugFlag(descriptor.value);
      }
      if ("get" in descriptor && typeof descriptor.get === "function") {
        descriptor.get = wrapWithDebugFlag(descriptor.get);
      }
      if ("set" in descriptor && typeof descriptor.set === "function") {
        descriptor.set = wrapWithDebugFlag(descriptor.set);
      }
      return defineProperty(object, propertyName, descriptor);
    }
    /**
     * Wrap a `get`/`set` or `value` property descriptor. Only for data properties. For methods, use wrapMethod(). For constructors, use wrapConstructor().
     * @param {object} object - object whose property we are wrapping (most commonly a prototype, e.g. globalThis.Screen.prototype)
     * @param {string} propertyName
     * @param {Partial<PropertyDescriptor>} descriptor
     * @returns {PropertyDescriptor|undefined} original property descriptor, or undefined if it's not found
     */
    wrapProperty(object, propertyName, descriptor) {
      return wrapProperty(object, propertyName, descriptor, this.defineProperty.bind(this));
    }
    /**
     * Wrap a method descriptor. Only for function properties. For data properties, use wrapProperty(). For constructors, use wrapConstructor().
     * The replacement keeps the original `toString`, `name`, and `length`.
     * @param {object} object - object whose property we are wrapping (most commonly a prototype, e.g. globalThis.Bluetooth.prototype)
     * @param {string} propertyName
     * @param {(originalFn: any, ...args: any[]) => any } wrapperFn - wrapper function receives the original function as the first argument
     * @returns {PropertyDescriptor|undefined} original property descriptor, or undefined if it's not found
     */
    wrapMethod(object, propertyName, wrapperFn) {
      return wrapMethod(object, propertyName, wrapperFn, this.defineProperty.bind(this));
    }
    /**
     * @template {keyof typeof globalThis} StandardInterfaceName
     * @param {StandardInterfaceName} interfaceName - the name of the interface to shim (must be some known standard API, e.g. 'MediaSession')
     * @param {typeof globalThis[StandardInterfaceName]} ImplClass - the class to use as the shim implementation
     * @param {import('./wrapper-utils').DefineInterfaceOptions} options
     */
    shimInterface(interfaceName, ImplClass, options) {
      return shimInterface(interfaceName, ImplClass, options, this.defineProperty.bind(this), this.injectName);
    }
    /**
     * Define a missing standard property on a global (prototype) object. Only for data properties.
     * For constructors, use shimInterface().
     * Most of the time, you'd want to call shimInterface() first to shim the class itself (MediaSession), and then shimProperty() for the global singleton instance (Navigator.prototype.mediaSession).
     * @template {object} Base
     * @template {keyof Base & string} K
     * @param {Base} instanceHost - object whose property we are shimming (most commonly a prototype object, e.g. Navigator.prototype)
     * @param {K} instanceProp - name of the property to shim (e.g. 'mediaSession')
     * @param {Base[K]} implInstance - instance to use as the shim (e.g. new MyMediaSession())
     * @param {boolean} [readOnly] - whether the property should be read-only (default: false)
     */
    shimProperty(instanceHost, instanceProp, implInstance, readOnly = false) {
      return shimProperty(instanceHost, instanceProp, implInstance, readOnly, this.defineProperty.bind(this), this.injectName);
    }
  };
  _messaging = new WeakMap();
  _isDebugFlagSet = new WeakMap();
  _importConfig = new WeakMap();
  _features = new WeakMap();
  _ready = new WeakMap();

  // src/features/detector-perf.js
  var EVENT_PREFIX = "detectorPerf";
  var SEVERE_EVENT_TYPE = `${EVENT_PREFIX}_severe`;
  var DEBUG_STATS_EVENT_TYPE = `${EVENT_PREFIX}DebugStats`;
  function timeDetector(feature, name, fn, detail, isFailed, dispatch, slice) {
    const t0 = performanceNow();
    let failed = true;
    let kind = typeof slice === "function" ? "continue" : slice;
    try {
      const result = fn();
      failed = isFailed?.(result) ?? false;
      if (typeof slice === "function") kind = slice(result);
      return result;
    } finally {
      const durationMs = performanceNow() - t0;
      void reportDuration(feature, name, durationMs, detail, failed, dispatch, kind);
    }
  }
  async function reportDuration(feature, name, durationMs, detail, failed, dispatch, slice) {
    try {
      await feature.callFeatureMethod("detectorPerf", "record", name, durationMs, detail, failed, dispatch, slice);
    } catch {
    }
  }

  // src/features/web-detection/model/core.js
  var _brand;
  var _Failure = class _Failure {
    /**
     * @param {string} [error] - for a throw, the name of the thrown value's constructor, and for a value
     * that does not fit the config, what did not fit, for debugging
     * @param {string} [path] - the config path of the expression it arose at
     */
    constructor(error, path) {
      __privateAdd(this, _brand, true);
      this.error = error;
      this.path = path;
    }
    /**
     * The failure at the expression it arose at: itself once it has a path, which it keeps as it propagates.
     *
     * @param {string} path
     * @returns {Failure}
     */
    at(path) {
      return this.path === void 0 ? new _Failure(this.error, path) : this;
    }
    /**
     * @param {object} value
     * @returns {boolean}
     */
    static has(value) {
      return __privateIn(_brand, value);
    }
  };
  _brand = new WeakMap();
  var Failure = _Failure;
  function isFailure(value) {
    return typeof value === "object" && value !== null && Failure.has(value);
  }
  function mismatch(message) {
    return new Failure(message);
  }
  function thrownFailure(thrown) {
    return new Failure(errorName(thrown));
  }
  function thrownMessage(thrown) {
    if (thrown === null || typeof thrown !== "object" && typeof thrown !== "function") return String(thrown);
    try {
      const message = getOwnPropertyDescriptor(thrown, "message")?.value;
      if (typeof message === "string") return message;
    } catch {
    }
    return errorName(thrown) ?? "unknown";
  }
  function errorName(thrown) {
    try {
      for (let current = getPrototypeOf(thrown); current !== null; current = getPrototypeOf(current)) {
        const constructor = getOwnPropertyDescriptor(current, "constructor")?.value;
        const name = typeof constructor === "function" ? getOwnPropertyDescriptor(constructor, "name")?.value : void 0;
        if (typeof name === "string") return name;
      }
    } catch {
    }
    return void 0;
  }
  var DetectionError = class extends Error {
    constructor() {
      super(...arguments);
      /** @type {string | undefined} the config path of the expression it arose at, set as it leaves that expression */
      __publicField(this, "path");
    }
  };
  function errorPath(error, path) {
    if (error instanceof DetectionError) {
      error.path ??= path;
      return error.path;
    }
    return path;
  }
  var ConfigParseError = class extends Error {
    /**
     * @param {string} path - JSON path to the offending config
     * @param {string} message
     */
    constructor(path, message) {
      super(`${path}: ${message}`);
    }
  };
  var NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_]*$/;
  var ACTION_KEYS = /* @__PURE__ */ new Set(["fireEvent", "breakageReportData", "define", "done"]);
  var EXPRESSION_KEYS = /* @__PURE__ */ new Set([
    "element",
    "text",
    "api",
    "self",
    "expr",
    "only",
    "sum",
    "mul",
    "div",
    "if",
    "any",
    "all",
    "none",
    "ref",
    "observed",
    "trigger",
    "wait"
  ]);
  function isExpressionObject(raw) {
    return isPlainObject(raw) && objectKeys(raw).some((key) => EXPRESSION_KEYS.has(key));
  }
  function isPlainObject(value) {
    return typeof value === "object" && value !== null && !isArray(value);
  }
  function rejectUnknownKeys(raw, allowed, path) {
    for (const key of objectKeys(raw)) {
      if (!allowed.includes(key)) throw new ConfigParseError(path, `unknown key '${key}'`);
    }
  }
  function asArray(value) {
    return isArray(value) ? value : [value];
  }
  function isScalar(value) {
    return value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean";
  }
  function decides(kind) {
    return [kind === "any" || kind === "none", kind === "any"];
  }
  function typeName(value) {
    if (value === null) return "null";
    if (isArray(value)) return "array";
    return typeof value;
  }
  function getOrCreate(map, key, create) {
    let value = map.get(key);
    if (value === void 0) {
      value = create(key);
      map.set(key, value);
    }
    return value;
  }
  var newMap = () => /* @__PURE__ */ new Map();

  // src/features/web-detection/model/lists.js
  var _iterator, _failedWhole;
  var ItemBuffer = class {
    /**
     * @param {Iterator<unknown> | Failure} iterator
     * @param {ListShortcuts} [shortcuts]
     */
    constructor(iterator, shortcuts = {}) {
      /** @type {unknown[]} */
      __publicField(this, "values", []);
      /** Whether it is the condition leaf, `element` without `field` or `text`, which under any / all / none is one boolean, whether it has an item */
      __publicField(this, "leaf", false);
      /** @type {Failure | undefined} */
      __publicField(this, "failure");
      __publicField(this, "done", false);
      /** @type {Iterator<unknown> | undefined} */
      __privateAdd(this, _iterator);
      /** Whether the source failed as a whole, which every placement reaches, a length cut at 0 included */
      __privateAdd(this, _failedWhole, false);
      this.shortcuts = shortcuts;
      if (isFailure(iterator)) {
        this.failure = iterator;
        this.done = true;
        __privateSet(this, _failedWhole, true);
      } else {
        __privateSet(this, _iterator, iterator);
      }
    }
    /**
     * @param {object} value
     * @returns {boolean}
     */
    static has(value) {
      return __privateIn(_iterator, value);
    }
    /** Whether any item has been pulled, or the source failed as a whole. */
    get started() {
      return this.values.length > 0 || this.done;
    }
    /**
     * Pull items until `count` values are held, the source ends, or an item fails.
     *
     * @param {number} count
     * @returns {Failure | undefined} the failure reached before `count` values, if any
     */
    pull(count) {
      while (this.values.length < count && !this.done) {
        const next = (
          /** @type {Iterator<unknown>} */
          __privateGet(this, _iterator).next()
        );
        if (next.done) {
          this.done = true;
        } else if (isFailure(next.value)) {
          this.failure = next.value;
          this.done = true;
        } else {
          this.values.push(next.value);
        }
      }
      return this.values.length < count || __privateGet(this, _failedWhole) ? this.failure : void 0;
    }
  };
  _iterator = new WeakMap();
  _failedWhole = new WeakMap();
  function isItemBuffer(value) {
    return typeof value === "object" && value !== null && ItemBuffer.has(value);
  }
  function listMembers(value, ctx) {
    if (isArray(value)) return arrayMembers(value);
    const iteratorMethod = ctx.reader.iteratorMethod(value);
    if (iteratorMethod === void 0 || isFailure(iteratorMethod)) return iteratorMethod;
    const node = ctx.reader.isNode(value);
    if (isFailure(node)) return node;
    return node ? void 0 : iteratedMembers(value, iteratorMethod);
  }
  function asList(value, ctx) {
    if (isItemBuffer(value)) return value;
    const members = listMembers(value, ctx);
    return members === void 0 ? void 0 : new ItemBuffer(members);
  }
  function* arrayMembers(array) {
    for (let i = 0; ; i++) {
      let item;
      try {
        if (i >= array.length) return;
        item = array[i];
      } catch (e) {
        yield thrownFailure(e);
        return;
      }
      yield item;
    }
  }
  function* iteratedMembers(value, iteratorMethod) {
    let iterator;
    for (; ; ) {
      let item;
      try {
        iterator ??= /** @type {Iterator<unknown>} */
        ReflectApply(iteratorMethod, value, []);
        const next = iterator.next();
        if (next.done) return;
        item = next.value;
      } catch (e) {
        yield thrownFailure(e);
        return;
      }
      yield item;
    }
  }

  // src/features/web-detection/predicates/fields.js
  function readPath(reader, root, names, args) {
    let current = root;
    for (let i = 0; i < names.length; i++) {
      if (current === null || current === void 0) return void 0;
      const name = (
        /** @type {string} */
        names[i]
      );
      if (args && i === names.length - 1) {
        current = reader.call(current, name, args);
      } else if (name === "length" && typeof current === "string") {
        current = current.length;
      } else {
        current = reader.read(current, name);
      }
      if (isFailure(current)) return current;
    }
    return current;
  }
  function compileArgs(raw, path, hooks) {
    if (!isArray(raw)) throw new ConfigParseError(path, "`args` must be an array");
    return raw.map((entry, i) => hooks.expression(entry, `${path}.${i}`, "value"));
  }
  function evaluateArgs(expressions, ctx) {
    const values = [];
    for (const expression of expressions) {
      const value = ctx.arg(expression);
      if (isFailure(value)) return value;
      values.push(value);
    }
    return values;
  }
  function compilePath(raw, path, hooks) {
    if (typeof raw !== "string" || raw === "") throw new ConfigParseError(path, "a path must be a non-empty string");
    const names = raw.split(".");
    if (names.some((name) => name === "")) throw new ConfigParseError(path, `empty name in path '${raw}'`);
    names.forEach((name) => hooks.names.add(name));
    return names;
  }
  function parsePathBody(rawBody, path, hooks, key, allowed) {
    const raw = typeof rawBody === "string" ? { path: rawBody } : rawBody;
    if (!isPlainObject(raw)) throw new ConfigParseError(path, `\`${key}\` takes a path or an object`);
    rejectUnknownKeys(raw, allowed, path);
    if (raw.path !== void 0) return { raw, names: compilePath(raw.path, `${path}.path`, hooks) };
    if (raw.args !== void 0) throw new ConfigParseError(path, "`args` needs `path`");
    if (key !== "self") throw new ConfigParseError(path, `\`${key}\` needs \`path\``);
    return { raw, names: [] };
  }
  function compileField(raw, path, hooks) {
    if (isExpressionObject(raw)) {
      return hooks.item((binder) => ({ path, names: [], binder, expression: hooks.expression(raw, path, "value") }));
    }
    const body = parsePathBody(raw, path, hooks, "field", ["path", "args"]);
    const field = { path, names: body.names };
    const rawArgs = body.raw.args;
    if (rawArgs !== void 0) {
      hooks.item((binder) => {
        field.binder = binder;
        field.args = compileArgs(rawArgs, `${path}.args`, hooks);
      });
    }
    return field;
  }
  function readField(ctx, root, field) {
    const binder = field.binder;
    const value = binder ? ctx.bind(binder, root, () => readFieldOf(ctx, root, field)) : readFieldOf(ctx, root, field);
    return isFailure(value) ? value.at(field.path) : value;
  }
  function readFieldOf(ctx, root, field) {
    if (field.expression !== void 0) return ctx.arg(field.expression);
    const args = field.args && evaluateArgs(field.args, ctx);
    if (isFailure(args)) return args;
    return readPath(ctx.reader, root, field.names, args);
  }

  // src/features/web-detection/predicates/predicates.js
  function compileWhere(raw, path, hooks) {
    return hooks.item((binder) => {
      const predicate = compilePredicate(raw, "item", path, hooks);
      return { kind: "where", binder, predicate, path, scalar: predicate.scalar };
    });
  }
  var OPERATORS = /* @__PURE__ */ new Set(["eq", "in", "lt", "lte", "gt", "gte", "fails", "type"]);
  var COMBINATORS = /* @__PURE__ */ new Set(["any", "all", "none"]);
  var FIRST_OPERATORS = ["fails", "type"];
  var TYPE_NAMES = /* @__PURE__ */ new Set(["number", "string", "boolean", "null", "undefined", "array", "object", "function", "symbol", "bigint"]);
  var isTypeName = (name) => TYPE_NAMES.has(name);
  function testPredicate(predicate, subject, ctx) {
    return lowered(predicate)(subject, ctx);
  }
  var LOWERED = /* @__PURE__ */ new WeakMap();
  function lowered(predicate) {
    return getOrCreate(LOWERED, predicate, lower);
  }
  function lower(predicate) {
    switch (predicate.kind) {
      case "compare": {
        const compare = COMPARE[predicate.op];
        if (!("operand" in predicate)) {
          const literal = (
            /** @type {number} */
            predicate.value
          );
          return (subject) => isFailure(subject) ? subject : compare(
            /** @type {number} */
            subject,
            literal
          );
        }
        const operand = predicate.operand;
        return (subject, ctx) => {
          if (isFailure(subject)) return subject;
          const value = ctx.operand(operand);
          return isFailure(value) ? value : compare(
            /** @type {number} */
            subject,
            /** @type {number} */
            value
          );
        };
      }
      case "combine": {
        const [decider, decided] = decides(predicate.combinator);
        const entries = predicate.entries.map(lowered);
        return (subject, ctx) => {
          let result = !decided;
          for (const entry of entries) {
            const held = entry(subject, ctx);
            if (isFailure(held)) return held;
            if (held === decider) result = decided;
          }
          return result;
        };
      }
      case "read": {
        const field = predicate.field;
        const next = lowered(predicate.next);
        return (subject, ctx) => isFailure(subject) ? subject : next(readField(ctx, subject, field), ctx);
      }
      case "where": {
        const binder = predicate.binder;
        const inner = lowered(predicate.predicate);
        return (subject, ctx) => ctx.bind(binder, subject, () => inner(subject, ctx));
      }
      case "in": {
        const entries = predicate.entries;
        return (subject, ctx) => isFailure(subject) ? subject : testIn(entries, subject, ctx);
      }
      case "guarded": {
        const guard = lowered(predicate.guard);
        const rest = lowered(predicate.rest);
        return (subject, ctx) => {
          const held = guard(subject, ctx);
          if (held !== true) return held;
          return rest(subject, ctx);
        };
      }
      case "fails": {
        const expected = predicate.expected;
        return (subject) => isFailure(subject) ? expected : !expected;
      }
      case "type": {
        const names = predicate.names;
        return (subject) => isFailure(subject) ? subject : names.includes(typeName(subject));
      }
      case "always":
        return (subject) => isFailure(subject) ? subject : true;
      case "expression": {
        const expression = predicate.expression;
        return (subject, ctx) => isFailure(subject) ? subject : ctx.test(expression);
      }
      default:
        throw new DetectionError(`unknown predicate '${/** @type {{ kind: string }} */
        predicate.kind}'`);
    }
  }
  function testIn(entries, subject, ctx) {
    let found = false;
    for (const entry of entries) {
      if ("literal" in entry) {
        if (subject === entry.literal) found = true;
        continue;
      }
      const value = ctx.read(entry.operand);
      if (isFailure(value)) return value;
      const items = ctx.items(value);
      if (isFailure(items)) return items;
      if (!items) {
        if (subject === value) found = true;
        continue;
      }
      for (let j2 = 0; j2 < items.length; j2++) if (items[j2] === subject) found = true;
    }
    return found;
  }
  function isItemExpression(raw) {
    return isPlainObject(raw) && objectKeys(raw).some((key) => EXPRESSION_KEYS.has(key) && !COMBINATORS.has(key));
  }
  function compilePredicate(raw, level, path, hooks) {
    if (isScalar(raw)) return compileComparison("eq", raw, path, hooks);
    if (isArray(raw)) {
      throw new ConfigParseError(
        path,
        'an array is not a predicate: `{"in": [...]}` tests for one of several values, and `{"any": [...]}` one of several predicates'
      );
    }
    if (!isPlainObject(raw)) throw new ConfigParseError(path, "a predicate must be a literal or an object");
    if (level === "item" && isItemExpression(raw)) {
      return { kind: "expression", expression: hooks.expression(raw, path, "boolean"), path, scalar: false };
    }
    return compileObject(raw, level, path, hooks);
  }
  function combine(combinator, entries, path) {
    return { kind: "combine", combinator, entries, path, scalar: entries.some((entry) => entry.scalar) };
  }
  function compileObject(raw, level, path, hooks) {
    const keys = objectKeys(raw);
    const hasField2 = keys.includes("field");
    const hasIs = keys.includes("is");
    if (hasField2 !== hasIs) {
      throw new ConfigParseError(path, "`field` and `is` go together in a predicate");
    }
    const isFirst = (key) => level === "value" && FIRST_OPERATORS.includes(key);
    const first = [];
    const rest = [];
    for (const key of [...FIRST_OPERATORS.filter((key2) => isFirst(key2) && keys.includes(key2)), ...keys.filter((key2) => !isFirst(key2))]) {
      const keyPath = `${path}.${key}`;
      const value = raw[key];
      if (key === "is") continue;
      const entries = isFirst(key) ? first : rest;
      if (key === "any" || key === "all" || key === "none") {
        entries.push(
          combine(
            key,
            asArray(value).map((entry, i) => compilePredicate(entry, level, isArray(value) ? `${keyPath}.${i}` : keyPath, hooks)),
            keyPath
          )
        );
      } else if (key === "field") {
        const field = compileField(value, keyPath, hooks);
        entries.push(readThen(field, compilePredicate(raw.is, "value", `${path}.is`, hooks), keyPath));
      } else if (level === "value" && OPERATORS.has(key)) {
        entries.push(compileOperator(key, value, keyPath, hooks));
      } else {
        const names = compilePath(key, keyPath, hooks);
        entries.push(readThen({ path: keyPath, names }, compilePredicate(value, "value", keyPath, hooks), keyPath));
      }
    }
    if (first.length === 0 && rest.length === 0) return { kind: "always", path, scalar: false };
    if (first.length === 0) return combine("all", rest, path);
    const guard = combine("all", first, path);
    const others = combine("all", rest, path);
    return { kind: "guarded", guard, rest: others, path, scalar: guard.scalar || others.scalar };
  }
  function readThen(field, next, path) {
    return { kind: "read", field, next, path, scalar: false };
  }
  function compileOperator(operator, raw, path, hooks) {
    switch (operator) {
      case "fails":
        return { kind: "fails", expected: expectBoolean(raw, path), path, scalar: false };
      case "type": {
        const names = asArray(raw);
        if (!names.every(isTypeName)) {
          throw new ConfigParseError(path, `unknown type name '${String(names.find((name) => !isTypeName(name)))}'`);
        }
        return { kind: "type", names, path, scalar: false };
      }
      case "in":
        return compileIn(raw, path, hooks);
      default:
        return compileComparison(
          /** @type {Comparison} */
          operator,
          raw,
          path,
          hooks
        );
    }
  }
  function expectBoolean(raw, path) {
    if (typeof raw !== "boolean") throw new ConfigParseError(path, "expected a boolean");
    return raw;
  }
  function compileIn(raw, path, hooks) {
    const entries = asArray(raw).map(
      (entry, i) => isScalar(entry) ? { literal: entry } : { operand: hooks.expression(entry, isArray(raw) ? `${path}.${i}` : path, "value") }
    );
    return { kind: "in", entries, path, scalar: true };
  }
  var COMPARE = {
    eq: (a2, b2) => a2 === b2,
    lt: (a2, b2) => a2 < b2,
    lte: (a2, b2) => a2 <= b2,
    gt: (a2, b2) => a2 > b2,
    gte: (a2, b2) => a2 >= b2
  };
  function compileComparison(operator, raw, path, hooks) {
    if (operator === "eq" ? isScalar(raw) : typeof raw === "number") {
      return { kind: "compare", op: operator, value: raw, path, scalar: true };
    }
    return { kind: "compare", op: operator, operand: hooks.expression(raw, path, "value"), path, scalar: true };
  }

  // src/features/web-detection/sources/common.js
  function* selectItems(items, { where, field }, ctx) {
    for (const item of items) {
      if (where) {
        const held = testPredicate(where, item, ctx);
        if (isFailure(held)) {
          yield held;
          return;
        }
        if (!held) continue;
      }
      const value = field ? readField(ctx, item, field) : item;
      yield value;
      if (isFailure(value)) return;
    }
  }
  function parseItemKeys(raw, path, hooks) {
    const keys = {};
    if (raw.where !== void 0) keys.where = compileWhere(raw.where, `${path}.where`, hooks);
    if (raw.field !== void 0) keys.field = compileField(raw.field, `${path}.field`, hooks);
    return keys;
  }
  function stringList(raw, path) {
    const list = isArray(raw) ? raw : [raw];
    if (list.some((entry) => typeof entry !== "string")) throw new ConfigParseError(path, "expected a string or an array of strings");
    return (
      /** @type {string[]} */
      list
    );
  }

  // src/features/web-detection/sources/api.js
  function parseApiBody(rawBody, path, hooks, key = "api") {
    const { raw, names } = parsePathBody(rawBody, path, hooks, key, ["path", "args", "where", "field"]);
    const body = { names, ...parseItemKeys(raw, path, hooks) };
    if (raw.args !== void 0) body.args = compileArgs(raw.args, `${path}.args`, hooks);
    const receiver = raw.args === void 0 ? names : names.slice(0, -1);
    if (key === "api" && receiver.length > 0) hooks.paths.add(receiver.join("."));
    return body;
  }
  function apiSource(global) {
    return {
      key: "api",
      parse: (raw, path, hooks, key) => parseApiBody(raw, path, hooks, key),
      read(bodies, ctx) {
        const body = (
          /** @type {ApiBody} */
          bodies[0]
        );
        let base = body.root === void 0 ? global : ctx.read(body.root);
        if (isFailure(base)) return base;
        if (isItemBuffer(base)) {
          const failure = base.pull(Infinity);
          if (failure) return failure;
          base = base.values;
        }
        const args = body.args && evaluateArgs(body.args, ctx);
        if (isFailure(args)) return args;
        const result = readPath(ctx.reader, base, body.names, args);
        if (isFailure(result)) return result;
        if (body.where || body.field) {
          const members = listMembers(result, ctx);
          if (isFailure(members)) return members;
          if (members) return new ItemBuffer(selectItems(members, body, ctx));
          if (body.where) return mismatch("`where` on a value that is not a list");
        }
        return body.field ? readField(ctx, result, body.field) : result;
      }
    };
  }

  // src/features/web-detection/sources/roots.js
  function parseRoot(raw, path, hooks) {
    if (raw === void 0) return void 0;
    return { entries: asArray(raw).map((entry, i) => hooks.expression(entry, isArray(raw) ? `${path}.${i}` : path, "root")) };
  }
  function resolveRoots(root, ctx) {
    if (!root) return [document];
    const nodes = [];
    for (const entry of root.entries) {
      const value = ctx.read(entry);
      if (isFailure(value)) return value;
      const failure = collectRootNodes(value, nodes, ctx);
      if (failure) return failure;
    }
    return outermost(nodes);
  }
  function collectRootNodes(value, nodes, ctx) {
    if (value === null || value === void 0) return void 0;
    let values;
    if (typeof value === "string") {
      try {
        values = document.querySelectorAll(value);
      } catch (e) {
        return thrownFailure(e);
      }
    } else if (isItemBuffer(value)) {
      const failure = value.pull(Infinity);
      if (failure) return failure;
      values = value.values;
    } else {
      const members = listMembers(value, ctx);
      if (isFailure(members)) return members;
      values = members ?? [value];
    }
    for (const node of values) {
      if (isFailure(node)) return node;
      const isNode = ctx.reader.isNode(node);
      if (isFailure(isNode)) return isNode;
      if (!isNode) return mismatch("a root is a selector, a node or a list of nodes");
      nodes.push(
        /** @type {Node} */
        node
      );
    }
    return void 0;
  }
  function outermost(nodes) {
    nodes.sort((a2, b2) => a2 === b2 ? 0 : a2.compareDocumentPosition(b2) & 4 ? -1 : 1);
    const roots = [];
    for (const node of nodes) {
      if (roots.some((kept) => kept.contains(node))) continue;
      roots.push(node);
    }
    return (
      /** @type {ParentNode[]} */
      roots
    );
  }

  // src/features/web-detection/sources/visibility.js
  function isVisible(element) {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return rect.width > 0.5 && rect.height > 0.5 && style.display !== "none" && style.visibility !== "hidden" && parseFloat(style.opacity) > 0.05;
  }
  var contentDomParser;
  var CONTENT_METADATA_SELECTORS = "base,link,meta,script,style,template,title,desc";
  var CONTENT_MEDIA_SELECTORS = "video,canvas,embed,object,audio,map,form,input,textarea,select,button,img,svg";
  var CONTENT_TEXT_PARSE_LIMIT = 5e4;
  function hasContent(element) {
    if ((element.textContent || "").length > CONTENT_TEXT_PARSE_LIMIT) {
      return true;
    }
    if (!contentDomParser) {
      contentDomParser = new DOMParser();
    }
    const parsed = contentDomParser.parseFromString(element.outerHTML, "text/html").documentElement;
    parsed.querySelectorAll(CONTENT_METADATA_SELECTORS).forEach((el) => el.remove());
    if ((parsed.innerText || parsed.textContent || "").trim() !== "") {
      return true;
    }
    if (parsed.querySelector(CONTENT_MEDIA_SELECTORS) !== null) {
      return true;
    }
    return [...parsed.querySelectorAll("iframe")].some((frame) => {
      return !frame.hidden && frame.src !== "" && frame.src !== "about:blank";
    });
  }

  // src/features/web-detection/sources/element.js
  var VISIBILITIES = ["visible", "hidden", "any", "content"];
  function isPresenceOnly(body) {
    return body.visibility === "any" && !body.where && !body.field;
  }
  var elementSource = {
    key: "element",
    parse(raw, path, hooks) {
      if (!isPlainObject(raw)) throw new ConfigParseError(path, "`element` takes an object");
      rejectUnknownKeys(raw, ["selector", "visibility", "where", "field", "root"], path);
      const visibility = raw.visibility ?? "any";
      if (typeof visibility !== "string" || !VISIBILITIES.includes(visibility)) {
        throw new ConfigParseError(`${path}.visibility`, `unknown visibility '${String(visibility)}'`);
      }
      return {
        selector: stringList(raw.selector, `${path}.selector`).join(", "),
        visibility: (
          /** @type {ElementBody['visibility']} */
          visibility
        ),
        root: parseRoot(raw.root, `${path}.root`, hooks),
        ...parseItemKeys(raw, path, hooks)
      };
    },
    read(bodies, ctx) {
      return new ItemBuffer(selectElements(bodies, ctx), {
        hasAny() {
          if (!bodies.every(isPresenceOnly)) return void 0;
          for (const body of bodies) {
            const roots = resolveRoots(body.root, ctx);
            if (isFailure(roots)) return void 0;
            try {
              if (roots.some((root) => root.querySelector(body.selector) !== null)) return true;
            } catch {
              return void 0;
            }
          }
          return false;
        },
        count() {
          if (!bodies.every(isPresenceOnly)) return void 0;
          let count = 0;
          for (const body of bodies) {
            const roots = resolveRoots(body.root, ctx);
            if (isFailure(roots)) return void 0;
            for (const root of roots) {
              const elements = selectorMatches(body.selector, root);
              if (isFailure(elements)) return void 0;
              count += elements.length;
            }
          }
          return count;
        }
      });
    }
  };
  function passesVisibility(element, visibility) {
    switch (visibility) {
      case "any":
        return true;
      case "visible":
        return isVisible(element);
      case "hidden":
        return !isVisible(element);
      case "content":
        return hasContent(element);
    }
  }
  function* selectElements(bodies, ctx) {
    for (const body of bodies) {
      const roots = resolveRoots(body.root, ctx);
      if (isFailure(roots)) {
        yield roots;
        return;
      }
      for (const root of roots) {
        const elements = selectorMatches(body.selector, root);
        if (isFailure(elements)) {
          yield elements;
          return;
        }
        yield* selectItems(visibleElements(body, elements), body, ctx);
      }
    }
  }
  function selectorMatches(selector, root) {
    try {
      return root.querySelectorAll(selector);
    } catch (e) {
      return thrownFailure(e);
    }
  }
  function* visibleElements(body, elements) {
    for (const element of elements) {
      if (passesVisibility(element, body.visibility)) yield element;
    }
  }

  // src/features/web-detection/evaluate/recorders.js
  var RECORDED_ITEM_PATHS = [
    "PerformanceEntry",
    "PerformanceEventTiming",
    "PerformanceLongAnimationFrameTiming",
    "Event",
    "UIEvent",
    "MouseEvent",
    "PointerEvent",
    "KeyboardEvent",
    "TouchEvent",
    "PageTransitionEvent"
  ];
  var DEFAULT_EVENT_DURATION_THRESHOLD = 104;
  function thresholdOf(body) {
    return body.durationThreshold ?? DEFAULT_EVENT_DURATION_THRESHOLD;
  }
  function passesThreshold(body, item) {
    if (body.kind !== "entryType" || body.type !== "event") return true;
    const duration = (
      /** @type {{ duration?: unknown }} */
      item.duration
    );
    return typeof duration === "number" && duration >= thresholdOf(body);
  }
  var Recorder = class {
    /**
     * @param {'entryType' | 'event'} kind
     * @param {string} type
     * @param {object | undefined} target - for events, the `EventTarget` listened on
     * @param {() => number} now
     */
    constructor(kind, type, target, now) {
      /** @type {Array<{ item: unknown, at: number }>} the items received, oldest first, each with when */
      __publicField(this, "log", []);
      /** @type {Set<RecordedBody>} the `observed` bodies of detectors that aren't done, which read the log */
      __publicField(this, "bodies", new Set2());
      /** @type {Set<RecordedBody>} the `wait` bodies with no `target` of detectors that aren't done, which wait on the recorder */
      __publicField(this, "waits", new Set2());
      /** @type {Map<unknown, ArrivalListener>} the listeners an arrival goes to, by owner */
      __publicField(this, "listeners", new Map2());
      /** @type {(() => void) | undefined} stops recording */
      __publicField(this, "stop");
      this.kind = kind;
      this.type = type;
      this.target = target;
      this.now = now;
    }
    /**
     * Record what arrived: in the log, when a body reads it, then to each listener.
     *
     * @param {unknown[]} items
     */
    record(items) {
      if (items.length === 0) return;
      const at = this.now();
      if (this.bodies.size > 0) {
        for (const item of items) this.log.push({ item, at });
        this.drop(at);
      }
      const arrival = { kind: this.kind, recorder: this, items };
      for (const listener of [...this.listeners.values()]) listener(arrival);
    }
    /**
     * Drop the items at the front of the log that no body's window reaches.
     *
     * @param {number} now
     */
    drop(now) {
      let start = this.log.length;
      for (const body of this.bodies) start = Math.min(start, this.windowStart(body, now));
      if (start > 0) this.log.splice(0, start);
    }
    /**
     * The index of the first log item in a body's window.
     *
     * @param {RecordedBody} body
     * @param {number} now
     * @returns {number}
     */
    windowStart(body, now) {
      const keep = body.keep;
      if (keep === null || keep === void 0) return 0;
      let start = 0;
      if (keep.withinMs !== void 0) {
        const since = now - keep.withinMs;
        while (start < this.log.length && /** @type {{ at: number }} */
        this.log[start].at < since) start++;
      }
      if (keep.count !== void 0) start = Math.max(start, this.log.length - keep.count);
      return start;
    }
    /**
     * The items in a body's window, oldest first. Reading drops what no window reaches.
     *
     * @param {RecordedBody} body
     * @returns {unknown[]}
     */
    window(body) {
      const now = this.now();
      this.drop(now);
      const items = [];
      for (let i = this.windowStart(body, now); i < this.log.length; i++) items.push(
        /** @type {{ item: unknown }} */
        this.log[i].item
      );
      return items;
    }
    /** Whether nothing reads, waits on or listens to the recorder. */
    get unused() {
      return this.bodies.size === 0 && this.waits.size === 0 && this.listeners.size === 0;
    }
  };
  var _entries, _events, _globals;
  var Recorders = class {
    /**
     * @param {{ PerformanceObserver?: typeof PerformanceObserver, EventTarget?: typeof EventTarget, MutationObserver?: typeof MutationObserver }} global - the global object to capture from
     * @param {{ onEvent?: (event: Event) => void, now?: () => number }} [options] - `onEvent` runs for each trusted event before it's recorded
     */
    constructor(global, { onEvent, now = performanceNow } = {}) {
      /** @type {Map<string, Recorder>} */
      __privateAdd(this, _entries, new Map2());
      /** @type {Map<object, Map<string, Recorder>>} */
      __privateAdd(this, _events, new Map2());
      /** @type {RecorderGlobals} */
      __privateAdd(this, _globals);
      const Observer = global.PerformanceObserver;
      const supported = Observer?.supportedEntryTypes;
      const listen = global.EventTarget?.prototype;
      const Mutations = global.MutationObserver;
      __privateSet(this, _globals, {
        MutationObserver: Mutations,
        observeMutations: Mutations?.prototype.observe,
        disconnectMutations: Mutations?.prototype.disconnect,
        PerformanceObserver: Observer,
        observe: Observer?.prototype.observe,
        disconnect: Observer?.prototype.disconnect,
        supportedEntryTypes: isArray(supported) ? [...supported] : [],
        addEventListener: listen?.addEventListener,
        removeEventListener: listen?.removeEventListener
      });
      this.onEvent = onEvent;
      this.now = now;
    }
    /**
     * The recorder for a body, by entry type, or by event type and target, registering it when it's the
     * first and `create` holds. A target that isn't an object, or an entry type the engine doesn't
     * support, registers nothing.
     *
     * @param {RecordedBody} body
     * @param {unknown} target - for events, the target: the evaluated `target`, or the default without one
     * @param {number} durationThreshold - for `event` entries, the lowest threshold of the bodies reading the type
     * @param {boolean} [create] - whether to register a recorder that isn't registered
     * @returns {Recorder | undefined}
     */
    recorderFor(body, target, durationThreshold, create = true) {
      if (body.kind === "mutation") return void 0;
      if (body.kind === "entryType") {
        const existing2 = __privateGet(this, _entries).get(body.type);
        if (existing2 || !create) return existing2;
        const recorder2 = this._observeEntries(body.type, durationThreshold);
        if (recorder2) __privateGet(this, _entries).set(body.type, recorder2);
        return recorder2;
      }
      const on = target;
      if (typeof on !== "object" && typeof on !== "function" || on === null) return void 0;
      if (!create) return __privateGet(this, _events).get(on)?.get(body.type);
      let byType = __privateGet(this, _events).get(on);
      if (!byType) {
        byType = new Map2();
        __privateGet(this, _events).set(on, byType);
      }
      const existing = byType.get(body.type);
      if (existing) return existing;
      const recorder = this._listen(on, body.type);
      if (recorder) byType.set(body.type, recorder);
      return recorder;
    }
    /**
     * @param {string} type
     * @param {number} durationThreshold
     * @returns {Recorder | undefined}
     */
    _observeEntries(type, durationThreshold) {
      const { PerformanceObserver: Observer, observe, disconnect, supportedEntryTypes } = __privateGet(this, _globals);
      if (!Observer || !observe || !disconnect || !supportedEntryTypes.includes(type)) return void 0;
      const recorder = new Recorder("entryType", type, void 0, this.now);
      try {
        const observer = new Observer((list) => recorder.record(list.getEntries()));
        const options = { type, buffered: true };
        if (type === "event") options.durationThreshold = durationThreshold;
        ReflectApply(observe, observer, [options]);
        recorder.stop = () => ReflectApply(disconnect, observer, []);
      } catch {
        return void 0;
      }
      return recorder;
    }
    /**
     * @param {object} target
     * @param {string} type
     * @returns {Recorder | undefined}
     */
    _listen(target, type) {
      const recorder = new Recorder("event", type, target, this.now);
      const stop = this.listen(target, type, (event) => recorder.record([event]));
      if (!stop || isFailure(stop)) return void 0;
      recorder.stop = stop;
      return recorder;
    }
    /**
     * Listen for trusted events of a type on a target, in the capture phase and passively, with the
     * listener methods captured. Gives the function that stops listening, a `Failure` when the target
     * isn't an object or adding the listener throws, or `undefined` when the engine has no listener
     * methods.
     *
     * @param {unknown} target
     * @param {string} type
     * @param {(event: Event) => void} onEvent
     * @returns {(() => void) | Failure | undefined}
     */
    listen(target, type, onEvent) {
      const { addEventListener: add2, removeEventListener: remove2 } = __privateGet(this, _globals);
      if (!add2 || !remove2) return void 0;
      if (typeof target !== "object" && typeof target !== "function" || target === null) {
        return mismatch("a `target` that is not an event target");
      }
      const listener = (event) => {
        if (!event.isTrusted) return;
        this.onEvent?.(event);
        onEvent(event);
      };
      const options = { capture: true, passive: true };
      try {
        ReflectApply(add2, target, [type, listener, options]);
      } catch (e) {
        return thrownFailure(e);
      }
      return () => ReflectApply(remove2, target, [type, listener, options]);
    }
    /**
     * Observe a node's mutations with the `MutationObserver` captured, giving each callback's records.
     * Gives the function that disconnects it, a `Failure` when observing throws, such as on a target
     * that isn't a node, or `undefined` when the engine has no `MutationObserver`.
     *
     * @param {unknown} target
     * @param {Record<string, unknown>} options - the options of `MutationObserver.observe()`
     * @param {(records: MutationRecord[]) => void} onRecords
     * @returns {(() => void) | Failure | undefined}
     */
    observeMutations(target, options, onRecords) {
      const { MutationObserver: Observer, observeMutations: observe, disconnectMutations: disconnect } = __privateGet(this, _globals);
      if (!Observer || !observe || !disconnect) return void 0;
      try {
        const observer = new Observer((records) => onRecords(records));
        ReflectApply(observe, observer, [target, options]);
        return () => ReflectApply(disconnect, observer, []);
      } catch (e) {
        return thrownFailure(e);
      }
    }
    /**
     * Stop and forget a recorder nothing reads or listens to.
     *
     * @param {Recorder} recorder
     */
    releaseIfUnused(recorder) {
      if (!recorder.unused) return;
      this._forget(recorder);
    }
    /**
     * @param {Recorder} recorder
     */
    _forget(recorder) {
      try {
        recorder.stop?.();
      } catch {
      }
      recorder.stop = void 0;
      if (recorder.kind === "entryType") {
        if (__privateGet(this, _entries).get(recorder.type) === recorder) __privateGet(this, _entries).delete(recorder.type);
        return;
      }
      const byType = recorder.target && __privateGet(this, _events).get(recorder.target);
      if (byType?.get(recorder.type) === recorder) byType.delete(recorder.type);
      if (byType?.size === 0 && recorder.target) __privateGet(this, _events).delete(recorder.target);
    }
    /** Stop every recorder. */
    clear() {
      for (const recorder of [...__privateGet(this, _entries).values()]) this._forget(recorder);
      for (const byType of [...__privateGet(this, _events).values()]) {
        for (const recorder of [...byType.values()]) this._forget(recorder);
      }
    }
    /** The number of recorders registered, for tests. */
    get size() {
      let size = __privateGet(this, _entries).size;
      for (const byType of __privateGet(this, _events).values()) size += byType.size;
      return size;
    }
  };
  _entries = new WeakMap();
  _events = new WeakMap();
  _globals = new WeakMap();

  // src/features/web-detection/sources/recorded.js
  var TYPE_KEYS = ["entryType", "event"];
  function parseRecordedType(raw, path, hooks) {
    const named = TYPE_KEYS.filter((key) => raw[key] !== void 0);
    const [kind, ...others] = named;
    if (kind === void 0 || others.length > 0) throw new ConfigParseError(path, "a body names one of `entryType` and `event`");
    const type = raw[kind];
    if (typeof type !== "string") throw new ConfigParseError(`${path}.${kind}`, `\`${kind}\` takes a string`);
    const body = { kind: (
      /** @type {'entryType' | 'event'} */
      kind
    ), type };
    if (raw.durationThreshold !== void 0) {
      if (kind !== "entryType" || type !== "event") {
        throw new ConfigParseError(`${path}.durationThreshold`, "`durationThreshold` is for `event` entries only");
      }
      if (typeof raw.durationThreshold !== "number")
        throw new ConfigParseError(`${path}.durationThreshold`, "`durationThreshold` takes a number");
      body.durationThreshold = raw.durationThreshold;
    }
    if (raw.target !== void 0) {
      if (kind !== "event") throw new ConfigParseError(`${path}.target`, "`target` is for `event` bodies only");
      body.target = hooks.expression(raw.target, `${path}.target`, "value");
    }
    return body;
  }
  function parseKeep(raw, path) {
    if (raw === null) return null;
    if (raw === void 0) throw new ConfigParseError(path, "`observed` needs `keep`");
    if (!isPlainObject(raw)) throw new ConfigParseError(path, "`keep` takes an object or `null`");
    rejectUnknownKeys(raw, ["count", "withinMs"], path);
    if (objectKeys(raw).length === 0) throw new ConfigParseError(path, "`keep` needs `count`, `withinMs` or both");
    const keep = {};
    for (
      const key of
      /** @type {const} */
      ["count", "withinMs"]
    ) {
      const value = raw[key];
      if (value === void 0) continue;
      if (typeof value !== "number" || !(value >= 0))
        throw new ConfigParseError(`${path}.${key}`, `\`${key}\` takes a number at or above 0`);
      keep[key] = value;
    }
    return keep;
  }
  function bodyObject(raw, path, key) {
    if (!isPlainObject(raw)) throw new ConfigParseError(path, `\`${key}\` takes an object`);
    return raw;
  }
  var observedSource = {
    key: "observed",
    parse(raw, path, hooks) {
      const body = bodyObject(raw, path, "observed");
      rejectUnknownKeys(body, [...TYPE_KEYS, "durationThreshold", "target", "where", "field", "keep"], path);
      const parsed = {
        ...parseRecordedType(body, path, hooks),
        ...parseItemKeys(body, path, hooks),
        keep: parseKeep(body.keep, `${path}.keep`)
      };
      hooks.recorded.push({ key: "observed", body: parsed });
      return parsed;
    },
    read(bodies, ctx) {
      const body = (
        /** @type {RecordedBody} */
        bodies[0]
      );
      const items = body.recorder ? body.recorder.window(body).filter((item) => passesThreshold(body, item)) : [];
      return new ItemBuffer(selectItems(items, body, ctx));
    }
  };
  var triggerSource = {
    key: "trigger",
    parse(raw, path, hooks) {
      const body = bodyObject(raw, path, "trigger");
      rejectUnknownKeys(body, [...TYPE_KEYS, "auto", "breakageReport", "durationThreshold", "target", "where", "field"], path);
      const started = ["auto", "breakageReport"].filter((key) => body[key] !== void 0);
      let parsed;
      if (started.length > 0) {
        const [kind] = started;
        if (started.length > 1 || TYPE_KEYS.some((key) => body[key] !== void 0)) {
          throw new ConfigParseError(path, "a body names one of `entryType`, `event`, `auto` and `breakageReport`");
        }
        const value = body[
          /** @type {string} */
          kind
        ];
        if (!isPlainObject(value) || objectKeys(value).length > 0)
          throw new ConfigParseError(`${path}.${kind}`, `\`${kind}\` takes \`{}\``);
        if (body.durationThreshold !== void 0 || body.target !== void 0) {
          throw new ConfigParseError(path, `\`${kind}\` takes no \`durationThreshold\` or \`target\``);
        }
        parsed = { kind: (
          /** @type {'auto' | 'breakageReport'} */
          kind
        ), ...parseItemKeys(body, path, hooks) };
      } else {
        const recorded = { ...parseRecordedType(body, path, hooks), ...parseItemKeys(body, path, hooks) };
        hooks.recorded.push({ key: "trigger", body: recorded });
        parsed = recorded;
      }
      return parsed;
    },
    read(bodies, ctx) {
      const body = (
        /** @type {TriggerBody} */
        bodies[0]
      );
      return new ItemBuffer(selectItems(arrivalItems(body, ctx), body, ctx));
    }
  };
  function arrivalItems(body, ctx) {
    const arrival = ctx.arrival;
    if (!arrival) return [];
    if (arrival.kind === "batch") return arrival.parts.flatMap((part) => itemsOf(body, part));
    return itemsOf(body, arrival);
  }
  function itemsOf(body, arrival) {
    if (arrival.kind !== body.kind) return [];
    if (!isRecordedBody(body)) return arrival.items;
    if (body.recorder === void 0 || arrival.recorder !== body.recorder) return [];
    return arrival.items.filter((item) => passesThreshold(body, item));
  }
  function isRecordedBody(body) {
    return body.kind === "entryType" || body.kind === "event";
  }

  // src/features/web-detection/sources/text.js
  var ORDERED_NODE_SNAPSHOT_TYPE = 7;
  var compiledXPaths = /* @__PURE__ */ new WeakMap();
  function compileXPath(expression) {
    const byExpression = getOrCreate(compiledXPaths, document, newMap);
    return getOrCreate(byExpression, expression, createExpression);
  }
  var createExpression = (expression) => document.createExpression(expression, null);
  var DEFAULT_CHUNK_SIZE = 8192;
  var CHUNK_TAIL_RATIO = 16;
  var MAX_WORD_LENGTH = 64;
  function isWordCode(code) {
    return code >= 97 && code <= 122 || // a-z
    code >= 65 && code <= 90 || // A-Z
    code >= 48 && code <= 57 || // 0-9
    code === 95;
  }
  function resolveXPathConfig(config) {
    const chunkSize = config?.chunkSize ?? DEFAULT_CHUNK_SIZE;
    const chunkTail = config?.chunkTail ?? Math.floor(chunkSize / CHUNK_TAIL_RATIO);
    return { chunkSize, chunkTail };
  }
  function tailStart(buffer, chunkTail) {
    let cut = buffer.length - chunkTail;
    if (cut <= 0) return 0;
    const limit = Math.max(0, cut - Math.min(chunkTail, MAX_WORD_LENGTH));
    while (cut > limit && isWordCode(buffer.charCodeAt(cut - 1))) cut--;
    return cut;
  }
  var READS_ATTRIBUTES = /@|attribute|namespace|\bid\s*\(|\blang\s*\(/;
  function readsAttributes(expression) {
    return READS_ATTRIBUTES.test(expression);
  }
  function selectedText({ expression, readsAttributes: readsAttributes2 }, contextNode, ctx) {
    return ctx.reads.of(
      contextNode,
      `xpath:${expression}`,
      () => {
        const snapshot = compileXPath(expression).evaluate(contextNode, ORDERED_NODE_SNAPSHOT_TYPE, null);
        const texts = [];
        return {
          length: snapshot.snapshotLength,
          at(i) {
            let text = texts[i];
            if (text === void 0) {
              text = snapshot.snapshotItem(i)?.textContent || "";
              texts[i] = text;
            }
            return text;
          }
        };
      },
      readsAttributes2
    );
  }
  function* xpathChunks(selected, { chunkSize, chunkTail }) {
    let buffer = "";
    let pending = 0;
    for (let i = 0; i < selected.length; i++) {
      const text = selected.at(i);
      buffer += text;
      pending += text.length;
      if (chunkSize > 0 && pending >= chunkSize) {
        const end = tailStart(buffer, chunkTail);
        const chunk = { text: buffer, end, next: end };
        yield chunk;
        buffer = buffer.slice(chunk.next);
        pending = 0;
      }
    }
    yield { text: buffer, end: Infinity, next: buffer.length };
  }
  function nextMatch({ pattern, chunk }) {
    const match = pattern.exec(chunk.text);
    if (!match || match.index >= chunk.end) return void 0;
    if (match[0] === "") pattern.lastIndex++;
    chunk.next = Math.max(chunk.end, pattern.lastIndex);
    return match[0];
  }
  var textSource = {
    key: "text",
    parse(raw, path, hooks) {
      if (!isPlainObject(raw)) throw new ConfigParseError(path, "`text` takes an object");
      rejectUnknownKeys(raw, ["pattern", "selector", "xpath", "xpathConfig", "root"], path);
      const patterns = stringList(raw.pattern, `${path}.pattern`);
      const xpaths = raw.xpath === void 0 ? [] : stringList(raw.xpath, `${path}.xpath`);
      const root = parseRoot(raw.root, `${path}.root`, hooks);
      let selectors;
      if (raw.selector !== void 0) {
        selectors = stringList(raw.selector, `${path}.selector`);
      } else {
        selectors = xpaths.length > 0 || root ? [] : ["body"];
      }
      return {
        // A disjunction of no patterns matches nothing, where joining them would give '', which matches everywhere
        pattern: new RegExp(patterns.length > 0 ? patterns.join("|") : "(?!)", "gi"),
        selectors,
        xpaths: xpaths.map((expression) => ({ expression, readsAttributes: readsAttributes(expression) })),
        chunking: resolveXPathConfig(
          /** @type {ConditionTypes['text']['xpathConfig']} */
          raw.xpathConfig
        ),
        root,
        rootIsSource: root !== void 0 && raw.selector === void 0 && xpaths.length === 0
      };
    },
    read(bodies, ctx) {
      return new ItemBuffer(textMatches(bodies, ctx), {
        count: () => countTextMatches(bodies, ctx)
      });
    }
  };
  function textElements(body, root) {
    if (body.selectors.length > 0) return root.querySelectorAll(body.selectors.join(", "));
    return body.rootIsSource ? [root] : [];
  }
  function* textSegments(bodies, ctx) {
    for (const body of bodies) {
      const pattern = new RegExp(body.pattern);
      const roots = resolveRoots(body.root, ctx);
      if (isFailure(roots)) {
        yield roots;
        return;
      }
      for (const root of roots) {
        let elements;
        try {
          elements = textElements(body, root);
        } catch (e) {
          yield thrownFailure(e);
          return;
        }
        for (const element of elements) {
          const text = ctx.reads.of(element, "textContent", () => element.textContent || "", false);
          pattern.lastIndex = 0;
          yield { pattern, chunk: { text, end: Infinity, next: text.length } };
        }
        for (const xpath of body.xpaths) {
          let selected;
          try {
            selected = selectedText(xpath, root, ctx);
          } catch (e) {
            yield thrownFailure(e);
            return;
          }
          for (const chunk of xpathChunks(selected, body.chunking)) {
            pattern.lastIndex = 0;
            yield { pattern, chunk };
          }
        }
      }
    }
  }
  function* textMatches(bodies, ctx) {
    for (const segment of textSegments(bodies, ctx)) {
      if (isFailure(segment)) {
        yield segment;
        return;
      }
      for (let match = nextMatch(segment); match !== void 0; match = nextMatch(segment)) yield match;
    }
  }
  function countTextMatches(bodies, ctx) {
    let count = 0;
    for (const segment of textSegments(bodies, ctx)) {
      if (isFailure(segment)) return void 0;
      while (nextMatch(segment) !== void 0) count++;
    }
    return count;
  }

  // src/features/web-detection/sources/wait.js
  function parseTimeout(raw, path) {
    if (raw === null) return null;
    if (raw === void 0) throw new ConfigParseError(path, "`wait` needs `timeoutMs`");
    if (typeof raw !== "number" || !(raw >= 0)) throw new ConfigParseError(path, "`timeoutMs` takes a number at or above 0, or `null`");
    return raw;
  }
  var waitSource = {
    key: "wait",
    suspends: true,
    parse(raw, path, hooks) {
      if (!isPlainObject(raw)) throw new ConfigParseError(path, "`wait` takes an object");
      rejectUnknownKeys(raw, ["entryType", "event", "mutation", "durationThreshold", "target", "where", "field", "timeoutMs"], path);
      let typed;
      if (raw.mutation !== void 0) {
        if (raw.entryType !== void 0 || raw.event !== void 0)
          throw new ConfigParseError(path, "a body names one of `entryType`, `event` and `mutation`");
        if (!isPlainObject(raw.mutation) || objectKeys(raw.mutation).length === 0) {
          throw new ConfigParseError(`${path}.mutation`, "`mutation` takes the options of `MutationObserver.observe()`");
        }
        if (raw.target === void 0) throw new ConfigParseError(path, "a `mutation` body needs `target`");
        if (raw.durationThreshold !== void 0)
          throw new ConfigParseError(`${path}.durationThreshold`, "`durationThreshold` is for `event` entries only");
        typed = {
          kind: "mutation",
          type: "mutation",
          mutation: { ...raw.mutation },
          target: hooks.expression(raw.target, `${path}.target`, "value")
        };
      } else {
        typed = parseRecordedType(raw, path, hooks);
      }
      const body = { ...typed, ...parseItemKeys(raw, path, hooks), timeoutMs: parseTimeout(raw.timeoutMs, `${path}.timeoutMs`) };
      if (body.target === void 0) hooks.recorded.push({ key: "wait", body });
      return body;
    },
    read(bodies, ctx) {
      const body = (
        /** @type {WaitBody} */
        bodies[0]
      );
      const request = { body, target: body.target === void 0 ? void 0 : ctx.read(body.target) };
      return request;
    }
  };

  // src/features/web-detection/sources/index.js
  function pageSources(global) {
    return {
      element: elementSource,
      text: textSource,
      api: apiSource(global),
      observed: observedSource,
      trigger: triggerSource,
      wait: waitSource
    };
  }

  // src/features/web-detection/compile/positions.js
  function givesList(node) {
    switch (node.kind) {
      case "source":
      case "ref":
      case "item":
      case "only":
      case "list":
        return true;
      case "if":
        return occurrenceGivesList(node.then) || node.else !== void 0 && occurrenceGivesList(node.else);
      case "sequence": {
        const last2 = node.elements[node.elements.length - 1];
        return last2 !== void 0 && occurrenceGivesList(last2);
      }
      case "expr":
      case "using":
        return occurrenceGivesList(node.operand);
      default:
        return false;
    }
  }
  function occurrenceGivesList(node) {
    return !node.is && givesList(node);
  }
  function finish(scope) {
    for (const { node, single: single2 } of scope.slots) {
      const leaf = single2 === "boolean" && isPresenceLeaf(node);
      node.position = givesList(node) && !leaf ? "spread" : single2;
      node.single = single2;
    }
  }
  function isPresenceLeaf(node) {
    let current = node;
    while ((current.kind === "expr" || current.kind === "using") && !current.operand.is) current = current.operand;
    return current.kind === "source" && current.leaf;
  }
  function suspendingOperands(node) {
    switch (node.kind) {
      case "sequence":
        return node.elements;
      case "if":
        return node.else ? [node.test, node.then, node.else] : [node.test, node.then];
      case "expr":
        return [node.operand];
      case "using":
        return [node.root];
      case "define":
      case "done":
        return [node.value];
      case "fireEvent":
      case "breakageReportData":
        return (node.data ?? []).map((field) => field.value);
      default:
        return [];
    }
  }
  function markSuspensions(scope, actions) {
    const suspending = (
      /** @type {SourceNode[]} */
      scope.nodes.filter((node) => node.kind === "source" && node.source.suspends)
    );
    if (suspending.length === 0) return;
    const reached = /* @__PURE__ */ new Set();
    const visit = (node) => {
      reached.add(node);
      let suspends = node.kind === "source" && node.source.suspends === true;
      for (const operand of suspendingOperands(node)) if (visit(operand)) suspends = true;
      if (suspends) node.suspends = true;
      return suspends;
    };
    visit(actions);
    for (const node of suspending) {
      if (!reached.has(node)) {
        throw new ConfigParseError(
          node.path,
          `\`${node.source.key}\` suspends the run, so it goes in a sequence, an \`if\`, \`expr\`, beside \`using\`, or an action's value, in \`actions\``
        );
      }
    }
  }

  // src/features/web-detection/compile/compile.js
  var MODIFIER_KEYS = /* @__PURE__ */ new Set(["using", "is"]);
  var BRANCH_KEYS = /* @__PURE__ */ new Set(["then", "else"]);
  var Scope = class {
    /**
     * @param {PageSources} sources
     */
    constructor(sources) {
      /** @type {Node[]} */
      __publicField(this, "nodes", []);
      /** @type {Slot[]} */
      __publicField(this, "slots", []);
      /** @type {Set<string>} */
      __publicField(this, "readerNames", /* @__PURE__ */ new Set());
      /** @type {Set<string>} */
      __publicField(this, "readerPaths", /* @__PURE__ */ new Set());
      /** @type {Array<{ key: 'observed' | 'trigger' | 'wait', body: RecordedBody }>} */
      __publicField(this, "recorded", []);
      /** @type {ItemBinder[]} the `using`, `where` and `field` binding `self` around the expression being compiled, innermost last */
      __publicField(this, "bindings", []);
      this.sources = sources;
      this.hooks = {
        names: this.readerNames,
        paths: this.readerPaths,
        recorded: this.recorded,
        expression: (raw, path, position) => compileExpr(raw, position, path, this),
        item: (fn) => {
          const binder = {};
          return within(this, binder, () => fn(binder));
        }
      };
    }
    /** The innermost `using`, `where` or `field` enclosing the expression being compiled. */
    get itemBinder() {
      return this.bindings[this.bindings.length - 1];
    }
  };
  function within(scope, binder, fn) {
    scope.bindings.push(binder);
    try {
      return fn();
    } finally {
      scope.bindings.pop();
    }
  }
  function makeNode(scope, fields) {
    const node = (
      /** @type {Node} */
      fields
    );
    scope.nodes.push(node);
    return node;
  }
  function compileBody(raw, position, path, scope) {
    if (!isArray(raw)) return compileExpr(raw, position, path, scope);
    const elements = raw.map((element, i) => compileExpr(element, i === raw.length - 1 ? position : "value", `${path}.${i}`, scope));
    return makeNode(scope, { kind: "sequence", elements, path, position });
  }
  function compileExpr(raw, position, path, scope) {
    if (isScalar(raw)) {
      return makeNode(scope, { kind: "literal", value: raw, path, position });
    }
    if (isArray(raw)) {
      throw new ConfigParseError(path, 'an array is not an expression: `{"expr": [...]}` gives a list, and `{"any": [...]}` an OR');
    }
    if (!isPlainObject(raw)) throw new ConfigParseError(path, "expected an expression");
    const keys = objectKeys(raw);
    if (keys.some((key2) => ACTION_KEYS.has(key2))) return compileActions(raw, keys, position, path, scope);
    const expressionKeys = [];
    for (const key2 of keys) {
      if (EXPRESSION_KEYS.has(key2)) expressionKeys.push(key2);
      else if (BRANCH_KEYS.has(key2)) {
        if (raw.if === void 0) throw new ConfigParseError(`${path}.${key2}`, `'${key2}' sits beside 'if' only`);
      } else if (!MODIFIER_KEYS.has(key2)) throw new ConfigParseError(`${path}.${key2}`, `unknown expression key '${key2}'`);
    }
    const [key, ...others] = expressionKeys;
    if (key === void 0 || others.length > 0) {
      const found = key === void 0 ? "none" : `${expressionKeys.join(", ")}: \`{"all": [...]}\` ANDs several`;
      throw new ConfigParseError(path, `an object takes one expression key, and this one has ${found}`);
    }
    const hasIs = raw.is !== void 0;
    const hasUsing = raw.using !== void 0;
    const valuePosition = hasIs ? "value" : position;
    const keyPosition = hasUsing ? "value" : valuePosition;
    let node = key === "if" ? compileIf(raw, keyPosition, path, scope) : compileKey(key, raw[key], keyPosition, `${path}.${key}`, scope);
    if (hasUsing) node = compileUsing(raw.using, node, valuePosition, path, scope);
    if (hasIs) {
      node.is = compilePredicate(raw.is, "value", `${path}.is`, scope.hooks);
      if (position !== "boolean") return makeNode(scope, { kind: "expr", operand: node, path, position });
    }
    return node;
  }
  function compileActions(raw, keys, position, path, scope) {
    const other = keys.find((key) => !ACTION_KEYS.has(key));
    if (other !== void 0) {
      throw new ConfigParseError(
        `${path}.${other}`,
        `an action sits beside no expression key or modifier, and '${other}' is not an action`
      );
    }
    const actions = [];
    for (const key of keys) {
      const actionPath = `${path}.${key}`;
      if (key === "define") actions.push(...compileDefine(raw.define, actionPath, scope));
      else if (key === "done") actions.push(compileDone(raw.done, actionPath, scope));
      else actions.push(compileAction(
        /** @type {'fireEvent' | 'breakageReportData'} */
        key,
        raw[key],
        actionPath,
        scope
      ));
    }
    const node = actions.length === 1 ? actions[0] : makeNode(scope, { kind: "sequence", elements: actions, path, position });
    node.position = position;
    return node;
  }
  function compileDefine(raw, path, scope) {
    if (!isPlainObject(raw)) throw new ConfigParseError(path, "`define` takes an object of names");
    return objectKeys(raw).map((name) => {
      const namePath = `${path}.${name}`;
      const value = compileExpr(raw[name], "value", namePath, scope);
      return makeNode(scope, { kind: "define", name, value, path: namePath, position: "value" });
    });
  }
  function compileDone(raw, path, scope) {
    const value = compileExpr(raw, "value", path, scope);
    return makeNode(scope, { kind: "done", value, path, position: "value" });
  }
  function compileAction(key, raw, path, scope) {
    if (!isPlainObject(raw)) throw new ConfigParseError(path, `\`${key}\` takes an object`);
    rejectUnknownKeys(raw, key === "fireEvent" ? ["type", "data"] : ["data"], path);
    if (key === "fireEvent" && typeof raw.type !== "string") throw new ConfigParseError(`${path}.type`, "`type` takes a string");
    const data = raw.data === void 0 ? void 0 : compilePayload(raw.data, `${path}.data`, scope);
    return makeNode(scope, { kind: key, ...key === "fireEvent" && { type: raw.type }, ...data && { data }, path, position: "value" });
  }
  function compileKey(key, body, position, path, scope) {
    switch (key) {
      case "element":
      case "text":
      case "api":
      case "observed":
      case "trigger":
      case "wait":
        return compileSource(key, body, position, path, scope);
      case "self":
        return compileSelf(body, position, path, scope);
      case "expr": {
        if (isArray(body)) {
          const entries = body.map((raw, i) => compileExpr(raw, "value", `${path}.${i}`, scope));
          return makeNode(scope, { kind: "list", entries, path, position });
        }
        const operandIs = isPlainObject(body) && body.is !== void 0;
        const operand = compileExpr(body, operandIs ? "boolean" : position, path, scope);
        return makeNode(scope, { kind: "expr", operand, path, position });
      }
      case "only": {
        const operand = compileExpr(body, "list", path, scope);
        return makeNode(scope, { kind: "only", operand, path, position });
      }
      case "sum":
      case "mul": {
        const operands = asArray(body).map((raw, i) => {
          const operand = compileExpr(raw, "number", isArray(body) ? `${path}.${i}` : path, scope);
          scope.slots.push({ node: operand, single: "number" });
          return operand;
        });
        return makeNode(scope, { kind: key, operands, path, position });
      }
      case "div": {
        if (!isArray(body) || body.length !== 2) throw new ConfigParseError(path, `'div' takes two operands`);
        const operands = body.map((raw, i) => compileExpr(raw, "number", `${path}.${i}`, scope));
        return makeNode(scope, { kind: key, operands, path, position });
      }
      case "any":
      case "all":
      case "none": {
        const operands = asArray(body).map((raw, i) => {
          const operand = compileExpr(raw, "boolean", isArray(body) ? `${path}.${i}` : path, scope);
          if (!operand.is) scope.slots.push({ node: operand, single: "boolean" });
          return operand;
        });
        return makeNode(scope, { kind: key, operands, path, position });
      }
      case "ref":
        if (typeof body !== "string") throw new ConfigParseError(path, "`ref` takes a name");
        return makeNode(scope, { kind: "ref", name: body, path, position });
      default:
        throw new ConfigParseError(path, `unknown expression key '${key}'`);
    }
  }
  function compileIf(raw, position, path, scope) {
    const ifPath = `${path}.if`;
    if (raw.then === void 0) throw new ConfigParseError(ifPath, `'if' needs 'then'`);
    const test2 = compileExpr(raw.if, "boolean", ifPath, scope);
    const then = compileBody(raw.then, position, `${path}.then`, scope);
    const otherwise = raw.else === void 0 ? void 0 : compileBody(raw.else, position, `${path}.else`, scope);
    return makeNode(scope, { kind: "if", test: test2, then, ...otherwise && { else: otherwise }, path: ifPath, position });
  }
  function compileUsing(raw, root, position, path, scope) {
    const usingPath = `${path}.using`;
    if (isPlainObject(raw) && objectKeys(raw).length === 0) throw new ConfigParseError(usingPath, "`using` needs `path` or an expression");
    const binder = {};
    const operand = within(scope, binder, () => {
      if (!isExpressionObject(raw)) return compileSelf(raw, position, usingPath, scope, "using");
      return compileExpr(raw, raw.is !== void 0 ? "boolean" : position, usingPath, scope);
    });
    return makeNode(scope, { kind: "using", root, operand, binds: binder, path: usingPath, position });
  }
  function compileSelf(raw, position, path, scope, key = "self") {
    const binder = scope.itemBinder;
    if (!binder) throw new ConfigParseError(path, "`self` reads from `using`, `where` or `field`, and none encloses it");
    binder.readsSelf = true;
    const root = makeNode(scope, { kind: "item", binder, path: "", position: "value" });
    if (isPlainObject(raw) && objectKeys(raw).length === 0) {
      return makeNode(scope, { kind: "expr", operand: root, path, position });
    }
    if (raw === "length" || isPlainObject(raw) && raw.path === "length" && objectKeys(raw).length === 1) {
      scope.readerNames.add("length");
      return makeNode(scope, { kind: "length", operand: root, path, position });
    }
    const source = scope.sources.api;
    const parsed = source.parse(raw, path, scope.hooks, key === "using" ? "using" : "self");
    parsed.root = root;
    const withField = parsed.field !== void 0;
    return makeNode(scope, { kind: "source", source, bodies: [parsed], withField, leaf: false, path, position });
  }
  function compileSource(key, body, position, path, scope) {
    const source = scope.sources[key];
    if ((key === "api" || key === "observed" || key === "trigger" || key === "wait") && isArray(body))
      throw new ConfigParseError(path, `\`${key}\` takes one body`);
    const bodies = asArray(body).map((raw, i) => source.parse(raw, isArray(body) ? `${path}.${i}` : path, scope.hooks));
    const withField = bodies.some(hasField);
    const leaf = key === "text" || (key === "element" || key === "trigger") && !withField;
    return makeNode(scope, { kind: "source", source, bodies, withField, leaf, path, position });
  }
  function hasField(body) {
    return "field" in body && body.field !== void 0;
  }
  function compilePayload(raw, path, scope) {
    if (!isPlainObject(raw)) throw new ConfigParseError(path, "`data` takes an object");
    return objectKeys(raw).map((key) => {
      const fieldPath = `${path}.${key}`;
      if (!NAME_PATTERN.test(key) || key === "nativeData") throw new ConfigParseError(fieldPath, `invalid payload key '${key}'`);
      const spec = raw[key];
      if (!isPlainObject(spec)) throw new ConfigParseError(fieldPath, "a payload field takes an object");
      rejectUnknownKeys(spec, ["value", "when", "buckets"], fieldPath);
      if (spec.value === void 0) throw new ConfigParseError(fieldPath, "a payload field needs `value`");
      const value = compileExpr(spec.value, "value", `${fieldPath}.value`, scope);
      const field = { key, path: fieldPath, value };
      if (spec.when !== void 0) field.when = compilePredicate(spec.when, "value", `${fieldPath}.when`, scope.hooks);
      if (spec.buckets !== void 0) {
        const buckets = (
          /** @type {Array<{ name: string, is: unknown }>} */
          spec.buckets
        );
        field.buckets = buckets.map(({ name, is }, i) => {
          const path2 = `${fieldPath}.buckets.${i}.is`;
          return { name, is: compilePredicate(is, "value", path2, scope.hooks), path: path2 };
        });
      }
      return field;
    });
  }
  var DETECTOR_KEYS = ["state", "triggers", "match", "actions"];
  function compileOn(triggers, scope) {
    const observe = isPlainObject(triggers) ? triggers.observe : void 0;
    if (observe === void 0) return [];
    const path = "triggers.observe.on";
    if (!isPlainObject(observe)) throw new ConfigParseError("triggers.observe", "`observe` takes an object");
    if (!isArray(observe.on)) throw new ConfigParseError(path, "`on` takes an array of bodies");
    return observe.on.map((raw, i) => {
      const bodyPath = `${path}.${i}`;
      if (!isPlainObject(raw)) throw new ConfigParseError(bodyPath, "an `on` body takes an object");
      rejectUnknownKeys(
        raw,
        ["entryType", "event", "durationThreshold", "target", "where", "delayMs", "sync", "whenPending", "whenBusy"],
        bodyPath
      );
      const body = { ...parseRecordedType(raw, bodyPath, scope.hooks), ...parseItemKeys(raw, bodyPath, scope.hooks) };
      const delayMs = raw.delayMs ?? 0;
      if (typeof delayMs !== "number" || !(delayMs >= 0))
        throw new ConfigParseError(`${bodyPath}.delayMs`, "`delayMs` takes a number at or above 0");
      const sync = raw.sync ?? false;
      if (typeof sync !== "boolean") throw new ConfigParseError(`${bodyPath}.sync`, "`sync` takes a boolean");
      if (sync && (body.kind !== "event" || raw.delayMs !== void 0)) {
        throw new ConfigParseError(`${bodyPath}.sync`, "`sync` is for `event` bodies with no `delayMs`");
      }
      const whenPending = raw.whenPending ?? "run";
      if (whenPending !== "run" && whenPending !== "skip" && whenPending !== "batch" && whenPending !== "replace") {
        throw new ConfigParseError(`${bodyPath}.whenPending`, '`whenPending` takes "run", "skip", "batch" or "replace"');
      }
      if (sync && raw.whenPending !== void 0) {
        throw new ConfigParseError(`${bodyPath}.whenPending`, "`whenPending` is for bodies with no `sync`");
      }
      const whenBusy = raw.whenBusy ?? "queue";
      if (whenBusy !== "queue" && whenBusy !== "interrupt" && whenBusy !== "skip") {
        throw new ConfigParseError(`${bodyPath}.whenBusy`, '`whenBusy` takes "queue", "interrupt" or "skip"');
      }
      return { body, delayMs, sync, whenPending, whenBusy, path: bodyPath };
    });
  }
  function compileDetector(config, sources) {
    if (!isPlainObject(config)) throw new ConfigParseError("detector", "a detector takes an object");
    rejectUnknownKeys(config, DETECTOR_KEYS, "detector");
    if (config.actions === void 0) throw new ConfigParseError("actions", "a detector needs `actions`");
    const scope = new Scope(sources);
    const match = config.match === void 0 ? void 0 : compileExpr(config.match, "boolean", "match", scope);
    const actions = compileBody(config.actions, "value", "actions", scope);
    const on = compileOn(config.triggers, scope);
    finish(scope);
    markSuspensions(scope, actions);
    return { ...match && { match }, actions, names: scope.readerNames, paths: scope.readerPaths, recorded: scope.recorded, on };
  }

  // src/features/web-detection/compile/detector-config.js
  var DEFAULT_RUN_CONDITIONS = (
    /** @type {import('../../../config-feature.js').ConditionBlock[]} */
    [
      {
        context: { top: true }
      }
    ]
  );
  function normalizeDetector(config) {
    return {
      // Detectors are enabled by default
      state: config.state ?? "enabled",
      raw: config,
      triggers: {
        // breakageReport: enabled by default - detectors participate in breakage report flow
        breakageReport: {
          state: config.triggers?.breakageReport?.state ?? "enabled",
          runConditions: (
            /** @type {ConditionBlockOrArray} */
            config.triggers?.breakageReport?.runConditions ?? DEFAULT_RUN_CONDITIONS
          )
        },
        // auto: disabled by default - detectors must opt in to automatic execution
        auto: {
          state: config.triggers?.auto?.state ?? "disabled",
          runConditions: (
            /** @type {ConditionBlockOrArray} */
            config.triggers?.auto?.runConditions ?? DEFAULT_RUN_CONDITIONS
          ),
          when: { intervalMs: intervalsOf(config.triggers?.auto?.when) }
        },
        // observe: disabled by default - detectors must opt in to running on arrivals
        observe: {
          state: observeOf(config.triggers)?.state ?? "disabled",
          runConditions: (
            /** @type {ConditionBlockOrArray} */
            observeOf(config.triggers)?.runConditions ?? DEFAULT_RUN_CONDITIONS
          )
        }
      }
    };
  }
  function observeOf(triggers) {
    const observe = isPlainObject(triggers) ? triggers.observe : void 0;
    return isPlainObject(observe) ? observe : void 0;
  }
  function intervalsOf(when) {
    const intervals = isPlainObject(when) ? when.intervalMs : void 0;
    return isArray(intervals) ? intervals.filter((interval) => typeof interval === "number") : [];
  }
  function compileDetectorConfig(config, global) {
    try {
      return compileDetector(config.raw, pageSources(global));
    } catch (e) {
      return { error: thrownMessage(e) };
    }
  }
  function parseDetectors(detectorsConfig) {
    const detectors = {};
    if (!detectorsConfig) {
      return detectors;
    }
    for (const [groupName, groupConfig] of Object.entries(detectorsConfig)) {
      if (!isPlainObject(groupConfig)) {
        continue;
      }
      const groupDetectors = {};
      for (const [detectorId, detectorConfig] of Object.entries(groupConfig)) {
        if (!isPlainObject(detectorConfig)) {
          continue;
        }
        groupDetectors[detectorId] = normalizeDetector(detectorConfig);
      }
      detectors[groupName] = groupDetectors;
    }
    return detectors;
  }

  // src/features/web-detection/evaluate/breakage-entries.js
  var _records;
  var BreakageEntries = class {
    constructor() {
      /** @type {Map<string, EntryRecord>} by `groupName.detectorId` */
      __privateAdd(this, _records, /* @__PURE__ */ new Map());
    }
    /**
     * @param {string} detectorId
     * @returns {EntryRecord}
     */
    _recordOf(detectorId) {
      return getOrCreate(__privateGet(this, _records), detectorId, () => ({ written: false, data: {}, errors: /* @__PURE__ */ new Map() }));
    }
    /**
     * A `breakageReportData` write. A key takes its most recent value, and a key the write omits keeps
     * its value.
     *
     * @param {string} detectorId
     * @param {PayloadData} data
     */
    write(detectorId, data) {
      const record = this._recordOf(detectorId);
      record.written = true;
      for (const key of objectKeys(data)) record.data[key] = data[key];
    }
    /**
     * A failure that ended a run, kept as the latest at its path.
     *
     * @param {string} detectorId
     * @param {string} path - the config path of the expression the failure arose at, or `run`
     * @param {RunFailure} failure
     */
    fail(detectorId, path, failure) {
      this._recordOf(detectorId).errors.set(path, failure);
    }
    /**
     * The detector's breakage entry, or `undefined` when it has not written and no failure is recorded.
     * A detector with no `match` writes its data but is never `detected`.
     *
     * @param {string} detectorId
     * @param {boolean} done - whether the detector's `match` has held
     * @returns {BreakageEntry | undefined}
     */
    entry(detectorId, done) {
      const record = __privateGet(this, _records).get(detectorId);
      if (!record) return void 0;
      const entry = { detectorId };
      if (record.written && done) entry.detected = true;
      if (objectKeys(record.data).length > 0) entry.data = { ...record.data };
      if (record.errors.size > 0) {
        const errors = {};
        for (const [path, failure] of record.errors) errors[path] = failure;
        entry.errors = errors;
      }
      return entry;
    }
  };
  _records = new WeakMap();

  // src/features/web-detection/evaluate/evaluate.js
  function boundValue(binder, ctx) {
    if (!ctx.frames.has(binder)) throw new DetectionError("`self` read outside the `using`, `where` or `field` it is bound by");
    return ctx.frames.get(binder);
  }
  function evaluateOccurrence(node, ctx) {
    return applyIs(node, evaluate(node, node.position, ctx), ctx);
  }
  function applyIs(node, value, ctx) {
    const is = node.is;
    if (!is) return value;
    try {
      const held = testPredicate(is, forPredicate(value, is), ctx);
      return isFailure(held) ? held.at(`${node.path}.is`) : held;
    } catch (e) {
      throw atPath(e, node.path, ctx);
    }
  }
  function evaluate(node, position, ctx) {
    try {
      let result;
      switch (node.kind) {
        case "ref":
          result = positioned((node.name.startsWith("this.") ? ctx.detectorNames : ctx.runNames).get(node.name), position);
          break;
        case "expr":
          result = node.operand.is ? evaluateOccurrence(node.operand, ctx) : evaluate(node.operand, position, ctx);
          break;
        case "using":
          result = computeUsing(node, position, ctx);
          break;
        case "source":
          result = readSource(node, position, ctx);
          break;
        case "item":
          result = boundValue(node.binder, ctx);
          break;
        case "literal":
          result = node.value;
          break;
        case "list":
          result = evaluateArgs(node.entries, ctx);
          break;
        case "length":
          result = computeLength(node, ctx);
          break;
        case "only":
          result = computeOnly(node, ctx);
          break;
        case "sum":
        case "mul":
        case "div":
          result = computeArithmetic(node, ctx);
          break;
        case "any":
        case "all":
        case "none":
          result = computeLogic(node, ctx);
          break;
        case "if":
          result = computeIf(node, position, ctx);
          break;
        case "sequence":
          result = computeSequence(node, position, ctx);
          break;
        case "define":
        case "fireEvent":
        case "breakageReportData":
        case "done":
          result = runAction(node, ctx);
          break;
      }
      if (isFailure(result)) return result.at(node.path);
      return checkType(result, position)?.at(node.path) ?? result;
    } catch (e) {
      throw atPath(e, node.path, ctx);
    }
  }
  function atPath(error, path, ctx) {
    const at = errorPath(error, path);
    ctx.errorAt ??= { path: at, message: thrownMessage(error) };
    return error;
  }
  function checkType(value, position) {
    if (position === "number" && typeof value !== "number") return mismatch(`expected a number, got ${typeName(value)}`);
    if (position === "boolean" && typeof value !== "boolean") return mismatch(`expected a boolean, got ${typeName(value)}`);
    return void 0;
  }
  function positioned(value, position) {
    if (!isItemBuffer(value)) return value;
    if (position === "boolean") return presence(value);
    if (position === "number") return single(value);
    return value;
  }
  function computeUsing(node, position, ctx) {
    const value = evaluate(node.root, node.root.position, ctx);
    if (isFailure(value)) return value;
    const operand = node.operand;
    return ctx.bind(node.binds, value, () => operand.is ? evaluateOccurrence(operand, ctx) : evaluate(operand, position, ctx));
  }
  function readSource(node, position, ctx) {
    if (node.source.suspends) throw new DetectionError(`\`${node.source.key}\` suspends the run, which it can't where it is`);
    const value = node.source.read(node.bodies, ctx);
    if (isItemBuffer(value)) value.leaf = node.leaf;
    return positioned(value, position);
  }
  function single(buffer) {
    const failure = buffer.pull(2);
    if (failure) return failure;
    if (buffer.values.length !== 1) {
      return mismatch(`a list where one value is needed holds ${buffer.values.length === 0 ? "no item" : "several items"}`);
    }
    return buffer.values[0];
  }
  function forPredicate(value, predicate) {
    if (!isItemBuffer(value)) return value;
    return predicate.scalar ? single(value) : allItems(value);
  }
  function presence(buffer) {
    if (!buffer.started) {
      const any = buffer.shortcuts.hasAny?.();
      if (any !== void 0) return any;
    }
    return buffer.pull(1) ?? buffer.values.length > 0;
  }
  function listOf(value, operator, ctx) {
    return asList(value, ctx) ?? mismatch(`'${operator}' takes a list, got ${typeName(value)}`);
  }
  function readList(operand, operator, ctx) {
    const value = evaluate(operand, operand.position, ctx);
    if (isFailure(value)) return value;
    return listOf(value, operator, ctx);
  }
  function allItems(buffer) {
    return buffer.pull(Infinity) ?? buffer.values;
  }
  function expectNumber(value, operator) {
    return typeof value === "number" ? value : mismatch(`'${operator}' takes numbers, got ${typeName(value)}`);
  }
  function expectBoolean2(value, operator) {
    return typeof value === "boolean" ? value : mismatch(`'${operator}' takes booleans, got ${typeName(value)}`);
  }
  function computeOnly(node, ctx) {
    const buffer = readList(node.operand, node.kind, ctx);
    if (isFailure(buffer)) return buffer;
    const failure = buffer.pull(2);
    if (failure) return failure;
    const values = buffer.values;
    if (values.length === 0) return mismatch(`'only' over no items`);
    if (values.length > 1) return mismatch(`'only' over several items`);
    return values[0];
  }
  function computeIf(node, position, ctx) {
    const test2 = evaluateOccurrence(node.test, ctx);
    if (isFailure(test2)) return test2;
    const branch = test2 ? node.then : node.else;
    return branch ? evaluateResult(branch, position, ctx) : void 0;
  }
  function computeSequence(node, position, ctx) {
    let value;
    const last2 = node.elements[node.elements.length - 1];
    for (const element of node.elements) {
      value = element === last2 ? evaluateResult(element, position, ctx) : evaluateOccurrence(element, ctx);
      if (isFailure(value)) return value;
    }
    return value;
  }
  function evaluateResult(node, position, ctx) {
    return position === "spread" && !node.is ? evaluate(node, "spread", ctx) : evaluateOccurrence(node, ctx);
  }
  function runAction(node, ctx) {
    try {
      const failure = applyAction(node, ctx);
      ctx.outcomes[node.path] = failure ? "aborted" : "ran";
      return failure;
    } catch (e) {
      ctx.outcomes[node.path] = "error";
      throw e;
    }
  }
  function applyAction(node, ctx) {
    if (node.kind === "define") return applyDefine(node, evaluate(node.value, node.value.position, ctx), ctx);
    if (node.kind === "done") return applyDone(evaluateOccurrence(node.value, ctx), ctx);
    return applySend(node, node.data && evaluatePayload(node.data, ctx), ctx);
  }
  function applyDefine(node, value, ctx) {
    if (isFailure(value)) return value;
    if (isItemBuffer(value)) {
      const failure = value.pull(Infinity);
      if (failure) return failure.at(node.value.path);
    }
    (node.name.startsWith("this.") ? ctx.detectorNames : ctx.runNames).set(node.name, value);
    if (isScalar(value)) ctx.measured[node.name] = value;
    return void 0;
  }
  function applyDone(value, ctx) {
    const held = isItemBuffer(value) ? presence(value) : value;
    if (isFailure(held)) return held;
    if (held === true) ctx.done = true;
    return void 0;
  }
  function applySend(node, data, ctx) {
    if (isFailure(data)) return data;
    if (node.kind === "fireEvent") ctx.sink.fireEvent(node.type, data);
    else ctx.sink.breakageReportData(data ?? {});
    return void 0;
  }
  function computeLength(node, ctx) {
    const value = evaluate(node.operand, node.operand.position, ctx);
    if (isFailure(value)) return value;
    if (!isItemBuffer(value)) return readPath(ctx.reader, value, ["length"], void 0);
    if (!value.started) {
      const count = value.shortcuts.count?.();
      if (count !== void 0) return count;
    }
    return value.pull(Infinity) ?? value.values.length;
  }
  function readSpread(operand, ctx) {
    const value = operand.position === "spread" ? evaluate(operand, "spread", ctx) : evaluateOccurrence(operand, ctx);
    if (isFailure(value)) return value;
    if (operand.position !== "spread") return { value };
    if (isItemBuffer(value) && value.leaf && operand.single === "boolean") {
      const held = presence(value);
      return isFailure(held) ? held.at(operand.path) : { value: held };
    }
    if (isItemBuffer(value)) return { list: value };
    const members = listMembers(value, ctx);
    if (isFailure(members)) return members.at(operand.path);
    return members ? { list: new ItemBuffer(members) } : { value };
  }
  function computeArithmetic(node, ctx) {
    const values = [];
    for (const operand of node.operands) {
      const spread = readSpread(operand, ctx);
      if (isFailure(spread)) return spread;
      const items = "list" in spread ? allItems(spread.list) : [spread.value];
      if (isFailure(items)) return items;
      for (const value of items) {
        const number = expectNumber(value, node.kind);
        if (isFailure(number)) return number.at(operand.path);
        values.push(number);
      }
    }
    switch (node.kind) {
      case "sum":
        return values.reduce((a2, b2) => a2 + b2, 0);
      case "mul":
        return values.reduce((a2, b2) => a2 * b2, 1);
      case "div":
        return (
          /** @type {number} */
          values[0] / /** @type {number} */
          values[1]
        );
    }
  }
  function computeLogic(node, ctx) {
    const [decider, decided] = decides(node.kind);
    let result = !decided;
    for (const operand of node.operands) {
      const spread = readSpread(operand, ctx);
      if (isFailure(spread)) return spread;
      const items = "list" in spread ? allItems(spread.list) : [spread.value];
      if (isFailure(items)) return items.at(operand.path);
      for (const item of items) {
        const value = expectBoolean2(item, node.kind);
        if (isFailure(value)) return value.at(operand.path);
        if (value === decider) result = decided;
      }
    }
    return result;
  }
  var OMIT = /* @__PURE__ */ Symbol("omit");
  function evaluatePayload(fields, ctx) {
    const data = {};
    for (const field of fields) {
      let value;
      try {
        value = payloadValue(field, ctx);
      } catch (e) {
        throw atPath(e, `${field.path}.value`, ctx);
      }
      if (isFailure(value)) return value;
      if (value !== OMIT) data[field.key] = value;
    }
    return data;
  }
  function payloadValue(field, ctx) {
    return payloadFrom(field, evaluateOccurrence(field.value, ctx), ctx);
  }
  function payloadFrom(field, value, ctx) {
    const test2 = (predicate, path) => {
      const held = testPredicate(predicate, forPredicate(value, predicate), ctx);
      return isFailure(held) ? held.at(path) : held;
    };
    if (field.when) {
      const held = test2(field.when, `${field.path}.when`);
      if (isFailure(held)) return held;
      if (held !== true) return OMIT;
    }
    if (field.buckets) {
      for (const bucket of field.buckets) {
        const held = test2(bucket.is, bucket.path);
        if (isFailure(held)) return held;
        if (held) return bucket.name;
      }
      return isFailure(value) ? value : OMIT;
    }
    if (isFailure(value)) return value;
    return payloadJson(value, `${field.path}.value`);
  }
  function payloadJson(value, path) {
    const items = isItemBuffer(value) ? allItems(value) : value;
    if (isFailure(items)) return items.at(path);
    try {
      const json = JSONstringify(items);
      return json === void 0 ? OMIT : JSONparse(json);
    } catch (e) {
      return thrownFailure(e).at(path);
    }
  }
  function* evaluateSteps(node, position, ctx) {
    if (!node.suspends) return evaluate(node, position, ctx);
    try {
      let result;
      switch (node.kind) {
        case "source":
          result = positioned(yield node.source.read(node.bodies, ctx), position);
          break;
        case "expr":
          result = node.operand.is ? yield* occurrenceSteps(node.operand, ctx) : yield* evaluateSteps(node.operand, position, ctx);
          break;
        case "using": {
          const value = yield* evaluateSteps(node.root, node.root.position, ctx);
          if (isFailure(value)) {
            result = value;
            break;
          }
          const operand = node.operand;
          result = ctx.bind(
            node.binds,
            value,
            () => operand.is ? evaluateOccurrence(operand, ctx) : evaluate(operand, position, ctx)
          );
          break;
        }
        case "if": {
          const test2 = yield* occurrenceSteps(node.test, ctx);
          if (isFailure(test2)) {
            result = test2;
            break;
          }
          const branch = test2 ? node.then : node.else;
          result = branch ? yield* resultSteps(branch, position, ctx) : void 0;
          break;
        }
        case "sequence": {
          const last2 = node.elements[node.elements.length - 1];
          for (const element of node.elements) {
            result = element === last2 ? yield* resultSteps(element, position, ctx) : yield* occurrenceSteps(element, ctx);
            if (isFailure(result)) break;
          }
          break;
        }
        case "define":
        case "fireEvent":
        case "breakageReportData":
        case "done":
          result = yield* actionSteps(node, ctx);
          break;
        default:
          throw new DetectionError(`'${node.kind}' can't suspend`);
      }
      if (isFailure(result)) return result.at(node.path);
      return checkType(result, position)?.at(node.path) ?? result;
    } catch (e) {
      throw atPath(e, node.path, ctx);
    }
  }
  function* occurrenceSteps(node, ctx) {
    if (!node.suspends) return evaluateOccurrence(node, ctx);
    return applyIs(node, yield* evaluateSteps(node, node.position, ctx), ctx);
  }
  function* resultSteps(node, position, ctx) {
    return position === "spread" && !node.is ? yield* evaluateSteps(node, "spread", ctx) : yield* occurrenceSteps(node, ctx);
  }
  function* actionSteps(node, ctx) {
    try {
      let failure;
      if (node.kind === "define") failure = applyDefine(node, yield* evaluateSteps(node.value, node.value.position, ctx), ctx);
      else if (node.kind === "done") failure = applyDone(yield* occurrenceSteps(node.value, ctx), ctx);
      else failure = applySend(node, node.data && (yield* payloadSteps(node.data, ctx)), ctx);
      ctx.outcomes[node.path] = failure ? "aborted" : "ran";
      return failure;
    } catch (e) {
      ctx.outcomes[node.path] = "error";
      throw e;
    }
  }
  function* payloadSteps(fields, ctx) {
    const data = {};
    for (const field of fields) {
      let value;
      try {
        value = payloadFrom(field, yield* occurrenceSteps(field.value, ctx), ctx);
      } catch (e) {
        throw atPath(e, `${field.path}.value`, ctx);
      }
      if (isFailure(value)) return value;
      if (value !== OMIT) data[field.key] = value;
    }
    return data;
  }

  // src/features/web-detection/evaluate/read-cache.js
  var _byNode;
  var ContextReadCache = class {
    constructor() {
      /** @type {Map<object, Map<string, unknown>>} */
      __privateAdd(this, _byNode, /* @__PURE__ */ new Map());
    }
    /**
     * @template T
     * @param {object} node
     * @param {string} key
     * @param {() => T} compute - a throw keeps nothing, so each reader throws in turn
     * @returns {T}
     */
    of(node, key, compute) {
      const values = getOrCreate(__privateGet(this, _byNode), node, newMap);
      if (values.has(key)) return (
        /** @type {T} */
        values.get(key)
      );
      const value = compute();
      values.set(key, value);
      return value;
    }
  };
  _byNode = new WeakMap();
  var treeOptions = (attributes) => ({ childList: true, characterData: true, subtree: true, attributes });
  var newSet = () => /* @__PURE__ */ new Set();
  var _byNode2, _attributeReads, _roots, _watcher, _observer, _timers, _maxAgeMs, _expiring, _expiry, _released;
  var FrameReadCache = class {
    /**
     * @param {Partial<Pick<typeof globalThis, 'MutationObserver' | 'MutationRecord' | 'Node' | 'setTimeout' | 'clearTimeout' | 'queueMicrotask'>>} global -
     * the global object to capture `MutationObserver`, the `MutationRecord` `type` getter,
     * `Node.prototype.getRootNode`, the `nodeType` getter and the timer functions from, before page scripts
     * can replace them. Without the `type` getter, every record drops every value. No observer is created
     * until a value is kept.
     */
    constructor(global) {
      /** @type {Map<object, Map<string, unknown>>} */
      __privateAdd(this, _byNode2, /* @__PURE__ */ new Map());
      /** @type {Map<object, Set<string>>} the keys of the values kept that depend on attributes, by node */
      __privateAdd(this, _attributeReads, /* @__PURE__ */ new Map());
      /** @type {Map<Node, boolean>} each root observed, with whether its attributes are */
      __privateAdd(this, _roots, /* @__PURE__ */ new Map());
      /** @type {Watcher | undefined} */
      __privateAdd(this, _watcher);
      /** @type {MutationObserver | undefined} created when the first value is kept */
      __privateAdd(this, _observer);
      /** @type {Timers} */
      __privateAdd(this, _timers);
      /** @type {number | null | undefined} the longest a value is kept, as `configure` sets it */
      __privateAdd(this, _maxAgeMs);
      /** whether the expiry of the values kept is scheduled */
      __privateAdd(this, _expiring, false);
      /** @type {ReturnType<typeof setTimeout> | undefined} the timer that drops the values kept */
      __privateAdd(this, _expiry);
      /** whether `release` was called, after which nothing is kept */
      __privateAdd(this, _released, false);
      const Observer = global.MutationObserver;
      const RecordPrototype = global.MutationRecord?.prototype;
      const recordType = RecordPrototype && getOwnPropertyDescriptor(RecordPrototype, "type")?.get;
      const NodePrototype2 = global.Node?.prototype;
      const getRootNode = NodePrototype2?.getRootNode;
      const nodeType = NodePrototype2 && getOwnPropertyDescriptor(NodePrototype2, "nodeType")?.get;
      if (typeof Observer === "function" && typeof getRootNode === "function" && typeof nodeType === "function") {
        const { observe, takeRecords, disconnect } = Observer.prototype;
        __privateSet(this, _watcher, { Observer, observe, takeRecords, disconnect, recordType, getRootNode, nodeType });
      }
      __privateSet(this, _timers, {
        setTimeout: global.setTimeout?.bind(global),
        clearTimeout: global.clearTimeout?.bind(global),
        queueMicrotask: global.queueMicrotask?.bind(global)
      });
    }
    /**
     * Set how long a value is kept at most: `0` until the end of the call stack, a number of ms, `null`
     * until the page changes, or `undefined` until the end of the call stack with no check for changes.
     * Without a `MutationObserver`, every value is kept as with `undefined`.
     *
     * @param {number | null | undefined} maxAgeMs
     */
    configure(maxAgeMs) {
      __privateSet(this, _maxAgeMs, __privateGet(this, _watcher) ? maxAgeMs : void 0);
    }
    /**
     * @template T
     * @param {object} node - a DOM node, whose tree is watched while the value is kept
     * @param {string} key
     * @param {() => T} compute - a throw keeps nothing, so each reader throws in turn
     * @param {boolean} readsAttributes - whether the value depends on attributes, so a change to one drops it
     * @returns {T}
     */
    of(node, key, compute, readsAttributes2) {
      this._dropIfChanged();
      const values = __privateGet(this, _byNode2).get(node);
      if (values?.has(key)) return (
        /** @type {T} */
        values.get(key)
      );
      const value = compute();
      if (this._keep(node, readsAttributes2)) {
        getOrCreate(__privateGet(this, _byNode2), node, newMap).set(key, value);
        if (readsAttributes2) getOrCreate(__privateGet(this, _attributeReads), node, newSet).add(key);
      }
      return value;
    }
    /**
     * Drop every value kept and keep nothing from now on, as no detector will read again.
     */
    release() {
      __privateSet(this, _released, true);
      this._clear();
    }
    /**
     * Drop the values kept when a watched tree changed since they were, including through a change whose
     * record the observer has not delivered yet.
     */
    _dropIfChanged() {
      const watcher = __privateGet(this, _watcher);
      if (!watcher || !__privateGet(this, _observer) || __privateGet(this, _roots).size === 0) return;
      this._onRecords(ReflectApply(watcher.takeRecords, __privateGet(this, _observer), []));
    }
    /**
     * Drop the values a batch of records can change: those that depend on attributes when every record is
     * an attribute change, and otherwise every value.
     *
     * @param {MutationRecord[]} records
     */
    _onRecords(records) {
      if (records.length === 0) return;
      const recordType = __privateGet(this, _watcher)?.recordType;
      if (!recordType) {
        this._clear();
        return;
      }
      for (let i = 0; i < records.length; i++) {
        if (ReflectApply(recordType, records[i], []) !== "attributes") {
          this._clear();
          return;
        }
      }
      this._dropAttributeReads();
    }
    /**
     * Drop the values that depend on attributes, and observe each root without its attributes, as no value
     * kept depends on them.
     */
    _dropAttributeReads() {
      for (const [node, keys] of __privateGet(this, _attributeReads)) {
        const values = __privateGet(this, _byNode2).get(node);
        if (!values) continue;
        for (const key of keys) values.delete(key);
        if (values.size === 0) __privateGet(this, _byNode2).delete(node);
      }
      __privateGet(this, _attributeReads).clear();
      const watcher = __privateGet(this, _watcher);
      const observer = __privateGet(this, _observer);
      if (!watcher || !observer) return;
      for (const [root, attributes] of __privateGet(this, _roots)) {
        if (!attributes) continue;
        ReflectApply(watcher.observe, observer, [root, treeOptions(false)]);
        __privateGet(this, _roots).set(root, false);
      }
    }
    /**
     * Watch the tree of `node` and schedule the expiry of the values kept, before a value read from it is
     * kept. A throw while watching keeps nothing.
     *
     * @param {object} node
     * @param {boolean} attributes
     * @returns {boolean} whether the value can be kept
     */
    _keep(node, attributes) {
      if (__privateGet(this, _released) || !this._watch(node, attributes)) return false;
      return this._scheduleExpiry();
    }
    /**
     * Observe the root of `node`, with its attributes when `attributes`, unless it is already. Only a
     * document or a fragment, such as a shadow root, is observed, since the page can't insert either into
     * another tree, and inserting a fragment's children gives a record in it.
     *
     * @param {object} node
     * @param {boolean} attributes
     * @returns {boolean} whether a value read from `node` can be kept: always with no check for changes,
     * and otherwise when its root is observed
     */
    _watch(node, attributes) {
      const watcher = __privateGet(this, _watcher);
      if (!watcher || __privateGet(this, _maxAgeMs) === void 0) return true;
      const root = (
        /** @type {Node} */
        ReflectApply(watcher.getRootNode, node, [])
      );
      const type = ReflectApply(watcher.nodeType, root, []);
      if (type !== 9 && type !== 11) return false;
      const observed = __privateGet(this, _roots).get(root);
      if (observed !== void 0 && (observed || !attributes)) return true;
      __privateGet(this, _observer) ?? __privateSet(this, _observer, new watcher.Observer((records) => this._onRecords(records)));
      ReflectApply(watcher.observe, __privateGet(this, _observer), [root, treeOptions(attributes)]);
      __privateGet(this, _roots).set(root, attributes);
      return true;
    }
    /**
     * Schedule the drop of the values kept, unless it is already: at the end of the call stack for a max
     * age of 0 or `undefined`, after the max age for another number, never for `null`.
     *
     * @returns {boolean} whether values can be kept, which needs the timer function for the max age
     */
    _scheduleExpiry() {
      if (__privateGet(this, _expiring)) return true;
      const maxAgeMs = __privateGet(this, _maxAgeMs);
      const { setTimeout: setTimeout2, queueMicrotask } = __privateGet(this, _timers);
      if (maxAgeMs === 0 || maxAgeMs === void 0) {
        if (!queueMicrotask) return false;
        queueMicrotask(() => this._clear());
      } else if (maxAgeMs !== null) {
        if (!setTimeout2) return false;
        __privateSet(this, _expiry, setTimeout2(() => this._clear(), maxAgeMs));
      }
      __privateSet(this, _expiring, true);
      return true;
    }
    /**
     * Drop every value kept and stop watching. Disconnecting discards the records not yet delivered.
     */
    _clear() {
      __privateGet(this, _byNode2).clear();
      __privateGet(this, _attributeReads).clear();
      __privateGet(this, _roots).clear();
      if (__privateGet(this, _watcher) && __privateGet(this, _observer)) ReflectApply(__privateGet(this, _watcher).disconnect, __privateGet(this, _observer), []);
      if (__privateGet(this, _expiry) !== void 0) __privateGet(this, _timers).clearTimeout?.(__privateGet(this, _expiry));
      __privateSet(this, _expiry, void 0);
      __privateSet(this, _expiring, false);
    }
  };
  _byNode2 = new WeakMap();
  _attributeReads = new WeakMap();
  _roots = new WeakMap();
  _watcher = new WeakMap();
  _observer = new WeakMap();
  _timers = new WeakMap();
  _maxAgeMs = new WeakMap();
  _expiring = new WeakMap();
  _expiry = new WeakMap();
  _released = new WeakMap();

  // src/features/web-detection/evaluate/context.js
  var NO_SINK = { fireEvent() {
  }, breakageReportData() {
  } };
  var EvaluationContext = class {
    /**
     * @param {Reader} reader
     * @param {Map<string, unknown>} [detectorNames] - the detector's names, which outlive the run
     * @param {PageReads} [reads] - the page reads shared with other runs
     * @param {ActionSink} [sink] - where `fireEvent` and `breakageReportData` send, as each runs
     * @param {RunArrival} [arrival] - what started the run, which `trigger` reads
     */
    constructor(reader, detectorNames = /* @__PURE__ */ new Map(), reads = new ContextReadCache(), sink = NO_SINK, arrival = void 0) {
      /** @type {Map<string, unknown>} the run names `define` has bound */
      __publicField(this, "runNames", /* @__PURE__ */ new Map());
      /** @type {Record<string, unknown>} scalar values bound, by name, for the debug notification */
      __publicField(this, "measured", {});
      /** @type {Record<string, ActionOutcome>} each action evaluated, by config path */
      __publicField(this, "outcomes", {});
      /** @type {{ path: string, message: string } | undefined} the innermost expression an error was thrown from */
      __publicField(this, "errorAt");
      /** @type {Map<ItemBinder, unknown>} the value each `using`, `where` and `field` is binding */
      __publicField(this, "frames", /* @__PURE__ */ new Map());
      /** whether a `done` action in the run held, so the detector is done at the end of the run */
      __publicField(this, "done", false);
      this.reader = reader;
      reader.beginRun();
      this.detectorNames = detectorNames;
      this.reads = reads;
      this.sink = sink;
      this.arrival = arrival;
    }
    /**
     * @param {Node} operand - a compiled operand of `eq` or a comparison, in value position. A selected
     * list gives its one item
     * @returns {unknown}
     */
    operand(operand) {
      const value = evaluate(operand, operand.position, this);
      return isItemBuffer(value) ? single(value) : value;
    }
    /**
     * @param {Node} expression - a compiled expression, read in the position it was compiled for
     * @returns {unknown}
     */
    read(expression) {
      return evaluate(expression, expression.position, this);
    }
    /**
     * @param {Node} expression - a compiled expression in boolean position, such as one in `where`
     * @returns {boolean | Failure} the boolean, with `is` the one its predicate gives
     */
    test(expression) {
      return (
        /** @type {boolean | Failure} */
        evaluateOccurrence(expression, this)
      );
    }
    /**
     * @param {Node} expression - a compiled `args` expression in value position
     * @returns {unknown} the value, with a selected list as a new array of its items, or a `Failure`
     */
    arg(expression) {
      const value = this.read(expression);
      if (!isItemBuffer(value)) return value;
      const items = allItems(value);
      if (isFailure(items)) return items;
      const array = [];
      for (let i = 0; i < items.length; i++) array.push(items[i]);
      return array;
    }
    /**
     * @param {unknown} value - a value read, such as an operand of `in`
     * @returns {unknown[] | Failure | undefined} the items of a list, or `undefined` for any other value
     */
    items(value) {
      const list = asList(value, this);
      return list && allItems(list);
    }
    /**
     * Run `fn` with `self` of a `using`, `where` or `field` bound to `value`. A binder no expression
     * inside reads `self` of binds nothing.
     *
     * @template T
     * @param {ItemBinder} binder
     * @param {unknown} value
     * @param {() => T} fn
     * @returns {T}
     */
    bind(binder, value, fn) {
      if (!binder.readsSelf) return fn();
      const bound = this.frames.has(binder);
      const previous = this.frames.get(binder);
      this.frames.set(binder, value);
      try {
        return fn();
      } finally {
        if (bound) this.frames.set(binder, previous);
        else this.frames.delete(binder);
      }
    }
  };

  // src/features/web-detection/evaluate/native-reader.js
  var _global, _holders, _keys, _nodePrototype, _records2, _pinned;
  var NativeReader = class {
    /**
     * @param {object} global - the global object to capture from
     * @param {Iterable<string>} [names] - every name config reads or calls
     * @param {Iterable<string>} [paths] - every path config reads from the global, up to the method it calls
     * @param {object} [nodePrototype] - the global's `Node.prototype`, which `isNode` tests against
     */
    constructor(global, names = [], paths = [], nodePrototype = NodePrototype) {
      /** @type {object} */
      __privateAdd(this, _global);
      /** @type {Map<object, Map<PropertyKey, CapturedRecord>>} each holder's records */
      __privateAdd(this, _holders, /* @__PURE__ */ new Map());
      /** @type {Set<PropertyKey>} every key captured */
      __privateAdd(this, _keys, /* @__PURE__ */ new Set([Symbol.iterator]));
      /** @type {object | undefined} */
      __privateAdd(this, _nodePrototype);
      /**
       * Per key, the record found walking up from a prototype, or `null` for none. A page can change a
       * prototype's chain between runs, so it is kept for one run.
       *
       * @type {Map<PropertyKey, Map<object, CapturedRecord | null>>}
       */
      __privateAdd(this, _records2, /* @__PURE__ */ new Map());
      /** @type {WeakMap<object, Map<string, unknown>>} values pinned on objects, which reads give in place of the property */
      __privateAdd(this, _pinned, /* @__PURE__ */ new WeakMap());
      __privateSet(this, _global, global);
      __privateSet(this, _nodePrototype, nodePrototype);
      this.capture(names, paths);
    }
    /**
     * Capture more names, and the holders more paths reach. A name already captured keeps its record,
     * and a getter or method a page replaced since construction is captured as it now stands. A path is
     * read through the getters already captured.
     *
     * @param {Iterable<PropertyKey>} keys
     * @param {Iterable<string>} [paths]
     */
    capture(keys, paths = []) {
      const added = [];
      for (const key of keys) {
        if (__privateGet(this, _keys).has(key)) continue;
        __privateGet(this, _keys).add(key);
        added.push(key);
      }
      if (added.length > 0) {
        this._addGlobal();
        __privateGet(this, _holders).forEach((records, holder) => captureOn(holder, records, added));
      }
      for (const path of paths) {
        this._addGlobal();
        this._reach(path);
      }
      __privateGet(this, _records2).clear();
    }
    /** Add the global object and its prototype chain as holders. */
    _addGlobal() {
      if (__privateGet(this, _holders).has(__privateGet(this, _global))) return;
      this._addHolder(__privateGet(this, _global));
      this._addChain(__privateGet(this, _global));
    }
    /**
     * Add the holders a path reaches, reading it from the global one name at a time through the
     * getters captured so far. A name that reads `null`, `undefined` or a failure ends it.
     *
     * @param {string} path
     */
    _reach(path) {
      const global = __privateGet(this, _global);
      let current = global;
      try {
        for (const [i, name] of path.split(".").entries()) {
          if (i === 0) {
            const value = tryOwnDescriptor(global, name)?.value;
            if (typeof value === "object" && value !== null && value !== global || typeof value === "function") {
              this._addHolder(value);
              const prototype = typeof value === "function" ? tryOwnDescriptor(value, "prototype")?.value : void 0;
              if ((typeof prototype === "object" || typeof prototype === "function") && prototype !== null) {
                this._addHolder(prototype);
                this._addChain(prototype);
              }
            }
          }
          current = this._peek(current, name);
          if (current === null || current === void 0 || isFailure(current)) return;
          this._addChain(current);
        }
      } catch {
      }
    }
    /**
     * Read one name of a path at capture: through its captured getter or value as `read` does, else a
     * data property on the target's chain. A getter nothing captured is not called.
     *
     * @param {unknown} target - any value but `null` and `undefined`
     * @param {string} name
     * @returns {unknown} the value, or a `Failure`
     */
    _peek(target, name) {
      if (this._captured(target, name)) return this.read(target, name);
      const found = this._find(target, name);
      return found && !isFailure(found) && "value" in found ? found.value : void 0;
    }
    /**
     * Add a holder, with the records of every key captured.
     *
     * @param {object} holder
     */
    _addHolder(holder) {
      if (__privateGet(this, _holders).has(holder)) return;
      const records = /* @__PURE__ */ new Map();
      __privateGet(this, _holders).set(holder, records);
      captureOn(holder, records, __privateGet(this, _keys));
      __privateGet(this, _records2).clear();
    }
    /**
     * Add each prototype on a value's chain as a holder. A chain whose prototype is a holder is already
     * added above it.
     *
     * @param {unknown} value - any value but `null` and `undefined`
     */
    _addChain(value) {
      for (let current = getPrototypeOf(value); current !== null && !__privateGet(this, _holders).has(current); current = getPrototypeOf(current)) {
        this._addHolder(current);
      }
    }
    /**
     * Pin a property's value on an object, so reads of it give this value: an event's `target` as it was
     * during dispatch, which the DOM sets to `null` after dispatch in a shadow tree.
     *
     * @param {object} target
     * @param {string} name
     * @param {unknown} value
     */
    pin(target, name, value) {
      let pinned = __privateGet(this, _pinned).get(target);
      if (!pinned) {
        pinned = /* @__PURE__ */ new Map();
        __privateGet(this, _pinned).set(target, pinned);
      }
      pinned.set(name, value);
    }
    /** Start a run: records found from a prototype are looked up again. */
    beginRun() {
      __privateGet(this, _records2).clear();
    }
    /**
     * The captured record for a key on the target's chain: on the target itself when it is a holder,
     * else the one found walking up from its prototype.
     *
     * @param {unknown} target - any value but `null` and `undefined`
     * @param {PropertyKey} key
     * @returns {CapturedRecord | undefined}
     */
    _captured(target, key) {
      if (typeof target === "object" || typeof target === "function") {
        const own = __privateGet(this, _holders).get(
          /** @type {object} */
          target
        )?.get(key);
        if (own) return own;
      }
      const from = getPrototypeOf(target);
      if (from === null) return void 0;
      const byPrototype = getOrCreate(__privateGet(this, _records2), key, newMap);
      let record = byPrototype.get(from);
      if (record === void 0) {
        record = null;
        for (let current = from; current !== null; current = getPrototypeOf(current)) {
          const found = __privateGet(this, _holders).get(current)?.get(key);
          if (found) {
            record = found;
            break;
          }
        }
        byPrototype.set(from, record);
      }
      return record ?? void 0;
    }
    /**
     * The descriptor a captured record gives the target: the record's own for a getter, and for a
     * method when `method` holds. For any other value, the first own property from the target up to the
     * holder takes its place, read by descriptor. A getter there gives a failure, uncalled.
     *
     * @param {unknown} target - any value but `null` and `undefined`
     * @param {PropertyKey} key
     * @param {CapturedRecord} record - the record `_captured` gives for the target
     * @param {boolean} method - whether a captured function value is used whatever the target defines
     * @returns {PropertyDescriptor | Failure}
     */
    _resolve(target, key, record, method) {
      const descriptor = record.descriptor;
      if (!("value" in descriptor) || method && typeof descriptor.value === "function") return descriptor;
      let current = target;
      while (current !== null && current !== record.holder) {
        const own = getOwnPropertyDescriptor(current, key);
        if (own) return "value" in own ? own : new Failure("PageAccessor");
        current = getPrototypeOf(current);
      }
      return descriptor;
    }
    /**
     * The descriptor a call uses for a key on the target's chain: from the captured record, else the
     * property as it stands.
     *
     * @param {unknown} target - any value but `null` and `undefined`
     * @param {PropertyKey} key
     * @returns {PropertyDescriptor | Failure | undefined}
     */
    _find(target, key) {
      const record = this._captured(target, key);
      if (record) return this._resolve(target, key, record, true);
      let current = typeof target === "object" || typeof target === "function" ? target : getPrototypeOf(target);
      while (current !== null && current !== void 0) {
        const descriptor = getOwnPropertyDescriptor(current, key);
        if (descriptor) return descriptor;
        current = getPrototypeOf(current);
      }
      return void 0;
    }
    /**
     * The data value for a key on the target's chain, as `_find` gives it: for a method, the function.
     *
     * @param {unknown} target - any value but `null` and `undefined`
     * @param {PropertyKey} key
     * @returns {unknown}
     */
    _method(target, key) {
      const found = this._find(target, key);
      return found && !isFailure(found) && "value" in found ? found.value : void 0;
    }
    /**
     * Read one property, as JS reads it: a name present nowhere, or an accessor with no getter, reads
     * `undefined`. A getter that throws fails, and so does a page's Proxy trap that throws. A page getter
     * in place of a captured value fails with `PageAccessor`.
     *
     * @param {unknown} target - any value but `null` and `undefined`
     * @param {string} name
     * @returns {unknown} the value, or a `Failure`
     */
    read(target, name) {
      try {
        if (typeof target === "object" && target !== null) {
          const pinned = __privateGet(this, _pinned).get(target);
          if (pinned?.has(name)) return pinned.get(name);
        }
        const record = this._captured(target, name);
        if (!record) {
          const start = typeof target === "object" || typeof target === "function" ? target : getPrototypeOf(target);
          return ReflectGet(
            /** @type {object} */
            start,
            name,
            target
          );
        }
        const descriptor = this._resolve(target, name, record, false);
        if (isFailure(descriptor)) return descriptor;
        if ("value" in descriptor) return descriptor.value;
        if (!descriptor.get) return void 0;
        return ReflectApply(descriptor.get, target, []);
      } catch (e) {
        return thrownFailure(e);
      }
    }
    /**
     * Call a method. A name whose value is not a function fails with `TypeError`, as the call throws in
     * JS. A method that throws fails, and so does a page's Proxy trap that throws.
     *
     * @param {unknown} target - any value but `null` and `undefined`
     * @param {string} name
     * @param {readonly unknown[]} args
     * @returns {unknown} the result, or a `Failure`
     */
    call(target, name, args) {
      try {
        const method = this._method(target, name);
        if (typeof method !== "function") return new Failure("TypeError");
        return ReflectApply(method, target, args);
      } catch (e) {
        return thrownFailure(e);
      }
    }
    /**
     * Whether a value is a DOM node: the global's `Node.prototype` is on its prototype chain. A page's
     * Proxy trap that throws fails.
     *
     * @param {unknown} target
     * @returns {boolean | Failure}
     */
    isNode(target) {
      try {
        return hasPrototype(target, __privateGet(this, _nodePrototype) ? [__privateGet(this, _nodePrototype)] : []);
      } catch (e) {
        return thrownFailure(e);
      }
    }
    /**
     * The iterator method of a value, when it has one. A page's Proxy trap that throws fails.
     *
     * @param {unknown} target
     * @returns {Function | undefined | Failure}
     */
    iteratorMethod(target) {
      if (target === null || target === void 0 || typeof target === "string") return void 0;
      try {
        const method = this._method(target, Symbol.iterator);
        return typeof method === "function" ? method : void 0;
      } catch (e) {
        return thrownFailure(e);
      }
    }
  };
  _global = new WeakMap();
  _holders = new WeakMap();
  _keys = new WeakMap();
  _nodePrototype = new WeakMap();
  _records2 = new WeakMap();
  _pinned = new WeakMap();
  function tryOwnDescriptor(target, key) {
    try {
      return getOwnPropertyDescriptor(target, key);
    } catch {
      return void 0;
    }
  }
  function captureOn(holder, records, keys) {
    const found = /* @__PURE__ */ new Map();
    try {
      for (const key of keys) {
        if (records.has(key)) continue;
        const descriptor = getOwnPropertyDescriptor(holder, key);
        if (descriptor) found.set(key, { holder, descriptor });
      }
    } catch {
      return;
    }
    found.forEach((record, key) => records.set(key, record));
  }
  function hasPrototype(target, prototypes) {
    if (prototypes.length === 0 || typeof target !== "object" || target === null) return false;
    for (let current = getPrototypeOf(target); current !== null; current = getPrototypeOf(current)) {
      if (prototypes.includes(current)) return true;
    }
    return false;
  }

  // src/features/web-detection/evaluate/run.js
  function createDetectorState() {
    return { names: /* @__PURE__ */ new Map(), done: false };
  }
  function runDetector(compiled, state, ctx) {
    if (compiled.actions.suspends) throw new DetectionError("a run that can suspend needs a scheduler to resume it");
    const run = { actions: ctx.outcomes };
    if (!runMatch(compiled, state, ctx, run)) return run;
    finishPart(compiled.actions, () => evaluateOccurrence(compiled.actions, ctx), ctx, run);
    if (ctx.done) state.done = true;
    return run;
  }
  function runMatch(compiled, state, ctx, run) {
    const match = compiled.match;
    if (!match) return true;
    const matched = finishPart(match, () => evaluateOccurrence(match, ctx), ctx, run);
    run.match = matched === true || matched === "aborted" || matched === "error" ? matched : false;
    if (run.match !== true) return false;
    state.done = true;
    return true;
  }
  function* runDetectorSteps(compiled, state, ctx) {
    const run = { actions: ctx.outcomes };
    if (!runMatch(compiled, state, ctx, run)) return run;
    let outcome;
    try {
      outcome = { value: yield* occurrenceSteps(compiled.actions, ctx) };
    } catch (e) {
      outcome = { error: e };
    }
    finishPart(
      compiled.actions,
      () => {
        if ("error" in outcome) throw outcome.error;
        return outcome.value;
      },
      ctx,
      run
    );
    if (ctx.done) state.done = true;
    return run;
  }
  function finishPart(node, evaluate2, ctx, run) {
    let path;
    let failure;
    try {
      const value = evaluate2();
      if (!isFailure(value)) return value;
      path = value.path ?? node.path;
      failure = "aborted";
      if (value.error) run.abortError = value.error;
    } catch (e) {
      path = ctx.errorAt?.path ?? node.path;
      failure = "error";
      run.error = thrownMessage(e);
    }
    run.failedAt = path;
    run.failure = failure;
    return failure;
  }
  function detectorNameScalars(state) {
    const values = {};
    for (const [name, value] of state.names) {
      if (isScalar(value)) values[name] = value;
    }
    return values;
  }

  // src/features/web-detection.js
  function readCacheMaxAgeMs(value) {
    if (value === null || typeof value === "number" && value >= 0 && value < Infinity) return value;
    return void 0;
  }
  var _detectors, _states, _compiled, _breakage, _autoDetectors, _timers2, _pending, _recorders, _observers, _readers, _waiters, _suspended, _registeredSettings, _detectorPerfEnabled, _dispatch, _dispatchArrival, _reader, _parsedSettings, _reads;
  var WebDetection = class extends ContentFeature {
    constructor() {
      super(...arguments);
      /** @type {Record<string, Record<string, DetectorConfig>>} */
      __privateAdd(this, _detectors, {});
      /** @type {Map<string, DetectorState>} each detector's state in the frame, by `groupName.detectorId` */
      __privateAdd(this, _states, /* @__PURE__ */ new Map());
      /** @type {Map<string, CompiledDetector | { error: string }>} each compiled detector, or its parse error, by `groupName.detectorId` */
      __privateAdd(this, _compiled, /* @__PURE__ */ new Map());
      /** each detector's breakage entry in the frame */
      __privateAdd(this, _breakage, new BreakageEntries());
      /** @type {Map<number, DetectorEntry[]>} the detectors the `auto` trigger runs at each interval */
      __privateAdd(this, _autoDetectors, /* @__PURE__ */ new Map());
      /** @type {Timer[]} the `auto` timers, and the runs arrivals scheduled with `delayMs` */
      __privateAdd(this, _timers2, []);
      /** @type {Map<string, PendingRun[]>} each detector's pending runs, by full detector ID, in the order they were scheduled */
      __privateAdd(this, _pending, /* @__PURE__ */ new Map());
      /** the recorders of the types detectors read, capturing their globals at construction */
      __privateAdd(this, _recorders, new Recorders(globalThis, { onEvent: (event) => this._pinTarget(event) }));
      /** @type {Map<Recorder, Observer[]>} the detectors observing each recorder */
      __privateAdd(this, _observers, /* @__PURE__ */ new Map());
      /** @type {Map<string, RecordedBody[]>} the `observed` bodies each detector reads, by full detector ID, while it isn't done */
      __privateAdd(this, _readers, /* @__PURE__ */ new Map());
      /** @type {Map<string, RecordedBody[]>} the `wait` bodies with no `target` of each detector, by full detector ID, while it isn't done */
      __privateAdd(this, _waiters, /* @__PURE__ */ new Map());
      /** @type {Map<string, SuspendableRun>} each detector's run that is suspended in a `wait`, by full detector ID */
      __privateAdd(this, _suspended, /* @__PURE__ */ new Map());
      /** @type {unknown} the feature settings the recorders were registered for */
      __privateAdd(this, _registeredSettings);
      __privateAdd(this, _detectorPerfEnabled, false);
      /** @type {DispatchInfo | undefined} the current dispatch, one call from the browser into the feature that runs detectors */
      __privateAdd(this, _dispatch);
      /** @type {Arrival | undefined} the recorder callback the current dispatch is for, given to each listener it calls */
      __privateAdd(this, _dispatchArrival);
      /** @type {NativeReader | undefined} */
      __privateAdd(this, _reader);
      /** @type {unknown} the feature settings object the detectors were parsed from */
      __privateAdd(this, _parsedSettings);
      /** the page reads every run shares while the page is unchanged, for as long as `readCacheMaxAgeMs` sets, capturing its globals at construction */
      __privateAdd(this, _reads, new FrameReadCache(globalThis));
      __publicField(this, "_exposedMethods", this._declareExposedMethods(["runDetectors", "getBreakageReportData"]));
    }
    /**
     * Parse the detectors when the injected config has them. `webDetection` loads before every feature
     * but `cookie`, so the reader captures native getters and methods before any feature or page script
     * replaces them. A parse that throws is left to `init`: the extension loads with its embedded config
     * and inits with the live one, which may parse, so the feature stays loaded rather than falling to
     * the load loop's catch.
     */
    load() {
      try {
        this._parseDetectors();
      } catch {
        __privateSet(this, _parsedSettings, void 0);
      }
    }
    /**
     * Parse the detectors unless `load` parsed these settings, then schedule their automatic runs
     */
    init() {
      __privateSet(this, _detectorPerfEnabled, hasOwnProperty.call(this.featureSettings ?? {}, "detectorPerf"));
      __privateGet(this, _reads).configure(readCacheMaxAgeMs(this.getFeatureSetting("readCacheMaxAgeMs")));
      this._parseDetectors();
      this._registerRecorders();
      this._scheduleAutoRunDetectors();
    }
    /**
     * Parse the detectors, compile those a trigger runs in the frame, and capture the names they read
     * from the holders their paths reach. Detectors that read no name or path capture nothing. Settings
     * already parsed are skipped. Settings that differ from those parsed at `load` replace them, and the
     * reader adds the names and paths it lacks.
     */
    _parseDetectors() {
      const settings = this._getFeatureSettings();
      if (settings === void 0 || settings === __privateGet(this, _parsedSettings)) return;
      __privateSet(this, _parsedSettings, settings);
      __privateSet(this, _detectors, parseDetectors(this.getFeatureSetting("detectors")));
      __privateGet(this, _compiled).clear();
      const names = /* @__PURE__ */ new Set();
      const paths = /* @__PURE__ */ new Set();
      for (const detector of this._eachDetector()) {
        if (!this._runsInFrame(detector.config)) continue;
        const compiled = this._compiledOf(detector);
        if ("error" in compiled) continue;
        compiled.names.forEach((name) => names.add(name));
        compiled.paths.forEach((path) => paths.add(path));
        if (compiled.recorded.length > 0 || compiled.on.length > 0) RECORDED_ITEM_PATHS.forEach((path) => paths.add(path));
      }
      if (names.size === 0 && paths.size === 0) return;
      if (__privateGet(this, _reader)) __privateGet(this, _reader).capture(names, paths);
      else __privateSet(this, _reader, new NativeReader(globalThis, names, paths));
    }
    /**
     * Whether a trigger runs the detector in this frame. The state, platform and site a trigger tests
     * are fixed for the frame, so a detector no trigger runs when the detectors are parsed is never compiled.
     *
     * @param {DetectorConfig} config
     * @returns {boolean}
     */
    _runsInFrame(config) {
      return this._shouldRunDetector(config, { trigger: "breakageReport" }) || this._shouldRunDetector(config, { trigger: "auto" }) || this._shouldRunDetector(config, { trigger: "observe" });
    }
    /**
     * Register a recorder for each type an `observed` or `trigger` body reads, or an `observe` trigger
     * names, in a detector a trigger runs in the frame, with the constructors and methods captured when
     * the feature was constructed. Registration is at `init`, as `load` runs on sites the feature is off
     * for. A `target` is evaluated once, here, with no run names in reach, and one that isn't an object
     * registers nothing. Settings that differ from those registered replace them.
     */
    _registerRecorders() {
      const settings = __privateGet(this, _parsedSettings);
      if (settings === void 0 || settings === __privateGet(this, _registeredSettings)) return;
      __privateSet(this, _registeredSettings, settings);
      __privateGet(this, _recorders).clear();
      __privateGet(this, _observers).clear();
      __privateGet(this, _readers).clear();
      __privateGet(this, _waiters).clear();
      const recording = [];
      let durationThreshold = Infinity;
      for (const detector of this._eachDetector()) {
        if (!this._runsInFrame(detector.config) || this._stateOf(detector.detectorId).done) continue;
        const compiled = this._compiledOf(detector);
        if ("error" in compiled || compiled.recorded.length === 0 && compiled.on.length === 0) continue;
        recording.push({ detector, compiled });
        for (const body of [...compiled.recorded.map(({ body: body2 }) => body2), ...compiled.on.map(({ body: body2 }) => body2)]) {
          if (body.kind === "entryType" && body.type === "event") {
            durationThreshold = Math.min(durationThreshold, body.durationThreshold ?? DEFAULT_EVENT_DURATION_THRESHOLD);
          }
        }
      }
      if (recording.length === 0) return;
      const threshold = durationThreshold === Infinity ? DEFAULT_EVENT_DURATION_THRESHOLD : durationThreshold;
      const ctx = new EvaluationContext(this._reader);
      const register = (body, create = true) => {
        const target = body.target === void 0 ? globalThis : ctx.read(body.target);
        body.recorder = isFailure(target) ? void 0 : __privateGet(this, _recorders).recorderFor(body, target, threshold, create);
        return body.recorder;
      };
      for (const { detector, compiled } of recording) {
        const reads = [];
        for (const { key, body } of compiled.recorded) {
          if (key !== "observed") continue;
          const recorder = register(body);
          if (!recorder) continue;
          recorder.bodies.add(body);
          reads.push(body);
        }
        if (reads.length > 0) __privateGet(this, _readers).set(detector.detectorId, reads);
        const waits = [];
        for (const { key, body } of compiled.recorded) {
          if (key !== "wait") continue;
          const recorder = register(body);
          if (!recorder) continue;
          recorder.waits.add(body);
          waits.push(body);
        }
        if (waits.length > 0) __privateGet(this, _waiters).set(detector.detectorId, waits);
        if (!this._shouldRunDetector(detector.config, { trigger: "observe" })) continue;
        for (const on of compiled.on) {
          const recorder = register(on.body);
          if (!recorder) continue;
          let observers = __privateGet(this, _observers).get(recorder);
          if (!observers) {
            const list = (
              /** @type {Observer[]} */
              []
            );
            observers = list;
            __privateGet(this, _observers).set(recorder, list);
            recorder.listeners.set(this, (arrival) => this._onArrival(arrival, list));
          }
          observers.push({ detector, on });
        }
      }
      for (const { compiled } of recording) {
        for (const { key, body } of compiled.recorded) if (key === "trigger") register(body, false);
      }
    }
    /**
     * Keep an event's `target` as it was during dispatch, for runs that read it later.
     *
     * @param {Event} event
     */
    _pinTarget(event) {
      const target = this._reader.read(event, "target");
      if (!isFailure(target)) this._reader.pin(event, "target", target);
    }
    /**
     * Schedule the runs an arrival starts: one per detector whose `on` body gives an item from it, unless
     * the detector has a pending run its `whenPending` skips or batches the arrival into. Runs with `sync`
     * happen now, in the listener. The others, at each `delayMs`, run together in one task, sharing its
     * read cache.
     *
     * @param {Arrival} arrival
     * @param {Observer[]} observers - the detectors observing the arrival's recorder
     */
    _onArrival(arrival, observers) {
      const now = [];
      const later = /* @__PURE__ */ new Map();
      for (const { detector, on } of observers) {
        if (this._stateOf(detector.detectorId).done || !this._givesItem(on.body, arrival)) continue;
        if (on.sync) now.push({ detector, whenBusy: on.whenBusy });
        else if (this._schedulesOwnRun(detector, on.whenPending, arrival))
          getOrCreate(later, on.delayMs, () => []).push({ detector, whenBusy: on.whenBusy });
      }
      const triggerInfo = { trigger: "observe", arrival };
      if (now.length > 0) {
        this._startArrivalDispatch(arrival, arrivalTrigger("arrival", arrival));
        this._runAll(now.map((due) => ({ ...due, triggerInfo })));
      }
      for (const [delayMs, detectors] of later) {
        const timer = {
          detectors: detectors.map(({ detector }) => detector),
          runs: [],
          timer: setTimeout(() => this._runPending(timer), delayMs)
        };
        for (const { detector, whenBusy } of detectors) timer.runs.push(this._pend(detector, arrival, whenBusy, timer));
        __privateGet(this, _timers2).push(timer);
      }
    }
    /**
     * Act on the detector's latest pending run as an arrival's `whenPending` sets: skip the arrival, add
     * it to the run, or cancel the run.
     *
     * @param {DetectorEntry} detector
     * @param {OnBody['whenPending']} whenPending
     * @param {Arrival} arrival
     * @returns {boolean} whether the arrival schedules a run of its own
     */
    _schedulesOwnRun(detector, whenPending, arrival) {
      const runs = __privateGet(this, _pending).get(detector.detectorId);
      const pending = runs?.[runs.length - 1];
      if (pending === void 0 || whenPending === "run") return true;
      if (whenPending === "skip") return false;
      if (whenPending === "batch") {
        if (pending.arrival.kind !== "batch") pending.arrival = { kind: "batch", parts: [pending.arrival] };
        pending.arrival.parts.push(arrival);
        return false;
      }
      this._cancelPending(pending);
      return true;
    }
    /**
     * Count a run as its detector's latest pending run.
     *
     * @param {DetectorEntry} detector
     * @param {RunArrival} arrival
     * @param {WhenBusy} whenBusy
     * @param {PendingRun['timer']} [timer] - the timer it's due at, or none for a run queued behind a suspended run
     * @returns {PendingRun}
     */
    _pend(detector, arrival, whenBusy, timer) {
      const run = { detector, arrival, whenBusy, ...timer && { timer } };
      getOrCreate(__privateGet(this, _pending), detector.detectorId, () => []).push(run);
      return run;
    }
    /**
     * Run the runs due at a timer, together in one task.
     *
     * @param {Timer & { runs: PendingRun[] }} timer
     */
    _runPending(timer) {
      __privateSet(this, _timers2, __privateGet(this, _timers2).filter((entry) => entry !== timer));
      for (const run of timer.runs) this._unpend(run);
      const first = timer.runs[0];
      this._runAll(
        timer.runs.map(({ detector, arrival, whenBusy }) => ({ detector, triggerInfo: { trigger: "observe", arrival }, whenBusy })),
        first ? arrivalTrigger("delay", first.arrival) : { via: "delay" }
      );
    }
    /**
     * Cancel a pending run: drop it from its timer, cancelling the timer once no other run is due at it,
     * or mark it so the queue it's in skips it.
     *
     * @param {PendingRun} run
     */
    _cancelPending(run) {
      this._unpend(run);
      const { timer } = run;
      if (!timer) {
        run.cancelled = true;
        return;
      }
      const i = timer.runs.indexOf(run);
      timer.runs.splice(i, 1);
      timer.detectors.splice(i, 1);
      if (timer.runs.length > 0) return;
      clearTimeout(timer.timer);
      __privateSet(this, _timers2, __privateGet(this, _timers2).filter((entry) => entry !== timer));
    }
    /**
     * Stop counting a run as its detector's pending run, once it's due or cancelled.
     *
     * @param {PendingRun} run
     */
    _unpend(run) {
      const runs = __privateGet(this, _pending).get(run.detector.detectorId);
      if (!runs) return;
      const remaining = runs.filter((r) => r !== run);
      if (remaining.length > 0) __privateGet(this, _pending).set(run.detector.detectorId, remaining);
      else __privateGet(this, _pending).delete(run.detector.detectorId);
    }
    /**
     * Whether an `on` body gives an item from an arrival: one at its `durationThreshold` that passes its
     * `where`. A `where` that fails or throws gives none.
     *
     * @param {RecordedBody} body
     * @param {Arrival} arrival
     * @returns {boolean}
     */
    _givesItem(body, arrival) {
      const items = arrival.items.filter((item) => passesThreshold(body, item));
      if (!body.where) return items.length > 0;
      try {
        const first = selectItems(items, { where: body.where }, new EvaluationContext(this._reader)).next();
        return !first.done && !isFailure(first.value);
      } catch {
        return false;
      }
    }
    /**
     * Stop reading and observing for a detector that's done: its `observed` bodies leave their logs, it
     * leaves the recorders it observes, and a recorder nothing reads or observes any more stops.
     *
     * @param {string} detectorId
     */
    _releaseDone(detectorId) {
      for (const body of __privateGet(this, _readers).get(detectorId) ?? []) {
        const recorder = body.recorder;
        if (!recorder) continue;
        recorder.bodies.delete(body);
        __privateGet(this, _recorders).releaseIfUnused(recorder);
      }
      __privateGet(this, _readers).delete(detectorId);
      for (const body of __privateGet(this, _waiters).get(detectorId) ?? []) {
        const recorder = body.recorder;
        if (!recorder) continue;
        recorder.waits.delete(body);
        __privateGet(this, _recorders).releaseIfUnused(recorder);
      }
      __privateGet(this, _waiters).delete(detectorId);
      for (const [recorder, observers] of __privateGet(this, _observers)) {
        const remaining = observers.filter(({ detector }) => detector.detectorId !== detectorId);
        if (remaining.length === observers.length) continue;
        observers.splice(0, observers.length, ...remaining);
        if (remaining.length > 0) continue;
        __privateGet(this, _observers).delete(recorder);
        recorder.listeners.delete(this);
        __privateGet(this, _recorders).releaseIfUnused(recorder);
      }
    }
    /**
     * The detector compiled, or its parse error. Each detector compiles once.
     *
     * @param {DetectorEntry} detector
     * @returns {CompiledDetector | { error: string }}
     */
    _compiledOf({ detectorId, config }) {
      return getOrCreate(__privateGet(this, _compiled), detectorId, () => this._compile(config));
    }
    /**
     * @param {DetectorConfig} config
     * @returns {CompiledDetector | { error: string }}
     */
    _compile(config) {
      return compileDetectorConfig(config, globalThis);
    }
    /**
     * Every configured detector, with its group and its full ID, `groupName.detectorId`.
     *
     * @returns {Generator<DetectorEntry>}
     */
    *_eachDetector() {
      for (const [groupName, group] of Object.entries(__privateGet(this, _detectors))) {
        for (const [detectorId, config] of Object.entries(group)) yield { groupName, detectorId: `${groupName}.${detectorId}`, config };
      }
    }
    /**
     * @returns {NativeReader}
     */
    get _reader() {
      __privateGet(this, _reader) ?? __privateSet(this, _reader, new NativeReader(globalThis));
      return __privateGet(this, _reader);
    }
    /**
     * @param {string} fullDetectorId
     * @returns {DetectorState}
     */
    _stateOf(fullDetectorId) {
      return getOrCreate(__privateGet(this, _states), fullDetectorId, createDetectorState);
    }
    /**
     * Run one detector, unless it is done. Its actions send events and write its breakage entry as each
     * runs, and the failure that ends the run is recorded in the entry. A detector that failed to parse
     * records `parse` instead of running.
     *
     * @param {DetectorEntry} detector
     * @param {TriggerInfo} triggerInfo
     * @param {PageReads} reads - the page reads the run shares
     */
    _runDetector(detector, triggerInfo, reads) {
      const { detectorId } = detector;
      const compiled = this._compiledOf(detector);
      const state = this._stateOf(detectorId);
      if (state.done) return;
      if ("error" in compiled) {
        __privateGet(this, _breakage).fail(detectorId, "parse", "error");
        return;
      }
      const events = [];
      const sink = {
        fireEvent: (type, data) => {
          events.push({ type, ...data && { data } });
          void this._executeFireEvent(type, data);
        },
        breakageReportData: (data) => __privateGet(this, _breakage).write(detectorId, data)
      };
      const ctx = new EvaluationContext(this._reader, state.names, reads, sink, arrivalOf(triggerInfo));
      if (!compiled.actions.suspends) {
        const result = this._timed(
          detector,
          () => runDetector(compiled, state, ctx),
          (r) => r.failure !== void 0,
          "start"
        );
        this._finishRun(detector, triggerInfo, result, ctx, events);
        return;
      }
      const run = { detector, triggerInfo, ctx, events, steps: runDetectorSteps(compiled, state, ctx), queue: [] };
      this._step(run, void 0, "start");
    }
    /**
     * Time a slice of a detector's run for `detectorPerf`, in the current dispatch.
     *
     * @template T
     * @param {DetectorEntry} detector
     * @param {() => T} fn
     * @param {(result: T) => boolean} isFailed
     * @param {SliceKind | ((result: T) => SliceKind)} slice
     * @returns {T}
     */
    _timed(detector, fn, isFailed, slice) {
      if (!__privateGet(this, _detectorPerfEnabled)) return fn();
      return timeDetector(this, detector.groupName, fn, detector.detectorId, isFailed, __privateGet(this, _dispatch), slice);
    }
    /**
     * Run a slice of a run that can suspend: up to its next `wait`, or its end.
     *
     * @param {SuspendableRun} run
     * @param {unknown} value - the value the run resumes with
     * @param {SliceKind} slice
     */
    _step(run, value, slice) {
      const step = this._timed(run.detector, () => run.steps.next(value), failedStep, slice);
      this._advance(run, step);
    }
    /**
     * Act on what a slice ended with: suspend the run in its `wait`, or finish it and run what queued
     * behind it.
     *
     * @param {SuspendableRun} run
     * @param {IteratorResult<unknown, DetectorRun>} step
     */
    _advance(run, step) {
      const { detectorId } = run.detector;
      if (!step.done) {
        __privateGet(this, _suspended).set(detectorId, run);
        this._wait(
          run,
          /** @type {WaitRequest} */
          step.value
        );
        return;
      }
      __privateGet(this, _suspended).delete(detectorId);
      this._finishRun(run.detector, run.triggerInfo, step.value, run.ctx, run.events);
      this._runQueued(run);
    }
    /**
     * Suspend a run in a `wait`: listen on the recorder its type registered, or on its `target`, until
     * an item passes its `where` or `timeoutMs` passes. A `target` that failed, or that can't be
     * observed or listened on, resumes the run with the failure.
     *
     * @param {SuspendableRun} run
     * @param {WaitRequest} request
     */
    _wait(run, { body, target }) {
      if (isFailure(target)) {
        this._step(run, target, "continue");
        return;
      }
      const onItems = (items, arrival) => this._onWaitItems(run, items, arrival);
      let stop;
      if (body.kind === "mutation") {
        stop = __privateGet(this, _recorders).observeMutations(target, body.mutation ?? {}, (records) => {
          const timeStamp = performanceNow();
          for (const record of records) this._reader.pin(record, "timeStamp", timeStamp);
          onItems(records);
        });
      } else if (body.target !== void 0) {
        stop = __privateGet(this, _recorders).listen(target, body.type, (event) => onItems([event]));
      } else if (body.recorder) {
        const recorder = body.recorder;
        recorder.listeners.set(run, (arrival) => onItems(arrival.items, arrival));
        stop = () => recorder.listeners.delete(run);
      }
      if (isFailure(stop)) {
        this._step(run, body.target ? stop.at(body.target.path) : stop, "continue");
        return;
      }
      run.waiting = body;
      const stops = stop ? [stop] : [];
      if (body.timeoutMs !== null) {
        const timer = setTimeout(() => this._onWaitTimeout(run), body.timeoutMs);
        stops.push(() => clearTimeout(timer));
      }
      run.stop = () => {
        run.stop = void 0;
        run.waiting = void 0;
        for (const stop2 of stops) stop2();
      };
    }
    /**
     * Test what arrived for a suspended run, in the task that recorded it, in the dispatch of the callback
     * that delivered it. The first item that passes the `wait`'s `where` resumes the run with it, or its
     * `field`, in the same slice. No item passing is a wait miss, which leaves the run suspended.
     *
     * @param {SuspendableRun} run
     * @param {unknown[]} items
     * @param {Arrival} [arrival] - the arrival a shared recorder's callback gives each of its listeners, or none for the `wait`'s own listener or observer
     */
    _onWaitItems(run, items, arrival) {
      const body = run.waiting;
      if (!run.stop || !body) return;
      this._startArrivalDispatch(arrival, bodyTrigger("arrival", body));
      this._resumeIn(run);
      const result = this._timed(
        run.detector,
        () => {
          const first = selectItems(
            items.filter((item) => passesThreshold(body, item)),
            body,
            run.ctx
          ).next();
          if (first.done) return { miss: true };
          run.stop?.();
          return { step: run.steps.next(first.value) };
        },
        (r) => r.step !== void 0 && failedStep(r.step),
        (r) => r.step ? "continue" : "miss"
      );
      if (result.step) this._advance(run, result.step);
    }
    /**
     * Resume a suspended run with `undefined` once its `wait`'s `timeoutMs` passes.
     *
     * @param {SuspendableRun} run
     */
    _onWaitTimeout(run) {
      const body = run.waiting;
      if (!run.stop || !body) return;
      run.stop();
      this._startDispatch(bodyTrigger("timeout", body));
      this._resumeIn(run);
      this._step(run, void 0, "continue");
    }
    /**
     * Prepare a run to resume in the current task: it looks up captured records again, as a run does
     * at its start.
     *
     * @param {SuspendableRun} run
     */
    _resumeIn(run) {
      run.ctx.reader.beginRun();
    }
    /**
     * Abandon a suspended run: it stops waiting, and the rest of it never evaluates. Its `define`s of
     * detector names and its `done`s before the wait stand.
     *
     * @param {SuspendableRun} run
     */
    _abandon(run) {
      run.stop?.();
      run.steps.return(
        /** @type {DetectorRun} */
        { actions: run.ctx.outcomes }
      );
      __privateGet(this, _suspended).delete(run.detector.detectorId);
      const state = this._stateOf(run.detector.detectorId);
      if (run.ctx.done) state.done = true;
      this._finishRun(run.detector, run.triggerInfo, { actions: run.ctx.outcomes }, run.ctx, run.events, true);
    }
    /**
     * Run what arrivals queued behind a run that ended, in order, unless the detector is done, in the
     * dispatch the run ended in. A queued run that suspends takes the rest of the queue.
     *
     * @param {SuspendableRun} run
     */
    _runQueued(run) {
      const { detectorId } = run.detector;
      const queue = run.queue;
      while (queue.length > 0) {
        if (this._stateOf(detectorId).done) return;
        const next = __privateGet(this, _suspended).get(detectorId);
        if (next) {
          next.queue.push(...queue);
          return;
        }
        const queued = (
          /** @type {TriggerInfo | PendingRun} */
          queue.shift()
        );
        if ("trigger" in queued) {
          this._runAll([{ detector: run.detector, triggerInfo: queued, whenBusy: "queue" }]);
          continue;
        }
        if (queued.cancelled) continue;
        this._unpend(queued);
        this._runAll([{ detector: run.detector, triggerInfo: { trigger: "observe", arrival: queued.arrival }, whenBusy: "queue" }]);
      }
    }
    /**
     * Record how a run ended: the failure that ended it in its breakage entry, the detector done, and
     * the debug notification.
     *
     * @param {DetectorEntry} detector
     * @param {TriggerInfo} triggerInfo
     * @param {DetectorRun} result
     * @param {EvaluationContext} ctx
     * @param {Array<{ type: string, data?: PayloadData }>} events
     * @param {boolean} [aborted] - whether an arrival abandoned it
     */
    _finishRun(detector, triggerInfo, result, ctx, events, aborted = false) {
      const { detectorId } = detector;
      const state = this._stateOf(detectorId);
      if (result.failedAt !== void 0 && result.failure !== void 0) __privateGet(this, _breakage).fail(detectorId, result.failedAt, result.failure);
      if (state.done) {
        this._finishDetector();
        this._releaseDone(detectorId);
      }
      if (this.isDebug && triggerInfo.trigger !== "breakageReport" && result.match !== false) {
        try {
          this.messaging?.notify("webDetectionAutoRun", {
            detectorId,
            timestamp: Date.now(),
            ...result.match !== void 0 && { match: result.match },
            actions: result.actions,
            ...result.failedAt && { failedAt: result.failedAt },
            names: detectorNameScalars(state),
            measured: ctx.measured,
            events,
            ...aborted && { aborted: true },
            ...result.abortError && { abortError: result.abortError },
            ...result.error && { error: result.error },
            ...ctx.errorAt && { errorAt: ctx.errorAt }
          });
        } catch {
        }
      }
    }
    /**
     * Schedule automatic detector execution based on configured intervals.
     */
    _scheduleAutoRunDetectors() {
      for (const detector of this._eachDetector()) {
        if (!this._shouldRunDetector(detector.config, { trigger: "auto" })) continue;
        for (const interval of detector.config.triggers.auto.when.intervalMs) {
          getOrCreate(__privateGet(this, _autoDetectors), interval, () => []).push(detector);
        }
      }
      for (const [interval, detectors] of __privateGet(this, _autoDetectors)) {
        const timer = setTimeout(() => this.runDetectors({ trigger: "auto", intervalMs: interval }), interval);
        __privateGet(this, _timers2).push({ timer, detectors });
      }
    }
    /**
     * Once a detector is done: cancel the timers it no longer needs, and drop the page reads once every
     * detector a trigger runs in the frame is done or failed to parse, as none will read the page again.
     */
    _finishDetector() {
      this._cancelFinishedTimers();
      for (const [detectorId, compiled] of __privateGet(this, _compiled)) {
        if (!("error" in compiled) && !__privateGet(this, _states).get(detectorId)?.done) return;
      }
      __privateGet(this, _reads).release();
    }
    /**
     * Cancel each pending timer whose detectors are all done, and stop tracking done detectors' pending runs.
     */
    _cancelFinishedTimers() {
      __privateSet(this, _timers2, __privateGet(this, _timers2).filter(({ timer, detectors }) => {
        if (!detectors.every(({ detectorId }) => __privateGet(this, _states).get(detectorId)?.done)) return true;
        clearTimeout(timer);
        return false;
      }));
      for (const detectorId of __privateGet(this, _pending).keys()) {
        if (__privateGet(this, _states).get(detectorId)?.done) __privateGet(this, _pending).delete(detectorId);
      }
    }
    /**
     * Fire a web event via webEvents.
     *
     * @param {string} type
     * @param {PayloadData} [data] - the `fireEvent` payload, when the action names one
     */
    async _executeFireEvent(type, data) {
      try {
        await this.callFeatureMethod("webEvents", "fireEvent", { type, ...data && { data } });
      } catch {
      }
    }
    /**
     * Check if a detector should be triggered.
     *
     * @param {DetectorConfig} config
     * @param {{ trigger: TriggerInfo['trigger'] }} triggerInfo
     * @returns {boolean}
     */
    _shouldRunDetector(config, { trigger }) {
      if (!this._isStateEnabled(config.state)) return false;
      const triggerSettings = config.triggers[trigger];
      if (!triggerSettings || !this._isStateEnabled(triggerSettings.state)) return false;
      if (!triggerSettings.runConditions) return true;
      try {
        return this._matchConditionalBlockOrArray(triggerSettings.runConditions);
      } catch {
        return false;
      }
    }
    /**
     * The detectors a trigger runs: for a breakage report, every detector its trigger enables; for an
     * `auto` timer, those scheduled at its interval. An arrival schedules its detectors itself.
     *
     * @param {{ trigger: 'breakageReport' } | { trigger: 'auto', intervalMs: number }} triggerInfo
     * @returns {Iterable<DetectorEntry>}
     */
    _detectorsFor(triggerInfo) {
      if (triggerInfo.trigger === "auto") return __privateGet(this, _autoDetectors).get(triggerInfo.intervalMs) ?? [];
      return [...this._eachDetector()].filter((detector) => this._shouldRunDetector(detector.config, triggerInfo));
    }
    /**
     * Start a dispatch for `detectorPerf`, with what started it. The runs timed until the next dispatch
     * starts are in it.
     *
     * @param {DispatchTrigger} trigger
     */
    _startDispatch(trigger) {
      __privateSet(this, _dispatch, { id: (__privateGet(this, _dispatch)?.id ?? 0) + 1, trigger });
      __privateSet(this, _dispatchArrival, void 0);
    }
    /**
     * Start a dispatch for a recorder's callback, unless an earlier listener the same callback called has
     * started it, so a callback that starts runs and tests suspended ones is one dispatch.
     *
     * @param {Arrival | undefined} arrival - the arrival the callback gives each listener, or none for a listener's own callback
     * @param {DispatchTrigger} trigger
     */
    _startArrivalDispatch(arrival, trigger) {
      if (arrival !== void 0 && arrival === __privateGet(this, _dispatchArrival)) return;
      this._startDispatch(trigger);
      __privateSet(this, _dispatchArrival, arrival);
    }
    /**
     * Run every detector the trigger runs that is not done, sharing the frame's page reads. A throw that
     * escapes a detector's run is recorded in its entry under `run`, and the other detectors still run.
     *
     * @param {{ trigger: 'breakageReport' } | { trigger: 'auto', intervalMs: number }} triggerInfo
     */
    runDetectors(triggerInfo) {
      this._runAll(
        [...this._detectorsFor(triggerInfo)].map((detector) => ({
          detector,
          triggerInfo,
          whenBusy: (
            /** @type {WhenBusy} */
            "queue"
          )
        })),
        { via: triggerInfo.trigger }
      );
    }
    /**
     * Run detectors that aren't done in one task, each with what triggered its run. A detector with a run
     * suspended in a `wait` queues a run behind it, abandons it, or skips, as `whenBusy` sets.
     *
     * @param {Iterable<{ detector: DetectorEntry, triggerInfo: TriggerInfo, whenBusy: WhenBusy }>} runs
     * @param {DispatchTrigger} [dispatch] - what started the runs' dispatch, when they start one for
     *   `detectorPerf`, or none to run them in the current one
     */
    _runAll(runs, dispatch) {
      if (dispatch) this._startDispatch(dispatch);
      for (const { detector, triggerInfo, whenBusy } of runs) {
        const busy = __privateGet(this, _suspended).get(detector.detectorId);
        if (busy) {
          if (whenBusy === "skip") continue;
          if (whenBusy === "queue") {
            busy.queue.push(triggerInfo.trigger === "observe" ? this._pend(detector, triggerInfo.arrival, whenBusy) : triggerInfo);
            continue;
          }
          this._abandon(busy);
        }
        try {
          this._runDetector(detector, triggerInfo, __privateGet(this, _reads));
        } catch (e) {
          __privateGet(this, _breakage).fail(detector.detectorId, "run", "error");
          if (this.isDebug) {
            this.log.error(`Error running detector ${detector.detectorId}:`, e);
          }
        }
      }
    }
    /**
     * The breakage entries of the detectors that have written one or recorded a failure, parse errors
     * included, by whichever trigger ran them.
     *
     * @returns {BreakageEntry[]}
     */
    getBreakageReportData() {
      const results = [];
      for (const { detectorId } of this._eachDetector()) {
        const entry = __privateGet(this, _breakage).entry(detectorId, __privateGet(this, _states).get(detectorId)?.done ?? false);
        if (entry) results.push(entry);
      }
      return results;
    }
  };
  _detectors = new WeakMap();
  _states = new WeakMap();
  _compiled = new WeakMap();
  _breakage = new WeakMap();
  _autoDetectors = new WeakMap();
  _timers2 = new WeakMap();
  _pending = new WeakMap();
  _recorders = new WeakMap();
  _observers = new WeakMap();
  _readers = new WeakMap();
  _waiters = new WeakMap();
  _suspended = new WeakMap();
  _registeredSettings = new WeakMap();
  _detectorPerfEnabled = new WeakMap();
  _dispatch = new WeakMap();
  _dispatchArrival = new WeakMap();
  _reader = new WeakMap();
  _parsedSettings = new WeakMap();
  _reads = new WeakMap();
  function arrivalOf(triggerInfo) {
    if (triggerInfo.trigger === "observe") return triggerInfo.arrival;
    return { kind: triggerInfo.trigger, items: [{ timeStamp: performanceNow() }] };
  }
  function arrivalTrigger(via, arrival) {
    const recorder = arrival.kind === "batch" ? arrival.parts[0]?.recorder : arrival.recorder;
    return recorder ? { via, [recorder.kind]: recorder.type } : { via };
  }
  function bodyTrigger(via, body) {
    return { via, [body.kind]: body.type === body.kind ? true : body.type };
  }
  function failedStep(step) {
    return step.done === true && step.value.failure !== void 0;
  }

  // src/features/web-detection-main-world.js
  var WebDetectionMainWorld = class extends WebDetection {
  };

  // src/features/web-compat.js
  function windowSizingFix() {
    if (window.outerHeight !== 0 && window.outerWidth !== 0) {
      return;
    }
    window.outerHeight = window.innerHeight;
    window.outerWidth = window.innerWidth;
  }
  var MSG_WEB_SHARE = "webShare";
  var MSG_PERMISSIONS_QUERY = "permissionsQuery";
  var MSG_SCREEN_LOCK = "screenLock";
  var MSG_SCREEN_UNLOCK = "screenUnlock";
  var MSG_DEVICE_ENUMERATION = "deviceEnumeration";
  var MSG_PASSKEY_USED = "passkeyUsed";
  var MSG_PASSKEY_FAILED = "passkeyFailed";
  var CREDENTIAL_TYPE_PUBLIC_KEY = "public-key";
  var PASSKEY_ERROR_OTHER = "Other";
  function canShare(data) {
    if (typeof data !== "object") return false;
    data = Object.assign({}, data);
    for (const key of ["url", "title", "text", "files"]) {
      if (data[key] === void 0 || data[key] === null) {
        delete data[key];
      }
    }
    if (!("url" in data) && !("title" in data) && !("text" in data)) return false;
    if ("files" in data) {
      if (!(Array.isArray(data.files) || data.files instanceof FileList)) return false;
      if (data.files.length > 0) return false;
    }
    if ("title" in data && typeof data.title !== "string") return false;
    if ("text" in data && typeof data.text !== "string") return false;
    if ("url" in data) {
      if (typeof data.url !== "string") return false;
      try {
        const url = new URL2(data.url, location.href);
        if (url.protocol !== "http:" && url.protocol !== "https:") return false;
      } catch (err) {
        return false;
      }
    }
    return true;
  }
  var _hasChangeListener;
  var PermissionStatus = class extends EventTarget {
    constructor(name, state) {
      super();
      __privateAdd(this, _hasChangeListener, false);
      this.name = name;
      this.state = state;
      this.onchange = null;
    }
    get hasChangeListener() {
      return __privateGet(this, _hasChangeListener);
    }
    addEventListener(type, callback, options) {
      if (type === "change") __privateSet(this, _hasChangeListener, true);
      super.addEventListener(type, callback, options);
    }
  };
  _hasChangeListener = new WeakMap();
  function cleanShareData(data) {
    const dataToSend = {};
    for (const key of ["title", "text", "url"]) {
      if (key in data) dataToSend[key] = data[key];
    }
    if ("url" in data) {
      dataToSend.url = new URL2(data.url, location.href).href;
    }
    if ("url" in dataToSend && "text" in dataToSend) {
      dataToSend.text = `${dataToSend.text} ${dataToSend.url}`;
      delete dataToSend.url;
    }
    if (!("url" in dataToSend) && !("text" in dataToSend)) {
      dataToSend.text = "";
    }
    return dataToSend;
  }
  var _activeShareRequest, _activeScreenLockRequest, _webNotifications, _permissionPollingTimer;
  var WebCompat = class extends ContentFeature {
    constructor() {
      super(...arguments);
      /** @type {Promise<{failure?: {name: string, message: string}}> | null} */
      __privateAdd(this, _activeShareRequest, null);
      /** @type {Promise<{failure?: {name: string, message: string}}> | null} */
      __privateAdd(this, _activeScreenLockRequest, null);
      /** @type {Map<string, object>} */
      __privateAdd(this, _webNotifications, /* @__PURE__ */ new Map());
      /** @type {ReturnType<typeof setTimeout> | undefined} */
      __privateAdd(this, _permissionPollingTimer);
      // Opt in to receive configuration updates from initial ping responses
      __publicField(this, "listenForConfigUpdates", true);
    }
    init() {
      if (this.getFeatureSettingEnabled("windowSizing")) {
        windowSizingFix();
      }
      if (this.getFeatureSettingEnabled("navigatorCredentials")) {
        this.navigatorCredentialsFix();
      }
      if (this.getFeatureSettingEnabled("passkeyDetection")) {
        this.passkeyDetectionFix();
      }
      if (this.getFeatureSettingEnabled("safariObject")) {
        this.safariObjectFix();
      }
      if (this.getFeatureSettingEnabled("messageHandlers")) {
        this.messageHandlersFix();
      }
      if (this.getFeatureSettingEnabled("notification")) {
        this.notificationFix();
      }
      if (this.getFeatureSettingEnabled("webNotifications")) {
        this.webNotificationsFix();
      }
      if (this.getFeatureSettingEnabled("permissions")) {
        const settings = this.getFeatureSetting("permissions");
        this.permissionsFix(settings);
      }
      if (this.getFeatureSettingEnabled("cleanIframeValue")) {
        this.cleanIframeValue();
      }
      if (this.getFeatureSettingEnabled("mediaSession")) {
        this.mediaSessionFix();
      }
      if (this.getFeatureSettingEnabled("presentation")) {
        this.presentationFix();
      }
      if (this.getFeatureSettingEnabled("webShare")) {
        this.shimWebShare();
      }
      if (this.getFeatureSettingEnabled("screenLock")) {
        this.screenLockFix();
      }
      if (this.getFeatureSettingEnabled("modifyLocalStorage")) {
        this.modifyLocalStorage();
      }
      if (this.getFeatureSettingEnabled("modifyCookies")) {
        this.modifyCookies();
      }
      if (this.getFeatureSettingEnabled("enumerateDevices")) {
        this.deviceEnumerationFix();
      }
      if (this.platform.name === "ios" && this.getFeatureSettingEnabled("fullscreenVideo", "enabled")) {
        this.fullscreenVideoFix();
      }
      if (this.getFeatureSettingEnabled("viewportWidthLegacy", "disabled")) {
        this.viewportWidthFix();
      }
    }
    /**
     * Handle user preference updates when merged during initialization.
     * Re-applies viewport fixes if viewport configuration has changed.
     * Used in the injectName='android-adsjs' instead of 'viewportWidthLegacy' from init.
     * @param {object} _updatedConfig - The configuration with merged user preferences
     */
    onUserPreferencesMerged(_updatedConfig) {
      if (this.getFeatureSettingEnabled("viewportWidth")) {
        this.viewportWidthFix();
      }
    }
    /**
     * Shim Web Share API in Android WebView
     * Note: Always verify API existence before shimming
     */
    shimWebShare() {
      if (typeof navigator.canShare === "function" || typeof navigator.share === "function") return;
      this.defineProperty(Navigator.prototype, "canShare", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: canShare
      });
      this.defineProperty(Navigator.prototype, "share", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: async (data) => {
          if (!canShare(data)) return Promise.reject(new TypeError("Invalid share data"));
          if (__privateGet(this, _activeShareRequest)) {
            return Promise.reject(new DOMException("Share already in progress", "InvalidStateError"));
          }
          if (!navigator.userActivation.isActive) {
            return Promise.reject(new DOMException("Share must be initiated by a user gesture", "InvalidStateError"));
          }
          const dataToSend = cleanShareData(data);
          __privateSet(this, _activeShareRequest, this.request(MSG_WEB_SHARE, dataToSend));
          let resp;
          try {
            resp = await __privateGet(this, _activeShareRequest);
          } catch (err) {
            throw new DOMException(err.message, "DataError");
          } finally {
            __privateSet(this, _activeShareRequest, null);
          }
          if (resp.failure) {
            switch (resp.failure.name) {
              case "AbortError":
              case "NotAllowedError":
              case "DataError":
                throw new DOMException(resp.failure.message, resp.failure.name);
              default:
                throw new DOMException(resp.failure.message, "DataError");
            }
          }
        }
      });
    }
    /**
     * Notification fix for adding missing API for Android WebView.
     */
    notificationFix() {
      if (window.Notification) {
        return;
      }
      const NotificationConstructor = function Notification() {
        throw new TypeError("Failed to construct 'Notification': Illegal constructor");
      };
      const wrappedNotification = wrapToString(
        NotificationConstructor,
        NotificationConstructor,
        "function Notification() { [native code] }"
      );
      this.defineProperty(window, "Notification", {
        value: wrappedNotification,
        writable: true,
        configurable: true,
        enumerable: false
      });
      this.defineProperty(window.Notification, "permission", {
        value: "denied",
        writable: false,
        configurable: true,
        enumerable: true
      });
      this.defineProperty(window.Notification, "maxActions", {
        get: () => 2,
        configurable: true,
        enumerable: true
      });
      const requestPermissionFunc = function requestPermission() {
        return Promise.resolve("denied");
      };
      const wrappedRequestPermission = wrapToString(
        requestPermissionFunc,
        requestPermissionFunc,
        "function requestPermission() { [native code] }"
      );
      this.defineProperty(window.Notification, "requestPermission", {
        value: wrappedRequestPermission,
        writable: true,
        configurable: true,
        enumerable: true
      });
    }
    /**
     * Web Notifications polyfill that communicates with native code for permission
     * management and notification display.
     */
    webNotificationsFix() {
      var _id;
      if (!globalThis.isSecureContext) {
        return;
      }
      const feature = this;
      const settings = this.getFeatureSetting("webNotifications") || {};
      const nativeEnabled = settings.nativeEnabled !== false;
      const nativeNotify = nativeEnabled ? (name, data) => feature.notify(name, data) : () => {
      };
      const nativeRequest = nativeEnabled ? (name, data) => feature.request(name, data) : () => Promise.resolve({ permission: "denied" });
      const nativeSubscribe = nativeEnabled ? (name, cb) => feature.subscribe(name, cb) : () => () => {
      };
      let permission = nativeEnabled ? "default" : "denied";
      class NotificationPolyfill {
        /**
         * @param {string} title
         * @param {NotificationOptions} [options]
         */
        constructor(title, options = {}) {
          /** @type {string} */
          __privateAdd(this, _id);
          /** @type {string} */
          __publicField(this, "title");
          /** @type {string} */
          __publicField(this, "body");
          /** @type {string} */
          __publicField(this, "icon");
          /** @type {string} */
          __publicField(this, "tag");
          /** @type {any} */
          __publicField(this, "data");
          // Event handlers
          /** @type {((this: Notification, ev: Event) => any) | null} */
          __publicField(this, "onclick", null);
          /** @type {((this: Notification, ev: Event) => any) | null} */
          __publicField(this, "onclose", null);
          /** @type {((this: Notification, ev: Event) => any) | null} */
          __publicField(this, "onerror", null);
          /** @type {((this: Notification, ev: Event) => any) | null} */
          __publicField(this, "onshow", null);
          __privateSet(this, _id, crypto.randomUUID());
          this.title = String(title);
          this.body = options.body ? String(options.body) : "";
          this.icon = options.icon ? String(options.icon) : "";
          this.tag = options.tag ? String(options.tag) : "";
          this.data = options.data;
          __privateGet(feature, _webNotifications).set(__privateGet(this, _id), this);
          nativeNotify("showNotification", {
            id: __privateGet(this, _id),
            title: this.title,
            body: this.body,
            icon: this.icon,
            tag: this.tag
          });
        }
        /**
         * @returns {'default' | 'denied' | 'granted'}
         */
        static get permission() {
          return permission;
        }
        /**
         * @param {NotificationPermissionCallback} [deprecatedCallback]
         * @returns {Promise<NotificationPermission>}
         */
        static async requestPermission(deprecatedCallback) {
          try {
            const result = await nativeRequest("requestPermission", {});
            const resultPermission = (
              /** @type {NotificationPermission} */
              result?.permission || "denied"
            );
            permission = resultPermission;
            if (deprecatedCallback) {
              deprecatedCallback(resultPermission);
            }
            return resultPermission;
          } catch (e) {
            permission = "denied";
            if (deprecatedCallback) {
              deprecatedCallback("denied");
            }
            return "denied";
          }
        }
        /**
         * @returns {number}
         */
        static get maxActions() {
          return 2;
        }
        close() {
          if (!__privateGet(feature, _webNotifications).has(__privateGet(this, _id))) {
            return;
          }
          nativeNotify("closeNotification", { id: __privateGet(this, _id) });
          __privateGet(feature, _webNotifications).delete(__privateGet(this, _id));
          if (typeof this.onclose === "function") {
            try {
              this.onclose(new Event("close"));
            } catch (e) {
            }
          }
        }
      }
      _id = new WeakMap();
      const wrappedNotification = wrapFunction(NotificationPolyfill, NotificationPolyfill);
      const wrappedRequestPermission = wrapToString(
        NotificationPolyfill.requestPermission.bind(NotificationPolyfill),
        NotificationPolyfill.requestPermission,
        "function requestPermission() { [native code] }"
      );
      nativeSubscribe("notificationEvent", (data) => {
        const notification = __privateGet(this, _webNotifications).get(data.id);
        if (!notification) return;
        const eventName = `on${data.event}`;
        if (typeof notification[eventName] === "function") {
          try {
            notification[eventName](new Event(data.event));
          } catch (e) {
          }
        }
        if (data.event === "close") {
          __privateGet(this, _webNotifications).delete(data.id);
        }
      });
      this.defineProperty(globalThis, "Notification", {
        value: wrappedNotification,
        writable: true,
        configurable: true,
        enumerable: false
      });
      this.defineProperty(globalThis.Notification, "permission", {
        get: () => permission,
        configurable: true,
        enumerable: true
      });
      this.defineProperty(globalThis.Notification, "maxActions", {
        get: () => 2,
        configurable: true,
        enumerable: true
      });
      this.defineProperty(globalThis.Notification, "requestPermission", {
        value: wrappedRequestPermission,
        writable: true,
        configurable: true,
        enumerable: true
      });
    }
    cleanIframeValue() {
      function cleanValueData(val) {
        const clone = Object.assign({}, val);
        const deleteKeys = ["iframeProto", "iframeData", "remap"];
        for (const key of deleteKeys) {
          if (key in clone) {
            delete clone[key];
          }
        }
        val.iframeData = clone;
        return val;
      }
      window.XMLHttpRequest.prototype.send = new Proxy(window.XMLHttpRequest.prototype.send, {
        apply(target, thisArg, args) {
          const body = args[0];
          const cleanKey = "bi_wvdp";
          if (body && typeof body === "string" && body.includes(cleanKey)) {
            const parts = body.split("&").map((part) => {
              return part.split("=");
            });
            if (parts.length > 0) {
              parts.forEach((part) => {
                if (part[0] === cleanKey) {
                  const val = JSON.parse(decodeURIComponent(part[1]));
                  part[1] = encodeURIComponent(JSON.stringify(cleanValueData(val)));
                }
              });
              args[0] = parts.map((part) => {
                return part.join("=");
              }).join("&");
            }
          }
          return Reflect.apply(target, thisArg, args);
        }
      });
    }
    /**
     * Handles permission query with native messaging support.
     * @param {Object} query - The permission query object
     * @param {Object} settings - The permission settings
     * @returns {Promise<PermissionStatus|null>} - Returns PermissionStatus if handled, null to fall through
     */
    async handlePermissionQuery(query, settings) {
      if (!query?.name || !settings?.supportedPermissions?.[query.name]?.native) {
        return null;
      }
      try {
        const permSetting = settings.supportedPermissions[query.name];
        const returnName = permSetting.name || query.name;
        const response = await this.messaging.request(MSG_PERMISSIONS_QUERY, query);
        const returnStatus = response.state || "prompt";
        return new PermissionStatus(returnName, returnStatus);
      } catch (err) {
        return null;
      }
    }
    /**
     * Polls native messaging once per second (up to 30s) to detect when a
     * permission was granted/denied by the user, so the PermissionStatus change
     * event can be dispatched.
     *
     * Since there is a performance impact with polling:
     * - Only one polling timer runs at a time.
     * - Ticks are skipped until a change listener is registered.
     * - Chained setTimeout used instead of setInterval, in case the permission
     *   query message response takes longer than one second, since otherwise a
     *   change event could be dispatched twice accidentally.
     *
     * @param {PermissionStatus} status
     * @param {Object} query
     */
    pollForPermissionChange(status, query) {
      if (__privateGet(this, _permissionPollingTimer)) {
        return;
      }
      let remaining = 30;
      const tick = async () => {
        let statusChanged = false;
        if (status.hasChangeListener || typeof status.onchange === "function") {
          try {
            const { state } = await this.messaging.request(MSG_PERMISSIONS_QUERY, query);
            if (state && state !== "prompt") {
              status.state = state;
              status.dispatchEvent(new Event("change"));
              if (typeof status.onchange === "function") {
                try {
                  status.onchange(new Event("change"));
                } catch (e) {
                }
              }
              statusChanged = true;
            }
          } catch {
          }
        }
        if (!statusChanged && remaining-- > 0) {
          __privateSet(this, _permissionPollingTimer, setTimeout(tick, 1e3));
        } else {
          __privateSet(this, _permissionPollingTimer, void 0);
        }
      };
      __privateSet(this, _permissionPollingTimer, setTimeout(tick, 1e3));
    }
    permissionsPresentFix(settings) {
      const originalQuery = window.navigator.permissions.query;
      if (typeof originalQuery !== "function") {
        return;
      }
      window.navigator.permissions.query = new Proxy(originalQuery, {
        apply: async (target, thisArg, args) => {
          this.addDebugFlag();
          const query = args[0];
          if (query?.name && settings?.supportedPermissions?.[query.name]?.native) {
            const result = await this.handlePermissionQuery(query, settings);
            if (result) {
              if (result.state === "prompt") {
                this.pollForPermissionChange(result, query);
              }
              return result;
            }
          }
          return Reflect.apply(target, thisArg, args);
        }
      });
    }
    /**
     * Adds missing permissions API for Android WebView.
     */
    permissionsFix(settings) {
      if (window.navigator.permissions) {
        if (this.getFeatureSettingEnabled("permissionsPresent")) {
          this.permissionsPresentFix(settings);
        }
        return;
      }
      const permissions = {};
      permissions.query = new Proxy(
        async (query) => {
          this.addDebugFlag();
          if (!query) {
            throw new TypeError("Failed to execute 'query' on 'Permissions': 1 argument required, but only 0 present.");
          }
          if (!query.name) {
            throw new TypeError(
              "Failed to execute 'query' on 'Permissions': Failed to read the 'name' property from 'PermissionDescriptor': Required member is undefined."
            );
          }
          if (!settings.supportedPermissions || !(query.name in settings.supportedPermissions)) {
            throw new TypeError(
              `Failed to execute 'query' on 'Permissions': Failed to read the 'name' property from 'PermissionDescriptor': The provided value '${query.name}' is not a valid enum value of type PermissionName.`
            );
          }
          const result = await this.handlePermissionQuery(query, settings);
          if (result) {
            return result;
          }
          const permSetting = settings.supportedPermissions[query.name];
          const returnName = permSetting.name || query.name;
          const returnStatus = settings.permissionResponse || "prompt";
          return Promise.resolve(new PermissionStatus(returnName, returnStatus));
        },
        {
          get(target, name) {
            return Reflect.get(target, name);
          }
        }
      );
      window.navigator.permissions = permissions;
    }
    /**
     * Fixes screen lock/unlock APIs for Android WebView.
     * Uses wrapProperty to match original property descriptors.
     */
    screenLockFix() {
      const validOrientations = [
        "any",
        "natural",
        "landscape",
        "portrait",
        "portrait-primary",
        "portrait-secondary",
        "landscape-primary",
        "landscape-secondary",
        "unsupported"
      ];
      this.wrapProperty(globalThis.ScreenOrientation.prototype, "lock", {
        value: async (requestedOrientation) => {
          if (!requestedOrientation) {
            return Promise.reject(
              new TypeError("Failed to execute 'lock' on 'ScreenOrientation': 1 argument required, but only 0 present.")
            );
          }
          if (!validOrientations.includes(requestedOrientation)) {
            return Promise.reject(
              new TypeError(
                `Failed to execute 'lock' on 'ScreenOrientation': The provided value '${requestedOrientation}' is not a valid enum value of type OrientationLockType.`
              )
            );
          }
          if (__privateGet(this, _activeScreenLockRequest)) {
            return Promise.reject(new DOMException("Screen lock already in progress", "AbortError"));
          }
          __privateSet(this, _activeScreenLockRequest, this.messaging.request(MSG_SCREEN_LOCK, { orientation: requestedOrientation }));
          let resp;
          try {
            resp = await __privateGet(this, _activeScreenLockRequest);
          } catch (err) {
            throw new DOMException(err.message, "DataError");
          } finally {
            __privateSet(this, _activeScreenLockRequest, null);
          }
          if (resp.failure) {
            switch (resp.failure.name) {
              case "TypeError":
                return Promise.reject(new TypeError(resp.failure.message));
              case "InvalidStateError":
                return Promise.reject(new DOMException(resp.failure.message, resp.failure.name));
              default:
                return Promise.reject(new DOMException(resp.failure.message, "DataError"));
            }
          }
          return Promise.resolve();
        }
      });
      this.wrapProperty(globalThis.ScreenOrientation.prototype, "unlock", {
        value: () => {
          void this.messaging.request(MSG_SCREEN_UNLOCK, {});
        }
      });
    }
    /**
     * Add missing navigator.credentials API
     */
    navigatorCredentialsFix() {
      try {
        if ("credentials" in navigator && "get" in navigator.credentials) {
          return;
        }
        const value = {
          get() {
            return Promise.reject(new Error());
          }
        };
        this.defineProperty(Navigator.prototype, "credentials", {
          value,
          configurable: true,
          enumerable: true,
          writable: true
        });
      } catch {
      }
    }
    /**
     * Detects usage of WebAuthn passkeys (`navigator.credentials.get`/`.create` called
     * with a `publicKey` option) and notifies the native layer, purely for pixelling
     * purposes. This never mediates, delays, or alters the credential ceremony itself:
     * the original method is always invoked with the original arguments and its return
     * value (a promise) is returned to the page completely unmodified. We only attach a
     * side-channel observer to that promise to detect a successful outcome.
     *
     * This is intentionally a much lighter touch than `AutofillPasskeys`
     * (autofill-passkeys.js), which fully mediates conditional requests to drive a
     * custom credential-picker UI. Here there is no UI to replace (the platform already
     * shows its own native passkey prompt), so we only need to observe, not intercept.
     */
    passkeyDetectionFix() {
      try {
        if (typeof CredentialsContainer === "undefined" || !navigator.credentials || !(navigator.credentials instanceof CredentialsContainer) || typeof navigator.credentials.get !== "function") {
          return;
        }
        const proto = CredentialsContainer.prototype;
        this.wrapPasskeyMethod(proto, "get");
        this.wrapPasskeyMethod(proto, "create");
      } catch {
      }
    }
    /**
     * Wraps a single CredentialsContainer method (`get` or `create`) so that WebAuthn
     * (`publicKey`) calls are observed without changing behaviour.
     * @param {object} proto
     * @param {'get'|'create'} methodName
     */
    wrapPasskeyMethod(proto, methodName) {
      const feature = this;
      this.wrapMethod(proto, methodName, function(originalFn, ...args) {
        const result = originalFn.apply(this, args);
        try {
          const options = args[0];
          if (options && typeof options === "object" && options.publicKey && result && typeof result.then === "function") {
            void feature.observePasskeyResult(result, methodName);
          }
        } catch {
        }
        return result;
      });
    }
    /**
     * Observes (without consuming or altering) the outcome of a passkey ceremony and
     * notifies native with `passkeyUsed` when it resolves with a public-key credential,
     * or `passkeyFailed` when it rejects. Runs as a fire-and-forget derived promise
     * chain - it never affects the promise/value returned to the page.
     * @param {Promise<Credential | null>} resultPromise
     * @param {'get'|'create'} type
     */
    async observePasskeyResult(resultPromise, type) {
      let credential;
      try {
        credential = await resultPromise;
      } catch (e) {
        const error = this.sanitizePasskeyErrorName(e);
        try {
          this.notify(MSG_PASSKEY_FAILED, { type, error });
        } catch {
        }
        return;
      }
      try {
        if (credential && credential.type === CREDENTIAL_TYPE_PUBLIC_KEY) {
          this.notify(MSG_PASSKEY_USED, { type });
        }
      } catch {
      }
    }
    /**
     * Reduces a rejected passkey ceremony error to a bounded, non-identifying name.
     * Only a known DOMException name is forwarded; anything else (including non-Error
     * rejections) becomes 'Other'. The error message is intentionally never used.
     * @param {unknown} error
     * @returns {import('../types/web-compat.js').PasskeyFailedParams['error']}
     */
    sanitizePasskeyErrorName(error) {
      try {
        const name = (
          /** @type {{ name?: unknown }} */
          error?.name
        );
        switch (name) {
          case "NotAllowedError":
          case "SecurityError":
          case "NotSupportedError":
          case "InvalidStateError":
          case "ConstraintError":
          case "AbortError":
          case "UnknownError":
          case "EncodingError":
          case "NotReadableError":
          case "TypeError":
            return name;
          default:
            return PASSKEY_ERROR_OTHER;
        }
      } catch {
        return PASSKEY_ERROR_OTHER;
      }
    }
    safariObjectFix() {
      try {
        if (window.safari) {
          return;
        }
        this.defineProperty(window, "safari", {
          value: {},
          writable: true,
          configurable: true,
          enumerable: true
        });
        this.defineProperty(window.safari, "pushNotification", {
          value: {},
          configurable: true,
          enumerable: true
        });
        this.defineProperty(window.safari.pushNotification, "toString", {
          value: () => {
            return "[object SafariRemoteNotification]";
          },
          configurable: true,
          enumerable: true
        });
        class SafariRemoteNotificationPermission {
          constructor() {
            this.deviceToken = null;
            this.permission = "denied";
          }
        }
        this.defineProperty(window.safari.pushNotification, "permission", {
          value: () => {
            return new SafariRemoteNotificationPermission();
          },
          configurable: true,
          enumerable: true
        });
        this.defineProperty(window.safari.pushNotification, "requestPermission", {
          value: (_name, _domain, _options, callback) => {
            if (typeof callback === "function") {
              callback(new SafariRemoteNotificationPermission());
              return;
            }
            const reason = "Invalid 'callback' value passed to safari.pushNotification.requestPermission(). Expected a function.";
            throw new Error(reason);
          },
          configurable: true,
          enumerable: true
        });
      } catch {
      }
    }
    mediaSessionFix() {
      try {
        if (window.navigator.mediaSession && this.injectName !== "integration") {
          return;
        }
        class MyMediaSession {
          constructor() {
            __publicField(this, "metadata", null);
            /** @type {MediaSession['playbackState']} */
            __publicField(this, "playbackState", "none");
          }
          setActionHandler() {
          }
          async setCameraActive() {
          }
          async setMicrophoneActive() {
          }
          setPositionState() {
          }
        }
        this.shimInterface("MediaSession", MyMediaSession, {
          disallowConstructor: true,
          allowConstructorCall: false,
          wrapToString: true
        });
        this.shimProperty(Navigator.prototype, "mediaSession", new MyMediaSession(), true);
        this.shimInterface(
          "MediaMetadata",
          class {
            constructor(metadata = {}) {
              this.title = metadata.title;
              this.artist = metadata.artist;
              this.album = metadata.album;
              this.artwork = metadata.artwork;
            }
          },
          {
            disallowConstructor: false,
            allowConstructorCall: false,
            wrapToString: true
          }
        );
      } catch {
      }
    }
    presentationFix() {
      try {
        if (window.navigator.presentation && this.injectName !== "integration") {
          return;
        }
        const MyPresentation = class {
          get defaultRequest() {
            return null;
          }
          get receiver() {
            return null;
          }
        };
        this.shimInterface("Presentation", MyPresentation, {
          disallowConstructor: true,
          allowConstructorCall: false,
          wrapToString: true
        });
        this.shimInterface(
          // @ts-expect-error Presentation API is still experimental, TS types are missing
          "PresentationAvailability",
          class {
            // class definition is empty because there's no way to get an instance of it anyways
          },
          {
            disallowConstructor: true,
            allowConstructorCall: false,
            wrapToString: true
          }
        );
        this.shimInterface(
          // @ts-expect-error Presentation API is still experimental, TS types are missing
          "PresentationRequest",
          class {
            // class definition is empty because there's no way to get an instance of it anyways
          },
          {
            disallowConstructor: true,
            allowConstructorCall: false,
            wrapToString: true
          }
        );
        this.shimProperty(Navigator.prototype, "presentation", new MyPresentation(), true);
      } catch {
      }
    }
    /**
     * Support for modifying localStorage entries
     */
    modifyLocalStorage() {
      const settings = this.getFeatureSetting("modifyLocalStorage");
      if (!settings || !settings.changes) return;
      settings.changes.forEach((change) => {
        if (change.action === "delete") {
          localStorage.removeItem(change.key);
        }
      });
    }
    /**
     * Support for modifying cookies
     */
    modifyCookies() {
      const settings = this.getFeatureSetting("modifyCookies");
      if (!settings || !settings.changes) return;
      settings.changes.forEach((change) => {
        if (change.action === "delete") {
          const pathValue = change.path ? `; path=${change.path}` : "";
          const domainValue = change.domain ? `; domain=${change.domain}` : "";
          document.cookie = `${change.key}=; expires=Thu, 01 Jan 1970 00:00:00 GMT${pathValue}${domainValue}`;
        }
      });
    }
    /**
     * Support for proxying `window.webkit.messageHandlers`
     */
    messageHandlersFix() {
      const settings = this.getFeatureSetting("messageHandlers");
      if (!globalThis.webkit?.messageHandlers) return;
      if (!settings) return;
      const proxy = new Proxy(globalThis.webkit.messageHandlers, {
        get(target, messageName, receiver) {
          const handlerName = String(messageName);
          if (settings.handlerStrategies.reflect.includes(handlerName)) {
            return Reflect.get(target, messageName, receiver);
          }
          if (settings.handlerStrategies.undefined.includes(handlerName)) {
            return void 0;
          }
          if (settings.handlerStrategies.polyfill.includes("*") || settings.handlerStrategies.polyfill.includes(handlerName)) {
            return {
              postMessage() {
                return Promise.resolve({});
              }
            };
          }
        }
      });
      globalThis.webkit = {
        ...globalThis.webkit,
        messageHandlers: proxy
      };
    }
    viewportWidthFix() {
      if (this._viewportWidthFixApplied) {
        return;
      }
      this._viewportWidthFixApplied = true;
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.viewportWidthFixInner());
      } else {
        this.viewportWidthFixInner();
      }
    }
    /**
     * create or update a viewport tag with the given content
     * @param {HTMLMetaElement|null} viewportTag
     * @param {string} forcedValue
     */
    forceViewportTag(viewportTag, forcedValue) {
      const viewportTagExists = Boolean(viewportTag);
      if (!viewportTag) {
        viewportTag = document.createElement("meta");
        viewportTag.setAttribute("name", "viewport");
      }
      viewportTag.setAttribute("content", forcedValue);
      if (!viewportTagExists) {
        document.head.appendChild(viewportTag);
      }
    }
    viewportWidthFixInner() {
      const viewportTags = document.querySelectorAll("meta[name=viewport i]");
      const viewportTag = viewportTags.length === 0 ? null : viewportTags[viewportTags.length - 1];
      const viewportContent = viewportTag?.getAttribute("content") || "";
      const viewportContentParts = viewportContent ? viewportContent.split(/,|;/) : [];
      const parsedViewportContent = viewportContentParts.map((part) => {
        const [key, value] = part.split("=").map((p) => p.trim().toLowerCase());
        return [key, value];
      });
      const { forcedDesktopValue, forcedMobileValue } = this.getFeatureSetting("viewportWidth");
      if (typeof forcedDesktopValue === "string" && this.desktopModeEnabled) {
        this.forceViewportTag(viewportTag, forcedDesktopValue);
        return;
      } else if (typeof forcedMobileValue === "string" && !this.desktopModeEnabled) {
        this.forceViewportTag(viewportTag, forcedMobileValue);
        return;
      }
      const forcedValues = {};
      if (this.forcedZoomEnabled) {
        forcedValues["initial-scale"] = 1;
        forcedValues["user-scalable"] = "yes";
        forcedValues["maximum-scale"] = 10;
      }
      if (this.getFeatureSettingEnabled("plainTextViewPort") && document.contentType === "text/plain") {
        forcedValues.width = "device-width";
        forcedValues["initial-scale"] = 1;
      } else if (!viewportTag || this.desktopModeEnabled) {
        forcedValues.width = screen.width >= 1280 ? 1280 : 980;
        forcedValues["initial-scale"] = (screen.width / forcedValues.width).toFixed(3);
        forcedValues["user-scalable"] = "yes";
        const minimumScalePart = parsedViewportContent.find(([key]) => key === "minimum-scale");
        if (minimumScalePart) {
          forcedValues["minimum-scale"] = 0;
        }
      } else {
        const widthPart = parsedViewportContent.find(([key]) => key === "width");
        const initialScalePart = parsedViewportContent.find(([key]) => key === "initial-scale");
        if (!widthPart && initialScalePart) {
          const parsedInitialScale = parseFloat(initialScalePart[1]);
          if (parsedInitialScale !== 1) {
            forcedValues.width = "device-width";
          }
        }
      }
      const newContent = [];
      Object.keys(forcedValues).forEach((key) => {
        newContent.push(`${key}=${forcedValues[key]}`);
      });
      if (newContent.length > 0) {
        parsedViewportContent.forEach(([key], idx) => {
          if (!(key in forcedValues)) {
            newContent.push(viewportContentParts[idx].trim());
          }
        });
        this.forceViewportTag(viewportTag, newContent.join(", "));
      }
    }
    /**
     * Defines a no-op `getCapabilities` shim on the given target (either an InputDeviceInfo
     * instance or a synthetic intermediate prototype). The shim is `wrapToString`-masked so
     * `Function.prototype.toString` looks native, and the descriptor matches native methods.
     * No-ops when `getCapabilities` is not exposed on InputDeviceInfo.prototype in this browser.
     * @param {object} target
     */
    defineSyntheticGetCapabilities(target) {
      if (typeof /** @type {any} */
      target.getCapabilities !== "function") return;
      const getCapabilities = function getCapabilities2() {
        return {};
      };
      this.defineProperty(target, "getCapabilities", {
        value: wrapToString(getCapabilities, getCapabilities, "function getCapabilities() { [native code] }"),
        writable: true,
        configurable: true,
        enumerable: true
      });
    }
    /**
     * Creates a valid MediaDeviceInfo or InputDeviceInfo object that passes instanceof checks
     * @param {'videoinput' | 'audioinput' | 'audiooutput'} kind - The device kind
     * @param {'syntheticPrototype' | 'instanceOwn'} [shimMode] - Where the synthetic shim
     *   for brand-checked InputDeviceInfo methods lives:
     *   - 'syntheticPrototype' (default): intermediate prototype between the instance and
     *     `InputDeviceInfo.prototype`. Hides shims from `hasOwnProperty` on the instance, at
     *     the cost of a one-level prototype-chain depth difference.
     *   - 'instanceOwn': preserve `InputDeviceInfo.prototype` as the direct prototype; place
     *     own masked shims on the instance.
     * @returns {MediaDeviceInfo | InputDeviceInfo}
     */
    createMediaDeviceInfo(kind, shimMode = "syntheticPrototype") {
      const isInputDevice = kind === "videoinput" || kind === "audioinput";
      let deviceInfo;
      if (isInputDevice && typeof InputDeviceInfo !== "undefined" && InputDeviceInfo.prototype) {
        if (shimMode === "instanceOwn") {
          deviceInfo = Object.create(InputDeviceInfo.prototype);
          this.defineSyntheticGetCapabilities(deviceInfo);
        } else {
          const syntheticInputDeviceInfoPrototype = Object.create(InputDeviceInfo.prototype);
          this.defineSyntheticGetCapabilities(syntheticInputDeviceInfoPrototype);
          deviceInfo = Object.create(syntheticInputDeviceInfoPrototype);
        }
      } else {
        deviceInfo = Object.create(MediaDeviceInfo.prototype);
      }
      Object.defineProperties(deviceInfo, {
        deviceId: {
          value: "default",
          writable: false,
          configurable: false,
          enumerable: true
        },
        kind: {
          value: kind,
          writable: false,
          configurable: false,
          enumerable: true
        },
        label: {
          value: "",
          writable: false,
          configurable: false,
          enumerable: true
        },
        groupId: {
          value: "default-group",
          writable: false,
          configurable: false,
          enumerable: true
        },
        toJSON: {
          value: function() {
            return {
              deviceId: this.deviceId,
              kind: this.kind,
              label: this.label,
              groupId: this.groupId
            };
          },
          writable: false,
          configurable: false,
          enumerable: true
        }
      });
      return deviceInfo;
    }
    /**
     * Fallback device list when the deviceEnumeration messaging request fails.
     * Mimics pre-permission enumerateDevices (unlabeled devices) without calling native.
     * Includes audiooutput so sites can still detect speaker/output capability.
     * @param {'syntheticPrototype' | 'instanceOwn'} shimMode
     * @returns {MediaDeviceInfo[]}
     */
    createEnumerateDevicesFallback(shimMode) {
      return [
        this.createMediaDeviceInfo("videoinput", shimMode),
        this.createMediaDeviceInfo("audioinput", shimMode),
        this.createMediaDeviceInfo("audiooutput", shimMode)
      ];
    }
    /**
     * Helper to wrap a promise with timeout
     * @param {Promise} promise - Promise to wrap
     * @param {number} timeoutMs - Timeout in milliseconds
     * @returns {Promise} Promise that rejects on timeout
     */
    withTimeout(promise, timeoutMs) {
      const timeout = new Promise((_resolve, reject) => setTimeout(() => reject(new Error("Request timeout")), timeoutMs));
      return Promise.race([promise, timeout]);
    }
    /**
     * Fixes device enumeration to handle permission prompts gracefully
     */
    deviceEnumerationFix() {
      if (!window.MediaDevices) {
        return;
      }
      const enumerateDevicesProxy = new DDGProxy(this, MediaDevices.prototype, "enumerateDevices", {
        /**
         * @param {MediaDevices['enumerateDevices']} target
         * @param {MediaDevices} thisArg
         * @param {Parameters<MediaDevices['enumerateDevices']>} args
         * @returns {Promise<MediaDeviceInfo[]>}
         */
        apply: async (target, thisArg, args) => {
          const settings = this.getFeatureSetting("enumerateDevices") || {};
          const timeoutEnabled = settings.timeoutEnabled !== false;
          const timeoutMs = settings.timeoutMs ?? 2e3;
          const shimMode = settings.shimMode === "instanceOwn" ? "instanceOwn" : "syntheticPrototype";
          try {
            const messagingPromise = this.messaging.request(MSG_DEVICE_ENUMERATION, {});
            const response = timeoutEnabled ? await this.withTimeout(messagingPromise, timeoutMs) : await messagingPromise;
            if (response.willPrompt) {
              const devices = [];
              if (response.videoInput) {
                devices.push(this.createMediaDeviceInfo("videoinput", shimMode));
              }
              if (response.audioInput) {
                devices.push(this.createMediaDeviceInfo("audioinput", shimMode));
              }
              if (response.audioOutput) {
                devices.push(this.createMediaDeviceInfo("audiooutput", shimMode));
              }
              return Promise.resolve(devices);
            } else {
              return DDGReflect.apply(target, thisArg, args);
            }
          } catch (_err) {
            return Promise.resolve(this.createEnumerateDevicesFallback(shimMode));
          }
        }
      });
      enumerateDevicesProxy.overload();
    }
    /**
     * Fullscreen video for WebKit views that don't expose the Fullscreen API but can still play a
     * <video> fullscreen through `webkitEnterFullscreen()` (e.g. iOS WKWebView without
     * `isElementFullscreenEnabled`). Formerly the iOS `fullscreenvideo.js` user script.
     *
     * iOS only, and on by default there; `fullscreenVideo: 'disabled'` turns it off.
     *
     * `document.fullscreenEnabled` becomes true and `element.requestFullscreen()` plays the first
     * <video> in the element (piercing shadow roots) fullscreen. By default the rest of the API sites
     * use after detecting it is shimmed too: `requestFullscreen()` returns a promise,
     * `document.exitFullscreen()` and `document.fullscreenElement` exist, and `fullscreenchange`
     * fires when the native player opens and closes. Without these, sites that detect the API and
     * then call `exitFullscreen()` or `.then()` on the request throw.
     *
     * `fullscreenVideo: { state: 'enabled', fullApi: 'disabled' }` falls back to exactly what the
     * old iOS script did: no exit/element/events, and `requestFullscreen()` returns a boolean.
     *
     * Does nothing if the Fullscreen API is already exposed, or on the iPhone mobile user agent:
     * mobile YouTube doesn't exit fullscreen correctly when `requestFullscreen` is overridden
     * (https://github.com/brave/brave-ios/pull/2002), and iPhone Safari doesn't expose the API there.
     */
    fullscreenVideoFix() {
      try {
        const videoProto = (
          /** @type {WebKitVideoElement | undefined} */
          globalThis.HTMLVideoElement?.prototype
        );
        if (!videoProto || typeof videoProto.webkitEnterFullscreen !== "function") {
          return;
        }
        const doc = (
          /** @type {any} */
          document
        );
        if (doc.fullscreenEnabled || doc.webkitFullscreenEnabled) {
          return;
        }
        const userAgent = navigator.userAgent;
        if (/mobile/i.test(userAgent) && !/ipad/i.test(userAgent)) {
          return;
        }
        const fullApi = (this.getFeatureSetting("fullscreenVideo")?.fullApi ?? "enabled") === "enabled";
        const findVideo = (root) => {
          if (root instanceof HTMLVideoElement) return (
            /** @type {WebKitVideoElement} */
            root
          );
          const direct = root.querySelector("video");
          if (direct) return (
            /** @type {WebKitVideoElement} */
            direct
          );
          for (const element of root.querySelectorAll("*")) {
            if (element.shadowRoot) {
              const found = findVideo(element.shadowRoot);
              if (found) return found;
            }
          }
          return null;
        };
        this.defineProperty(document, "fullscreenEnabled", {
          get: () => true,
          configurable: true,
          enumerable: true
        });
        if (!fullApi) {
          this.defineProperty(HTMLElement.prototype, "requestFullscreen", {
            /** @this {HTMLElement} */
            value: function requestFullscreen() {
              const video = findVideo(this);
              if (!video) return false;
              video.webkitEnterFullscreen();
              return true;
            },
            writable: true,
            configurable: true,
            enumerable: true
          });
          return;
        }
        let fullscreenElement = null;
        let fullscreenVideo = null;
        const watchedVideos = /* @__PURE__ */ new WeakSet();
        const dispatchChange = (element) => {
          const event = new Event("fullscreenchange", { bubbles: true, composed: true });
          (element.isConnected ? element : document).dispatchEvent(event);
        };
        const watchVideo = (video) => {
          if (watchedVideos.has(video)) return;
          watchedVideos.add(video);
          video.addEventListener("webkitbeginfullscreen", () => {
            if (fullscreenVideo === video && fullscreenElement) {
              dispatchChange(fullscreenElement);
            }
          });
          video.addEventListener("webkitendfullscreen", () => {
            if (fullscreenVideo !== video || !fullscreenElement) return;
            const element = fullscreenElement;
            fullscreenElement = null;
            fullscreenVideo = null;
            dispatchChange(element);
          });
        };
        const enterFullscreen = (element) => {
          const video = findVideo(element);
          if (!video) {
            return Promise.reject(new TypeError("Fullscreen request denied"));
          }
          watchVideo(video);
          const previous = { element: fullscreenElement, video: fullscreenVideo };
          fullscreenElement = element;
          fullscreenVideo = video;
          try {
            video.webkitEnterFullscreen();
          } catch (e) {
            fullscreenElement = previous.element;
            fullscreenVideo = previous.video;
            return Promise.reject(e);
          }
          return Promise.resolve();
        };
        this.defineProperty(HTMLElement.prototype, "requestFullscreen", {
          /** @this {HTMLElement} */
          value: function requestFullscreen() {
            return enterFullscreen(this);
          },
          writable: true,
          configurable: true,
          enumerable: true
        });
        if (!("exitFullscreen" in Document.prototype)) {
          this.defineProperty(Document.prototype, "exitFullscreen", {
            value: function exitFullscreen() {
              const video = fullscreenVideo;
              if (!video) {
                return Promise.reject(new TypeError("Not in fullscreen"));
              }
              try {
                video.webkitExitFullscreen();
              } catch (e) {
                return Promise.reject(e);
              }
              return Promise.resolve();
            },
            writable: true,
            configurable: true,
            enumerable: true
          });
        }
        if (!("fullscreenElement" in Document.prototype)) {
          this.defineProperty(Document.prototype, "fullscreenElement", {
            get: () => fullscreenElement,
            configurable: true,
            enumerable: true
          });
        }
      } catch {
      }
    }
  };
  _activeShareRequest = new WeakMap();
  _activeScreenLockRequest = new WeakMap();
  _webNotifications = new WeakMap();
  _permissionPollingTimer = new WeakMap();
  var web_compat_default = WebCompat;

  // src/features/duckplayer-native/constants.js
  var MSG_NAME_INITIAL_SETUP = "initialSetup";
  var MSG_NAME_CURRENT_TIMESTAMP = "onCurrentTimestamp";
  var MSG_NAME_MEDIA_CONTROL = "onMediaControl";
  var MSG_NAME_MUTE_AUDIO = "onMuteAudio";
  var MSG_NAME_YOUTUBE_ERROR = "onYoutubeError";
  var MSG_NAME_URL_CHANGE = "onUrlChanged";
  var MSG_NAME_FEATURE_READY = "onDuckPlayerFeatureReady";
  var MSG_NAME_SCRIPTS_READY = "onDuckPlayerScriptsReady";
  var MSG_NAME_DISMISS_OVERLAY = "didDismissOverlay";

  // src/features/duckplayer-native/messages.js
  var DuckPlayerNativeMessages = class {
    /**
     * @param {Messaging} messaging
     * @param {Environment} environment
     * @internal
     */
    constructor(messaging, environment) {
      this.messaging = messaging;
      this.environment = environment;
    }
    /**
     * @returns {Promise<import('../duck-player-native.js').InitialSettings>}
     */
    initialSetup() {
      return this.messaging.request(MSG_NAME_INITIAL_SETUP);
    }
    /**
     * Notifies with current timestamp as a string
     * @param {string} timestamp
     */
    notifyCurrentTimestamp(timestamp) {
      return this.messaging.notify(MSG_NAME_CURRENT_TIMESTAMP, { timestamp });
    }
    /**
     * Subscribe to media control events
     * @param {(mediaControlSettings: MediaControlSettings) => void} callback
     */
    subscribeToMediaControl(callback) {
      return this.messaging.subscribe(MSG_NAME_MEDIA_CONTROL, callback);
    }
    /**
     * Subscribe to mute audio events
     * @param {(muteSettings: MuteSettings) => void} callback
     */
    subscribeToMuteAudio(callback) {
      return this.messaging.subscribe(MSG_NAME_MUTE_AUDIO, callback);
    }
    /**
     * Subscribe to URL change events
     * @param {(urlSettings: UrlChangeSettings) => void} callback
     */
    subscribeToURLChange(callback) {
      return this.messaging.subscribe(MSG_NAME_URL_CHANGE, callback);
    }
    /**
     * Notifies browser of YouTube error
     * @param {YouTubeError} error
     */
    notifyYouTubeError(error) {
      this.messaging.notify(MSG_NAME_YOUTUBE_ERROR, { error });
    }
    /**
     * Notifies browser that the feature is ready
     */
    notifyFeatureIsReady() {
      this.messaging.notify(MSG_NAME_FEATURE_READY, {});
    }
    /**
     * Notifies browser that scripts are ready to be acalled
     */
    notifyScriptIsReady() {
      this.messaging.notify(MSG_NAME_SCRIPTS_READY, {});
    }
    /**
     * Notifies browser that the overlay was dismissed
     */
    notifyOverlayDismissed() {
      this.messaging.notify(MSG_NAME_DISMISS_OVERLAY, {});
    }
  };

  // src/features/duckplayer/util.js
  var SideEffects = class {
    /**
     * @param {object} params
     * @param {boolean} [params.debug]
     */
    constructor({ debug: debug2 = false } = {}) {
      /** @type {{fn: () => void, name: string}[]} */
      __publicField(this, "_cleanups", []);
      this.debug = debug2;
    }
    /**
     * Wrap a side-effecting operation for easier debugging
     * and teardown/release of resources
     * @param {string} name
     * @param {() => () => void} fn
     */
    add(name, fn) {
      try {
        if (this.debug) {
          console.log("\u2622\uFE0F", name);
        }
        const cleanup = fn();
        if (typeof cleanup === "function") {
          this._cleanups.push({ name, fn: cleanup });
        }
      } catch (e) {
        console.error("%s threw an error", name, e);
      }
    }
    /**
     * Remove elements, event listeners etc
     * @param {string} [name]
     */
    destroy(name) {
      const cleanups = name ? this._cleanups.filter((c) => c.name === name) : this._cleanups;
      for (const cleanup of cleanups) {
        if (typeof cleanup.fn === "function") {
          try {
            if (this.debug) {
              console.log("\u{1F5D1}\uFE0F", cleanup.name);
            }
            cleanup.fn();
          } catch (e) {
            console.error(`cleanup ${cleanup.name} threw`, e);
          }
        } else {
          throw new Error("invalid cleanup");
        }
      }
      if (name) {
        this._cleanups = this._cleanups.filter((c) => c.name !== name);
      } else {
        this._cleanups = [];
      }
    }
  };
  var _VideoParams = class _VideoParams {
    /**
     * @param {string} id - the YouTube video ID
     * @param {string|null|undefined} time - an optional time
     */
    constructor(id, time) {
      this.id = id;
      this.time = time;
    }
    /**
     * @returns {string}
     */
    toPrivatePlayerUrl() {
      const duckUrl = new URL(`duck://player/${this.id}`);
      if (this.time) {
        duckUrl.searchParams.set("t", this.time);
      }
      return duckUrl.href;
    }
    /**
     * Get the large thumbnail URL for the current video id
     *
     * @returns {string}
     */
    toLargeThumbnailUrl() {
      const url = new URL(`/vi/${this.id}/maxresdefault.jpg`, "https://i.ytimg.com");
      return url.href;
    }
    /**
     * Create a VideoParams instance from a href, only if it's on the watch page
     *
     * @param {string} href
     * @returns {VideoParams|null}
     */
    static forWatchPage(href) {
      let url;
      try {
        url = new URL(href);
      } catch (e) {
        return null;
      }
      if (!url.pathname.startsWith("/watch")) {
        return null;
      }
      return _VideoParams.fromHref(url.href);
    }
    /**
     * Convert a relative pathname into VideoParams
     *
     * @param {string} pathname
     * @returns {VideoParams|null}
     */
    static fromPathname(pathname) {
      let url;
      try {
        url = new URL(pathname, window.location.origin);
      } catch (e) {
        return null;
      }
      return _VideoParams.fromHref(url.href);
    }
    /**
     * Convert a href into valid video params. Those can then be converted into a private player
     * link when needed
     *
     * @param {string} href
     * @returns {VideoParams|null}
     */
    static fromHref(href) {
      let url;
      try {
        url = new URL(href);
      } catch (e) {
        return null;
      }
      let id = null;
      const vParam = url.searchParams.get("v");
      const tParam = url.searchParams.get("t");
      let time = null;
      if (vParam && _VideoParams.validVideoId.test(vParam)) {
        id = vParam;
      } else {
        return null;
      }
      if (tParam && _VideoParams.validTimestamp.test(tParam)) {
        time = tParam;
      }
      return new _VideoParams(id, time);
    }
  };
  __publicField(_VideoParams, "validVideoId", /^[a-zA-Z0-9-_]+$/);
  __publicField(_VideoParams, "validTimestamp", /^[0-9hms]+$/);
  var VideoParams = _VideoParams;
  var Logger = class {
    /**
     * @param {object} options
     * @param {string} options.id - Prefix added to log output
     * @param {() => boolean} options.shouldLog - Tells logger whether to output to console
     */
    constructor({ id, shouldLog }) {
      /** @type {string} */
      __publicField(this, "id");
      /** @type {() => boolean} */
      __publicField(this, "shouldLog");
      if (!id || !shouldLog) {
        throw new Error("Missing props in Logger");
      }
      this.shouldLog = shouldLog;
      this.id = id;
    }
    /** @param {unknown[]} args */
    error(...args) {
      this.output(console.error, args);
    }
    /** @param {unknown[]} args */
    info(...args) {
      this.output(console.info, args);
    }
    /** @param {unknown[]} args */
    log(...args) {
      this.output(console.log, args);
    }
    /** @param {unknown[]} args */
    warn(...args) {
      this.output(console.warn, args);
    }
    /**
     * @param {(...args: unknown[]) => void} handler
     * @param {unknown[]} args
     */
    output(handler, args) {
      if (this.shouldLog()) {
        handler(`${this.id.padEnd(20, " ")} |`, ...args);
      }
    }
  };

  // src/features/duckplayer-native/mute-audio.js
  function muteAudio(mute) {
    document.querySelectorAll("audio, video").forEach((media) => {
      media.muted = mute;
    });
  }

  // src/features/duckplayer-native/get-current-timestamp.js
  function getCurrentTimestamp(selector) {
    const video = (
      /** @type {HTMLVideoElement|null} */
      document.querySelector(selector)
    );
    return video?.currentTime || 0;
  }
  function pollTimestamp(interval = 300, callback, selectors) {
    if (!callback || !selectors) {
      console.error("Timestamp polling failed. No callback or selectors defined");
      return () => {
      };
    }
    const isShowingAd = () => {
      return selectors.adShowing && !!document.querySelector(selectors.adShowing);
    };
    const timestampPolling = setInterval(() => {
      if (isShowingAd()) return;
      const timestamp = getCurrentTimestamp(selectors.videoElement);
      callback(timestamp);
    }, interval);
    return () => {
      clearInterval(timestampPolling);
    };
  }

  // src/features/duckplayer-native/pause-video.js
  function stopVideoFromPlaying(videoSelector) {
    const int = setInterval(() => {
      const video = (
        /** @type {HTMLVideoElement} */
        document.querySelector(videoSelector)
      );
      if (video?.isConnected) {
        video.pause();
      }
    }, 10);
    return () => {
      clearInterval(int);
      const video = (
        /** @type {HTMLVideoElement} */
        document.querySelector(videoSelector)
      );
      if (video?.isConnected) {
        void video.play();
      }
    };
  }
  var MUTE_ELEMENTS_QUERY = "audio, video";
  function muteAllElements() {
    const int = setInterval(() => {
      const elements = Array.from(document.querySelectorAll(MUTE_ELEMENTS_QUERY));
      elements.forEach((element) => {
        if (element?.isConnected) {
          element.muted = true;
        }
      });
    }, 10);
    return () => {
      clearInterval(int);
      const elements = Array.from(document.querySelectorAll(MUTE_ELEMENTS_QUERY));
      elements.forEach((element) => {
        if (element?.isConnected) {
          element.muted = false;
        }
      });
    };
  }

  // src/features/duckplayer-native/overlays/thumbnail-overlay.css
  var thumbnail_overlay_default = `/* -- VIDEO PLAYER OVERLAY */
:host {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    z-index: 10000;
    --title-size: 16px;
    --title-line-height: 20px;
    --title-gap: 16px;
    --button-gap: 6px;
    --logo-size: 32px;
    --logo-gap: 8px;
    --gutter: 16px;
}
/* iphone 15 */
@media screen and (min-width: 390px) {
    :host {
        --title-size: 20px;
        --title-line-height: 25px;
        --button-gap: 16px;
        --logo-size: 40px;
        --logo-gap: 12px;
        --title-gap: 16px;
    }
}
/* iphone 15 Pro Max */
@media screen and (min-width: 430px) {
    :host {
        --title-size: 22px;
        --title-gap: 24px;
        --button-gap: 20px;
        --logo-gap: 16px;
    }
}
/* small landscape */
@media screen and (min-width: 568px) {
}
/* large landscape */
@media screen and (min-width: 844px) {
    :host {
        --title-gap: 30px;
        --button-gap: 24px;
        --logo-size: 48px;
    }
}


:host * {
    font-family: system, -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
}

:root *, :root *:after, :root *:before {
    box-sizing: border-box;
}

.ddg-video-player-overlay {
    width: 100%;
    height: 100%;
    padding-left: var(--gutter);
    padding-right: var(--gutter);

    @media screen and (min-width: 568px) {
        padding: 0;
    }
}

.bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    color: white;
    background: rgba(0, 0, 0, 0.6);
    background-position: center;
    text-align: center;
}

.logo {
    content: " ";
    position: absolute;
    display: block;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: transparent;
    background-image: url('data:image/svg+xml,<svg width="90" height="64" viewBox="0 0 90 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M88.119 9.88293C87.0841 6.01134 84.0348 2.96133 80.1625 1.92639C73.1438 0.0461578 44.9996 0.0461578 44.9996 0.0461578C44.9996 0.0461578 16.8562 0.0461578 9.83751 1.92639C5.96518 2.96133 2.91592 6.01134 1.88097 9.88293C0 16.9023 0 31.5456 0 31.5456C0 31.5456 0 46.1896 1.88097 53.2083C2.91592 57.0799 5.96518 60.1306 9.83751 61.1648C16.8562 63.0458 44.9996 63.0458 44.9996 63.0458C44.9996 63.0458 73.1438 63.0458 80.1625 61.1648C84.0348 60.1306 87.0841 57.0799 88.119 53.2083C90 46.1896 90 31.5456 90 31.5456C90 31.5456 90 16.9023 88.119 9.88293Z" fill="%23FF0000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M36.8184 45.3313L60.2688 31.792L36.8184 18.2512V45.3313Z" fill="%23FFFFFE"/></svg>');
    background-size: 90px 64px;
    background-position: center center;
    background-repeat: no-repeat;
}
`;

  // src/dom-utils.js
  function escapeXML(str) {
    const replacements = {
      "&": "&amp;",
      '"': "&quot;",
      "'": "&apos;",
      "<": "&lt;",
      ">": "&gt;"
    };
    return String(str).replace(/[&"'<>]/g, (m) => (
      /** @type {string} */
      replacements[m]
    ));
  }
  var Template = class _Template {
    /**
     * @param {readonly string[]} strings
     * @param {unknown[]} values
     */
    constructor(strings, values) {
      this.values = values;
      this.strings = strings;
    }
    /**
     * @param {unknown} value
     * @returns {string | Template}
     */
    potentiallyEscape(value) {
      if (typeof value === "object") {
        if (value instanceof Array) {
          return value.map((val) => this.potentiallyEscape(val)).join("");
        }
        if (value instanceof _Template) {
          return value;
        }
        throw new Error("Unknown object to escape");
      }
      return escapeXML(
        /** @type {string} */
        value
      );
    }
    toString() {
      const result = [];
      for (const [i, string] of this.strings.entries()) {
        result.push(string);
        if (i < this.values.length) {
          result.push(this.potentiallyEscape(this.values[i]));
        }
      }
      return result.join("");
    }
  };
  function html(strings, ...values) {
    return new Template(strings, values);
  }
  function createPolicy() {
    if (
      /** @type {any} */
      globalThis.trustedTypes
    ) {
      return (
        /** @type {any} */
        globalThis.trustedTypes?.createPolicy?.("ddg-default", { createHTML: (s) => s })
      );
    }
    return {
      createHTML: (s) => s
    };
  }

  // src/features/duckplayer/poster.js
  async function paintFirstUsablePoster(target, candidates, { signal, onResult } = {}) {
    const probes = candidates.map((candidate) => {
      const url = safePosterUrl(candidate.url);
      return url ? probe(url, candidate.verify, signal) : Promise.resolve(null);
    });
    for (const pending of probes) {
      const url = await pending;
      if (signal?.aborted) return;
      if (!url) continue;
      target.style.backgroundImage = `url("${url}")`;
      target.style.backgroundSize = "cover";
      return onResult?.(url);
    }
    if (!signal?.aborted) onResult?.(null);
  }
  async function probe(url, verify, signal) {
    if (verify && !await headIsOk(url, signal)) return null;
    if (!await imageLoads(url)) return null;
    return url;
  }
  async function headIsOk(url, signal) {
    try {
      return (await fetch(url, { method: "HEAD", signal })).ok;
    } catch {
      return false;
    }
  }
  function imageLoads(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }
  function safePosterUrl(url) {
    try {
      const parsed = new URL2(url, window.location.href);
      if (parsed.protocol !== "https:") return null;
      return parsed.href;
    } catch {
      return null;
    }
  }
  function appendImageAsBackground(parent, targetSelector, imageUrl) {
    const target = parent.querySelector(targetSelector);
    if (!(target instanceof HTMLElement)) {
      return console.warn("could not find child with selector", targetSelector, "from", parent);
    }
    void paintFirstUsablePoster(target, [{ url: imageUrl, verify: true }], {
      onResult: (paintedUrl) => {
        parent.dataset.thumbLoaded = String(Boolean(paintedUrl));
        if (paintedUrl) parent.dataset.thumbSrc = paintedUrl;
        else parent.dataset.error = String(true);
      }
    });
  }

  // src/features/duckplayer-native/overlays/thumbnail-overlay.js
  var _DDGVideoThumbnailOverlay = class _DDGVideoThumbnailOverlay extends HTMLElement {
    constructor() {
      super(...arguments);
      __publicField(this, "policy", createPolicy());
      /** @type {Logger} */
      __publicField(this, "logger");
      /** @type {boolean} */
      __publicField(this, "testMode", false);
      /** @type {HTMLElement} */
      __publicField(this, "container");
      /** @type {string} */
      __publicField(this, "href");
    }
    static register() {
      if (!customElementsGet(_DDGVideoThumbnailOverlay.CUSTOM_TAG_NAME)) {
        customElementsDefine(_DDGVideoThumbnailOverlay.CUSTOM_TAG_NAME, _DDGVideoThumbnailOverlay);
      }
    }
    connectedCallback() {
      this.createMarkupAndStyles();
    }
    createMarkupAndStyles() {
      const shadow = this.attachShadow({ mode: this.testMode ? "open" : "closed" });
      const style = document.createElement("style");
      style.innerText = thumbnail_overlay_default;
      const container = document.createElement("div");
      container.classList.add("wrapper");
      const content = this.render();
      container.innerHTML = this.policy.createHTML(content);
      shadow.append(style, container);
      this.container = container;
      const overlay = container.querySelector(".ddg-video-player-overlay");
      if (overlay) {
        overlay.addEventListener("click", () => {
          this.dispatchEvent(new Event(_DDGVideoThumbnailOverlay.OVERLAY_CLICKED));
        });
      }
      this.logger?.log("Created", _DDGVideoThumbnailOverlay.CUSTOM_TAG_NAME, "with container", container);
      this.appendThumbnail();
    }
    appendThumbnail() {
      const params = VideoParams.forWatchPage(this.href);
      const imageUrl = params?.toLargeThumbnailUrl();
      if (!imageUrl) {
        this.logger?.warn("Could not get thumbnail url for video id", params?.id);
        return;
      }
      if (this.testMode) {
        this.logger?.log("Appending thumbnail", imageUrl);
      }
      appendImageAsBackground(this.container, ".ddg-vpo-bg", imageUrl);
    }
    /**
     * @returns {string}
     */
    render() {
      return html`
            <div class="ddg-video-player-overlay">
                <div class="bg ddg-vpo-bg"></div>
                <div class="logo"></div>
            </div>
        `.toString();
    }
  };
  __publicField(_DDGVideoThumbnailOverlay, "CUSTOM_TAG_NAME", "ddg-video-thumbnail-overlay-mobile");
  __publicField(_DDGVideoThumbnailOverlay, "OVERLAY_CLICKED", "overlay-clicked");
  var DDGVideoThumbnailOverlay = _DDGVideoThumbnailOverlay;
  function showThumbnailOverlay(targetElement, environment, onClick) {
    const logger = new Logger({
      id: "THUMBNAIL_OVERLAY",
      shouldLog: () => environment.isTestMode()
    });
    DDGVideoThumbnailOverlay.register();
    const overlay = (
      /** @type {DDGVideoThumbnailOverlay} */
      document.createElement(DDGVideoThumbnailOverlay.CUSTOM_TAG_NAME)
    );
    overlay.logger = logger;
    overlay.testMode = environment.isTestMode();
    overlay.href = environment.getPlayerPageHref();
    if (onClick) {
      overlay.addEventListener(DDGVideoThumbnailOverlay.OVERLAY_CLICKED, onClick);
    }
    targetElement.appendChild(overlay);
    return () => {
      document.querySelector(DDGVideoThumbnailOverlay.CUSTOM_TAG_NAME)?.remove();
    };
  }

  // src/features/duckplayer-native/sub-features/duck-player-native-youtube.js
  var DuckPlayerNativeYoutube = class {
    /**
     * @param {object} options
     * @param {DuckPlayerNativeSelectors} options.selectors
     * @param {Environment} options.environment
     * @param {DuckPlayerNativeMessages} options.messages
     * @param {boolean} options.paused
     */
    constructor({ selectors, environment, messages, paused }) {
      this.environment = environment;
      this.messages = messages;
      this.selectors = selectors;
      this.paused = paused;
      this.sideEffects = new SideEffects({
        debug: environment.isTestMode()
      });
      this.logger = new Logger({
        id: "DUCK_PLAYER_NATIVE",
        shouldLog: () => this.environment.isTestMode()
      });
    }
    onInit() {
      this.sideEffects.add("subscribe to media control", () => {
        return this.messages.subscribeToMediaControl(({ pause }) => {
          this.mediaControlHandler(pause);
        });
      });
      this.sideEffects.add("subscribing to mute audio", () => {
        return this.messages.subscribeToMuteAudio(({ mute }) => {
          this.logger.log("Running mute audio handler. Mute:", mute);
          muteAudio(mute);
        });
      });
    }
    onLoad() {
      this.sideEffects.add("started polling current timestamp", () => {
        const handler = (timestamp) => {
          this.messages.notifyCurrentTimestamp(timestamp.toFixed(0));
        };
        return pollTimestamp(300, handler, this.selectors);
      });
      if (this.paused) {
        this.mediaControlHandler(!!this.paused);
      }
    }
    /**
     * @param {boolean} pause
     */
    mediaControlHandler(pause) {
      this.logger.log("Running media control handler. Pause:", pause);
      const videoElement = this.selectors?.videoElement;
      const videoElementContainer = this.selectors?.videoElementContainer;
      if (!videoElementContainer || !videoElement) {
        this.logger.warn("Missing media control selectors in config");
        return;
      }
      const targetElement = document.querySelector(videoElementContainer);
      if (targetElement) {
        if (this.paused === pause) return;
        this.paused = pause;
        if (pause) {
          this.sideEffects.add("stopping video from playing", () => stopVideoFromPlaying(videoElement));
          this.sideEffects.add("muting all elements", () => muteAllElements());
          this.sideEffects.add("appending thumbnail", () => {
            const clickHandler = () => {
              this.messages.notifyOverlayDismissed();
              this.mediaControlHandler(false);
            };
            return showThumbnailOverlay(
              /** @type {HTMLElement} */
              targetElement,
              this.environment,
              clickHandler
            );
          });
        } else {
          this.sideEffects.destroy("stopping video from playing");
          this.sideEffects.destroy("muting all elements");
          this.sideEffects.destroy("appending thumbnail");
        }
      }
    }
    destroy() {
      this.sideEffects.destroy();
    }
  };

  // src/features/duckplayer-native/custom-error/custom-error.css
  var custom_error_default = `/* -- VIDEO PLAYER OVERLAY */
:host {
    --title-size: 16px;
    --title-line-height: 20px;
    --title-gap: 16px;
    --button-gap: 6px;
    --padding: 4px;
    --logo-size: 32px;
    --logo-gap: 8px;
    --gutter: 16px;
    --background-color: black;
    --background-color-alt: #2f2f2f;

    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    z-index: 1000;
    height: 100vh;
}
/* iphone 15 */
@media screen and (min-width: 390px) {
    :host {
        --title-size: 20px;
        --title-line-height: 25px;
        --button-gap: 16px;
        --logo-size: 40px;
        --logo-gap: 12px;
        --title-gap: 16px;
    }
}
/* iphone 15 Pro Max */
@media screen and (min-width: 430px) {
    :host {
        --title-size: 22px;
        --title-gap: 24px;
        --button-gap: 20px;
        --logo-gap: 16px;
    }
}
/* small landscape */
@media screen and (min-width: 568px) {
}
/* large landscape */
@media screen and (min-width: 844px) {
    :host {
        --title-gap: 30px;
        --button-gap: 24px;
        --logo-size: 48px;
    }
}


:host * {
    font-family: system, -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
}

:root *, :root *:after, :root *:before {
    box-sizing: border-box;
}

.wrapper {
    align-items: center;
    background-color: var(--background-color);
    display: flex;
    height: 100%;
    justify-content: center;
    padding: var(--padding);
}

.error {
    align-items: center;
    display: grid;
    justify-items: center;
}

.error.mobile {
    border-radius: var(--inner-radius);
    overflow: auto;

    /* Prevents automatic text resizing */
    text-size-adjust: 100%;
    -webkit-text-size-adjust: 100%;

    @media screen and (min-width: 600px) and (min-height: 600px) {
        aspect-ratio: 16 / 9;
    }
}

.error.framed {
    padding: 4px;
    border: 4px solid var(--background-color-alt);
    border-radius: 16px;
}

.container {
    background: var(--background-color);
    column-gap: 24px;
    display: flex;
    flex-flow: row;
    margin: 0;
    max-width: 680px;
    padding: 0 40px;
    row-gap: 4px;
}

.mobile .container {
    flex-flow: column;
    padding: 0 24px;

    @media screen and (min-height: 320px) {
        margin: 16px 0;
    }

    @media screen and (min-width: 375px) and (min-height: 400px) {
        margin: 36px 0;
    }
}

.content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 16px 0;

    @media screen and (min-width: 600px) {
        margin: 24px 0;
    }
}


.icon {
    align-self: center;
    display: flex;
    justify-content: center;

    &::before {
        content: ' ';
        display: block;
        background-image: url("data:image/svg+xml,%3Csvg fill='none' viewBox='0 0 96 96' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='red' d='M47.5 70.802c1.945 0 3.484-1.588 3.841-3.5C53.076 58.022 61.218 51 71 51h4.96c2.225 0 4.04-1.774 4.04-4 0-.026-.007-9.022-1.338-14.004a8.02 8.02 0 0 0-5.659-5.658C68.014 26 48 26 48 26s-20.015 0-25.004 1.338a8.01 8.01 0 0 0-5.658 5.658C16 37.986 16 48.401 16 48.401s0 10.416 1.338 15.405a8.01 8.01 0 0 0 5.658 5.658c4.99 1.338 24.504 1.338 24.504 1.338'/%3E%3Cpath fill='%23fff' d='m41.594 58 16.627-9.598-16.627-9.599z'/%3E%3Cpath fill='%23EB102D' d='M87 71c0 8.837-7.163 16-16 16s-16-7.163-16-16 7.163-16 16-16 16 7.163 16 16'/%3E%3Cpath fill='%23fff' d='M73 77.8a2 2 0 1 1-4 0 2 2 0 0 1 4 0m-2.039-4.4c-.706 0-1.334-.49-1.412-1.12l-.942-8.75c-.079-.7.55-1.33 1.412-1.33h1.962c.785 0 1.492.63 1.413 1.33l-.942 8.75c-.157.63-.784 1.12-1.49 1.12Z'/%3E%3Cpath fill='%23CCC' d='M92.501 59c.298 0 .595.12.823.354.454.468.454 1.23 0 1.698l-2.333 2.4a1.145 1.145 0 0 1-1.65 0 1.227 1.227 0 0 1 0-1.698l2.333-2.4c.227-.234.524-.354.822-.354zm-1.166 10.798h3.499c.641 0 1.166.54 1.166 1.2s-.525 1.2-1.166 1.2h-3.499c-.641 0-1.166-.54-1.166-1.2s.525-1.2 1.166-1.2m-1.982 8.754c.227-.234.525-.354.822-.354h.006c.297 0 .595.12.822.354l2.332 2.4c.455.467.455 1.23 0 1.697a1.145 1.145 0 0 1-1.65 0l-2.332-2.4a1.227 1.227 0 0 1 0-1.697'/%3E%3C/svg%3E%0A");
        background-repeat: no-repeat;
        height: 96px;
        width: 96px;
    }

    @media screen and (max-width: 320px) {
        display: none;
    }

    @media screen and (min-width: 600px) and (min-height: 600px) {
        justify-content: start;

        &::before {
            background-image: url("data:image/svg+xml,%3Csvg fill='none' viewBox='0 0 128 96' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill='%23888' d='M16.912 31.049a1.495 1.495 0 0 1 2.114-2.114l1.932 1.932 1.932-1.932a1.495 1.495 0 0 1 2.114 2.114l-1.932 1.932 1.932 1.932a1.495 1.495 0 0 1-2.114 2.114l-1.932-1.933-1.932 1.933a1.494 1.494 0 1 1-2.114-2.114l1.932-1.932zM.582 52.91a1.495 1.495 0 0 1 2.113-2.115l1.292 1.292 1.291-1.292a1.495 1.495 0 1 1 2.114 2.114L6.1 54.2l1.292 1.292a1.495 1.495 0 1 1-2.113 2.114l-1.292-1.292-1.292 1.292a1.495 1.495 0 1 1-2.114-2.114l1.292-1.291zm104.972-15.452a1.496 1.496 0 0 1 2.114-2.114l1.291 1.292 1.292-1.292a1.495 1.495 0 0 1 2.114 2.114l-1.292 1.291 1.292 1.292a1.494 1.494 0 1 1-2.114 2.114l-1.292-1.292-1.291 1.292a1.495 1.495 0 0 1-2.114-2.114l1.292-1.292zM124.5 54c-.825 0-1.5-.675-1.5-1.5s.675-1.5 1.5-1.5 1.5.675 1.5 1.5-.675 1.5-1.5 1.5M24 67c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2' opacity='.2'/%3E%3Cpath fill='red' d='M63.5 70.802c1.945 0 3.484-1.588 3.841-3.5C69.076 58.022 77.218 51 87 51h4.96c2.225 0 4.04-1.774 4.04-4 0-.026-.007-9.022-1.338-14.004a8.02 8.02 0 0 0-5.659-5.658C84.014 26 64 26 64 26s-20.014 0-25.004 1.338a8.01 8.01 0 0 0-5.658 5.658C32 37.986 32 48.401 32 48.401s0 10.416 1.338 15.405a8.01 8.01 0 0 0 5.658 5.658c4.99 1.338 24.504 1.338 24.504 1.338'/%3E%3Cpath fill='%23fff' d='m57.594 58 16.627-9.598-16.627-9.599z'/%3E%3Cpath fill='%23EB102D' d='M103 71c0 8.837-7.163 16-16 16s-16-7.163-16-16 7.163-16 16-16 16 7.163 16 16'/%3E%3Cpath fill='%23fff' d='M89 77.8a2 2 0 1 1-4 0 2 2 0 0 1 4 0m-2.039-4.4c-.706 0-1.334-.49-1.412-1.12l-.942-8.75c-.079-.7.55-1.33 1.412-1.33h1.962c.785 0 1.492.63 1.413 1.33l-.942 8.75c-.157.63-.784 1.12-1.49 1.12Z'/%3E%3Cpath fill='%23CCC' d='M108.501 59c.298 0 .595.12.823.354.454.468.454 1.23 0 1.698l-2.333 2.4a1.145 1.145 0 0 1-1.65 0 1.226 1.226 0 0 1 0-1.698l2.332-2.4c.228-.234.525-.354.823-.354zm-1.166 10.798h3.499c.641 0 1.166.54 1.166 1.2s-.525 1.2-1.166 1.2h-3.499c-.641 0-1.166-.54-1.166-1.2s.525-1.2 1.166-1.2m-1.982 8.754c.227-.234.525-.354.822-.354h.006c.297 0 .595.12.822.354l2.333 2.4c.454.467.454 1.23 0 1.697a1.146 1.146 0 0 1-1.651 0l-2.332-2.4a1.226 1.226 0 0 1 0-1.697'/%3E%3C/svg%3E%0A");
            height: 96px;
            width: 128px;
        }
    }
}

.heading {
    color: #fff;
    font-size: 20px;
    font-weight: 700;
    line-height: calc(24 / 20);
    margin: 0;
}

.messages {
    color: #ccc;
    font-size: 16px;
    line-height: calc(24 / 16);
}

div.messages {
    display: flex;
    flex-direction: column;
    gap: 24px;

    & p {
        margin: 0;
    }
}

p.messages {
    margin: 0;
}

ul.messages {
    li {
        list-style: disc;
        margin-left: 24px;
    }
}
`;

  // src/features/duckplayer-native/custom-error/custom-error.js
  var _CustomError = class _CustomError extends HTMLElement {
    constructor() {
      super(...arguments);
      __publicField(this, "policy", createPolicy());
      /** @type {Logger} */
      __publicField(this, "logger");
      /** @type {boolean} */
      __publicField(this, "testMode", false);
      /** @type {YouTubeError} */
      __publicField(this, "error");
      /** @type {string} */
      __publicField(this, "title", "");
      /** @type {string[]} */
      __publicField(this, "messages", []);
    }
    static register() {
      if (!customElementsGet(_CustomError.CUSTOM_TAG_NAME)) {
        customElementsDefine(_CustomError.CUSTOM_TAG_NAME, _CustomError);
      }
    }
    connectedCallback() {
      this.createMarkupAndStyles();
    }
    createMarkupAndStyles() {
      const shadow = this.attachShadow({ mode: this.testMode ? "open" : "closed" });
      const style = document.createElement("style");
      style.innerText = custom_error_default;
      const container = document.createElement("div");
      container.classList.add("wrapper");
      const content = this.render();
      container.innerHTML = this.policy.createHTML(content);
      shadow.append(style, container);
      this.container = container;
      this.logger?.log("Created", _CustomError.CUSTOM_TAG_NAME, "with container", container);
    }
    /**
     * @returns {string}
     */
    render() {
      if (!this.title || !this.messages) {
        console.warn("Missing error title or messages. Please assign before rendering");
        return "";
      }
      const { title, messages } = this;
      const messagesHtml = messages.map((message) => html`<p>${message}</p>`);
      return html`
            <div class="error mobile">
                <div class="container">
                    <span class="icon"></span>

                    <div class="content">
                        <h1 class="heading">${title}</h1>
                        <div class="messages">${messagesHtml}</div>
                    </div>
                </div>
            </div>
        `.toString();
    }
  };
  __publicField(_CustomError, "CUSTOM_TAG_NAME", "ddg-video-error");
  var CustomError = _CustomError;
  function getErrorStrings(errorId, t) {
    switch (errorId) {
      case "sign-in-required":
        return {
          title: t("signInRequiredErrorHeading2"),
          messages: [t("signInRequiredErrorMessage2a"), t("signInRequiredErrorMessage2b")]
        };
      case "age-restricted":
        return {
          title: t("ageRestrictedErrorHeading2"),
          messages: [t("ageRestrictedErrorMessage2a"), t("ageRestrictedErrorMessage2b")]
        };
      case "no-embed":
        return {
          title: t("noEmbedErrorHeading2"),
          messages: [t("noEmbedErrorMessage2a"), t("noEmbedErrorMessage2b")]
        };
      case "unknown":
      default:
        return {
          title: t("unknownErrorHeading2"),
          messages: [t("unknownErrorMessage2a"), t("unknownErrorMessage2b")]
        };
    }
  }
  function showError(targetElement, errorId, environment, t) {
    const { title, messages } = getErrorStrings(errorId, t);
    const logger = new Logger({
      id: "CUSTOM_ERROR",
      shouldLog: () => environment.isTestMode()
    });
    CustomError.register();
    const customError = (
      /** @type {CustomError} */
      document.createElement(CustomError.CUSTOM_TAG_NAME)
    );
    customError.logger = logger;
    customError.testMode = environment.isTestMode();
    customError.title = title;
    customError.messages = messages;
    targetElement.appendChild(customError);
    return () => {
      document.querySelector(CustomError.CUSTOM_TAG_NAME)?.remove();
    };
  }

  // src/features/duckplayer-native/youtube-errors.js
  var YOUTUBE_ERRORS = {
    ageRestricted: "age-restricted",
    signInRequired: "sign-in-required",
    noEmbed: "no-embed",
    unknown: "unknown"
  };
  var YOUTUBE_ERROR_IDS = Object.values(YOUTUBE_ERRORS);
  function checkForError(errorSelector, node) {
    if (node?.nodeType === Node.ELEMENT_NODE) {
      const element = (
        /** @type {HTMLElement} */
        node
      );
      const isError = element.matches(errorSelector) || !!element.querySelector(errorSelector);
      return isError;
    }
    return false;
  }
  function getErrorType(windowObject, signInRequiredSelector, logger) {
    const currentWindow = (
      /** @type {Window & typeof globalThis & { ytcfg?: { get: (key: string) => unknown } }} */
      windowObject
    );
    const currentDocument = currentWindow.document;
    if (!currentWindow || !currentDocument) {
      logger?.warn("Window or document missing!");
      return YOUTUBE_ERRORS.unknown;
    }
    let playerResponse;
    if (!currentWindow.ytcfg) {
      logger?.warn("ytcfg missing!");
    } else {
      logger?.log("Got ytcfg", currentWindow.ytcfg);
    }
    try {
      const playVars = currentWindow.ytcfg?.get("PLAYER_VARS");
      const raw = typeof playVars === "object" && playVars !== null && "embedded_player_response" in playVars ? playVars.embedded_player_response : void 0;
      const playerResponseJSON = typeof raw === "string" ? raw : void 0;
      logger?.log("Player response", playerResponseJSON);
      if (playerResponseJSON) {
        playerResponse = JSON.parse(playerResponseJSON);
      }
    } catch (e) {
      logger?.log("Could not parse player response", e);
    }
    if (typeof playerResponse === "object") {
      const {
        previewPlayabilityStatus: { desktopLegacyAgeGateReason, status }
      } = playerResponse;
      if (status === "UNPLAYABLE") {
        if (desktopLegacyAgeGateReason === 1) {
          logger?.log("AGE RESTRICTED ERROR");
          return YOUTUBE_ERRORS.ageRestricted;
        }
        logger?.log("NO EMBED ERROR");
        return YOUTUBE_ERRORS.noEmbed;
      }
    }
    try {
      if (signInRequiredSelector && !!currentDocument.querySelector(signInRequiredSelector)) {
        logger?.log("SIGN-IN ERROR");
        return YOUTUBE_ERRORS.signInRequired;
      }
    } catch (e) {
      logger?.log("Sign-in required query failed", e);
    }
    logger?.log("UNKNOWN ERROR");
    return YOUTUBE_ERRORS.unknown;
  }

  // src/features/duckplayer-native/error-detection.js
  var ErrorDetection = class {
    /**
     * @param {ErrorDetectionSettings} settings
     */
    constructor({ selectors, callback, testMode = false }) {
      /** @type {Logger} */
      __publicField(this, "logger");
      /** @type {DuckPlayerNativeSelectors} */
      __publicField(this, "selectors");
      /** @type {ErrorDetectionCallback} */
      __publicField(this, "callback");
      /** @type {boolean} */
      __publicField(this, "testMode");
      if (!selectors?.youtubeError || !selectors?.signInRequiredError || !callback) {
        throw new Error("Missing selectors or callback props");
      }
      this.selectors = selectors;
      this.callback = callback;
      this.testMode = testMode;
      this.logger = new Logger({
        id: "ERROR_DETECTION",
        shouldLog: () => this.testMode
      });
    }
    /**
     *
     * @returns {(() => void)|void}
     */
    observe() {
      const documentBody = document?.body;
      if (documentBody) {
        if (checkForError(this.selectors.youtubeError, documentBody)) {
          const error = getErrorType(window, this.selectors.signInRequiredError, this.logger);
          this.handleError(error);
          return;
        }
        const observer = new MutationObserver(this.handleMutation.bind(this));
        observer.observe(documentBody, {
          childList: true,
          subtree: true
          // Observe all descendants of the body
        });
        return () => {
          observer.disconnect();
        };
      }
    }
    /**
     *
     * @param {YouTubeError} errorId
     */
    handleError(errorId) {
      if (this.callback) {
        this.logger.log("Calling error handler for", errorId);
        this.callback(errorId);
      } else {
        this.logger.warn("No error callback found");
      }
    }
    /**
     * Mutation handler that checks new nodes for error states
     *
     * @type {MutationCallback}
     */
    handleMutation(mutationsList) {
      for (const mutation of mutationsList) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (checkForError(this.selectors.youtubeError, node)) {
              this.logger.log("A node with an error has been added to the document:", node);
              const error = getErrorType(window, this.selectors.signInRequiredError, this.logger);
              this.handleError(error);
            }
          });
        }
      }
    }
  };

  // src/features/duckplayer-native/sub-features/duck-player-native-no-cookie.js
  var DuckPlayerNativeNoCookie = class {
    /**
     * @param {object} options
     * @param {Environment} options.environment
     * @param {DuckPlayerNativeMessages} options.messages
     * @param {DuckPlayerNativeSelectors} options.selectors
     * @param {TranslationFn} options.t
     */
    constructor({ environment, messages, selectors, t }) {
      this.environment = environment;
      this.selectors = selectors;
      this.messages = messages;
      this.t = t;
      this.sideEffects = new SideEffects({
        debug: environment.isTestMode()
      });
      this.logger = new Logger({
        id: "DUCK_PLAYER_NATIVE",
        shouldLog: () => this.environment.isTestMode()
      });
    }
    onInit() {
    }
    onLoad() {
      this.sideEffects.add("started polling current timestamp", () => {
        const handler = (timestamp) => {
          this.messages.notifyCurrentTimestamp(timestamp.toFixed(0));
        };
        return pollTimestamp(300, handler, this.selectors);
      });
      this.logger.log("Setting up error detection");
      const errorContainer = this.selectors?.errorContainer;
      const signInRequiredError = this.selectors?.signInRequiredError;
      if (!errorContainer || !signInRequiredError) {
        this.logger.warn("Missing error selectors in configuration");
        return;
      }
      const errorHandler = (errorId) => {
        this.logger.log("Received error", errorId);
        this.messages.notifyYouTubeError(errorId);
        const targetElement = document.querySelector(errorContainer);
        if (targetElement) {
          showError(
            /** @type {HTMLElement} */
            targetElement,
            errorId,
            this.environment,
            this.t
          );
        }
      };
      const errorDetectionSettings = {
        selectors: this.selectors,
        testMode: this.environment.isTestMode(),
        callback: errorHandler
      };
      this.sideEffects.add("setting up error detection", () => {
        const errorDetection = new ErrorDetection(errorDetectionSettings);
        const destroy = errorDetection.observe();
        return () => {
          if (destroy) destroy();
        };
      });
    }
    destroy() {
      this.sideEffects.destroy();
    }
  };

  // src/features/duckplayer-native/sub-features/duck-player-native-serp.js
  var DuckPlayerNativeSerp = class {
    onLoad() {
      window.dispatchEvent(
        new CustomEvent("ddg-serp-yt-response", {
          detail: {
            kind: "initialSetup",
            data: {
              privatePlayerMode: { enabled: {} },
              overlayInteracted: false
            }
          },
          composed: true,
          bubbles: true
        })
      );
    }
    onInit() {
    }
    destroy() {
    }
  };

  // src/features/duckplayer-native/sub-feature.js
  function setupDuckPlayerForYouTube(selectors, paused, environment, messages) {
    return new DuckPlayerNativeYoutube({
      selectors,
      environment,
      messages,
      paused
    });
  }
  function setupDuckPlayerForNoCookie(selectors, environment, messages, t) {
    return new DuckPlayerNativeNoCookie({
      selectors,
      environment,
      messages,
      t
    });
  }
  function setupDuckPlayerForSerp() {
    return new DuckPlayerNativeSerp();
  }

  // ../build/locales/duckplayer-locales.js
  var duckplayer_locales_default = `{"bg":{"overlays.json":{"videoOverlayTitle2":"\u0412\u043A\u043B\u044E\u0447\u0435\u0442\u0435 Duck Player, \u0437\u0430 \u0434\u0430 \u0433\u043B\u0435\u0434\u0430\u0442\u0435 \u0431\u0435\u0437 \u043D\u0430\u0441\u043E\u0447\u0435\u043D\u0438 \u0440\u0435\u043A\u043B\u0430\u043C\u0438","videoButtonOpen2":"\u0412\u043A\u043B\u044E\u0447\u0432\u0430\u043D\u0435 \u043D\u0430 Duck Player","videoButtonOptOut2":"\u041D\u0435, \u0431\u043B\u0430\u0433\u043E\u0434\u0430\u0440\u044F","rememberLabel":"\u0417\u0430\u043F\u043E\u043C\u043D\u0438 \u043C\u043E\u044F \u0438\u0437\u0431\u043E\u0440"}},"cs":{"overlays.json":{"videoOverlayTitle2":"Zapn\u011Bte si Duck Player a\xA0sledujte videa bez c\xEDlen\xFDch reklam","videoButtonOpen2":"Zapni si Duck Player","videoButtonOptOut2":"Ne, d\u011Bkuji","rememberLabel":"Zapamatovat mou volbu"}},"da":{"overlays.json":{"videoOverlayTitle2":"Sl\xE5 Duck Player til for at se indhold uden m\xE5lrettede reklamer","videoButtonOpen2":"Sl\xE5 Duck Player til","videoButtonOptOut2":"Nej tak.","rememberLabel":"Husk mit valg"}},"de":{"overlays.json":{"videoOverlayTitle2":"Aktiviere den Duck Player, um ohne gezielte Werbung zu schauen","videoButtonOpen2":"Duck Player aktivieren","videoButtonOptOut2":"Nein, danke","rememberLabel":"Meine Auswahl merken"}},"el":{"overlays.json":{"videoOverlayTitle2":"\u0395\u03BD\u03B5\u03C1\u03B3\u03BF\u03C0\u03BF\u03B9\u03AE\u03C3\u03C4\u03B5 \u03C4\u03BF Duck Player \u03B3\u03B9\u03B1 \u03C0\u03B1\u03C1\u03B1\u03BA\u03BF\u03BB\u03BF\u03CD\u03B8\u03B7\u03C3\u03B7 \u03C7\u03C9\u03C1\u03AF\u03C2 \u03C3\u03C4\u03BF\u03C7\u03B5\u03C5\u03BC\u03AD\u03BD\u03B5\u03C2 \u03B4\u03B9\u03B1\u03C6\u03B7\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2","videoButtonOpen2":"\u0395\u03BD\u03B5\u03C1\u03B3\u03BF\u03C0\u03BF\u03AF\u03B7\u03C3\u03B7 \u03C4\u03BF\u03C5 Duck Player","videoButtonOptOut2":"\u038C\u03C7\u03B9, \u03B5\u03C5\u03C7\u03B1\u03C1\u03B9\u03C3\u03C4\u03CE","rememberLabel":"\u0398\u03C5\u03BC\u03B7\u03B8\u03B5\u03AF\u03C4\u03B5 \u03C4\u03B7\u03BD \u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03AE \u03BC\u03BF\u03C5"}},"en":{"native.json":{"unknownErrorHeading2":"Duck Player can\u2019t load this video","unknownErrorMessage2a":"This video can\u2019t be viewed outside of YouTube.","unknownErrorMessage2b":"You can still watch this video on YouTube, but without the added privacy of Duck Player.","ageRestrictedErrorHeading2":"Sorry, this video is age-restricted","ageRestrictedErrorMessage2a":"To watch age-restricted videos, you need to sign in to YouTube to verify your age.","ageRestrictedErrorMessage2b":"You can still watch this video, but you\u2019ll have to sign in and watch it on YouTube without the added privacy of Duck Player.","noEmbedErrorHeading2":"Sorry, this video can only be played on YouTube","noEmbedErrorMessage2a":"The creator of this video has chosen not to allow it to be viewed on other sites.","noEmbedErrorMessage2b":"You can still watch it on YouTube, but without the added privacy of Duck Player.","blockedVideoErrorHeading":"YouTube won\u2019t let Duck Player load this video","blockedVideoErrorMessage1":"YouTube doesn\u2019t allow this video to be viewed outside of YouTube.","blockedVideoErrorMessage2":"You can still watch this video on YouTube, but without the added privacy of Duck Player.","signInRequiredErrorHeading2":"Sorry, YouTube thinks you\u2019re a bot","signInRequiredErrorMessage1":"YouTube is blocking this video from loading. If you\u2019re using a VPN, try turning it off and reloading this page.","signInRequiredErrorMessage2":"If this doesn\u2019t work, you can still watch this video on YouTube, but without the added privacy of Duck Player.","signInRequiredErrorMessage2a":"This can happen if you\u2019re using a VPN. Try turning the VPN off or switching server locations and reloading this page.","signInRequiredErrorMessage2b":"If that doesn\u2019t work, you\u2019ll have to sign in and watch this video on YouTube without the added privacy of Duck Player."},"overlays.json":{"videoOverlayTitle2":"Turn on Duck Player to watch without targeted ads","videoButtonOpen2":"Turn On Duck Player","videoButtonOptOut2":"No Thanks","rememberLabel":"Remember my choice"}},"es":{"overlays.json":{"videoOverlayTitle2":"Activa Duck Player para ver sin anuncios personalizados","videoButtonOpen2":"Activar Duck Player","videoButtonOptOut2":"No, gracias","rememberLabel":"Recordar mi elecci\xF3n"}},"et":{"overlays.json":{"videoOverlayTitle2":"Sihitud reklaamideta vaatamiseks l\xFClita sisse Duck Player","videoButtonOpen2":"L\xFClita Duck Player sisse","videoButtonOptOut2":"Ei ait\xE4h","rememberLabel":"J\xE4ta mu valik meelde"}},"fi":{"overlays.json":{"videoOverlayTitle2":"Jos haluat katsoa ilman kohdennettuja mainoksia, ota Duck Player k\xE4ytt\xF6\xF6n","videoButtonOpen2":"Ota Duck Player k\xE4ytt\xF6\xF6n","videoButtonOptOut2":"Ei kiitos","rememberLabel":"Muista valintani"}},"fr":{"overlays.json":{"videoOverlayTitle2":"Activez Duck Player pour une vid\xE9o sans publicit\xE9s cibl\xE9es","videoButtonOpen2":"Activez Duck Player","videoButtonOptOut2":"Non merci","rememberLabel":"M\xE9moriser mon choix"}},"hr":{"overlays.json":{"videoOverlayTitle2":"Uklju\u010Di Duck Player za gledanje bez ciljanih oglasa","videoButtonOpen2":"Uklju\u010Di Duck Player","videoButtonOptOut2":"Ne, hvala","rememberLabel":"Zapamti moj izbor"}},"hu":{"overlays.json":{"videoOverlayTitle2":"Kapcsold be a Duck Playert, hogy c\xE9lzott hirdet\xE9sek n\xE9lk\xFCl vide\xF3zhass","videoButtonOpen2":"Duck Player bekapcsol\xE1sa","videoButtonOptOut2":"Nem, k\xF6sz\xF6n\xF6m","rememberLabel":"V\xE1lasztott be\xE1ll\xEDt\xE1s megjegyz\xE9se"}},"it":{"overlays.json":{"videoOverlayTitle2":"Attiva Duck Player per guardare senza annunci personalizzati","videoButtonOpen2":"Attiva Duck Player","videoButtonOptOut2":"No, grazie","rememberLabel":"Ricorda la mia scelta"}},"lt":{"overlays.json":{"videoOverlayTitle2":"\u012Ejunkite \u201EDuck Player\u201C, kad gal\u0117tum\u0117te \u017Ei\u016Br\u0117ti be tikslini\u0173 reklam\u0173","videoButtonOpen2":"\u012Ejunkite \u201EDuck Player\u201C","videoButtonOptOut2":"Ne, d\u0117koju","rememberLabel":"\u012Esiminti mano pasirinkim\u0105"}},"lv":{"overlays.json":{"videoOverlayTitle2":"Iesl\u0113dz Duck Player, lai skat\u012Btos bez m\u0113r\u0137\u0113t\u0101m rekl\u0101m\u0101m","videoButtonOpen2":"Iesl\u0113gt Duck Player","videoButtonOptOut2":"N\u0113, paldies","rememberLabel":"Atcer\u0113ties manu izv\u0113li"}},"nb":{"overlays.json":{"videoOverlayTitle2":"Sl\xE5 p\xE5 Duck Player for \xE5 se p\xE5 uten m\xE5lrettede annonser","videoButtonOpen2":"Sl\xE5 p\xE5 Duck Player","videoButtonOptOut2":"Nei takk","rememberLabel":"Husk valget mitt"}},"nl":{"overlays.json":{"videoOverlayTitle2":"Zet Duck Player aan om te kijken zonder gerichte advertenties","videoButtonOpen2":"Duck Player aanzetten","videoButtonOptOut2":"Nee, bedankt","rememberLabel":"Mijn keuze onthouden"}},"pl":{"overlays.json":{"videoOverlayTitle2":"W\u0142\u0105cz Duck Player, aby ogl\u0105da\u0107 bez reklam ukierunkowanych","videoButtonOpen2":"W\u0142\u0105cz Duck Player","videoButtonOptOut2":"Nie, dzi\u0119kuj\u0119","rememberLabel":"Zapami\u0119taj m\xF3j wyb\xF3r"}},"pt":{"overlays.json":{"videoOverlayTitle2":"Ativa o Duck Player para ver sem an\xFAncios personalizados","videoButtonOpen2":"Ligar o Duck Player","videoButtonOptOut2":"N\xE3o, obrigado","rememberLabel":"Memorizar a minha op\xE7\xE3o"}},"ro":{"overlays.json":{"videoOverlayTitle2":"Activeaz\u0103 Duck Player pentru a viziona f\u0103r\u0103 reclame direc\u021Bionate","videoButtonOpen2":"Activeaz\u0103 Duck Player","videoButtonOptOut2":"Nu, mul\u021Bumesc","rememberLabel":"Re\u021Bine alegerea mea"}},"ru":{"overlays.json":{"videoOverlayTitle2":"Duck Player\xA0\u2014 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u0431\u0435\u0437 \u0446\u0435\u043B\u0435\u0432\u043E\u0439 \u0440\u0435\u043A\u043B\u0430\u043C\u044B","videoButtonOpen2":"\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C Duck Player","videoButtonOptOut2":"\u041D\u0435\u0442, \u0441\u043F\u0430\u0441\u0438\u0431\u043E","rememberLabel":"\u0417\u0430\u043F\u043E\u043C\u043D\u0438\u0442\u044C \u0432\u044B\u0431\u043E\u0440"}},"sk":{"overlays.json":{"videoOverlayTitle2":"Zapnite Duck Player a pozerajte bez cielen\xFDch rekl\xE1m","videoButtonOpen2":"Zapn\xFA\u0165 prehr\xE1va\u010D Duck Player","videoButtonOptOut2":"Nie, \u010Fakujem","rememberLabel":"Zapam\xE4ta\u0165 si moju vo\u013Ebu"}},"sl":{"overlays.json":{"videoOverlayTitle2":"Vklopite predvajalnik Duck Player za gledanje brez ciljanih oglasov","videoButtonOpen2":"Vklopi predvajalnik Duck Player","videoButtonOptOut2":"Ne, hvala","rememberLabel":"Zapomni si mojo izbiro"}},"sv":{"overlays.json":{"videoOverlayTitle2":"Aktivera Duck Player f\xF6r att titta utan riktade annonser","videoButtonOpen2":"Aktivera Duck Player","videoButtonOptOut2":"Nej tack","rememberLabel":"Kom ih\xE5g mitt val"}},"tr":{"overlays.json":{"videoOverlayTitle2":"Hedeflenmi\u015F reklamlar olmadan izlemek i\xE7in Duck Player'\u0131 a\xE7\u0131n","videoButtonOpen2":"Duck Player'\u0131 A\xE7","videoButtonOptOut2":"Hay\u0131r Te\u015Fekk\xFCrler","rememberLabel":"Se\xE7imimi hat\u0131rla"}}}`;

  // src/features/duckplayer/environment.js
  var Environment = class {
    /**
     * @param {object} params
     * @param {{name: string}} params.platform
     * @param {boolean|null|undefined} [params.debug]
     * @param {ImportMeta['injectName']} params.injectName
     * @param {string} params.locale
     */
    constructor(params) {
      __publicField(this, "allowedProxyOrigins", ["duckduckgo.com"]);
      __publicField(this, "_strings", JSON.parse(duckplayer_locales_default));
      this.debug = Boolean(params.debug);
      this.injectName = params.injectName;
      this.platform = params.platform;
      this.locale = params.locale;
    }
    /**
     * @param {"overlays.json" | "native.json"} named
     * @returns {Record<string, string>}
     */
    strings(named) {
      const matched = this._strings[this.locale];
      if (matched) return matched[named];
      return this._strings.en[named];
    }
    /**
     * This is the URL of the page that the user is currently on
     * It's abstracted so that we can mock it in tests
     * @return {string}
     */
    getPlayerPageHref() {
      if (this.debug) {
        const url = new URL(window.location.href);
        if (url.hostname === "www.youtube.com") return window.location.href;
        if (url.searchParams.has("v")) {
          const base = new URL("/watch", "https://youtube.com");
          base.searchParams.set("v", url.searchParams.get("v") || "");
          return base.toString();
        }
        return "https://youtube.com/watch?v=123";
      }
      return window.location.href;
    }
    /**
     * @param {string} videoId
     * @returns {string}
     */
    getLargeThumbnailSrc(videoId) {
      const url = new URL(`/vi/${videoId}/maxresdefault.jpg`, "https://i.ytimg.com");
      return url.href;
    }
    /**
     * @param {string} href
     */
    setHref(href) {
      window.location.href = href;
    }
    hasOneTimeOverride() {
      try {
        if (window.location.hash !== "#ddg-play") return false;
        if (typeof document.referrer !== "string") return false;
        if (document.referrer.length === 0) return false;
        const { hostname } = new URL(document.referrer);
        const isAllowed = this.allowedProxyOrigins.includes(hostname);
        return isAllowed;
      } catch (e) {
        console.error(e);
      }
      return false;
    }
    isIntegrationMode() {
      return this.debug === true && this.injectName === "integration";
    }
    isTestMode() {
      return this.debug === true;
    }
    get opensVideoOverlayLinksViaMessage() {
      return this.platform.name !== "windows";
    }
    /**
     * @return {boolean}
     */
    get isMobile() {
      return this.platform.name === "ios" || this.platform.name === "android";
    }
    /**
     * @return {boolean}
     */
    get isDesktop() {
      return !this.isMobile;
    }
    /**
     * @return {'desktop' | 'mobile'}
     */
    get layout() {
      if (this.platform.name === "ios" || this.platform.name === "android") {
        return "mobile";
      }
      return "desktop";
    }
  };

  // src/features/duck-player-native.js
  var DuckPlayerNativeFeature = class extends ContentFeature {
    constructor() {
      super(...arguments);
      /** @type {DuckPlayerNativeSubFeature | null} */
      __publicField(this, "currentPage");
      /** @type {TranslationFn} */
      __publicField(this, "t");
    }
    async init(args) {
      if (isBeingFramed()) return;
      const selectors = this.getFeatureSetting("selectors");
      if (!selectors) {
        console.warn("No selectors found. Check remote config. Feature will not be initialized.");
        return;
      }
      const locale = args?.locale || args?.language || "en";
      const env = new Environment({
        debug: this.isDebug,
        injectName: "apple",
        platform: this.platform,
        locale
      });
      this.t = (key) => env.strings("native.json")[key];
      const messages = new DuckPlayerNativeMessages(this.messaging, env);
      messages.subscribeToURLChange(({ pageType }) => {
        const playbackPaused = false;
        this.urlDidChange(pageType, selectors, playbackPaused, env, messages);
      });
      let initialSetup;
      try {
        initialSetup = await messages.initialSetup();
      } catch (e) {
        console.warn("Failed to get initial setup", e);
        return;
      }
      if (initialSetup.pageType) {
        const playbackPaused = initialSetup.playbackPaused || false;
        this.urlDidChange(initialSetup.pageType, selectors, playbackPaused, env, messages);
      }
    }
    /**
     *
     * @param {UrlChangeSettings['pageType']} pageType
     * @param {DuckPlayerNativeSettings['selectors']} selectors
     * @param {boolean} playbackPaused
     * @param {Environment} env
     * @param {DuckPlayerNativeMessages} messages
     */
    urlDidChange(pageType, selectors, playbackPaused, env, messages) {
      let nextPage = null;
      const logger = new Logger({
        id: "DUCK_PLAYER_NATIVE",
        shouldLog: () => env.isTestMode()
      });
      switch (pageType) {
        case "NOCOOKIE":
          nextPage = setupDuckPlayerForNoCookie(selectors, env, messages, this.t);
          break;
        case "YOUTUBE":
          nextPage = setupDuckPlayerForYouTube(selectors, playbackPaused, env, messages);
          break;
        case "SERP":
          nextPage = setupDuckPlayerForSerp();
          break;
        case "UNKNOWN":
        default:
          logger.log("No known pageType");
      }
      if (this.currentPage) {
        this.currentPage.destroy();
      }
      if (nextPage) {
        logger.log("Running init handlers");
        nextPage.onInit();
        this.currentPage = nextPage;
        if (document.readyState === "loading") {
          const loadHandler = () => {
            logger.log("Running deferred load handlers");
            nextPage.onLoad();
            messages.notifyScriptIsReady();
          };
          document.addEventListener("DOMContentLoaded", loadHandler, { once: true });
        } else {
          logger.log("Running load handlers immediately");
          nextPage.onLoad();
          messages.notifyScriptIsReady();
        }
      }
    }
  };
  var duck_player_native_default = DuckPlayerNativeFeature;

  // lib/sjcl.js
  var sjcl = (() => {
    "use strict";
    var sjcl2 = {
      /**
       * Symmetric ciphers.
       * @namespace
       */
      cipher: {},
      /**
       * Hash functions.  Right now only SHA256 is implemented.
       * @namespace
       */
      hash: {},
      /**
       * Key exchange functions.  Right now only SRP is implemented.
       * @namespace
       */
      keyexchange: {},
      /**
       * Cipher modes of operation.
       * @namespace
       */
      mode: {},
      /**
       * Miscellaneous.  HMAC and PBKDF2.
       * @namespace
       */
      misc: {},
      /**
       * Bit array encoders and decoders.
       * @namespace
       *
       * @description
       * The members of this namespace are functions which translate between
       * SJCL's bitArrays and other objects (usually strings).  Because it
       * isn't always clear which direction is encoding and which is decoding,
       * the method names are "fromBits" and "toBits".
       */
      codec: {},
      /**
       * Exceptions.
       * @namespace
       */
      exception: {
        /**
         * Ciphertext is corrupt.
         * @constructor
         */
        corrupt: function(message) {
          this.toString = function() {
            return "CORRUPT: " + this.message;
          };
          this.message = message;
        },
        /**
         * Invalid parameter.
         * @constructor
         */
        invalid: function(message) {
          this.toString = function() {
            return "INVALID: " + this.message;
          };
          this.message = message;
        },
        /**
         * Bug or missing feature in SJCL.
         * @constructor
         */
        bug: function(message) {
          this.toString = function() {
            return "BUG: " + this.message;
          };
          this.message = message;
        },
        /**
         * Something isn't ready.
         * @constructor
         */
        notReady: function(message) {
          this.toString = function() {
            return "NOT READY: " + this.message;
          };
          this.message = message;
        }
      }
    };
    sjcl2.bitArray = {
      /**
       * Array slices in units of bits.
       * @param {bitArray} a The array to slice.
       * @param {Number} bstart The offset to the start of the slice, in bits.
       * @param {Number} bend The offset to the end of the slice, in bits.  If this is undefined,
       * slice until the end of the array.
       * @return {bitArray} The requested slice.
       */
      bitSlice: function(a2, bstart, bend) {
        a2 = sjcl2.bitArray._shiftRight(a2.slice(bstart / 32), 32 - (bstart & 31)).slice(1);
        return bend === void 0 ? a2 : sjcl2.bitArray.clamp(a2, bend - bstart);
      },
      /**
       * Extract a number packed into a bit array.
       * @param {bitArray} a The array to slice.
       * @param {Number} bstart The offset to the start of the slice, in bits.
       * @param {Number} blength The length of the number to extract.
       * @return {Number} The requested slice.
       */
      extract: function(a2, bstart, blength) {
        var x2, sh = Math.floor(-bstart - blength & 31);
        if ((bstart + blength - 1 ^ bstart) & -32) {
          x2 = a2[bstart / 32 | 0] << 32 - sh ^ a2[bstart / 32 + 1 | 0] >>> sh;
        } else {
          x2 = a2[bstart / 32 | 0] >>> sh;
        }
        return x2 & (1 << blength) - 1;
      },
      /**
       * Concatenate two bit arrays.
       * @param {bitArray} a1 The first array.
       * @param {bitArray} a2 The second array.
       * @return {bitArray} The concatenation of a1 and a2.
       */
      concat: function(a1, a2) {
        if (a1.length === 0 || a2.length === 0) {
          return a1.concat(a2);
        }
        var last2 = a1[a1.length - 1], shift = sjcl2.bitArray.getPartial(last2);
        if (shift === 32) {
          return a1.concat(a2);
        } else {
          return sjcl2.bitArray._shiftRight(a2, shift, last2 | 0, a1.slice(0, a1.length - 1));
        }
      },
      /**
       * Find the length of an array of bits.
       * @param {bitArray} a The array.
       * @return {Number} The length of a, in bits.
       */
      bitLength: function(a2) {
        var l = a2.length, x2;
        if (l === 0) {
          return 0;
        }
        x2 = a2[l - 1];
        return (l - 1) * 32 + sjcl2.bitArray.getPartial(x2);
      },
      /**
       * Truncate an array.
       * @param {bitArray} a The array.
       * @param {Number} len The length to truncate to, in bits.
       * @return {bitArray} A new array, truncated to len bits.
       */
      clamp: function(a2, len) {
        if (a2.length * 32 < len) {
          return a2;
        }
        a2 = a2.slice(0, Math.ceil(len / 32));
        var l = a2.length;
        len = len & 31;
        if (l > 0 && len) {
          a2[l - 1] = sjcl2.bitArray.partial(len, a2[l - 1] & 2147483648 >> len - 1, 1);
        }
        return a2;
      },
      /**
       * Make a partial word for a bit array.
       * @param {Number} len The number of bits in the word.
       * @param {Number} x The bits.
       * @param {Number} [_end=0] Pass 1 if x has already been shifted to the high side.
       * @return {Number} The partial word.
       */
      partial: function(len, x2, _end) {
        if (len === 32) {
          return x2;
        }
        return (_end ? x2 | 0 : x2 << 32 - len) + len * 1099511627776;
      },
      /**
       * Get the number of bits used by a partial word.
       * @param {Number} x The partial word.
       * @return {Number} The number of bits used by the partial word.
       */
      getPartial: function(x2) {
        return Math.round(x2 / 1099511627776) || 32;
      },
      /**
       * Compare two arrays for equality in a predictable amount of time.
       * @param {bitArray} a The first array.
       * @param {bitArray} b The second array.
       * @return {boolean} true if a == b; false otherwise.
       */
      equal: function(a2, b2) {
        if (sjcl2.bitArray.bitLength(a2) !== sjcl2.bitArray.bitLength(b2)) {
          return false;
        }
        var x2 = 0, i;
        for (i = 0; i < a2.length; i++) {
          x2 |= a2[i] ^ b2[i];
        }
        return x2 === 0;
      },
      /** Shift an array right.
       * @param {bitArray} a The array to shift.
       * @param {Number} shift The number of bits to shift.
       * @param {Number} [carry=0] A byte to carry in
       * @param {bitArray} [out=[]] An array to prepend to the output.
       * @private
       */
      _shiftRight: function(a2, shift, carry, out) {
        var i, last2 = 0, shift2;
        if (out === void 0) {
          out = [];
        }
        for (; shift >= 32; shift -= 32) {
          out.push(carry);
          carry = 0;
        }
        if (shift === 0) {
          return out.concat(a2);
        }
        for (i = 0; i < a2.length; i++) {
          out.push(carry | a2[i] >>> shift);
          carry = a2[i] << 32 - shift;
        }
        last2 = a2.length ? a2[a2.length - 1] : 0;
        shift2 = sjcl2.bitArray.getPartial(last2);
        out.push(sjcl2.bitArray.partial(shift + shift2 & 31, shift + shift2 > 32 ? carry : out.pop(), 1));
        return out;
      },
      /** xor a block of 4 words together.
       * @private
       */
      _xor4: function(x2, y) {
        return [x2[0] ^ y[0], x2[1] ^ y[1], x2[2] ^ y[2], x2[3] ^ y[3]];
      },
      /** byteswap a word array inplace.
       * (does not handle partial words)
       * @param {sjcl.bitArray} a word array
       * @return {sjcl.bitArray} byteswapped array
       */
      byteswapM: function(a2) {
        var i, v2, m = 65280;
        for (i = 0; i < a2.length; ++i) {
          v2 = a2[i];
          a2[i] = v2 >>> 24 | v2 >>> 8 & m | (v2 & m) << 8 | v2 << 24;
        }
        return a2;
      }
    };
    sjcl2.codec.utf8String = {
      /** Convert from a bitArray to a UTF-8 string. */
      fromBits: function(arr) {
        var out = "", bl = sjcl2.bitArray.bitLength(arr), i, tmp;
        for (i = 0; i < bl / 8; i++) {
          if ((i & 3) === 0) {
            tmp = arr[i / 4];
          }
          out += String.fromCharCode(tmp >>> 8 >>> 8 >>> 8);
          tmp <<= 8;
        }
        return decodeURIComponent(escape(out));
      },
      /** Convert from a UTF-8 string to a bitArray. */
      toBits: function(str) {
        str = unescape(encodeURIComponent(str));
        var out = [], i, tmp = 0;
        for (i = 0; i < str.length; i++) {
          tmp = tmp << 8 | str.charCodeAt(i);
          if ((i & 3) === 3) {
            out.push(tmp);
            tmp = 0;
          }
        }
        if (i & 3) {
          out.push(sjcl2.bitArray.partial(8 * (i & 3), tmp));
        }
        return out;
      }
    };
    sjcl2.codec.hex = {
      /** Convert from a bitArray to a hex string. */
      fromBits: function(arr) {
        var out = "", i;
        for (i = 0; i < arr.length; i++) {
          out += ((arr[i] | 0) + 263882790666240).toString(16).substr(4);
        }
        return out.substr(0, sjcl2.bitArray.bitLength(arr) / 4);
      },
      /** Convert from a hex string to a bitArray. */
      toBits: function(str) {
        var i, out = [], len;
        str = str.replace(/\s|0x/g, "");
        len = str.length;
        str = str + "00000000";
        for (i = 0; i < str.length; i += 8) {
          out.push(parseInt(str.substr(i, 8), 16) ^ 0);
        }
        return sjcl2.bitArray.clamp(out, len * 4);
      }
    };
    sjcl2.hash.sha256 = function(hash) {
      if (!this._key[0]) {
        this._precompute();
      }
      if (hash) {
        this._h = hash._h.slice(0);
        this._buffer = hash._buffer.slice(0);
        this._length = hash._length;
      } else {
        this.reset();
      }
    };
    sjcl2.hash.sha256.hash = function(data) {
      return new sjcl2.hash.sha256().update(data).finalize();
    };
    sjcl2.hash.sha256.prototype = {
      /**
       * The hash's block size, in bits.
       * @constant
       */
      blockSize: 512,
      /**
       * Reset the hash state.
       * @return this
       */
      reset: function() {
        this._h = this._init.slice(0);
        this._buffer = [];
        this._length = 0;
        return this;
      },
      /**
       * Input several words to the hash.
       * @param {bitArray|String} data the data to hash.
       * @return this
       */
      update: function(data) {
        if (typeof data === "string") {
          data = sjcl2.codec.utf8String.toBits(data);
        }
        var i, b2 = this._buffer = sjcl2.bitArray.concat(this._buffer, data), ol = this._length, nl = this._length = ol + sjcl2.bitArray.bitLength(data);
        if (nl > 9007199254740991) {
          throw new sjcl2.exception.invalid("Cannot hash more than 2^53 - 1 bits");
        }
        if (typeof Uint32Array !== "undefined") {
          var c = new Uint32Array(b2);
          var j2 = 0;
          for (i = 512 + ol - (512 + ol & 511); i <= nl; i += 512) {
            this._block(c.subarray(16 * j2, 16 * (j2 + 1)));
            j2 += 1;
          }
          b2.splice(0, 16 * j2);
        } else {
          for (i = 512 + ol - (512 + ol & 511); i <= nl; i += 512) {
            this._block(b2.splice(0, 16));
          }
        }
        return this;
      },
      /**
       * Complete hashing and output the hash value.
       * @return {bitArray} The hash value, an array of 8 big-endian words.
       */
      finalize: function() {
        var i, b2 = this._buffer, h = this._h;
        b2 = sjcl2.bitArray.concat(b2, [sjcl2.bitArray.partial(1, 1)]);
        for (i = b2.length + 2; i & 15; i++) {
          b2.push(0);
        }
        b2.push(Math.floor(this._length / 4294967296));
        b2.push(this._length | 0);
        while (b2.length) {
          this._block(b2.splice(0, 16));
        }
        this.reset();
        return h;
      },
      /**
       * The SHA-256 initialization vector, to be precomputed.
       * @private
       */
      _init: [],
      /*
      _init:[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19],
      */
      /**
       * The SHA-256 hash key, to be precomputed.
       * @private
       */
      _key: [],
      /*
      _key:
        [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
         0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
         0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
         0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
         0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
         0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
         0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
         0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2],
      */
      /**
       * Function to precompute _init and _key.
       * @private
       */
      _precompute: function() {
        var i = 0, prime = 2, factor, isPrime;
        function frac(x2) {
          return (x2 - Math.floor(x2)) * 4294967296 | 0;
        }
        for (; i < 64; prime++) {
          isPrime = true;
          for (factor = 2; factor * factor <= prime; factor++) {
            if (prime % factor === 0) {
              isPrime = false;
              break;
            }
          }
          if (isPrime) {
            if (i < 8) {
              this._init[i] = frac(Math.pow(prime, 1 / 2));
            }
            this._key[i] = frac(Math.pow(prime, 1 / 3));
            i++;
          }
        }
      },
      /**
       * Perform one cycle of SHA-256.
       * @param {Uint32Array|bitArray} w one block of words.
       * @private
       */
      _block: function(w2) {
        var i, tmp, a2, b2, h = this._h, k = this._key, h0 = h[0], h1 = h[1], h2 = h[2], h3 = h[3], h4 = h[4], h5 = h[5], h6 = h[6], h7 = h[7];
        for (i = 0; i < 64; i++) {
          if (i < 16) {
            tmp = w2[i];
          } else {
            a2 = w2[i + 1 & 15];
            b2 = w2[i + 14 & 15];
            tmp = w2[i & 15] = (a2 >>> 7 ^ a2 >>> 18 ^ a2 >>> 3 ^ a2 << 25 ^ a2 << 14) + (b2 >>> 17 ^ b2 >>> 19 ^ b2 >>> 10 ^ b2 << 15 ^ b2 << 13) + w2[i & 15] + w2[i + 9 & 15] | 0;
          }
          tmp = tmp + h7 + (h4 >>> 6 ^ h4 >>> 11 ^ h4 >>> 25 ^ h4 << 26 ^ h4 << 21 ^ h4 << 7) + (h6 ^ h4 & (h5 ^ h6)) + k[i];
          h7 = h6;
          h6 = h5;
          h5 = h4;
          h4 = h3 + tmp | 0;
          h3 = h2;
          h2 = h1;
          h1 = h0;
          h0 = tmp + (h1 & h2 ^ h3 & (h1 ^ h2)) + (h1 >>> 2 ^ h1 >>> 13 ^ h1 >>> 22 ^ h1 << 30 ^ h1 << 19 ^ h1 << 10) | 0;
        }
        h[0] = h[0] + h0 | 0;
        h[1] = h[1] + h1 | 0;
        h[2] = h[2] + h2 | 0;
        h[3] = h[3] + h3 | 0;
        h[4] = h[4] + h4 | 0;
        h[5] = h[5] + h5 | 0;
        h[6] = h[6] + h6 | 0;
        h[7] = h[7] + h7 | 0;
      }
    };
    sjcl2.misc.hmac = function(key, Hash) {
      this._hash = Hash = Hash || sjcl2.hash.sha256;
      var exKey = [[], []], i, bs = Hash.prototype.blockSize / 32;
      this._baseHash = [new Hash(), new Hash()];
      if (key.length > bs) {
        key = Hash.hash(key);
      }
      for (i = 0; i < bs; i++) {
        exKey[0][i] = key[i] ^ 909522486;
        exKey[1][i] = key[i] ^ 1549556828;
      }
      this._baseHash[0].update(exKey[0]);
      this._baseHash[1].update(exKey[1]);
      this._resultHash = new Hash(this._baseHash[0]);
    };
    sjcl2.misc.hmac.prototype.encrypt = sjcl2.misc.hmac.prototype.mac = function(data) {
      if (!this._updated) {
        this.update(data);
        return this.digest(data);
      } else {
        throw new sjcl2.exception.invalid("encrypt on already updated hmac called!");
      }
    };
    sjcl2.misc.hmac.prototype.reset = function() {
      this._resultHash = new this._hash(this._baseHash[0]);
      this._updated = false;
    };
    sjcl2.misc.hmac.prototype.update = function(data) {
      this._updated = true;
      this._resultHash.update(data);
    };
    sjcl2.misc.hmac.prototype.digest = function() {
      var w2 = this._resultHash.finalize(), result = new this._hash(this._baseHash[1]).update(w2).finalize();
      this.reset();
      return result;
    };
    return sjcl2;
  })();

  // src/crypto.js
  function getDataKeySync(sessionKey, domainKey, inputData) {
    const hmac = new /** @type {any} */
    sjcl.misc.hmac(
      /** @type {any} */
      sjcl.codec.utf8String.toBits(sessionKey + domainKey),
      /** @type {any} */
      sjcl.hash.sha256
    );
    return (
      /** @type {string} */
      /** @type {any} */
      sjcl.codec.hex.fromBits(hmac.encrypt(inputData))
    );
  }

  // src/features/fingerprinting-audio.js
  var FingerprintingAudio = class extends ContentFeature {
    init(args) {
      const { sessionKey, site } = args;
      const domainKey = site.domain;
      function transformArrayData(channelData, domainKey2, sessionKey2, thisArg) {
        let { audioKey } = getCachedResponse(thisArg, args);
        if (!audioKey) {
          let cdSum = 0;
          for (const k in channelData) {
            cdSum += channelData[k];
          }
          if (cdSum === 0) {
            return;
          }
          audioKey = getDataKeySync(sessionKey2, domainKey2, cdSum);
          setCache(thisArg, args, audioKey);
        }
        iterateDataKey(audioKey, (item, byte) => {
          const itemAudioIndex = item % channelData.length;
          let factor = byte * 1e-7;
          if (byte ^ 1) {
            factor = 0 - factor;
          }
          channelData[itemAudioIndex] = channelData[itemAudioIndex] + factor;
        });
      }
      const copyFromChannelProxy = new DDGProxy(this, AudioBuffer.prototype, "copyFromChannel", {
        apply(target, thisArg, args2) {
          const [source, channelNumber, startInChannel] = args2;
          if (
            // If channelNumber is longer than arrayBuffer number of channels then call the default method to throw
            // @ts-expect-error - error TS18048: 'thisArg' is possibly 'undefined'
            channelNumber > thisArg.numberOfChannels || // If startInChannel is longer than the arrayBuffer length then call the default method to throw
            // @ts-expect-error - error TS18048: 'thisArg' is possibly 'undefined'
            startInChannel > thisArg.length
          ) {
            return DDGReflect.apply(target, thisArg, args2);
          }
          try {
            thisArg.getChannelData(channelNumber).slice(startInChannel).forEach((val, index) => {
              source[index] = val;
            });
          } catch {
            return DDGReflect.apply(target, thisArg, args2);
          }
        }
      });
      copyFromChannelProxy.overload();
      const cacheExpiry = 60;
      const cacheData = /* @__PURE__ */ new WeakMap();
      function getCachedResponse(thisArg, args2) {
        const data = cacheData.get(thisArg);
        const timeNow = Date.now();
        if (data && data.args === JSON.stringify(args2) && data.expires > timeNow) {
          data.expires = timeNow + cacheExpiry;
          cacheData.set(thisArg, data);
          return data;
        }
        return { audioKey: null };
      }
      function setCache(thisArg, args2, audioKey) {
        cacheData.set(thisArg, { args: JSON.stringify(args2), expires: Date.now() + cacheExpiry, audioKey });
      }
      const getChannelDataProxy = new DDGProxy(this, AudioBuffer.prototype, "getChannelData", {
        apply(target, thisArg, args2) {
          const channelData = DDGReflect.apply(target, thisArg, args2);
          try {
            transformArrayData(channelData, domainKey, sessionKey, thisArg, args2);
          } catch {
          }
          return channelData;
        }
      });
      getChannelDataProxy.overload();
      const audioMethods = ["getByteTimeDomainData", "getFloatTimeDomainData", "getByteFrequencyData", "getFloatFrequencyData"];
      for (const methodName of audioMethods) {
        const proxy = new DDGProxy(this, AnalyserNode.prototype, methodName, {
          apply(target, thisArg, args2) {
            DDGReflect.apply(target, thisArg, args2);
            try {
              transformArrayData(args2[0], domainKey, sessionKey, thisArg, args2);
            } catch {
            }
          }
        });
        proxy.overload();
      }
    }
  };

  // src/features/fingerprinting-battery.js
  var FingerprintingBattery = class extends ContentFeature {
    init() {
      if (globalThis.navigator.getBattery) {
        const BatteryManager = globalThis.BatteryManager;
        const spoofedValues = {
          charging: true,
          chargingTime: 0,
          dischargingTime: Infinity,
          level: 1
        };
        const eventProperties = ["onchargingchange", "onchargingtimechange", "ondischargingtimechange", "onlevelchange"];
        for (const [prop, val] of Object.entries(spoofedValues)) {
          try {
            this.defineProperty(BatteryManager.prototype, prop, {
              enumerable: true,
              configurable: true,
              get: () => {
                return val;
              }
            });
          } catch (e) {
          }
        }
        for (const eventProp of eventProperties) {
          try {
            this.defineProperty(BatteryManager.prototype, eventProp, {
              enumerable: true,
              configurable: true,
              set: (x2) => x2,
              // noop
              get: () => {
                return null;
              }
            });
          } catch (e) {
          }
        }
      }
    }
  };

  // src/canvas.js
  var import_seedrandom = __toESM(require_seedrandom2(), 1);
  function computeOffScreenCanvas(canvas, domainKey, sessionKey, getImageDataProxy, ctx) {
    if (!ctx) {
      ctx = canvas.getContext("2d");
    }
    const offScreenCanvas = document.createElement("canvas");
    offScreenCanvas.width = canvas.width;
    offScreenCanvas.height = canvas.height;
    const offScreenCtx = offScreenCanvas.getContext("2d");
    let rasterizedCtx = ctx;
    const rasterizeToCanvas = !(ctx instanceof CanvasRenderingContext2D);
    if (rasterizeToCanvas) {
      rasterizedCtx = offScreenCtx;
      offScreenCtx.drawImage(canvas, 0, 0);
    }
    let imageData = getImageDataProxy._native.apply(rasterizedCtx, [0, 0, canvas.width, canvas.height]);
    imageData = modifyPixelData(imageData, sessionKey, domainKey, canvas.width);
    if (rasterizeToCanvas) {
      clearCanvas(offScreenCtx);
    }
    offScreenCtx.putImageData(imageData, 0, 0);
    return { offScreenCanvas, offScreenCtx };
  }
  function clearCanvas(canvasContext) {
    canvasContext.save();
    canvasContext.globalCompositeOperation = "destination-out";
    canvasContext.fillStyle = "rgb(255,255,255)";
    canvasContext.fillRect(0, 0, canvasContext.canvas.width, canvasContext.canvas.height);
    canvasContext.restore();
  }
  function modifyPixelData(imageData, domainKey, sessionKey, width) {
    const d = imageData.data;
    const length = d.length / 4;
    let checkSum = 0;
    const mappingArray = [];
    for (let i = 0; i < length; i += 4) {
      if (!shouldIgnorePixel(d, i) && !adjacentSame(d, i, width)) {
        mappingArray.push(i);
        checkSum += /** @type {number} */
        d[i] + /** @type {number} */
        d[i + 1] + /** @type {number} */
        d[i + 2] + /** @type {number} */
        d[i + 3];
      }
    }
    const windowHash = getDataKeySync(sessionKey, domainKey, checkSum);
    const rng = new import_seedrandom.default(windowHash);
    for (let i = 0; i < mappingArray.length; i++) {
      const rand = rng();
      const byte = Math.floor(rand * 10);
      const channel = byte % 3;
      const pixelCanvasIndex = (
        /** @type {number} */
        mappingArray[i] + channel
      );
      d[pixelCanvasIndex] = /** @type {number} */
      d[pixelCanvasIndex] ^ byte & 1;
    }
    return imageData;
  }
  function adjacentSame(imageData, index, width) {
    const widthPixel = width * 4;
    const x2 = index % widthPixel;
    const maxLength = imageData.length;
    if (x2 < widthPixel) {
      const right = index + 4;
      if (!pixelsSame(imageData, index, right)) {
        return false;
      }
      const diagonalRightUp = right - widthPixel;
      if (diagonalRightUp > 0 && !pixelsSame(imageData, index, diagonalRightUp)) {
        return false;
      }
      const diagonalRightDown = right + widthPixel;
      if (diagonalRightDown < maxLength && !pixelsSame(imageData, index, diagonalRightDown)) {
        return false;
      }
    }
    if (x2 > 0) {
      const left = index - 4;
      if (!pixelsSame(imageData, index, left)) {
        return false;
      }
      const diagonalLeftUp = left - widthPixel;
      if (diagonalLeftUp > 0 && !pixelsSame(imageData, index, diagonalLeftUp)) {
        return false;
      }
      const diagonalLeftDown = left + widthPixel;
      if (diagonalLeftDown < maxLength && !pixelsSame(imageData, index, diagonalLeftDown)) {
        return false;
      }
    }
    const up = index - widthPixel;
    if (up > 0 && !pixelsSame(imageData, index, up)) {
      return false;
    }
    const down = index + widthPixel;
    if (down < maxLength && !pixelsSame(imageData, index, down)) {
      return false;
    }
    return true;
  }
  function pixelsSame(imageData, index, index2) {
    return imageData[index] === imageData[index2] && imageData[index + 1] === imageData[index2 + 1] && imageData[index + 2] === imageData[index2 + 2] && imageData[index + 3] === imageData[index2 + 3];
  }
  function shouldIgnorePixel(imageData, index) {
    if (imageData[index + 3] === 0) {
      return true;
    }
    return false;
  }

  // src/features/fingerprinting-canvas.js
  var FingerprintingCanvas = class extends ContentFeature {
    init(args) {
      const { sessionKey, site } = args;
      const domainKey = site.domain;
      const additionalEnabledCheck = this.getFeatureSettingEnabled("additionalEnabledCheck");
      if (!additionalEnabledCheck) {
        return;
      }
      const supportsWebGl = this.getFeatureSettingEnabled("webGl");
      const unsafeCanvases = /* @__PURE__ */ new WeakSet();
      const canvasContexts = /* @__PURE__ */ new WeakMap();
      const canvasCache = /* @__PURE__ */ new WeakMap();
      function clearCache(canvas) {
        canvasCache.delete(canvas);
      }
      function treatAsUnsafe(canvas) {
        unsafeCanvases.add(canvas);
        clearCache(canvas);
      }
      const proxy = new DDGProxy(this, HTMLCanvasElement.prototype, "getContext", {
        apply(target, thisArg, args2) {
          const context = DDGReflect.apply(target, thisArg, args2);
          try {
            canvasContexts.set(thisArg, context);
          } catch {
          }
          return context;
        }
      });
      proxy.overload();
      const safeMethods = this.getFeatureSetting("safeMethods") ?? ["putImageData", "drawImage"];
      for (const methodName of safeMethods) {
        const safeMethodProxy = new DDGProxy(this, CanvasRenderingContext2D.prototype, methodName, {
          apply(target, thisArg, args2) {
            if (methodName === "drawImage" && args2[0] && args2[0] instanceof HTMLCanvasElement) {
              treatAsUnsafe(args2[0]);
            } else {
              clearCache(thisArg.canvas);
            }
            return DDGReflect.apply(target, thisArg, args2);
          }
        });
        safeMethodProxy.overload();
      }
      const unsafeMethods = this.getFeatureSetting("unsafeMethods") ?? [
        "strokeRect",
        "bezierCurveTo",
        "quadraticCurveTo",
        "arcTo",
        "ellipse",
        "rect",
        "fill",
        "stroke",
        "lineTo",
        "beginPath",
        "closePath",
        "arc",
        "fillText",
        "fillRect",
        "strokeText",
        "createConicGradient",
        "createLinearGradient",
        "createRadialGradient",
        "createPattern"
      ];
      for (const methodName of unsafeMethods) {
        if (methodName in CanvasRenderingContext2D.prototype) {
          const unsafeProxy = new DDGProxy(this, CanvasRenderingContext2D.prototype, methodName, {
            apply(target, thisArg, args2) {
              treatAsUnsafe(thisArg.canvas);
              return DDGReflect.apply(target, thisArg, args2);
            }
          });
          unsafeProxy.overload();
        }
      }
      if (supportsWebGl) {
        const unsafeGlMethods = this.getFeatureSetting("unsafeGlMethods") ?? [
          "commit",
          "compileShader",
          "shaderSource",
          "attachShader",
          "createProgram",
          "linkProgram",
          "drawElements",
          "drawArrays"
        ];
        const glContexts = [WebGLRenderingContext];
        if ("WebGL2RenderingContext" in globalThis) {
          glContexts.push(WebGL2RenderingContext);
        }
        for (const context of glContexts) {
          for (const methodName of unsafeGlMethods) {
            if (methodName in context.prototype) {
              const unsafeProxy = new DDGProxy(this, context.prototype, methodName, {
                apply(target, thisArg, args2) {
                  treatAsUnsafe(thisArg.canvas);
                  return DDGReflect.apply(target, thisArg, args2);
                }
              });
              unsafeProxy.overload();
            }
          }
        }
      }
      const getImageDataProxy = new DDGProxy(this, CanvasRenderingContext2D.prototype, "getImageData", {
        apply(target, thisArg, args2) {
          if (!unsafeCanvases.has(thisArg.canvas)) {
            return DDGReflect.apply(target, thisArg, args2);
          }
          try {
            const { offScreenCtx } = getCachedOffScreenCanvasOrCompute(thisArg.canvas, domainKey, sessionKey);
            return DDGReflect.apply(target, offScreenCtx, args2);
          } catch {
          }
          return DDGReflect.apply(target, thisArg, args2);
        }
      });
      getImageDataProxy.overload();
      function getCachedOffScreenCanvasOrCompute(canvas, domainKey2, sessionKey2) {
        let result;
        if (canvasCache.has(canvas)) {
          result = canvasCache.get(canvas);
        } else {
          const ctx = canvasContexts.get(canvas);
          result = computeOffScreenCanvas(canvas, domainKey2, sessionKey2, getImageDataProxy, ctx);
          canvasCache.set(canvas, result);
        }
        return result;
      }
      const canvasMethods = this.getFeatureSetting("canvasMethods") ?? ["toDataURL", "toBlob"];
      for (const methodName of canvasMethods) {
        const proxy2 = new DDGProxy(this, HTMLCanvasElement.prototype, methodName, {
          apply(target, thisArg, args2) {
            if (!unsafeCanvases.has(thisArg)) {
              return DDGReflect.apply(target, thisArg, args2);
            }
            try {
              const { offScreenCanvas } = getCachedOffScreenCanvasOrCompute(thisArg, domainKey, sessionKey);
              return DDGReflect.apply(target, offScreenCanvas, args2);
            } catch {
              return DDGReflect.apply(target, thisArg, args2);
            }
          }
        });
        proxy2.overload();
      }
    }
  };

  // src/features/google-rejected.js
  var GoogleRejected = class extends ContentFeature {
    init() {
      try {
        if ("browsingTopics" in Document.prototype) {
          delete Document.prototype.browsingTopics;
        }
        if ("joinAdInterestGroup" in Navigator.prototype) {
          delete Navigator.prototype.joinAdInterestGroup;
        }
        if ("leaveAdInterestGroup" in Navigator.prototype) {
          delete Navigator.prototype.leaveAdInterestGroup;
        }
        if ("updateAdInterestGroups" in Navigator.prototype) {
          delete Navigator.prototype.updateAdInterestGroups;
        }
        if ("runAdAuction" in Navigator.prototype) {
          delete Navigator.prototype.runAdAuction;
        }
        if ("adAuctionComponents" in Navigator.prototype) {
          delete Navigator.prototype.adAuctionComponents;
        }
      } catch {
      }
    }
  };

  // src/features/gpc.js
  var GlobalPrivacyControl = class extends ContentFeature {
    /**
     * @param {{globalPrivacyControlValue?: boolean}} args
     */
    init(args) {
      try {
        if (args.globalPrivacyControlValue) {
          if (navigator.globalPrivacyControl) return;
          this.defineProperty(Navigator.prototype, "globalPrivacyControl", {
            get: () => true,
            configurable: true,
            enumerable: true
          });
        } else {
          if (typeof navigator.globalPrivacyControl !== "undefined") return;
          this.defineProperty(Navigator.prototype, "globalPrivacyControl", {
            get: () => false,
            configurable: true,
            enumerable: true
          });
        }
      } catch {
      }
    }
  };

  // src/features/fingerprinting-hardware.js
  var FingerprintingHardware = class extends ContentFeature {
    init() {
      this.wrapProperty(globalThis.Navigator.prototype, "keyboard", {
        get: () => {
          return this.getFeatureAttr("keyboard");
        }
      });
      this.wrapProperty(globalThis.Navigator.prototype, "hardwareConcurrency", {
        get: () => {
          return this.getFeatureAttr("hardwareConcurrency", 2);
        }
      });
      this.wrapProperty(globalThis.Navigator.prototype, "deviceMemory", {
        get: () => {
          return this.getFeatureAttr("deviceMemory", 8);
        }
      });
    }
  };

  // src/features/referrer.js
  var Referrer = class extends ContentFeature {
    init() {
      if (document.referrer && new URL(document.URL).hostname !== new URL(document.referrer).hostname) {
        const trimmedReferer = new URL(document.referrer).origin + "/";
        this.wrapProperty(Document.prototype, "referrer", {
          get: () => trimmedReferer
        });
      }
    }
  };

  // src/features/fingerprinting-screen-size.js
  var FingerprintingScreenSize = class extends ContentFeature {
    constructor() {
      super(...arguments);
      __publicField(this, "origPropertyValues", {});
    }
    init() {
      this.origPropertyValues.availTop = globalThis.screen.availTop;
      this.wrapProperty(globalThis.Screen.prototype, "availTop", {
        get: () => this.getFeatureAttr("availTop", 0)
      });
      this.origPropertyValues.availLeft = globalThis.screen.availLeft;
      this.wrapProperty(globalThis.Screen.prototype, "availLeft", {
        get: () => this.getFeatureAttr("availLeft", 0)
      });
      this.origPropertyValues.availWidth = globalThis.screen.availWidth;
      const forcedAvailWidthValue = globalThis.screen.width;
      this.wrapProperty(globalThis.Screen.prototype, "availWidth", {
        get: () => forcedAvailWidthValue
      });
      this.origPropertyValues.availHeight = globalThis.screen.availHeight;
      const forcedAvailHeightValue = globalThis.screen.height;
      this.wrapProperty(globalThis.Screen.prototype, "availHeight", {
        get: () => forcedAvailHeightValue
      });
      this.origPropertyValues.colorDepth = globalThis.screen.colorDepth;
      this.wrapProperty(globalThis.Screen.prototype, "colorDepth", {
        get: () => this.getFeatureAttr("colorDepth", 24)
      });
      this.origPropertyValues.pixelDepth = globalThis.screen.pixelDepth;
      this.wrapProperty(globalThis.Screen.prototype, "pixelDepth", {
        get: () => this.getFeatureAttr("pixelDepth", 24)
      });
      globalThis.window.addEventListener("resize", () => {
        this.setWindowDimensions();
      });
      this.setWindowDimensions();
    }
    /**
     * normalize window dimensions, if more than one monitor is in play.
     *  X/Y values are set in the browser based on distance to the main monitor top or left, which
     * can mean second or more monitors have very large or negative values. This function maps a given
     * given coordinate value to the proper place on the main screen.
     */
    normalizeWindowDimension(value, targetDimension) {
      if (value > targetDimension) {
        return value % targetDimension;
      }
      if (value < 0) {
        return targetDimension + value;
      }
      return value;
    }
    setWindowPropertyValue(property, value) {
      try {
        this.defineProperty(globalThis, property, {
          get: () => value,
          set: () => {
          },
          configurable: true,
          enumerable: true
        });
      } catch (e) {
      }
    }
    /**
     * Fix window dimensions. The extension runs in a different JS context than the
     * page, so we can inject the correct screen values as the window is resized,
     * ensuring that no information is leaked as the dimensions change, but also that the
     * values change correctly for valid use cases.
     */
    setWindowDimensions() {
      try {
        const window2 = globalThis;
        const top = globalThis.top;
        const normalizedY = this.normalizeWindowDimension(window2.screenY, window2.screen.height);
        const normalizedX = this.normalizeWindowDimension(window2.screenX, window2.screen.width);
        if (normalizedY <= this.origPropertyValues.availTop) {
          this.setWindowPropertyValue("screenY", 0);
          this.setWindowPropertyValue("screenTop", 0);
        } else {
          this.setWindowPropertyValue("screenY", normalizedY);
          this.setWindowPropertyValue("screenTop", normalizedY);
        }
        if (top.window.outerHeight >= this.origPropertyValues.availHeight - 1) {
          this.setWindowPropertyValue("outerHeight", top.window.screen.height);
        } else {
          try {
            this.setWindowPropertyValue("outerHeight", top.window.outerHeight);
          } catch (e) {
          }
        }
        if (normalizedX <= this.origPropertyValues.availLeft) {
          this.setWindowPropertyValue("screenX", 0);
          this.setWindowPropertyValue("screenLeft", 0);
        } else {
          this.setWindowPropertyValue("screenX", normalizedX);
          this.setWindowPropertyValue("screenLeft", normalizedX);
        }
        if (top.window.outerWidth >= this.origPropertyValues.availWidth - 1) {
          this.setWindowPropertyValue("outerWidth", top.window.screen.width);
        } else {
          try {
            this.setWindowPropertyValue("outerWidth", top.window.outerWidth);
          } catch (e) {
          }
        }
      } catch (e) {
      }
    }
  };

  // src/features/fingerprinting-temporary-storage.js
  var FingerprintingTemporaryStorage = class extends ContentFeature {
    init() {
      const navigator2 = globalThis.navigator;
      const Navigator2 = globalThis.Navigator;
      if (navigator2.webkitTemporaryStorage) {
        try {
          const org = navigator2.webkitTemporaryStorage.queryUsageAndQuota;
          const tStorage = navigator2.webkitTemporaryStorage;
          tStorage.queryUsageAndQuota = function queryUsageAndQuota(callback, err) {
            const modifiedCallback = function(usedBytes, grantedBytes) {
              const maxBytesGranted = 4 * 1024 * 1024 * 1024;
              const spoofedGrantedBytes = Math.min(grantedBytes, maxBytesGranted);
              callback(usedBytes, spoofedGrantedBytes);
            };
            org.call(navigator2.webkitTemporaryStorage, modifiedCallback, err);
          };
          this.defineProperty(Navigator2.prototype, "webkitTemporaryStorage", {
            get: () => tStorage,
            enumerable: true,
            configurable: true
          });
        } catch (e) {
        }
      }
    }
  };

  // src/type-utils.js
  function isObject(input) {
    return toString.call(input) === "[object Object]";
  }
  function isString(input) {
    return typeof input === "string";
  }

  // src/features/message-bridge/schema.js
  var _InstallProxy = class _InstallProxy {
    get name() {
      return _InstallProxy.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.featureName
     * @param {string} params.id
     */
    constructor(params) {
      this.featureName = params.featureName;
      this.id = params.id;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.featureName)) return null;
      if (!isString(params.id)) return null;
      return new _InstallProxy({ featureName: params.featureName, id: params.id });
    }
  };
  __publicField(_InstallProxy, "NAME", "INSTALL_BRIDGE");
  var InstallProxy = _InstallProxy;
  var _DidInstall = class _DidInstall {
    get name() {
      return _DidInstall.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.id
     */
    constructor(params) {
      this.id = params.id;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.id)) return null;
      return new _DidInstall({ id: params.id });
    }
  };
  __publicField(_DidInstall, "NAME", "DID_INSTALL");
  var DidInstall = _DidInstall;
  var _ProxyRequest = class _ProxyRequest {
    get name() {
      return _ProxyRequest.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.featureName
     * @param {string} params.method
     * @param {string} params.id
     * @param {Record<string, any>} [params.params]
     */
    constructor(params) {
      this.featureName = params.featureName;
      this.method = params.method;
      this.params = params.params;
      this.id = params.id;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.featureName)) return null;
      if (!isString(params.method)) return null;
      if (!isString(params.id)) return null;
      if (params.params && !isObject(params.params)) return null;
      return new _ProxyRequest({
        featureName: params.featureName,
        method: params.method,
        params: params.params,
        id: params.id
      });
    }
  };
  __publicField(_ProxyRequest, "NAME", "PROXY_REQUEST");
  var ProxyRequest = _ProxyRequest;
  var _ProxyResponse = class _ProxyResponse {
    get name() {
      return _ProxyResponse.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.featureName
     * @param {string} params.method
     * @param {string} params.id
     * @param {Record<string, any>} [params.result]
     * @param {import("@duckduckgo/messaging").MessageError} [params.error]
     */
    constructor(params) {
      this.featureName = params.featureName;
      this.method = params.method;
      this.result = params.result;
      this.error = params.error;
      this.id = params.id;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.featureName)) return null;
      if (!isString(params.method)) return null;
      if (!isString(params.id)) return null;
      if (params.result && !isObject(params.result)) return null;
      if (params.error && !isObject(params.error)) return null;
      return new _ProxyResponse({
        featureName: params.featureName,
        method: params.method,
        result: params.result,
        error: params.error,
        id: params.id
      });
    }
  };
  __publicField(_ProxyResponse, "NAME", "PROXY_RESPONSE");
  var ProxyResponse = _ProxyResponse;
  var _ProxyNotification = class _ProxyNotification {
    get name() {
      return _ProxyNotification.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.featureName
     * @param {string} params.method
     * @param {Record<string, any>} [params.params]
     */
    constructor(params) {
      this.featureName = params.featureName;
      this.method = params.method;
      this.params = params.params;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.featureName)) return null;
      if (!isString(params.method)) return null;
      if (params.params && !isObject(params.params)) return null;
      return new _ProxyNotification({
        featureName: params.featureName,
        method: params.method,
        params: params.params
      });
    }
  };
  __publicField(_ProxyNotification, "NAME", "PROXY_NOTIFICATION");
  var ProxyNotification = _ProxyNotification;
  var _SubscriptionRequest = class _SubscriptionRequest {
    get name() {
      return _SubscriptionRequest.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.featureName
     * @param {string} params.subscriptionName
     * @param {string} params.id
     */
    constructor(params) {
      this.featureName = params.featureName;
      this.subscriptionName = params.subscriptionName;
      this.id = params.id;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.featureName)) return null;
      if (!isString(params.subscriptionName)) return null;
      if (!isString(params.id)) return null;
      return new _SubscriptionRequest({
        featureName: params.featureName,
        subscriptionName: params.subscriptionName,
        id: params.id
      });
    }
  };
  __publicField(_SubscriptionRequest, "NAME", "SUBSCRIPTION_REQUEST");
  var SubscriptionRequest = _SubscriptionRequest;
  var _SubscriptionResponse = class _SubscriptionResponse {
    get name() {
      return _SubscriptionResponse.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.featureName
     * @param {string} params.subscriptionName
     * @param {string} params.id
     * @param {Record<string, any>} [params.params]
     */
    constructor(params) {
      this.featureName = params.featureName;
      this.subscriptionName = params.subscriptionName;
      this.id = params.id;
      this.params = params.params;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.featureName)) return null;
      if (!isString(params.subscriptionName)) return null;
      if (!isString(params.id)) return null;
      if (params.params && !isObject(params.params)) return null;
      return new _SubscriptionResponse({
        featureName: params.featureName,
        subscriptionName: params.subscriptionName,
        params: params.params,
        id: params.id
      });
    }
  };
  __publicField(_SubscriptionResponse, "NAME", "SUBSCRIPTION_RESPONSE");
  var SubscriptionResponse = _SubscriptionResponse;
  var _SubscriptionUnsubscribe = class _SubscriptionUnsubscribe {
    get name() {
      return _SubscriptionUnsubscribe.NAME;
    }
    /**
     * @param {object} params
     * @param {string} params.id
     */
    constructor(params) {
      this.id = params.id;
    }
    /**
     * @param {unknown} params
     */
    static create(params) {
      if (!isObject(params)) return null;
      if (!isString(params.id)) return null;
      return new _SubscriptionUnsubscribe({
        id: params.id
      });
    }
  };
  __publicField(_SubscriptionUnsubscribe, "NAME", "SUBSCRIPTION_UNSUBSCRIBE");
  var SubscriptionUnsubscribe = _SubscriptionUnsubscribe;

  // src/features/message-bridge/create-page-world-bridge.js
  var captured = {
    dispatchEvent: dispatchEvent2,
    addEventListener,
    removeEventListener,
    CustomEvent: CustomEvent2,
    String: String2,
    Error: Error2,
    randomUUID
  };
  var ERROR_MSG = "Did not install Message Bridge";
  function createPageWorldBridge(featureName, token, context) {
    if (typeof featureName !== "string" || !token) {
      throw new captured.Error(ERROR_MSG);
    }
    if (isBeingFramed() || !isSecureContext) {
      throw new captured.Error(ERROR_MSG);
    }
    const appendToken = (eventName) => {
      return `${eventName}-${token}`;
    };
    const send = (incoming) => {
      if (!token) return;
      const event = new captured.CustomEvent(appendToken(incoming.name), { detail: incoming });
      captured.dispatchEvent(event);
    };
    let installed = false;
    const id = random();
    const evt = new InstallProxy({ featureName, id });
    const evtName = appendToken(DidInstall.NAME + "-" + id);
    const didInstall = (e) => {
      const result = DidInstall.create(e.detail);
      if (result && result.id === id) {
        installed = true;
      }
      captured.removeEventListener(evtName, didInstall);
    };
    captured.addEventListener(evtName, didInstall);
    send(evt);
    if (!installed) {
      throw new captured.Error(ERROR_MSG);
    }
    return createMessagingInterface(featureName, send, appendToken, context);
  }
  function random() {
    if (typeof captured.randomUUID !== "function") throw new Error("unreachable");
    return captured.randomUUID();
  }
  function createMessagingInterface(featureName, send, appendToken, context) {
    return {
      /**
       * @param {string} method
       * @param {Record<string, any>} params
       */
      notify(method, params) {
        context?.log.info("sending notify", method, params);
        send(
          new ProxyNotification({
            method,
            params,
            featureName
          })
        );
      },
      /**
       * @param {string} method
       * @param {Record<string, any>} params
       * @returns {Promise<any>}
       */
      request(method, params) {
        context?.log.info("sending request", method, params);
        const id = random();
        send(
          new ProxyRequest({
            method,
            params,
            featureName,
            id
          })
        );
        return new Promise((resolve, reject) => {
          const responseName = appendToken(ProxyResponse.NAME + "-" + id);
          const handler = (e) => {
            context?.log.info("received response", e.detail);
            const response = ProxyResponse.create(e.detail);
            if (response && response.id === id) {
              if ("error" in response && response.error) {
                reject(new Error(response.error.message));
              } else if ("result" in response) {
                resolve(response.result);
              }
              captured.removeEventListener(responseName, handler);
            }
          };
          captured.addEventListener(responseName, handler);
        });
      },
      /**
       * @param {string} name
       * @param {(d: unknown) => void} callback
       * @returns {() => void}
       */
      subscribe(name, callback) {
        const id = random();
        context?.log.info("subscribing", name);
        send(
          new SubscriptionRequest({
            subscriptionName: name,
            featureName,
            id
          })
        );
        const handler = (e) => {
          context?.log.info("received subscription response", e.detail);
          const subscriptionEvent = SubscriptionResponse.create(e.detail);
          if (subscriptionEvent) {
            const { id: eventId, params } = subscriptionEvent;
            if (eventId === id) {
              callback(params);
            }
          }
        };
        const type = appendToken(SubscriptionResponse.NAME + "-" + id);
        captured.addEventListener(type, handler);
        return () => {
          captured.removeEventListener(type, handler);
          const evt = new SubscriptionUnsubscribe({ id });
          send(evt);
        };
      }
    };
  }

  // src/features/navigator-interface.js
  var store = {};
  var NavigatorInterface = class extends ContentFeature {
    /**
     * @param {NavigatorInterfaceArgs} args
     */
    load(args) {
      if (this.matchConditionalFeatureSetting("privilegedDomains").length) {
        this.injectNavigatorInterface(args);
      }
    }
    /**
     * @param {NavigatorInterfaceArgs} args
     */
    init(args) {
      this.injectNavigatorInterface(args);
    }
    /**
     * @param {NavigatorInterfaceArgs} args
     */
    injectNavigatorInterface(args) {
      try {
        if (!args.platform || !args.platform.name) {
          return;
        }
        if (navigator.duckduckgo?.platform) {
          return;
        }
        const target = ensureNavigatorDuckDuckGo({
          defineProperty: this.defineProperty.bind(this)
        });
        const context = this;
        this.defineProperty(target, "platform", {
          value: args.platform.name,
          enumerable: true,
          configurable: false,
          writable: false
        });
        this.defineProperty(target, "isDuckDuckGo", {
          value: () => DDGPromise.resolve(true),
          enumerable: true,
          configurable: false,
          writable: false
        });
        const createMessageBridge = (featureName) => {
          const existingBridge = store[featureName];
          if (existingBridge) return existingBridge;
          const bridge = createPageWorldBridge(featureName, args.messageSecret, context);
          store[featureName] = bridge;
          return bridge;
        };
        this.defineProperty(target, "createMessageBridge", {
          value: createMessageBridge,
          enumerable: true,
          configurable: false,
          writable: false
        });
      } catch {
      }
    }
  };

  // src/features/element-hiding.js
  var adLabelStrings = [];
  var parser = new DOMParser();
  var hiddenElements = /* @__PURE__ */ new WeakMap();
  var modifiedElements = /* @__PURE__ */ new WeakMap();
  var appliedRules = /* @__PURE__ */ new Set();
  var shouldInjectStyleTag = false;
  var styleTagInjected = false;
  var mediaAndFormSelectors = "video,canvas,embed,object,audio,map,form,input,textarea,select,option,button";
  var emptyCheck = "domParser";
  var compactAdLabels = [];
  var adLabelTextLimit = 1;
  var hideTimeouts = [0, 100, 300, 500, 1e3, 2e3, 3e3];
  var unhideTimeouts = [1250, 2250, 3e3];
  var featureInstance;
  function hasSelector(rule) {
    return "selector" in rule;
  }
  function collapseDomNode(element, rule, previousElement) {
    if (!element) {
      return;
    }
    const type = rule.type;
    const alreadyHidden = hiddenElements.has(element);
    const alreadyModified = modifiedElements.has(element) && modifiedElements.get(element) === rule.type;
    if (alreadyHidden || alreadyModified) {
      return;
    }
    switch (type) {
      case "hide":
        hideNode(element);
        break;
      case "hide-empty":
        if (isDomNodeEmpty(element)) {
          hideNode(element);
          appliedRules.add(rule);
        }
        break;
      case "closest-empty":
        if (isDomNodeEmpty(element)) {
          collapseDomNode(element.parentNode, rule, element);
        } else if (previousElement) {
          hideNode(previousElement);
          appliedRules.add(rule);
        }
        break;
      case "modify-attr":
        modifyAttribute(element, rule.values);
        break;
      case "modify-style":
        modifyStyle(element, rule.values);
        break;
      default:
        break;
    }
  }
  function expandNonEmptyDomNode(element, rule) {
    if (!element) {
      return;
    }
    const type = rule.type;
    const alreadyHidden = hiddenElements.has(element);
    switch (type) {
      case "hide":
        break;
      case "hide-empty":
      case "closest-empty":
        if (alreadyHidden && !isDomNodeEmpty(element)) {
          unhideNode(element);
        } else if (type === "closest-empty") {
          expandNonEmptyDomNode(element.parentNode, rule);
        }
        break;
      default:
        break;
    }
  }
  function hideNode(element) {
    const cachedDisplayProperties = {
      display: element.style.display,
      "min-height": element.style.minHeight,
      height: element.style.height
    };
    hiddenElements.set(element, cachedDisplayProperties);
    element.style.setProperty("display", "none", "important");
    element.style.setProperty("min-height", "0px", "important");
    element.style.setProperty("height", "0px", "important");
    element.hidden = true;
    featureInstance.addDebugFlag();
  }
  function unhideNode(element) {
    const cachedDisplayProperties = hiddenElements.get(element);
    if (!cachedDisplayProperties) {
      return;
    }
    for (const prop in cachedDisplayProperties) {
      element.style.setProperty(prop, cachedDisplayProperties[prop]);
    }
    hiddenElements.delete(element);
    element.hidden = false;
  }
  var ElementPrototype = globalThis.Element?.prototype;
  var readFirstChild = captureGetter(NodePrototype, "firstChild");
  var readNextSibling = captureGetter(NodePrototype, "nextSibling");
  var readParentNode = captureGetter(NodePrototype, "parentNode");
  var readNodeType = captureGetter(NodePrototype, "nodeType");
  var readLocalName = captureGetter(ElementPrototype, "localName");
  var readTextData = captureGetter(globalThis.CharacterData?.prototype, "data");
  var readHidden = captureGetter(globalThis.HTMLElement?.prototype, "hidden");
  var readFrameSrc = captureGetter(globalThis.HTMLIFrameElement?.prototype, "src");
  var nativeMatches = ElementPrototype?.matches;
  var TEXT_NODE = 3;
  var ELEMENT_NODE = 1;
  var walkSkippedTags = /* @__PURE__ */ new Set(["base", "link", "meta", "script", "style", "template", "title", "desc", "noscript"]);
  var voidTags = /* @__PURE__ */ new Set([
    "area",
    "base",
    "basefont",
    "bgsound",
    "br",
    "col",
    "embed",
    "frame",
    "hr",
    "img",
    "input",
    "keygen",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr"
  ]);
  var MAX_WALK_NODES = 1e4;
  function compactText(text) {
    return text.replace(/\s+/g, " ").trim().toLocaleLowerCase().replace(/:$/, "");
  }
  function isContentElement(el, localName) {
    const matches = nativeMatches ? ReflectApply(nativeMatches, el, [mediaAndFormSelectors]) : el.matches(mediaAndFormSelectors);
    if (matches) return true;
    if (localName === "iframe") {
      return !(readHidden(el) || readFrameSrc(el) === "about:blank");
    }
    return false;
  }
  function walkForContent(root, maxText) {
    let text = "";
    let cap = maxText;
    let visited = 0;
    let climbs = 0;
    let current = root;
    while (current) {
      if (++visited > MAX_WALK_NODES) return { content: true, text };
      let descend = false;
      const nodeType = readNodeType(current);
      if (nodeType === TEXT_NODE) {
        text += readTextData(current);
        if (text.length > cap) {
          if (compactText(text).length > maxText) return { content: true, text };
          cap = text.length * 2;
        }
      } else if (nodeType === ELEMENT_NODE) {
        const el = (
          /** @type {Element} */
          current
        );
        const localName = readLocalName(el);
        if (localName === "br") {
          text += " ";
        } else if (!walkSkippedTags.has(localName)) {
          if (isContentElement(el, localName)) return { content: true, text };
          descend = !voidTags.has(localName) && readFirstChild(el) !== null;
        }
      }
      if (descend) {
        current = readFirstChild(current);
        continue;
      }
      if (current === root) break;
      while (current && readNextSibling(current) === null) {
        if (++climbs > MAX_WALK_NODES) return { content: true, text };
        current = readParentNode(current);
        if (!current || current === root) current = null;
      }
      if (current) current = readNextSibling(current);
    }
    return { content: false, text };
  }
  function isDomNodeEmptyWalk(node) {
    if (node.tagName === "BODY") {
      return false;
    }
    try {
      const found = walkForContent(node, adLabelTextLimit);
      if (found.content) return false;
      const visibleText = compactText(found.text);
      if (visibleText !== "" && !compactAdLabels.includes(visibleText)) return false;
      const visibleImages = [...node.querySelectorAll("img,svg")].some((image) => {
        return image.getBoundingClientRect().width > 20 || image.getBoundingClientRect().height > 20;
      });
      return !visibleImages;
    } catch {
      return false;
    }
  }
  function isDomNodeEmpty(node) {
    if (emptyCheck === "walk") {
      return isDomNodeEmptyWalk(node);
    }
    return isDomNodeEmptyParser(node);
  }
  function isDomNodeEmptyParser(node) {
    if (node.tagName === "BODY") {
      return false;
    }
    const parsedNode = parser.parseFromString(node.outerHTML, "text/html").documentElement;
    parsedNode.querySelectorAll("base,link,meta,script,style,template,title,desc").forEach((el) => {
      el.remove();
    });
    const visibleText = parsedNode.innerText.trim().toLocaleLowerCase().replace(/:$/, "");
    const mediaAndFormContent = parsedNode.querySelector(mediaAndFormSelectors);
    const frameElements = [...parsedNode.querySelectorAll("iframe")];
    const imageElements = [...node.querySelectorAll("img,svg")];
    const noFramesWithContent = frameElements.every((frame) => {
      return frame.hidden || frame.src === "about:blank";
    });
    const visibleImages = imageElements.some((image) => {
      return image.getBoundingClientRect().width > 20 || image.getBoundingClientRect().height > 20;
    });
    if ((visibleText === "" || adLabelStrings.includes(visibleText)) && mediaAndFormContent === null && noFramesWithContent && !visibleImages) {
      return true;
    }
    return false;
  }
  function modifyAttribute(element, values) {
    values.forEach((item) => {
      element.setAttribute(item.property, item.value);
    });
    modifiedElements.set(element, "modify-attr");
  }
  function modifyStyle(element, values) {
    values.forEach((item) => {
      element.style.setProperty(item.property, item.value, "important");
    });
    modifiedElements.set(element, "modify-style");
  }
  function extractTimeoutRules(rules) {
    if (!shouldInjectStyleTag) {
      return rules;
    }
    const strictHideRules = [];
    const timeoutRules = [];
    rules.forEach((rule) => {
      if (rule.type === "hide") {
        strictHideRules.push(rule);
      } else {
        timeoutRules.push(rule);
      }
    });
    injectStyleTag(strictHideRules);
    return timeoutRules;
  }
  function injectStyleTag(rules) {
    if (styleTagInjected) {
      return;
    }
    let selector = "";
    rules.forEach((rule, i) => {
      if (i !== rules.length - 1) {
        selector = selector.concat(rule.selector, ",");
      } else {
        selector = selector.concat(rule.selector);
      }
    });
    const styleTagProperties = "display:none!important;min-height:0!important;height:0!important;";
    const styleTagContents = `${forgivingSelector(selector)} {${styleTagProperties}}`;
    injectGlobalStyles(styleTagContents);
    styleTagInjected = true;
  }
  function hideAdNodes(rules) {
    const document2 = globalThis.document;
    rules.filter(hasSelector).forEach((rule) => {
      let matchingElementArray;
      try {
        matchingElementArray = [...document2.querySelectorAll(querySelectorFor(rule.selector))];
      } catch {
        return;
      }
      matchingElementArray.forEach((element) => {
        collapseDomNode(element, rule);
      });
    });
  }
  function unhideLoadedAds() {
    const document2 = globalThis.document;
    appliedRules.forEach((rule) => {
      let matchingElementArray;
      try {
        matchingElementArray = [...document2.querySelectorAll(querySelectorFor(rule.selector))];
      } catch {
        return;
      }
      matchingElementArray.forEach((element) => {
        expandNonEmptyDomNode(element, rule);
      });
    });
  }
  function forgivingSelector(selector) {
    return `:is(${selector})`;
  }
  function querySelectorFor(selector) {
    return selector.includes(",") ? forgivingSelector(selector) : selector;
  }
  var ElementHiding = class extends ContentFeature {
    init() {
      featureInstance = this;
      if (isBeingFramed()) {
        return;
      }
      let activeRules;
      const globalRules = this.getFeatureSetting("rules");
      adLabelStrings = this.getFeatureSetting("adLabelStrings") || [];
      shouldInjectStyleTag = this.getFeatureSetting("useStrictHideStyleTag") || false;
      hideTimeouts = this.getFeatureSetting("hideTimeouts") || hideTimeouts;
      unhideTimeouts = this.getFeatureSetting("unhideTimeouts") || unhideTimeouts;
      mediaAndFormSelectors = this.getFeatureSetting("mediaAndFormSelectors");
      emptyCheck = this.getFeatureSetting("emptyCheck") ?? "domParser";
      compactAdLabels = adLabelStrings.map((label) => compactText(label));
      adLabelTextLimit = compactAdLabels.reduce((max, label) => Math.max(max, label.length), 0) + 1;
      if (!mediaAndFormSelectors) {
        mediaAndFormSelectors = "video,canvas,embed,object,audio,map,form,input,textarea,select,option,button";
      }
      if (shouldInjectStyleTag) {
        shouldInjectStyleTag = this.matchConditionalFeatureSetting("styleTagExceptions").length === 0;
      }
      const activeDomainRules = this.matchConditionalFeatureSetting("domains").flatMap((item) => {
        return Array.isArray(item.rules) ? (
          /** @type {ElementHidingRule[]} */
          item.rules
        ) : [];
      });
      const overrideRules = activeDomainRules.filter(
        /** @returns {rule is ElementHidingRuleHide} */
        (rule) => rule.type === "override"
      );
      const disableDefault = activeDomainRules.some((rule) => {
        return rule.type === "disable-default";
      });
      if (disableDefault) {
        activeRules = activeDomainRules.filter((rule) => {
          return rule.type !== "disable-default";
        });
      } else {
        activeRules = activeDomainRules.concat(globalRules);
      }
      overrideRules.forEach((override) => {
        activeRules = activeRules.filter((rule) => {
          return !hasSelector(rule) || rule.selector !== override.selector;
        });
      });
      const applyRules = this.applyRules.bind(this);
      if (document.readyState === "loading") {
        window.addEventListener("DOMContentLoaded", () => {
          applyRules(activeRules);
        });
      } else {
        applyRules(activeRules);
      }
      this.activeRules = activeRules;
    }
    urlChanged() {
      if (this.activeRules) {
        this.applyRules(this.activeRules);
      }
    }
    /**
     * Apply relevant hiding rules to page at set intervals
     * @param {ElementHidingRule[]} rules
     */
    applyRules(rules) {
      const timeoutRules = extractTimeoutRules(rules);
      const clearCacheTimer = unhideTimeouts.concat(hideTimeouts).reduce((a2, b2) => Math.max(a2, b2), 0) + 100;
      hideTimeouts.forEach((timeout) => {
        setTimeout(() => {
          hideAdNodes(timeoutRules);
        }, timeout);
      });
      unhideTimeouts.forEach((timeout) => {
        setTimeout(() => {
          unhideLoadedAds(timeoutRules);
        }, timeout);
      });
      setTimeout(() => {
        appliedRules = /* @__PURE__ */ new Set();
        hiddenElements = /* @__PURE__ */ new WeakMap();
        modifiedElements = /* @__PURE__ */ new WeakMap();
      }, clearCacheTimer);
    }
  };

  // src/features/exception-handler.js
  var ExceptionHandler = class extends ContentFeature {
    init() {
      const handleUncaughtException = (e) => {
        postDebugMessage(
          "jsException",
          {
            documentUrl: document.location.href,
            message: e.message,
            filename: e.filename,
            lineno: e.lineno,
            colno: e.colno,
            stack: e.error?.stack
          },
          true
        );
        this.addDebugFlag();
      };
      globalThis.addEventListener("error", handleUncaughtException);
    }
  };

  // src/features/api-manipulation.js
  var ApiManipulation = class extends ContentFeature {
    constructor() {
      super(...arguments);
      __publicField(this, "listenForUrlChanges", true);
    }
    init() {
      const apiChanges = this.getFeatureSetting("apiChanges");
      if (apiChanges) {
        const scopes = objectKeys(apiChanges).sort();
        const failedScopes = [];
        for (const scope of scopes) {
          if (failedScopes.some((failed) => scope.startsWith(`${failed}.`))) {
            continue;
          }
          const change = apiChanges[scope];
          if (!this.checkIsValidAPIChange(change)) {
            failedScopes.push(scope);
            continue;
          }
          try {
            this.applyApiChange(scope, change);
          } catch (e) {
            failedScopes.push(scope);
            this.log.error(`Failed to apply change to ${scope}:`, e);
          }
        }
      }
    }
    urlChanged() {
      this.init();
    }
    /**
     * Checks if the config API change is valid.
     * @param {any} change
     * @returns {change is APIChange}
     */
    checkIsValidAPIChange(change) {
      if (typeof change !== "object") {
        return false;
      }
      if (change.type === "remove") {
        return true;
      }
      if (change.type === "descriptor") {
        if ("enumerable" in change && typeof change.enumerable !== "boolean") {
          return false;
        }
        if ("configurable" in change && typeof change.configurable !== "boolean") {
          return false;
        }
        if ("define" in change && typeof change.define !== "boolean") {
          return false;
        }
        const hasGetterValue = typeof change.getterValue !== "undefined";
        const hasSetterValue = typeof change.setterValue !== "undefined";
        const hasValue = typeof change.value !== "undefined";
        const isAccessorShape = hasGetterValue || hasSetterValue;
        const isValueShape = hasValue;
        return isAccessorShape !== isValueShape;
      }
      return false;
    }
    // TODO move this to schema definition imported from the privacy-config
    // Additionally remove checkIsValidAPIChange when this change happens.
    // See: https://app.asana.com/0/1201614831475344/1208715421518231/f
    /**
     * @typedef {Object} APIChange
     * @property {"remove"|"descriptor"} type
     * @property {import('../utils.js').ConfigSetting} [getterValue] - The value returned from a getter.
     * @property {import('../utils.js').ConfigSetting} [setterValue] - The function invoked when the property is assigned. Used alongside (or instead of) getterValue to override accessor-style properties such as event handlers (e.g., `MediaDevices.prototype.ondevicechange`).
     * @property {import('../utils.js').ConfigSetting} [value] - The value assigned to a value descriptor, including methods.
     * @property {boolean} [enumerable] - Whether the property is enumerable.
     * @property {boolean} [configurable] - Whether the property is configurable.
     * @property {boolean} [define] - When true, define a new own property if the key is absent from `api` and its entire prototype chain. When false (default), skip changes for properties that do not exist at all; override own properties via `wrapProperty`; override inherited properties by shadow-defining an own property on `api`.
     */
    /**
     * Applies a change to DOM APIs.
     * @param {string} scope
     * @param {APIChange} change
     * @returns {void}
     */
    applyApiChange(scope, change) {
      const response = this.getGlobalObject(scope);
      if (!response) {
        return;
      }
      const [obj, key] = response;
      if (change.type === "remove") {
        this.removeApiMethod(obj, key);
      } else if (change.type === "descriptor") {
        this.wrapApiDescriptor(obj, key, change);
      }
    }
    /**
     * Removes a method from an API.
     * @param {object} api
     * @param {string} key
     */
    removeApiMethod(api, key) {
      try {
        if (hasOwnProperty.call(api, key)) {
          delete api[key];
        }
      } catch (e) {
      }
    }
    /**
     * Wraps a property with descriptor.
     * @param {object} api
     * @param {string} key
     * @param {APIChange} change
     */
    wrapApiDescriptor(api, key, change) {
      const getterValue = change.getterValue;
      const setterValue = change.setterValue;
      const value = change.value;
      const descriptorKind = getterValue !== void 0 || setterValue !== void 0 ? "getter" : value !== void 0 ? "value" : void 0;
      const configSetting = descriptorKind === "getter" ? getterValue : value;
      if (!descriptorKind || descriptorKind === "value" && configSetting === void 0) {
        return;
      }
      const descriptor = this.createApiDescriptor(descriptorKind, configSetting, change);
      const origDescriptor = this.findPropertyDescriptor(api, key);
      if (!origDescriptor) {
        if (change.define === true) {
          this.defineProperty(api, key, this.createDefineDescriptor(descriptor, descriptorKind));
        }
        return;
      }
      if (descriptorKind === "value") {
        const valueDescriptor = (
          /** @type {{ value?: any }} */
          descriptor
        );
        if (typeof valueDescriptor.value === "function" && typeof origDescriptor.value === "function") {
          valueDescriptor.value = this.maskMethodReplacement(valueDescriptor.value, origDescriptor.value);
        }
      } else if (descriptorKind === "getter") {
        const accessorDescriptor = (
          /** @type {{ get?: () => any, set?: (v: any) => void }} */
          descriptor
        );
        if (typeof accessorDescriptor.set === "function" && typeof origDescriptor.set === "function") {
          accessorDescriptor.set = /** @type {(v: any) => void} */
          this.maskMethodReplacement(accessorDescriptor.set, origDescriptor.set);
        }
      }
      if (hasOwnProperty.call(api, key)) {
        this.wrapProperty(api, key, descriptor);
      } else {
        const merged = mergePropertyDescriptors(origDescriptor, descriptor);
        if (merged) {
          this.defineProperty(api, key, merged);
        }
      }
    }
    /**
     * Returns the property descriptor for `key` on `obj` or an ancestor in its prototype chain.
     * @param {object} obj
     * @param {string} key
     * @returns {PropertyDescriptor | undefined}
     */
    findPropertyDescriptor(obj, key) {
      let current = obj;
      while (current) {
        const descriptor = getOwnPropertyDescriptor(current, key);
        if (descriptor) {
          return descriptor;
        }
        current = Object.getPrototypeOf(current);
      }
      return void 0;
    }
    /**
     * Wraps a config-supplied function so its observable identity (`toString`,
     * `toString.toString`, `name`, `length`) mirrors the original DOM method it is
     * replacing. The call itself still executes the configured replacement.
     *
     * Note: `processAttr` may return a shared function (e.g. `functionMap.noop`),
     * so we always create a fresh wrapper before redefining `name`/`length` to
     * avoid mutating module-level singletons.
     *
     * @param {Function} replacementFn - configured replacement to invoke
     * @param {Function} origFn - original DOM method we are masking against
     * @returns {Function}
     */
    maskMethodReplacement(replacementFn, origFn) {
      const wrapper = function() {
        return ReflectApply(replacementFn, this, arguments);
      };
      objectDefineProperty(wrapper, "name", { value: origFn.name, configurable: true });
      objectDefineProperty(wrapper, "length", { value: origFn.length, configurable: true });
      return wrapToString(wrapper, origFn);
    }
    /**
     * @param {'getter' | 'value'} descriptorKind
     * @param {import('../utils.js').ConfigSetting | import('../utils.js').ConfigSetting[] | undefined} configSetting
     * @param {APIChange} change
     * @returns {Partial<import('../wrapper-utils.js').StrictPropertyDescriptor>}
     */
    createApiDescriptor(descriptorKind, configSetting, change) {
      let descriptor;
      if (descriptorKind === "value") {
        const valueSetting = (
          /** @type {import('../utils.js').ConfigSetting | import('../utils.js').ConfigSetting[]} */
          configSetting
        );
        descriptor = { value: processAttr(valueSetting, void 0) };
      } else {
        descriptor = {};
        if (configSetting !== void 0) {
          const getterSetting = configSetting;
          descriptor.get = () => processAttr(getterSetting, void 0);
        }
        if (change.setterValue !== void 0) {
          const setterSetting = (
            /** @type {import('../utils.js').ConfigSetting} */
            change.setterValue
          );
          descriptor.set = function setter(v2) {
            const fn = processAttr(setterSetting, void 0);
            if (typeof fn === "function") {
              ReflectApply(fn, this, [v2]);
            }
          };
        }
      }
      if ("enumerable" in change) {
        descriptor.enumerable = change.enumerable;
      }
      if ("configurable" in change) {
        descriptor.configurable = change.configurable;
      }
      return (
        /** @type {Partial<import('../wrapper-utils.js').StrictPropertyDescriptor>} */
        descriptor
      );
    }
    /**
     * @param {Partial<import('../wrapper-utils.js').StrictPropertyDescriptor>} descriptor
     * @param {'getter' | 'value'} descriptorKind
     * @returns {import('../wrapper-utils.js').StrictPropertyDescriptor}
     */
    createDefineDescriptor(descriptor, descriptorKind) {
      if (descriptorKind === "value") {
        const valueDescriptor = (
          /** @type {{ value: any, enumerable?: boolean, configurable?: boolean }} */
          descriptor
        );
        return {
          value: valueDescriptor.value,
          writable: true,
          enumerable: typeof valueDescriptor.enumerable !== "boolean" ? true : valueDescriptor.enumerable,
          configurable: typeof valueDescriptor.configurable !== "boolean" ? true : valueDescriptor.configurable
        };
      }
      const getterDescriptor = (
        /** @type {{ get?: () => any, set?: (v: any) => void, enumerable?: boolean, configurable?: boolean }} */
        descriptor
      );
      const result = {
        enumerable: typeof getterDescriptor.enumerable !== "boolean" ? true : getterDescriptor.enumerable,
        configurable: typeof getterDescriptor.configurable !== "boolean" ? true : getterDescriptor.configurable
      };
      if (typeof getterDescriptor.get === "function") {
        result.get = getterDescriptor.get;
      }
      if (typeof getterDescriptor.set === "function") {
        result.set = getterDescriptor.set;
      }
      return result;
    }
    /**
     * Looks up a global object from a scope, e.g. 'Navigator.prototype'.
     * @param {string} scope the scope of the object to get to.
     * @returns {[object, string]|null} the object at the scope.
     */
    getGlobalObject(scope) {
      const parts = scope.split(".");
      const lastPart = parts.pop();
      if (!lastPart) {
        return null;
      }
      let obj = window;
      for (const part of parts) {
        obj = obj[part];
        if (!obj) {
          return null;
        }
      }
      return [obj, lastPart];
    }
  };

  // src/features/favicon.js
  function getFaviconList() {
    const selectors = [
      "link[href][rel='favicon']",
      // `rel*='icon'` also matches Safari's `rel="mask-icon"` (safari-pinned-tab.svg) — a monochrome
      // tint mask, not a real favicon, that renders as a solid black square. Exclude it via `:not`.
      // Non-mask icons, including SVG favicons, are still matched.
      "link[href][rel*='icon']:not([rel~='mask-icon' i])",
      "link[href][rel='apple-touch-icon']",
      "link[href][rel='apple-touch-icon-precomposed']"
    ];
    const elements = document.head.querySelectorAll(selectors.join(","));
    return Array.from(elements).filter((el) => el instanceof HTMLLinkElement).map((link) => {
      const href = link.href || "";
      const rel = link.getAttribute("rel") || "";
      const type = link.type || "";
      return { href, rel, type };
    });
  }

  // src/features/page-context.js
  var MSG_PAGE_CONTEXT_RESPONSE = "collectionResult";
  var MAX_JSON_LD_DEPTH = 32;
  function checkNodeIsVisible(node) {
    try {
      const style = window.getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) {
        return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }
  function collapseWhitespace(str) {
    return typeof str === "string" ? str.replace(/\s+/g, " ") : "";
  }
  function isHtmlElement(node) {
    return node.nodeType === Node.ELEMENT_NODE;
  }
  function getSameOriginIframeDocument(iframe) {
    const src = iframe.src;
    if (iframe.hasAttribute("sandbox") && !iframe.sandbox.contains("allow-scripts")) {
      return null;
    }
    if (src && src !== "about:blank" && src !== "") {
      try {
        const iframeUrl = new URL(src, window.location.href);
        if (iframeUrl.origin !== window.location.origin) {
          return null;
        }
      } catch (e) {
        return null;
      }
    }
    try {
      const doc = iframe.contentDocument;
      if (doc && doc.documentElement) {
        return doc;
      }
    } catch (e) {
      return null;
    }
    return null;
  }
  function domToMarkdownChildren(childNodes, settings, depth = 0) {
    if (depth > settings.maxDepth) {
      return "";
    }
    let children = "";
    for (const childNode of childNodes) {
      const childContent = domToMarkdown(childNode, settings, depth + 1);
      children += childContent;
      if (children.length > settings.maxLength) {
        children = children.substring(0, settings.maxLength) + "...";
        break;
      }
    }
    return children;
  }
  function domToMarkdown(node, settings, depth = 0) {
    if (depth > settings.maxDepth) {
      return "";
    }
    if (node.nodeType === Node.TEXT_NODE) {
      return collapseWhitespace(node.textContent);
    }
    if (!isHtmlElement(node)) {
      return "";
    }
    if (!checkNodeIsVisible(node) || settings.excludeSelectors && node.matches(settings.excludeSelectors)) {
      return "";
    }
    const tag = node.tagName.toLowerCase();
    let children = domToMarkdownChildren(node.childNodes, settings, depth + 1);
    if (node.shadowRoot) {
      children += domToMarkdownChildren(node.shadowRoot.childNodes, settings, depth + 1);
    }
    switch (tag) {
      case "strong":
      case "b":
        return `**${children}**`;
      case "em":
      case "i":
        return `*${children}*`;
      case "h1":
        return `
# ${children}
`;
      case "h2":
        return `
## ${children}
`;
      case "h3":
        return `
### ${children}
`;
      case "p":
        return `${children}
`;
      case "br":
        return `
`;
      case "img":
        return `
![${getAttributeOrBlank(node, "alt")}](${getAttributeOrBlank(node, "src")})
`;
      case "ul":
      case "ol":
        return `
${children}
`;
      case "li":
        return `
- ${collapseAndTrim(children)}
`;
      case "a":
        return getLinkText(node, children, settings);
      case "iframe": {
        if (!settings.includeIframes) {
          return children;
        }
        const iframeDoc = getSameOriginIframeDocument(
          /** @type {HTMLIFrameElement} */
          node
        );
        if (iframeDoc && iframeDoc.body) {
          const iframeContent = domToMarkdown(iframeDoc.body, settings, depth + 1);
          return iframeContent ? `

--- Iframe Content ---
${iframeContent}
--- End Iframe ---

` : children;
        }
        return children;
      }
      default:
        return children;
    }
  }
  function getAttributeOrBlank(node, attr) {
    const attrValue = node.getAttribute(attr) ?? "";
    return attrValue.trim();
  }
  function collapseAndTrim(str) {
    return collapseWhitespace(str).trim();
  }
  function getLinkText(node, children, settings) {
    const href = node.getAttribute("href");
    const trimmedContent = collapseAndTrim(children);
    if (settings.trimBlankLinks && trimmedContent.length === 0) {
      return "";
    }
    return href && !settings.stripLinkUrls ? `[${trimmedContent}](${href})` : collapseWhitespace(children);
  }
  function isRendered(el) {
    const hasBox = typeof el.checkVisibility === "function" ? el.checkVisibility() : el.getClientRects().length > 0;
    if (hasBox) {
      return true;
    }
    const parent = el.parentElement;
    return parent !== null && window.getComputedStyle(el).display === "contents" && isRendered(parent);
  }
  function isExtractable(el, excludeSelectors) {
    let node = el;
    while (node) {
      if (!checkNodeIsVisible(node) || excludeSelectors && node.matches(excludeSelectors)) {
        return false;
      }
      node = node === document.body ? null : node.parentElement;
    }
    return true;
  }
  function selectLargestVisibleRoot(candidates, { bodyTextLength, minCoverage, maxCandidates, isEligible, textLength = (el) => el instanceof HTMLElement ? el.innerText.length : 0 }) {
    let best = null;
    let bestLength = 0;
    let examined = 0;
    for (let i = 0; i < candidates.length && examined < maxCandidates; i++) {
      const el = candidates[i];
      if (!el || best?.contains(el)) {
        continue;
      }
      examined++;
      if (!isEligible(el)) {
        continue;
      }
      const length = textLength(el);
      if (length > bestLength) {
        best = el;
        bestLength = length;
      }
    }
    if (!best || bestLength < bodyTextLength * minCoverage) {
      return null;
    }
    return best;
  }
  function extractPageTypeSignals(document2, { maxTypes = 10, maxBlockLength = 1e5 } = {}) {
    return {
      jsonLdType: extractJsonLdTypes(document2, maxTypes, maxBlockLength),
      ogType: extractOgType(document2),
      lang: extractLang(document2)
    };
  }
  function extractJsonLdTypes(document2, maxTypes, maxBlockLength) {
    const types = new Set2();
    const recordType = (value) => {
      if (types.size >= maxTypes) return;
      if (typeof value !== "string") return;
      const type = value.trim();
      if (type) types.add(type);
    };
    const blocks = document2.querySelectorAll('script[type="application/ld+json" i]');
    for (const block of blocks) {
      if (types.size >= maxTypes) break;
      const text = block.textContent || "";
      if (!text || text.length > maxBlockLength) continue;
      let data;
      try {
        data = JSONparse(text);
      } catch (e) {
        continue;
      }
      collectJsonLdTypes(data, recordType);
    }
    return Array.from(types);
  }
  function collectJsonLdTypes(node, recordType, depth = 0) {
    if (depth > MAX_JSON_LD_DEPTH) return;
    if (Array.isArray(node)) {
      for (const item of node) collectJsonLdTypes(item, recordType, depth + 1);
      return;
    }
    if (!node || typeof node !== "object") return;
    const obj = (
      /** @type {Record<string, unknown>} */
      node
    );
    if (hasOwnProperty.call(obj, "@type")) {
      const type = obj["@type"];
      if (Array.isArray(type)) {
        for (const value of type) recordType(value);
      } else if (type != null) {
        recordType(type);
      }
    }
    if (hasOwnProperty.call(obj, "@graph")) {
      collectJsonLdTypes(obj["@graph"], recordType, depth + 1);
    }
  }
  function extractOgType(document2) {
    const meta = document2.querySelector('meta[property="og:type"]');
    const content = meta?.getAttribute("content");
    const trimmed = typeof content === "string" ? content.trim() : "";
    return trimmed || null;
  }
  function extractLang(document2) {
    return (document2.documentElement?.getAttribute("lang") || "").trim();
  }
  var _cachedContent, _cachedTimestamp, _delayedRecheckTimer, _activeCapture;
  var PageContext = class extends ContentFeature {
    constructor() {
      super(...arguments);
      /** @type {any} */
      __privateAdd(this, _cachedContent);
      __privateAdd(this, _cachedTimestamp, 0);
      /** @type {MutationObserver | null} */
      __publicField(this, "mutationObserver", null);
      __publicField(this, "lastSentContent", null);
      /** @type {ReturnType<typeof setTimeout> | null} */
      __privateAdd(this, _delayedRecheckTimer, null);
      __publicField(this, "recheckCount", 0);
      __publicField(this, "recheckLimit", 0);
      /** @type {boolean} */
      __privateAdd(this, _activeCapture, true);
    }
    get shouldListenForUrlChanges() {
      return __privateGet(this, _activeCapture) && this.getFeatureSettingEnabled("subscribeToUrlChange", "enabled");
    }
    get shouldActivate() {
      if (isBeingFramed() || isDuckAi()) {
        return false;
      }
      const tabUrl = getTabUrl();
      if (tabUrl?.protocol === "duck:") {
        return false;
      }
      return true;
    }
    init() {
      this.recheckLimit = this.getFeatureSetting("recheckLimit") || 5;
      if (!this.shouldActivate) {
        return;
      }
      __privateSet(this, _activeCapture, !this.getFeatureSettingEnabled("activeCaptureOnFirstMessage", "disabled"));
      this.setupListeners();
    }
    resetRecheckCount() {
      this.recheckCount = 0;
    }
    /**
     * Sets up all listeners. When activeCaptureOnFirstMessage is enabled,
     * active capture listeners are deferred until the first collect message.
     */
    setupListeners() {
      if (this.getFeatureSettingEnabled("subscribeToCollect", "enabled")) {
        this.messaging.subscribe("collect", () => {
          this.invalidateCache();
          this.handleContentCollectionRequest();
          if (!__privateGet(this, _activeCapture)) {
            __privateSet(this, _activeCapture, true);
            this.log.info("First native message received, activating capture");
            this.setupActiveCaptureListeners();
          }
        });
      }
      if (__privateGet(this, _activeCapture)) {
        this.setupActiveCaptureListeners();
      } else {
        this.log.info("Active capture gated behind first native message");
      }
    }
    /**
     * Sets up listeners that actively capture page content.
     * These are the listeners that can be gated behind the first native message.
     */
    setupActiveCaptureListeners() {
      this.log.info("Setting up active capture listeners");
      this.observeContentChanges();
      if (this.getFeatureSettingEnabled("subscribeToLoad", "enabled")) {
        window.addEventListener("load", () => {
          this.handleContentCollectionRequest();
        });
      }
      if (this.getFeatureSettingEnabled("subscribeToHashChange", "enabled")) {
        window.addEventListener("hashchange", () => {
          this.handleContentCollectionRequest();
        });
      }
      if (this.getFeatureSettingEnabled("subscribeToPageShow", "enabled")) {
        window.addEventListener("pageshow", () => {
          this.handleContentCollectionRequest();
        });
      }
      if (this.getFeatureSettingEnabled("subscribeToVisibilityChange", "enabled")) {
        window.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden") {
            return;
          }
          this.handleContentCollectionRequest();
        });
      }
      if (this.getFeatureSettingEnabled("collectOnInit", "enabled")) {
        if (document.body) {
          this.setup();
        } else {
          window.addEventListener(
            "DOMContentLoaded",
            () => {
              this.setup();
            },
            { once: true }
          );
        }
      }
    }
    /**
     * @param {NavigationType} _navigationType
     */
    urlChanged(_navigationType) {
      if (!this.shouldListenForUrlChanges || !this.shouldActivate) {
        return;
      }
      this.handleContentCollectionRequest();
    }
    setup() {
      this.handleContentCollectionRequest();
      this.startObserving();
    }
    get cachedContent() {
      if (!__privateGet(this, _cachedContent) || this.isCacheExpired()) {
        if (__privateGet(this, _cachedContent)) {
          this.invalidateCache();
        }
        return void 0;
      }
      return __privateGet(this, _cachedContent);
    }
    invalidateCache() {
      this.log.info("Invalidating cache");
      __privateSet(this, _cachedContent, void 0);
      __privateSet(this, _cachedTimestamp, 0);
      this.stopObserving();
    }
    /**
     * Clear all pending timers
     */
    clearTimers() {
      if (__privateGet(this, _delayedRecheckTimer)) {
        clearTimeout(__privateGet(this, _delayedRecheckTimer));
        __privateSet(this, _delayedRecheckTimer, null);
      }
    }
    set cachedContent(content) {
      if (content === void 0) {
        this.invalidateCache();
        return;
      }
      __privateSet(
        this,
        _cachedContent,
        /** @type {any} */
        content
      );
      __privateSet(this, _cachedTimestamp, Date.now());
      this.startObserving();
    }
    isCacheExpired() {
      const cacheExpiration = this.getFeatureSetting("cacheExpiration") || 3e4;
      return Date.now() - __privateGet(this, _cachedTimestamp) > cacheExpiration;
    }
    observeContentChanges() {
      if (window.MutationObserver && this.getFeatureSettingEnabled("observeMutations", "enabled")) {
        this.mutationObserver = new MutationObserver((_mutations) => {
          this.log.info("MutationObserver", _mutations);
          this.cachedContent = void 0;
          this.scheduleDelayedRecheck();
        });
        this.startObserving();
      }
    }
    /**
     * Schedule a delayed recheck after navigation events
     */
    scheduleDelayedRecheck() {
      this.clearTimers();
      if (this.recheckLimit > 0 && this.recheckCount >= this.recheckLimit) {
        return;
      }
      const delayMs = this.getFeatureSetting("navigationRecheckDelayMs") || 1500;
      this.log.info("Scheduling delayed recheck", { delayMs });
      __privateSet(this, _delayedRecheckTimer, setTimeout(() => {
        this.log.info("Performing delayed recheck after navigation");
        this.recheckCount++;
        this.invalidateCache();
        this.handleContentCollectionRequest(false);
      }, delayMs));
    }
    startObserving() {
      this.log.info("Starting observing", this.mutationObserver, __privateGet(this, _cachedContent));
      if (this.mutationObserver && __privateGet(this, _cachedContent) && !this.isObserving && document.body) {
        this.isObserving = true;
        this.mutationObserver.observe(document.body, {
          childList: true,
          subtree: true,
          characterData: true
        });
      }
    }
    stopObserving() {
      if (this.mutationObserver) {
        this.mutationObserver.disconnect();
        this.isObserving = false;
      }
    }
    handleContentCollectionRequest(resetRecheckCount = true) {
      this.log.info("Handling content collection request");
      if (resetRecheckCount) {
        this.resetRecheckCount();
      }
      try {
        const content = this.collectPageContent();
        this.sendContentResponse(content);
      } catch (error) {
        this.sendErrorResponse(error);
      }
    }
    collectPageContent() {
      if (this.cachedContent) {
        this.log.info("Returning cached content", this.cachedContent);
        return this.cachedContent;
      }
      const mainContent = this.getMainContent();
      const truncated = mainContent.endsWith("...");
      const content = {
        favicon: getFaviconList(),
        title: this.getPageTitle(),
        content: mainContent,
        truncated,
        fullContentLength: this.fullContentLength,
        // Include full content length before truncation
        timestamp: Date.now(),
        url: window.location.href
      };
      if (this.getFeatureSettingEnabled("includeMetaDescription", "disabled")) {
        content.metaDescription = this.getMetaDescription();
      }
      if (this.getFeatureSettingEnabled("includeHeadings", "disabled")) {
        content.headings = this.getHeadings();
      }
      if (this.getFeatureSettingEnabled("includeLinks", "disabled")) {
        content.links = this.getLinks();
      }
      if (this.getFeatureSettingEnabled("includeImages", "disabled")) {
        content.images = this.getImages();
      }
      if (this.getFeatureSettingEnabled("includePageTypeSignals", "disabled")) {
        content.pageTypeSignals = this.getPageTypeSignals();
      }
      if (content.content.length > 0) {
        this.cachedContent = content;
      }
      return content;
    }
    getPageTitle() {
      const title = document.title || "";
      const maxTitleLength = this.getFeatureSetting("maxTitleLength") || 100;
      if (title.length > maxTitleLength) {
        return title.substring(0, maxTitleLength).trim() + "...";
      }
      return title;
    }
    getMetaDescription() {
      const metaDesc = document.querySelector('meta[name="description"]');
      return metaDesc ? metaDesc.getAttribute("content") || "" : "";
    }
    getMainContent() {
      const maxLength = this.getFeatureSetting("maxContentLength") || 9500;
      const upperLimit = this.getFeatureSetting("upperLimit") || 5e5;
      const maxDepth = this.getFeatureSetting("maxDepth") || 5e3;
      let excludeSelectors = this.getFeatureSetting("excludeSelectors") || [".ad", ".sidebar", ".footer", ".nav", ".header"];
      const excludedInertElements = this.getFeatureSetting("excludedInertElements") || [
        "img",
        // Note we're currently disabling images which we're handling in domToMarkdown (this can be per-site enabled in the config if needed).
        "script",
        "style",
        "link",
        "meta",
        "noscript",
        "svg",
        "canvas"
      ];
      excludeSelectors = excludeSelectors.concat(excludedInertElements);
      const excludeSelectorsString = excludeSelectors.join(",");
      let content = "";
      let contentRoot = this.findContentRoot(excludeSelectorsString) || document.body;
      const extractContent = (root) => {
        this.log.info("Getting content", root);
        const result = domToMarkdown(root, {
          maxLength: upperLimit,
          maxDepth,
          includeIframes: this.getFeatureSettingEnabled("includeIframes", "enabled"),
          excludeSelectors: excludeSelectorsString,
          trimBlankLinks: this.getFeatureSettingEnabled("trimBlankLinks", "enabled"),
          stripLinkUrls: this.getFeatureSettingEnabled("stripLinkUrls", "disabled")
        }).trim();
        this.log.info("Content markdown", result, root);
        return result;
      };
      if (contentRoot) {
        content += extractContent(contentRoot);
      }
      if (content.length === 0 && contentRoot !== document.body && this.getFeatureSettingEnabled("bodyFallback", "enabled")) {
        contentRoot = document.body;
        content += extractContent(contentRoot);
      }
      this.fullContentLength = content.length;
      if (content.length > maxLength) {
        this.log.info("Truncating content", {
          content,
          contentLength: content.length,
          maxLength
        });
        content = content.substring(0, maxLength) + "...";
      }
      return content;
    }
    /**
     * @param {string} excludeSelectors
     * @returns {Element | null}
     */
    findContentRoot(excludeSelectors) {
      const selector = this.getFeatureSetting("mainContentSelector") || "main, article, .content, .main, #content, #main";
      const candidates = document.querySelectorAll(selector);
      const first = candidates[0] ?? null;
      const minMainContentLength = this.getFeatureSetting("mainContentLength") || 100;
      if (!first || !this.getFeatureSettingEnabled("mainContentFallback", "enabled")) {
        return first && first.innerHTML.trim().length > minMainContentLength ? first : null;
      }
      const bodyTextLength = document.body?.innerText.length ?? 0;
      const firstLength = first instanceof HTMLElement ? first.innerText.length : 0;
      const firstIsUsable = isRendered(first) && firstLength > minMainContentLength;
      if (!firstIsUsable) {
        return selectLargestVisibleRoot(candidates, {
          bodyTextLength,
          minCoverage: this.getFeatureSetting("minRootCoverage") || 0.35,
          maxCandidates: this.getFeatureSetting("maxRootCandidates") || 100,
          isEligible: (el) => isExtractable(el, excludeSelectors)
        });
      }
      const minCoverage = this.getFeatureSetting("minMainContentCoverage") || 0.25;
      return firstLength < bodyTextLength * minCoverage ? null : first;
    }
    getHeadings() {
      const headings = [];
      const headingSelector = this.getFeatureSetting("headingSelector") || "h1, h2, h3, h4, h5, h6";
      const headingElements = document.querySelectorAll(headingSelector);
      headingElements.forEach((heading) => {
        const level = parseInt(heading.tagName.charAt(1));
        const text = heading.textContent?.trim();
        if (text) {
          headings.push({ level, text });
        }
      });
      return headings;
    }
    getLinks() {
      const links = [];
      const linkSelector = this.getFeatureSetting("linkSelector") || "a[href]";
      const linkElements = document.querySelectorAll(linkSelector);
      linkElements.forEach((link) => {
        const text = link.textContent?.trim();
        const href = link.getAttribute("href");
        if (text && href && text.length > 0) {
          links.push({ text, href });
        }
      });
      return links;
    }
    getPageTypeSignals() {
      return extractPageTypeSignals(document, {
        maxTypes: this.getFeatureSetting("maxPageTypeSignals") || 10,
        maxBlockLength: this.getFeatureSetting("maxJsonLdBlockLength") || 1e5
      });
    }
    getImages() {
      const images = [];
      const imgSelector = this.getFeatureSetting("imgSelector") || "img";
      const imgElements = document.querySelectorAll(imgSelector);
      imgElements.forEach((img) => {
        const alt = img.getAttribute("alt") || "";
        const src = img.getAttribute("src") || "";
        if (src) {
          images.push({ alt, src });
        }
      });
      return images;
    }
    sendContentResponse(content) {
      if (this.lastSentContent && this.lastSentContent === content) {
        this.log.info("Content already sent");
        return;
      }
      this.lastSentContent = content;
      this.log.info("Sending content response", content);
      this.messaging.notify(MSG_PAGE_CONTEXT_RESPONSE, {
        // TODO: This is a hack to get the data to the browser. We should probably not be paying this cost.
        serializedPageData: JSON.stringify(content)
      });
    }
    sendErrorResponse(error) {
      this.log.error("Error sending content response", error);
      this.messaging.notify(MSG_PAGE_CONTEXT_RESPONSE, {
        success: false,
        error: error.message || "Unknown error occurred",
        timestamp: Date.now()
      });
    }
  };
  _cachedContent = new WeakMap();
  _cachedTimestamp = new WeakMap();
  _delayedRecheckTimer = new WeakMap();
  _activeCapture = new WeakMap();

  // src/features/print.js
  var Print = class extends ContentFeature {
    init() {
      if (this.platform?.name === "macos") {
        return;
      }
      const notify = this.notify.bind(this);
      this.defineProperty(window, "print", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: function print() {
          notify("print", {});
        }
      });
    }
  };
  var print_default = Print;

  // src/features/tracker-protection/tracker-resolver.js
  var REASON_FIRST_PARTY = "first party";
  var REASON_RULE_EXCEPTION = "matched rule - exception";
  var REASON_DEFAULT_IGNORE = "default ignore";
  var REASON_MATCHED_RULE_IGNORE = "matched rule - ignore";
  var REASON_DEFAULT_BLOCK = "default block";
  var REASON_SURROGATE = "matched rule - surrogate";
  var REASON_MATCHED_RULE_BLOCK = "matched rule - block";
  var REASON_NO_MATCH = "no match";
  var TrackerResolver = class {
    /**
     * @param {object} config
     * @param {TrackerData} config.trackerData
     * @param {Record<string, () => void>} config.surrogates
     * @param {Record<string, AllowlistEntry[]>} [config.allowlist]
     */
    constructor(config) {
      this._trackerData = null;
      this._surrogateList = {};
      this._allowlist = {};
      if (config.trackerData) {
        this._trackerData = this._processTrackerData(config.trackerData);
      }
      if (config.surrogates) {
        this._surrogateList = config.surrogates;
      }
      if (config.allowlist) {
        this._allowlist = config.allowlist;
      }
    }
    /**
     * Pre-process tracker rules into RegExp objects
     * @param {TrackerData} data
     */
    _processTrackerData(data) {
      for (const name in data.trackers) {
        const tracker = data.trackers[name];
        if (tracker?.rules) {
          for (const rule of tracker.rules) {
            if (typeof rule.rule === "string") {
              rule.rule = new RegExp(rule.rule, "ig");
            }
          }
        }
      }
      return data;
    }
    /**
     * Extract hostname from URL
     * @param {string} url
     * @param {boolean} [keepWWW]
     */
    _extractHost(url, keepWWW = false) {
      try {
        let hostname = new URL(url.startsWith("//") ? "http:" + url : url).hostname;
        if (!keepWWW) {
          hostname = hostname.replace(/^www\./, "");
        }
        return hostname;
      } catch {
        return "";
      }
    }
    /**
     * Parse URL and extract domain info
     * @param {string} url
     */
    _parseUrl(url) {
      if (url.startsWith("//")) {
        url = "http:" + url;
      }
      try {
        const parsed = new URL(url);
        return { domain: parsed.hostname, hostname: parsed.hostname };
      } catch {
        return { domain: "", hostname: "" };
      }
    }
    /**
     * Get tracker data for a URL
     * @param {string} urlToCheck - The resource URL being checked
     * @param {string} siteUrl - The page URL
     * @param {{ type?: string }} [request] - Request metadata
     * @returns {TrackerMatch | null}
     */
    getTrackerData(urlToCheck, siteUrl, request = {}) {
      if (!this._trackerData) {
        return null;
      }
      const requestData = {
        request,
        siteUrl,
        siteDomain: this._parseUrl(siteUrl).domain,
        siteUrlSplit: this._extractHost(siteUrl).split("."),
        urlToCheck,
        urlToCheckDomain: this._parseUrl(urlToCheck).domain,
        urlToCheckSplit: this._extractHost(urlToCheck).split(".")
      };
      const trackerResult = this._findTracker(requestData);
      if (!trackerResult) {
        return null;
      }
      const { tracker, resolvedDomain } = trackerResult;
      if (resolvedDomain) {
        try {
          const originalUrl = new URL(urlToCheck);
          requestData.urlToCheck = `${originalUrl.protocol}//${resolvedDomain}${originalUrl.pathname}${originalUrl.search}`;
        } catch {
        }
      }
      const matchedRule = this._findRule(tracker, requestData);
      const hasSurrogate = matchedRule?.surrogate ? Boolean(this._surrogateList[matchedRule.surrogate]) : false;
      const matchedRuleException = matchedRule ? this._matchesRuleDefinition(matchedRule, "exceptions", requestData) : false;
      const ownerLookupDomain = resolvedDomain || requestData.urlToCheckDomain;
      const trackerOwnerName = this._findTrackerOwner(ownerLookupDomain);
      const websiteOwner = this._findWebsiteOwner(requestData);
      const firstParty = trackerOwnerName && websiteOwner ? trackerOwnerName === websiteOwner : false;
      const fullTrackerDomain = requestData.urlToCheckSplit.join(".");
      const entity = trackerOwnerName ? this._trackerData?.entities?.[trackerOwnerName] : null;
      const { action, reason } = this._getAction({
        firstParty,
        matchedRule,
        matchedRuleException,
        defaultAction: tracker.default,
        redirectUrl: hasSurrogate
      });
      return {
        action,
        reason,
        firstParty,
        matchedRule,
        matchedRuleException,
        tracker,
        entity,
        fullTrackerDomain
      };
    }
    /**
     * Find a tracker definition by walking up the domain hierarchy,
     * falling back to CNAME resolution if available.
     * @param {RequestData} requestData
     * @returns {{ tracker: Tracker, resolvedDomain?: string } | null}
     */
    _findTracker(requestData) {
      const urlList = [...requestData.urlToCheckSplit];
      while (urlList.length > 1) {
        const trackerDomain = urlList.join(".");
        urlList.shift();
        const matchedTracker = this._trackerData?.trackers[trackerDomain];
        if (matchedTracker) {
          return { tracker: matchedTracker };
        }
      }
      if (this._trackerData?.cnames) {
        const requestHost = requestData.urlToCheckSplit.join(".");
        const resolved = this._trackerData.cnames[requestHost];
        if (resolved) {
          const resolvedParts = resolved.split(".");
          while (resolvedParts.length > 1) {
            const resolvedDomain = resolvedParts.join(".");
            const matchedTracker = this._trackerData.trackers[resolvedDomain];
            if (matchedTracker) {
              return { tracker: matchedTracker, resolvedDomain };
            }
            resolvedParts.shift();
          }
        }
      }
      return null;
    }
    /**
     * Find tracker entity owner
     * @param {string} domain
     */
    _findTrackerOwner(domain) {
      if (!this._trackerData?.domains) return null;
      const parts = domain.split(".");
      while (parts.length > 1) {
        const entityName = this._trackerData.domains[parts.join(".")];
        if (entityName) {
          return entityName;
        }
        parts.shift();
      }
      return null;
    }
    /**
     * Find the entity owning the website
     * @param {RequestData} requestData
     */
    _findWebsiteOwner(requestData) {
      if (!this._trackerData?.domains) return null;
      const siteUrlList = [...requestData.siteUrlSplit];
      while (siteUrlList.length > 1) {
        const siteToCheck = siteUrlList.join(".");
        siteUrlList.shift();
        const entityName = this._trackerData.domains[siteToCheck];
        if (entityName) {
          return entityName;
        }
      }
      return null;
    }
    /**
     * Find matching rule for a tracker
     * @param {Tracker} tracker
     * @param {RequestData} requestData
     * @returns {TrackerRule | undefined}
     */
    _findRule(tracker, requestData) {
      if (!tracker.rules?.length) return void 0;
      return tracker.rules.find((ruleObj) => {
        if (requestData.urlToCheck.match(ruleObj.rule)) {
          if (ruleObj.options) {
            return this._matchesRuleDefinition(ruleObj, "options", requestData);
          }
          return true;
        }
        return false;
      });
    }
    /**
     * Check if rule options/exceptions match request
     * @param {TrackerRule} rule
     * @param {'options' | 'exceptions'} type
     * @param {RequestData} requestData
     * @returns {boolean}
     */
    _matchesRuleDefinition(rule, type, requestData) {
      const def = rule[type];
      if (!def) return false;
      const matchTypes = def.types?.length ? def.types.includes(requestData.request?.type || "") : true;
      const matchDomains = def.domains?.length ? def.domains.some((d) => {
        const siteParts = requestData.siteDomain.split(".");
        while (siteParts.length > 1) {
          if (siteParts.join(".") === d) return true;
          siteParts.shift();
        }
        return false;
      }) : true;
      return matchTypes && matchDomains;
    }
    /**
     * Determine blocking action and reason
     * @param {object} params
     * @param {boolean} params.firstParty
     * @param {TrackerRule} [params.matchedRule]
     * @param {boolean} params.matchedRuleException
     * @param {string} [params.defaultAction]
     * @param {boolean} params.redirectUrl - whether a surrogate redirect is available
     * @returns {{ action: 'block' | 'ignore' | 'redirect', reason: string }}
     */
    _getAction({ firstParty, matchedRule, matchedRuleException, defaultAction, redirectUrl }) {
      if (firstParty) {
        return { action: "ignore", reason: REASON_FIRST_PARTY };
      }
      if (matchedRuleException) {
        return { action: "ignore", reason: REASON_RULE_EXCEPTION };
      }
      if (!matchedRule && defaultAction === "ignore") {
        return { action: "ignore", reason: REASON_DEFAULT_IGNORE };
      }
      if (matchedRule?.action === "ignore") {
        return { action: "ignore", reason: REASON_MATCHED_RULE_IGNORE };
      }
      if (!matchedRule && defaultAction === "block") {
        return { action: "block", reason: REASON_DEFAULT_BLOCK };
      }
      if (matchedRule) {
        const ruleAction = matchedRule.action;
        if (ruleAction && ruleAction !== "block" && !ruleAction.startsWith("block-ctl-")) {
        } else if (redirectUrl) {
          return { action: "redirect", reason: REASON_SURROGATE };
        } else {
          return { action: "block", reason: REASON_MATCHED_RULE_BLOCK };
        }
      }
      if (defaultAction === "block") {
        return { action: "block", reason: REASON_DEFAULT_BLOCK };
      }
      return { action: "ignore", reason: REASON_NO_MATCH };
    }
    /**
     * Check if URL is in tracker allowlist
     * @param {string} siteUrl - The page URL
     * @param {string} requestUrl - The tracker URL
     */
    isAllowlisted(siteUrl, requestUrl) {
      if (!Object.keys(this._allowlist).length) {
        return false;
      }
      const parsedRequest = this._parseUrl(requestUrl);
      const requestDomainParts = parsedRequest.domain.split(".");
      let allowListEntry = null;
      while (requestDomainParts.length > 1) {
        const requestDomain = requestDomainParts.join(".");
        allowListEntry = this._allowlist[requestDomain];
        if (allowListEntry) break;
        requestDomainParts.shift();
      }
      if (!allowListEntry) return false;
      for (const entry of allowListEntry) {
        if (requestUrl.match(entry.rule)) {
          if (entry.domains.includes("<all>")) return true;
          try {
            const siteHost = new URL(siteUrl).hostname;
            const siteDomainParts = siteHost.split(".");
            while (siteDomainParts.length > 1) {
              if (entry.domains.includes(siteDomainParts.join("."))) {
                return true;
              }
              siteDomainParts.shift();
            }
          } catch {
          }
        }
      }
      return false;
    }
    /**
     * Get surrogate function for a pattern
     * @param {string} pattern
     * @returns {(() => void) | undefined}
     */
    getSurrogate(pattern) {
      return this._surrogateList[pattern];
    }
  };

  // src/features/tracker-protection/surrogates-generated.js
  var surrogates = {
    "ad_status.js": function() {
      (() => {
        "use strict";
        window.google_ad_status = 1;
      })();
    },
    "adsbygoogle.js": function() {
      (() => {
        if (window.adsbygoogle?.loaded === void 0) {
          window.adsbygoogle = {
            loaded: true,
            push() {
            }
          };
        }
        if (window.gapi?._pl === void 0) {
          const stub = {
            go() {
            },
            render: () => ""
          };
          window.gapi = {
            _pl: true,
            additnow: stub,
            autocomplete: stub,
            backdrop: stub,
            blogger: stub,
            commentcount: stub,
            comments: stub,
            community: stub,
            donation: stub,
            family_creation: stub,
            follow: stub,
            hangout: stub,
            health: stub,
            interactivepost: stub,
            load() {
            },
            logutil: {
              enableDebugLogging() {
              }
            },
            page: stub,
            partnersbadge: stub,
            person: stub,
            platform: {
              go() {
              }
            },
            playemm: stub,
            playreview: stub,
            plus: stub,
            plusone: stub,
            post: stub,
            profile: stub,
            ratingbadge: stub,
            recobar: stub,
            savetoandroidpay: stub,
            savetodrive: stub,
            savetowallet: stub,
            share: stub,
            sharetoclassroom: stub,
            shortlists: stub,
            signin: stub,
            signin2: stub,
            surveyoptin: stub,
            visibility: stub,
            youtube: stub,
            ytsubscribe: stub,
            zoomableimage: stub
          };
        }
        const spoofAdElements = () => {
          const insElements = document.querySelectorAll("ins.adsbygoogle");
          for (let i = 0; i < insElements.length; i++) {
            const iframeId = "aswift_" + (i + 1);
            const divId = iframeId + "_host";
            if (document.getElementById(divId) || document.getElementById(iframeId)) {
              continue;
            }
            const iframeElement = document.createElement("iframe");
            iframeElement.style.setProperty("display", "none", "important");
            iframeElement.style.setProperty("visibility", "collapse", "important");
            iframeElement.id = iframeId;
            iframeElement.setAttribute("name", iframeId);
            iframeElement.setAttribute(
              "data-google-container-id",
              "a!" + (i + 2)
            );
            iframeElement.setAttribute(
              "data-google-query-id",
              "00000000000000-00000000000"
            );
            iframeElement.setAttribute("data-load-complete", "true");
            const divElement = document.createElement("div");
            divElement.style.setProperty("display", "none", "important");
            divElement.style.setProperty("visibility", "collapse", "important");
            divElement.id = divId;
            divElement.setAttribute("title", "advertisement");
            divElement.setAttribute("aria-label", "Advertisement");
            divElement.appendChild(iframeElement);
            const insElement = insElements[i];
            insElement.style.setProperty("display", "none", "important");
            insElement.style.setProperty("visibility", "collapse", "important");
            insElement.setAttribute("data-ad-format", "auto");
            insElement.setAttribute("data-adsbygoogle-status", "done");
            insElement.setAttribute("data-ad-status", "filled");
            insElement.appendChild(divElement);
          }
        };
        if (document.readyState !== "loading") {
          spoofAdElements();
        } else {
          window.addEventListener(
            "DOMContentLoaded",
            spoofAdElements,
            { once: true }
          );
        }
      })();
    },
    "amzn_ads.js": function() {
      (() => {
        "use strict";
        if (window.amznads) {
          return;
        }
        const noop = () => {
        };
        const noopHandler = {
          get: () => {
            return noop;
          }
        };
        window.amznads = new Proxy({}, noopHandler);
        window.amzn_ads = window.amzn_ads === void 0 ? noop : window.amzn_ads;
        window.aax_write = window.aax_write === void 0 ? noop : window.aax_write;
        window.aax_render_ad = window.aax_render_ad === void 0 ? noop : window.aax_render_ad;
      })();
    },
    "amzn_apstag.js": function() {
      "use strict";
      if (!(window.apstag && window.apstag._getSlotIdToNameMapping)) {
        const _Q = window.apstag && window.apstag._Q || [];
        const newBid = (config) => {
          return {
            amznbid: "",
            amzniid: "",
            amznp: "",
            amznsz: "0x0",
            size: "0x0",
            slotID: config.slotID
          };
        };
        window.apstag = {
          _Q,
          _getSlotIdToNameMapping() {
          },
          bids() {
          },
          debug() {
          },
          deleteId() {
          },
          fetchBids(cfg, cb) {
            if (!Array.isArray(cfg && cfg.slots)) {
              return;
            }
            setTimeout(() => {
              cb(cfg.slots.map((s) => newBid(s)));
            }, 1);
          },
          init() {
          },
          punt() {
          },
          renderImp() {
          },
          renewId() {
          },
          setDisplayBids() {
          },
          targetingKeys: () => [],
          thirdPartyData: {},
          updateId() {
          }
        };
        window.apstagLOADED = true;
        const isIterable = (a2) => Array.isArray(a2) || typeof Symbol !== "undefined" && Symbol.iterator && a2[Symbol.iterator] || a2.toString() === "[object Arguments]";
        _Q.push = function(prefix, args) {
          if (isIterable(prefix) && typeof args === "undefined") {
            [prefix, ...args] = Array.from(prefix);
          }
          if (args && args.length === 1 && isIterable(args[0])) {
            args = Array.from(args[0]);
          }
          try {
            switch (prefix) {
              case "f":
                window.apstag.fetchBids(...args);
                break;
              case "i":
                window.apstag.init(...args);
                break;
            }
          } catch (e) {
            console.trace(e);
          }
        };
        for (const cmd of _Q) {
          _Q.push(cmd);
        }
      }
    },
    "analytics.js": function() {
      (() => {
        "use strict";
        const noop = () => {
        };
        const noopHandler = {
          get: function(target, prop) {
            return noop;
          }
        };
        const gaPointer = window.GoogleAnalyticsObject = window.GoogleAnalyticsObject === void 0 ? "ga" : window.GoogleAnalyticsObject;
        const datalayer = window.dataLayer;
        const Tracker = new Proxy({}, {
          get(target, prop) {
            if (prop === "get") {
              return (fieldName) => {
                if (fieldName === "linkerParam") {
                  return "_ga=1.231587807.1974034684.1435105198";
                }
                return "something";
              };
            }
            return noop;
          }
        });
        let callQueue = null;
        if (window[gaPointer] && Array.isArray(window[gaPointer].q)) {
          callQueue = window[gaPointer].q;
        }
        const ga = function() {
          const params = Array.from(arguments);
          if (params.length === 1 && typeof params[0] === "function") {
            try {
              params[0](Tracker);
            } catch (error) {
            }
            return void 0;
          }
          params.forEach((param) => {
            if (param instanceof Object && typeof param.hitCallback === "function") {
              try {
                param.hitCallback();
              } catch (error) {
              }
            }
          });
        };
        ga.answer = 42;
        ga.loaded = true;
        ga.create = function() {
          return new Proxy({}, noopHandler);
        };
        ga.getByName = function() {
          return new Proxy({}, noopHandler);
        };
        ga.getAll = function() {
          return [Tracker];
        };
        ga.remove = noop;
        window[gaPointer] = ga;
        if (datalayer && datalayer.hide && typeof datalayer.hide.end === "function") {
          try {
            datalayer.hide.end();
          } catch (error) {
          }
        }
        if (!(window.gaplugins && window.gaplugins.Linker)) {
          window.gaplugins = window.gaplugins || {};
          window.gaplugins.Linker = class {
            autoLink() {
            }
            decorate(url) {
              return url;
            }
            passthrough() {
            }
          };
        }
        if (callQueue) {
          for (const args of callQueue) {
            try {
              ga(...args);
            } catch (e) {
            }
          }
        }
      })();
    },
    "api.js": function() {
      (() => {
        const noop = () => {
        };
        const cxApiHandler = {
          get: function(target, prop) {
            if (typeof target[prop] !== "undefined") {
              return Reflect.get(...arguments);
            }
            return noop;
          }
        };
        const cxApiTarget = {
          chooseVariation: () => {
            return 0;
          }
        };
        window.cxApi = new Proxy(cxApiTarget, cxApiHandler);
      })();
    },
    "beacon.js": function() {
      (() => {
        "use strict";
        const noop = () => {
        };
        window.udm_ = noop;
        window._comscore = [];
        window.COMSCORE = {
          beacon: noop,
          purge: () => {
            window._comscore = [];
          }
        };
      })();
    },
    "chartbeat.js": function() {
      (() => {
        "use strict";
        const noop = () => {
        };
        const noopHandler = {
          get: () => {
            return noop;
          }
        };
        const noopProxy = new Proxy({}, noopHandler);
        window.pSUPERFLY = noopProxy;
        window.pSUPERFLY_mab = noopProxy;
      })();
    },
    "criteo.js": function() {
      "use strict";
      if (!(window.Criteo && window.Criteo.CallRTA)) {
        window.Criteo = {
          CallRTA() {
          },
          ComputeStandaloneDFPTargeting() {
          },
          DisplayAcceptableAdIfAdblocked() {
          },
          DisplayAd() {
          },
          GetBids() {
          },
          GetBidsForAdUnit() {
          },
          Passback: {
            RequestBids() {
            },
            RenderAd() {
            }
          },
          PubTag: {
            Adapters: {
              AMP() {
              },
              Prebid() {
              }
            },
            Context: {
              GetIdfs() {
              },
              SetIdfs() {
              }
            },
            DirectBidding: {
              DirectBiddingEvent() {
              },
              DirectBiddingSlot() {
              },
              DirectBiddingUrlBuilder() {
              },
              Size() {
              }
            },
            RTA: {
              DefaultCrtgContentName: "crtg_content",
              DefaultCrtgRtaCookieName: "crtg_rta"
            }
          },
          RenderAd() {
          },
          RequestBids() {
          },
          RequestBidsOnGoogleTagSlots() {
          },
          SetCCPAExplicitOptOut() {
          },
          SetCeh() {
          },
          SetDFPKeyValueTargeting() {
          },
          SetLineItemRanges() {
          },
          SetPublisherExt() {
          },
          SetSlotsExt() {
          },
          SetTargeting() {
          },
          SetUserExt() {
          },
          events: {
            push() {
            }
          },
          passbackEvents: [],
          usePrebidEvents: true
        };
      }
    },
    "fb-sdk.js": function() {
      (() => {
        "use strict";
        const facebookEntity = "Facebook, Inc.";
        const DEFAULT_FB_SDK_URL = "https://connect.facebook.net/en_US/sdk.js?XFBML=false";
        const originalFBURL = document?.currentScript?.src || DEFAULT_FB_SDK_URL;
        let siteInit = function() {
        };
        let fbIsEnabled = false;
        let initData = {};
        let runInit = false;
        const parseCalls = [];
        const popupName = Math.random().toString(36).replace(/[^a-z]+/g, "").substr(0, 12);
        const fbLogin = {
          callback: function() {
          },
          params: void 0,
          shouldRun: false
        };
        function messageAddon(detailObject) {
          detailObject.entity = facebookEntity;
          const event = new CustomEvent("ddg-ctp", {
            detail: detailObject,
            bubbles: false,
            cancelable: false,
            composed: false
          });
          dispatchEvent(event);
        }
        function enableFacebookSDK() {
          if (!fbIsEnabled) {
            window.FB = void 0;
            window.fbAsyncInit = function() {
              if (runInit && initData) {
                window.FB.init(initData);
              }
              siteInit();
              if (fbLogin.shouldRun) {
                window.FB.login(fbLogin.callback, fbLogin.params);
              }
            };
            const fbScript = document.createElement("script");
            fbScript.setAttribute("crossorigin", "anonymous");
            fbScript.setAttribute("async", "");
            fbScript.setAttribute("defer", "");
            fbScript.src = originalFBURL;
            fbScript.onload = function() {
              for (const node of parseCalls) {
                window.FB.XFBML.parse.apply(window.FB.XFBML, node);
              }
            };
            document.head.appendChild(fbScript);
            fbIsEnabled = true;
          } else {
            if (initData) {
              window.FB.init(initData);
            }
          }
        }
        function runFacebookLogin() {
          fbLogin.shouldRun = true;
          replaceWindowOpen();
          loginPopup();
          enableFacebookSDK();
        }
        function replaceWindowOpen() {
          const oldOpen = window.open;
          window.open = function(url, name, windowParams) {
            const u = new URL(url);
            if (u.origin === "https://www.facebook.com") {
              name = popupName;
            }
            return oldOpen.call(window, url, name, windowParams);
          };
        }
        function loginPopup() {
          const width = Math.min(window.screen.width, 450);
          const height = Math.min(window.screen.height, 450);
          const popupParams = `width=${width},height=${height},scrollbars=1,location=1`;
          window.open("about:blank", popupName, popupParams);
        }
        window.addEventListener("ddg-ctp-load-sdk", (event) => {
          if (event.detail.entity === facebookEntity) {
            enableFacebookSDK();
          }
        });
        window.addEventListener("ddg-ctp-run-login", (event) => {
          if (event.detail.entity === facebookEntity) {
            runFacebookLogin();
          }
        });
        window.addEventListener("ddg-ctp-cancel-modal", (event) => {
          if (event.detail.entity === facebookEntity) {
            fbLogin.callback({});
          }
        });
        const bufferCalls = window.FB && window.FB.__buffer && window.FB.__buffer.calls;
        function init2() {
          if (window.fbAsyncInit) {
            siteInit = window.fbAsyncInit;
            window.fbAsyncInit();
          }
          if (bufferCalls) {
            for (const [method, params] of bufferCalls) {
              if (Object.prototype.hasOwnProperty.call(window.FB, method)) {
                window.FB[method].apply(window.FB, params);
              }
            }
          }
        }
        if (!window.FB || window.FB.__buffer) {
          window.FB = {
            api: function(url, cb) {
              cb();
            },
            init: function(obj) {
              if (obj) {
                initData = obj;
                runInit = true;
                messageAddon({
                  appID: obj.appId
                });
              }
            },
            ui: function(obj, cb) {
              if (obj.method && obj.method === "share") {
                const shareLink = "https://www.facebook.com/sharer/sharer.php?u=" + obj.href;
                window.open(shareLink, "share-facebook", "width=550,height=235");
              }
              cb({});
            },
            getAccessToken: function() {
            },
            getAuthResponse: function() {
              return { status: "" };
            },
            // eslint-disable-next-line node/no-callback-literal
            getLoginStatus: function(callback) {
              callback({ status: "unknown" });
            },
            getUserID: function() {
            },
            login: function(cb, params) {
              fbLogin.callback = cb;
              fbLogin.params = params;
              messageAddon({
                action: "login"
              });
            },
            logout: function() {
            },
            AppEvents: {
              EventNames: {},
              logEvent: function(a2, b2, c) {
              },
              logPageView: function() {
              }
            },
            Event: {
              subscribe: function(event, callback) {
                if (event === "xfbml.render") {
                  callback();
                }
              },
              unsubscribe: function() {
              }
            },
            XFBML: {
              parse: function(n) {
                parseCalls.push(n);
              }
            }
          };
          if (document.readyState === "complete") {
            init2();
          } else {
            window.addEventListener("load", (event) => {
              init2();
            });
          }
        }
        window.dispatchEvent(new CustomEvent("ddg-ctp-surrogate-load"));
      })();
    },
    "ga.js": function() {
      (() => {
        "use strict";
        const noop = () => {
        };
        const noopReturnEmptyArray = () => {
          return [];
        };
        const noopHandler = {
          get: function(target, prop) {
            if (typeof target[prop] !== "undefined") {
              return Reflect.get(...arguments);
            }
            return noop;
          }
        };
        const trackerTarget = {
          _getLinkerUrl: function(arg) {
            return arg;
          }
        };
        const gaqTarget = {
          push: function(arg) {
            if (typeof arg === "function") {
              try {
                arg();
              } catch (error) {
              }
              return;
            }
            if (Array.isArray(arg) === false) {
              return;
            }
            if (arg[0] === "_link" && typeof arg[1] === "string") {
              window.location.assign(arg[1]);
            }
            if (arg[0] === "_set" && arg[1] === "hitCallback" && typeof arg[2] === "function") {
              try {
                arg[2]();
              } catch (error) {
              }
            }
          }
        };
        const gatTarget = {
          _getTracker: function() {
            return new Proxy(trackerTarget, noopHandler);
          },
          _getTrackerByName: function() {
            return new Proxy(trackerTarget, noopHandler);
          },
          _getTrackers: noopReturnEmptyArray
        };
        const gaqObj = new Proxy(gaqTarget, noopHandler);
        const gatObj = new Proxy(gatTarget, noopHandler);
        window._gat = gatObj;
        const commandQueue = window._gaq && Array.isArray(window._gaq) ? window._gaq : [];
        while (commandQueue.length > 0) {
          gaqObj.push(commandQueue.shift());
        }
        window._gaq = gaqObj;
      })();
    },
    "google-ima.js": function() {
      "use strict";
      if (!window.google || !window.google.ima || !window.google.ima.VERSION) {
        const VERSION = "3.517.2";
        const CheckCanAutoplay = (function() {
          const TEST_VIDEO = new Blob(
            [
              new Uint32Array([
                469762048,
                1887007846,
                1752392036,
                0,
                913273705,
                1717987696,
                828601953,
                -1878917120,
                1987014509,
                1811939328,
                1684567661,
                0,
                0,
                0,
                -402456576,
                0,
                256,
                1,
                0,
                0,
                256,
                0,
                0,
                0,
                256,
                0,
                0,
                0,
                64,
                0,
                0,
                0,
                0,
                0,
                0,
                33554432,
                -201261056,
                1801548404,
                1744830464,
                1684564852,
                251658241,
                0,
                0,
                0,
                0,
                16777216,
                0,
                -1,
                -1,
                0,
                0,
                0,
                0,
                256,
                0,
                0,
                0,
                256,
                0,
                0,
                0,
                64,
                5,
                53250,
                -2080309248,
                1634296941,
                738197504,
                1684563053,
                1,
                0,
                0,
                0,
                0,
                -2137614336,
                -1,
                -1,
                50261,
                754974720,
                1919706216,
                0,
                0,
                1701079414,
                0,
                0,
                0,
                1701079382,
                1851869295,
                1919249508,
                16777216,
                1852402979,
                102,
                1752004116,
                100,
                1,
                0,
                0,
                1852400676,
                102,
                1701995548,
                102,
                0,
                1,
                1819440396,
                32,
                1,
                1651799011,
                108,
                1937011607,
                100,
                0,
                1,
                1668702599,
                49,
                0,
                1,
                0,
                0,
                0,
                33555712,
                4718800,
                4718592,
                0,
                65536,
                0,
                0,
                0,
                0,
                0,
                0,
                0,
                0,
                16776984,
                1630601216,
                21193590,
                -14745500,
                1729626337,
                -1407254428,
                89161945,
                1049019,
                9453056,
                -251611125,
                27269507,
                -379058688,
                -1329024392,
                268435456,
                1937011827,
                0,
                0,
                268435456,
                1668510835,
                0,
                0,
                335544320,
                2054386803,
                0,
                0,
                0,
                268435456,
                1868788851,
                0,
                0,
                671088640,
                2019915373,
                536870912,
                2019914356,
                0,
                16777216,
                16777216,
                0,
                0,
                0
              ])
            ],
            { type: "video/mp4" }
          );
          let testVideo;
          return function() {
            if (!testVideo) {
              testVideo = document.createElement("video");
              testVideo.style = "position:absolute; width:0; height:0; left:0; right:0; z-index:-1; border:0";
              testVideo.setAttribute("muted", "muted");
              testVideo.setAttribute("playsinline", "playsinline");
              testVideo.src = URL.createObjectURL(TEST_VIDEO);
              document.body.appendChild(testVideo);
            }
            return testVideo.play();
          };
        })();
        const ima = {};
        class AdDisplayContainer {
          constructor(containerElement) {
            const divElement = document.createElement("div");
            divElement.style.setProperty("display", "none", "important");
            divElement.style.setProperty("visibility", "collapse", "important");
            containerElement.appendChild(divElement);
          }
          destroy() {
          }
          initialize() {
          }
        }
        class ImaSdkSettings {
          constructor() {
            this.c = true;
            this.f = {};
            this.i = false;
            this.l = "";
            this.p = "";
            this.r = 0;
            this.t = "";
            this.v = "";
          }
          getCompanionBackfill() {
          }
          getDisableCustomPlaybackForIOS10Plus() {
            return this.i;
          }
          getFeatureFlags() {
            return this.f;
          }
          getLocale() {
            return this.l;
          }
          getNumRedirects() {
            return this.r;
          }
          getPlayerType() {
            return this.t;
          }
          getPlayerVersion() {
            return this.v;
          }
          getPpid() {
            return this.p;
          }
          isCookiesEnabled() {
            return this.c;
          }
          setAutoPlayAdBreaks() {
          }
          setCompanionBackfill() {
          }
          setCookiesEnabled(c) {
            this.c = !!c;
          }
          setDisableCustomPlaybackForIOS10Plus(i) {
            this.i = !!i;
          }
          setFeatureFlags(f) {
            this.f = f;
          }
          setLocale(l) {
            this.l = l;
          }
          setNumRedirects(r) {
            this.r = r;
          }
          setPlayerType(t) {
            this.t = t;
          }
          setPlayerVersion(v2) {
            this.v = v2;
          }
          setPpid(p) {
            this.p = p;
          }
          setSessionId() {
          }
          setVpaidAllowed() {
          }
          setVpaidMode() {
          }
          // https://github.com/uBlockOrigin/uBlock-issues/issues/2265#issuecomment-1637094149
          getDisableFlashAds() {
          }
          setDisableFlashAds() {
          }
        }
        ImaSdkSettings.CompanionBackfillMode = {
          ALWAYS: "always",
          ON_MASTER_AD: "on_master_ad"
        };
        ImaSdkSettings.VpaidMode = {
          DISABLED: 0,
          ENABLED: 1,
          INSECURE: 2
        };
        class EventHandler {
          constructor() {
            this.listeners = /* @__PURE__ */ new Map();
          }
          _dispatch(e) {
            let listeners = this.listeners.get(e.type);
            listeners = listeners ? Array.from(listeners.values()) : [];
            for (const listener of listeners) {
              try {
                listener(e);
              } catch (r) {
                console.error(r);
              }
            }
          }
          addEventListener(types, c, options, context) {
            if (!Array.isArray(types)) {
              types = [types];
            }
            for (const t of types) {
              if (!this.listeners.has(t)) {
                this.listeners.set(t, /* @__PURE__ */ new Map());
              }
              this.listeners.get(t).set(c, c.bind(context || this));
            }
          }
          removeEventListener(types, c) {
            if (!Array.isArray(types)) {
              types = [types];
            }
            for (const t of types) {
              const typeSet = this.listeners.get(t);
              if (typeSet) {
                typeSet.delete(c);
              }
            }
          }
        }
        class AdsLoader extends EventHandler {
          constructor() {
            super();
            this.settings = new ImaSdkSettings();
          }
          contentComplete() {
          }
          destroy() {
          }
          getSettings() {
            return this.settings;
          }
          getVersion() {
            return VERSION;
          }
          requestAds() {
            CheckCanAutoplay().then(
              () => {
                const { ADS_MANAGER_LOADED } = AdsManagerLoadedEvent.Type;
                this._dispatch(new ima.AdsManagerLoadedEvent(ADS_MANAGER_LOADED));
              },
              () => {
                const e = new ima.AdError(
                  "adPlayError",
                  1205,
                  1205,
                  "The browser prevented playback initiated without user interaction."
                );
                this._dispatch(new ima.AdErrorEvent(e));
              }
            );
          }
        }
        class AdsManager extends EventHandler {
          constructor() {
            super();
            this.volume = 1;
            this._enablePreloading = false;
          }
          collapse() {
          }
          configureAdsManager() {
          }
          destroy() {
          }
          discardAdBreak() {
          }
          expand() {
          }
          focus() {
          }
          getAdSkippableState() {
            return false;
          }
          getCuePoints() {
            return [0];
          }
          getCurrentAd() {
            return currentAd;
          }
          getCurrentAdCuePoints() {
            return [];
          }
          getRemainingTime() {
            return 0;
          }
          getVolume() {
            return this.volume;
          }
          init() {
            if (this._enablePreloading) {
              this._dispatch(new ima.AdEvent(AdEvent.Type.LOADED));
            }
          }
          isCustomClickTrackingUsed() {
            return false;
          }
          isCustomPlaybackUsed() {
            return false;
          }
          pause() {
          }
          requestNextAdBreak() {
          }
          resize() {
          }
          resume() {
          }
          setVolume(v2) {
            this.volume = v2;
          }
          skip() {
          }
          start() {
            requestAnimationFrame(() => {
              for (const type of [
                AdEvent.Type.LOADED,
                AdEvent.Type.STARTED,
                AdEvent.Type.CONTENT_PAUSE_REQUESTED,
                AdEvent.Type.AD_BUFFERING,
                AdEvent.Type.FIRST_QUARTILE,
                AdEvent.Type.MIDPOINT,
                AdEvent.Type.THIRD_QUARTILE,
                AdEvent.Type.COMPLETE,
                AdEvent.Type.ALL_ADS_COMPLETED,
                AdEvent.Type.CONTENT_RESUME_REQUESTED
              ]) {
                try {
                  this._dispatch(new ima.AdEvent(type));
                } catch (e) {
                  console.error(e);
                }
              }
            });
          }
          stop() {
          }
          updateAdsRenderingSettings() {
          }
        }
        class AdsRenderingSettings {
        }
        class AdsRequest {
          constructor() {
            this.omidAccessModeRules = {};
          }
          setAdWillAutoPlay() {
          }
          setAdWillPlayMuted() {
          }
          setContinuousPlayback() {
          }
        }
        class AdPodInfo {
          getAdPosition() {
            return 1;
          }
          getIsBumper() {
            return false;
          }
          getMaxDuration() {
            return -1;
          }
          getPodIndex() {
            return 1;
          }
          getTimeOffset() {
            return 0;
          }
          getTotalAds() {
            return 1;
          }
        }
        class Ad {
          constructor() {
            this._pi = new AdPodInfo();
          }
          getAdId() {
            return "";
          }
          getAdPodInfo() {
            return this._pi;
          }
          getAdSystem() {
            return "";
          }
          getAdvertiserName() {
            return "";
          }
          getApiFramework() {
            return null;
          }
          getCompanionAds() {
            return [];
          }
          getContentType() {
            return "";
          }
          getCreativeAdId() {
            return "";
          }
          getCreativeId() {
            return "";
          }
          getDealId() {
            return "";
          }
          getDescription() {
            return "";
          }
          getDuration() {
            return 8.5;
          }
          getHeight() {
            return 0;
          }
          getMediaUrl() {
            return null;
          }
          getMinSuggestedDuration() {
            return -2;
          }
          getSkipTimeOffset() {
            return -1;
          }
          getSurveyUrl() {
            return null;
          }
          getTitle() {
            return "";
          }
          getTraffickingParameters() {
            return {};
          }
          getTraffickingParametersString() {
            return "";
          }
          getUiElements() {
            return [""];
          }
          getUniversalAdIdRegistry() {
            return "unknown";
          }
          getUniversalAdIds() {
            return [new UniversalAdIdInfo()];
          }
          getUniversalAdIdValue() {
            return "unknown";
          }
          getVastMediaBitrate() {
            return 0;
          }
          getVastMediaHeight() {
            return 0;
          }
          getVastMediaWidth() {
            return 0;
          }
          getWidth() {
            return 0;
          }
          getWrapperAdIds() {
            return [""];
          }
          getWrapperAdSystems() {
            return [""];
          }
          getWrapperCreativeIds() {
            return [""];
          }
          isLinear() {
            return true;
          }
          isSkippable() {
            return true;
          }
        }
        class CompanionAd {
          getAdSlotId() {
            return "";
          }
          getContent() {
            return "";
          }
          getContentType() {
            return "";
          }
          getHeight() {
            return 1;
          }
          getWidth() {
            return 1;
          }
        }
        class AdError {
          constructor(type, code, vast, message) {
            this.errorCode = code;
            this.message = message;
            this.type = type;
            this.vastErrorCode = vast;
          }
          getErrorCode() {
            return this.errorCode;
          }
          getInnerError() {
            return null;
          }
          getMessage() {
            return this.message;
          }
          getType() {
            return this.type;
          }
          getVastErrorCode() {
            return this.vastErrorCode;
          }
          toString() {
            return `AdError ${this.errorCode}: ${this.message}`;
          }
        }
        AdError.ErrorCode = {};
        AdError.Type = {};
        const currentAd = null;
        class AdEvent {
          constructor(type) {
            this.type = type;
          }
          getAd() {
            return currentAd;
          }
          getAdData() {
            return {};
          }
        }
        AdEvent.Type = {
          AD_BREAK_READY: "adBreakReady",
          AD_BUFFERING: "adBuffering",
          AD_CAN_PLAY: "adCanPlay",
          AD_METADATA: "adMetadata",
          AD_PROGRESS: "adProgress",
          ALL_ADS_COMPLETED: "allAdsCompleted",
          CLICK: "click",
          COMPLETE: "complete",
          CONTENT_PAUSE_REQUESTED: "contentPauseRequested",
          CONTENT_RESUME_REQUESTED: "contentResumeRequested",
          DURATION_CHANGE: "durationChange",
          EXPANDED_CHANGED: "expandedChanged",
          FIRST_QUARTILE: "firstQuartile",
          IMPRESSION: "impression",
          INTERACTION: "interaction",
          LINEAR_CHANGE: "linearChange",
          LINEAR_CHANGED: "linearChanged",
          LOADED: "loaded",
          LOG: "log",
          MIDPOINT: "midpoint",
          PAUSED: "pause",
          RESUMED: "resume",
          SKIPPABLE_STATE_CHANGED: "skippableStateChanged",
          SKIPPED: "skip",
          STARTED: "start",
          THIRD_QUARTILE: "thirdQuartile",
          USER_CLOSE: "userClose",
          VIDEO_CLICKED: "videoClicked",
          VIDEO_ICON_CLICKED: "videoIconClicked",
          VIEWABLE_IMPRESSION: "viewable_impression",
          VOLUME_CHANGED: "volumeChange",
          VOLUME_MUTED: "mute"
        };
        class AdErrorEvent {
          constructor(error) {
            this.type = "adError";
            this.error = error;
          }
          getError() {
            return this.error;
          }
          getUserRequestContext() {
            return {};
          }
        }
        AdErrorEvent.Type = {
          AD_ERROR: "adError"
        };
        const manager = new AdsManager();
        class AdsManagerLoadedEvent {
          constructor(type) {
            this.type = type;
          }
          getAdsManager(c, settings) {
            if (settings && settings.enablePreloading) {
              manager._enablePreloading = true;
            }
            return manager;
          }
          getUserRequestContext() {
            return {};
          }
        }
        AdsManagerLoadedEvent.Type = {
          ADS_MANAGER_LOADED: "adsManagerLoaded"
        };
        class CustomContentLoadedEvent {
        }
        CustomContentLoadedEvent.Type = {
          CUSTOM_CONTENT_LOADED: "deprecated-event"
        };
        class CompanionAdSelectionSettings {
        }
        CompanionAdSelectionSettings.CreativeType = {
          ALL: "All",
          FLASH: "Flash",
          IMAGE: "Image"
        };
        CompanionAdSelectionSettings.ResourceType = {
          ALL: "All",
          HTML: "Html",
          IFRAME: "IFrame",
          STATIC: "Static"
        };
        CompanionAdSelectionSettings.SizeCriteria = {
          IGNORE: "IgnoreSize",
          SELECT_EXACT_MATCH: "SelectExactMatch",
          SELECT_NEAR_MATCH: "SelectNearMatch"
        };
        class AdCuePoints {
          getCuePoints() {
            return [];
          }
        }
        class AdProgressData {
        }
        class UniversalAdIdInfo {
          getAdIdRegistry() {
            return "";
          }
          getAdIdValue() {
            return "";
          }
        }
        Object.assign(ima, {
          AdCuePoints,
          AdDisplayContainer,
          AdError,
          AdErrorEvent,
          AdEvent,
          AdPodInfo,
          AdProgressData,
          AdsLoader,
          AdsManager: manager,
          AdsManagerLoadedEvent,
          AdsRenderingSettings,
          AdsRequest,
          CompanionAd,
          CompanionAdSelectionSettings,
          CustomContentLoadedEvent,
          gptProxyInstance: {},
          ImaSdkSettings,
          OmidAccessMode: {
            DOMAIN: "domain",
            FULL: "full",
            LIMITED: "limited"
          },
          OmidVerificationVendor: {
            1: "OTHER",
            2: "GOOGLE",
            GOOGLE: 2,
            OTHER: 1
          },
          settings: new ImaSdkSettings(),
          UiElements: {
            AD_ATTRIBUTION: "adAttribution",
            COUNTDOWN: "countdown"
          },
          UniversalAdIdInfo,
          VERSION,
          ViewMode: {
            FULLSCREEN: "fullscreen",
            NORMAL: "normal"
          }
        });
        if (!window.google) {
          window.google = {};
        }
        window.google.ima = ima;
      }
    },
    "gpt.js": function() {
      (() => {
        "use strict";
        const noop = () => {
        };
        const noopReturnNull = () => {
          return null;
        };
        const noopReturnEmptyArray = () => {
          return [];
        };
        const noopReturnEmptyString = () => {
          return "";
        };
        const noopReturnThis = function() {
          return this;
        };
        const noopHandler = {
          get: function(target, prop, receiver) {
            if (typeof target[prop] !== "undefined") {
              return Reflect.get(...arguments);
            }
            return noop;
          }
        };
        const noopReturnThisHandler = {
          get: function(target, prop, receiver) {
            if (typeof target[prop] !== "undefined") {
              return Reflect.get(...arguments);
            }
            return noopReturnThis;
          }
        };
        const passbackTarget = {
          display: noop,
          get: noopReturnNull
        };
        let targeting = {};
        function setTargeting(key, value) {
          const val = Array.isArray(value) ? value : [value];
          targeting[key] = val;
        }
        function getTargeting(key) {
          if (key in targeting) {
            return targeting[key];
          }
          return [];
        }
        function getTargetingKeys() {
          return Object.keys(targeting);
        }
        function clearTargeting(key) {
          if (key) {
            targeting[key] = [];
          } else {
            targeting = {};
          }
        }
        const pubadsTarget = {
          addEventListener: noopReturnThis,
          clearCategoryExclusions: noopReturnThis,
          clearTagForChildDirectedTreatment: noopReturnThis,
          clearTargeting,
          definePassback: function() {
            return new Proxy(passbackTarget, noopReturnThisHandler);
          },
          defineOutOfPagePassback: function() {
            return new Proxy(passbackTarget, noopReturnThisHandler);
          },
          get: noopReturnNull,
          getAttributeKeys: noopReturnEmptyArray,
          getTargetingKeys,
          getSlots: noopReturnEmptyArray,
          set: noopReturnThis,
          setCategoryExclusion: noopReturnThis,
          setCookieOptions: noopReturnThis,
          setForceSafeFrame: noopReturnThis,
          setLocation: noopReturnThis,
          setPublisherProvidedId: noopReturnThis,
          setRequestNonPersonalizedAds: noopReturnThis,
          setSafeFrameConfig: noopReturnThis,
          setTagForChildDirectedTreatment: noopReturnThis,
          setTargeting,
          getTargeting,
          setVideoContent: noopReturnThis
        };
        const companionadsTarget = {
          addEventListener: noopReturnThis
        };
        const sizeMappingTarget = {
          build: noopReturnNull
        };
        const contentTarget = {
          addEventListener: noopReturnThis
        };
        const slotTarget = {
          get: noopReturnNull,
          getAdUnitPath: noopReturnEmptyArray,
          getAttributeKeys: noopReturnEmptyArray,
          getCategoryExclusions: noopReturnEmptyArray,
          getDomId: noopReturnEmptyString,
          getSlotElementId: noopReturnEmptyString,
          getTargeting,
          getTargetingKeys
        };
        const gptObj = {
          _loadStarted_: true,
          apiReady: true,
          pubadsReady: true,
          cmd: [],
          pubads: function() {
            return new Proxy(pubadsTarget, noopHandler);
          },
          companionAds: function() {
            return new Proxy(companionadsTarget, noopHandler);
          },
          sizeMapping: function() {
            return new Proxy(sizeMappingTarget, noopReturnThisHandler);
          },
          content: function() {
            return new Proxy(contentTarget, noopHandler);
          },
          defineSlot: function() {
            return new Proxy(slotTarget, noopReturnThisHandler);
          },
          defineOutOfPageSlot: function() {
            return new Proxy(slotTarget, noopReturnThisHandler);
          },
          defineUnit: noopReturnNull,
          destroySlots: noop,
          disablePublisherConsole: noop,
          display: noop,
          enableServices: noop,
          getVersion: noopReturnEmptyString,
          setAdIframeTitle: noop
        };
        const commandQueue = window.googletag && window.googletag.cmd.length ? window.googletag.cmd : [];
        gptObj.cmd.push = function(arg) {
          if (typeof arg === "function") {
            try {
              arg();
            } catch (error) {
            }
          }
          return 1;
        };
        window.googletag = gptObj;
        while (commandQueue.length > 0) {
          gptObj.cmd.push(commandQueue.shift());
        }
      })();
    },
    "gtm.js": function() {
      (() => {
        "use strict";
        const noop = () => {
        };
        const datalayer = window.dataLayer;
        window.ga = window.ga === void 0 ? noop : window.ga;
        if (datalayer) {
          if (typeof datalayer.push === "function") {
            datalayer.push = (obj) => {
              if (typeof obj === "object" && typeof obj.eventCallback === "function") {
                const timeout = obj.eventTimeout || 10;
                try {
                  setTimeout(obj.eventCallback, timeout);
                } catch (error) {
                }
              }
            };
          }
          if (datalayer.hide && datalayer.hide.end) {
            try {
              datalayer.hide.end();
            } catch (error) {
            }
          }
        }
      })();
    },
    "inpage_linkid.js": function() {
      (() => {
        const gaqObj = {
          push: () => {
          }
        };
        window._gaq = window._gaq === void 0 ? gaqObj : window._gaq;
      })();
    },
    "nielsen.js": function() {
      "use strict";
      if (!window.nol_t) {
        const cid = "";
        let domain = "";
        let schemeHost = "";
        let scriptName = "";
        try {
          const url = document?.currentScript?.src;
          const { pathname, protocol, host } = new URL(url);
          domain = host.split(".").slice(0, -2).join(".");
          schemeHost = `${protocol}//${host}/`;
          scriptName = pathname.split("/").pop();
        } catch (_2) {
        }
        class NolTracker {
          constructor() {
            this.CONST = {
              max_tags: 20
            };
            this.feat = {};
            this.globals = {
              cid,
              content: "0",
              defaultApidFile: "config250",
              defaultErrorParams: {
                nol_vcid: "c00",
                nol_clientid: ""
              },
              domain,
              fpidSfCodeList: [""],
              init() {
              },
              tagCurrRetry: -1,
              tagMaxRetry: 3,
              wlCurrRetry: -1,
              wlMaxRetry: 3
            };
            this.pmap = [];
            this.pvar = {
              cid,
              content: "0",
              cookies_enabled: "n",
              server: domain
            };
            this.scriptName = [scriptName];
            this.version = "6.0.107";
          }
          addScript() {
          }
          catchLinkOverlay() {
          }
          clickEvent() {
          }
          clickTrack() {
          }
          // eslint-disable-next-line camelcase
          do_sample() {
          }
          downloadEvent() {
          }
          eventTrack() {
          }
          filter() {
          }
          fireToUrl() {
          }
          getSchemeHost() {
            return schemeHost;
          }
          getVersion() {
          }
          iframe() {
          }
          // eslint-disable-next-line camelcase
          in_sample() {
            return true;
          }
          injectBsdk() {
          }
          invite() {
          }
          linkTrack() {
          }
          mergeFeatures() {
          }
          pageEvent() {
          }
          pause() {
          }
          populateWhitelist() {
          }
          post() {
          }
          postClickTrack() {
          }
          postData() {
          }
          postEvent() {
          }
          postEventTrack() {
          }
          postLinkTrack() {
          }
          prefix() {
            return "";
          }
          processDdrsSvc() {
          }
          random() {
          }
          record() {
            return this;
          }
          regLinkOverlay() {
          }
          regListen() {
          }
          retrieveCiFileViaCors() {
          }
          sectionEvent() {
          }
          sendALink() {
          }
          sendForm() {
          }
          sendIt() {
          }
          slideEvent() {
          }
          whitelistAssigned() {
          }
        }
        ;
        window.nol_t = () => {
          return new NolTracker();
        };
      }
    },
    "noop.js": function() {
      (() => {
        "use strict";
      })();
    },
    "outbrain.js": function() {
      (() => {
        "use strict";
        const noop = () => {
        };
        const noopHandler = {
          get: () => {
            return noop;
          }
        };
        const noopObrExternHandler = {
          get: function(target, prop, receiver) {
            if (prop === "video" || prop === "feed" || prop === "recReasons") {
              return Reflect.get(...arguments);
            }
            return noop;
          }
        };
        const noopProxy = new Proxy({}, noopHandler);
        const obrExternTarget = {
          video: {
            getVideoRecs: noop,
            initInPlayerWidget: noop,
            videoClicked: noop
          },
          feed: {
            loadNextChunk: noop
          },
          recReasons: {
            backFromScopedWidget: noop,
            loadScopedWidget: noop,
            onRecFollowClick: noop,
            onRecLinkHover: noop,
            onRecLinkHoverOut: noop
          }
        };
        const obrObj = {
          ready: true,
          error: noop,
          extern: new Proxy(obrExternTarget, noopObrExternHandler),
          display: noopProxy,
          controller: noopProxy,
          printLog: noop,
          IntersectionObserver: noop,
          proxy: noopProxy,
          languageManager: noopProxy
        };
        window.OBR$ = noop;
        window.OB_releaseVer = "200037";
        window.OBR = window.OBR === void 0 ? obrObj : window.OBR;
        window.OB_PROXY = window.OB_PROXY === void 0 ? noopProxy : window.OB_PROXY;
        window.outbrain = window.outbrain === void 0 ? noopProxy : window.outbrain;
        window.outbrain_rater = window.outbrain_rater === void 0 ? noopProxy : window.outbrain_rater;
      })();
    },
    "youtube-iframe-api.js": function() {
      (() => {
        "use strict";
        if (typeof YT !== "undefined") {
          return;
        }
        const youtubeEntityName = "Youtube";
        const iframeAPIURL = "https://www.youtube.com/iframe_api";
        const defaultHeight = 640;
        const defaultWidth = 390;
        let realOnYouTubeIframeAPIReady;
        let RealYTPlayer = null;
        let RealYTGet = null;
        let youTubeIframeAPILoaded = false;
        let youTubeIframeAPILoadingPromise = null;
        const mockPlayerByVideoElement = /* @__PURE__ */ new WeakMap();
        const onReadyListenerByVideoElement = /* @__PURE__ */ new WeakMap();
        const onStateChangeListenerByVideoElement = /* @__PURE__ */ new WeakMap();
        const otherEventListenersByVideoElement = /* @__PURE__ */ new WeakMap();
        const videoElementsByID = /* @__PURE__ */ new Map();
        const videoElementByPlaceholderElement = /* @__PURE__ */ new Map();
        const placeholderElementByVideoElement = /* @__PURE__ */ new Map();
        function* allVideoElements() {
          yield* videoElementByPlaceholderElement.values();
          yield* videoElementsByID.values();
        }
        function handleDeferredVideoLoad(target, url, eventListeners) {
          const fakeVideoLoad = () => {
            const listeners = otherEventListenersByVideoElement.get(target) || [];
            for (const [eventName, listener] of listeners) {
              switch (eventName) {
                case "onAutoplayBlocked":
                  listener({ target: this });
                  break;
                case "onStateChange":
                  listener({ target: this, data: window.YT.PlayerState.PAUSED });
                  break;
              }
            }
          };
          const fakeStateChange = (state) => {
            const listeners = otherEventListenersByVideoElement.get(target) || [];
            for (const [eventName, listener] of listeners) {
              if (eventName === "onStateChange") {
                listener({ target: this, data: state });
                break;
              }
            }
          };
          this.getIframe = () => target;
          this.loadVideoById = (videoId) => {
            url.pathname = "/embed/" + encodeURIComponent(videoId);
            target.src = url.href;
            fakeVideoLoad();
          };
          this.loadVideoByUrl = (videoUrl) => {
            url.pathname = new URL(videoUrl).pathname;
            target.src = url.href;
            fakeVideoLoad();
          };
          this.addEventListener = (eventName, listener) => {
            if (typeof listener !== "function") {
              listener = window[listener.toString()];
            }
            if (typeof listener !== "function") {
              return;
            }
            if (!otherEventListenersByVideoElement.has(target)) {
              otherEventListenersByVideoElement.set(target, []);
            }
            otherEventListenersByVideoElement.get(target).push([eventName, listener]);
          };
          for (const eventName of Object.keys(eventListeners)) {
            if (eventName === "onReady") {
              continue;
            }
            this.addEventListener(eventName, eventListeners[eventName]);
          }
          this.playVideo = fakeStateChange.bind(this, window.YT.PlayerState.PLAYING);
          this.pauseVideo = fakeStateChange.bind(this, window.YT.PlayerState.PAUSED);
          this.stopVideo = fakeStateChange.bind(this, window.YT.PlayerState.ENDED);
          this.getCurrentTime = () => 0;
          this.getDuration = () => 0;
          this.removeEventListener = () => {
          };
          eventListeners.onReady({ target: this });
        }
        function fakeYTGet(id) {
          if (RealYTGet) {
            const player = RealYTGet(id);
            if (player) {
              return player;
            }
          }
          for (const videoElement of allVideoElements()) {
            const player = mockPlayerByVideoElement.get(videoElement);
            if (player) {
              return player;
            }
          }
          return void 0;
        }
        function Player(target, config = {}, ...rest) {
          if (youTubeIframeAPILoaded) {
            return new RealYTPlayer(target, config, ...rest);
          }
          let { height, width, videoId, playerVars = {}, events } = config;
          if (!(target instanceof Element)) {
            const orignalTarget = target;
            target = document.getElementById(orignalTarget);
            if (!target) {
              for (const videoElement of allVideoElements()) {
                if (videoElement.id == orignalTarget) {
                  target = videoElement;
                  break;
                }
              }
            }
          }
          if (videoElementByPlaceholderElement.has(target)) {
            target = videoElementByPlaceholderElement.get(target);
          }
          if (!target) {
            throw new Error("Target not found");
          }
          const url = new URL(window.YTConfig.host);
          url.pathname = "/embed/";
          if (target instanceof HTMLIFrameElement) {
            let existingUrl;
            try {
              existingUrl = new URL(target.src);
            } catch (e) {
            }
            if (existingUrl?.hostname === "youtube.com" || existingUrl?.hostname === "youtube-nocookie.com" || existingUrl?.hostname === "www.youtube.com" || existingUrl?.hostname === "www.youtube-nocookie.com") {
              if (existingUrl.pathname.startsWith("/embed/")) {
                videoId = videoId || existingUrl.pathname.substr(7);
              }
              for (const [key, value] of existingUrl.searchParams) {
                url.searchParams.set(key, value);
              }
            }
          }
          if (!placeholderElementByVideoElement.has(target)) {
            if (!playerVars.list && videoId) {
              url.pathname += encodeURIComponent(videoId);
            }
            for (const [key, value] of Object.entries(playerVars)) {
              url.searchParams.set(key, value);
            }
            url.searchParams.set("enablejsapi", "1");
            if (target instanceof HTMLIFrameElement) {
              target.src = url.href;
            } else {
              const videoIframe = document.createElement("iframe");
              videoIframe.height = height?.toString() || defaultHeight;
              videoIframe.width = width?.toString() || defaultWidth;
              videoIframe.src = url.href;
              if (target.id) {
                videoIframe.id = target.id;
              }
              target.replaceWith(videoIframe);
              target = videoIframe;
            }
            target.dispatchEvent(new CustomEvent("ddg-ctp-replace-element"));
          }
          if (events) {
            if (events.onReady) {
              if (!playerVars.list && !videoId) {
                window.setTimeout(
                  handleDeferredVideoLoad.bind(
                    this,
                    target,
                    url,
                    events
                  ),
                  0
                );
              } else {
                onReadyListenerByVideoElement.set(target, events.onReady);
              }
            }
            if (events.onStateChange) {
              onStateChangeListenerByVideoElement.set(target, events.onStateChange);
            }
          }
          mockPlayerByVideoElement.set(target, this);
          this.playerInfo = {};
          return this;
        }
        window.YTConfig = {
          host: "https://www.youtube.com"
        };
        window.YT = {
          loading: 1,
          loaded: 1,
          Player,
          PlayerState: {
            UNSTARTED: -1,
            ENDED: 0,
            PLAYING: 1,
            PAUSED: 2,
            BUFFERING: 3,
            CUED: 5
          },
          setConfig(config) {
            for (const key of Object.keys(config)) {
              window.YTConfig[key] = config[key];
            }
          },
          get: fakeYTGet,
          ready() {
          },
          scan() {
          },
          subscribe() {
          },
          unsubscribe() {
          }
        };
        function ensureYouTubeIframeAPILoaded() {
          if (youTubeIframeAPILoaded) {
            return Promise.resolve();
          }
          if (youTubeIframeAPILoadingPromise) {
            return youTubeIframeAPILoadingPromise;
          }
          const loadingPromise = new Promise((resolve, reject) => {
            window.onYouTubeIframeAPIReady = resolve;
          }).then(() => {
            window.onYouTubeIframeAPIReady = realOnYouTubeIframeAPIReady;
            RealYTPlayer = window.YT.Player;
            RealYTGet = window.YT.get;
            window.YT.get = fakeYTGet;
            youTubeIframeAPILoaded = true;
            youTubeIframeAPILoadingPromise = null;
          });
          delete window.YT;
          const script = document.createElement("script");
          script.src = iframeAPIURL;
          document.body.appendChild(script);
          youTubeIframeAPILoadingPromise = loadingPromise;
          return loadingPromise;
        }
        function onClickToPlayReady() {
          realOnYouTubeIframeAPIReady = window.onYouTubeIframeAPIReady;
          if (typeof realOnYouTubeIframeAPIReady === "function") {
            realOnYouTubeIframeAPIReady();
          }
        }
        function onElementAnnounced(name) {
          return ({
            target,
            detail: {
              entity,
              widgetID: videoID,
              replaceSettings: { type: replaceType }
            }
          }) => {
            if (entity !== youtubeEntityName || replaceType !== "youtube-video") {
              return;
            }
            let entry = videoElementsByID.get(videoID);
            if (entry) {
              entry[name] = target;
              videoElementByPlaceholderElement.set(entry.placeholder, entry.video);
              placeholderElementByVideoElement.set(entry.video, entry.placeholder);
              videoElementsByID.delete(videoID);
            } else {
              entry = { [name]: target };
              videoElementsByID.set(videoID, entry);
            }
          };
        }
        async function onPlaceholderClicked({
          target,
          detail: {
            entity,
            replaceSettings: { type: replaceType }
          }
        }) {
          if (entity !== youtubeEntityName || replaceType !== "youtube-video") {
            return;
          }
          await ensureYouTubeIframeAPILoaded();
          const mockPlayer = mockPlayerByVideoElement.get(target);
          if (!mockPlayer) {
            return;
          }
          const onReadyListener = onReadyListenerByVideoElement.get(target);
          const onStateChangeListener = onStateChangeListenerByVideoElement.get(target);
          const otherEventListeners = otherEventListenersByVideoElement.get(target);
          const config = { events: {} };
          if (onStateChangeListener && !otherEventListeners) {
            config.events.onStateChange = onStateChangeListener;
          }
          let realPlayer;
          config.events.onReady = (...args) => {
            const properties = Object.getOwnPropertyDescriptors(realPlayer);
            for (const [property, descriptor] of Object.entries(properties)) {
              if (Object.prototype.hasOwnProperty.call(descriptor, "value") && typeof descriptor.value !== "function" && !descriptor.get && !descriptor.set) {
                delete descriptor.writable;
                delete descriptor.value;
                descriptor.get = () => realPlayer[property];
                descriptor.set = (newValue) => {
                  realPlayer[property] = newValue;
                };
              } else {
                for (const key of ["get", "set", "value"]) {
                  const value = descriptor[key];
                  if (typeof value === "function") {
                    descriptor[key] = value.bind(realPlayer);
                  }
                }
              }
            }
            delete this.playerInfo;
            Object.defineProperties(mockPlayer, properties);
            mockPlayer.__proto__ = realPlayer;
            if (onReadyListener) {
              onReadyListener(...args);
            }
            if (otherEventListeners) {
              for (const [eventName, eventListener] of otherEventListeners) {
                if (eventName === "onStateChange") {
                  let loading = true;
                  realPlayer.addEventListener(eventName, ({ target: target2, data }) => {
                    if (loading) {
                      if (data === window.YT.PlayerState.PLAYING || data === window.YT.PlayerState.ENDED) {
                        loading = false;
                      } else {
                        return;
                      }
                    }
                    eventListener({ target: target2, data });
                  });
                } else {
                  realPlayer.addEventListener(eventName, eventListener);
                }
              }
            }
          };
          realPlayer = new RealYTPlayer(target, config);
          onReadyListenerByVideoElement.delete(target);
          onStateChangeListenerByVideoElement.delete(target);
        }
        window.addEventListener(
          "ddg-ctp-ready",
          onClickToPlayReady,
          { once: true }
        );
        window.addEventListener(
          "ddg-ctp-tracking-element",
          onElementAnnounced("video"),
          { capture: true }
        );
        window.addEventListener(
          "ddg-ctp-placeholder-element",
          onElementAnnounced("placeholder"),
          { capture: true }
        );
        window.addEventListener(
          "ddg-ctp-placeholder-clicked",
          onPlaceholderClicked,
          { capture: true }
        );
        window.dispatchEvent(new CustomEvent("ddg-ctp-surrogate-load"));
      })();
    }
  };

  // src/features/tracker-protection.js
  function getTabURL() {
    let framingOrigin = null;
    try {
      framingOrigin = globalThis.top?.location.href;
    } catch {
      framingOrigin = globalThis.document.referrer;
      if ("ancestorOrigins" in globalThis.location && globalThis.location.ancestorOrigins.length) {
        framingOrigin = globalThis.location.ancestorOrigins.item(globalThis.location.ancestorOrigins.length - 1);
      }
    }
    try {
      return framingOrigin ? new URL(framingOrigin) : null;
    } catch {
      return null;
    }
  }
  var TrackerProtection = class extends ContentFeature {
    init() {
      this._resolver = null;
      this._seenUrls = /* @__PURE__ */ new Set();
      this._topLevelUrl = null;
      this._blockingEnabled = true;
      this._isUnprotectedDomain = false;
      this._observer = null;
      this._surrogateInjectionEnabled = this.isSurrogateInjectionEnabled();
      this._topLevelUrl = getTabURL();
      if (!this._topLevelUrl) {
        return;
      }
      this._blockingEnabled = this._isStateEnabled(
        /** @type {import('../utils.js').FeatureState | undefined} */
        this.bundledConfig?.features?.contentBlocking?.state
      );
      if (!this._blockingEnabled) {
        this.log.info("Tracker blocking disabled via config");
        return;
      }
      const surrogates2 = surrogates;
      const trackerData = this.args?.trackerData;
      if (!trackerData) {
        return;
      }
      const rawAllowlist = this.bundledConfig?.features?.trackerAllowlist?.settings?.allowlistedTrackers || {};
      const allowlist = objectFromEntries(
        objectEntries(rawAllowlist).filter(([, v2]) => v2?.rules).map(([k, v2]) => [k, v2.rules])
      );
      this._resolver = new TrackerResolver({
        trackerData,
        surrogates: surrogates2,
        allowlist
      });
      const exceptions = this.bundledConfig?.features?.trackerProtection?.exceptions || [];
      this._isUnprotectedDomain = isUnprotectedDomain(this._topLevelUrl.hostname, exceptions) || !!this.args?.site?.allowlisted;
      this._ctlEnabled = this._isStateEnabled(
        /** @type {import('../utils.js').FeatureState | undefined} */
        this.bundledConfig?.features?.clickToLoad?.state
      );
      this._setupInterception();
    }
    /**
     * Whether to inject surrogates: the config setting allows it and native hasn't turned it off.
     * @returns {boolean}
     */
    isSurrogateInjectionEnabled() {
      return this.getFeatureSettingEnabled("surrogateInjection", "enabled") && this.args?.disableScriptSurrogateInjection !== true;
    }
    /**
     * Set up resource interception for tracker detection.
     * Covers scripts, images, XHR, fetch, iframes, and link elements.
     */
    _setupInterception() {
      this._setupMutationObserver();
      this._setupXHRInterception();
      this._setupFetchInterception();
      this._setupImageSrcInterception();
      if (document.readyState === "complete") {
        this._processPageOnLoad();
      } else {
        window.addEventListener("load", () => this._processPageOnLoad(), { once: true });
        if (document.readyState === "loading") {
          document.addEventListener("DOMContentLoaded", () => this._scanExistingScripts(), { once: true });
        } else {
          this._scanExistingScripts();
        }
      }
    }
    _setupMutationObserver() {
      this._observer = new MutationObserver((records) => {
        for (const record of records) {
          for (const node of record.addedNodes) {
            this._processAddedNode(node);
          }
          if (record.target instanceof HTMLScriptElement && record.attributeName === "src") {
            this._checkAndBlock(record.target.src, "script", record.target);
          }
        }
      });
      const startObserving = () => {
        if (document.documentElement && this._observer) {
          this._observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributeFilter: ["src"]
          });
        }
      };
      if (document.documentElement) {
        startObserving();
      } else {
        document.addEventListener("DOMContentLoaded", startObserving, { once: true });
      }
    }
    _setupXHRInterception() {
      const reportResource = this._reportResource.bind(this);
      const xhrUrls = /* @__PURE__ */ new WeakMap();
      const xhrTracked = /* @__PURE__ */ new WeakSet();
      const wrappedOpen = function(originalOpen, ...args) {
        try {
          if (args.length > 1) {
            xhrUrls.set(this, String(args[1]));
          }
        } catch {
        }
        return originalOpen.apply(this, args);
      };
      this.wrapMethod(XMLHttpRequest.prototype, "open", wrappedOpen);
      const wrappedSend = function(originalSend, ...args) {
        try {
          if (!xhrTracked.has(this)) {
            xhrTracked.add(this);
            this.addEventListener("error", () => {
              reportResource(xhrUrls.get(this) || "", "xmlhttprequest", true);
            });
          }
        } catch {
        }
        return originalSend.apply(this, args);
      };
      this.wrapMethod(XMLHttpRequest.prototype, "send", wrappedSend);
    }
    _setupFetchInterception() {
      const reportResource = this._reportResource.bind(this);
      const wrappedFetch = function(originalFetch, ...args) {
        try {
          if (args.length > 0) {
            const input = args[0];
            if (typeof input === "string") {
              reportResource(input, "fetch", false);
            } else if (input instanceof URL) {
              reportResource(input.href, "fetch", false);
            } else if (input?.url) {
              reportResource(input.url, "fetch", false);
            }
          }
        } catch {
        }
        return originalFetch.apply(this, args);
      };
      this.wrapMethod(globalThis, "fetch", wrappedFetch);
    }
    _setupImageSrcInterception() {
      const reportResource = this._reportResource.bind(this);
      const imgProto = HTMLImageElement.prototype;
      const originalDescriptor = Object.getOwnPropertyDescriptor(imgProto, "src");
      if (!originalDescriptor?.get || !originalDescriptor?.set) return;
      const imgTracked = /* @__PURE__ */ new WeakSet();
      const origGet = originalDescriptor.get;
      const origSet = originalDescriptor.set;
      const srcGet = function() {
        return origGet.call(this);
      };
      const srcSet = function(value) {
        try {
          if (!imgTracked.has(this)) {
            imgTracked.add(this);
            this.addEventListener("error", () => {
              reportResource(origGet.call(this), "image", true);
            });
          }
        } catch {
        }
        origSet.call(this, value);
      };
      objectDefineProperty(srcGet, "name", { value: origGet.name, configurable: true });
      objectDefineProperty(srcSet, "name", { value: origSet.name, configurable: true });
      this.wrapProperty(imgProto, "src", {
        get: wrapToString(srcGet, origGet),
        set: wrapToString(srcSet, origSet)
      });
    }
    /**
     * Process a node added to the DOM, including any nested scripts/images.
     * @param {Node} node
     */
    _processAddedNode(node) {
      if (node instanceof HTMLScriptElement) {
        if (node.src) this._checkAndBlock(node.src, "script", node);
        return;
      }
      if (node instanceof HTMLImageElement) {
        if (node.src) this._reportResource(node.src, "image", false);
        return;
      }
      if (node instanceof Element) {
        for (const script of node.querySelectorAll("script[src]")) {
          this._checkAndBlock(
            /** @type {HTMLScriptElement} */
            script.src,
            "script",
            /** @type {HTMLScriptElement} */
            script
          );
        }
        for (const img of node.querySelectorAll("img[src]")) {
          this._reportResource(
            /** @type {HTMLImageElement} */
            img.src,
            "image",
            false
          );
        }
      }
    }
    /**
     * Early scan for scripts at DOMContentLoaded, before the full page load.
     * Catches head scripts that may have loaded before the MutationObserver started.
     */
    _scanExistingScripts() {
      if (!this._seenUrls) return;
      for (const el of document.scripts) {
        if (el.src && !this._seenUrls.has(el.src)) {
          this._checkAndBlock(el.src, "script", el);
        }
      }
    }
    /**
     * On page load, scan all resource elements for reporting.
     * Scripts are included here too — _seenUrls deduplication prevents
     * re-processing any that were already caught by _scanExistingScripts.
     */
    _processPageOnLoad() {
      if (!this._seenUrls) return;
      for (const el of document.scripts) {
        if (el.src && !this._seenUrls.has(el.src)) {
          this._checkAndBlock(el.src, "script", el);
        }
      }
      for (const el of document.querySelectorAll("link")) {
        if (
          /** @type {HTMLLinkElement} */
          el.href && !this._seenUrls.has(
            /** @type {HTMLLinkElement} */
            el.href
          )
        ) {
          this._reportResource(
            /** @type {HTMLLinkElement} */
            el.href,
            "link",
            false
          );
        }
      }
      for (const el of document.images) {
        if (el.naturalWidth === 0 && el.src && !this._seenUrls.has(el.src)) {
          this._reportResource(el.src, "image", true);
        }
      }
      for (const el of document.querySelectorAll("iframe")) {
        if (
          /** @type {HTMLIFrameElement} */
          el.src && !this._seenUrls.has(
            /** @type {HTMLIFrameElement} */
            el.src
          )
        ) {
          this._reportResource(
            /** @type {HTMLIFrameElement} */
            el.src,
            "iframe",
            false
          );
        }
      }
    }
    /**
     * Report a raw resource observation to native. No classification.
     * @param {string} url
     * @param {string} resourceType
     * @param {boolean} potentiallyBlocked - script-side context hint, not authoritative
     */
    _reportResource(url, resourceType, potentiallyBlocked) {
      if (!url || !this._seenUrls || this._seenUrls.has(url)) return;
      if (!url.startsWith("http://") && !url.startsWith("https://")) return;
      this._seenUrls.add(url);
      if (!this._blockingEnabled) return;
      this.notify("resourceObserved", {
        url,
        resourceType,
        potentiallyBlocked,
        pageUrl: this._topLevelUrl?.href || ""
      });
    }
    /**
     * Check a script URL for surrogate injection. Reports raw observation to native.
     * Surrogate injection is gated by surrogateInjectionEnabled setting.
     * @param {string} url
     * @param {string} resourceType
     * @param {HTMLElement | null} element
     */
    _checkAndBlock(url, resourceType, element = null) {
      if (!url || !this._resolver || !this._seenUrls) {
        return false;
      }
      if (!url.startsWith("http://") && !url.startsWith("https://")) {
        return false;
      }
      this._seenUrls.add(url);
      if (!this._blockingEnabled) {
        return false;
      }
      const topUrl = this._topLevelUrl?.toString() || "";
      let potentiallyBlocked = false;
      if (!this._isUnprotectedDomain) {
        const result = this._resolver.getTrackerData(url, topUrl, { type: resourceType });
        if (result && result.action !== "ignore") {
          const isAllowlisted = this._resolver.isAllowlisted(topUrl, url);
          const isCtlDisabledRule = result.matchedRule?.action?.startsWith("block-ctl-") === true && !this._ctlEnabled;
          if (!isAllowlisted && !isCtlDisabledRule) {
            potentiallyBlocked = true;
          }
        }
        if (result && potentiallyBlocked) {
          const hasSurrogate = result.action === "redirect";
          if (hasSurrogate && result.matchedRule?.surrogate) {
            if (this._surrogateInjectionEnabled) {
              const hasIntegrityCheck = element instanceof HTMLScriptElement && element.integrity;
              const isCtlSurrogate = result.matchedRule?.action?.startsWith("block-ctl-") === true;
              const shouldLoadSurrogate = !hasIntegrityCheck && (!isCtlSurrogate || this._ctlEnabled === true);
              if (shouldLoadSurrogate) {
                const surrogateName = result.matchedRule.surrogate;
                const loaded = this._loadSurrogate(surrogateName, element);
                if (loaded) {
                  this.notify("surrogateInjected", {
                    url,
                    pageUrl: this._topLevelUrl?.href || "",
                    surrogateName
                  });
                }
              }
            }
          }
        }
      }
      this.notify("resourceObserved", {
        url,
        resourceType,
        potentiallyBlocked,
        pageUrl: this._topLevelUrl?.href || ""
      });
      return potentiallyBlocked;
    }
    /**
     * Load a surrogate script from the build-time generated surrogate map.
     *
     * @param {string} pattern - Surrogate pattern (e.g., "adsbygoogle.js")
     * @param {HTMLElement | null} targetElement - Original element being replaced
     * @returns {boolean} true if the surrogate was successfully executed
     */
    _loadSurrogate(pattern, targetElement) {
      if (!this._resolver) {
        return false;
      }
      if (!this._surrogateInjectionEnabled) {
        return false;
      }
      const surrogateFn = this._resolver.getSurrogate(pattern);
      if (typeof surrogateFn !== "function") {
        return false;
      }
      try {
        if (targetElement && "onerror" in targetElement) {
          targetElement.onerror = null;
        }
        surrogateFn();
        if (targetElement) {
          targetElement.dispatchEvent(new Event("load"));
        }
        return true;
      } catch (e) {
        this.log.error("Surrogate execution failed:", pattern, e);
        return false;
      }
    }
  };
  var tracker_protection_default = TrackerProtection;

  // src/features/text-selection.js
  var TextSelection = class extends ContentFeature {
    constructor() {
      super(...arguments);
      // Runs in the page world, so the selection readers are captured at load, before page scripts can replace them.
      __publicField(this, "_getSelection", window.getSelection.bind(window));
      __publicField(this, "_selectionToString", window.Selection.prototype.toString);
      /** @type {boolean | null} */
      __publicField(this, "_lastHasSelection", null);
      /** @type {number | null} */
      __publicField(this, "_clearTimer", null);
      /** @type {number | null} */
      __publicField(this, "_claimTimer", null);
      /** @type {string} */
      __publicField(this, "_snapshot", "");
      /** @type {number} */
      __publicField(this, "_snapshotTimestamp", 0);
    }
    init() {
      objectDefineProperty(window, "__ddgSelectionFrame", {
        value: Object.freeze({
          readSelection: () => ({
            eventTimestamp: this._snapshotTimestamp,
            selectedText: this._snapshot
          })
        }),
        configurable: false,
        enumerable: false,
        writable: false
      });
      document.addEventListener("selectionchange", (event) => this._selectionChanged(event), true);
      window.addEventListener("pagehide", (event) => this._pageHidden(event), true);
      window.addEventListener("pageshow", (event) => this._pageShown(event), true);
      this._publish(this._selectionText());
    }
    _selectionText() {
      const selection = this._getSelection();
      return selection ? ReflectApply(this._selectionToString, selection, []) : "";
    }
    /** @param {Event} event */
    _selectionChanged(event) {
      this._cancelPendingClaim();
      const eventTimestamp = this._eventTimestamp(event);
      const text = this._selectionText();
      const hasSelection = text.trim().length > 0;
      const canClaim = this._canClaim();
      if (hasSelection) {
        this._cancelPendingClear();
        if (!this._publish(text, canClaim, eventTimestamp)) this._scheduleClaimRetry(eventTimestamp);
        return;
      }
      if (this._clearTimer !== null) return;
      this._clearTimer = window.setTimeout(() => {
        this._clearTimer = null;
        this._publish(this._selectionText(), void 0, eventTimestamp);
      }, 100);
    }
    /** @param {number} eventTimestamp */
    _scheduleClaimRetry(eventTimestamp) {
      this._claimTimer = window.setTimeout(() => {
        this._claimTimer = null;
        const text = this._selectionText();
        const hasSelection = text.trim().length > 0;
        const canClaim = this._canClaim();
        if (!hasSelection) return;
        this._publish(text, canClaim, eventTimestamp);
      }, 0);
    }
    _cancelPendingClaim() {
      if (this._claimTimer === null) return;
      window.clearTimeout(this._claimTimer);
      this._claimTimer = null;
    }
    /**
     * @param {string} text
     * @param {boolean} [canClaim]
     * @param {number} [eventTimestamp]
     * @returns {boolean}
     */
    _publish(text, canClaim = this._canClaim(), eventTimestamp = this._now()) {
      if (text.trim().length === 0) {
        this._snapshot = "";
        this._snapshotTimestamp = eventTimestamp;
        this._post(false, false, eventTimestamp);
        return true;
      }
      if (!canClaim) return false;
      this._snapshot = text;
      this._snapshotTimestamp = eventTimestamp;
      this._post(true, true, eventTimestamp);
      return true;
    }
    _canClaim() {
      return !isBeingFramed() || document.hasFocus();
    }
    /**
     * @param {boolean} hasSelection
     * @param {boolean} [force]
     * @param {number} [eventTimestamp]
     */
    _post(hasSelection, force = false, eventTimestamp = this._now()) {
      if (!force && !hasSelection && this._lastHasSelection !== true) return;
      if (!force && hasSelection === this._lastHasSelection) return;
      this._lastHasSelection = hasSelection;
      this.notify("selectionFrameChanged", {
        hasSelection,
        eventTimestamp
      });
    }
    /** @param {Event} event */
    _eventTimestamp(event) {
      return window.performance.timeOrigin + event.timeStamp;
    }
    _now() {
      return window.performance.timeOrigin + window.performance.now();
    }
    _cancelPendingClear() {
      if (this._clearTimer === null) return;
      window.clearTimeout(this._clearTimer);
      this._clearTimer = null;
    }
    /** @param {PageTransitionEvent} event */
    _pageHidden(event) {
      this._cancelPendingClear();
      this._cancelPendingClaim();
      this._snapshot = "";
      this._snapshotTimestamp = this._eventTimestamp(event);
      if (this._lastHasSelection === true) this._post(false, false, this._snapshotTimestamp);
    }
    /** @param {PageTransitionEvent} event */
    _pageShown(event) {
      if (!event.persisted) return;
      this._cancelPendingClear();
      this._lastHasSelection = null;
      this._publish(this._selectionText(), void 0, this._eventTimestamp(event));
    }
  };

  // ddg:platformFeatures:ddg:platformFeatures
  var ddg_platformFeatures_default = {
    ddg_feature_webDetectionMainWorld: WebDetectionMainWorld,
    ddg_feature_webCompat: web_compat_default,
    ddg_feature_duckPlayerNative: duck_player_native_default,
    ddg_feature_fingerprintingAudio: FingerprintingAudio,
    ddg_feature_fingerprintingBattery: FingerprintingBattery,
    ddg_feature_fingerprintingCanvas: FingerprintingCanvas,
    ddg_feature_googleRejected: GoogleRejected,
    ddg_feature_gpc: GlobalPrivacyControl,
    ddg_feature_fingerprintingHardware: FingerprintingHardware,
    ddg_feature_referrer: Referrer,
    ddg_feature_fingerprintingScreenSize: FingerprintingScreenSize,
    ddg_feature_fingerprintingTemporaryStorage: FingerprintingTemporaryStorage,
    ddg_feature_navigatorInterface: NavigatorInterface,
    ddg_feature_elementHiding: ElementHiding,
    ddg_feature_exceptionHandler: ExceptionHandler,
    ddg_feature_apiManipulation: ApiManipulation,
    ddg_feature_pageContext: PageContext,
    ddg_feature_print: print_default,
    ddg_feature_trackerProtection: tracker_protection_default,
    ddg_feature_textSelection: TextSelection
  };

  // src/url-change.js
  var urlChangeListeners = /* @__PURE__ */ new Set();
  function registerForURLChanges(listener) {
    if (urlChangeListeners.size === 0) {
      listenForURLChanges();
    }
    urlChangeListeners.add(listener);
  }
  function handleURLChange(navigationType = "unknown") {
    for (const listener of urlChangeListeners) {
      listener(navigationType);
    }
  }
  function listenForURLChanges() {
    const urlChangedInstance = new ContentFeature(
      "urlChanged",
      {},
      {},
      /** @type {any} */
      {}
    );
    const nav = (
      /** @type {any} */
      globalThis.navigation
    );
    if (nav && "addEventListener" in nav) {
      const navigations = /* @__PURE__ */ new WeakMap();
      nav.addEventListener("navigate", (event) => {
        navigations.set(event.target, event.navigationType);
      });
      nav.addEventListener("navigatesuccess", (event) => {
        const navigationType = navigations.get(event.target);
        handleURLChange(navigationType);
        navigations.delete(event.target);
      });
      return;
    }
    if (isBeingFramed()) {
      return;
    }
    const historyMethodProxy = new DDGProxy(urlChangedInstance, History.prototype, "pushState", {
      apply(target, thisArg, args) {
        const changeResult = DDGReflect.apply(target, thisArg, args);
        handleURLChange("push");
        return changeResult;
      }
    });
    historyMethodProxy.overload();
    const historyMethodProxyReplace = new DDGProxy(urlChangedInstance, History.prototype, "replaceState", {
      apply(target, thisArg, args) {
        const changeResult = DDGReflect.apply(target, thisArg, args);
        handleURLChange("replace");
        return changeResult;
      }
    });
    historyMethodProxyReplace.overload();
    window.addEventListener("popstate", () => {
      handleURLChange("traverse");
    });
  }

  // src/content-scope-features.js
  var initArgs = null;
  var updates = [];
  var _features2 = {};
  var alwaysInitFeatures = /* @__PURE__ */ new Set(["cookie"]);
  var performanceMonitor = new PerformanceMonitor();
  var isHTMLDocument = document instanceof HTMLDocument || document instanceof XMLDocument && document.createElement("div") instanceof HTMLDivElement;
  function load(args) {
    const mark = performanceMonitor.mark("load");
    if (!isHTMLDocument) {
      return;
    }
    const importConfig = {
      trackerLookup: void 0,
      injectName: "apple",
      contentScopeScriptsVersion: null
    };
    const bundledFeatureNames = typeof importConfig.injectName === "string" ? platformSupport[importConfig.injectName] ?? [] : [];
    const featuresToLoad = isGloballyDisabled(args) ? platformSpecificFeatures : args.site.enabledFeatures || bundledFeatureNames;
    for (const featureName of bundledFeatureNames) {
      if (featuresToLoad.includes(featureName)) {
        const ContentFeature2 = ddg_platformFeatures_default["ddg_feature_" + featureName];
        if (!ContentFeature2) {
          if (args.debug) {
            console.error("Missing feature constructor for", featureName);
          }
          continue;
        }
        const featureInstance2 = new ContentFeature2(featureName, importConfig, _features2, args);
        if (!featureInstance2.getFeatureSettingEnabled("additionalCheck", "enabled")) {
          continue;
        }
        if (!featureInstance2.callLoad()) {
          continue;
        }
        _features2[featureName] = featureInstance2;
      }
    }
    mark.end();
  }
  async function getFeatures() {
    await Promise.all(Object.entries(_features2));
    return _features2;
  }
  async function init(args) {
    const mark = performanceMonitor.mark("init");
    initArgs = args;
    if (!isHTMLDocument) {
      return;
    }
    if (args.messageSecret) {
      registerMessageSecret(args.messageSecret);
    }
    initStringExemptionLists(args);
    const features = await getFeatures();
    await Promise.allSettled(
      Object.entries(features).map(async ([featureName, featureInstance2]) => {
        if (!isFeatureBroken(args, featureName) || alwaysInitExtensionFeatures(args, featureName)) {
          if (!featureInstance2.getFeatureSettingEnabled("additionalCheck", "enabled")) {
            featureInstance2.markFeatureAsSkipped("additionalCheck disabled");
            return;
          }
          await featureInstance2.callInit(args);
          const hasUrlChangedMethod = "urlChanged" in featureInstance2 && typeof featureInstance2.urlChanged === "function";
          if (featureInstance2.listenForUrlChanges || hasUrlChangedMethod) {
            registerForURLChanges((navigationType) => {
              featureInstance2.recomputeSiteObject();
              if (hasUrlChangedMethod) {
                featureInstance2.urlChanged(navigationType);
              }
            });
          }
        } else {
          featureInstance2.markFeatureAsSkipped("feature is broken or disabled on this site");
        }
      })
    );
    while (updates.length) {
      const update = updates.pop();
      await updateFeaturesInner(update);
    }
    mark.end();
    if (args.debug) {
      performanceMonitor.measureAll();
    }
  }
  function alwaysInitExtensionFeatures(args, featureName) {
    return args.platform.name === "extension" && alwaysInitFeatures.has(featureName);
  }
  async function updateFeaturesInner(args) {
    const features = await getFeatures();
    Object.entries(features).forEach(([featureName, featureInstance2]) => {
      if (initArgs && !isFeatureBroken(initArgs, featureName) && featureInstance2.listenForUpdateChanges) {
        featureInstance2.update(args);
      }
    });
  }

  // entry-points/apple.js
  function initCode() {
    const config = JSON.parse($CONTENT_SCOPE_JSON$);
    const userUnprotectedDomains = $USER_UNPROTECTED_DOMAINS$;
    const userPreferences = $USER_PREFERENCES$;
    const processedConfig = processConfig(config, userUnprotectedDomains, userPreferences, platformSpecificFeatures);
    processedConfig.messagingConfig = new WebkitMessagingConfig({
      webkitMessageHandlerNames: [processedConfig.messagingContextName]
    });
    load(getLoadArgs(processedConfig));
    init(processedConfig);
  }
  initCode();
})();
