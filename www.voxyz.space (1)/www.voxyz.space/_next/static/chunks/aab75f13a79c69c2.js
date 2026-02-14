(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 82701, 26314, 92107, e => {
    "use strict";
    class t {
        constructor(e) {
            this.isMounted = !1, this.node = e
        }
        update() {}
    }
    e.s(["Feature", () => t], 82701);
    var i = e.i(24785);

    function n(e, t, n) {
        let r = e.getProps();
        return (0, i.resolveVariantFromProps)(r, t, void 0 !== n ? n : r.custom, e)
    }

    function r(e, t) {
        return e ? .[t] ? ? e ? .default ? ? e
    }
    e.s(["resolveVariant", () => n], 26314), e.s(["getValueTransition", () => r], 92107)
}, 69349, e => {
    "use strict";
    let t = new Set(["width", "height", "top", "left", "right", "bottom", ...e.i(42133).transformPropOrder]);
    e.s(["positionalKeys", () => t])
}, 1952, 70129, 71865, 50176, 9939, 98091, 77793, e => {
    "use strict";
    var t = e.i(55119),
        i = e.i(26314);
    let n = e => Array.isArray(e);

    function r(e, r) {
        let {
            transitionEnd: s = {},
            transition: a = {},
            ...o
        } = (0, i.resolveVariant)(e, r) || {};
        for (let i in o = { ...o,
                ...s
            }) {
            var l;
            let r = n(l = o[i]) ? l[l.length - 1] || 0 : l;
            e.hasValue(i) ? e.getValue(i).set(r) : e.addValue(i, (0, t.motionValue)(r))
        }
    }
    e.s(["isKeyframesTarget", () => n], 70129), e.s(["setTarget", () => r], 1952);
    var s = e.i(36276),
        a = e.i(21678);

    function o(e, t) {
        let i = e.getValue("willChange");
        if ((0, a.isMotionValue)(i) && i.add) return i.add(t);
        if (!i && s.MotionGlobalConfig.WillChange) {
            let i = new s.MotionGlobalConfig.WillChange("auto");
            e.addValue("willChange", i), i.add(t)
        }
    }
    e.s(["addValueToWillChange", () => o], 71865);
    var l = e.i(3851);

    function u(e) {
        return e.props[l.optimizedAppearDataAttribute]
    }
    e.s(["getOptimisedAppearId", () => u], 50176);
    let h = e => 1e3 * e,
        m = e => e / 1e3;
    e.s(["millisecondsToSeconds", () => m, "secondsToMilliseconds", () => h], 9939);
    let c = (e, t) => i => t(e(i)),
        d = (...e) => e.reduce(c);
    e.s(["pipe", () => d], 98091);
    let p = {
        layout: 0,
        mainThread: 0,
        waapi: 0
    };
    e.s(["activeAnimations", () => p], 77793)
}, 94058, e => {
    "use strict";
    var t = e.i(44548);
    let i = () => {},
        n = () => {};
    t.default, e.s(["invariant", () => n, "warning", () => i], 94058)
}, 74311, 51151, 24787, 57849, e => {
    "use strict";
    let t;
    var i = e.i(82701),
        n = e.i(26314),
        r = e.i(92107),
        s = e.i(69349),
        a = e.i(1952),
        o = e.i(71865),
        l = e.i(50176),
        u = e.i(9939),
        h = e.i(36276),
        m = e.i(33235),
        c = e.i(40853);
    e.i(44548);
    var d = e.i(98091),
        p = e.i(41663),
        f = e.i(77793),
        v = e.i(94058),
        y = e.i(72764),
        g = e.i(32231),
        T = e.i(52305),
        b = e.i(50969),
        x = e.i(87567);

    function w(e, t, i) {
        return (i < 0 && (i += 1), i > 1 && (i -= 1), i < 1 / 6) ? e + (t - e) * 6 * i : i < .5 ? t : i < 2 / 3 ? e + (t - e) * (2 / 3 - i) * 6 : e
    }
    var S = e.i(29362);

    function A(e, t) {
        return i => i > 0 ? t : e
    }
    var M = e.i(12854);
    let V = (e, t, i) => {
            let n = e * e,
                r = i * (t * t - n) + n;
            return r < 0 ? 0 : Math.sqrt(r)
        },
        P = [b.hex, S.rgba, x.hsla];

    function k(e) {
        let t = P.find(t => t.test(e));
        if ((0, v.warning)(!!t, `'${e}' is not an animatable color. Use the equivalent color code instead.`, "color-not-animatable"), !t) return !1;
        let i = t.parse(e);
        return t === x.hsla && (i = function({
            hue: e,
            saturation: t,
            lightness: i,
            alpha: n
        }) {
            e /= 360, i /= 100;
            let r = 0,
                s = 0,
                a = 0;
            if (t /= 100) {
                let n = i < .5 ? i * (1 + t) : i + t - i * t,
                    o = 2 * i - n;
                r = w(o, n, e + 1 / 3), s = w(o, n, e), a = w(o, n, e - 1 / 3)
            } else r = s = a = i;
            return {
                red: Math.round(255 * r),
                green: Math.round(255 * s),
                blue: Math.round(255 * a),
                alpha: n
            }
        }(i)), i
    }
    let C = (e, t) => {
            let i = k(e),
                n = k(t);
            if (!i || !n) return A(e, t);
            let r = { ...i
            };
            return e => (r.red = V(i.red, n.red, e), r.green = V(i.green, n.green, e), r.blue = V(i.blue, n.blue, e), r.alpha = (0, M.mixNumber)(i.alpha, n.alpha, e), S.rgba.transform(r))
        },
        E = new Set(["none", "hidden"]);

    function O(e, t) {
        return i => (0, M.mixNumber)(e, t, i)
    }

    function D(e) {
        return "number" == typeof e ? O : "string" == typeof e ? (0, y.isCSSVariableToken)(e) ? A : g.color.test(e) ? C : B : Array.isArray(e) ? F : "object" == typeof e ? g.color.test(e) ? C : I : A
    }

    function F(e, t) {
        let i = [...e],
            n = i.length,
            r = e.map((e, i) => D(e)(e, t[i]));
        return e => {
            for (let t = 0; t < n; t++) i[t] = r[t](e);
            return i
        }
    }

    function I(e, t) {
        let i = { ...e,
                ...t
            },
            n = {};
        for (let r in i) void 0 !== e[r] && void 0 !== t[r] && (n[r] = D(e[r])(e[r], t[r]));
        return e => {
            for (let t in n) i[t] = n[t](e);
            return i
        }
    }
    let B = (e, t) => {
        let i = T.complex.createTransformer(t),
            n = (0, T.analyseComplexValue)(e),
            r = (0, T.analyseComplexValue)(t);
        if (!(n.indexes.var.length === r.indexes.var.length && n.indexes.color.length === r.indexes.color.length && n.indexes.number.length >= r.indexes.number.length)) return (0, v.warning)(!0, `Complex values '${e}' and '${t}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`, "complex-values-different"), A(e, t);
        if (E.has(e) && !r.values.length || E.has(t) && !n.values.length) return E.has(e) ? i => i <= 0 ? e : t : i => i >= 1 ? t : e;
        return (0, d.pipe)(F(function(e, t) {
            let i = [],
                n = {
                    color: 0,
                    var: 0,
                    number: 0
                };
            for (let r = 0; r < t.values.length; r++) {
                let s = t.types[r],
                    a = e.indexes[s][n[s]],
                    o = e.values[a] ? ? 0;
                i[r] = o, n[s]++
            }
            return i
        }(n, r), r.values), i)
    };

    function K(e, t, i) {
        return "number" == typeof e && "number" == typeof t && "number" == typeof i ? (0, M.mixNumber)(e, t, i) : D(e)(e, t)
    }
    var R = e.i(59058);
    let N = e => {
            let t = ({
                timestamp: t
            }) => e(t);
            return {
                start: (e = !0) => R.frame.update(t, e),
                stop: () => (0, R.cancelFrame)(t),
                now: () => R.frameData.isProcessing ? R.frameData.timestamp : c.time.now()
            }
        },
        L = (e, t, i = 10) => {
            let n = "",
                r = Math.max(Math.round(t / i), 2);
            for (let t = 0; t < r; t++) n += Math.round(1e4 * e(t / (r - 1))) / 1e4 + ", ";
            return `linear(${n.substring(0,n.length-2)})`
        };

    function G(e) {
        let t = 0,
            i = e.next(t);
        for (; !i.done && t < 2e4;) t += 50, i = e.next(t);
        return t >= 2e4 ? 1 / 0 : t
    }
    var $ = e.i(59753);

    function j(e, t, i) {
        let n = Math.max(t - 5, 0);
        return (0, $.velocityPerSecond)(i - e(n), t - n)
    }
    let H = .01,
        q = 2,
        W = .005,
        _ = .5;

    function z(e, t) {
        return e * Math.sqrt(1 - t * t)
    }
    let U = ["duration", "bounce"],
        Y = ["stiffness", "damping", "mass"];

    function X(e, t) {
        return t.some(t => void 0 !== e[t])
    }

    function Z(e = .3, t = .3) {
        let i, n = "object" != typeof e ? {
                visualDuration: e,
                keyframes: [0, 1],
                bounce: t
            } : e,
            {
                restSpeed: r,
                restDelta: s
            } = n,
            a = n.keyframes[0],
            o = n.keyframes[n.keyframes.length - 1],
            l = {
                done: !1,
                value: a
            },
            {
                stiffness: h,
                damping: m,
                mass: c,
                duration: d,
                velocity: f,
                isResolvedFromDuration: y
            } = function(e) {
                let t = {
                    velocity: 0,
                    stiffness: 100,
                    damping: 10,
                    mass: 1,
                    isResolvedFromDuration: !1,
                    ...e
                };
                if (!X(e, Y) && X(e, U))
                    if (e.visualDuration) {
                        let i = 2 * Math.PI / (1.2 * e.visualDuration),
                            n = i * i,
                            r = 2 * (0, p.clamp)(.05, 1, 1 - (e.bounce || 0)) * Math.sqrt(n);
                        t = { ...t,
                            mass: 1,
                            stiffness: n,
                            damping: r
                        }
                    } else {
                        let i = function({
                            duration: e = 800,
                            bounce: t = .3,
                            velocity: i = 0,
                            mass: n = 1
                        }) {
                            let r, s;
                            (0, v.warning)(e <= (0, u.secondsToMilliseconds)(10), "Spring duration must be 10 seconds or less", "spring-duration-limit");
                            let a = 1 - t;
                            a = (0, p.clamp)(.05, 1, a), e = (0, p.clamp)(.01, 10, (0, u.millisecondsToSeconds)(e)), a < 1 ? (r = t => {
                                let n = t * a,
                                    r = n * e;
                                return .001 - (n - i) / z(t, a) * Math.exp(-r)
                            }, s = t => {
                                let n = t * a * e,
                                    s = Math.pow(a, 2) * Math.pow(t, 2) * e,
                                    o = Math.exp(-n),
                                    l = z(Math.pow(t, 2), a);
                                return (n * i + i - s) * o * (-r(t) + .001 > 0 ? -1 : 1) / l
                            }) : (r = t => -.001 + Math.exp(-t * e) * ((t - i) * e + 1), s = t => e * e * (i - t) * Math.exp(-t * e));
                            let o = function(e, t, i) {
                                let n = i;
                                for (let i = 1; i < 12; i++) n -= e(n) / t(n);
                                return n
                            }(r, s, 5 / e);
                            if (e = (0, u.secondsToMilliseconds)(e), isNaN(o)) return {
                                stiffness: 100,
                                damping: 10,
                                duration: e
                            }; {
                                let t = Math.pow(o, 2) * n;
                                return {
                                    stiffness: t,
                                    damping: 2 * a * Math.sqrt(n * t),
                                    duration: e
                                }
                            }
                        }(e);
                        (t = { ...t,
                            ...i,
                            mass: 1
                        }).isResolvedFromDuration = !0
                    }
                return t
            }({ ...n,
                velocity: -(0, u.millisecondsToSeconds)(n.velocity || 0)
            }),
            g = f || 0,
            T = m / (2 * Math.sqrt(h * c)),
            b = o - a,
            x = (0, u.millisecondsToSeconds)(Math.sqrt(h / c)),
            w = 5 > Math.abs(b);
        if (r || (r = w ? H : q), s || (s = w ? W : _), T < 1) {
            let e = z(x, T);
            i = t => o - Math.exp(-T * x * t) * ((g + T * x * b) / e * Math.sin(e * t) + b * Math.cos(e * t))
        } else if (1 === T) i = e => o - Math.exp(-x * e) * (b + (g + x * b) * e);
        else {
            let e = x * Math.sqrt(T * T - 1);
            i = t => {
                let i = Math.exp(-T * x * t),
                    n = Math.min(e * t, 300);
                return o - i * ((g + T * x * b) * Math.sinh(n) + e * b * Math.cosh(n)) / e
            }
        }
        let S = {
            calculatedDuration: y && d || null,
            next: e => {
                let t = i(e);
                if (y) l.done = e >= d;
                else {
                    let n = 0 === e ? g : 0;
                    T < 1 && (n = 0 === e ? (0, u.secondsToMilliseconds)(g) : j(i, e, t));
                    let a = Math.abs(o - t) <= s;
                    l.done = Math.abs(n) <= r && a
                }
                return l.value = l.done ? o : t, l
            },
            toString: () => {
                let e = Math.min(G(S), 2e4),
                    t = L(t => S.next(e * t).value, e, 30);
                return e + "ms " + t
            },
            toTransition: () => {}
        };
        return S
    }

    function J({
        keyframes: e,
        velocity: t = 0,
        power: i = .8,
        timeConstant: n = 325,
        bounceDamping: r = 10,
        bounceStiffness: s = 500,
        modifyTarget: a,
        min: o,
        max: l,
        restDelta: u = .5,
        restSpeed: h
    }) {
        let m, c, d = e[0],
            p = {
                done: !1,
                value: d
            },
            f = i * t,
            v = d + f,
            y = void 0 === a ? v : a(v);
        y !== v && (f = y - d);
        let g = e => -f * Math.exp(-e / n),
            T = e => y + g(e),
            b = e => {
                let t = g(e),
                    i = T(e);
                p.done = Math.abs(t) <= u, p.value = p.done ? y : i
            },
            x = e => {
                let t;
                if (t = p.value, void 0 !== o && t < o || void 0 !== l && t > l) {
                    var i;
                    m = e, c = Z({
                        keyframes: [p.value, (i = p.value, void 0 === o ? l : void 0 === l || Math.abs(o - i) < Math.abs(l - i) ? o : l)],
                        velocity: j(T, e, p.value),
                        damping: r,
                        stiffness: s,
                        restDelta: u,
                        restSpeed: h
                    })
                }
            };
        return x(0), {
            calculatedDuration: null,
            next: e => {
                let t = !1;
                return (c || void 0 !== m || (t = !0, b(e), x(e)), void 0 !== m && e >= m) ? c.next(e - m) : (t || b(e), p)
            }
        }
    }
    Z.applyToOptions = e => {
        let t = function(e, t = 100, i) {
            let n = i({ ...e,
                    keyframes: [0, t]
                }),
                r = Math.min(G(n), 2e4);
            return {
                type: "keyframes",
                ease: e => n.next(r * e).value / t,
                duration: (0, u.millisecondsToSeconds)(r)
            }
        }(e, 100, Z);
        return e.ease = t.ease, e.duration = (0, u.secondsToMilliseconds)(t.duration), e.type = "keyframes", e
    };
    let Q = (e, t, i) => (((1 - 3 * i + 3 * t) * e + (3 * i - 6 * t)) * e + 3 * t) * e;

    function ee(e, t, i, n) {
        return e === t && i === n ? m.noop : r => 0 === r || 1 === r ? r : Q(function(e, t, i, n, r) {
            let s, a, o = 0;
            do(s = Q(a = t + (i - t) / 2, n, r) - e) > 0 ? i = a : t = a; while (Math.abs(s) > 1e-7 && ++o < 12) return a
        }(r, 0, 1, e, i), t, n)
    }
    let et = ee(.42, 0, 1, 1),
        ei = ee(0, 0, .58, 1),
        en = ee(.42, 0, .58, 1),
        er = e => t => t <= .5 ? e(2 * t) / 2 : (2 - e(2 * (1 - t))) / 2,
        es = e => t => 1 - e(1 - t),
        ea = ee(.33, 1.53, .69, .99),
        eo = es(ea),
        el = er(eo),
        eu = e => (e *= 2) < 1 ? .5 * eo(e) : .5 * (2 - Math.pow(2, -10 * (e - 1))),
        eh = e => 1 - Math.sin(Math.acos(e)),
        em = es(eh),
        ec = er(eh);
    e.s(["circIn", () => eh, "circInOut", () => ec, "circOut", () => em], 51151);
    let ed = e => Array.isArray(e) && "number" == typeof e[0],
        ep = {
            linear: m.noop,
            easeIn: et,
            easeInOut: en,
            easeOut: ei,
            circIn: eh,
            circInOut: ec,
            circOut: em,
            backIn: eo,
            backInOut: el,
            backOut: ea,
            anticipate: eu
        },
        ef = e => {
            if (ed(e)) {
                (0, v.invariant)(4 === e.length, "Cubic bezier arrays must contain four numerical values.", "cubic-bezier-length");
                let [t, i, n, r] = e;
                return ee(t, i, n, r)
            }
            return "string" == typeof e ? ((0, v.invariant)(void 0 !== ep[e], `Invalid easing type '${e}'`, "invalid-easing-type"), ep[e]) : e
        },
        ev = (e, t, i) => {
            let n = t - e;
            return 0 === n ? 1 : (i - e) / n
        };

    function ey({
        duration: e = 300,
        keyframes: t,
        times: i,
        ease: n = "easeInOut"
    }) {
        var r;
        let s, a = Array.isArray(n) && "number" != typeof n[0] ? n.map(ef) : ef(n),
            o = {
                done: !1,
                value: t[0]
            },
            l = function(e, t, {
                clamp: i = !0,
                ease: n,
                mixer: r
            } = {}) {
                let s = e.length;
                if ((0, v.invariant)(s === t.length, "Both input and output ranges must be the same length", "range-length"), 1 === s) return () => t[0];
                if (2 === s && t[0] === t[1]) return () => t[1];
                let a = e[0] === e[1];
                e[0] > e[s - 1] && (e = [...e].reverse(), t = [...t].reverse());
                let o = function(e, t, i) {
                        let n = [],
                            r = i || h.MotionGlobalConfig.mix || K,
                            s = e.length - 1;
                        for (let i = 0; i < s; i++) {
                            let s = r(e[i], e[i + 1]);
                            if (t) {
                                let e = Array.isArray(t) ? t[i] || m.noop : t;
                                s = (0, d.pipe)(e, s)
                            }
                            n.push(s)
                        }
                        return n
                    }(t, n, r),
                    l = o.length,
                    u = i => {
                        if (a && i < e[0]) return t[0];
                        let n = 0;
                        if (l > 1)
                            for (; n < e.length - 2 && !(i < e[n + 1]); n++);
                        let r = ev(e[n], e[n + 1], i);
                        return o[n](r)
                    };
                return i ? t => u((0, p.clamp)(e[0], e[s - 1], t)) : u
            }((r = i && i.length === t.length ? i : (! function(e, t) {
                let i = e[e.length - 1];
                for (let n = 1; n <= t; n++) {
                    let r = ev(0, t, n);
                    e.push((0, M.mixNumber)(i, 1, r))
                }
            }(s = [0], t.length - 1), s), r.map(t => t * e)), t, {
                ease: Array.isArray(a) ? a : t.map(() => a || en).splice(0, t.length - 1)
            });
        return {
            calculatedDuration: e,
            next: t => (o.value = l(t), o.done = t >= e, o)
        }
    }
    e.s(["progress", () => ev], 24787);
    let eg = e => null !== e;

    function eT(e, {
        repeat: t,
        repeatType: i = "loop"
    }, n, r = 1) {
        let s = e.filter(eg),
            a = r < 0 || t && "loop" !== i && t % 2 == 1 ? 0 : s.length - 1;
        return a && void 0 !== n ? n : s[a]
    }
    let eb = {
        decay: J,
        inertia: J,
        tween: ey,
        keyframes: ey,
        spring: Z
    };

    function ex(e) {
        "string" == typeof e.type && (e.type = eb[e.type])
    }
    class ew {
        constructor() {
            this.updateFinished()
        }
        get finished() {
            return this._finished
        }
        updateFinished() {
            this._finished = new Promise(e => {
                this.resolve = e
            })
        }
        notifyFinished() {
            this.resolve()
        }
        then(e, t) {
            return this.finished.then(e, t)
        }
    }
    let eS = e => e / 100;
    class eA extends ew {
        constructor(e) {
            super(), this.state = "idle", this.startTime = null, this.isStopped = !1, this.currentTime = 0, this.holdTime = null, this.playbackSpeed = 1, this.stop = () => {
                let {
                    motionValue: e
                } = this.options;
                e && e.updatedAt !== c.time.now() && this.tick(c.time.now()), this.isStopped = !0, "idle" !== this.state && (this.teardown(), this.options.onStop ? .())
            }, f.activeAnimations.mainThread++, this.options = e, this.initAnimation(), this.play(), !1 === e.autoplay && this.pause()
        }
        initAnimation() {
            let {
                options: e
            } = this;
            ex(e);
            let {
                type: t = ey,
                repeat: i = 0,
                repeatDelay: n = 0,
                repeatType: r,
                velocity: s = 0
            } = e, {
                keyframes: a
            } = e, o = t || ey;
            o !== ey && "number" != typeof a[0] && (this.mixKeyframes = (0, d.pipe)(eS, K(a[0], a[1])), a = [0, 100]);
            let l = o({ ...e,
                keyframes: a
            });
            "mirror" === r && (this.mirroredGenerator = o({ ...e,
                keyframes: [...a].reverse(),
                velocity: -s
            })), null === l.calculatedDuration && (l.calculatedDuration = G(l));
            let {
                calculatedDuration: u
            } = l;
            this.calculatedDuration = u, this.resolvedDuration = u + n, this.totalDuration = this.resolvedDuration * (i + 1) - n, this.generator = l
        }
        updateTime(e) {
            let t = Math.round(e - this.startTime) * this.playbackSpeed;
            null !== this.holdTime ? this.currentTime = this.holdTime : this.currentTime = t
        }
        tick(e, t = !1) {
            let {
                generator: i,
                totalDuration: n,
                mixKeyframes: r,
                mirroredGenerator: s,
                resolvedDuration: a,
                calculatedDuration: o
            } = this;
            if (null === this.startTime) return i.next(0);
            let {
                delay: l = 0,
                keyframes: u,
                repeat: h,
                repeatType: m,
                repeatDelay: c,
                type: d,
                onUpdate: f,
                finalKeyframe: v
            } = this.options;
            this.speed > 0 ? this.startTime = Math.min(this.startTime, e) : this.speed < 0 && (this.startTime = Math.min(e - n / this.speed, this.startTime)), t ? this.currentTime = e : this.updateTime(e);
            let y = this.currentTime - l * (this.playbackSpeed >= 0 ? 1 : -1),
                g = this.playbackSpeed >= 0 ? y < 0 : y > n;
            this.currentTime = Math.max(y, 0), "finished" === this.state && null === this.holdTime && (this.currentTime = n);
            let T = this.currentTime,
                b = i;
            if (h) {
                let e = Math.min(this.currentTime, n) / a,
                    t = Math.floor(e),
                    i = e % 1;
                !i && e >= 1 && (i = 1), 1 === i && t--, (t = Math.min(t, h + 1)) % 2 && ("reverse" === m ? (i = 1 - i, c && (i -= c / a)) : "mirror" === m && (b = s)), T = (0, p.clamp)(0, 1, i) * a
            }
            let x = g ? {
                done: !1,
                value: u[0]
            } : b.next(T);
            r && (x.value = r(x.value));
            let {
                done: w
            } = x;
            g || null === o || (w = this.playbackSpeed >= 0 ? this.currentTime >= n : this.currentTime <= 0);
            let S = null === this.holdTime && ("finished" === this.state || "running" === this.state && w);
            return S && d !== J && (x.value = eT(u, this.options, v, this.speed)), f && f(x.value), S && this.finish(), x
        }
        then(e, t) {
            return this.finished.then(e, t)
        }
        get duration() {
            return (0, u.millisecondsToSeconds)(this.calculatedDuration)
        }
        get iterationDuration() {
            let {
                delay: e = 0
            } = this.options || {};
            return this.duration + (0, u.millisecondsToSeconds)(e)
        }
        get time() {
            return (0, u.millisecondsToSeconds)(this.currentTime)
        }
        set time(e) {
            e = (0, u.secondsToMilliseconds)(e), this.currentTime = e, null === this.startTime || null !== this.holdTime || 0 === this.playbackSpeed ? this.holdTime = e : this.driver && (this.startTime = this.driver.now() - e / this.playbackSpeed), this.driver ? .start(!1)
        }
        get speed() {
            return this.playbackSpeed
        }
        set speed(e) {
            this.updateTime(c.time.now());
            let t = this.playbackSpeed !== e;
            this.playbackSpeed = e, t && (this.time = (0, u.millisecondsToSeconds)(this.currentTime))
        }
        play() {
            if (this.isStopped) return;
            let {
                driver: e = N,
                startTime: t
            } = this.options;
            this.driver || (this.driver = e(e => this.tick(e))), this.options.onPlay ? .();
            let i = this.driver.now();
            "finished" === this.state ? (this.updateFinished(), this.startTime = i) : null !== this.holdTime ? this.startTime = i - this.holdTime : this.startTime || (this.startTime = t ? ? i), "finished" === this.state && this.speed < 0 && (this.startTime += this.calculatedDuration), this.holdTime = null, this.state = "running", this.driver.start()
        }
        pause() {
            this.state = "paused", this.updateTime(c.time.now()), this.holdTime = this.currentTime
        }
        complete() {
            "running" !== this.state && this.play(), this.state = "finished", this.holdTime = null
        }
        finish() {
            this.notifyFinished(), this.teardown(), this.state = "finished", this.options.onComplete ? .()
        }
        cancel() {
            this.holdTime = null, this.startTime = 0, this.tick(0), this.teardown(), this.options.onCancel ? .()
        }
        teardown() {
            this.state = "idle", this.stopDriver(), this.startTime = this.holdTime = null, f.activeAnimations.mainThread--
        }
        stopDriver() {
            this.driver && (this.driver.stop(), this.driver = void 0)
        }
        sample(e) {
            return this.startTime = 0, this.tick(e, !0)
        }
        attachTimeline(e) {
            return this.options.allowFlatten && (this.options.type = "keyframes", this.options.ease = "linear", this.initAnimation()), this.driver ? .stop(), e.observe(this)
        }
    }
    var eM = e.i(94210);

    function eV(e) {
        let t;
        return () => (void 0 === t && (t = e()), t)
    }
    let eP = eV(() => void 0 !== window.ScrollTimeline);
    var ek = e.i(85828);
    let eC = {},
        eE = (t = eV(() => {
            try {
                document.createElement("div").animate({
                    opacity: 0
                }, {
                    easing: "linear(0, 1)"
                })
            } catch (e) {
                return !1
            }
            return !0
        }), () => eC.linearEasing ? ? t()),
        eO = ([e, t, i, n]) => `cubic-bezier(${e}, ${t}, ${i}, ${n})`,
        eD = {
            linear: "linear",
            ease: "ease",
            easeIn: "ease-in",
            easeOut: "ease-out",
            easeInOut: "ease-in-out",
            circIn: eO([0, .65, .55, 1]),
            circOut: eO([.55, 0, 1, .45]),
            backIn: eO([.31, .01, .66, -.59]),
            backOut: eO([.33, 1.53, .69, .99])
        };

    function eF(e) {
        return "function" == typeof e && "applyToOptions" in e
    }
    class eI extends ew {
        constructor(e) {
            if (super(), this.finishedTime = null, this.isStopped = !1, this.manualStartTime = null, !e) return;
            const {
                element: t,
                name: i,
                keyframes: n,
                pseudoElement: r,
                allowFlatten: s = !1,
                finalKeyframe: a,
                onComplete: o
            } = e;
            this.isPseudoElement = !!r, this.allowFlatten = s, this.options = e, (0, v.invariant)("string" != typeof e.type, 'Mini animate() doesn\'t support "type" as a string.', "mini-spring");
            const l = function({
                type: e,
                ...t
            }) {
                return eF(e) && eE() ? e.applyToOptions(t) : (t.duration ? ? (t.duration = 300), t.ease ? ? (t.ease = "easeOut"), t)
            }(e);
            this.animation = function(e, t, i, {
                delay: n = 0,
                duration: r = 300,
                repeat: s = 0,
                repeatType: a = "loop",
                ease: o = "easeOut",
                times: l
            } = {}, u) {
                let h = {
                    [t]: i
                };
                l && (h.offset = l);
                let m = function e(t, i) {
                    if (t) return "function" == typeof t ? eE() ? L(t, i) : "ease-out" : ed(t) ? eO(t) : Array.isArray(t) ? t.map(t => e(t, i) || eD.easeOut) : eD[t]
                }(o, r);
                Array.isArray(m) && (h.easing = m), ek.statsBuffer.value && f.activeAnimations.waapi++;
                let c = {
                    delay: n,
                    duration: r,
                    easing: Array.isArray(m) ? "linear" : m,
                    fill: "both",
                    iterations: s + 1,
                    direction: "reverse" === a ? "alternate" : "normal"
                };
                u && (c.pseudoElement = u);
                let d = e.animate(h, c);
                return ek.statsBuffer.value && d.finished.finally(() => {
                    f.activeAnimations.waapi--
                }), d
            }(t, i, n, l, r), !1 === l.autoplay && this.animation.pause(), this.animation.onfinish = () => {
                if (this.finishedTime = this.time, !r) {
                    let e = eT(n, this.options, a, this.speed);
                    this.updateMotionValue ? this.updateMotionValue(e) : i.startsWith("--") ? t.style.setProperty(i, e) : t.style[i] = e, this.animation.cancel()
                }
                o ? .(), this.notifyFinished()
            }
        }
        play() {
            this.isStopped || (this.manualStartTime = null, this.animation.play(), "finished" === this.state && this.updateFinished())
        }
        pause() {
            this.animation.pause()
        }
        complete() {
            this.animation.finish ? .()
        }
        cancel() {
            try {
                this.animation.cancel()
            } catch (e) {}
        }
        stop() {
            if (this.isStopped) return;
            this.isStopped = !0;
            let {
                state: e
            } = this;
            "idle" !== e && "finished" !== e && (this.updateMotionValue ? this.updateMotionValue() : this.commitStyles(), this.isPseudoElement || this.cancel())
        }
        commitStyles() {
            this.isPseudoElement || this.animation.commitStyles ? .()
        }
        get duration() {
            let e = this.animation.effect ? .getComputedTiming ? .().duration || 0;
            return (0, u.millisecondsToSeconds)(Number(e))
        }
        get iterationDuration() {
            let {
                delay: e = 0
            } = this.options || {};
            return this.duration + (0, u.millisecondsToSeconds)(e)
        }
        get time() {
            return (0, u.millisecondsToSeconds)(Number(this.animation.currentTime) || 0)
        }
        set time(e) {
            this.manualStartTime = null, this.finishedTime = null, this.animation.currentTime = (0, u.secondsToMilliseconds)(e)
        }
        get speed() {
            return this.animation.playbackRate
        }
        set speed(e) {
            e < 0 && (this.finishedTime = null), this.animation.playbackRate = e
        }
        get state() {
            return null !== this.finishedTime ? "finished" : this.animation.playState
        }
        get startTime() {
            return this.manualStartTime ? ? Number(this.animation.startTime)
        }
        set startTime(e) {
            this.manualStartTime = this.animation.startTime = e
        }
        attachTimeline({
            timeline: e,
            observe: t
        }) {
            return (this.allowFlatten && this.animation.effect ? .updateTiming({
                easing: "linear"
            }), this.animation.onfinish = null, e && eP()) ? (this.animation.timeline = e, m.noop) : t(this)
        }
    }
    let eB = {
        anticipate: eu,
        backInOut: el,
        circInOut: ec
    };
    class eK extends eI {
        constructor(e) {
            ! function(e) {
                "string" == typeof e.ease && e.ease in eB && (e.ease = eB[e.ease])
            }(e), ex(e), super(e), void 0 !== e.startTime && (this.startTime = e.startTime), this.options = e
        }
        updateMotionValue(e) {
            let {
                motionValue: t,
                onUpdate: i,
                onComplete: n,
                element: r,
                ...s
            } = this.options;
            if (!t) return;
            if (void 0 !== e) return void t.set(e);
            let a = new eA({ ...s,
                    autoplay: !1
                }),
                o = Math.max(10, c.time.now() - this.startTime),
                l = (0, p.clamp)(0, 10, o - 10);
            t.setWithVelocity(a.sample(Math.max(0, o - l)).value, a.sample(o).value, l), a.stop()
        }
    }
    let eR = (e, t) => "zIndex" !== t && !!("number" == typeof e || Array.isArray(e) || "string" == typeof e && (T.complex.test(e) || "0" === e) && !e.startsWith("url("));

    function eN(e) {
        e.duration = 0, e.type = "keyframes"
    }
    let eL = new Set(["opacity", "clipPath", "filter", "transform"]),
        eG = eV(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
    class e$ extends ew {
        constructor({
            autoplay: e = !0,
            delay: t = 0,
            type: i = "keyframes",
            repeat: n = 0,
            repeatDelay: r = 0,
            repeatType: s = "loop",
            keyframes: a,
            name: o,
            motionValue: l,
            element: u,
            ...h
        }) {
            super(), this.stop = () => {
                this._animation && (this._animation.stop(), this.stopTimeline ? .()), this.keyframeResolver ? .cancel()
            }, this.createdAt = c.time.now();
            const m = {
                    autoplay: e,
                    delay: t,
                    type: i,
                    repeat: n,
                    repeatDelay: r,
                    repeatType: s,
                    name: o,
                    motionValue: l,
                    element: u,
                    ...h
                },
                d = u ? .KeyframeResolver || eM.KeyframeResolver;
            this.keyframeResolver = new d(a, (e, t, i) => this.onKeyframesResolved(e, t, m, !i), o, l, u), this.keyframeResolver ? .scheduleResolve()
        }
        onKeyframesResolved(e, t, i, n) {
            this.keyframeResolver = void 0;
            let {
                name: r,
                type: s,
                velocity: a,
                delay: o,
                isHandoff: l,
                onUpdate: u
            } = i;
            this.resolvedAt = c.time.now(), ! function(e, t, i, n) {
                let r = e[0];
                if (null === r) return !1;
                if ("display" === t || "visibility" === t) return !0;
                let s = e[e.length - 1],
                    a = eR(r, t),
                    o = eR(s, t);
                return (0, v.warning)(a === o, `You are trying to animate ${t} from "${r}" to "${s}". "${a?s:r}" is not an animatable value.`, "value-not-animatable"), !!a && !!o && (function(e) {
                    let t = e[0];
                    if (1 === e.length) return !0;
                    for (let i = 0; i < e.length; i++)
                        if (e[i] !== t) return !0
                }(e) || ("spring" === i || eF(i)) && n)
            }(e, r, s, a) && ((h.MotionGlobalConfig.instantAnimations || !o) && u ? .(eT(e, i, t)), e[0] = e[e.length - 1], eN(i), i.repeat = 0);
            let d = {
                    startTime: n ? this.resolvedAt && this.resolvedAt - this.createdAt > 40 ? this.resolvedAt : this.createdAt : void 0,
                    finalKeyframe: t,
                    ...i,
                    keyframes: e
                },
                p = !l && function(e) {
                    let {
                        motionValue: t,
                        name: i,
                        repeatDelay: n,
                        repeatType: r,
                        damping: s,
                        type: a
                    } = e;
                    if (!(t ? .owner ? .current instanceof HTMLElement)) return !1;
                    let {
                        onUpdate: o,
                        transformTemplate: l
                    } = t.owner.getProps();
                    return eG() && i && eL.has(i) && ("transform" !== i || !l) && !o && !n && "mirror" !== r && 0 !== s && "inertia" !== a
                }(d) ? new eK({ ...d,
                    element: d.motionValue.owner.current
                }) : new eA(d);
            p.finished.then(() => this.notifyFinished()).catch(m.noop), this.pendingTimeline && (this.stopTimeline = p.attachTimeline(this.pendingTimeline), this.pendingTimeline = void 0), this._animation = p
        }
        get finished() {
            return this._animation ? this.animation.finished : this._finished
        }
        then(e, t) {
            return this.finished.finally(e).then(() => {})
        }
        get animation() {
            return this._animation || (this.keyframeResolver ? .resume(), (0, eM.flushKeyframeResolvers)()), this._animation
        }
        get duration() {
            return this.animation.duration
        }
        get iterationDuration() {
            return this.animation.iterationDuration
        }
        get time() {
            return this.animation.time
        }
        set time(e) {
            this.animation.time = e
        }
        get speed() {
            return this.animation.speed
        }
        get state() {
            return this.animation.state
        }
        set speed(e) {
            this.animation.speed = e
        }
        get startTime() {
            return this.animation.startTime
        }
        attachTimeline(e) {
            return this._animation ? this.stopTimeline = this.animation.attachTimeline(e) : this.pendingTimeline = e, () => this.stop()
        }
        play() {
            this.animation.play()
        }
        pause() {
            this.animation.pause()
        }
        complete() {
            this.animation.complete()
        }
        cancel() {
            this._animation && this.animation.cancel(), this.keyframeResolver ? .cancel()
        }
    }
    var ej = e.i(42133);
    let eH = {
            type: "spring",
            stiffness: 500,
            damping: 25,
            restSpeed: 10
        },
        eq = {
            type: "keyframes",
            duration: .8
        },
        eW = {
            type: "keyframes",
            ease: [.25, .1, .35, 1],
            duration: .3
        },
        e_ = e => null !== e,
        ez = (e, t, i, n = {}, s, a) => o => {
            let l = (0, r.getValueTransition)(n, e) || {},
                m = l.delay || n.delay || 0,
                {
                    elapsed: c = 0
                } = n;
            c -= (0, u.secondsToMilliseconds)(m);
            let d = {
                keyframes: Array.isArray(i) ? i : [null, i],
                ease: "easeOut",
                velocity: t.getVelocity(),
                ...l,
                delay: -c,
                onUpdate: e => {
                    t.set(e), l.onUpdate && l.onUpdate(e)
                },
                onComplete: () => {
                    o(), l.onComplete && l.onComplete()
                },
                name: e,
                motionValue: t,
                element: a ? void 0 : s
            };
            ! function({
                when: e,
                delay: t,
                delayChildren: i,
                staggerChildren: n,
                staggerDirection: r,
                repeat: s,
                repeatType: a,
                repeatDelay: o,
                from: l,
                elapsed: u,
                ...h
            }) {
                return !!Object.keys(h).length
            }(l) && Object.assign(d, ((e, {
                keyframes: t
            }) => t.length > 2 ? eq : ej.transformProps.has(e) ? e.startsWith("scale") ? {
                type: "spring",
                stiffness: 550,
                damping: 0 === t[1] ? 2 * Math.sqrt(550) : 30,
                restSpeed: 10
            } : eH : eW)(e, d)), d.duration && (d.duration = (0, u.secondsToMilliseconds)(d.duration)), d.repeatDelay && (d.repeatDelay = (0, u.secondsToMilliseconds)(d.repeatDelay)), void 0 !== d.from && (d.keyframes[0] = d.from);
            let p = !1;
            if (!1 !== d.type && (0 !== d.duration || d.repeatDelay) || (eN(d), 0 === d.delay && (p = !0)), (h.MotionGlobalConfig.instantAnimations || h.MotionGlobalConfig.skipAnimations) && (p = !0, eN(d), d.delay = 0), d.allowFlatten = !l.type && !l.ease, p && !a && void 0 !== t.get()) {
                let e = function(e, {
                    repeat: t,
                    repeatType: i = "loop"
                }, n) {
                    let r = e.filter(e_),
                        s = t && "loop" !== i && t % 2 == 1 ? 0 : r.length - 1;
                    return r[s]
                }(d.keyframes, l);
                if (void 0 !== e) return void R.frame.update(() => {
                    d.onUpdate(e), d.onComplete()
                })
            }
            return l.isSync ? new eA(d) : new e$(d)
        };

    function eU(e, t, {
        delay: i = 0,
        transitionOverride: n,
        type: u
    } = {}) {
        let {
            transition: h = e.getDefaultTransition(),
            transitionEnd: m,
            ...c
        } = t;
        n && (h = n);
        let d = [],
            p = u && e.animationState && e.animationState.getState()[u];
        for (let t in c) {
            let n = e.getValue(t, e.latestValues[t] ? ? null),
                a = c[t];
            if (void 0 === a || p && function({
                    protectedKeys: e,
                    needsAnimating: t
                }, i) {
                    let n = e.hasOwnProperty(i) && !0 !== t[i];
                    return t[i] = !1, n
                }(p, t)) continue;
            let u = {
                    delay: i,
                    ...(0, r.getValueTransition)(h || {}, t)
                },
                m = n.get();
            if (void 0 !== m && !n.isAnimating && !Array.isArray(a) && a === m && !u.velocity) continue;
            let f = !1;
            if (window.MotionHandoffAnimation) {
                let i = (0, l.getOptimisedAppearId)(e);
                if (i) {
                    let e = window.MotionHandoffAnimation(i, t, R.frame);
                    null !== e && (u.startTime = e, f = !0)
                }
            }(0, o.addValueToWillChange)(e, t), n.start(ez(t, n, a, e.shouldReduceMotion && s.positionalKeys.has(t) ? {
                type: !1
            } : u, e, f));
            let v = n.animation;
            v && d.push(v)
        }
        return m && Promise.all(d).then(() => {
            R.frame.update(() => {
                m && (0, a.setTarget)(e, m)
            })
        }), d
    }

    function eY(e, t, i, n = 0, r = 1) {
        let s = Array.from(e).sort((e, t) => e.sortNodePosition(t)).indexOf(t),
            a = e.size,
            o = (a - 1) * n;
        return "function" == typeof i ? i(s, a) : 1 === r ? s * n : o - s * n
    }

    function eX(e, t, i = {}) {
        let r = (0, n.resolveVariant)(e, t, "exit" === i.type ? e.presenceContext ? .custom : void 0),
            {
                transition: s = e.getDefaultTransition() || {}
            } = r || {};
        i.transitionOverride && (s = i.transitionOverride);
        let a = r ? () => Promise.all(eU(e, r, i)) : () => Promise.resolve(),
            o = e.variantChildren && e.variantChildren.size ? (n = 0) => {
                let {
                    delayChildren: r = 0,
                    staggerChildren: a,
                    staggerDirection: o
                } = s;
                return function(e, t, i = 0, n = 0, r = 0, s = 1, a) {
                    let o = [];
                    for (let l of e.variantChildren) l.notify("AnimationStart", t), o.push(eX(l, t, { ...a,
                        delay: i + ("function" == typeof n ? 0 : n) + eY(e.variantChildren, l, n, r, s)
                    }).then(() => l.notify("AnimationComplete", t)));
                    return Promise.all(o)
                }(e, t, n, r, a, o, i)
            } : () => Promise.resolve(),
            {
                when: l
            } = s;
        if (!l) return Promise.all([a(), o(i.delay)]); {
            let [e, t] = "beforeChildren" === l ? [a, o] : [o, a];
            return e().then(() => t())
        }
    }
    e.s(["animateMotionValue", () => ez], 57849);
    var eZ = e.i(11506),
        eJ = e.i(74175);
    let eQ = eJ.variantProps.length;
    var e0 = e.i(17861),
        e1 = e.i(70129);

    function e2(e, t) {
        if (!Array.isArray(t)) return !1;
        let i = t.length;
        if (i !== e.length) return !1;
        for (let n = 0; n < i; n++)
            if (t[n] !== e[n]) return !1;
        return !0
    }
    let e5 = [...eJ.variantPriorityOrder].reverse(),
        e9 = eJ.variantPriorityOrder.length;

    function e3(e = !1) {
        return {
            isActive: e,
            protectedKeys: {},
            needsAnimating: {},
            prevResolvedValues: {}
        }
    }

    function e7() {
        return {
            animate: e3(!0),
            whileInView: e3(),
            whileHover: e3(),
            whileTap: e3(),
            whileDrag: e3(),
            whileFocus: e3(),
            exit: e3()
        }
    }
    class e8 extends i.Feature {
        constructor(e) {
            super(e), e.animationState || (e.animationState = function(e) {
                let t = t => Promise.all(t.map(({
                        animation: t,
                        options: i
                    }) => (function(e, t, i = {}) {
                        let r;
                        if (e.notify("AnimationStart", t), Array.isArray(t)) r = Promise.all(t.map(t => eX(e, t, i)));
                        else if ("string" == typeof t) r = eX(e, t, i);
                        else {
                            let s = "function" == typeof t ? (0, n.resolveVariant)(e, t, i.custom) : t;
                            r = Promise.all(eU(e, s, i))
                        }
                        return r.then(() => {
                            e.notify("AnimationComplete", t)
                        })
                    })(e, t, i))),
                    i = e7(),
                    r = !0,
                    s = t => (i, r) => {
                        let s = (0, n.resolveVariant)(e, r, "exit" === t ? e.presenceContext ? .custom : void 0);
                        if (s) {
                            let {
                                transition: e,
                                transitionEnd: t,
                                ...n
                            } = s;
                            i = { ...i,
                                ...n,
                                ...t
                            }
                        }
                        return i
                    };

                function a(a) {
                    let {
                        props: o
                    } = e, l = function e(t) {
                        if (!t) return;
                        if (!t.isControllingVariants) {
                            let i = t.parent && e(t.parent) || {};
                            return void 0 !== t.props.initial && (i.initial = t.props.initial), i
                        }
                        let i = {};
                        for (let e = 0; e < eQ; e++) {
                            let n = eJ.variantProps[e],
                                r = t.props[n];
                            ((0, eZ.isVariantLabel)(r) || !1 === r) && (i[n] = r)
                        }
                        return i
                    }(e.parent) || {}, u = [], h = new Set, m = {}, c = 1 / 0;
                    for (let t = 0; t < e9; t++) {
                        var d, p;
                        let f = e5[t],
                            v = i[f],
                            y = void 0 !== o[f] ? o[f] : l[f],
                            g = (0, eZ.isVariantLabel)(y),
                            T = f === a ? v.isActive : null;
                        !1 === T && (c = t);
                        let b = y === l[f] && y !== o[f] && g;
                        if (b && r && e.manuallyAnimateOnMount && (b = !1), v.protectedKeys = { ...m
                            }, !v.isActive && null === T || !y && !v.prevProp || (0, e0.isAnimationControls)(y) || "boolean" == typeof y) continue;
                        let x = (d = v.prevProp, "string" == typeof(p = y) ? p !== d : !!Array.isArray(p) && !e2(p, d)),
                            w = x || f === a && v.isActive && !b && g || t > c && g,
                            S = !1,
                            A = Array.isArray(y) ? y : [y],
                            M = A.reduce(s(f), {});
                        !1 === T && (M = {});
                        let {
                            prevResolvedValues: V = {}
                        } = v, P = { ...V,
                            ...M
                        }, k = t => {
                            w = !0, h.has(t) && (S = !0, h.delete(t)), v.needsAnimating[t] = !0;
                            let i = e.getValue(t);
                            i && (i.liveStyle = !1)
                        };
                        for (let e in P) {
                            let t = M[e],
                                i = V[e];
                            if (!m.hasOwnProperty(e))((0, e1.isKeyframesTarget)(t) && (0, e1.isKeyframesTarget)(i) ? e2(t, i) : t === i) ? void 0 !== t && h.has(e) ? k(e) : v.protectedKeys[e] = !0 : null != t ? k(e) : h.add(e)
                        }
                        v.prevProp = y, v.prevResolvedValues = M, v.isActive && (m = { ...m,
                            ...M
                        }), r && e.blockInitialAnimation && (w = !1);
                        let C = b && x,
                            E = !C || S;
                        w && E && u.push(...A.map(t => {
                            let i = {
                                type: f
                            };
                            if ("string" == typeof t && r && !C && e.manuallyAnimateOnMount && e.parent) {
                                let {
                                    parent: r
                                } = e, s = (0, n.resolveVariant)(r, t);
                                if (r.enteringChildren && s) {
                                    let {
                                        delayChildren: t
                                    } = s.transition || {};
                                    i.delay = eY(r.enteringChildren, e, t)
                                }
                            }
                            return {
                                animation: t,
                                options: i
                            }
                        }))
                    }
                    if (h.size) {
                        let t = {};
                        if ("boolean" != typeof o.initial) {
                            let i = (0, n.resolveVariant)(e, Array.isArray(o.initial) ? o.initial[0] : o.initial);
                            i && i.transition && (t.transition = i.transition)
                        }
                        h.forEach(i => {
                            let n = e.getBaseTarget(i),
                                r = e.getValue(i);
                            r && (r.liveStyle = !0), t[i] = n ? ? null
                        }), u.push({
                            animation: t
                        })
                    }
                    let f = !!u.length;
                    return r && (!1 === o.initial || o.initial === o.animate) && !e.manuallyAnimateOnMount && (f = !1), r = !1, f ? t(u) : Promise.resolve()
                }
                return {
                    animateChanges: a,
                    setActive: function(t, n) {
                        if (i[t].isActive === n) return Promise.resolve();
                        e.variantChildren ? .forEach(e => e.animationState ? .setActive(t, n)), i[t].isActive = n;
                        let r = a(t);
                        for (let e in i) i[e].protectedKeys = {};
                        return r
                    },
                    setAnimateFunction: function(i) {
                        t = i(e)
                    },
                    getState: () => i,
                    reset: () => {
                        i = e7()
                    }
                }
            }(e))
        }
        updateAnimationControlsSubscription() {
            let {
                animate: e
            } = this.node.getProps();
            (0, e0.isAnimationControls)(e) && (this.unmountControls = e.subscribe(this.node))
        }
        mount() {
            this.updateAnimationControlsSubscription()
        }
        update() {
            let {
                animate: e
            } = this.node.getProps(), {
                animate: t
            } = this.node.prevProps || {};
            e !== t && this.updateAnimationControlsSubscription()
        }
        unmount() {
            this.node.animationState.reset(), this.unmountControls ? .()
        }
    }
    var e4 = i;
    let e6 = 0;
    class te extends e4.Feature {
        constructor() {
            super(...arguments), this.id = e6++
        }
        update() {
            if (!this.node.presenceContext) return;
            let {
                isPresent: e,
                onExitComplete: t
            } = this.node.presenceContext, {
                isPresent: i
            } = this.node.prevPresenceContext || {};
            if (!this.node.animationState || e === i) return;
            let n = this.node.animationState.setActive("exit", !e);
            t && !e && n.then(() => {
                t(this.id)
            })
        }
        mount() {
            let {
                register: e,
                onExitComplete: t
            } = this.node.presenceContext || {};
            t && t(this.id), e && (this.unmount = e(this.id))
        }
        unmount() {}
    }
    let tt = {
        animation: {
            Feature: e8
        },
        exit: {
            Feature: te
        }
    };
    e.s(["animations", () => tt], 74311)
}, 22842, e => {
    "use strict";
    let t = {
        x: !1,
        y: !1
    };

    function i() {
        return t.x || t.y
    }
    e.s(["isDragActive", () => i, "isDragging", () => t])
}, 73826, 59878, 96753, e => {
    "use strict";
    var t = e.i(22842);

    function i(e, t, i) {
        if (e instanceof EventTarget) return [e];
        if ("string" == typeof e) {
            let n = document;
            t && (n = t.current);
            let r = i ? .[e] ? ? n.querySelectorAll(e);
            return r ? Array.from(r) : []
        }
        return Array.from(e)
    }

    function n(e, t) {
        let n = i(e),
            r = new AbortController;
        return [n, {
            passive: !0,
            ...t,
            signal: r.signal
        }, () => r.abort()]
    }

    function r(e) {
        return !("touch" === e.pointerType || (0, t.isDragActive)())
    }

    function s(e, t, i = {}) {
        let [a, o, l] = n(e, i), u = e => {
            if (!r(e)) return;
            let {
                target: i
            } = e, n = t(i, e);
            if ("function" != typeof n || !i) return;
            let s = e => {
                r(e) && (n(e), i.removeEventListener("pointerleave", s))
            };
            i.addEventListener("pointerleave", s, o)
        };
        return a.forEach(e => {
            e.addEventListener("pointerenter", u, o)
        }), l
    }
    e.s(["resolveElements", () => i], 59878), e.s(["setupGesture", () => n], 96753), e.s(["hover", () => s], 73826)
}, 11558, 88402, e => {
    "use strict";
    let t = e => "mouse" === e.pointerType ? "number" != typeof e.button || e.button <= 0 : !1 !== e.isPrimary;

    function i(e) {
        return {
            point: {
                x: e.pageX,
                y: e.pageY
            }
        }
    }
    e.s(["isPrimaryPointer", () => t], 88402);
    let n = e => n => t(n) && e(n, i(n));
    e.s(["addPointerInfo", () => n, "extractEventInfo", () => i], 11558)
}, 6810, e => {
    "use strict";
    var t = e.i(82701),
        i = e.i(73826),
        n = e.i(59058),
        r = e.i(11558);

    function s(e, t, i) {
        let {
            props: s
        } = e;
        e.animationState && s.whileHover && e.animationState.setActive("whileHover", "Start" === i);
        let a = s["onHover" + i];
        a && n.frame.postRender(() => a(t, (0, r.extractEventInfo)(t)))
    }
    class a extends t.Feature {
        mount() {
            let {
                current: e
            } = this.node;
            e && (this.unmount = (0, i.hover)(e, (e, t) => (s(this.node, t, "Start"), e => s(this.node, e, "End"))))
        }
        unmount() {}
    }
    e.s(["HoverGesture", () => a])
}, 33245, e => {
    "use strict";

    function t(e, i, n, r = {
        passive: !0
    }) {
        return e.addEventListener(i, n, r), () => e.removeEventListener(i, n)
    }
    e.s(["addDomEvent", () => t])
}, 42460, 16394, e => {
    "use strict";
    var t = e.i(82701),
        i = e.i(33245),
        n = e.i(98091);
    class r extends t.Feature {
        constructor() {
            super(...arguments), this.isActive = !1
        }
        onFocus() {
            let e = !1;
            try {
                e = this.node.current.matches(":focus-visible")
            } catch (t) {
                e = !0
            }
            e && this.node.animationState && (this.node.animationState.setActive("whileFocus", !0), this.isActive = !0)
        }
        onBlur() {
            this.isActive && this.node.animationState && (this.node.animationState.setActive("whileFocus", !1), this.isActive = !1)
        }
        mount() {
            this.unmount = (0, n.pipe)((0, i.addDomEvent)(this.node.current, "focus", () => this.onFocus()), (0, i.addDomEvent)(this.node.current, "blur", () => this.onBlur()))
        }
        unmount() {}
    }
    e.s(["FocusGesture", () => r], 42460);
    let s = (e, t) => !!t && (e === t || s(e, t.parentElement));
    e.s(["isNodeOrChild", () => s], 16394)
}, 77725, e => {
    "use strict";
    let t = new Set(["BUTTON", "INPUT", "SELECT", "TEXTAREA", "A"]);

    function i(e) {
        return t.has(e.tagName) || !0 === e.isContentEditable
    }
    e.s(["isElementKeyboardAccessible", () => i])
}, 6273, e => {
    "use strict";
    var t = e.i(6810),
        i = e.i(42460),
        n = e.i(82701),
        r = e.i(51529),
        s = e.i(22842),
        a = e.i(16394),
        o = e.i(88402),
        l = e.i(96753),
        u = e.i(77725);
    let h = new WeakSet;

    function m(e) {
        return t => {
            "Enter" === t.key && e(t)
        }
    }

    function c(e, t) {
        e.dispatchEvent(new PointerEvent("pointer" + t, {
            isPrimary: !0,
            bubbles: !0
        }))
    }

    function d(e) {
        return (0, o.isPrimaryPointer)(e) && !(0, s.isDragActive)()
    }
    var p = e.i(59058),
        f = e.i(11558);

    function v(e, t, i) {
        let {
            props: n
        } = e;
        if (e.current instanceof HTMLButtonElement && e.current.disabled) return;
        e.animationState && n.whileTap && e.animationState.setActive("whileTap", "Start" === i);
        let r = n["onTap" + ("End" === i ? "" : i)];
        r && p.frame.postRender(() => r(t, (0, f.extractEventInfo)(t)))
    }
    class y extends n.Feature {
        mount() {
            let {
                current: e
            } = this.node;
            e && (this.unmount = function(e, t, i = {}) {
                let [n, s, o] = (0, l.setupGesture)(e, i), p = e => {
                    let n = e.currentTarget;
                    if (!d(e)) return;
                    h.add(n);
                    let r = t(n, e),
                        o = (e, t) => {
                            window.removeEventListener("pointerup", l), window.removeEventListener("pointercancel", u), h.has(n) && h.delete(n), d(e) && "function" == typeof r && r(e, {
                                success: t
                            })
                        },
                        l = e => {
                            o(e, n === window || n === document || i.useGlobalTarget || (0, a.isNodeOrChild)(n, e.target))
                        },
                        u = e => {
                            o(e, !1)
                        };
                    window.addEventListener("pointerup", l, s), window.addEventListener("pointercancel", u, s)
                };
                return n.forEach(e => {
                    (i.useGlobalTarget ? window : e).addEventListener("pointerdown", p, s), (0, r.isHTMLElement)(e) && (e.addEventListener("focus", e => ((e, t) => {
                        let i = e.currentTarget;
                        if (!i) return;
                        let n = m(() => {
                            if (h.has(i)) return;
                            c(i, "down");
                            let e = m(() => {
                                c(i, "up")
                            });
                            i.addEventListener("keyup", e, t), i.addEventListener("blur", () => c(i, "cancel"), t)
                        });
                        i.addEventListener("keydown", n, t), i.addEventListener("blur", () => i.removeEventListener("keydown", n), t)
                    })(e, s)), (0, u.isElementKeyboardAccessible)(e) || e.hasAttribute("tabindex") || (e.tabIndex = 0))
                }), o
            }(e, (e, t) => (v(this.node, t, "Start"), (e, {
                success: t
            }) => v(this.node, e, t ? "End" : "Cancel")), {
                useGlobalTarget: this.node.props.globalTapTarget
            }))
        }
        unmount() {}
    }
    var g = n;
    let T = new WeakMap,
        b = new WeakMap,
        x = e => {
            let t = T.get(e.target);
            t && t(e)
        },
        w = e => {
            e.forEach(x)
        },
        S = {
            some: 0,
            all: 1
        };
    class A extends g.Feature {
        constructor() {
            super(...arguments), this.hasEnteredView = !1, this.isInView = !1
        }
        startObserver() {
            var e;
            let t;
            this.unmount();
            let {
                viewport: i = {}
            } = this.node.getProps(), {
                root: n,
                margin: r,
                amount: s = "some",
                once: a
            } = i, o = {
                root: n ? n.current : void 0,
                rootMargin: r,
                threshold: "number" == typeof s ? s : S[s]
            }, l = e => {
                let {
                    isIntersecting: t
                } = e;
                if (this.isInView === t || (this.isInView = t, a && !t && this.hasEnteredView)) return;
                t && (this.hasEnteredView = !0), this.node.animationState && this.node.animationState.setActive("whileInView", t);
                let {
                    onViewportEnter: i,
                    onViewportLeave: n
                } = this.node.getProps(), r = t ? i : n;
                r && r(e)
            };
            return e = this.node.current, t = function({
                root: e,
                ...t
            }) {
                let i = e || document;
                b.has(i) || b.set(i, {});
                let n = b.get(i),
                    r = JSON.stringify(t);
                return n[r] || (n[r] = new IntersectionObserver(w, {
                    root: e,
                    ...t
                })), n[r]
            }(o), T.set(e, l), t.observe(e), () => {
                T.delete(e), t.unobserve(e)
            }
        }
        mount() {
            this.startObserver()
        }
        update() {
            if ("u" < typeof IntersectionObserver) return;
            let {
                props: e,
                prevProps: t
            } = this.node;
            ["amount", "margin", "root"].some(function({
                viewport: e = {}
            }, {
                viewport: t = {}
            } = {}) {
                return i => e[i] !== t[i]
            }(e, t)) && this.startObserver()
        }
        unmount() {}
    }
    let M = {
        inView: {
            Feature: A
        },
        tap: {
            Feature: y
        },
        focus: {
            Feature: i.FocusGesture
        },
        hover: {
            Feature: t.HoverGesture
        }
    };
    e.s(["gestureAnimations", () => M], 6273)
}, 55616, 6428, 11679, 58794, 14196, e => {
    "use strict";
    var t = e.i(42133),
        i = e.i(98955),
        n = e.i(79735),
        r = e.i(21678),
        s = e.i(69349),
        a = e.i(26198),
        o = e.i(94058),
        l = e.i(61294),
        u = e.i(72764);
    let h = /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;
    var m = e.i(94210),
        c = e.i(20706),
        d = e.i(52305),
        p = e.i(58964);
    let f = new Set(["auto", "none", "0"]);
    var v = e.i(77825);
    class y extends m.KeyframeResolver {
        constructor(e, t, i, n, r) {
            super(e, t, i, n, r, !0)
        }
        readKeyframes() {
            let {
                unresolvedKeyframes: e,
                element: t,
                name: i
            } = this;
            if (!t || !t.current) return;
            super.readKeyframes();
            for (let i = 0; i < e.length; i++) {
                let n = e[i];
                if ("string" == typeof n && (n = n.trim(), (0, u.isCSSVariableToken)(n))) {
                    let r = function e(t, i, n = 1) {
                        (0, o.invariant)(n <= 4, `Max CSS variable fallback depth detected in property "${t}". This may indicate a circular fallback dependency.`, "max-css-var-depth");
                        let [r, s] = function(e) {
                            let t = h.exec(e);
                            if (!t) return [, ];
                            let [, i, n, r] = t;
                            return [`--${i??n}`, r]
                        }(t);
                        if (!r) return;
                        let a = window.getComputedStyle(i).getPropertyValue(r);
                        if (a) {
                            let e = a.trim();
                            return (0, l.isNumericalString)(e) ? parseFloat(e) : e
                        }
                        return (0, u.isCSSVariableToken)(s) ? e(s, i, n + 1) : s
                    }(n, t.current);
                    void 0 !== r && (e[i] = r), i === e.length - 1 && (this.finalKeyframe = n)
                }
            }
            if (this.resolveNoneKeyframes(), !s.positionalKeys.has(i) || 2 !== e.length) return;
            let [n, r] = e, m = (0, a.findDimensionValueType)(n), c = (0, a.findDimensionValueType)(r);
            if ((0, u.containsCSSVariable)(n) !== (0, u.containsCSSVariable)(r) && v.positionalValues[i]) {
                this.needsMeasurement = !0;
                return
            }
            if (m !== c)
                if ((0, v.isNumOrPxType)(m) && (0, v.isNumOrPxType)(c))
                    for (let t = 0; t < e.length; t++) {
                        let i = e[t];
                        "string" == typeof i && (e[t] = parseFloat(i))
                    } else v.positionalValues[i] && (this.needsMeasurement = !0)
        }
        resolveNoneKeyframes() {
            let {
                unresolvedKeyframes: e,
                name: t
            } = this, i = [];
            for (let t = 0; t < e.length; t++) {
                var n;
                (null === e[t] || ("number" == typeof(n = e[t]) ? 0 === n : null === n || "none" === n || "0" === n || (0, c.isZeroValueString)(n))) && i.push(t)
            }
            i.length && function(e, t, i) {
                let n, r = 0;
                for (; r < e.length && !n;) {
                    let t = e[r];
                    "string" == typeof t && !f.has(t) && (0, d.analyseComplexValue)(t).values.length && (n = e[r]), r++
                }
                if (n && i)
                    for (let r of t) e[r] = (0, p.getAnimatableNone)(i, n)
            }(e, i, t)
        }
        measureInitialState() {
            let {
                element: e,
                unresolvedKeyframes: t,
                name: i
            } = this;
            if (!e || !e.current) return;
            "height" === i && (this.suspendedScrollY = window.pageYOffset), this.measuredOrigin = v.positionalValues[i](e.measureViewportBox(), window.getComputedStyle(e.current)), t[0] = this.measuredOrigin;
            let n = t[t.length - 1];
            void 0 !== n && e.getValue(i, n).jump(n, !1)
        }
        measureEndState() {
            let {
                element: e,
                name: t,
                unresolvedKeyframes: i
            } = this;
            if (!e || !e.current) return;
            let n = e.getValue(t);
            n && n.jump(this.measuredOrigin, !1);
            let r = i.length - 1,
                s = i[r];
            i[r] = v.positionalValues[t](e.measureViewportBox(), window.getComputedStyle(e.current)), null !== s && void 0 === this.finalKeyframe && (this.finalKeyframe = s), this.removedTransforms ? .length && this.removedTransforms.forEach(([t, i]) => {
                e.getValue(t).set(i)
            }), this.resolveNoneKeyframes()
        }
    }
    var g = e.i(21206);
    class T extends g.VisualElement {
        constructor() {
            super(...arguments), this.KeyframeResolver = y
        }
        sortInstanceNodePosition(e, t) {
            return 2 & e.compareDocumentPosition(t) ? 1 : -1
        }
        getBaseTargetFromProps(e, t) {
            let i = e.style;
            return i ? i[t] : void 0
        }
        removeValueFromRenderState(e, {
            vars: t,
            style: i
        }) {
            delete t[e], delete i[e]
        }
        handleChildMotionValue() {
            this.childSubscription && (this.childSubscription(), delete this.childSubscription);
            let {
                children: e
            } = this.props;
            (0, r.isMotionValue)(e) && (this.childSubscription = e.on("change", e => {
                this.current && (this.current.textContent = `${e}`)
            }))
        }
    }
    var b = e.i(97718),
        x = e.i(73755);
    let w = new Set(["baseFrequency", "diffuseConstant", "kernelMatrix", "kernelUnitLength", "keySplines", "keyTimes", "limitingConeAngle", "markerHeight", "markerWidth", "numOctaves", "targetX", "targetY", "surfaceScale", "specularConstant", "specularExponent", "stdDeviation", "tableValues", "viewBox", "gradientTransform", "pathLength", "startOffset", "textLength", "lengthAdjust"]);
    var S = e.i(11750);

    function A(e, {
        style: t,
        vars: i
    }, n, r) {
        let s, a = e.style;
        for (s in t) a[s] = t[s];
        for (s in r ? .applyProjectionStyles(a, n), i) a.setProperty(s, i[s])
    }
    var M = e.i(9251);
    class V extends T {
        constructor() {
            super(...arguments), this.type = "svg", this.isSVGTag = !1, this.measureInstanceViewportBox = n.createBox
        }
        getBaseTargetFromProps(e, t) {
            return e[t]
        }
        readValueFromInstance(e, n) {
            if (t.transformProps.has(n)) {
                let e = (0, i.getDefaultValueType)(n);
                return e && e.default || 0
            }
            return n = w.has(n) ? n : (0, b.camelToDash)(n), e.getAttribute(n)
        }
        scrapeMotionValuesFromProps(e, t, i) {
            return (0, M.scrapeMotionValuesFromProps)(e, t, i)
        }
        build(e, t, i) {
            (0, x.buildSVGAttrs)(e, t, this.isSVGTag, i.transformTemplate, i.style)
        }
        renderInstance(e, t, i, n) {
            for (let i in A(e, t, void 0, n), t.attrs) e.setAttribute(w.has(i) ? i : (0, b.camelToDash)(i), t.attrs[i])
        }
        mount(e) {
            this.isSVGTag = (0, S.isSVGTag)(e.tagName), super.mount(e)
        }
    }
    var P = e.i(33750);

    function k({
        top: e,
        left: t,
        right: i,
        bottom: n
    }) {
        return {
            x: {
                min: t,
                max: i
            },
            y: {
                min: e,
                max: n
            }
        }
    }

    function C({
        x: e,
        y: t
    }) {
        return {
            top: t.min,
            right: e.max,
            bottom: t.max,
            left: e.min
        }
    }

    function E(e, t) {
        if (!t) return e;
        let i = t({
                x: e.left,
                y: e.top
            }),
            n = t({
                x: e.right,
                y: e.bottom
            });
        return {
            top: i.y,
            left: i.x,
            bottom: n.y,
            right: n.x
        }
    }
    e.s(["convertBoundingBoxToBox", () => k, "convertBoxToBoundingBox", () => C, "transformBoxPoints", () => E], 6428);
    var O = e.i(12854);

    function D(e) {
        return void 0 === e || 1 === e
    }

    function F({
        scale: e,
        scaleX: t,
        scaleY: i
    }) {
        return !D(e) || !D(t) || !D(i)
    }

    function I(e) {
        return F(e) || B(e) || e.z || e.rotate || e.rotateX || e.rotateY || e.skewX || e.skewY
    }

    function B(e) {
        var t, i;
        return (t = e.x) && "0%" !== t || (i = e.y) && "0%" !== i
    }

    function K(e, t, i) {
        return i + t * (e - i)
    }

    function R(e, t, i, n, r) {
        return void 0 !== r && (e = n + r * (e - n)), n + i * (e - n) + t
    }

    function N(e, t = 0, i = 1, n, r) {
        e.min = R(e.min, t, i, n, r), e.max = R(e.max, t, i, n, r)
    }

    function L(e, {
        x: t,
        y: i
    }) {
        N(e.x, t.translate, t.scale, t.originPoint), N(e.y, i.translate, i.scale, i.originPoint)
    }

    function G(e, t, i, n = !1) {
        let r, s, a = i.length;
        if (a) {
            t.x = t.y = 1;
            for (let o = 0; o < a; o++) {
                s = (r = i[o]).projectionDelta;
                let {
                    visualElement: a
                } = r.options;
                (!a || !a.props.style || "contents" !== a.props.style.display) && (n && r.options.layoutScroll && r.scroll && r !== r.root && H(e, {
                    x: -r.scroll.offset.x,
                    y: -r.scroll.offset.y
                }), s && (t.x *= s.x.scale, t.y *= s.y.scale, L(e, s)), n && I(r.latestValues) && H(e, r.latestValues))
            }
            t.x < 1.0000000000001 && t.x > .999999999999 && (t.x = 1), t.y < 1.0000000000001 && t.y > .999999999999 && (t.y = 1)
        }
    }

    function $(e, t) {
        e.min = e.min + t, e.max = e.max + t
    }

    function j(e, t, i, n, r = .5) {
        let s = (0, O.mixNumber)(e.min, e.max, r);
        N(e, t, i, s, n)
    }

    function H(e, t) {
        j(e.x, t.x, t.scaleX, t.scale, t.originX), j(e.y, t.y, t.scaleY, t.scale, t.originY)
    }

    function q(e, t) {
        return k(E(e.getBoundingClientRect(), t))
    }

    function W(e, t, i) {
        let n = q(e, i),
            {
                scroll: r
            } = t;
        return r && ($(n.x, r.offset.x), $(n.y, r.offset.y)), n
    }
    e.s(["has2DTranslate", () => B, "hasScale", () => F, "hasTransform", () => I], 11679), e.s(["applyBoxDelta", () => L, "applyTreeDeltas", () => G, "scalePoint", () => K, "transformBox", () => H, "translateAxis", () => $], 58794), e.s(["measurePageBox", () => W, "measureViewportBox", () => q], 14196);
    var _ = e.i(47124),
        z = e.i(72618);
    class U extends T {
        constructor() {
            super(...arguments), this.type = "html", this.renderInstance = A
        }
        readValueFromInstance(e, i) {
            if (t.transformProps.has(i)) return this.projection ? .isProjecting ? (0, P.defaultTransformValue)(i) : (0, P.readTransformValue)(e, i); {
                let t = window.getComputedStyle(e),
                    n = ((0, u.isCSSVariableName)(i) ? t.getPropertyValue(i) : t[i]) || 0;
                return "string" == typeof n ? n.trim() : n
            }
        }
        measureInstanceViewportBox(e, {
            transformPagePoint: t
        }) {
            return q(e, t)
        }
        build(e, t, i) {
            (0, _.buildHTMLStyles)(e, t, i.transformTemplate)
        }
        scrapeMotionValuesFromProps(e, t, i) {
            return (0, z.scrapeMotionValuesFromProps)(e, t, i)
        }
    }
    var Y = e.i(80630),
        X = e.i(5536);
    let Z = (e, t) => t.isSVG ? ? (0, X.isSVGComponent)(e) ? new V(t) : new U(t, {
        allowProjection: e !== Y.Fragment
    });
    e.s(["createDomVisualElement", () => Z], 55616)
}]);