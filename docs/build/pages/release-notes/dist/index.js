"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e3) {
      throw mod = 0, e3;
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

  // ../node_modules/classnames/index.js
  var require_classnames = __commonJS({
    "../node_modules/classnames/index.js"(exports, module) {
      (function() {
        "use strict";
        var hasOwn = {}.hasOwnProperty;
        function classNames6() {
          var classes = "";
          for (var i3 = 0; i3 < arguments.length; i3++) {
            var arg = arguments[i3];
            if (arg) {
              classes = appendClass(classes, parseValue(arg));
            }
          }
          return classes;
        }
        function parseValue(arg) {
          if (typeof arg === "string" || typeof arg === "number") {
            return arg;
          }
          if (typeof arg !== "object") {
            return "";
          }
          if (Array.isArray(arg)) {
            return classNames6.apply(null, arg);
          }
          if (arg.toString !== Object.prototype.toString && !arg.toString.toString().includes("[native code]")) {
            return arg.toString();
          }
          var classes = "";
          for (var key in arg) {
            if (hasOwn.call(arg, key) && arg[key]) {
              classes = appendClass(classes, key);
            }
          }
          return classes;
        }
        function appendClass(value, newClass) {
          if (!newClass) {
            return value;
          }
          if (value) {
            return value + " " + newClass;
          }
          return value + newClass;
        }
        if (typeof module !== "undefined" && module.exports) {
          classNames6.default = classNames6;
          module.exports = classNames6;
        } else if (typeof define === "function" && typeof define.amd === "object" && define.amd) {
          define("classnames", [], function() {
            return classNames6;
          });
        } else {
          window.classNames = classNames6;
        }
      })();
    }
  });

  // ../node_modules/preact/dist/preact.mjs
  var n;
  var t;
  var r;
  var u;
  var i;
  var f;
  var o;
  var e;
  var l;
  var c;
  var a;
  var s;
  var h = /* @__PURE__ */ Symbol.for("pv");
  var p = {};
  var y = [];
  var v = /^m(i|n|o|s|text|space)$/;
  var w = Array.isArray;
  var d = y.slice;
  var _ = Object.assign;
  function g(n2) {
    n2 && n2.parentNode && n2.remove();
  }
  function k(n2, t3, r3) {
    var u3, i3, f3, o3 = {}, e3 = arguments.length;
    for (f3 in t3) "key" == f3 ? u3 = t3[f3] : "ref" == f3 && "function" != typeof n2 ? i3 = t3[f3] : o3[f3] = t3[f3];
    return e3 > 2 && (o3.children = e3 > 3 ? d.call(arguments, 2) : r3), m(n2, o3, u3, i3, null);
  }
  function m(r3, u3, i3, f3, o3) {
    var e3 = { type: r3, props: u3, key: i3, ref: f3, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: h, __v: o3 || ++t, __i: -1, __u: 0 };
    return !o3 && n.vnode && n.vnode(e3), e3;
  }
  function $(n2) {
    return n2.children;
  }
  function x(n2, t3) {
    this.props = n2, this.context = t3, this.__g = 0;
  }
  function S(n2, t3) {
    if (null == t3) return n2.__ && S(n2.__, n2.__i + 1);
    for (var r3; t3 < n2.__k.length; t3++) if ((r3 = n2.__k[t3]) && r3.__e) return r3.__e;
    return "function" != typeof n2.type || n2.props.__P ? null : S(n2);
  }
  function C(t3) {
    var r3, u3 = t3.__v, i3 = u3.__e, f3 = [], o3 = [], e3 = t3.__P;
    e3 && ((r3 = _({ constructor: h }, u3)).__v = u3.__v + 1, n.vnode && n.vnode(r3), z(e3, r3, u3, t3.__n, e3.namespaceURI, 32 & u3.__u ? [i3] : null, f3, i3 || S(u3), 32 & u3.__u, o3), r3.__v = u3.__v, r3.__.__k[r3.__i] = r3, E(f3, r3, o3), u3.__ = u3.__e = null, r3.__e != i3 && j(r3));
  }
  function j(n2) {
    if ((n2 = n2.__) && n2.__c && !n2.props.__P) return n2.__e = null, n2.__k.some(function(t3) {
      return t3 && (n2.__e = t3.__e);
    }), j(n2);
  }
  function L(t3) {
    (8 & t3.__g || (t3.__g |= 8, u.push(t3), f++)) && i == n.debounceRendering || ((i = n.debounceRendering) || queueMicrotask)(H);
  }
  function H() {
    try {
      for (var n2, t3 = 1; u.length; ) u.length > t3 && u.sort(o), n2 = u.shift(), t3 = u.length, 8 & n2.__g && C(n2);
    } finally {
      (f = u.length) && (i || queueMicrotask)(H);
    }
  }
  function I(n2, t3, r3, u3, i3, f3, o3, e3, l3, c3, a3) {
    var s3, h3, v3, w2, d3, _3, g3 = u3.__k || y, k3 = t3.length;
    for (l3 = q(r3, t3, g3, l3, k3), s3 = 0; s3 < k3; s3++) null != (v3 = r3.__k[s3]) && (h3 = ~v3.__i && g3[v3.__i] || p, v3.__i = s3, _3 = z(n2, v3, h3, i3, f3, o3, e3, l3, c3, a3), w2 = v3.__e, (h3.ref != v3.ref || 8 & h3.__u) && (h3.ref && G(h3.ref, null, v3, h3), v3.ref && a3.push(v3.ref, v3.__c || w2, v3)), d3 = d3 || w2, 4 & v3.__u ? (l3 = A(v3, l3, n2, !h3.__v), h3.__e && (h3.__e = null)) : "function" == typeof v3.type && void 0 !== _3 ? l3 = _3 : w2 && (l3 = w2.nextSibling), v3.__u &= -21);
    return r3.__e = d3, l3;
  }
  function q(n2, t3, r3, u3, i3) {
    var f3, o3, e3, l3, c3, a3, s3, p3, y3, v3 = r3.length, d3 = v3, _3 = 0, g3 = 0, k3 = n2.__k = Array(i3);
    for (f3 = 0; f3 < i3; f3++) null != (o3 = t3[f3]) && "boolean" != typeof o3 && "function" != typeof o3 ? ("object" != typeof o3 || o3.constructor === String ? o3 = k3[f3] = m(null, o3) : w(o3) ? o3 = k3[f3] = m($, { children: o3 }) : o3.constructor === h && o3.__b ? o3 = k3[f3] = m(o3.type, o3.props, o3.key, o3.ref, o3.__v) : k3[f3] = o3, l3 = f3 + _3, o3.__ = n2, o3.__b = n2.__b + 1, e3 = null, ~(c3 = o3.__i = P(o3, r3, l3, d3)) && (d3--, (e3 = r3[c3]) && (e3.__u |= 2)), e3 && e3.__v ? (o3.__u |= 16, c3 == l3 - 1 ? _3-- : c3 == l3 + 1 ? _3++ : c3 != l3 && (c3 > l3 ? _3-- : _3++, g3 = 1)) : (~c3 || (i3 > v3 ? _3-- : i3 < v3 && _3++), "function" != typeof o3.type && (o3.__u |= 4))) : k3[f3] = null;
    if (g3) {
      for (a3 = [], s3 = [], f3 = 0; f3 < i3; f3++) if ((o3 = k3[f3]) && 16 & o3.__u) {
        for (_3 = 0, p3 = a3.length; _3 < p3; ) a3[y3 = _3 + p3 >> 1] < o3.__i ? _3 = y3 + 1 : p3 = y3;
        a3[_3] = o3.__i, s3[f3] = _3 + 1;
      }
      for (_3 = a3.length; f3--; ) s3[f3] && (s3[f3] == _3 ? _3-- : k3[f3].__u |= 4);
    }
    if (d3) for (f3 = 0; f3 < v3; f3++) !(e3 = r3[f3]) || 2 & e3.__u || (e3.__e == u3 && (u3 = S(e3)), J(e3, e3));
    return u3;
  }
  function A(n2, t3, r3, u3) {
    var i3, f3, o3, e3;
    if ("function" == typeof n2.type) {
      if (n2.props.__P) return t3;
      if (i3 = n2.__k) for (f3 = 0; f3 < i3.length; f3++) i3[f3] && (i3[f3].__ = n2, t3 = A(i3[f3], t3, r3, false));
      return t3;
    }
    for (t3 && !t3.parentNode && (t3 = S(n2)) && !t3.parentNode && (t3 = null), o3 = n2.__e, e3 = t3; e3 && 8 == e3.nodeType; ) e3 = e3.nextSibling;
    for (o3 != e3 && (!u3 && r3.moveBefore && o3.parentNode ? r3.moveBefore(o3, t3) : r3.insertBefore(o3, t3 || null)), t3 = o3; (t3 = t3 && t3.nextSibling) && 8 == t3.nodeType && !t3.data.startsWith("$s"); ) ;
    return t3;
  }
  function P(n2, t3, r3, u3) {
    var i3, f3 = n2.key, o3 = n2.type, e3 = t3[r3], l3 = e3 && !(2 & e3.__u);
    if (null === e3 && null == f3 || l3 && f3 == e3.key && o3 == e3.type) return r3;
    if (u3 > (l3 ? 1 : 0)) {
      for (i3 = r3 - 1; i3 >= 0; i3--) if ((e3 = t3[i3]) && !(2 & e3.__u) && f3 == e3.key && o3 == e3.type) return i3;
      for (i3 = r3 + 1; i3 < t3.length; i3++) if ((e3 = t3[i3]) && !(2 & e3.__u) && f3 == e3.key && o3 == e3.type) return i3;
    }
    return -1;
  }
  function T(n2, t3, r3) {
    null == r3 && (r3 = ""), "-" == t3[0] ? n2.setProperty(t3, r3) : n2[t3] = r3;
  }
  function N(n2, t3, r3, u3, i3) {
    var f3, o3;
    if ("style" == t3) if ("string" == typeof r3) n2.style.cssText = r3;
    else {
      if ("string" == typeof u3 && (n2.style.cssText = u3 = ""), u3) for (t3 in u3) r3 && t3 in r3 || T(n2.style, t3);
      if (r3) for (t3 in r3) u3 && r3[t3] == u3[t3] || T(n2.style, t3, r3[t3]);
    }
    else if ("o" == t3[0] && "n" == t3[1]) "function" != typeof r3 && (r3 = null), "function" != typeof u3 && (u3 = null), (n2.__e || (n2.__e = {}))[t3] = r3, r3 && u3 || (o3 = a[t3] || (a[t3] = V(t3)), (n2.__a || (n2.__a = {}))[t3] = c, f3 = t3 != (t3 = t3.replace(l, "$1")), (t3 = t3.slice(2))[0] < "a" && (t3 = t3.toLowerCase()), r3 ? n2.addEventListener(t3, o3, f3) : n2.removeEventListener(t3, o3, f3));
    else {
      if ("http://www.w3.org/2000/svg" == i3) t3 = t3.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != t3 && "height" != t3 && "href" != t3 && "list" != t3 && "form" != t3 && "tabIndex" != t3 && "download" != t3 && "rowSpan" != t3 && "colSpan" != t3 && "role" != t3 && "popover" != t3 && t3 in n2) try {
        return void (n2[t3] = null == r3 ? "" : r3);
      } catch (n3) {
      }
      if ("function" == typeof r3) return;
      null == r3 || false === r3 && "-" != t3[4] ? n2.removeAttribute(t3) : n2.setAttribute(t3, "popover" == t3 && 1 == r3 ? "" : r3);
    }
  }
  function V(t3) {
    return function(r3) {
      var u3 = this.__e;
      if (u3) {
        if (u3 = u3[t3], null == r3[e]) r3[e] = c++;
        else if (r3[e] < this.__a[t3]) return;
        return u3(n.event ? n.event(r3) : r3);
      }
    };
  }
  function z(t3, r3, u3, i3, f3, o3, e3, l3, c3, a3) {
    var s3, p3, v3, d3, k3, b, m3, M, C3, j3, L2, H2, q2, A3, O, P2, T3, N2, V2 = r3.type;
    if (r3.constructor !== h) return null;
    128 & u3.__u && (c3 = 32 & u3.__u, s3 = u3.__c.__z) && (r3.__u |= c3, p3 = o3 = [], 8 == s3.nodeType ? l3 = B(s3, o3) : o3.push(s3), l3 = o3[0] || l3), (s3 = n.__b) && s3(r3);
    n: if ("function" == typeof V2) {
      v3 = e3.length;
      try {
        if (M = r3.props, C3 = (s3 = V2.prototype) && s3.render, j3 = (s3 = V2.contextType) && i3[s3.__c], L2 = s3 ? j3 ? j3.props.value : s3.__ : i3, (d3 = u3.__c) ? (r3.__c = d3, 2 & d3.__g && (d3.__g |= 1)) : (C3 ? r3.__c = d3 = new V2(M, L2) : (r3.__c = d3 = new x(M, L2), d3.constructor = V2, d3.render = K), j3 && j3.sub(d3), d3.state || (d3.state = {}), d3.__n = i3, d3.__g |= 8, d3.__h = [], d3.__k = []), C3 && (d3.__s || (d3.__s = d3.state), V2.getDerivedStateFromProps && (d3.__s == d3.state && (d3.__s = _({}, d3.__s)), _(d3.__s, V2.getDerivedStateFromProps(M, d3.__s)))), k3 = d3.props, b = d3.state, d3.__v = r3, u3.__c) {
          if (M !== k3 && C3 && !V2.getDerivedStateFromProps && d3.componentWillReceiveProps && d3.componentWillReceiveProps(M, L2), r3.__v == u3.__v && !(8 & d3.__g) || !(4 & d3.__g) && d3.shouldComponentUpdate && false === d3.shouldComponentUpdate(M, d3.__s, L2)) {
            r3.__v != u3.__v && (d3.props = M, d3.state = d3.__s, d3.__g &= -9), r3.__e = u3.__e, r3.__k = u3.__k, r3.__k.some(function(n2) {
              n2 && (n2.__ = r3);
            }), y.push.apply(d3.__h, d3.__k), d3.__k = [], d3.__h.length && e3.push(d3), l3 = S(u3);
            break n;
          }
          d3.componentWillUpdate && d3.componentWillUpdate(M, d3.__s, L2), C3 && d3.componentDidUpdate && d3.__h.push(function() {
            d3.componentDidUpdate(k3, b, m3);
          });
        } else C3 && !V2.getDerivedStateFromProps && d3.componentWillMount && d3.componentWillMount(), C3 && d3.componentDidMount && d3.__h.push(d3.componentDidMount);
        d3.context = L2, d3.props = M, d3.__P = t3, d3.__g &= -5, H2 = n.__r, q2 = C3 ? 25 : 0;
        do {
          d3.__g &= -9, H2 && H2(r3), s3 = d3.render(d3.props, d3.state = d3.__s, d3.context);
        } while (8 & d3.__g && ++q2 < 25);
        C3 && (y.push.apply(d3.__h, d3.__k), d3.__k = []), d3.state = d3.__s, d3.getChildContext && (i3 = _({}, i3, d3.getChildContext())), C3 && u3.__c && d3.getSnapshotBeforeUpdate && (m3 = d3.getSnapshotBeforeUpdate(k3, b)), A3 = s3 && s3.type === $ && null == s3.key ? s3.props.children : s3, M.__P && (s3 = l3, f3 = (t3 = M.__P).namespaceURI, c3 = o3 = null, u3.props && u3.props.__P != t3 && (u3.__k.some(function(n2) {
          n2 && J(n2, n2);
        }), u3.__k = null), l3 = u3.__k ? S(u3, 0) : null), l3 = I(t3, w(A3) ? A3 : [A3], r3, u3, i3, f3, o3, e3, l3, c3, a3), M.__P && (r3.__e = null, l3 = s3), r3.__u &= -161, p3 && p3.some(g), d3.__h.length && e3.push(d3), 1 & d3.__g && (d3.__g &= -4);
      } catch (t4) {
        if (e3.length = v3, r3.__v = null, c3 || o3) if (t4 && t4.then) {
          if (r3.__u |= 128 | c3, o3) {
            for (~(T3 = o3.indexOf(l3 || void 0)) || (T3 = o3.length); (N2 = o3[T3 - 1]) && 8 == N2.nodeType; ) T3--;
            for (; T3 < o3.length; T3++) if (N2 = o3[T3]) if (o3[T3] = null, O) {
              if (N2 == P2) break;
            } else {
              if (8 != N2.nodeType) break;
              N2.data.startsWith("$s") && (P2 = B(O = N2));
            }
          }
          if (!O) {
            for (; l3 && 8 == l3.nodeType && l3.nextSibling; ) l3 = l3.nextSibling;
            O = l3;
          }
          (s3 = B(O = r3.__c.__z || (r3.__c.__z = O))) ? (r3.__e = O, l3 = s3) : r3.__e = l3, l3 = l3 && l3.nextSibling;
        } else o3 && o3.some(g);
        else r3.__e = u3.__e;
        r3.__k || (r3.__k = u3.__k || []), t4 && t4.then || D(r3), n.__e(t4, r3, u3);
      }
    } else l3 = r3.__e = F(u3.__e, r3, u3, i3, f3, o3, e3, c3, a3, t3);
    return (s3 = n.diffed) && s3(r3), l3;
  }
  function B(n2, t3) {
    if (n2 && 8 == n2.nodeType && n2.data.startsWith("$s")) for (var r3 = 1; n2 = n2.nextSibling; ) {
      if (8 == n2.nodeType) {
        if (n2.data.startsWith("$s")) r3++;
        else if (n2.data.startsWith("/$s") && !--r3) return n2;
      }
      t3 && t3.push(n2);
    }
  }
  function D(n2) {
    n2 && (n2.__c && (n2.__c.__g |= 4), n2.__k && n2.__k.some(D));
  }
  function E(t3, r3, u3) {
    for (var i3 = 0; i3 < u3.length; ) G(u3[i3++], u3[i3++], u3[i3++]);
    n.__c && n.__c(r3, t3), t3.some(function(r4) {
      try {
        t3 = r4.__h, r4.__h = [], t3.some(function(n2) {
          n2.call(r4);
        });
      } catch (t4) {
        n.__e(t4, r4.__v);
      }
    });
  }
  function F(t3, r3, u3, i3, f3, o3, e3, l3, c3, a3) {
    var s3, h3, y3, _3, k3, b, m3, M, $2 = u3.props || p, x2 = r3.props, C3 = r3.type;
    if ("svg" == C3 ? f3 = "http://www.w3.org/2000/svg" : "math" == C3 ? f3 = "http://www.w3.org/1998/Math/MathML" : f3 || (f3 = "http://www.w3.org/1999/xhtml"), o3) {
      for (s3 = 0; s3 < o3.length; s3++) if ((k3 = o3[s3]) && (C3 ? k3.localName == C3 : 3 == k3.nodeType)) {
        t3 = k3, o3[s3] = null;
        break;
      }
    }
    if (!t3) {
      if (M = a3.ownerDocument || document, !C3) return M.createTextNode(x2);
      t3 = M.createElementNS(f3, C3, x2.is ? x2 : a3), l3 && (n.__m && n.__m(r3, o3), l3 = false), o3 = null;
    }
    if (C3) {
      if (a3 = "template" == C3 && t3.content || t3, o3 = "textarea" == C3 && null != x2.defaultValue ? null : o3 && d.call(a3.childNodes), !l3 && o3) for ($2 = {}, s3 = 0; s3 < t3.attributes.length; s3++) $2[(k3 = t3.attributes[s3]).name] = k3.value;
      for (s3 in $2) k3 = $2[s3], "dangerouslySetInnerHTML" == s3 ? y3 = k3 : "children" == s3 || s3 in x2 || "value" == s3 && "defaultValue" in x2 || "checked" == s3 && "defaultChecked" in x2 || N(t3, s3, null, k3, f3);
      for (s3 in x2) k3 = x2[s3], "children" == s3 ? _3 = k3 : "dangerouslySetInnerHTML" == s3 ? h3 = k3 : "value" == s3 ? b = k3 : "checked" == s3 ? m3 = k3 : l3 && "function" != typeof k3 || $2[s3] === k3 || N(t3, s3, k3, $2[s3], f3);
      h3 ? (l3 || y3 && (h3.__html == y3.__html || h3.__html == t3.innerHTML) || (t3.innerHTML = h3.__html), r3.__k = []) : (y3 && (t3.textContent = ""), ("foreignObject" == C3 || "http://www.w3.org/1998/Math/MathML" == f3 && v.test(C3)) && (f3 = "http://www.w3.org/1999/xhtml"), I(a3, w(_3) ? _3 : [_3], r3, u3, i3, f3, o3, e3, o3 ? o3[0] : u3.__k && S(u3, 0), l3, c3), o3 && o3.some(g)), l3 && "textarea" != C3 || (s3 = "value", "progress" == C3 && null == b ? t3.removeAttribute(s3) : null == b || b === t3[s3] && ("progress" != C3 || b) || N(t3, s3, b, $2[s3], f3), s3 = "checked", null != m3 && m3 != t3[s3] && N(t3, s3, m3, $2[s3], f3));
    } else $2 === x2 || l3 && t3.data == x2 || (t3.data = x2);
    return t3;
  }
  function G(t3, r3, u3, i3) {
    try {
      "function" == typeof t3 ? r3 ? r3.__x = t3(r3) || 1 : i3 && (i3 = i3.__c || i3.__e) && (r3 = i3.__x) && (i3.__x = null, "function" == typeof r3 ? r3() : t3(null)) : t3.current = r3;
    } catch (t4) {
      n.__e(t4, u3);
    }
  }
  function J(t3, r3, u3) {
    var i3, f3, o3, e3;
    if (n.unmount && n.unmount(t3), !(i3 = t3.ref) || i3.current && i3.current != t3.__e || G(i3, null, r3, t3), i3 = t3.__c) {
      if (i3.componentWillUnmount) try {
        i3.componentWillUnmount();
      } catch (t4) {
        n.__e(t4, r3);
      }
      i3.__P = i3.__n = null;
    }
    if (i3 = t3.__k) for (e3 = 0; e3 < i3.length; e3++) i3[e3] && J(i3[e3], r3, "function" != typeof t3.type || u3 && !t3.props.__P);
    !u3 && (i3 = t3.__c) && (i3 = i3.__z) && (f3 = B(i3, o3 = [])) && (i3 == t3.__e && o3.some(g), g(f3), g(i3)), u3 || g(t3.__e), t3.__e = t3.__c = t3.__ = null;
  }
  function K(n2, t3, r3) {
    return this.constructor(n2, r3);
  }
  function Q(t3, r3) {
    var u3, i3, f3, o3;
    n.__ && n.__(t3, r3), 9 == r3.nodeType && (r3 = r3.documentElement), i3 = (u3 = t3 && 32 & t3.__u) ? null : r3.__k, r3.__k = m($, { children: [t3] }), f3 = [], o3 = [], z(r3, r3.__k, i3 || p, p, r3.namespaceURI, i3 ? null : r3.firstChild ? d.call(r3.childNodes) : null, f3, i3 ? i3.__e : r3.firstChild, u3, o3), E(f3, r3.__k, o3), r3.__k.props.children = null;
  }
  function U(n2) {
    function t3(n3) {
      var r3, u3;
      return this.getChildContext || (r3 = /* @__PURE__ */ new Set(), (u3 = {})[t3.__c] = this, this.getChildContext = function() {
        return u3;
      }, this.shouldComponentUpdate = function(n4) {
        this.props.value != n4.value && r3.forEach(function(n5) {
          n5.__g |= 4, L(n5);
        });
      }, this.sub = function(n4) {
        r3.add(n4);
        var t4 = n4.componentWillUnmount;
        n4.componentWillUnmount = function() {
          r3.delete(n4), t4 && t4.call(n4);
        };
      }), n3.children;
    }
    return t3.__c = "__cC" + s++, t3.__ = n2, t3.Provider = (t3.Consumer = function(n3, t4) {
      return n3.children(t4);
    }).contextType = t3, t3;
  }
  n = { __e: function(n2, t3, r3, u3) {
    for (var i3, o3, e3; t3 = t3.__; ) if ((i3 = t3.__c) && !(1 & i3.__g)) {
      i3.__g |= 4;
      try {
        if ((e3 = (o3 = i3.constructor) && o3.getDerivedStateFromError) && i3.setState(o3.getDerivedStateFromError(n2)), i3.componentDidCatch && (i3.componentDidCatch(n2, u3 || {}), e3 = 1), e3 && 8 & i3.__g) return void (i3.__g |= 2);
      } catch (t4) {
        n2 = t4;
      }
    }
    throw f = 0, n2;
  } }, t = 0, r = function(n2) {
    return null != n2 && n2.constructor === h;
  }, x.prototype.setState = function(n2, t3) {
    var r3 = this.__s;
    r3 && r3 != this.state || (r3 = this.__s = _({}, this.state)), "function" == typeof n2 && (n2 = n2(_({}, r3), this.props)), n2 && (_(r3, n2), this.__v && (t3 && this.__k.push(t3), L(this)));
  }, x.prototype.forceUpdate = function(n2) {
    this.__v && (this.__g |= 4, n2 && this.__h.push(n2), L(this));
  }, x.prototype.render = $, u = [], f = 0, o = function(n2, t3) {
    return n2.__v.__b - t3.__v.__b;
  }, e = /* @__PURE__ */ Symbol(), l = /(PointerCapture)$|Capture$/i, c = 0, a = {}, s = 0;

  // ../node_modules/preact/hooks/dist/hooks.mjs
  var t2;
  var r2;
  var u2;
  var i2;
  var o2 = Object.is;
  var f2 = 0;
  var c2 = [];
  var e2 = [];
  var a2 = n;
  var v2 = a2.__b;
  var l2 = a2.__r;
  var m2 = a2.diffed;
  var h2 = a2.__c;
  var s2 = a2.unmount;
  var p2 = a2.__;
  function y2(n2, t3) {
    a2.__h && a2.__h(r2, n2, f2 || t3), f2 = 0;
    var u3 = r2.__H || (r2.__H = { __: [], __h: [] });
    return n2 >= u3.__.length && u3.__.push({}), u3.__[n2];
  }
  function d2(n2) {
    return f2 = 1, _2(G2, n2);
  }
  function _2(n2, u3, i3) {
    var f3 = y2(t2++, 2);
    if (f3.t = n2, !f3.__c && (f3.__ = [i3 ? i3(u3) : G2(void 0, u3), function(n3) {
      var t3 = (f3.__N || f3.__)[0], r3 = f3.t(t3, n3);
      o2(t3, r3) || (f3.__N = [r3, f3.__[1]], f3.__c.setState({}));
    }], f3.__c = r2, !r2.__f)) {
      r2.__f = true;
      var c3 = r2.shouldComponentUpdate;
      r2.shouldComponentUpdate = function(n3, t3, r3) {
        var u4 = this.__H;
        if (!u4) return true;
        var i4 = false, f4 = this.props != n3;
        if (u4.__.some(function(n4) {
          n4.__N && (i4 = true, o2(n4.__[0], n4.__N[0]) || (f4 = true));
        }), c3) {
          var e3 = c3.call(this, n3, t3, r3);
          return i4 ? e3 || f4 : e3;
        }
        return !i4 || f4;
      };
    }
    return f3.__;
  }
  function A2(n2, u3) {
    var i3 = y2(t2++, 3);
    !a2.__s && E2(i3.__H, u3) && (i3.__P = true, i3.__ = n2, i3.u = u3, r2.__H.__h.push(i3));
  }
  function j2(n2) {
    var u3 = r2.context[n2.__c], i3 = y2(t2++, 9);
    return i3.c = n2, u3 ? (null == i3.__ && (i3.__ = true, u3.sub(r2)), u3.props.value) : n2.__;
  }
  function g2() {
    var n2;
    do {
      for (; n2 = e2.shift(); ) try {
        C2(n2);
      } catch (t4) {
        a2.__e(t4, { __: (n2 = n2.__P) && n2.__v });
      }
      for (; n2 = c2.shift(); ) {
        var t3 = n2.__H;
        if (n2.__P && t3) try {
          t3.__h.some(C2), t3.__h.some(D2), t3.__h = [];
        } catch (r3) {
          t3.__h = [], a2.__e(r3, n2.__v);
        }
      }
    } while (e2.length);
  }
  a2.__b = function(n2) {
    r2 = null, v2 && v2(n2);
  }, a2.__ = function(n2, t3) {
    n2 && t3.__k && t3.__k.__m && (n2.__m = t3.__k.__m), p2 && p2(n2, t3);
  }, a2.__r = function(n2) {
    l2 && l2(n2), t2 = 0;
    var i3 = (r2 = n2.__c).__H;
    i3 && (u2 == r2 ? r2.__h = [] : (i3.__h.some(C2), i3.__h.some(D2), t2 = 0), i3.__h = [], i3.__.some(function(n3) {
      n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
    })), u2 = r2;
  }, a2.diffed = function(n2) {
    m2 && m2(n2);
    var t3 = n2.__c;
    t3 && t3.__H && (t3.__H.__h.length && B2(c2.push(t3)), t3.__H.__.some(function(n3) {
      n3.u && (n3.__H = n3.u);
    })), u2 = r2 = null;
  }, a2.__c = function(n2, t3) {
    t3.some(function(n3) {
      try {
        n3.__h.some(C2), n3.__h = n3.__h.filter(function(n4) {
          return !n4.__ || D2(n4);
        });
      } catch (t4) {
        n3.__h = [function() {
          throw t4;
        }];
      }
    }), h2 && h2(n2, t3);
  }, a2.unmount = function(n2) {
    s2 && s2(n2);
    var t3, r3, u3 = n2.__c;
    u3 && u3.__H && (u3.__H.__.some(function(u4) {
      try {
        if (u4.__P && u4.__c) {
          if (void 0 === r3) {
            for (r3 = n2.__; r3 && (!r3.__c || !r3.__c.__P); ) r3 = r3.__;
            r3 = r3 && r3.__c;
          }
          u4.__P = r3, B2(e2.push(u4));
        } else C2(u4);
      } catch (n3) {
        t3 = n3;
      }
    }), u3.__H = void 0, t3 && a2.__e(t3, u3.__v));
  };
  var k2 = "function" == typeof requestAnimationFrame;
  function z2(n2) {
    var t3, r3 = function() {
      clearTimeout(u3), k2 && cancelAnimationFrame(t3), setTimeout(n2);
    }, u3 = setTimeout(r3, 35);
    k2 && (t3 = requestAnimationFrame(r3));
  }
  function B2(n2) {
    1 != n2 && i2 == a2.requestAnimationFrame || ((i2 = a2.requestAnimationFrame) || z2)(g2);
  }
  function C2(n2) {
    var t3 = r2, u3 = n2.__c;
    "function" == typeof u3 && (n2.__c = void 0, u3()), r2 = t3;
  }
  function D2(n2) {
    var t3 = r2;
    n2.__c = n2.__(), r2 = t3;
  }
  function E2(n2, t3) {
    return !n2 || n2.length != t3.length || t3.some(function(t4, r3) {
      return !o2(t4, n2[r3]);
    });
  }
  function G2(n2, t3) {
    return "function" == typeof t3 ? t3(n2) : t3;
  }

  // shared/components/DuckDuckGoLogo/DuckDuckGoLogo.js
  var import_classnames = __toESM(require_classnames(), 1);

  // shared/components/DuckDuckGoLogo/DuckDuckGoLogo.module.css
  var DuckDuckGoLogo_default = {
    logo: "DuckDuckGoLogo_logo"
  };

  // shared/components/DuckDuckGoLogo/DuckDuckGoLogo.js
  function DuckDuckGoLogo() {
    return /* @__PURE__ */ k("span", { className: DuckDuckGoLogo_default.logo }, /* @__PURE__ */ k("span", { className: (0, import_classnames.default)(DuckDuckGoLogo_default.logo, "offscreen") }, "DuckDuckGo"));
  }

  // shared/hooks/useMediaQuery.js
  function useMediaQuery(query) {
    const [matches, setMatches] = d2(() => window.matchMedia(query).matches);
    A2(() => {
      const mql = window.matchMedia(query);
      setMatches(mql.matches);
      const handler = () => setMatches(mql.matches);
      mql.addEventListener("change", handler);
      return () => mql.removeEventListener("change", handler);
    }, [query]);
    return matches;
  }

  // shared/components/EnvironmentProvider.js
  var EnvironmentContext = U({
    isReducedMotion: false,
    isDarkMode: false,
    debugState: false,
    injectName: (
      /** @type {import('../environment').Environment['injectName']} */
      "windows"
    ),
    willThrow: false,
    /** @type {keyof typeof import('../utils').translationsLocales} */
    locale: "en",
    /** @type {import('../environment').Environment['env']} */
    env: "production"
  });
  var THEME_QUERY = "(prefers-color-scheme: dark)";
  var REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
  function EnvironmentProvider({
    children,
    debugState,
    env = "production",
    willThrow = false,
    injectName = "windows",
    locale = "en"
  }) {
    const isDarkMode = useMediaQuery(THEME_QUERY);
    const [isReducedMotion, setReducedMotion] = d2(window.matchMedia(REDUCED_MOTION_QUERY).matches);
    A2(() => {
      const mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY);
      const listener = (e3) => setter(e3.matches);
      mediaQueryList.addEventListener("change", listener);
      setter(mediaQueryList.matches);
      function setter(value) {
        document.documentElement.dataset.reducedMotion = String(value);
        setReducedMotion(value);
      }
      window.addEventListener("toggle-reduced-motion", () => {
        setter(true);
      });
      return () => mediaQueryList.removeEventListener("change", listener);
    }, []);
    return /* @__PURE__ */ k(
      EnvironmentContext.Provider,
      {
        value: {
          isReducedMotion,
          debugState,
          isDarkMode,
          injectName,
          willThrow,
          env,
          locale
        }
      },
      children
    );
  }
  function useEnv() {
    return j2(EnvironmentContext);
  }

  // shared/components/ErrorBoundary.js
  var ErrorBoundary = class extends x {
    constructor(props) {
      super(props);
      this.state = { hasError: false };
    }
    static getDerivedStateFromError() {
      return { hasError: true };
    }
    componentDidCatch(error, info) {
      console.error(error);
      console.log(info);
      let message = error.message;
      if (typeof message !== "string") message = "unknown";
      const composed = this.props.context ? [this.props.context, message].join(" ") : message;
      this.props.didCatch({ error, message: composed, info });
    }
    render() {
      if (this.state.hasError) {
        return this.props.fallback;
      }
      return this.props.children;
    }
  };

  // pages/release-notes/app/components/App.module.css
  var App_default = {
    main: "App_main",
    header: "App_header",
    core: "App_core"
  };

  // shared/translations.js
  function apply(subject, replacements, textLength = 1) {
    if (typeof subject !== "string" || subject.length === 0) return "";
    let out = subject;
    if (replacements) {
      for (let [name, value] of Object.entries(replacements)) {
        if (typeof value !== "string") value = "";
        out = out.replaceAll(`{${name}}`, value);
      }
    }
    if (textLength !== 1 && textLength > 0 && textLength <= 2) {
      const targetLen = Math.ceil(out.length * textLength);
      const target = Math.ceil(textLength);
      const combined = out.repeat(target);
      return combined.slice(0, targetLen);
    }
    return out;
  }

  // shared/components/TranslationsProvider.js
  var TranslationContext = U({
    /** @type {LocalTranslationFn} */
    t: () => {
      throw new Error("must implement");
    }
  });
  function TranslationProvider({ children, translationObject, fallback, textLength = 1 }) {
    function t3(inputKey, replacements) {
      const subject = translationObject?.[inputKey]?.title || fallback?.[inputKey]?.title;
      return apply(subject, replacements, textLength);
    }
    return /* @__PURE__ */ k(TranslationContext.Provider, { value: { t: t3 } }, children);
  }

  // pages/release-notes/app/types.js
  function useTypedTranslation() {
    return {
      t: j2(TranslationContext).t
    };
  }

  // pages/release-notes/app/components/ErrorFallback.js
  function ErrorFallback() {
    const { t: t3 } = useTypedTranslation();
    return /* @__PURE__ */ k("h1", null, t3("somethingWentWrong"));
  }

  // pages/release-notes/app/components/ReleaseNotes.js
  var import_classnames5 = __toESM(require_classnames(), 1);

  // shared/components/Button/Button.js
  var import_classnames2 = __toESM(require_classnames(), 1);

  // shared/components/Button/Button.module.css
  var Button_default = {
    button: "Button_button",
    lg: "Button_lg",
    xl: "Button_xl",
    standard: "Button_standard",
    accent: "Button_accent",
    accentBrand: "Button_accentBrand",
    primary: "Button_primary",
    ghost: "Button_ghost"
  };

  // shared/components/Button/Button.js
  function Button({ variant, size = "md", className, children, onClick, type = "button" }) {
    return /* @__PURE__ */ k(
      "button",
      {
        className: (0, import_classnames2.default)(Button_default.button, { [Button_default[`${variant}`]]: !!variant, [Button_default[size]]: size }, className),
        type,
        onClick: (
          /**
           * @param {import("preact").TargetedMouseEvent<EventTarget>} event
           */
          (event) => {
            if (onClick) {
              onClick(event);
            }
          }
        )
      },
      children
    );
  }

  // shared/components/Card/Card.js
  var import_classnames3 = __toESM(require_classnames(), 1);

  // shared/components/Card/Card.module.css
  var Card_default = {
    card: "Card_card"
  };

  // shared/components/Card/Card.js
  function Card({ className, children }) {
    return /* @__PURE__ */ k("section", { className: (0, import_classnames3.default)(Card_default.card, className) }, children);
  }

  // shared/components/Text/Text.js
  var import_classnames4 = __toESM(require_classnames(), 1);

  // shared/components/Text/Text.module.css
  var Text_default = {
    root: "Text_root",
    "title-1": "Text_title-1",
    strictSpacing: "Text_strictSpacing",
    "title-2": "Text_title-2",
    "title-2-emphasis": "Text_title-2-emphasis",
    headline: "Text_headline",
    subheadline: "Text_subheadline",
    body: "Text_body",
    "body-emphasis": "Text_body-emphasis",
    "label-small": "Text_label-small",
    "label-default": "Text_label-default",
    "label-medium": "Text_label-medium",
    "caption-2-emphasis": "Text_caption-2-emphasis",
    "custom-title-1": "Text_custom-title-1"
  };

  // shared/components/Text/Text.js
  function Text({ as: Comp = "p", variant, strictSpacing = true, className, children }) {
    return /* @__PURE__ */ k(Comp, { className: (0, import_classnames4.default)(Text_default.root, className, { [Text_default[`${variant}`]]: !!variant, [Text_default.strictSpacing]: strictSpacing }) }, children);
  }

  // pages/release-notes/app/settings.provider.js
  var SettingsContext = U(
    /** @type {{settings: import("./settings.js").Settings}} */
    {}
  );
  function SettingsProvider({ settings, children }) {
    return /* @__PURE__ */ k(SettingsContext.Provider, { value: { settings } }, children);
  }
  function usePlatformName() {
    return j2(SettingsContext).settings.platform.name;
  }

  // pages/release-notes/app/components/ContentPlaceholder.module.css
  var ContentPlaceholder_default = {
    contentPlaceholder: "ContentPlaceholder_contentPlaceholder"
  };

  // pages/release-notes/app/components/ContentPlaceholder.js
  function ContentPlaceholder() {
    return /* @__PURE__ */ k("div", { className: ContentPlaceholder_default.contentPlaceholder, "aria-hidden": "true", "data-testid": "placeholder" }, /* @__PURE__ */ k("h2", null), /* @__PURE__ */ k("p", null), /* @__PURE__ */ k("ul", null, /* @__PURE__ */ k("li", null, /* @__PURE__ */ k("p", null), /* @__PURE__ */ k("p", null)), /* @__PURE__ */ k("li", null, /* @__PURE__ */ k("p", null), /* @__PURE__ */ k("p", null))));
  }

  // pages/release-notes/app/components/OpenIn16.js
  function OpenIn16({ className }) {
    return /* @__PURE__ */ k("svg", { fill: "none", viewBox: "0 0 16 16", xmlns: "http://www.w3.org/2000/svg", className }, /* @__PURE__ */ k(
      "path",
      {
        fill: "currentColor",
        d: "M7.361 1.013a.626.626 0 0 1 0 1.224l-.126.013H5A2.75 2.75 0 0 0 2.25 5v6A2.75 2.75 0 0 0 5 13.75h6A2.75 2.75 0 0 0 13.75 11V8.765a.625.625 0 0 1 1.25 0V11a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V5a4 4 0 0 1 4-4h2.235l.126.013Z"
      }
    ), /* @__PURE__ */ k(
      "path",
      {
        fill: "currentColor",
        d: "M12.875 1C14.049 1 15 1.951 15 3.125v2.25a.625.625 0 1 1-1.25 0v-2.24L9.067 7.817a.626.626 0 0 1-.884-.884l4.682-4.683h-2.24a.625.625 0 1 1 0-1.25h2.25Z"
      }
    ));
  }

  // pages/release-notes/app/components/ReleaseNotes.module.css
  var ReleaseNotes_default = {
    article: "ReleaseNotes_article",
    heading: "ReleaseNotes_heading",
    card: "ReleaseNotes_card",
    title: "ReleaseNotes_title",
    statusContainer: "ReleaseNotes_statusContainer",
    gridIcon: "ReleaseNotes_gridIcon",
    statusIcon: "ReleaseNotes_statusIcon",
    checkIcon: "ReleaseNotes_checkIcon",
    alertIcon: "ReleaseNotes_alertIcon",
    warningIcon: "ReleaseNotes_warningIcon",
    spinnerIcon: "ReleaseNotes_spinnerIcon",
    spinner: "ReleaseNotes_spinner",
    statusText: "ReleaseNotes_statusText",
    statusTimestamp: "ReleaseNotes_statusTimestamp",
    buttonContainer: "ReleaseNotes_buttonContainer",
    notesHeading: "ReleaseNotes_notesHeading",
    notesSubheading: "ReleaseNotes_notesSubheading",
    notesIcon: "ReleaseNotes_notesIcon",
    notesIconPrivacyPro: "ReleaseNotes_notesIconPrivacyPro",
    releaseTitle: "ReleaseNotes_releaseTitle",
    releaseVersion: "ReleaseNotes_releaseVersion",
    listContainer: "ReleaseNotes_listContainer",
    listGrid: "ReleaseNotes_listGrid",
    list: "ReleaseNotes_list",
    listItem: "ReleaseNotes_listItem",
    newTag: "ReleaseNotes_newTag",
    updatesLink: "ReleaseNotes_updatesLink",
    linkIcon: "ReleaseNotes_linkIcon"
  };

  // pages/release-notes/app/components/ReleaseNotes.js
  function PageTitle({ title }) {
    return /* @__PURE__ */ k("h1", { className: ReleaseNotes_default.title }, title);
  }
  function StatusText({ status, version, progress = 0 }) {
    const { t: t3 } = useTypedTranslation();
    const progressPercentage = (progress * 100).toFixed(0);
    const statusTexts = {
      loaded: t3("browserUpToDate"),
      loading: t3("checkingForUpdate"),
      loadingError: t3("loadingError"),
      updateReady: t3("newVersionAvailable"),
      updateError: t3("updateError"),
      criticalUpdateReady: t3("criticallyOutOfDate"),
      updateDownloading: t3("updateDownloading", { progress: progressPercentage }),
      updatePreparing: t3("updatePreparing")
    };
    return /* @__PURE__ */ k(Text, { variant: "title-2", className: ReleaseNotes_default.statusText }, t3("versionNumber", { version: `${version}` }), " \u2014 ", statusTexts[status]);
  }
  function StatusIcon({ status, className }) {
    const iconClasses = {
      loaded: ReleaseNotes_default.checkIcon,
      loading: ReleaseNotes_default.spinnerIcon,
      loadingError: ReleaseNotes_default.warningIcon,
      updateReady: ReleaseNotes_default.alertIcon,
      criticalUpdateReady: ReleaseNotes_default.warningIcon,
      updateError: ReleaseNotes_default.warningIcon,
      updatePreparing: ReleaseNotes_default.spinnerIcon,
      updateDownloading: ReleaseNotes_default.spinnerIcon
    };
    return /* @__PURE__ */ k("div", { className: (0, import_classnames5.default)(ReleaseNotes_default.statusIcon, iconClasses[status], className) });
  }
  function StatusTimestamp({ timestamp }) {
    const { t: t3 } = useTypedTranslation();
    const date = new Date(timestamp);
    const today = /* @__PURE__ */ new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1e3);
    const timeString = date.toLocaleTimeString("en", { timeStyle: "short" });
    let dateString = `${date.toLocaleDateString("en", { dateStyle: "full" })} ${timeString}`;
    if (date.getDate() === yesterday.getDate() && date.getMonth() === yesterday.getMonth() && date.getFullYear() === yesterday.getFullYear()) {
      dateString = t3("yesterdayAt", { time: timeString });
    }
    if (date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear()) {
      dateString = t3("todayAt", { time: timeString });
    }
    return /* @__PURE__ */ k(Text, { variant: "body", className: ReleaseNotes_default.statusTimestamp }, t3("lastChecked", { date: dateString }));
  }
  function UpdateStatus({ status, timestamp, version, progress }) {
    return /* @__PURE__ */ k("div", { className: ReleaseNotes_default.statusContainer }, /* @__PURE__ */ k(StatusIcon, { status, className: ReleaseNotes_default.gridIcon }), /* @__PURE__ */ k(StatusText, { status, version, progress }), /* @__PURE__ */ k(StatusTimestamp, { timestamp }));
  }
  function ReleaseNotesHeading({ title, version, showNewTag = false }) {
    const { t: t3 } = useTypedTranslation();
    return /* @__PURE__ */ k("header", { className: ReleaseNotes_default.notesHeading }, /* @__PURE__ */ k("h2", { className: ReleaseNotes_default.releaseTitle }, title, showNewTag && /* @__PURE__ */ k("span", { className: ReleaseNotes_default.newTag }, t3("new"))), /* @__PURE__ */ k(Text, { variant: "title-2", className: ReleaseNotes_default.releaseVersion }, t3("versionNumber", { version: `${version}` })));
  }
  function ReleaseNotesSubheading({ icon, title }) {
    return /* @__PURE__ */ k("div", { className: ReleaseNotes_default.notesSubheading }, icon && /* @__PURE__ */ k("span", { className: (0, import_classnames5.default)(ReleaseNotes_default.notesIcon, ReleaseNotes_default[`notesIcon${icon}`]) }), /* @__PURE__ */ k(Text, { as: "h3", variant: "headline" }, title));
  }
  function ReleaseNotesList({ notes }) {
    return /* @__PURE__ */ k("ul", { className: ReleaseNotes_default.list }, notes.map((note) => /* @__PURE__ */ k(Text, { as: "li", variant: "body", className: ReleaseNotes_default.listItem }, note)));
  }
  function ReleaseNotesContent({ title: releaseTitle, currentVersion, latestVersion, notes: releaseNotes }) {
    if (!releaseTitle || !releaseNotes.length) return null;
    const version = latestVersion || currentVersion;
    const showNewTag = !!latestVersion && currentVersion !== latestVersion;
    return /* @__PURE__ */ k($, null, /* @__PURE__ */ k(ReleaseNotesHeading, { title: releaseTitle, version, showNewTag }), /* @__PURE__ */ k("div", { className: ReleaseNotes_default.listGrid }, releaseNotes.map(({ icon, title, notes }) => /* @__PURE__ */ k("div", { class: ReleaseNotes_default.listContainer }, title && /* @__PURE__ */ k(ReleaseNotesSubheading, { title, icon }), /* @__PURE__ */ k(ReleaseNotesList, { notes })))));
  }
  function CardContents({ releaseData }) {
    const { t: t3 } = useTypedTranslation();
    const { status } = releaseData;
    const isLoading = status === "loading" || status === "updateDownloading" || status === "updatePreparing";
    if (isLoading || status === "loadingError") {
      return /* @__PURE__ */ k(ContentPlaceholder, null);
    }
    const notes = [];
    const { currentVersion, latestVersion, releaseTitle, releaseNotes, releaseNotesPrivacyPro } = releaseData;
    if (releaseNotes?.length) {
      notes.push({ notes: releaseNotes });
    }
    if (releaseNotesPrivacyPro?.length) {
      notes.push({
        icon: "PrivacyPro",
        title: t3("forSubscribers"),
        notes: [
          ...releaseNotesPrivacyPro,
          /* The following should only get translated when the contents of the Release Notes update message are localized */
          /* @__PURE__ */ k("span", null, "Not subscribed? Find out more at", " ", /* @__PURE__ */ k("a", { href: "https://duckduckgo.com/pro", target: "_blank" }, "duckduckgo.com/pro"))
        ]
      });
    }
    return /* @__PURE__ */ k(ReleaseNotesContent, { title: releaseTitle, currentVersion, latestVersion, notes });
  }
  function UpdateButton({ releaseData }) {
    const { t: t3 } = useTypedTranslation();
    const { messages } = useMessaging();
    const platform = usePlatformName();
    const { status } = releaseData;
    let button;
    if (status === "loadingError") {
      button = /* @__PURE__ */ k(Button, { onClick: () => messages?.retryFetchReleaseNotes(), variant: "accentBrand", size: platform === "macos" ? "lg" : "md" }, t3("retryGettingReleaseNotes"));
    }
    if (status === "updateError") {
      button = /* @__PURE__ */ k(Button, { onClick: () => messages?.retryUpdate(), variant: "accentBrand", size: platform === "macos" ? "lg" : "md" }, t3("retryUpdate"));
    }
    if (status === "updateReady" || status === "criticalUpdateReady") {
      const { automaticUpdate } = releaseData;
      const buttonText = automaticUpdate ? t3("restartToUpdate") : t3("updateBrowser");
      button = /* @__PURE__ */ k(Button, { onClick: () => messages?.browserRestart(), variant: "accentBrand", size: platform === "macos" ? "lg" : "md" }, buttonText);
    }
    if (!button) return null;
    return /* @__PURE__ */ k("div", { className: ReleaseNotes_default.buttonContainer }, button);
  }
  function ReleaseNotes({ releaseData }) {
    const { t: t3 } = useTypedTranslation();
    const { status, currentVersion, lastUpdate } = releaseData;
    const timestampInMilliseconds = lastUpdate * 1e3;
    let progress = 0;
    if (status === "updateDownloading") {
      const { downloadProgress } = releaseData;
      if (downloadProgress && !Number.isNaN(downloadProgress)) {
        progress = downloadProgress;
      } else {
        console.warn("Invalid download progress value in data");
      }
    }
    const shouldShowButton = status === "updateReady" || status === "criticalUpdateReady" || status === "updateError" || status === "loadingError";
    return /* @__PURE__ */ k("article", { className: ReleaseNotes_default.article }, /* @__PURE__ */ k("header", { className: ReleaseNotes_default.heading }, /* @__PURE__ */ k("p", null, t3("thankyou")), /* @__PURE__ */ k(PageTitle, { title: t3("browserReleaseNotes") }), /* @__PURE__ */ k(UpdateStatus, { status, timestamp: timestampInMilliseconds, version: currentVersion, progress }), shouldShowButton && /* @__PURE__ */ k(UpdateButton, { releaseData })), status !== "loadingError" && /* @__PURE__ */ k(Card, { className: ReleaseNotes_default.card }, /* @__PURE__ */ k(CardContents, { releaseData })), /* @__PURE__ */ k("a", { href: "https://duckduckgo.com/updates", target: "_blank", className: ReleaseNotes_default.updatesLink }, t3("whatsNewAtDuckDuckGoLink"), /* @__PURE__ */ k(OpenIn16, { className: ReleaseNotes_default.linkIcon })));
  }

  // pages/release-notes/app/components/App.js
  function App({ children }) {
    const { messages } = useMessaging();
    const { isDarkMode } = useEnv();
    const [releaseData, setReleaseData] = d2();
    A2(() => {
      return messages?.onUpdate((data) => {
        console.log("DATA RECEIVED", data);
        setReleaseData(data);
      });
    }, []);
    function didCatch(error) {
      const message = error?.message || "unknown";
      console.error("ErrorBoundary", message);
      messages?.reportPageException({ message });
    }
    return /* @__PURE__ */ k("main", { className: App_default.main, "data-theme": isDarkMode ? "dark" : "light" }, /* @__PURE__ */ k(ErrorBoundary, { didCatch: ({ error }) => didCatch(error), fallback: /* @__PURE__ */ k(ErrorFallback, null) }, /* @__PURE__ */ k("header", { className: App_default.header }, /* @__PURE__ */ k(DuckDuckGoLogo, null)), /* @__PURE__ */ k("div", { class: App_default.core }, releaseData && /* @__PURE__ */ k(ReleaseNotes, { releaseData })), /* @__PURE__ */ k(WillThrow, null), children));
  }
  function WillThrow() {
    const env = useEnv();
    if (env.willThrow) {
      throw new Error("Simulated Exception");
    }
    return null;
  }

  // pages/release-notes/app/Components.module.css
  var Components_default = {
    main: "Components_main",
    card: "Components_card"
  };

  // pages/release-notes/app/sampleData.js
  var timestampInSeconds = Date.now() / 1e3;
  var sampleData = {
    loading: {
      status: "loading",
      currentVersion: "1.0.1",
      lastUpdate: timestampInSeconds - 24 * 60 * 60
    },
    loadingError: {
      status: "loadingError",
      currentVersion: "1.0.1",
      lastUpdate: timestampInSeconds - 24 * 60 * 60
    },
    loaded: {
      currentVersion: "1.0.1",
      latestVersion: "1.0.1",
      lastUpdate: timestampInSeconds,
      status: "loaded",
      releaseTitle: "May 20 2024",
      releaseNotes: [
        "Startup Boost Enabled! DuckDuckGo will now run a background task whenever you startup your computer to help it launch faster.",
        "Fixed an issue where Microsoft Teams links wouldn't open the Teams app.",
        "Improved credential autofill on websites in Dutch, French, German, Italian, Spanish, and Swedish."
      ],
      releaseNotesPrivacyPro: [
        "Personal Information Removal update! The list of data broker sites we can scan and remove your info from is growing.",
        "Privacy Pro is currently available to U.S. residents only"
      ]
    },
    updateReady: {
      currentVersion: "1.0.1",
      latestVersion: "1.2.0",
      lastUpdate: timestampInSeconds,
      status: "updateReady",
      automaticUpdate: true,
      releaseTitle: "June 20 2024",
      releaseNotes: [
        "Startup Boost Enabled! DuckDuckGo will now run a background task whenever you startup your computer to help it launch faster.",
        "Fixed an issue where Microsoft Teams links wouldn't open the Teams app.",
        "Improved credential autofill on websites in Dutch, French, German, Italian, Spanish, and Swedish."
      ],
      releaseNotesPrivacyPro: [
        "Personal Information Removal update! The list of data broker sites we can scan and remove your info from is growing.",
        "Privacy Pro is currently available to U.S. residents only"
      ]
    },
    criticalUpdateReady: {
      currentVersion: "1.0.1",
      latestVersion: "1.2.0",
      lastUpdate: timestampInSeconds,
      status: "criticalUpdateReady",
      automaticUpdate: true,
      releaseTitle: "June 20 2024",
      releaseNotes: [
        "Startup Boost Enabled! DuckDuckGo will now run a background task whenever you startup your computer to help it launch faster.",
        "Fixed an issue where Microsoft Teams links wouldn't open the Teams app.",
        "Improved credential autofill on websites in Dutch, French, German, Italian, Spanish, and Swedish."
      ],
      releaseNotesPrivacyPro: [
        "Personal Information Removal update! The list of data broker sites we can scan and remove your info from is growing.",
        "Privacy Pro is currently available to U.S. residents only"
      ]
    },
    updateError: {
      currentVersion: "1.0.1",
      latestVersion: "1.2.0",
      lastUpdate: timestampInSeconds,
      status: "updateError",
      releaseTitle: "June 20 2024",
      releaseNotes: [
        "Startup Boost Enabled! DuckDuckGo will now run a background task whenever you startup your computer to help it launch faster.",
        "Fixed an issue where Microsoft Teams links wouldn't open the Teams app.",
        "Improved credential autofill on websites in Dutch, French, German, Italian, Spanish, and Swedish."
      ],
      releaseNotesPrivacyPro: [
        "Personal Information Removal update! The list of data broker sites we can scan and remove your info from is growing.",
        "Privacy Pro is currently available to U.S. residents only"
      ]
    },
    updateDownloading: {
      currentVersion: "1.0.1",
      latestVersion: "1.2.0",
      lastUpdate: timestampInSeconds,
      status: "updateDownloading",
      downloadProgress: 0.74
    },
    updatePreparing: {
      currentVersion: "1.0.1",
      latestVersion: "1.2.0",
      lastUpdate: timestampInSeconds,
      status: "updatePreparing"
    }
  };

  // pages/release-notes/app/Components.js
  function Components() {
    const { t: t3 } = useTypedTranslation();
    const { isDarkMode } = useEnv();
    const platform = usePlatformName();
    const todayInMilliseconds = Date.now();
    const yesterdayInMilliseconds = new Date(todayInMilliseconds - 24 * 60 * 60 * 1e3).getTime();
    const sampleNotesData = [
      {
        notes: [
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras vel viverra est. Ut non nisi lacus. Ut sodales leo sed ex condimentum tincidunt.",
          "Sed eget risus luctus, convallis sapien nec, tincidunt orci.",
          "Sed et lobortis enim. Curabitur sit amet placerat felis."
        ]
      },
      {
        icon: "PrivacyPro",
        title: t3("forSubscribers"),
        notes: [
          "Cras egestas, dui eu sodales congue, ex augue vehicula ipsum, sed egestas est justo in enim.",
          "Duis varius in ex at vestibulum. Morbi finibus fringilla urna, ac varius quam vestibulum sit amet.",
          "Morbi a ligula vel metus ultrices sodales quis vel velit."
        ]
      }
    ];
    return /* @__PURE__ */ k("main", { className: Components_default.main, "data-theme": isDarkMode ? "dark" : "light" }, /* @__PURE__ */ k("h1", null, "Release Notes Components"), /* @__PURE__ */ k("h2", null, "DuckDuckGo Logo"), /* @__PURE__ */ k(DuckDuckGoLogo, null), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Page Title"), /* @__PURE__ */ k(PageTitle, { title: t3("browserReleaseNotes") }), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Update Status"), /* @__PURE__ */ k(UpdateStatus, { status: "loading", version: "1.0.1", timestamp: yesterdayInMilliseconds }), /* @__PURE__ */ k(UpdateStatus, { status: "loadingError", version: "1.0.1", timestamp: yesterdayInMilliseconds }), /* @__PURE__ */ k(UpdateStatus, { status: "loaded", version: "1.0.1", timestamp: todayInMilliseconds }), /* @__PURE__ */ k(UpdateStatus, { status: "updateReady", version: "1.2.0", timestamp: todayInMilliseconds }), /* @__PURE__ */ k(UpdateStatus, { status: "criticalUpdateReady", version: "1.2.0", timestamp: todayInMilliseconds }), /* @__PURE__ */ k(UpdateStatus, { status: "updateError", version: "1.2.0", timestamp: todayInMilliseconds }), /* @__PURE__ */ k(UpdateStatus, { status: "updateDownloading", version: "1.2.0", timestamp: todayInMilliseconds, progress: 0.35 }), /* @__PURE__ */ k(UpdateStatus, { status: "updatePreparing", version: "1.2.0", timestamp: todayInMilliseconds }), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Update Buttons"), /* @__PURE__ */ k("div", null, /* @__PURE__ */ k(Button, { variant: "accentBrand", size: platform === "macos" ? "lg" : "md" }, t3("retryGettingReleaseNotes"))), /* @__PURE__ */ k("div", null, /* @__PURE__ */ k(Button, { variant: "accentBrand", size: platform === "macos" ? "lg" : "md" }, t3("restartToUpdate"))), /* @__PURE__ */ k("div", null, /* @__PURE__ */ k(Button, { variant: "accentBrand", size: platform === "macos" ? "lg" : "md" }, t3("updateBrowser"))), /* @__PURE__ */ k("div", null, /* @__PURE__ */ k(Button, { variant: "accentBrand", size: platform === "macos" ? "lg" : "md" }, t3("retryUpdate"))), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Content Placeholder"), /* @__PURE__ */ k(ContentPlaceholder, null), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Release Notes Heading"), /* @__PURE__ */ k(ReleaseNotesHeading, { title: "May 10 2023", version: "1.0.0", showNewTag: false }), /* @__PURE__ */ k(ReleaseNotesHeading, { title: "May 10 2024", version: "1.2.0", showNewTag: true }), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Release Notes Subheading"), /* @__PURE__ */ k(ReleaseNotesSubheading, { title: "Release Notes Subheading without Icon" }), /* @__PURE__ */ k(ReleaseNotesSubheading, { icon: "PrivacyPro", title: "Release Notes Subheading with Privacy Pro Icon" }), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Release Notes List"), /* @__PURE__ */ k(ReleaseNotesList, { notes: sampleNotesData[0].notes }), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Content Placeholder Inside a Card"), /* @__PURE__ */ k(Card, { className: Components_default.card }, /* @__PURE__ */ k(ContentPlaceholder, null)), /* @__PURE__ */ k("hr", null), /* @__PURE__ */ k("h2", null, "Release Notes Inside a Card"), /* @__PURE__ */ k(Card, { className: Components_default.card }, /* @__PURE__ */ k(ReleaseNotesContent, { title: "May 10 2024", currentVersion: "1.0.1", latestVersion: "1.2.0", notes: sampleNotesData })), /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.loading }), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.loaded })), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.loadingError })), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.updateDownloading })), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.updatePreparing })), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.updateError })), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.updateReady })), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.criticalUpdateReady })), /* @__PURE__ */ k(LoadingThen, null, /* @__PURE__ */ k(
      ReleaseNotes,
      {
        releaseData: (
          /** @type {import('../types/release-notes.js').UpdateMessage} */
          {
            ...sampleData.updateReady,
            automaticUpdate: false
          }
        )
      }
    )));
  }
  function LoadingThen({ children }) {
    const [ready, setReady] = d2(false);
    A2(() => {
      setTimeout(() => setReady(true), 1e3);
    }, []);
    if (ready) return children;
    return /* @__PURE__ */ k(ReleaseNotes, { releaseData: sampleData.loading });
  }

  // shared/call-with-retry.js
  async function callWithRetry(fn, params = {}) {
    const { maxAttempts = 10, intervalMs = 300 } = params;
    let attempt = 1;
    while (attempt <= maxAttempts) {
      try {
        return { value: await fn(), attempt };
      } catch (error) {
        if (attempt === maxAttempts) {
          return { error: `Max attempts reached: ${error}` };
        }
        await new Promise((resolve) => setTimeout(resolve, intervalMs));
        attempt++;
      }
    }
    return { error: "Unreachable: value not retrieved" };
  }

  // pages/release-notes/public/locales/en/release-notes.json
  var release_notes_default = {
    smartling: {
      string_format: "icu",
      translate_paths: [
        {
          path: "*/title",
          key: "{*}/title",
          instruction: "*/note"
        }
      ]
    },
    browserReleaseNotes: {
      title: "Release Notes",
      note: "Page title for the Browser Release Notes page showing what's new in the current release"
    },
    versionNumber: {
      title: "Version {version}",
      note: "Text that contains the version number for the current release"
    },
    lastChecked: {
      title: "Last checked: {date}",
      note: "Text that contains the date and time of the last check for version updates"
    },
    todayAt: {
      title: "Today at {time}",
      note: "Text that marks an event as having happened today at a set time (ex: Today at 7:34pm)"
    },
    yesterdayAt: {
      title: "Yesterday at {time}",
      note: "Text that marks an event as having happened yesterday at a set time (ex: Yesterday at 7:34pm)"
    },
    browserUpToDate: {
      title: "DuckDuckGo is up to date",
      note: "Status text for when the browser is already up to date"
    },
    newVersionAvailable: {
      title: "A newer version of the browser is available",
      note: "Status text for when a new browser version is available"
    },
    criticallyOutOfDate: {
      title: "Critical update needed",
      note: "Status text for when a new browser version is available and the current version is very out of date"
    },
    checkingForUpdate: {
      title: "Checking for update",
      note: "Status text for when the browser is checking for a newer version"
    },
    updateError: {
      title: "Update failed",
      note: "Status text for when an error has occurred during the update process"
    },
    updateDownloading: {
      title: "Downloading update {progress}%",
      note: "Status text for when the browser is downloading a new update. {progress} is a placeholder for a number from 0 to 100 - the word {progress} should not be translated, but it should be placed in the appropriate position within the text. The percentage sign should also be placed correctly according to the locale (example: Downloading Update 74%)"
    },
    updatePreparing: {
      title: "Preparing update",
      note: "Status text for when the browser has finished downloading the update but is still installing it"
    },
    restartToUpdate: {
      title: "Restart To Update",
      note: "Label for a button that triggers a browser restart after a version update"
    },
    updateBrowser: {
      title: "Update DuckDuckGo",
      note: "Label for a button that triggers a manual browser update"
    },
    retryUpdate: {
      title: "Retry Update",
      note: "Label for a button that retries applying the failed update"
    },
    forSubscribers: {
      title: "For DuckDuckGo Subscribers",
      note: "Heading label for release notes specific to DuckDuckGo Subscribers"
    },
    new: {
      title: "New",
      note: "Text for tag that appears next to version number to indicate it is newly released"
    },
    somethingWentWrong: {
      title: "Something went wrong",
      note: "A message shown when the application experienced a crash"
    },
    retryGettingReleaseNotes: {
      title: "Reload Summary",
      note: "A button label that allows the user to retry getting the release notes after a loading error"
    },
    loadingError: {
      title: "Error loading update summary",
      note: "A message shown when the application experienced a loading error"
    },
    thankyou: {
      title: "Thanks for choosing DuckDuckGo!",
      note: "Subheader text for tag that appears above page header expressing gratitude for choosing DuckDuckGo"
    },
    whatsNewAtDuckDuckGoLink: {
      title: "See what else we\u2019ve been working on",
      note: "Text for a link that opens the DuckDuckGo blog to show the latest news and updates"
    }
  };

  // pages/release-notes/app/settings.js
  var Settings = class _Settings {
    /**
     * @param {object} params
     * @param {{name: 'macos' | 'windows'}} [params.platform]
     */
    constructor({ platform = { name: "macos" } }) {
      this.platform = platform;
    }
    withPlatformName(name) {
      const valid = ["windows", "macos"];
      if (valid.includes(
        /** @type {any} */
        name
      )) {
        return new _Settings({
          ...this,
          platform: { name }
        });
      }
      return this;
    }
  };

  // pages/release-notes/app/index.js
  var MessagingContext = U({
    messages: (
      /** @type {import('../src/index.js').ReleaseNotesPage | null} */
      null
    )
  });
  var useMessaging = () => j2(MessagingContext);
  function installGlobalSideEffects(environment, settings) {
    document.body.dataset.platformName = settings.platform.name;
    document.body.dataset.display = environment.display;
  }
  async function init(messages, baseEnvironment2) {
    const result = await callWithRetry(() => messages.initialSetup());
    if ("error" in result) {
      throw new Error(result.error);
    }
    const init2 = result.value;
    const environment = baseEnvironment2.withEnv(init2.env).withLocale(init2.locale).withLocale(baseEnvironment2.urlParams.get("locale")).withTextLength(baseEnvironment2.urlParams.get("textLength")).withDisplay(baseEnvironment2.urlParams.get("display"));
    const settings = new Settings({}).withPlatformName(baseEnvironment2.injectName).withPlatformName(init2.platform?.name).withPlatformName(baseEnvironment2.urlParams.get("platform"));
    installGlobalSideEffects(environment, settings);
    const strings = environment.locale === "en" ? release_notes_default : await fetch(`./locales/${environment.locale}/release-notes.json`).then((x2) => x2.json()).catch((e3) => {
      console.error("Could not load locale", environment.locale, e3);
      return release_notes_default;
    });
    const root = document.querySelector("#app");
    if (!root) throw new Error("could not render, root element missing");
    if (environment.display === "app") {
      Q(
        /* @__PURE__ */ k(
          EnvironmentProvider,
          {
            debugState: environment.debugState,
            injectName: environment.injectName,
            willThrow: environment.willThrow,
            env: environment.env
          },
          /* @__PURE__ */ k(SettingsProvider, { settings }, /* @__PURE__ */ k(TranslationProvider, { translationObject: strings, fallback: release_notes_default, textLength: environment.textLength }, /* @__PURE__ */ k(MessagingContext.Provider, { value: { messages } }, /* @__PURE__ */ k(App, null))))
        ),
        root
      );
    }
    if (environment.display === "components") {
      Q(
        /* @__PURE__ */ k(EnvironmentProvider, { debugState: environment.debugState, injectName: environment.injectName, willThrow: environment.willThrow }, /* @__PURE__ */ k(SettingsProvider, { settings }, /* @__PURE__ */ k(TranslationProvider, { translationObject: strings, fallback: release_notes_default, textLength: environment.textLength }, /* @__PURE__ */ k(MessagingContext.Provider, { value: { messages } }, /* @__PURE__ */ k(Components, null))))),
        root
      );
    }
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
        } catch (e3) {
          reject(e3);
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

  // ../injected/src/captured-globals.js
  var Set2 = globalThis.Set;
  var Reflect2 = globalThis.Reflect;
  var customElementsGet = globalThis.customElements?.get.bind(globalThis.customElements);
  var customElementsDefine = globalThis.customElements?.define.bind(globalThis.customElements);
  var numberIsFinite = Number.isFinite;
  var numberIsNaN = Number.isNaN;
  var objectDefineProperty = Object.defineProperty;
  var URL2 = globalThis.URL;
  var Proxy2 = globalThis.Proxy;
  var functionToString = Function.prototype.toString;
  var TypeError2 = globalThis.TypeError;
  var Symbol2 = globalThis.Symbol;
  var dispatchEvent = globalThis.dispatchEvent?.bind(globalThis);
  var performanceNow = globalThis.performance?.now?.bind(globalThis.performance) ?? Date.now;
  var addEventListener = globalThis.addEventListener?.bind(globalThis);
  var removeEventListener = globalThis.removeEventListener?.bind(globalThis);
  var CustomEvent2 = globalThis.CustomEvent;
  var NodePrototype = globalThis.Node?.prototype;
  var Promise2 = globalThis.Promise;
  var String2 = globalThis.String;
  var Map2 = globalThis.Map;
  var mapGet = globalThis.Map.prototype.get;
  var mapHas = globalThis.Map.prototype.has;
  var mapSet = globalThis.Map.prototype.set;
  var mapDelete = globalThis.Map.prototype.delete;
  var promiseThen = globalThis.Promise.prototype.then;
  var promiseReject = globalThis.Promise.reject.bind(globalThis.Promise);
  var promiseResolve = globalThis.Promise.resolve.bind(globalThis.Promise);
  var numberToString = globalThis.Number.prototype.toString;
  var Event = globalThis.Event;
  var EventTarget = globalThis.EventTarget;
  var setTimeout2 = globalThis.setTimeout.bind(globalThis);
  var queueMicrotask2 = globalThis.queueMicrotask.bind(globalThis);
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
  var Uint32Array = globalThis.Uint32Array;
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

  // ../messaging/schema.js
  function defineOwnField(target, name) {
    const descriptor = (
      /** @type {PropertyDescriptor} */
      {
        __proto__: null,
        value: void 0,
        writable: true,
        enumerable: true,
        configurable: true
      }
    );
    objectDefineProperty(target, name, descriptor);
  }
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
      defineOwnField(this, "context");
      defineOwnField(this, "featureName");
      defineOwnField(this, "method");
      defineOwnField(this, "id");
      defineOwnField(this, "params");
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

  // ../injected/src/navigator-global.js
  function ensureNavigatorDuckDuckGo({ defineProperty = objectDefineProperty } = {}) {
    if (navigator.duckduckgo) {
      return navigator.duckduckgo;
    }
    const target = { messageHandlers: {} };
    defineProperty(Navigator.prototype, "duckduckgo", {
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
    capturedWebkitHandlers = (
      /** @type {any} */
      { __proto__: null }
    );
    /**
     * @param {WebkitMessagingConfig} config
     * @param {import('../index.js').MessagingContext} messagingContext
     */
    constructor(config, messagingContext) {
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
      const captured = this.capturedWebkitHandlers[handler];
      if (!captured || typeof captured.postMessage !== "function") {
        throw new MissingHandler(`Missing webkit handler: '${handler}'`, handler);
      }
      return ReflectApply(captured.postMessage, captured.handler, [data]);
    }
    /**
     * Sends message to the webkit layer and waits for the specified response
     * @param {String} handler
     * @param {import('../index.js').RequestMessage} data
     * @returns {Promise<*>}
     * @internal
     */
    wkSendAndWait(handler, data) {
      try {
        return ReflectApply(promiseThen, this.wkSend(handler, data), [(response) => JSONparse(response || "{}")]);
      } catch (error) {
        return promiseReject(error);
      }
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
    request(msg) {
      return ReflectApply(promiseThen, this.wkSendAndWait(msg.context, msg), [
        (data) => {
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
      ]);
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
            return callback(data.params);
          }
          console.warn("Received a message that did not match the subscription", data);
          return void 0;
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
      } catch (e3) {
        console.error(".notify failed", e3);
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
        } catch (e3) {
          unsub();
          reject(new Error("request failed to send: " + e3.message || "unknown error"));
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
    /** @type {(json: string, secret: string) => void} */
    _capturedHandler;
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
      } catch (e3) {
        if (this.debug) {
          console.error("AndroidMessagingConfig error:", context);
          console.error(e3);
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
    /** @type {chrome.runtime.Port?} */
    port = null;
    /** @type {Set<(data: any) => void>} */
    handlers = /* @__PURE__ */ new Set();
    /** Whether the runtime.onMessage listener is registered. */
    listening = false;
    /**
     * @param {object} params
     * @param {string} params.portName
     * @internal
     */
    constructor(params) {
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

  // ../injected/src/features.js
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
      "sitePermissionsGeolocation",
      "sitePermissionsGeolocationPolicy",
      "sitePermissionsMediaCapture",
      "chromeWebstorePatching",
      "selectionTools",
      "segmentSkip",
      "pageTranslation"
    ]
  );
  var platformSupport = {
    apple: [
      "webDetectionMainWorld",
      "webCompat",
      "duckPlayerNative",
      ...baseFeatures,
      "pageContext",
      "print",
      "trackerProtection",
      "textSelection",
      "sitePermissionsGeolocation",
      "sitePermissionsMediaCapture"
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
      "selectionTools",
      "sitePermissionsGeolocationPolicy"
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
    "chrome-mv3-isolated": ["messageBridge"],
    integration: ["webDetection", ...baseFeatures, ...otherFeatures]
  };

  // ../injected/src/utils.js
  var globalObj = typeof window === "undefined" ? globalThis : window;
  var Error3 = globalObj.Error;
  var originalWindowDispatchEvent = typeof window === "undefined" ? null : window.dispatchEvent.bind(window);
  function isBeingFramed() {
    if (globalThis.location && "ancestorOrigins" in globalThis.location) {
      return globalThis.location.ancestorOrigins.length > 0;
    }
    return globalThis.top !== globalThis.window;
  }
  var DDGPromise = globalObj.Promise;
  var DDGReflect = globalObj.Reflect;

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
      } catch (e3) {
        console.error(".notify failed", e3);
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
        } catch (e3) {
          unsub();
          reject(new Error("request failed to send: " + e3.message || "unknown error"));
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
    /** @type {{
     * postMessage: (message: string) => void,
     * addEventListener: (type: string, listener: (event: MessageEvent) => void) => void,
     * } | null} */
    _capturedHandler;
    /**
     * @param {object} params
     * @param {Record<string, any>} params.target
     * @param {boolean} params.debug
     * @param {string} params.objectName - the object name for addWebMessageListener
     */
    constructor(params) {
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
      } catch (e3) {
        if (this.debug) {
          console.error("AndroidAdsjsMessagingConfig error:", context);
          console.error(e3);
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
        } catch (e3) {
          this._log("Error processing incoming message:", e3);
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
      } catch (e3) {
        this._log("Failed to send initial ping:", e3);
        return false;
      }
    }
  };

  // ../messaging/lib/typed-messages.js
  function createTypedMessages(_base, _messaging) {
    const asAny = (
      /** @type {any} */
      _messaging
    );
    return (
      /** @type {BaseClass} */
      asAny
    );
  }

  // ../messaging/index.js
  var MessagingContext2 = class {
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
      } catch (e3) {
        logNotificationError(this.messagingContext.env, name, data, e3);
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
      const id = randomUUID?.() || name + ".response";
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

  // shared/create-special-page-messaging.js
  function createSpecialPageMessaging(opts) {
    const messageContext = new MessagingContext2({
      context: "specialPages",
      featureName: opts.pageName,
      env: opts.env
    });
    try {
      if (opts.injectName === "chrome-mv3") {
        const extensionMessagingConfig = new ExtensionMessagingConfig({
          portName: "specialPages"
        });
        return new Messaging(messageContext, extensionMessagingConfig);
      } else if (opts.injectName === "windows") {
        const opts2 = new WindowsMessagingConfig({
          methods: {
            // @ts-expect-error - not in @types/chrome
            postMessage: globalThis.windowsInteropPostMessage,
            // @ts-expect-error - not in @types/chrome
            addEventListener: globalThis.windowsInteropAddEventListener,
            // @ts-expect-error - not in @types/chrome
            removeEventListener: globalThis.windowsInteropRemoveEventListener
          }
        });
        return new Messaging(messageContext, opts2);
      } else if (opts.injectName === "apple") {
        const opts2 = new WebkitMessagingConfig({
          webkitMessageHandlerNames: ["specialPages"]
        });
        return new Messaging(messageContext, opts2);
      } else if (opts.injectName === "android") {
        const opts2 = new AndroidMessagingConfig({
          messageSecret: "duckduckgo-android-messaging-secret",
          messageCallback: "messageCallback",
          javascriptInterface: messageContext.context,
          target: globalThis,
          debug: true
        });
        return new Messaging(messageContext, opts2);
      }
    } catch (e3) {
      console.error("could not access handlers for %s, falling back to mock interface", opts.injectName);
    }
    const fallback = opts.mockTransport?.() || new TestTransportConfig({
      /**
       * @param {import('@duckduckgo/messaging').NotificationMessage} msg
       */
      notify(msg) {
        console.log(msg);
      },
      /**
       * @param {import('@duckduckgo/messaging').RequestMessage} msg
       */
      request: (msg) => {
        console.log(msg);
        if (msg.method === "initialSetup") {
          return Promise.resolve({
            locale: "en",
            env: opts.env
          });
        }
        return Promise.resolve(null);
      },
      /**
       * @param {import('@duckduckgo/messaging').SubscriptionEvent} msg
       */
      subscribe(msg) {
        console.log(msg);
        return () => {
          console.log("teardown");
        };
      }
    });
    return new Messaging(messageContext, fallback);
  }

  // shared/environment.js
  var Environment = class _Environment {
    /**
     * @param {object} params
     * @param {'app' | 'components'} [params.display] - whether to show the application or component list
     * @param {'production' | 'development'} [params.env] - application environment
     * @param {URLSearchParams} [params.urlParams] - URL params passed into the page
     * @param {ImportMeta['injectName']} [params.injectName] - application platform
     * @param {boolean} [params.willThrow] - whether the application will simulate an error
     * @param {boolean} [params.debugState] - whether to show debugging UI
     * @param {keyof typeof import('./utils').translationsLocales} [params.locale] - for applications strings and numbers formatting
     * @param {number} [params.textLength] - what ratio of text should be used. Set a number higher than 1 to have longer strings for testing
     */
    constructor({
      env = "production",
      urlParams = new URLSearchParams(location.search),
      injectName = "windows",
      willThrow = urlParams.get("willThrow") === "true",
      debugState = urlParams.has("debugState"),
      display = "app",
      locale = "en",
      textLength = 1
    } = {}) {
      this.display = display;
      this.urlParams = urlParams;
      this.injectName = injectName;
      this.willThrow = willThrow;
      this.debugState = debugState;
      this.env = env;
      this.locale = locale;
      this.textLength = textLength;
    }
    /**
     * @param {string|null|undefined} injectName
     * @returns {Environment}
     */
    withInjectName(injectName) {
      if (!injectName) return this;
      if (!isInjectName(injectName)) return this;
      return new _Environment({
        ...this,
        injectName
      });
    }
    /**
     * @param {string|null|undefined} env
     * @returns {Environment}
     */
    withEnv(env) {
      if (!env) return this;
      if (env !== "production" && env !== "development") return this;
      return new _Environment({
        ...this,
        env
      });
    }
    /**
     * @param {string|null|undefined} display
     * @returns {Environment}
     */
    withDisplay(display) {
      if (!display) return this;
      if (display !== "app" && display !== "components") return this;
      return new _Environment({
        ...this,
        display
      });
    }
    /**
     * @param {string|null|undefined} locale
     * @returns {Environment}
     */
    withLocale(locale) {
      if (!locale) return this;
      if (typeof locale !== "string") return this;
      if (locale.length !== 2) return this;
      return new _Environment({
        ...this,
        locale
      });
    }
    /**
     * @param {string|number|null|undefined} length
     * @returns {Environment}
     */
    withTextLength(length) {
      if (!length) return this;
      const num = Number(length);
      if (num >= 1 && num <= 2) {
        return new _Environment({
          ...this,
          textLength: num
        });
      }
      return this;
    }
  };
  function isInjectName(input) {
    const allowed = ["windows", "apple", "integration", "android"];
    return allowed.includes(input);
  }

  // pages/release-notes/src/mock-transport.js
  function mockTransport() {
    const dataOverrides = {
      manualUpdate: {
        automaticUpdate: false
      },
      noPrivacyPro: {
        releaseNotesPrivacyPro: void 0
      }
    };
    return new TestTransportConfig({
      notify(_msg) {
        window.__playwright_01?.mocks?.outgoing?.push?.({ payload: structuredClone(_msg) });
      },
      request(_msg) {
        window.__playwright_01?.mocks?.outgoing?.push?.({ payload: structuredClone(_msg) });
        const msg = (
          /** @type {any} */
          _msg
        );
        switch (msg.method) {
          case "initialSetup": {
            return Promise.resolve({
              env: "development",
              locale: "en",
              platform: "macos"
            });
          }
          default:
            return Promise.resolve(null);
        }
      },
      subscribe(_msg, callback) {
        window.__playwright_01?.mocks?.outgoing?.push?.({ payload: structuredClone(_msg) });
        const subscription = (
          /** @type {any} */
          _msg.subscriptionName
        );
        switch (subscription) {
          case "onUpdate": {
            const searchParams = new URLSearchParams(window.location.search);
            let stateId = searchParams.get("stateId");
            if (!stateId || !sampleData[stateId]) {
              stateId = "loading";
            }
            let updateData = sampleData[stateId];
            Object.entries(dataOverrides).forEach(([key, value]) => {
              if (searchParams.has(key)) {
                updateData = { ...updateData, ...value };
              }
            });
            callback(sampleData.loading);
            const timer = setTimeout(() => {
              callback(updateData);
            }, 1e3);
            return () => {
              clearTimeout(timer);
            };
          }
        }
        return () => {
        };
      }
    });
  }

  // pages/release-notes/src/index.js
  var ReleaseNotesPage = class {
    /**
     * @param {import("@duckduckgo/messaging").Messaging} messaging
     * @internal
     */
    constructor(messaging2) {
      this.messaging = createTypedMessages(this, messaging2);
    }
    /**
     * Sends an initial message to the native layer. This is the opportunity for the native layer
     * to provide the initial state of the application or any configuration, for example:
     *
     * ```json
     * {
     *   "env": "development",
     *   "locale": "en"
     * }
     * ```
     *
     * @returns {Promise<InitResponse>}
     */
    async initialSetup() {
      return await this.messaging.request("initialSetup");
    }
    /**
     * This will be sent if the application has loaded, but a client-side error
     * has occurred that cannot be recovered from
     * @param {{message: string}} params
     */
    reportPageException(params) {
      this.messaging.notify("reportPageException", params);
    }
    /**
     * This will be sent if the application fails to load.
     * @param {{message: string}} params
     */
    reportInitException(params) {
      this.messaging.notify("reportInitException", params);
    }
    /**
     * Forwards a click on retry fetching release notes button to browser. Added specifically for Windows use-case
     */
    retryFetchReleaseNotes() {
      this.messaging.notify("retryFetchReleaseNotes", {});
    }
    /**
     * Forwards a click on restart button to browser
     */
    browserRestart() {
      this.messaging.notify("browserRestart", {});
    }
    /**
     * Forwards a click on retry update button to browser
     */
    retryUpdate() {
      this.messaging.notify("retryUpdate", {});
    }
    /**
     * Subscribes to release info updates from browser
     * @param {(value: import('../types/release-notes.ts').UpdateMessage) => void} callback
     */
    onUpdate(callback) {
      return this.messaging.subscribe("onUpdate", callback);
    }
  };
  var baseEnvironment = new Environment().withInjectName("integration").withEnv("production");
  var messaging = createSpecialPageMessaging({
    injectName: baseEnvironment.injectName,
    env: "production",
    pageName: "release-notes",
    mockTransport: () => {
      if (baseEnvironment.injectName !== "integration") return null;
      let mock = null;
      $INTEGRATION: mock = mockTransport();
      return mock;
    }
  });
  var releaseNotesPage = new ReleaseNotesPage(messaging);
  init(releaseNotesPage, baseEnvironment).catch((e3) => {
    console.error(e3);
    const msg = typeof e3?.message === "string" ? e3.message : "unknown init error";
    releaseNotesPage.reportInitException({ message: msg });
  });
})();
/*! Bundled license information:

classnames/index.js:
  (*!
  	Copyright (c) 2018 Jed Watson.
  	Licensed under the MIT License (MIT), see
  	http://jedwatson.github.io/classnames
  *)
*/
