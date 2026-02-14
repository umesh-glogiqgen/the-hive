(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 53884, e => {
    "use strict";
    let t = (0, e.i(80630).createContext)({
        strict: !1
    });
    e.s(["LazyContext", () => t])
}, 61294, e => {
    "use strict";
    let t = e => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e);
    e.s(["isNumericalString", () => t])
}, 20706, e => {
    "use strict";
    let t = e => /^0[^.\s]+$/u.test(e);
    e.s(["isZeroValueString", () => t])
}, 78469, 74872, e => {
    "use strict";

    function t(e, t) {
        -1 === e.indexOf(t) && e.push(t)
    }

    function r(e, t) {
        let r = e.indexOf(t);
        r > -1 && e.splice(r, 1)
    }
    e.s(["addUniqueItem", () => t, "removeItem", () => r], 74872);
    class s {
        constructor() {
            this.subscriptions = []
        }
        add(e) {
            return t(this.subscriptions, e), () => r(this.subscriptions, e)
        }
        notify(e, t, r) {
            let s = this.subscriptions.length;
            if (s)
                if (1 === s) this.subscriptions[0](e, t, r);
                else
                    for (let i = 0; i < s; i++) {
                        let s = this.subscriptions[i];
                        s && s(e, t, r)
                    }
        }
        getSize() {
            return this.subscriptions.length
        }
        clear() {
            this.subscriptions.length = 0
        }
    }
    e.s(["SubscriptionManager", () => s], 78469)
}, 6769, 36276, 85828, e => {
    "use strict";
    let t = {};
    e.s(["MotionGlobalConfig", () => t], 36276);
    let r = ["setup", "read", "resolveKeyframes", "preUpdate", "update", "preRender", "render", "postRender"],
        s = {
            value: null,
            addProjectionMetrics: null
        };

    function i(e, i) {
        let n = !1,
            a = !0,
            o = {
                delta: 0,
                timestamp: 0,
                isProcessing: !1
            },
            l = () => n = !0,
            u = r.reduce((e, t) => (e[t] = function(e, t) {
                let r = new Set,
                    i = new Set,
                    n = !1,
                    a = !1,
                    o = new WeakSet,
                    l = {
                        delta: 0,
                        timestamp: 0,
                        isProcessing: !1
                    },
                    u = 0;

                function c(t) {
                    o.has(t) && (p.schedule(t), e()), u++, t(l)
                }
                let p = {
                    schedule: (e, t = !1, s = !1) => {
                        let a = s && n ? r : i;
                        return t && o.add(e), a.has(e) || a.add(e), e
                    },
                    cancel: e => {
                        i.delete(e), o.delete(e)
                    },
                    process: e => {
                        if (l = e, n) {
                            a = !0;
                            return
                        }
                        n = !0, [r, i] = [i, r], r.forEach(c), t && s.value && s.value.frameloop[t].push(u), u = 0, r.clear(), n = !1, a && (a = !1, p.process(e))
                    }
                };
                return p
            }(l, i ? t : void 0), e), {}),
            {
                setup: c,
                read: p,
                resolveKeyframes: d,
                preUpdate: h,
                update: f,
                preRender: m,
                render: g,
                postRender: v
            } = u,
            y = () => {
                let r = t.useManualTiming ? o.timestamp : performance.now();
                n = !1, t.useManualTiming || (o.delta = a ? 1e3 / 60 : Math.max(Math.min(r - o.timestamp, 40), 1)), o.timestamp = r, o.isProcessing = !0, c.process(o), p.process(o), d.process(o), h.process(o), f.process(o), m.process(o), g.process(o), v.process(o), o.isProcessing = !1, n && i && (a = !1, e(y))
            };
        return {
            schedule: r.reduce((t, r) => {
                let s = u[r];
                return t[r] = (t, r = !1, i = !1) => (!n && (n = !0, a = !0, o.isProcessing || e(y)), s.schedule(t, r, i)), t
            }, {}),
            cancel: e => {
                for (let t = 0; t < r.length; t++) u[r[t]].cancel(e)
            },
            state: o,
            steps: u
        }
    }
    e.s(["statsBuffer", () => s], 85828), e.s(["createRenderBatcher", () => i], 6769)
}, 70091, e => {
    "use strict";
    let {
        schedule: t
    } = (0, e.i(6769).createRenderBatcher)(queueMicrotask, !1);
    e.s(["microtask", () => t])
}, 33235, e => {
    "use strict";
    let t = e => e;
    e.s(["noop", () => t])
}, 59058, e => {
    "use strict";
    var t = e.i(33235);
    let {
        schedule: r,
        cancel: s,
        state: i,
        steps: n
    } = (0, e.i(6769).createRenderBatcher)("u" > typeof requestAnimationFrame ? requestAnimationFrame : t.noop, !0);
    e.s(["cancelFrame", () => s, "frame", () => r, "frameData", () => i, "frameSteps", () => n])
}, 40853, 59753, 55119, e => {
    "use strict";
    let t, r;
    var s = e.i(36276),
        i = e.i(59058);

    function n() {
        t = void 0
    }
    let a = {
        now: () => (void 0 === t && a.set(i.frameData.isProcessing || s.MotionGlobalConfig.useManualTiming ? i.frameData.timestamp : performance.now()), t),
        set: e => {
            t = e, queueMicrotask(n)
        }
    };
    e.s(["time", () => a], 40853), e.i(44548);
    var o = e.i(78469);

    function l(e, t) {
        return t ? 1e3 / t * e : 0
    }
    e.s(["velocityPerSecond", () => l], 59753);
    class u {
        constructor(e, t = {}) {
            this.canTrackVelocity = null, this.events = {}, this.updateAndNotify = e => {
                let t = a.now();
                if (this.updatedAt !== t && this.setPrevFrameValue(), this.prev = this.current, this.setCurrent(e), this.current !== this.prev && (this.events.change ? .notify(this.current), this.dependents))
                    for (let e of this.dependents) e.dirty()
            }, this.hasAnimated = !1, this.setCurrent(e), this.owner = t.owner
        }
        setCurrent(e) {
            this.current = e, this.updatedAt = a.now(), null === this.canTrackVelocity && void 0 !== e && (this.canTrackVelocity = !isNaN(parseFloat(this.current)))
        }
        setPrevFrameValue(e = this.current) {
            this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt
        }
        onChange(e) {
            return this.on("change", e)
        }
        on(e, t) {
            this.events[e] || (this.events[e] = new o.SubscriptionManager);
            let r = this.events[e].add(t);
            return "change" === e ? () => {
                r(), i.frame.read(() => {
                    this.events.change.getSize() || this.stop()
                })
            } : r
        }
        clearListeners() {
            for (let e in this.events) this.events[e].clear()
        }
        attach(e, t) {
            this.passiveEffect = e, this.stopPassiveEffect = t
        }
        set(e) {
            this.passiveEffect ? this.passiveEffect(e, this.updateAndNotify) : this.updateAndNotify(e)
        }
        setWithVelocity(e, t, r) {
            this.set(t), this.prev = void 0, this.prevFrameValue = e, this.prevUpdatedAt = this.updatedAt - r
        }
        jump(e, t = !0) {
            this.updateAndNotify(e), this.prev = e, this.prevUpdatedAt = this.prevFrameValue = void 0, t && this.stop(), this.stopPassiveEffect && this.stopPassiveEffect()
        }
        dirty() {
            this.events.change ? .notify(this.current)
        }
        addDependent(e) {
            this.dependents || (this.dependents = new Set), this.dependents.add(e)
        }
        removeDependent(e) {
            this.dependents && this.dependents.delete(e)
        }
        get() {
            return r && r.push(this), this.current
        }
        getPrevious() {
            return this.prev
        }
        getVelocity() {
            let e = a.now();
            if (!this.canTrackVelocity || void 0 === this.prevFrameValue || e - this.updatedAt > 30) return 0;
            let t = Math.min(this.updatedAt - this.prevUpdatedAt, 30);
            return l(parseFloat(this.current) - parseFloat(this.prevFrameValue), t)
        }
        start(e) {
            return this.stop(), new Promise(t => {
                this.hasAnimated = !0, this.animation = e(t), this.events.animationStart && this.events.animationStart.notify()
            }).then(() => {
                this.events.animationComplete && this.events.animationComplete.notify(), this.clearAnimation()
            })
        }
        stop() {
            this.animation && (this.animation.stop(), this.events.animationCancel && this.events.animationCancel.notify()), this.clearAnimation()
        }
        isAnimating() {
            return !!this.animation
        }
        clearAnimation() {
            delete this.animation
        }
        destroy() {
            this.dependents ? .clear(), this.events.destroy ? .notify(), this.clearListeners(), this.stop(), this.stopPassiveEffect && this.stopPassiveEffect()
        }
    }

    function c(e, t) {
        return new u(e, t)
    }
    e.s(["motionValue", () => c], 55119)
}, 21678, e => {
    "use strict";
    let t = e => !!(e && e.getVelocity);
    e.s(["isMotionValue", () => t])
}, 77940, 33750, e => {
    "use strict";

    function t(e) {
        for (let t = 1; t < e.length; t++) e[t] ? ? (e[t] = e[t - 1])
    }
    e.s(["fillWildcards", () => t], 77940);
    let r = e => 180 * e / Math.PI,
        s = e => n(r(Math.atan2(e[1], e[0]))),
        i = {
            x: 4,
            y: 5,
            translateX: 4,
            translateY: 5,
            scaleX: 0,
            scaleY: 3,
            scale: e => (Math.abs(e[0]) + Math.abs(e[3])) / 2,
            rotate: s,
            rotateZ: s,
            skewX: e => r(Math.atan(e[1])),
            skewY: e => r(Math.atan(e[2])),
            skew: e => (Math.abs(e[1]) + Math.abs(e[2])) / 2
        },
        n = e => ((e %= 360) < 0 && (e += 360), e),
        a = e => Math.sqrt(e[0] * e[0] + e[1] * e[1]),
        o = e => Math.sqrt(e[4] * e[4] + e[5] * e[5]),
        l = {
            x: 12,
            y: 13,
            z: 14,
            translateX: 12,
            translateY: 13,
            translateZ: 14,
            scaleX: a,
            scaleY: o,
            scale: e => (a(e) + o(e)) / 2,
            rotateX: e => n(r(Math.atan2(e[6], e[5]))),
            rotateY: e => n(r(Math.atan2(-e[2], e[0]))),
            rotateZ: s,
            rotate: s,
            skewX: e => r(Math.atan(e[4])),
            skewY: e => r(Math.atan(e[1])),
            skew: e => (Math.abs(e[1]) + Math.abs(e[4])) / 2
        };

    function u(e) {
        return +!!e.includes("scale")
    }

    function c(e, t) {
        let r, s;
        if (!e || "none" === e) return u(t);
        let n = e.match(/^matrix3d\(([-\d.e\s,]+)\)$/u);
        if (n) r = l, s = n;
        else {
            let t = e.match(/^matrix\(([-\d.e\s,]+)\)$/u);
            r = i, s = t
        }
        if (!s) return u(t);
        let a = r[t],
            o = s[1].split(",").map(d);
        return "function" == typeof a ? a(o) : o[a]
    }
    let p = (e, t) => {
        let {
            transform: r = "none"
        } = getComputedStyle(e);
        return c(r, t)
    };

    function d(e) {
        return parseFloat(e.trim())
    }
    e.s(["defaultTransformValue", () => u, "parseValueFromTransform", () => c, "readTransformValue", () => p], 33750)
}, 42133, e => {
    "use strict";
    let t = ["transformPerspective", "x", "y", "z", "translateX", "translateY", "translateZ", "scale", "scaleX", "scaleY", "rotate", "rotateX", "rotateY", "rotateZ", "skew", "skewX", "skewY"],
        r = new Set(t);
    e.s(["transformPropOrder", () => t, "transformProps", () => r])
}, 4e3, 41663, e => {
    "use strict";
    let t = (e, t, r) => r > t ? t : r < e ? e : r;
    e.s(["clamp", () => t], 41663);
    let r = {
            test: e => "number" == typeof e,
            parse: parseFloat,
            transform: e => e
        },
        s = { ...r,
            transform: e => t(0, 1, e)
        },
        i = { ...r,
            default: 1
        };
    e.s(["alpha", () => s, "number", () => r, "scale", () => i], 4e3)
}, 87036, e => {
    "use strict";
    let t = e => ({
            test: t => "string" == typeof t && t.endsWith(e) && 1 === t.split(" ").length,
            parse: parseFloat,
            transform: t => `${t}${e}`
        }),
        r = t("deg"),
        s = t("%"),
        i = t("px"),
        n = t("vh"),
        a = t("vw"),
        o = { ...s,
            parse: e => s.parse(e) / 100,
            transform: e => s.transform(100 * e)
        };
    e.s(["degrees", () => r, "percent", () => s, "progressPercentage", () => o, "px", () => i, "vh", () => n, "vw", () => a])
}, 77825, e => {
    "use strict";
    var t = e.i(33750),
        r = e.i(42133),
        s = e.i(4e3),
        i = e.i(87036);
    let n = e => e === s.number || e === i.px,
        a = new Set(["x", "y", "z"]),
        o = r.transformPropOrder.filter(e => !a.has(e));

    function l(e) {
        let t = [];
        return o.forEach(r => {
            let s = e.getValue(r);
            void 0 !== s && (t.push([r, s.get()]), s.set(+!!r.startsWith("scale")))
        }), t
    }
    let u = {
        width: ({
            x: e
        }, {
            paddingLeft: t = "0",
            paddingRight: r = "0"
        }) => e.max - e.min - parseFloat(t) - parseFloat(r),
        height: ({
            y: e
        }, {
            paddingTop: t = "0",
            paddingBottom: r = "0"
        }) => e.max - e.min - parseFloat(t) - parseFloat(r),
        top: (e, {
            top: t
        }) => parseFloat(t),
        left: (e, {
            left: t
        }) => parseFloat(t),
        bottom: ({
            y: e
        }, {
            top: t
        }) => parseFloat(t) + (e.max - e.min),
        right: ({
            x: e
        }, {
            left: t
        }) => parseFloat(t) + (e.max - e.min),
        x: (e, {
            transform: r
        }) => (0, t.parseValueFromTransform)(r, "x"),
        y: (e, {
            transform: r
        }) => (0, t.parseValueFromTransform)(r, "y")
    };
    u.translateX = u.x, u.translateY = u.y, e.s(["isNumOrPxType", () => n, "positionalValues", () => u, "removeNonTranslationalTransform", () => l])
}, 94210, e => {
    "use strict";
    var t = e.i(77940),
        r = e.i(77825),
        s = e.i(59058);
    let i = new Set,
        n = !1,
        a = !1,
        o = !1;

    function l() {
        if (a) {
            let e = Array.from(i).filter(e => e.needsMeasurement),
                t = new Set(e.map(e => e.element)),
                s = new Map;
            t.forEach(e => {
                let t = (0, r.removeNonTranslationalTransform)(e);
                t.length && (s.set(e, t), e.render())
            }), e.forEach(e => e.measureInitialState()), t.forEach(e => {
                e.render();
                let t = s.get(e);
                t && t.forEach(([t, r]) => {
                    e.getValue(t) ? .set(r)
                })
            }), e.forEach(e => e.measureEndState()), e.forEach(e => {
                void 0 !== e.suspendedScrollY && window.scrollTo(0, e.suspendedScrollY)
            })
        }
        a = !1, n = !1, i.forEach(e => e.complete(o)), i.clear()
    }

    function u() {
        i.forEach(e => {
            e.readKeyframes(), e.needsMeasurement && (a = !0)
        })
    }

    function c() {
        o = !0, u(), l(), o = !1
    }
    class p {
        constructor(e, t, r, s, i, n = !1) {
            this.state = "pending", this.isAsync = !1, this.needsMeasurement = !1, this.unresolvedKeyframes = [...e], this.onComplete = t, this.name = r, this.motionValue = s, this.element = i, this.isAsync = n
        }
        scheduleResolve() {
            this.state = "scheduled", this.isAsync ? (i.add(this), n || (n = !0, s.frame.read(u), s.frame.resolveKeyframes(l))) : (this.readKeyframes(), this.complete())
        }
        readKeyframes() {
            let {
                unresolvedKeyframes: e,
                name: r,
                element: s,
                motionValue: i
            } = this;
            if (null === e[0]) {
                let t = i ? .get(),
                    n = e[e.length - 1];
                if (void 0 !== t) e[0] = t;
                else if (s && r) {
                    let t = s.readValue(r, n);
                    null != t && (e[0] = t)
                }
                void 0 === e[0] && (e[0] = n), i && void 0 === t && i.set(e[0])
            }(0, t.fillWildcards)(e)
        }
        setFinalKeyframe() {}
        measureInitialState() {}
        renderEndStyles() {}
        measureEndState() {}
        complete(e = !1) {
            this.state = "complete", this.onComplete(this.unresolvedKeyframes, this.finalKeyframe, e), i.delete(this)
        }
        cancel() {
            "scheduled" === this.state && (i.delete(this), this.state = "pending")
        }
        resume() {
            "pending" === this.state && this.scheduleResolve()
        }
    }
    e.s(["KeyframeResolver", () => p, "flushKeyframeResolvers", () => c])
}, 50969, 53591, 83335, 16507, 29362, e => {
    "use strict";
    var t = e.i(41663),
        r = e.i(4e3);
    let s = e => Math.round(1e5 * e) / 1e5;
    e.s(["sanitize", () => s], 53591);
    let i = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
    e.s(["floatRegex", () => i], 83335);
    let n = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,
        a = (e, t) => r => !!("string" == typeof r && n.test(r) && r.startsWith(e) || t && null != r && Object.prototype.hasOwnProperty.call(r, t)),
        o = (e, t, r) => s => {
            if ("string" != typeof s) return s;
            let [n, a, o, l] = s.match(i);
            return {
                [e]: parseFloat(n),
                [t]: parseFloat(a),
                [r]: parseFloat(o),
                alpha: void 0 !== l ? parseFloat(l) : 1
            }
        };
    e.s(["isColorString", () => a, "splitColor", () => o], 16507);
    let l = { ...r.number,
            transform: e => Math.round((0, t.clamp)(0, 255, e))
        },
        u = {
            test: a("rgb", "red"),
            parse: o("red", "green", "blue"),
            transform: ({
                red: e,
                green: t,
                blue: i,
                alpha: n = 1
            }) => "rgba(" + l.transform(e) + ", " + l.transform(t) + ", " + l.transform(i) + ", " + s(r.alpha.transform(n)) + ")"
        };
    e.s(["rgba", () => u], 29362);
    let c = {
        test: a("#"),
        parse: function(e) {
            let t = "",
                r = "",
                s = "",
                i = "";
            return e.length > 5 ? (t = e.substring(1, 3), r = e.substring(3, 5), s = e.substring(5, 7), i = e.substring(7, 9)) : (t = e.substring(1, 2), r = e.substring(2, 3), s = e.substring(3, 4), i = e.substring(4, 5), t += t, r += r, s += s, i += i), {
                red: parseInt(t, 16),
                green: parseInt(r, 16),
                blue: parseInt(s, 16),
                alpha: i ? parseInt(i, 16) / 255 : 1
            }
        },
        transform: u.transform
    };
    e.s(["hex", () => c], 50969)
}, 52305, 87567, 32231, e => {
    "use strict";
    var t = e.i(50969),
        r = e.i(4e3),
        s = e.i(87036),
        i = e.i(53591),
        n = e.i(16507);
    let a = {
        test: (0, n.isColorString)("hsl", "hue"),
        parse: (0, n.splitColor)("hue", "saturation", "lightness"),
        transform: ({
            hue: e,
            saturation: t,
            lightness: n,
            alpha: a = 1
        }) => "hsla(" + Math.round(e) + ", " + s.percent.transform((0, i.sanitize)(t)) + ", " + s.percent.transform((0, i.sanitize)(n)) + ", " + (0, i.sanitize)(r.alpha.transform(a)) + ")"
    };
    e.s(["hsla", () => a], 87567);
    var o = e.i(29362);
    let l = {
        test: e => o.rgba.test(e) || t.hex.test(e) || a.test(e),
        parse: e => o.rgba.test(e) ? o.rgba.parse(e) : a.test(e) ? a.parse(e) : t.hex.parse(e),
        transform: e => "string" == typeof e ? e : e.hasOwnProperty("red") ? o.rgba.transform(e) : a.transform(e),
        getAnimatableNone: e => {
            let t = l.parse(e);
            return t.alpha = 0, l.transform(t)
        }
    };
    e.s(["color", () => l], 32231);
    let u = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
    var c = e.i(83335);
    let p = "number",
        d = "color",
        h = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;

    function f(e) {
        let t = e.toString(),
            r = [],
            s = {
                color: [],
                number: [],
                var: []
            },
            i = [],
            n = 0,
            a = t.replace(h, e => (l.test(e) ? (s.color.push(n), i.push(d), r.push(l.parse(e))) : e.startsWith("var(") ? (s.var.push(n), i.push("var"), r.push(e)) : (s.number.push(n), i.push(p), r.push(parseFloat(e))), ++n, "${}")).split("${}");
        return {
            values: r,
            split: a,
            indexes: s,
            types: i
        }
    }

    function m(e) {
        return f(e).values
    }

    function g(e) {
        let {
            split: t,
            types: r
        } = f(e), s = t.length;
        return e => {
            let n = "";
            for (let a = 0; a < s; a++)
                if (n += t[a], void 0 !== e[a]) {
                    let t = r[a];
                    t === p ? n += (0, i.sanitize)(e[a]) : t === d ? n += l.transform(e[a]) : n += e[a]
                }
            return n
        }
    }
    let v = e => "number" == typeof e ? 0 : l.test(e) ? l.getAnimatableNone(e) : e,
        y = {
            test: function(e) {
                return isNaN(e) && "string" == typeof e && (e.match(c.floatRegex) ? .length || 0) + (e.match(u) ? .length || 0) > 0
            },
            parse: m,
            createTransformer: g,
            getAnimatableNone: function(e) {
                let t = m(e);
                return g(e)(t.map(v))
            }
        };
    e.s(["analyseComplexValue", () => f, "complex", () => y], 52305)
}, 26198, 40938, e => {
    "use strict";
    var t = e.i(4e3),
        r = e.i(87036);
    let s = e => t => t.test(e);
    e.s(["testValueType", () => s], 40938);
    let i = [t.number, r.px, r.percent, r.degrees, r.vw, r.vh, {
            test: e => "auto" === e,
            parse: e => e
        }],
        n = e => i.find(s(e));
    e.s(["dimensionValueTypes", () => i, "findDimensionValueType", () => n], 26198)
}, 94411, e => {
    "use strict";
    var t = e.i(32231),
        r = e.i(52305),
        s = e.i(26198),
        i = e.i(40938);
    let n = [...s.dimensionValueTypes, t.color, r.complex],
        a = e => n.find((0, i.testValueType)(e));
    e.s(["findValueType", () => a])
}, 43035, e => {
    "use strict";
    var t = e.i(52305),
        r = e.i(83335);
    let s = new Set(["brightness", "contrast", "saturate", "opacity"]);

    function i(e) {
        let [t, i] = e.slice(0, -1).split("(");
        if ("drop-shadow" === t) return e;
        let [n] = i.match(r.floatRegex) || [];
        if (!n) return e;
        let a = i.replace(n, ""),
            o = +!!s.has(t);
        return n !== i && (o *= 100), t + "(" + o + a + ")"
    }
    let n = /\b([a-z-]*)\(.*?\)/gu,
        a = { ...t.complex,
            getAnimatableNone: e => {
                let t = e.match(n);
                return t ? t.map(i).join(" ") : e
            }
        };
    e.s(["filter", () => a])
}, 9743, e => {
    "use strict";
    var t = e.i(4e3);
    let r = { ...t.number,
        transform: Math.round
    };
    var s = e.i(87036);
    let i = {
            rotate: s.degrees,
            rotateX: s.degrees,
            rotateY: s.degrees,
            rotateZ: s.degrees,
            scale: t.scale,
            scaleX: t.scale,
            scaleY: t.scale,
            scaleZ: t.scale,
            skew: s.degrees,
            skewX: s.degrees,
            skewY: s.degrees,
            distance: s.px,
            translateX: s.px,
            translateY: s.px,
            translateZ: s.px,
            x: s.px,
            y: s.px,
            z: s.px,
            perspective: s.px,
            transformPerspective: s.px,
            opacity: t.alpha,
            originX: s.progressPercentage,
            originY: s.progressPercentage,
            originZ: s.px
        },
        n = {
            borderWidth: s.px,
            borderTopWidth: s.px,
            borderRightWidth: s.px,
            borderBottomWidth: s.px,
            borderLeftWidth: s.px,
            borderRadius: s.px,
            radius: s.px,
            borderTopLeftRadius: s.px,
            borderTopRightRadius: s.px,
            borderBottomRightRadius: s.px,
            borderBottomLeftRadius: s.px,
            width: s.px,
            maxWidth: s.px,
            height: s.px,
            maxHeight: s.px,
            top: s.px,
            right: s.px,
            bottom: s.px,
            left: s.px,
            inset: s.px,
            insetBlock: s.px,
            insetBlockStart: s.px,
            insetBlockEnd: s.px,
            insetInline: s.px,
            insetInlineStart: s.px,
            insetInlineEnd: s.px,
            padding: s.px,
            paddingTop: s.px,
            paddingRight: s.px,
            paddingBottom: s.px,
            paddingLeft: s.px,
            paddingBlock: s.px,
            paddingBlockStart: s.px,
            paddingBlockEnd: s.px,
            paddingInline: s.px,
            paddingInlineStart: s.px,
            paddingInlineEnd: s.px,
            margin: s.px,
            marginTop: s.px,
            marginRight: s.px,
            marginBottom: s.px,
            marginLeft: s.px,
            marginBlock: s.px,
            marginBlockStart: s.px,
            marginBlockEnd: s.px,
            marginInline: s.px,
            marginInlineStart: s.px,
            marginInlineEnd: s.px,
            backgroundPositionX: s.px,
            backgroundPositionY: s.px,
            ...i,
            zIndex: r,
            fillOpacity: t.alpha,
            strokeOpacity: t.alpha,
            numOctaves: r
        };
    e.s(["numberValueTypes", () => n], 9743)
}, 98955, e => {
    "use strict";
    var t = e.i(32231),
        r = e.i(43035);
    let s = { ...e.i(9743).numberValueTypes,
            color: t.color,
            backgroundColor: t.color,
            outlineColor: t.color,
            fill: t.color,
            stroke: t.color,
            borderColor: t.color,
            borderTopColor: t.color,
            borderRightColor: t.color,
            borderBottomColor: t.color,
            borderLeftColor: t.color,
            filter: r.filter,
            WebkitFilter: r.filter
        },
        i = e => s[e];
    e.s(["getDefaultValueType", () => i])
}, 58964, e => {
    "use strict";
    var t = e.i(52305),
        r = e.i(43035),
        s = e.i(98955);

    function i(e, i) {
        let n = (0, s.getDefaultValueType)(e);
        return n !== r.filter && (n = t.complex), n.getAnimatableNone ? n.getAnimatableNone(i) : void 0
    }
    e.s(["getAnimatableNone", () => i])
}, 79735, e => {
    "use strict";
    let t = () => ({
            translate: 0,
            scale: 1,
            origin: 0,
            originPoint: 0
        }),
        r = () => ({
            x: t(),
            y: t()
        }),
        s = () => ({
            min: 0,
            max: 0
        }),
        i = () => ({
            x: s(),
            y: s()
        });
    e.s(["createBox", () => i, "createDelta", () => r])
}, 24421, 96971, 17285, e => {
    "use strict";
    let t = {
            current: null
        },
        r = {
            current: !1
        };
    e.s(["hasReducedMotionListener", () => r, "prefersReducedMotion", () => t], 96971);
    let s = "u" > typeof window;

    function i() {
        if (r.current = !0, s)
            if (window.matchMedia) {
                let e = window.matchMedia("(prefers-reduced-motion)"),
                    r = () => t.current = e.matches;
                e.addEventListener("change", r), r()
            } else t.current = !1
    }
    e.s(["initPrefersReducedMotion", () => i], 24421);
    let n = new WeakMap;
    e.s(["visualElementStore", () => n], 17285)
}, 30448, 17861, 11506, 74175, e => {
    "use strict";

    function t(e) {
        return null !== e && "object" == typeof e && "function" == typeof e.start
    }

    function r(e) {
        return "string" == typeof e || Array.isArray(e)
    }
    e.s(["isAnimationControls", () => t], 17861), e.s(["isVariantLabel", () => r], 11506);
    let s = ["animate", "whileInView", "whileFocus", "whileHover", "whileTap", "whileDrag", "exit"],
        i = ["initial", ...s];

    function n(e) {
        return t(e.animate) || i.some(t => r(e[t]))
    }

    function a(e) {
        return !!(n(e) || e.variants)
    }
    e.s(["variantPriorityOrder", () => s, "variantProps", () => i], 74175), e.s(["isControllingVariants", () => n, "isVariantNode", () => a], 30448)
}, 25844, e => {
    "use strict";
    var t = e.i(55119),
        r = e.i(21678);

    function s(e, s, i) {
        for (let n in s) {
            let a = s[n],
                o = i[n];
            if ((0, r.isMotionValue)(a)) e.addValue(n, a);
            else if ((0, r.isMotionValue)(o)) e.addValue(n, (0, t.motionValue)(a, {
                owner: e
            }));
            else if (o !== a)
                if (e.hasValue(n)) {
                    let t = e.getValue(n);
                    !0 === t.liveStyle ? t.jump(a) : t.hasAnimated || t.set(a)
                } else {
                    let r = e.getStaticValue(n);
                    e.addValue(n, (0, t.motionValue)(void 0 !== r ? r : a, {
                        owner: e
                    }))
                }
        }
        for (let t in i) void 0 === s[t] && e.removeValue(t);
        return s
    }
    e.s(["updateMotionValuesFromProps", () => s])
}, 24785, e => {
    "use strict";

    function t(e) {
        let t = [{}, {}];
        return e ? .values.forEach((e, r) => {
            t[0][r] = e.get(), t[1][r] = e.getVelocity()
        }), t
    }

    function r(e, r, s, i) {
        if ("function" == typeof r) {
            let [n, a] = t(i);
            r = r(void 0 !== s ? s : e.custom, n, a)
        }
        if ("string" == typeof r && (r = e.variants && e.variants[r]), "function" == typeof r) {
            let [n, a] = t(i);
            r = r(void 0 !== s ? s : e.custom, n, a)
        }
        return r
    }
    e.s(["resolveVariantFromProps", () => r])
}, 21206, e => {
    "use strict";
    var t = e.i(61294),
        r = e.i(20706),
        s = e.i(78469),
        i = e.i(70091),
        n = e.i(40853),
        a = e.i(55119),
        o = e.i(21678),
        l = e.i(94210),
        u = e.i(42133),
        c = e.i(52305),
        p = e.i(94411),
        d = e.i(58964),
        h = e.i(79735),
        f = e.i(24421),
        m = e.i(17285),
        g = e.i(30448),
        v = e.i(25844),
        y = e.i(24785),
        x = e.i(96971),
        V = e.i(59058);
    let b = ["AnimationStart", "AnimationComplete", "Update", "BeforeLayoutMeasure", "LayoutMeasure", "LayoutAnimationStart", "LayoutAnimationComplete"],
        M = {};

    function C(e) {
        M = e
    }

    function S() {
        return M
    }
    class w {
        scrapeMotionValuesFromProps(e, t, r) {
            return {}
        }
        constructor({
            parent: e,
            props: t,
            presenceContext: r,
            reducedMotionConfig: s,
            blockInitialAnimation: i,
            visualState: a
        }, u = {}) {
            this.current = null, this.children = new Set, this.isVariantNode = !1, this.isControllingVariants = !1, this.shouldReduceMotion = null, this.values = new Map, this.KeyframeResolver = l.KeyframeResolver, this.features = {}, this.valueSubscriptions = new Map, this.prevMotionValues = {}, this.events = {}, this.propEventSubscriptions = {}, this.notifyUpdate = () => this.notify("Update", this.latestValues), this.render = () => {
                this.current && (this.triggerBuild(), this.renderInstance(this.current, this.renderState, this.props.style, this.projection))
            }, this.renderScheduledAt = 0, this.scheduleRender = () => {
                let e = n.time.now();
                this.renderScheduledAt < e && (this.renderScheduledAt = e, V.frame.render(this.render, !1, !0))
            };
            const {
                latestValues: c,
                renderState: p
            } = a;
            this.latestValues = c, this.baseTarget = { ...c
            }, this.initialValues = t.initial ? { ...c
            } : {}, this.renderState = p, this.parent = e, this.props = t, this.presenceContext = r, this.depth = e ? e.depth + 1 : 0, this.reducedMotionConfig = s, this.options = u, this.blockInitialAnimation = !!i, this.isControllingVariants = (0, g.isControllingVariants)(t), this.isVariantNode = (0, g.isVariantNode)(t), this.isVariantNode && (this.variantChildren = new Set), this.manuallyAnimateOnMount = !!(e && e.current);
            const {
                willChange: d,
                ...h
            } = this.scrapeMotionValuesFromProps(t, {}, this);
            for (const e in h) {
                const t = h[e];
                void 0 !== c[e] && (0, o.isMotionValue)(t) && t.set(c[e])
            }
        }
        mount(e) {
            this.current = e, m.visualElementStore.set(e, this), this.projection && !this.projection.instance && this.projection.mount(e), this.parent && this.isVariantNode && !this.isControllingVariants && (this.removeFromVariantTree = this.parent.addVariantChild(this)), this.values.forEach((e, t) => this.bindToMotionValue(t, e)), "never" === this.reducedMotionConfig ? this.shouldReduceMotion = !1 : "always" === this.reducedMotionConfig ? this.shouldReduceMotion = !0 : (x.hasReducedMotionListener.current || (0, f.initPrefersReducedMotion)(), this.shouldReduceMotion = x.prefersReducedMotion.current), this.parent ? .addChild(this), this.update(this.props, this.presenceContext)
        }
        unmount() {
            for (let e in this.projection && this.projection.unmount(), (0, V.cancelFrame)(this.notifyUpdate), (0, V.cancelFrame)(this.render), this.valueSubscriptions.forEach(e => e()), this.valueSubscriptions.clear(), this.removeFromVariantTree && this.removeFromVariantTree(), this.parent ? .removeChild(this), this.events) this.events[e].clear();
            for (let e in this.features) {
                let t = this.features[e];
                t && (t.unmount(), t.isMounted = !1)
            }
            this.current = null
        }
        addChild(e) {
            this.children.add(e), this.enteringChildren ? ? (this.enteringChildren = new Set), this.enteringChildren.add(e)
        }
        removeChild(e) {
            this.children.delete(e), this.enteringChildren && this.enteringChildren.delete(e)
        }
        bindToMotionValue(e, t) {
            let r;
            this.valueSubscriptions.has(e) && this.valueSubscriptions.get(e)();
            let s = u.transformProps.has(e);
            s && this.onBindTransform && this.onBindTransform();
            let i = t.on("change", t => {
                this.latestValues[e] = t, this.props.onUpdate && V.frame.preRender(this.notifyUpdate), s && this.projection && (this.projection.isTransformDirty = !0), this.scheduleRender()
            });
            "u" > typeof window && window.MotionCheckAppearSync && (r = window.MotionCheckAppearSync(this, e, t)), this.valueSubscriptions.set(e, () => {
                i(), r && r(), t.owner && t.stop()
            })
        }
        sortNodePosition(e) {
            return this.current && this.sortInstanceNodePosition && this.type === e.type ? this.sortInstanceNodePosition(this.current, e.current) : 0
        }
        updateFeatures() {
            let e = "animation";
            for (e in M) {
                let t = M[e];
                if (!t) continue;
                let {
                    isEnabled: r,
                    Feature: s
                } = t;
                if (!this.features[e] && s && r(this.props) && (this.features[e] = new s(this)), this.features[e]) {
                    let t = this.features[e];
                    t.isMounted ? t.update() : (t.mount(), t.isMounted = !0)
                }
            }
        }
        triggerBuild() {
            this.build(this.renderState, this.latestValues, this.props)
        }
        measureViewportBox() {
            return this.current ? this.measureInstanceViewportBox(this.current, this.props) : (0, h.createBox)()
        }
        getStaticValue(e) {
            return this.latestValues[e]
        }
        setStaticValue(e, t) {
            this.latestValues[e] = t
        }
        update(e, t) {
            (e.transformTemplate || this.props.transformTemplate) && this.scheduleRender(), this.prevProps = this.props, this.props = e, this.prevPresenceContext = this.presenceContext, this.presenceContext = t;
            for (let t = 0; t < b.length; t++) {
                let r = b[t];
                this.propEventSubscriptions[r] && (this.propEventSubscriptions[r](), delete this.propEventSubscriptions[r]);
                let s = e["on" + r];
                s && (this.propEventSubscriptions[r] = this.on(r, s))
            }
            this.prevMotionValues = (0, v.updateMotionValuesFromProps)(this, this.scrapeMotionValuesFromProps(e, this.prevProps || {}, this), this.prevMotionValues), this.handleChildMotionValue && this.handleChildMotionValue()
        }
        getProps() {
            return this.props
        }
        getVariant(e) {
            return this.props.variants ? this.props.variants[e] : void 0
        }
        getDefaultTransition() {
            return this.props.transition
        }
        getTransformPagePoint() {
            return this.props.transformPagePoint
        }
        getClosestVariantNode() {
            return this.isVariantNode ? this : this.parent ? this.parent.getClosestVariantNode() : void 0
        }
        addVariantChild(e) {
            let t = this.getClosestVariantNode();
            if (t) return t.variantChildren && t.variantChildren.add(e), () => t.variantChildren.delete(e)
        }
        addValue(e, t) {
            let r = this.values.get(e);
            t !== r && (r && this.removeValue(e), this.bindToMotionValue(e, t), this.values.set(e, t), this.latestValues[e] = t.get())
        }
        removeValue(e) {
            this.values.delete(e);
            let t = this.valueSubscriptions.get(e);
            t && (t(), this.valueSubscriptions.delete(e)), delete this.latestValues[e], this.removeValueFromRenderState(e, this.renderState)
        }
        hasValue(e) {
            return this.values.has(e)
        }
        getValue(e, t) {
            if (this.props.values && this.props.values[e]) return this.props.values[e];
            let r = this.values.get(e);
            return void 0 === r && void 0 !== t && (r = (0, a.motionValue)(null === t ? void 0 : t, {
                owner: this
            }), this.addValue(e, r)), r
        }
        readValue(e, s) {
            let i = void 0 === this.latestValues[e] && this.current ? this.getBaseTargetFromProps(this.props, e) ? ? this.readValueFromInstance(this.current, e, this.options) : this.latestValues[e];
            return null != i && ("string" == typeof i && ((0, t.isNumericalString)(i) || (0, r.isZeroValueString)(i)) ? i = parseFloat(i) : !(0, p.findValueType)(i) && c.complex.test(s) && (i = (0, d.getAnimatableNone)(e, s)), this.setBaseTarget(e, (0, o.isMotionValue)(i) ? i.get() : i)), (0, o.isMotionValue)(i) ? i.get() : i
        }
        setBaseTarget(e, t) {
            this.baseTarget[e] = t
        }
        getBaseTarget(e) {
            let t, {
                initial: r
            } = this.props;
            if ("string" == typeof r || "object" == typeof r) {
                let s = (0, y.resolveVariantFromProps)(this.props, r, this.presenceContext ? .custom);
                s && (t = s[e])
            }
            if (r && void 0 !== t) return t;
            let s = this.getBaseTargetFromProps(this.props, e);
            return void 0 === s || (0, o.isMotionValue)(s) ? void 0 !== this.initialValues[e] && void 0 === t ? void 0 : this.baseTarget[e] : s
        }
        on(e, t) {
            return this.events[e] || (this.events[e] = new s.SubscriptionManager), this.events[e].add(t)
        }
        notify(e, ...t) {
            this.events[e] && this.events[e].notify(...t)
        }
        scheduleRenderMicrotask() {
            i.microtask.render(this.render)
        }
    }
    e.s(["VisualElement", () => w, "getFeatureDefinitions", () => S, "setFeatureDefinitions", () => C])
}, 21273, 57914, e => {
    "use strict";
    var t = e.i(21206);
    let r = {
            animation: ["animate", "variants", "whileHover", "whileTap", "exit", "whileInView", "whileFocus", "whileDrag"],
            exit: ["exit"],
            drag: ["drag", "dragControls"],
            focus: ["whileFocus"],
            hover: ["whileHover", "onHoverStart", "onHoverEnd"],
            tap: ["whileTap", "onTap", "onTapStart", "onTapCancel"],
            pan: ["onPan", "onPanStart", "onPanSessionStart", "onPanEnd"],
            inView: ["whileInView", "onViewportEnter", "onViewportLeave"],
            layout: ["layout", "layoutId"]
        },
        s = !1;

    function i() {
        return ! function() {
            if (s) return;
            let e = {};
            for (let t in r) e[t] = {
                isEnabled: e => r[t].some(t => !!e[t])
            };
            (0, t.setFeatureDefinitions)(e), s = !0
        }(), (0, t.getFeatureDefinitions)()
    }

    function n(e) {
        let r = i();
        for (let t in e) r[t] = { ...r[t],
            ...e[t]
        };
        (0, t.setFeatureDefinitions)(r)
    }
    e.s(["getInitializedFeatureDefinitions", () => i], 57914), e.s(["loadFeatures", () => n], 21273)
}, 97718, e => {
    "use strict";

    function t(e) {
        return e.replace(/([A-Z])/g, e => `-${e.toLowerCase()}`)
    }
    e.s(["camelToDash", () => t])
}, 3851, e => {
    "use strict";
    let t = "data-" + (0, e.i(97718).camelToDash)("framerAppearId");
    e.s(["optimizedAppearDataAttribute", () => t])
}, 72764, e => {
    "use strict";
    let t = e => t => "string" == typeof t && t.startsWith(e),
        r = t("--"),
        s = t("var(--"),
        i = e => !!s(e) && n.test(e.split("/*")[0].trim()),
        n = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;

    function a(e) {
        return "string" == typeof e && e.split("/*")[0].includes("var(--")
    }
    e.s(["containsCSSVariable", () => a, "isCSSVariableName", () => r, "isCSSVariableToken", () => i])
}, 12854, e => {
    "use strict";
    let t = (e, t, r) => e + (t - e) * r;
    e.s(["mixNumber", () => t])
}, 51529, 74257, e => {
    "use strict";

    function t(e) {
        return "object" == typeof e && null !== e
    }

    function r(e) {
        return t(e) && "offsetHeight" in e
    }
    e.s(["isObject", () => t], 74257), e.s(["isHTMLElement", () => r], 51529)
}, 98384, e => {
    "use strict";
    let t = (e, t) => t && "number" == typeof e ? t.transform(e) : e;
    e.s(["getValueAsType", () => t])
}, 47124, e => {
    "use strict";
    var t = e.i(98384),
        r = e.i(9743),
        s = e.i(42133),
        i = e.i(72764);
    let n = {
            x: "translateX",
            y: "translateY",
            z: "translateZ",
            transformPerspective: "perspective"
        },
        a = s.transformPropOrder.length;

    function o(e, o, l) {
        let {
            style: u,
            vars: c,
            transformOrigin: p
        } = e, d = !1, h = !1;
        for (let e in o) {
            let n = o[e];
            if (s.transformProps.has(e)) {
                d = !0;
                continue
            }
            if ((0, i.isCSSVariableName)(e)) {
                c[e] = n;
                continue
            } {
                let s = (0, t.getValueAsType)(n, r.numberValueTypes[e]);
                e.startsWith("origin") ? (h = !0, p[e] = s) : u[e] = s
            }
        }
        if (!o.transform && (d || l ? u.transform = function(e, i, o) {
                let l = "",
                    u = !0;
                for (let c = 0; c < a; c++) {
                    let a = s.transformPropOrder[c],
                        p = e[a];
                    if (void 0 === p) continue;
                    let d = !0;
                    if (!(d = "number" == typeof p ? p === +!!a.startsWith("scale") : 0 === parseFloat(p)) || o) {
                        let e = (0, t.getValueAsType)(p, r.numberValueTypes[a]);
                        if (!d) {
                            u = !1;
                            let t = n[a] || a;
                            l += `${t}(${e}) `
                        }
                        o && (i[a] = e)
                    }
                }
                return l = l.trim(), o ? l = o(i, u ? "" : l) : u && (l = "none"), l
            }(o, e.transform, l) : u.transform && (u.transform = "none")), h) {
            let {
                originX: e = "50%",
                originY: t = "50%",
                originZ: r = 0
            } = p;
            u.transformOrigin = `${e} ${t} ${r}`
        }
    }
    e.s(["buildHTMLStyles", () => o], 47124)
}, 73755, 11750, e => {
    "use strict";
    var t = e.i(47124),
        r = e.i(87036);
    let s = {
            offset: "stroke-dashoffset",
            array: "stroke-dasharray"
        },
        i = {
            offset: "strokeDashoffset",
            array: "strokeDasharray"
        },
        n = ["offsetDistance", "offsetPath", "offsetRotate", "offsetAnchor"];

    function a(e, {
        attrX: a,
        attrY: o,
        attrScale: l,
        pathLength: u,
        pathSpacing: c = 1,
        pathOffset: p = 0,
        ...d
    }, h, f, m) {
        if ((0, t.buildHTMLStyles)(e, d, f), h) {
            e.style.viewBox && (e.attrs.viewBox = e.style.viewBox);
            return
        }
        e.attrs = e.style, e.style = {};
        let {
            attrs: g,
            style: v
        } = e;
        for (let e of (g.transform && (v.transform = g.transform, delete g.transform), (v.transform || g.transformOrigin) && (v.transformOrigin = g.transformOrigin ? ? "50% 50%", delete g.transformOrigin), v.transform && (v.transformBox = m ? .transformBox ? ? "fill-box", delete g.transformBox), n)) void 0 !== g[e] && (v[e] = g[e], delete g[e]);
        void 0 !== a && (g.x = a), void 0 !== o && (g.y = o), void 0 !== l && (g.scale = l), void 0 !== u && function(e, t, n = 1, a = 0, o = !0) {
            e.pathLength = 1;
            let l = o ? s : i;
            e[l.offset] = r.px.transform(-a);
            let u = r.px.transform(t),
                c = r.px.transform(n);
            e[l.array] = `${u} ${c}`
        }(g, u, c, p, !1)
    }
    e.s(["buildSVGAttrs", () => a], 73755);
    let o = e => "string" == typeof e && "svg" === e.toLowerCase();
    e.s(["isSVGTag", () => o], 11750)
}, 24537, e => {
    "use strict";
    var t = e.i(87036);

    function r(e, t) {
        return t.max === t.min ? 0 : e / (t.max - t.min) * 100
    }
    let s = {
        correct: (e, s) => {
            if (!s.target) return e;
            if ("string" == typeof e)
                if (!t.px.test(e)) return e;
                else e = parseFloat(e);
            let i = r(e, s.target.x),
                n = r(e, s.target.y);
            return `${i}% ${n}%`
        }
    };
    e.s(["correctBorderRadius", () => s])
}, 60299, 27044, e => {
    "use strict";
    var t = e.i(42133);
    e.i(72764);
    var r = e.i(24537),
        s = e.i(52305),
        i = e.i(12854);
    let n = {
        borderRadius: { ...r.correctBorderRadius,
            applyTo: ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomLeftRadius", "borderBottomRightRadius"]
        },
        borderTopLeftRadius: r.correctBorderRadius,
        borderTopRightRadius: r.correctBorderRadius,
        borderBottomLeftRadius: r.correctBorderRadius,
        borderBottomRightRadius: r.correctBorderRadius,
        boxShadow: {
            correct: (e, {
                treeScale: t,
                projectionDelta: r
            }) => {
                let n = s.complex.parse(e);
                if (n.length > 5) return e;
                let a = s.complex.createTransformer(e),
                    o = +("number" != typeof n[0]),
                    l = r.x.scale * t.x,
                    u = r.y.scale * t.y;
                n[0 + o] /= l, n[1 + o] /= u;
                let c = (0, i.mixNumber)(l, u, .5);
                return "number" == typeof n[2 + o] && (n[2 + o] /= c), "number" == typeof n[3 + o] && (n[3 + o] /= c), a(n)
            }
        }
    };

    function a(e, {
        layout: r,
        layoutId: s
    }) {
        return t.transformProps.has(e) || e.startsWith("origin") || (r || void 0 !== s) && (!!n[e] || "opacity" === e)
    }
    e.s(["scaleCorrectors", () => n], 27044), e.s(["isForcedMotionValue", () => a], 60299)
}, 72618, e => {
    "use strict";
    var t = e.i(21678),
        r = e.i(60299);

    function s(e, s, i) {
        let n = e.style,
            a = s ? .style,
            o = {};
        if (!n) return o;
        for (let s in n)((0, t.isMotionValue)(n[s]) || a && (0, t.isMotionValue)(a[s]) || (0, r.isForcedMotionValue)(s, e) || i ? .getValue(s) ? .liveStyle !== void 0) && (o[s] = n[s]);
        return o
    }
    e.s(["scrapeMotionValuesFromProps", () => s])
}, 9251, e => {
    "use strict";
    var t = e.i(21678),
        r = e.i(42133),
        s = e.i(72618);

    function i(e, i, n) {
        let a = (0, s.scrapeMotionValuesFromProps)(e, i, n);
        for (let s in e)((0, t.isMotionValue)(e[s]) || (0, t.isMotionValue)(i[s])) && (a[-1 !== r.transformPropOrder.indexOf(s) ? "attr" + s.charAt(0).toUpperCase() + s.substring(1) : s] = e[s]);
        return a
    }
    e.s(["scrapeMotionValuesFromProps", () => i])
}, 5536, e => {
    "use strict";
    let t = ["animate", "circle", "defs", "desc", "ellipse", "g", "image", "line", "filter", "marker", "mask", "metadata", "path", "pattern", "polygon", "polyline", "rect", "stop", "switch", "symbol", "svg", "text", "tspan", "use", "view"];

    function r(e) {
        if ("string" != typeof e || e.includes("-"));
        else if (t.indexOf(e) > -1 || /[A-Z]/u.test(e)) return !0;
        return !1
    }
    e.s(["isSVGComponent", () => r], 5536)
}, 78150, e => {
    "use strict";
    let t = (0, e.i(80630).createContext)({});
    e.s(["LayoutGroupContext", () => t])
}, 42255, e => {
    "use strict";
    let t = (0, e.i(80630).createContext)({
        transformPagePoint: e => e,
        isStatic: !1,
        reducedMotion: "never"
    });
    e.s(["MotionConfigContext", () => t])
}, 39534, e => {
    "use strict";
    let t = (0, e.i(80630).createContext)({});
    e.s(["MotionContext", () => t])
}, 98590, e => {
    "use strict";
    var t = e.i(80630),
        r = e.i(39534),
        s = e.i(30448),
        i = e.i(11506);

    function n(e) {
        let {
            initial: n,
            animate: o
        } = function(e, t) {
            if ((0, s.isControllingVariants)(e)) {
                let {
                    initial: t,
                    animate: r
                } = e;
                return {
                    initial: !1 === t || (0, i.isVariantLabel)(t) ? t : void 0,
                    animate: (0, i.isVariantLabel)(r) ? r : void 0
                }
            }
            return !1 !== e.inherit ? t : {}
        }(e, (0, t.useContext)(r.MotionContext));
        return (0, t.useMemo)(() => ({
            initial: n,
            animate: o
        }), [a(n), a(o)])
    }

    function a(e) {
        return Array.isArray(e) ? e.join(" ") : e
    }
    e.s(["useCreateMotionContext", () => n], 98590)
}, 76653, 37327, e => {
    "use strict";
    var t = e.i(21678),
        r = e.i(60299),
        s = e.i(47124),
        i = e.i(80630);
    let n = () => ({
        style: {},
        transform: {},
        transformOrigin: {},
        vars: {}
    });

    function a(e, s, i) {
        for (let n in s)(0, t.isMotionValue)(s[n]) || (0, r.isForcedMotionValue)(n, i) || (e[n] = s[n])
    }

    function o(e, t) {
        let r, o, l = {},
            u = (r = e.style || {}, a(o = {}, r, e), Object.assign(o, function({
                transformTemplate: e
            }, t) {
                return (0, i.useMemo)(() => {
                    let r = n();
                    return (0, s.buildHTMLStyles)(r, t, e), Object.assign({}, r.vars, r.style)
                }, [t])
            }(e, t)), o);
        return e.drag && !1 !== e.dragListener && (l.draggable = !1, u.userSelect = u.WebkitUserSelect = u.WebkitTouchCallout = "none", u.touchAction = !0 === e.drag ? "none" : `pan-${"x"===e.drag?"y":"x"}`), void 0 === e.tabIndex && (e.onTap || e.onTapStart || e.whileTap) && (l.tabIndex = 0), l.style = u, l
    }
    e.s(["createHtmlRenderState", () => n], 37327), e.s(["copyRawValuesOnly", () => a, "useHTMLProps", () => o], 76653)
}, 96913, 44378, 95887, e => {
    "use strict";
    var t, r = e.i(73755),
        s = e.i(11750),
        i = e.i(80630),
        n = e.i(76653),
        a = e.i(37327);
    let o = () => ({ ...(0, a.createHtmlRenderState)(),
        attrs: {}
    });

    function l(e, t, a, l) {
        let u = (0, i.useMemo)(() => {
            let i = o();
            return (0, r.buildSVGAttrs)(i, t, (0, s.isSVGTag)(l), e.transformTemplate, e.style), { ...i.attrs,
                style: { ...i.style
                }
            }
        }, [t]);
        if (e.style) {
            let t = {};
            (0, n.copyRawValuesOnly)(t, e.style, e), u.style = { ...t,
                ...u.style
            }
        }
        return u
    }
    e.s(["createSvgRenderState", () => o], 44378), e.s(["useSVGProps", () => l], 96913);
    let u = new Set(["animate", "exit", "variants", "initial", "style", "values", "variants", "transition", "transformTemplate", "custom", "inherit", "onBeforeLayoutMeasure", "onAnimationStart", "onAnimationComplete", "onUpdate", "onDragStart", "onDrag", "onDragEnd", "onMeasureDragConstraints", "onDirectionLock", "onDragTransitionEnd", "_dragX", "_dragY", "onHoverStart", "onHoverEnd", "onViewportEnter", "onViewportLeave", "globalTapTarget", "ignoreStrict", "viewport"]);

    function c(e) {
        return e.startsWith("while") || e.startsWith("drag") && "draggable" !== e || e.startsWith("layout") || e.startsWith("onTap") || e.startsWith("onPan") || e.startsWith("onLayout") || u.has(e)
    }
    let p = e => !c(e);
    try {
        t = (() => {
            let e = Error("Cannot find module '@emotion/is-prop-valid'");
            throw e.code = "MODULE_NOT_FOUND", e
        })().default, "function" == typeof t && (p = e => e.startsWith("on") ? !c(e) : t(e))
    } catch {}

    function d(e, t, r) {
        let s = {};
        for (let i in e)("values" !== i || "object" != typeof e.values) && (p(i) || !0 === r && c(i) || !t && !c(i) || e.draggable && i.startsWith("onDrag")) && (s[i] = e[i]);
        return s
    }
    e.s(["filterProps", () => d], 95887)
}, 80091, e => {
    "use strict";
    var t = e.i(21678),
        r = e.i(80630),
        s = e.i(76653),
        i = e.i(96913),
        n = e.i(95887),
        a = e.i(5536);

    function o(e, l, u, {
        latestValues: c
    }, p, d = !1, h) {
        let f = (h ? ? (0, a.isSVGComponent)(e) ? i.useSVGProps : s.useHTMLProps)(l, c, p, e),
            m = (0, n.filterProps)(l, "string" == typeof e, d),
            g = e !== r.Fragment ? { ...m,
                ...f,
                ref: u
            } : {},
            {
                children: v
            } = l,
            y = (0, r.useMemo)(() => (0, t.isMotionValue)(v) ? v.get() : v, [v]);
        return (0, r.createElement)(e, { ...g,
            children: y
        })
    }
    e.s(["useRender", () => o])
}, 68790, 43314, e => {
    "use strict";
    var t = e.i(72618);
    e.s(["scrapeHTMLMotionValuesFromProps", () => t.scrapeMotionValuesFromProps], 68790);
    var r = e.i(21678);

    function s(e) {
        return (0, r.isMotionValue)(e) ? e.get() : e
    }
    e.s(["resolveMotionValue", () => s], 43314)
}, 53260, e => {
    "use strict";
    let t = (0, e.i(80630).createContext)(null);
    e.s(["PresenceContext", () => t])
}, 55039, e => {
    "use strict";
    var t = e.i(80630);

    function r(e) {
        let r = (0, t.useRef)(null);
        return null === r.current && (r.current = e()), r.current
    }
    e.s(["useConstant", () => r])
}, 46096, 83534, e => {
    "use strict";
    var t = e.i(68790),
        r = e.i(43314),
        s = e.i(30448),
        i = e.i(17861),
        n = e.i(24785),
        a = e.i(80630),
        o = e.i(39534),
        l = e.i(53260),
        u = e.i(55039);
    let c = e => (t, c) => {
        let p = (0, a.useContext)(o.MotionContext),
            d = (0, a.useContext)(l.PresenceContext),
            h = () => (function({
                scrapeMotionValuesFromProps: e,
                createRenderState: t
            }, a, o, l) {
                return {
                    latestValues: function(e, t, a, o) {
                        let l = {},
                            u = o(e, {});
                        for (let e in u) l[e] = (0, r.resolveMotionValue)(u[e]);
                        let {
                            initial: c,
                            animate: p
                        } = e, d = (0, s.isControllingVariants)(e), h = (0, s.isVariantNode)(e);
                        t && h && !d && !1 !== e.inherit && (void 0 === c && (c = t.initial), void 0 === p && (p = t.animate));
                        let f = !!a && !1 === a.initial,
                            m = (f = f || !1 === c) ? p : c;
                        if (m && "boolean" != typeof m && !(0, i.isAnimationControls)(m)) {
                            let t = Array.isArray(m) ? m : [m];
                            for (let r = 0; r < t.length; r++) {
                                let s = (0, n.resolveVariantFromProps)(e, t[r]);
                                if (s) {
                                    let {
                                        transitionEnd: e,
                                        transition: t,
                                        ...r
                                    } = s;
                                    for (let e in r) {
                                        let t = r[e];
                                        if (Array.isArray(t)) {
                                            let e = f ? t.length - 1 : 0;
                                            t = t[e]
                                        }
                                        null !== t && (l[e] = t)
                                    }
                                    for (let t in e) l[t] = e[t]
                                }
                            }
                        }
                        return l
                    }(a, o, l, e),
                    renderState: t()
                }
            })(e, t, p, d);
        return c ? h() : (0, u.useConstant)(h)
    };
    e.s(["makeUseVisualState", () => c], 83534);
    var p = e.i(37327);
    let d = c({
        scrapeMotionValuesFromProps: t.scrapeHTMLMotionValuesFromProps,
        createRenderState: p.createHtmlRenderState
    });
    e.s(["useHTMLVisualState", () => d], 46096)
}, 84408, e => {
    "use strict";
    var t = e.i(9251),
        t = t,
        r = e.i(83534),
        s = e.i(44378);
    let i = (0, r.makeUseVisualState)({
        scrapeMotionValuesFromProps: t.scrapeMotionValuesFromProps,
        createRenderState: s.createSvgRenderState
    });
    e.s(["useSVGVisualState", () => i], 84408)
}, 11907, e => {
    "use strict";
    let t = "u" > typeof window;
    e.s(["isBrowser", () => t])
}, 37723, 74491, e => {
    "use strict";
    let t = Symbol.for("motionComponentSymbol");
    e.s(["motionComponentSymbol", () => t], 37723);
    var r = e.i(80630);

    function s(e, t, s) {
        let i = (0, r.useRef)(s);
        (0, r.useInsertionEffect)(() => {
            i.current = s
        });
        let n = (0, r.useRef)(null);
        return (0, r.useCallback)(r => {
            r && e.onMount ? .(r), t && (r ? t.mount(r) : t.unmount());
            let s = i.current;
            if ("function" == typeof s)
                if (r) {
                    let e = s(r);
                    "function" == typeof e && (n.current = e)
                } else n.current ? (n.current(), n.current = null) : s(r);
            else s && (s.current = r)
        }, [t])
    }
    e.s(["useMotionRef", () => s], 74491)
}, 61809, 44320, e => {
    "use strict";
    let t = (0, e.i(80630).createContext)({});

    function r(e) {
        return e && "object" == typeof e && Object.prototype.hasOwnProperty.call(e, "current")
    }
    e.s(["SwitchLayoutGroupContext", () => t], 61809), e.s(["isRefObject", () => r], 44320)
}, 97824, e => {
    "use strict";
    var t = e.i(80630);
    let r = e.i(11907).isBrowser ? t.useLayoutEffect : t.useEffect;
    e.s(["useIsomorphicLayoutEffect", () => r])
}, 29138, e => {
    "use strict";
    e.i(44548);
    var t = e.i(11075),
        r = e.i(80630),
        s = e.i(78150),
        i = e.i(53884),
        n = e.i(42255),
        a = e.i(39534),
        o = e.i(98590),
        l = e.i(80091),
        u = e.i(5536),
        c = e.i(46096),
        p = e.i(84408),
        d = e.i(11907),
        h = e.i(57914),
        f = e.i(21273),
        m = e.i(37723),
        g = e.i(74491),
        v = e.i(3851),
        y = e.i(53260),
        x = e.i(61809),
        V = e.i(44320),
        b = e.i(97824);

    function M(e, {
        forwardMotionProps: C = !1,
        type: S
    } = {}, w, T) {
        w && (0, f.loadFeatures)(w);
        let P = S ? "svg" === S : (0, u.isSVGComponent)(e),
            R = P ? p.useSVGVisualState : c.useHTMLVisualState;

        function F(u, c) {
            let p, f = { ...(0, r.useContext)(n.MotionConfigContext),
                    ...u,
                    layoutId: function({
                        layoutId: e
                    }) {
                        let t = (0, r.useContext)(s.LayoutGroupContext).id;
                        return t && void 0 !== e ? t + "-" + e : e
                    }(u)
                },
                {
                    isStatic: m
                } = f,
                M = (0, o.useCreateMotionContext)(u),
                S = R(u, m);
            if (!m && d.isBrowser) {
                (0, r.useContext)(i.LazyContext).strict;
                let t = function(e) {
                    let {
                        drag: t,
                        layout: r
                    } = (0, h.getInitializedFeatureDefinitions)();
                    if (!t && !r) return {};
                    let s = { ...t,
                        ...r
                    };
                    return {
                        MeasureLayout: t ? .isEnabled(e) || r ? .isEnabled(e) ? s.MeasureLayout : void 0,
                        ProjectionNode: s.ProjectionNode
                    }
                }(f);
                p = t.MeasureLayout, M.visualElement = function(e, t, s, o, l, u) {
                    let {
                        visualElement: c
                    } = (0, r.useContext)(a.MotionContext), p = (0, r.useContext)(i.LazyContext), d = (0, r.useContext)(y.PresenceContext), h = (0, r.useContext)(n.MotionConfigContext).reducedMotion, f = (0, r.useRef)(null);
                    o = o || p.renderer, !f.current && o && (f.current = o(e, {
                        visualState: t,
                        parent: c,
                        props: s,
                        presenceContext: d,
                        blockInitialAnimation: !!d && !1 === d.initial,
                        reducedMotionConfig: h,
                        isSVG: u
                    }));
                    let m = f.current,
                        g = (0, r.useContext)(x.SwitchLayoutGroupContext);
                    m && !m.projection && l && ("html" === m.type || "svg" === m.type) && function(e, t, r, s) {
                        let {
                            layoutId: i,
                            layout: n,
                            drag: a,
                            dragConstraints: o,
                            layoutScroll: l,
                            layoutRoot: u,
                            layoutCrossfade: c
                        } = t;
                        e.projection = new r(e.latestValues, t["data-framer-portal-id"] ? void 0 : function e(t) {
                            if (t) return !1 !== t.options.allowProjection ? t.projection : e(t.parent)
                        }(e.parent)), e.projection.setOptions({
                            layoutId: i,
                            layout: n,
                            alwaysMeasureLayout: !!a || o && (0, V.isRefObject)(o),
                            visualElement: e,
                            animationType: "string" == typeof n ? n : "both",
                            initialPromotionConfig: s,
                            crossfade: c,
                            layoutScroll: l,
                            layoutRoot: u
                        })
                    }(f.current, s, l, g);
                    let M = (0, r.useRef)(!1);
                    (0, r.useInsertionEffect)(() => {
                        m && M.current && m.update(s, d)
                    });
                    let C = s[v.optimizedAppearDataAttribute],
                        S = (0, r.useRef)(!!C && !window.MotionHandoffIsComplete ? .(C) && window.MotionHasOptimisedAnimation ? .(C));
                    return (0, b.useIsomorphicLayoutEffect)(() => {
                        m && (M.current = !0, window.MotionIsMounted = !0, m.updateFeatures(), m.scheduleRenderMicrotask(), S.current && m.animationState && m.animationState.animateChanges())
                    }), (0, r.useEffect)(() => {
                        m && (!S.current && m.animationState && m.animationState.animateChanges(), S.current && (queueMicrotask(() => {
                            window.MotionHandoffMarkAsComplete ? .(C)
                        }), S.current = !1), m.enteringChildren = void 0)
                    }), m
                }(e, S, f, T, t.ProjectionNode, P)
            }
            return (0, t.jsxs)(a.MotionContext.Provider, {
                value: M,
                children: [p && M.visualElement ? (0, t.jsx)(p, {
                    visualElement: M.visualElement,
                    ...f
                }) : null, (0, l.useRender)(e, u, (0, g.useMotionRef)(S, M.visualElement, c), S, m, C, P)]
            })
        }
        F.displayName = `motion.${"string"==typeof e?e:`create(${e.displayName??e.name??""})`}`;
        let A = (0, r.forwardRef)(F);
        return A[m.motionComponentSymbol] = e, A
    }

    function C(e, t) {
        if ("u" < typeof Proxy) return M;
        let r = new Map,
            s = (r, s) => M(r, s, e, t);
        return new Proxy((e, t) => s(e, t), {
            get: (i, n) => "create" === n ? s : (r.has(n) || r.set(n, M(n, void 0, e, t)), r.get(n))
        })
    }
    e.s(["createMotionProxy", () => C], 29138)
}]);