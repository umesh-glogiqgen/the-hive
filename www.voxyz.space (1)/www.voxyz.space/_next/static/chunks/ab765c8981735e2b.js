(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 89599, 10666, t => {
    "use strict";
    var e = t.i(82701),
        i = t.i(33235),
        s = t.i(79735),
        o = t.i(59058);

    function r(t) {
        return [t("x"), t("y")]
    }
    var n = t.i(14196),
        a = t.i(6428),
        l = t.i(71865),
        h = t.i(57849),
        u = t.i(12854),
        c = t.i(77725),
        m = t.i(33245),
        d = t.i(22842),
        p = t.i(87036);

    function g(t) {
        return t.max - t.min
    }

    function f(t, e, i, s = .5) {
        t.origin = s, t.originPoint = (0, u.mixNumber)(e.min, e.max, t.origin), t.scale = g(i) / g(e), t.translate = (0, u.mixNumber)(i.min, i.max, t.origin) - t.originPoint, (t.scale >= .9999 && t.scale <= 1.0001 || isNaN(t.scale)) && (t.scale = 1), (t.translate >= -.01 && t.translate <= .01 || isNaN(t.translate)) && (t.translate = 0)
    }

    function v(t, e, i, s) {
        f(t.x, e.x, i.x, s ? s.originX : void 0), f(t.y, e.y, i.y, s ? s.originY : void 0)
    }

    function y(t, e, i) {
        t.min = i.min + e.min, t.max = t.min + g(e)
    }

    function x(t, e, i) {
        t.min = e.min - i.min, t.max = t.min + g(e)
    }

    function P(t, e, i) {
        x(t.x, e.x, i.x), x(t.y, e.y, i.y)
    }
    var D = t.i(94058),
        T = t.i(11558);

    function E(t, e, i, s) {
        return (0, m.addDomEvent)(t, e, (0, T.addPointerInfo)(i), s)
    }
    let S = ({
        current: t
    }) => t ? t.ownerDocument.defaultView : null;
    var w = t.i(44320),
        A = t.i(88402),
        B = t.i(98091),
        R = t.i(9939);
    let j = (t, e) => Math.abs(t - e),
        L = new Set(["auto", "scroll"]);
    class V {
        constructor(t, e, {
            transformPagePoint: i,
            contextWindow: s = window,
            dragSnapToOrigin: r = !1,
            distanceThreshold: n = 3,
            element: a
        } = {}) {
            if (this.startEvent = null, this.lastMoveEvent = null, this.lastMoveEventInfo = null, this.handlers = {}, this.contextWindow = window, this.scrollPositions = new Map, this.removeScrollListeners = null, this.onElementScroll = t => {
                    this.handleScroll(t.target)
                }, this.onWindowScroll = () => {
                    this.handleScroll(window)
                }, this.updatePoint = () => {
                    var t, e;
                    if (!(this.lastMoveEvent && this.lastMoveEventInfo)) return;
                    let i = b(this.lastMoveEventInfo, this.history),
                        s = null !== this.startEvent,
                        r = (t = i.offset, e = {
                            x: 0,
                            y: 0
                        }, Math.sqrt(j(t.x, e.x) ** 2 + j(t.y, e.y) ** 2) >= this.distanceThreshold);
                    if (!s && !r) return;
                    let {
                        point: n
                    } = i, {
                        timestamp: a
                    } = o.frameData;
                    this.history.push({ ...n,
                        timestamp: a
                    });
                    let {
                        onStart: l,
                        onMove: h
                    } = this.handlers;
                    s || (l && l(this.lastMoveEvent, i), this.startEvent = this.lastMoveEvent), h && h(this.lastMoveEvent, i)
                }, this.handlePointerMove = (t, e) => {
                    this.lastMoveEvent = t, this.lastMoveEventInfo = M(e, this.transformPagePoint), o.frame.update(this.updatePoint, !0)
                }, this.handlePointerUp = (t, e) => {
                    this.end();
                    let {
                        onEnd: i,
                        onSessionEnd: s,
                        resumeAnimation: o
                    } = this.handlers;
                    if ((this.dragSnapToOrigin || !this.startEvent) && o && o(), !(this.lastMoveEvent && this.lastMoveEventInfo)) return;
                    let r = b("pointercancel" === t.type ? this.lastMoveEventInfo : M(e, this.transformPagePoint), this.history);
                    this.startEvent && i && i(t, r), s && s(t, r)
                }, !(0, A.isPrimaryPointer)(t)) return;
            this.dragSnapToOrigin = r, this.handlers = e, this.transformPagePoint = i, this.distanceThreshold = n, this.contextWindow = s || window;
            const l = M((0, T.extractEventInfo)(t), this.transformPagePoint),
                {
                    point: h
                } = l,
                {
                    timestamp: u
                } = o.frameData;
            this.history = [{ ...h,
                timestamp: u
            }];
            const {
                onSessionStart: c
            } = e;
            c && c(t, b(l, this.history)), this.removeListeners = (0, B.pipe)(E(this.contextWindow, "pointermove", this.handlePointerMove), E(this.contextWindow, "pointerup", this.handlePointerUp), E(this.contextWindow, "pointercancel", this.handlePointerUp)), a && this.startScrollTracking(a)
        }
        startScrollTracking(t) {
            let e = t.parentElement;
            for (; e;) {
                let t = getComputedStyle(e);
                (L.has(t.overflowX) || L.has(t.overflowY)) && this.scrollPositions.set(e, {
                    x: e.scrollLeft,
                    y: e.scrollTop
                }), e = e.parentElement
            }
            this.scrollPositions.set(window, {
                x: window.scrollX,
                y: window.scrollY
            }), window.addEventListener("scroll", this.onElementScroll, {
                capture: !0,
                passive: !0
            }), window.addEventListener("scroll", this.onWindowScroll, {
                passive: !0
            }), this.removeScrollListeners = () => {
                window.removeEventListener("scroll", this.onElementScroll, {
                    capture: !0
                }), window.removeEventListener("scroll", this.onWindowScroll)
            }
        }
        handleScroll(t) {
            let e = this.scrollPositions.get(t);
            if (!e) return;
            let i = t === window,
                s = i ? {
                    x: window.scrollX,
                    y: window.scrollY
                } : {
                    x: t.scrollLeft,
                    y: t.scrollTop
                },
                r = {
                    x: s.x - e.x,
                    y: s.y - e.y
                };
            (0 !== r.x || 0 !== r.y) && (i ? this.lastMoveEventInfo && (this.lastMoveEventInfo.point.x += r.x, this.lastMoveEventInfo.point.y += r.y) : this.history.length > 0 && (this.history[0].x -= r.x, this.history[0].y -= r.y), this.scrollPositions.set(t, s), o.frame.update(this.updatePoint, !0))
        }
        updateHandlers(t) {
            this.handlers = t
        }
        end() {
            this.removeListeners && this.removeListeners(), this.removeScrollListeners && this.removeScrollListeners(), this.scrollPositions.clear(), (0, o.cancelFrame)(this.updatePoint)
        }
    }

    function M(t, e) {
        return e ? {
            point: e(t.point)
        } : t
    }

    function C(t, e) {
        return {
            x: t.x - e.x,
            y: t.y - e.y
        }
    }

    function b({
        point: t
    }, e) {
        return {
            point: t,
            delta: C(t, k(e)),
            offset: C(t, e[0]),
            velocity: function(t, e) {
                if (t.length < 2) return {
                    x: 0,
                    y: 0
                };
                let i = t.length - 1,
                    s = null,
                    o = k(t);
                for (; i >= 0 && (s = t[i], !(o.timestamp - s.timestamp > (0, R.secondsToMilliseconds)(.1)));) i--;
                if (!s) return {
                    x: 0,
                    y: 0
                };
                let r = (0, R.millisecondsToSeconds)(o.timestamp - s.timestamp);
                if (0 === r) return {
                    x: 0,
                    y: 0
                };
                let n = {
                    x: (o.x - s.x) / r,
                    y: (o.y - s.y) / r
                };
                return n.x === 1 / 0 && (n.x = 0), n.y === 1 / 0 && (n.y = 0), n
            }(e, .1)
        }
    }

    function k(t) {
        return t[t.length - 1]
    }
    var U = t.i(24787),
        F = t.i(41663);

    function I(t, e, i) {
        return {
            min: void 0 !== e ? t.min + e : void 0,
            max: void 0 !== i ? t.max + i - (t.max - t.min) : void 0
        }
    }

    function O(t, e) {
        let i = e.min - t.min,
            s = e.max - t.max;
        return e.max - e.min < t.max - t.min && ([i, s] = [s, i]), {
            min: i,
            max: s
        }
    }

    function N(t, e, i) {
        return {
            min: W(t, e),
            max: W(t, i)
        }
    }

    function W(t, e) {
        return "number" == typeof t ? t : t[e] || 0
    }
    let $ = new WeakMap;
    class z {
        constructor(t) {
            this.openDragLock = null, this.isDragging = !1, this.currentDirection = null, this.originPoint = {
                x: 0,
                y: 0
            }, this.constraints = !1, this.hasMutatedConstraints = !1, this.elastic = (0, s.createBox)(), this.latestPointerEvent = null, this.latestPanInfo = null, this.visualElement = t
        }
        start(t, {
            snapToCursor: e = !1,
            distanceThreshold: i
        } = {}) {
            let {
                presenceContext: s
            } = this.visualElement;
            if (s && !1 === s.isPresent) return;
            let n = t => {
                    e ? (this.stopAnimation(), this.snapToCursor((0, T.extractEventInfo)(t).point)) : this.pauseAnimation()
                },
                a = (t, e) => {
                    this.stopAnimation();
                    let {
                        drag: i,
                        dragPropagation: s,
                        onDragStart: n
                    } = this.getProps();
                    if (i && !s && (this.openDragLock && this.openDragLock(), this.openDragLock = function(t) {
                            if ("x" === t || "y" === t)
                                if (d.isDragging[t]) return null;
                                else return d.isDragging[t] = !0, () => {
                                    d.isDragging[t] = !1
                                };
                            return d.isDragging.x || d.isDragging.y ? null : (d.isDragging.x = d.isDragging.y = !0, () => {
                                d.isDragging.x = d.isDragging.y = !1
                            })
                        }(i), !this.openDragLock)) return;
                    this.latestPointerEvent = t, this.latestPanInfo = e, this.isDragging = !0, this.currentDirection = null, this.resolveConstraints(), this.visualElement.projection && (this.visualElement.projection.isAnimationBlocked = !0, this.visualElement.projection.target = void 0), r(t => {
                        let e = this.getAxisMotionValue(t).get() || 0;
                        if (p.percent.test(e)) {
                            let {
                                projection: i
                            } = this.visualElement;
                            if (i && i.layout) {
                                let s = i.layout.layoutBox[t];
                                s && (e = g(s) * (parseFloat(e) / 100))
                            }
                        }
                        this.originPoint[t] = e
                    }), n && o.frame.postRender(() => n(t, e)), (0, l.addValueToWillChange)(this.visualElement, "transform");
                    let {
                        animationState: a
                    } = this.visualElement;
                    a && a.setActive("whileDrag", !0)
                },
                h = (t, e) => {
                    this.latestPointerEvent = t, this.latestPanInfo = e;
                    let {
                        dragPropagation: i,
                        dragDirectionLock: s,
                        onDirectionLock: o,
                        onDrag: r
                    } = this.getProps();
                    if (!i && !this.openDragLock) return;
                    let {
                        offset: n
                    } = e;
                    if (s && null === this.currentDirection) {
                        this.currentDirection = function(t, e = 10) {
                            let i = null;
                            return Math.abs(t.y) > e ? i = "y" : Math.abs(t.x) > e && (i = "x"), i
                        }(n), null !== this.currentDirection && o && o(this.currentDirection);
                        return
                    }
                    this.updateAxis("x", e.point, n), this.updateAxis("y", e.point, n), this.visualElement.render(), r && r(t, e)
                },
                u = (t, e) => {
                    this.latestPointerEvent = t, this.latestPanInfo = e, this.stop(t, e), this.latestPointerEvent = null, this.latestPanInfo = null
                },
                c = () => r(t => "paused" === this.getAnimationState(t) && this.getAxisMotionValue(t).animation ? .play()),
                {
                    dragSnapToOrigin: m
                } = this.getProps();
            this.panSession = new V(t, {
                onSessionStart: n,
                onStart: a,
                onMove: h,
                onSessionEnd: u,
                resumeAnimation: c
            }, {
                transformPagePoint: this.visualElement.getTransformPagePoint(),
                dragSnapToOrigin: m,
                distanceThreshold: i,
                contextWindow: S(this.visualElement),
                element: this.visualElement.current
            })
        }
        stop(t, e) {
            let i = t || this.latestPointerEvent,
                s = e || this.latestPanInfo,
                r = this.isDragging;
            if (this.cancel(), !r || !s || !i) return;
            let {
                velocity: n
            } = s;
            this.startAnimation(n);
            let {
                onDragEnd: a
            } = this.getProps();
            a && o.frame.postRender(() => a(i, s))
        }
        cancel() {
            this.isDragging = !1;
            let {
                projection: t,
                animationState: e
            } = this.visualElement;
            t && (t.isAnimationBlocked = !1), this.panSession && this.panSession.end(), this.panSession = void 0;
            let {
                dragPropagation: i
            } = this.getProps();
            !i && this.openDragLock && (this.openDragLock(), this.openDragLock = null), e && e.setActive("whileDrag", !1)
        }
        updateAxis(t, e, i) {
            let {
                drag: s
            } = this.getProps();
            if (!i || !G(t, s, this.currentDirection)) return;
            let o = this.getAxisMotionValue(t),
                r = this.originPoint[t] + i[t];
            this.constraints && this.constraints[t] && (r = function(t, {
                min: e,
                max: i
            }, s) {
                return void 0 !== e && t < e ? t = s ? (0, u.mixNumber)(e, t, s.min) : Math.max(t, e) : void 0 !== i && t > i && (t = s ? (0, u.mixNumber)(i, t, s.max) : Math.min(t, i)), t
            }(r, this.constraints[t], this.elastic[t])), o.set(r)
        }
        resolveConstraints() {
            let {
                dragConstraints: t,
                dragElastic: e
            } = this.getProps(), i = this.visualElement.projection && !this.visualElement.projection.layout ? this.visualElement.projection.measure(!1) : this.visualElement.projection ? .layout, s = this.constraints;
            t && (0, w.isRefObject)(t) ? this.constraints || (this.constraints = this.resolveRefConstraints()) : t && i ? this.constraints = function(t, {
                top: e,
                left: i,
                bottom: s,
                right: o
            }) {
                return {
                    x: I(t.x, i, o),
                    y: I(t.y, e, s)
                }
            }(i.layoutBox, t) : this.constraints = !1, this.elastic = function(t = .35) {
                return !1 === t ? t = 0 : !0 === t && (t = .35), {
                    x: N(t, "left", "right"),
                    y: N(t, "top", "bottom")
                }
            }(e), s !== this.constraints && i && this.constraints && !this.hasMutatedConstraints && r(t => {
                var e, s;
                let o;
                !1 !== this.constraints && this.getAxisMotionValue(t) && (this.constraints[t] = (e = i.layoutBox[t], s = this.constraints[t], o = {}, void 0 !== s.min && (o.min = s.min - e.min), void 0 !== s.max && (o.max = s.max - e.min), o))
            })
        }
        resolveRefConstraints() {
            var t;
            let {
                dragConstraints: e,
                onMeasureDragConstraints: i
            } = this.getProps();
            if (!e || !(0, w.isRefObject)(e)) return !1;
            let s = e.current;
            (0, D.invariant)(null !== s, "If `dragConstraints` is set as a React ref, that ref must be passed to another component's `ref` prop.", "drag-constraints-ref");
            let {
                projection: o
            } = this.visualElement;
            if (!o || !o.layout) return !1;
            let r = (0, n.measurePageBox)(s, o.root, this.visualElement.getTransformPagePoint()),
                l = (t = o.layout.layoutBox, {
                    x: O(t.x, r.x),
                    y: O(t.y, r.y)
                });
            if (i) {
                let t = i((0, a.convertBoxToBoundingBox)(l));
                this.hasMutatedConstraints = !!t, t && (l = (0, a.convertBoundingBoxToBox)(t))
            }
            return l
        }
        startAnimation(t) {
            let {
                drag: e,
                dragMomentum: i,
                dragElastic: s,
                dragTransition: o,
                dragSnapToOrigin: n,
                onDragTransitionEnd: a
            } = this.getProps(), l = this.constraints || {};
            return Promise.all(r(r => {
                if (!G(r, e, this.currentDirection)) return;
                let a = l && l[r] || {};
                n && (a = {
                    min: 0,
                    max: 0
                });
                let h = {
                    type: "inertia",
                    velocity: i ? t[r] : 0,
                    bounceStiffness: s ? 200 : 1e6,
                    bounceDamping: s ? 40 : 1e7,
                    timeConstant: 750,
                    restDelta: 1,
                    restSpeed: 10,
                    ...o,
                    ...a
                };
                return this.startAxisValueAnimation(r, h)
            })).then(a)
        }
        startAxisValueAnimation(t, e) {
            let i = this.getAxisMotionValue(t);
            return (0, l.addValueToWillChange)(this.visualElement, t), i.start((0, h.animateMotionValue)(t, i, 0, e, this.visualElement, !1))
        }
        stopAnimation() {
            r(t => this.getAxisMotionValue(t).stop())
        }
        pauseAnimation() {
            r(t => this.getAxisMotionValue(t).animation ? .pause())
        }
        getAnimationState(t) {
            return this.getAxisMotionValue(t).animation ? .state
        }
        getAxisMotionValue(t) {
            let e = `_drag${t.toUpperCase()}`,
                i = this.visualElement.getProps();
            return i[e] || this.visualElement.getValue(t, (i.initial ? i.initial[t] : void 0) || 0)
        }
        snapToCursor(t) {
            r(e => {
                let {
                    drag: i
                } = this.getProps();
                if (!G(e, i, this.currentDirection)) return;
                let {
                    projection: s
                } = this.visualElement, o = this.getAxisMotionValue(e);
                if (s && s.layout) {
                    let {
                        min: i,
                        max: r
                    } = s.layout.layoutBox[e], n = o.get() || 0;
                    o.set(t[e] - (0, u.mixNumber)(i, r, .5) + n)
                }
            })
        }
        scalePositionWithinConstraints() {
            if (!this.visualElement.current) return;
            let {
                drag: t,
                dragConstraints: e
            } = this.getProps(), {
                projection: i
            } = this.visualElement;
            if (!(0, w.isRefObject)(e) || !i || !this.constraints) return;
            this.stopAnimation();
            let s = {
                x: 0,
                y: 0
            };
            r(t => {
                let e = this.getAxisMotionValue(t);
                if (e && !1 !== this.constraints) {
                    var i, o;
                    let r, n, a, l = e.get();
                    s[t] = (i = {
                        min: l,
                        max: l
                    }, o = this.constraints[t], r = .5, n = g(i), (a = g(o)) > n ? r = (0, U.progress)(o.min, o.max - n, i.min) : n > a && (r = (0, U.progress)(i.min, i.max - a, o.min)), (0, F.clamp)(0, 1, r))
                }
            });
            let {
                transformTemplate: o
            } = this.visualElement.getProps();
            this.visualElement.current.style.transform = o ? o({}, "") : "none", i.root && i.root.updateScroll(), i.updateLayout(), this.resolveConstraints(), r(e => {
                if (!G(e, t, null)) return;
                let i = this.getAxisMotionValue(e),
                    {
                        min: o,
                        max: r
                    } = this.constraints[e];
                i.set((0, u.mixNumber)(o, r, s[e]))
            })
        }
        addListeners() {
            if (!this.visualElement.current) return;
            $.set(this.visualElement, this);
            let t = E(this.visualElement.current, "pointerdown", t => {
                    let {
                        drag: e,
                        dragListener: i = !0
                    } = this.getProps();
                    e && i && !(0, c.isElementKeyboardAccessible)(t.target) && this.start(t)
                }),
                e = () => {
                    let {
                        dragConstraints: t
                    } = this.getProps();
                    (0, w.isRefObject)(t) && t.current && (this.constraints = this.resolveRefConstraints())
                },
                {
                    projection: i
                } = this.visualElement,
                s = i.addEventListener("measure", e);
            i && !i.layout && (i.root && i.root.updateScroll(), i.updateLayout()), o.frame.read(e);
            let n = (0, m.addDomEvent)(window, "resize", () => this.scalePositionWithinConstraints()),
                a = i.addEventListener("didUpdate", ({
                    delta: t,
                    hasLayoutChanged: e
                }) => {
                    this.isDragging && e && (r(e => {
                        let i = this.getAxisMotionValue(e);
                        i && (this.originPoint[e] += t[e].translate, i.set(i.get() + t[e].translate))
                    }), this.visualElement.render())
                });
            return () => {
                n(), t(), s(), a && a()
            }
        }
        getProps() {
            let t = this.visualElement.getProps(),
                {
                    drag: e = !1,
                    dragDirectionLock: i = !1,
                    dragPropagation: s = !1,
                    dragConstraints: o = !1,
                    dragElastic: r = .35,
                    dragMomentum: n = !0
                } = t;
            return { ...t,
                drag: e,
                dragDirectionLock: i,
                dragPropagation: s,
                dragConstraints: o,
                dragElastic: r,
                dragMomentum: n
            }
        }
    }

    function G(t, e, i) {
        return (!0 === e || e === t) && (null === i || i === t)
    }
    class H extends e.Feature {
        constructor(t) {
            super(t), this.removeGroupControls = i.noop, this.removeListeners = i.noop, this.controls = new z(t)
        }
        mount() {
            let {
                dragControls: t
            } = this.node.getProps();
            t && (this.removeGroupControls = t.subscribe(this.controls)), this.removeListeners = this.controls.addListeners() || i.noop
        }
        update() {
            let {
                dragControls: t
            } = this.node.getProps(), {
                dragControls: e
            } = this.node.prevProps || {};
            t !== e && (this.removeGroupControls(), t && (this.removeGroupControls = t.subscribe(this.controls)))
        }
        unmount() {
            this.removeGroupControls(), this.removeListeners()
        }
    }
    var X = e;
    let Y = t => (e, i) => {
        t && o.frame.postRender(() => t(e, i))
    };
    class q extends X.Feature {
        constructor() {
            super(...arguments), this.removePointerDownListener = i.noop
        }
        onPointerDown(t) {
            this.session = new V(t, this.createPanHandlers(), {
                transformPagePoint: this.node.getTransformPagePoint(),
                contextWindow: S(this.node)
            })
        }
        createPanHandlers() {
            let {
                onPanSessionStart: t,
                onPanStart: e,
                onPan: i,
                onPanEnd: s
            } = this.node.getProps();
            return {
                onSessionStart: Y(t),
                onStart: Y(e),
                onMove: i,
                onEnd: (t, e) => {
                    delete this.session, s && o.frame.postRender(() => s(t, e))
                }
            }
        }
        mount() {
            this.removePointerDownListener = E(this.node.current, "pointerdown", t => this.onPointerDown(t))
        }
        update() {
            this.session && this.session.updateHandlers(this.createPanHandlers())
        }
        unmount() {
            this.removePointerDownListener(), this.session && this.session.end()
        }
    }
    var K = t.i(11075);
    let Z = {
        hasAnimatedSinceResize: !0,
        hasEverUpdated: !1
    };
    var _ = t.i(70091),
        J = t.i(80630),
        Q = t.i(99847),
        tt = t.i(78150),
        te = t.i(61809);
    let ti = !1;
    class ts extends J.Component {
        componentDidMount() {
            let {
                visualElement: t,
                layoutGroup: e,
                switchLayoutGroup: i,
                layoutId: s
            } = this.props, {
                projection: o
            } = t;
            o && (e.group && e.group.add(o), i && i.register && s && i.register(o), ti && o.root.didUpdate(), o.addEventListener("animationComplete", () => {
                this.safeToRemove()
            }), o.setOptions({ ...o.options,
                onExitComplete: () => this.safeToRemove()
            })), Z.hasEverUpdated = !0
        }
        getSnapshotBeforeUpdate(t) {
            let {
                layoutDependency: e,
                visualElement: i,
                drag: s,
                isPresent: r
            } = this.props, {
                projection: n
            } = i;
            return n && (n.isPresent = r, ti = !0, s || t.layoutDependency !== e || void 0 === e || t.isPresent !== r ? n.willUpdate() : this.safeToRemove(), t.isPresent !== r && (r ? n.promote() : n.relegate() || o.frame.postRender(() => {
                let t = n.getStack();
                t && t.members.length || this.safeToRemove()
            }))), null
        }
        componentDidUpdate() {
            let {
                projection: t
            } = this.props.visualElement;
            t && (t.root.didUpdate(), _.microtask.postRender(() => {
                !t.currentAnimation && t.isLead() && this.safeToRemove()
            }))
        }
        componentWillUnmount() {
            let {
                visualElement: t,
                layoutGroup: e,
                switchLayoutGroup: i
            } = this.props, {
                projection: s
            } = t;
            ti = !0, s && (s.scheduleCheckAfterUnmount(), e && e.group && e.group.remove(s), i && i.deregister && i.deregister(s))
        }
        safeToRemove() {
            let {
                safeToRemove: t
            } = this.props;
            t && t()
        }
        render() {
            return null
        }
    }

    function to(t) {
        let [e, i] = (0, Q.usePresence)(), s = (0, J.useContext)(tt.LayoutGroupContext);
        return (0, K.jsx)(ts, { ...t,
            layoutGroup: s,
            switchLayoutGroup: (0, J.useContext)(te.SwitchLayoutGroupContext),
            isPresent: e,
            safeToRemove: i
        })
    }
    var tr = t.i(77793),
        tn = t.i(92107),
        ta = t.i(40853),
        tl = t.i(58794);

    function th(t, e, i, s, o) {
        return t -= e, t = (0, tl.scalePoint)(t, 1 / i, s), void 0 !== o && (t = (0, tl.scalePoint)(t, 1 / o, s)), t
    }

    function tu(t, e, [i, s, o], r, n) {
        ! function(t, e = 0, i = 1, s = .5, o, r = t, n = t) {
            if (p.percent.test(e) && (e = parseFloat(e), e = (0, u.mixNumber)(n.min, n.max, e / 100) - n.min), "number" != typeof e) return;
            let a = (0, u.mixNumber)(r.min, r.max, s);
            t === r && (a -= e), t.min = th(t.min, e, i, a, o), t.max = th(t.max, e, i, a, o)
        }(t, e[i], e[s], e[o], e.scale, r, n)
    }
    let tc = ["x", "scaleX", "originX"],
        tm = ["y", "scaleY", "originY"];

    function td(t, e, i, s) {
        tu(t.x, e, tc, i ? i.x : void 0, s ? s.x : void 0), tu(t.y, e, tm, i ? i.y : void 0, s ? s.y : void 0)
    }

    function tp(t, e) {
        t.min = e.min, t.max = e.max
    }

    function tg(t, e) {
        tp(t.x, e.x), tp(t.y, e.y)
    }

    function tf(t, e) {
        t.translate = e.translate, t.scale = e.scale, t.originPoint = e.originPoint, t.origin = e.origin
    }

    function tv(t) {
        return 0 === t.translate && 1 === t.scale
    }

    function ty(t) {
        return tv(t.x) && tv(t.y)
    }

    function tx(t, e) {
        return t.min === e.min && t.max === e.max
    }

    function tP(t, e) {
        return Math.round(t.min) === Math.round(e.min) && Math.round(t.max) === Math.round(e.max)
    }

    function tD(t, e) {
        return tP(t.x, e.x) && tP(t.y, e.y)
    }

    function tT(t) {
        return g(t.x) / g(t.y)
    }

    function tE(t, e) {
        return t.translate === e.translate && t.scale === e.scale && t.originPoint === e.originPoint
    }
    var tS = t.i(11679),
        tw = t.i(51151);
    let tA = ["TopLeft", "TopRight", "BottomLeft", "BottomRight"],
        tB = tA.length,
        tR = t => "string" == typeof t ? parseFloat(t) : t,
        tj = t => "number" == typeof t || p.px.test(t);

    function tL(t, e) {
        return void 0 !== t[e] ? t[e] : t.borderRadius
    }
    let tV = tC(0, .5, tw.circOut),
        tM = tC(.5, .95, i.noop);

    function tC(t, e, i) {
        return s => s < t ? 0 : s > e ? 1 : i((0, U.progress)(t, e, s))
    }
    var tb = t.i(74257);

    function tk(t) {
        return (0, tb.isObject)(t) && "ownerSVGElement" in t
    }
    var tU = t.i(55119),
        tF = t.i(27044),
        tI = t.i(85828),
        tO = t.i(78469),
        tN = t.i(21678),
        tW = t.i(50176),
        t$ = t.i(74872);
    let tz = (t, e) => t.depth - e.depth;
    class tG {
        constructor() {
            this.children = [], this.isDirty = !1
        }
        add(t) {
            (0, t$.addUniqueItem)(this.children, t), this.isDirty = !0
        }
        remove(t) {
            (0, t$.removeItem)(this.children, t), this.isDirty = !0
        }
        forEach(t) {
            this.isDirty && this.children.sort(tz), this.isDirty = !1, this.children.forEach(t)
        }
    }
    var tH = t.i(43314);
    class tX {
        constructor() {
            this.members = []
        }
        add(t) {
            (0, t$.addUniqueItem)(this.members, t), t.scheduleRender()
        }
        remove(t) {
            if ((0, t$.removeItem)(this.members, t), t === this.prevLead && (this.prevLead = void 0), t === this.lead) {
                let t = this.members[this.members.length - 1];
                t && this.promote(t)
            }
        }
        relegate(t) {
            let e, i = this.members.findIndex(e => t === e);
            if (0 === i) return !1;
            for (let t = i; t >= 0; t--) {
                let i = this.members[t];
                if (!1 !== i.isPresent) {
                    e = i;
                    break
                }
            }
            return !!e && (this.promote(e), !0)
        }
        promote(t, e) {
            let i = this.lead;
            if (t !== i && (this.prevLead = i, this.lead = t, t.show(), i)) {
                i.instance && i.scheduleRender(), t.scheduleRender(), t.resumeFrom = i, e && (t.resumeFrom.preserveOpacity = !0), i.snapshot && (t.snapshot = i.snapshot, t.snapshot.latestValues = i.animationValues || i.latestValues), t.root && t.root.isUpdating && (t.isLayoutDirty = !0);
                let {
                    crossfade: s
                } = t.options;
                !1 === s && i.hide()
            }
        }
        exitAnimationComplete() {
            this.members.forEach(t => {
                let {
                    options: e,
                    resumingFrom: i
                } = t;
                e.onExitComplete && e.onExitComplete(), i && i.options.onExitComplete && i.options.onExitComplete()
            })
        }
        scheduleRender() {
            this.members.forEach(t => {
                t.instance && t.scheduleRender(!1)
            })
        }
        removeLeadSnapshot() {
            this.lead && this.lead.snapshot && (this.lead.snapshot = void 0)
        }
    }
    let tY = {
            nodes: 0,
            calculatedTargetDeltas: 0,
            calculatedProjections: 0
        },
        tq = ["", "X", "Y", "Z"],
        tK = 0;

    function tZ(t, e, i, s) {
        let {
            latestValues: o
        } = e;
        o[t] && (i[t] = o[t], e.setStaticValue(t, 0), s && (s[t] = 0))
    }

    function t_({
        attachResizeListener: t,
        defaultParent: e,
        measureScroll: i,
        checkIsScrollRoot: r,
        resetTransform: n
    }) {
        return class {
            constructor(t = {}, i = e ? .()) {
                this.id = tK++, this.animationId = 0, this.animationCommitId = 0, this.children = new Set, this.options = {}, this.isTreeAnimating = !1, this.isAnimationBlocked = !1, this.isLayoutDirty = !1, this.isProjectionDirty = !1, this.isSharedProjectionDirty = !1, this.isTransformDirty = !1, this.updateManuallyBlocked = !1, this.updateBlockedByResize = !1, this.isUpdating = !1, this.isSVG = !1, this.needsReset = !1, this.shouldResetTransform = !1, this.hasCheckedOptimisedAppear = !1, this.treeScale = {
                    x: 1,
                    y: 1
                }, this.eventHandlers = new Map, this.hasTreeAnimated = !1, this.layoutVersion = 0, this.updateScheduled = !1, this.scheduleUpdate = () => this.update(), this.projectionUpdateScheduled = !1, this.checkUpdateFailed = () => {
                    this.isUpdating && (this.isUpdating = !1, this.clearAllSnapshots())
                }, this.updateProjection = () => {
                    this.projectionUpdateScheduled = !1, tI.statsBuffer.value && (tY.nodes = tY.calculatedTargetDeltas = tY.calculatedProjections = 0), this.nodes.forEach(t0), this.nodes.forEach(t3), this.nodes.forEach(t4), this.nodes.forEach(t1), tI.statsBuffer.addProjectionMetrics && tI.statsBuffer.addProjectionMetrics(tY)
                }, this.resolvedRelativeTargetAt = 0, this.linkedParentVersion = 0, this.hasProjected = !1, this.isVisible = !0, this.animationProgress = 0, this.sharedNodes = new Map, this.latestValues = t, this.root = i ? i.root || i : this, this.path = i ? [...i.path, i] : [], this.parent = i, this.depth = i ? i.depth + 1 : 0;
                for (let t = 0; t < this.path.length; t++) this.path[t].shouldResetTransform = !0;
                this.root === this && (this.nodes = new tG)
            }
            addEventListener(t, e) {
                return this.eventHandlers.has(t) || this.eventHandlers.set(t, new tO.SubscriptionManager), this.eventHandlers.get(t).add(e)
            }
            notifyListeners(t, ...e) {
                let i = this.eventHandlers.get(t);
                i && i.notify(...e)
            }
            hasListeners(t) {
                return this.eventHandlers.has(t)
            }
            mount(e) {
                if (this.instance) return;
                this.isSVG = tk(e) && !(tk(e) && "svg" === e.tagName), this.instance = e;
                let {
                    layoutId: i,
                    layout: s,
                    visualElement: r
                } = this.options;
                if (r && !r.current && r.mount(e), this.root.nodes.add(this), this.parent && this.parent.children.add(this), this.root.hasTreeAnimated && (s || i) && (this.isLayoutDirty = !0), t) {
                    let i, s = 0,
                        r = () => this.root.updateBlockedByResize = !1;
                    o.frame.read(() => {
                        s = window.innerWidth
                    }), t(e, () => {
                        let t = window.innerWidth;
                        if (t !== s) {
                            let e, n;
                            s = t, this.root.updateBlockedByResize = !0, i && i(), e = ta.time.now(), n = ({
                                timestamp: t
                            }) => {
                                let i = t - e;
                                i >= 250 && ((0, o.cancelFrame)(n), r(i - 250))
                            }, o.frame.setup(n, !0), i = () => (0, o.cancelFrame)(n), Z.hasAnimatedSinceResize && (Z.hasAnimatedSinceResize = !1, this.nodes.forEach(t2))
                        }
                    })
                }
                i && this.root.registerSharedNode(i, this), !1 !== this.options.animate && r && (i || s) && this.addEventListener("didUpdate", ({
                    delta: t,
                    hasLayoutChanged: e,
                    hasRelativeLayoutChanged: i,
                    layout: s
                }) => {
                    if (this.isTreeAnimationBlocked()) {
                        this.target = void 0, this.relativeTarget = void 0;
                        return
                    }
                    let o = this.options.transition || r.getDefaultTransition() || eo,
                        {
                            onLayoutAnimationStart: n,
                            onLayoutAnimationComplete: a
                        } = r.getProps(),
                        l = !this.targetLayout || !tD(this.targetLayout, s),
                        h = !e && i;
                    if (this.options.layoutRoot || this.resumeFrom || h || e && (l || !this.currentAnimation)) {
                        this.resumeFrom && (this.resumingFrom = this.resumeFrom, this.resumingFrom.resumingFrom = void 0);
                        let e = { ...(0, tn.getValueTransition)(o, "layout"),
                            onPlay: n,
                            onComplete: a
                        };
                        (r.shouldReduceMotion || this.options.layoutRoot) && (e.delay = 0, e.type = !1), this.startAnimation(e), this.setAnimationOrigin(t, h)
                    } else e || t2(this), this.isLead() && this.options.onExitComplete && this.options.onExitComplete();
                    this.targetLayout = s
                })
            }
            unmount() {
                this.options.layoutId && this.willUpdate(), this.root.nodes.remove(this);
                let t = this.getStack();
                t && t.remove(this), this.parent && this.parent.children.delete(this), this.instance = void 0, this.eventHandlers.clear(), (0, o.cancelFrame)(this.updateProjection)
            }
            blockUpdate() {
                this.updateManuallyBlocked = !0
            }
            unblockUpdate() {
                this.updateManuallyBlocked = !1
            }
            isUpdateBlocked() {
                return this.updateManuallyBlocked || this.updateBlockedByResize
            }
            isTreeAnimationBlocked() {
                return this.isAnimationBlocked || this.parent && this.parent.isTreeAnimationBlocked() || !1
            }
            startUpdate() {
                !this.isUpdateBlocked() && (this.isUpdating = !0, this.nodes && this.nodes.forEach(t6), this.animationId++)
            }
            getTransformTemplate() {
                let {
                    visualElement: t
                } = this.options;
                return t && t.getProps().transformTemplate
            }
            willUpdate(t = !0) {
                if (this.root.hasTreeAnimated = !0, this.root.isUpdateBlocked()) {
                    this.options.onExitComplete && this.options.onExitComplete();
                    return
                }
                if (window.MotionCancelOptimisedAnimation && !this.hasCheckedOptimisedAppear && function t(e) {
                        if (e.hasCheckedOptimisedAppear = !0, e.root === e) return;
                        let {
                            visualElement: i
                        } = e.options;
                        if (!i) return;
                        let s = (0, tW.getOptimisedAppearId)(i);
                        if (window.MotionHasOptimisedAnimation(s, "transform")) {
                            let {
                                layout: t,
                                layoutId: i
                            } = e.options;
                            window.MotionCancelOptimisedAnimation(s, "transform", o.frame, !(t || i))
                        }
                        let {
                            parent: r
                        } = e;
                        r && !r.hasCheckedOptimisedAppear && t(r)
                    }(this), this.root.isUpdating || this.root.startUpdate(), this.isLayoutDirty) return;
                this.isLayoutDirty = !0;
                for (let t = 0; t < this.path.length; t++) {
                    let e = this.path[t];
                    e.shouldResetTransform = !0, e.updateScroll("snapshot"), e.options.layoutRoot && e.willUpdate(!1)
                }
                let {
                    layoutId: e,
                    layout: i
                } = this.options;
                if (void 0 === e && !i) return;
                let s = this.getTransformTemplate();
                this.prevTransformTemplateValue = s ? s(this.latestValues, "") : void 0, this.updateSnapshot(), t && this.notifyListeners("willUpdate")
            }
            update() {
                if (this.updateScheduled = !1, this.isUpdateBlocked()) {
                    this.unblockUpdate(), this.clearAllSnapshots(), this.nodes.forEach(t7);
                    return
                }
                if (this.animationId <= this.animationCommitId) return void this.nodes.forEach(t9);
                this.animationCommitId = this.animationId, this.isUpdating ? (this.isUpdating = !1, this.nodes.forEach(t8), this.nodes.forEach(tJ), this.nodes.forEach(tQ)) : this.nodes.forEach(t9), this.clearAllSnapshots();
                let t = ta.time.now();
                o.frameData.delta = (0, F.clamp)(0, 1e3 / 60, t - o.frameData.timestamp), o.frameData.timestamp = t, o.frameData.isProcessing = !0, o.frameSteps.update.process(o.frameData), o.frameSteps.preRender.process(o.frameData), o.frameSteps.render.process(o.frameData), o.frameData.isProcessing = !1
            }
            didUpdate() {
                this.updateScheduled || (this.updateScheduled = !0, _.microtask.read(this.scheduleUpdate))
            }
            clearAllSnapshots() {
                this.nodes.forEach(t5), this.sharedNodes.forEach(et)
            }
            scheduleUpdateProjection() {
                this.projectionUpdateScheduled || (this.projectionUpdateScheduled = !0, o.frame.preRender(this.updateProjection, !1, !0))
            }
            scheduleCheckAfterUnmount() {
                o.frame.postRender(() => {
                    this.isLayoutDirty ? this.root.didUpdate() : this.root.checkUpdateFailed()
                })
            }
            updateSnapshot() {
                !this.snapshot && this.instance && (this.snapshot = this.measure(), !this.snapshot || g(this.snapshot.measuredBox.x) || g(this.snapshot.measuredBox.y) || (this.snapshot = void 0))
            }
            updateLayout() {
                if (!this.instance || (this.updateScroll(), !(this.options.alwaysMeasureLayout && this.isLead()) && !this.isLayoutDirty)) return;
                if (this.resumeFrom && !this.resumeFrom.instance)
                    for (let t = 0; t < this.path.length; t++) this.path[t].updateScroll();
                let t = this.layout;
                this.layout = this.measure(!1), this.layoutVersion++, this.layoutCorrected = (0, s.createBox)(), this.isLayoutDirty = !1, this.projectionDelta = void 0, this.notifyListeners("measure", this.layout.layoutBox);
                let {
                    visualElement: e
                } = this.options;
                e && e.notify("LayoutMeasure", this.layout.layoutBox, t ? t.layoutBox : void 0)
            }
            updateScroll(t = "measure") {
                let e = !!(this.options.layoutScroll && this.instance);
                if (this.scroll && this.scroll.animationId === this.root.animationId && this.scroll.phase === t && (e = !1), e && this.instance) {
                    let e = r(this.instance);
                    this.scroll = {
                        animationId: this.root.animationId,
                        phase: t,
                        isRoot: e,
                        offset: i(this.instance),
                        wasRoot: this.scroll ? this.scroll.isRoot : e
                    }
                }
            }
            resetTransform() {
                if (!n) return;
                let t = this.isLayoutDirty || this.shouldResetTransform || this.options.alwaysMeasureLayout,
                    e = this.projectionDelta && !ty(this.projectionDelta),
                    i = this.getTransformTemplate(),
                    s = i ? i(this.latestValues, "") : void 0,
                    o = s !== this.prevTransformTemplateValue;
                t && this.instance && (e || (0, tS.hasTransform)(this.latestValues) || o) && (n(this.instance, s), this.shouldResetTransform = !1, this.scheduleRender())
            }
            measure(t = !0) {
                var e;
                let i = this.measurePageBox(),
                    s = this.removeElementScroll(i);
                return t && (s = this.removeTransform(s)), ea((e = s).x), ea(e.y), {
                    animationId: this.root.animationId,
                    measuredBox: i,
                    layoutBox: s,
                    latestValues: {},
                    source: this.id
                }
            }
            measurePageBox() {
                let {
                    visualElement: t
                } = this.options;
                if (!t) return (0, s.createBox)();
                let e = t.measureViewportBox();
                if (!(this.scroll ? .wasRoot || this.path.some(eh))) {
                    let {
                        scroll: t
                    } = this.root;
                    t && ((0, tl.translateAxis)(e.x, t.offset.x), (0, tl.translateAxis)(e.y, t.offset.y))
                }
                return e
            }
            removeElementScroll(t) {
                let e = (0, s.createBox)();
                if (tg(e, t), this.scroll ? .wasRoot) return e;
                for (let i = 0; i < this.path.length; i++) {
                    let s = this.path[i],
                        {
                            scroll: o,
                            options: r
                        } = s;
                    s !== this.root && o && r.layoutScroll && (o.wasRoot && tg(e, t), (0, tl.translateAxis)(e.x, o.offset.x), (0, tl.translateAxis)(e.y, o.offset.y))
                }
                return e
            }
            applyTransform(t, e = !1) {
                let i = (0, s.createBox)();
                tg(i, t);
                for (let t = 0; t < this.path.length; t++) {
                    let s = this.path[t];
                    !e && s.options.layoutScroll && s.scroll && s !== s.root && (0, tl.transformBox)(i, {
                        x: -s.scroll.offset.x,
                        y: -s.scroll.offset.y
                    }), (0, tS.hasTransform)(s.latestValues) && (0, tl.transformBox)(i, s.latestValues)
                }
                return (0, tS.hasTransform)(this.latestValues) && (0, tl.transformBox)(i, this.latestValues), i
            }
            removeTransform(t) {
                let e = (0, s.createBox)();
                tg(e, t);
                for (let t = 0; t < this.path.length; t++) {
                    let i = this.path[t];
                    if (!i.instance || !(0, tS.hasTransform)(i.latestValues)) continue;
                    (0, tS.hasScale)(i.latestValues) && i.updateSnapshot();
                    let o = (0, s.createBox)();
                    tg(o, i.measurePageBox()), td(e, i.latestValues, i.snapshot ? i.snapshot.layoutBox : void 0, o)
                }
                return (0, tS.hasTransform)(this.latestValues) && td(e, this.latestValues), e
            }
            setTargetDelta(t) {
                this.targetDelta = t, this.root.scheduleUpdateProjection(), this.isProjectionDirty = !0
            }
            setOptions(t) {
                this.options = { ...this.options,
                    ...t,
                    crossfade: void 0 === t.crossfade || t.crossfade
                }
            }
            clearMeasurements() {
                this.scroll = void 0, this.layout = void 0, this.snapshot = void 0, this.prevTransformTemplateValue = void 0, this.targetDelta = void 0, this.target = void 0, this.isLayoutDirty = !1
            }
            forceRelativeParentToResolveTarget() {
                this.relativeParent && this.relativeParent.resolvedRelativeTargetAt !== o.frameData.timestamp && this.relativeParent.resolveTargetDelta(!0)
            }
            resolveTargetDelta(t = !1) {
                let e = this.getLead();
                this.isProjectionDirty || (this.isProjectionDirty = e.isProjectionDirty), this.isTransformDirty || (this.isTransformDirty = e.isTransformDirty), this.isSharedProjectionDirty || (this.isSharedProjectionDirty = e.isSharedProjectionDirty);
                let i = !!this.resumingFrom || this !== e;
                if (!(t || i && this.isSharedProjectionDirty || this.isProjectionDirty || this.parent ? .isProjectionDirty || this.attemptToResolveRelativeTarget || this.root.updateBlockedByResize)) return;
                let {
                    layout: r,
                    layoutId: n
                } = this.options;
                if (!this.layout || !(r || n)) return;
                this.resolvedRelativeTargetAt = o.frameData.timestamp;
                let a = this.getClosestProjectingParent();
                if (a && this.linkedParentVersion !== a.layoutVersion && !a.options.layoutRoot && this.removeRelativeTarget(), this.targetDelta || this.relativeTarget || (a && a.layout ? this.createRelativeTarget(a, this.layout.layoutBox, a.layout.layoutBox) : this.removeRelativeTarget()), this.relativeTarget || this.targetDelta) {
                    if (this.target || (this.target = (0, s.createBox)(), this.targetWithTransforms = (0, s.createBox)()), this.relativeTarget && this.relativeTargetOrigin && this.relativeParent && this.relativeParent.target) {
                        var l, h, u;
                        this.forceRelativeParentToResolveTarget(), l = this.target, h = this.relativeTarget, u = this.relativeParent.target, y(l.x, h.x, u.x), y(l.y, h.y, u.y)
                    } else this.targetDelta ? (this.resumingFrom ? this.target = this.applyTransform(this.layout.layoutBox) : tg(this.target, this.layout.layoutBox), (0, tl.applyBoxDelta)(this.target, this.targetDelta)) : tg(this.target, this.layout.layoutBox);
                    this.attemptToResolveRelativeTarget && (this.attemptToResolveRelativeTarget = !1, a && !!a.resumingFrom == !!this.resumingFrom && !a.options.layoutScroll && a.target && 1 !== this.animationProgress ? this.createRelativeTarget(a, this.target, a.target) : this.relativeParent = this.relativeTarget = void 0), tI.statsBuffer.value && tY.calculatedTargetDeltas++
                }
            }
            getClosestProjectingParent() {
                if (!(!this.parent || (0, tS.hasScale)(this.parent.latestValues) || (0, tS.has2DTranslate)(this.parent.latestValues)))
                    if (this.parent.isProjecting()) return this.parent;
                    else return this.parent.getClosestProjectingParent()
            }
            isProjecting() {
                return !!((this.relativeTarget || this.targetDelta || this.options.layoutRoot) && this.layout)
            }
            createRelativeTarget(t, e, i) {
                this.relativeParent = t, this.linkedParentVersion = t.layoutVersion, this.forceRelativeParentToResolveTarget(), this.relativeTarget = (0, s.createBox)(), this.relativeTargetOrigin = (0, s.createBox)(), P(this.relativeTargetOrigin, e, i), tg(this.relativeTarget, this.relativeTargetOrigin)
            }
            removeRelativeTarget() {
                this.relativeParent = this.relativeTarget = void 0
            }
            calcProjection() {
                let t = this.getLead(),
                    e = !!this.resumingFrom || this !== t,
                    i = !0;
                if ((this.isProjectionDirty || this.parent ? .isProjectionDirty) && (i = !1), e && (this.isSharedProjectionDirty || this.isTransformDirty) && (i = !1), this.resolvedRelativeTargetAt === o.frameData.timestamp && (i = !1), i) return;
                let {
                    layout: r,
                    layoutId: n
                } = this.options;
                if (this.isTreeAnimating = !!(this.parent && this.parent.isTreeAnimating || this.currentAnimation || this.pendingAnimation), this.isTreeAnimating || (this.targetDelta = this.relativeTarget = void 0), !this.layout || !(r || n)) return;
                tg(this.layoutCorrected, this.layout.layoutBox);
                let a = this.treeScale.x,
                    l = this.treeScale.y;
                (0, tl.applyTreeDeltas)(this.layoutCorrected, this.treeScale, this.path, e), t.layout && !t.target && (1 !== this.treeScale.x || 1 !== this.treeScale.y) && (t.target = t.layout.layoutBox, t.targetWithTransforms = (0, s.createBox)());
                let {
                    target: h
                } = t;
                if (!h) {
                    this.prevProjectionDelta && (this.createProjectionDeltas(), this.scheduleRender());
                    return
                }
                this.projectionDelta && this.prevProjectionDelta ? (tf(this.prevProjectionDelta.x, this.projectionDelta.x), tf(this.prevProjectionDelta.y, this.projectionDelta.y)) : this.createProjectionDeltas(), v(this.projectionDelta, this.layoutCorrected, h, this.latestValues), this.treeScale.x === a && this.treeScale.y === l && tE(this.projectionDelta.x, this.prevProjectionDelta.x) && tE(this.projectionDelta.y, this.prevProjectionDelta.y) || (this.hasProjected = !0, this.scheduleRender(), this.notifyListeners("projectionUpdate", h)), tI.statsBuffer.value && tY.calculatedProjections++
            }
            hide() {
                this.isVisible = !1
            }
            show() {
                this.isVisible = !0
            }
            scheduleRender(t = !0) {
                if (this.options.visualElement ? .scheduleRender(), t) {
                    let t = this.getStack();
                    t && t.scheduleRender()
                }
                this.resumingFrom && !this.resumingFrom.instance && (this.resumingFrom = void 0)
            }
            createProjectionDeltas() {
                this.prevProjectionDelta = (0, s.createDelta)(), this.projectionDelta = (0, s.createDelta)(), this.projectionDeltaWithTransform = (0, s.createDelta)()
            }
            setAnimationOrigin(t, e = !1) {
                let i, o = this.snapshot,
                    r = o ? o.latestValues : {},
                    n = { ...this.latestValues
                    },
                    a = (0, s.createDelta)();
                this.relativeParent && this.relativeParent.options.layoutRoot || (this.relativeTarget = this.relativeTargetOrigin = void 0), this.attemptToResolveRelativeTarget = !e;
                let l = (0, s.createBox)(),
                    h = (o ? o.source : void 0) !== (this.layout ? this.layout.source : void 0),
                    c = this.getStack(),
                    m = !c || c.members.length <= 1,
                    d = !!(h && !m && !0 === this.options.crossfade && !this.path.some(es));
                this.animationProgress = 0, this.mixTargetDelta = e => {
                    let o = e / 1e3;
                    if (ee(a.x, t.x, o), ee(a.y, t.y, o), this.setTargetDelta(a), this.relativeTarget && this.relativeTargetOrigin && this.layout && this.relativeParent && this.relativeParent.layout) {
                        var c, g, f, v, y, x;
                        P(l, this.layout.layoutBox, this.relativeParent.layout.layoutBox), f = this.relativeTarget, v = this.relativeTargetOrigin, y = l, x = o, ei(f.x, v.x, y.x, x), ei(f.y, v.y, y.y, x), i && (c = this.relativeTarget, g = i, tx(c.x, g.x) && tx(c.y, g.y)) && (this.isProjectionDirty = !1), i || (i = (0, s.createBox)()), tg(i, this.relativeTarget)
                    }
                    h && (this.animationValues = n, function(t, e, i, s, o, r) {
                        o ? (t.opacity = (0, u.mixNumber)(0, i.opacity ? ? 1, tV(s)), t.opacityExit = (0, u.mixNumber)(e.opacity ? ? 1, 0, tM(s))) : r && (t.opacity = (0, u.mixNumber)(e.opacity ? ? 1, i.opacity ? ? 1, s));
                        for (let o = 0; o < tB; o++) {
                            let r = `border${tA[o]}Radius`,
                                n = tL(e, r),
                                a = tL(i, r);
                            (void 0 !== n || void 0 !== a) && (n || (n = 0), a || (a = 0), 0 === n || 0 === a || tj(n) === tj(a) ? (t[r] = Math.max((0, u.mixNumber)(tR(n), tR(a), s), 0), (p.percent.test(a) || p.percent.test(n)) && (t[r] += "%")) : t[r] = a)
                        }(e.rotate || i.rotate) && (t.rotate = (0, u.mixNumber)(e.rotate || 0, i.rotate || 0, s))
                    }(n, r, this.latestValues, o, d, m)), this.root.scheduleUpdateProjection(), this.scheduleRender(), this.animationProgress = o
                }, this.mixTargetDelta(1e3 * !!this.options.layoutRoot)
            }
            startAnimation(t) {
                this.notifyListeners("animationStart"), this.currentAnimation ? .stop(), this.resumingFrom ? .currentAnimation ? .stop(), this.pendingAnimation && ((0, o.cancelFrame)(this.pendingAnimation), this.pendingAnimation = void 0), this.pendingAnimation = o.frame.update(() => {
                    var e, i, s;
                    let o;
                    Z.hasAnimatedSinceResize = !0, tr.activeAnimations.layout++, this.motionValue || (this.motionValue = (0, tU.motionValue)(0)), this.currentAnimation = (e = this.motionValue, i = [0, 1e3], s = { ...t,
                        velocity: 0,
                        isSync: !0,
                        onUpdate: e => {
                            this.mixTargetDelta(e), t.onUpdate && t.onUpdate(e)
                        },
                        onStop: () => {
                            tr.activeAnimations.layout--
                        },
                        onComplete: () => {
                            tr.activeAnimations.layout--, t.onComplete && t.onComplete(), this.completeAnimation()
                        }
                    }, (o = (0, tN.isMotionValue)(e) ? e : (0, tU.motionValue)(e)).start((0, h.animateMotionValue)("", o, i, s)), o.animation), this.resumingFrom && (this.resumingFrom.currentAnimation = this.currentAnimation), this.pendingAnimation = void 0
                })
            }
            completeAnimation() {
                this.resumingFrom && (this.resumingFrom.currentAnimation = void 0, this.resumingFrom.preserveOpacity = void 0);
                let t = this.getStack();
                t && t.exitAnimationComplete(), this.resumingFrom = this.currentAnimation = this.animationValues = void 0, this.notifyListeners("animationComplete")
            }
            finishAnimation() {
                this.currentAnimation && (this.mixTargetDelta && this.mixTargetDelta(1e3), this.currentAnimation.stop()), this.completeAnimation()
            }
            applyTransformsToTarget() {
                let t = this.getLead(),
                    {
                        targetWithTransforms: e,
                        target: i,
                        layout: o,
                        latestValues: r
                    } = t;
                if (e && i && o) {
                    if (this !== t && this.layout && o && el(this.options.animationType, this.layout.layoutBox, o.layoutBox)) {
                        i = this.target || (0, s.createBox)();
                        let e = g(this.layout.layoutBox.x);
                        i.x.min = t.target.x.min, i.x.max = i.x.min + e;
                        let o = g(this.layout.layoutBox.y);
                        i.y.min = t.target.y.min, i.y.max = i.y.min + o
                    }
                    tg(e, i), (0, tl.transformBox)(e, r), v(this.projectionDeltaWithTransform, this.layoutCorrected, e, r)
                }
            }
            registerSharedNode(t, e) {
                this.sharedNodes.has(t) || this.sharedNodes.set(t, new tX), this.sharedNodes.get(t).add(e);
                let i = e.options.initialPromotionConfig;
                e.promote({
                    transition: i ? i.transition : void 0,
                    preserveFollowOpacity: i && i.shouldPreserveFollowOpacity ? i.shouldPreserveFollowOpacity(e) : void 0
                })
            }
            isLead() {
                let t = this.getStack();
                return !t || t.lead === this
            }
            getLead() {
                let {
                    layoutId: t
                } = this.options;
                return t && this.getStack() ? .lead || this
            }
            getPrevLead() {
                let {
                    layoutId: t
                } = this.options;
                return t ? this.getStack() ? .prevLead : void 0
            }
            getStack() {
                let {
                    layoutId: t
                } = this.options;
                if (t) return this.root.sharedNodes.get(t)
            }
            promote({
                needsReset: t,
                transition: e,
                preserveFollowOpacity: i
            } = {}) {
                let s = this.getStack();
                s && s.promote(this, i), t && (this.projectionDelta = void 0, this.needsReset = !0), e && this.setOptions({
                    transition: e
                })
            }
            relegate() {
                let t = this.getStack();
                return !!t && t.relegate(this)
            }
            resetSkewAndRotation() {
                let {
                    visualElement: t
                } = this.options;
                if (!t) return;
                let e = !1,
                    {
                        latestValues: i
                    } = t;
                if ((i.z || i.rotate || i.rotateX || i.rotateY || i.rotateZ || i.skewX || i.skewY) && (e = !0), !e) return;
                let s = {};
                i.z && tZ("z", t, s, this.animationValues);
                for (let e = 0; e < tq.length; e++) tZ(`rotate${tq[e]}`, t, s, this.animationValues), tZ(`skew${tq[e]}`, t, s, this.animationValues);
                for (let e in t.render(), s) t.setStaticValue(e, s[e]), this.animationValues && (this.animationValues[e] = s[e]);
                t.scheduleRender()
            }
            applyProjectionStyles(t, e) {
                if (!this.instance || this.isSVG) return;
                if (!this.isVisible) {
                    t.visibility = "hidden";
                    return
                }
                let i = this.getTransformTemplate();
                if (this.needsReset) {
                    this.needsReset = !1, t.visibility = "", t.opacity = "", t.pointerEvents = (0, tH.resolveMotionValue)(e ? .pointerEvents) || "", t.transform = i ? i(this.latestValues, "") : "none";
                    return
                }
                let s = this.getLead();
                if (!this.projectionDelta || !this.layout || !s.target) {
                    this.options.layoutId && (t.opacity = void 0 !== this.latestValues.opacity ? this.latestValues.opacity : 1, t.pointerEvents = (0, tH.resolveMotionValue)(e ? .pointerEvents) || ""), this.hasProjected && !(0, tS.hasTransform)(this.latestValues) && (t.transform = i ? i({}, "") : "none", this.hasProjected = !1);
                    return
                }
                t.visibility = "";
                let o = s.animationValues || s.latestValues;
                this.applyTransformsToTarget();
                let r = function(t, e, i) {
                    let s = "",
                        o = t.x.translate / e.x,
                        r = t.y.translate / e.y,
                        n = i ? .z || 0;
                    if ((o || r || n) && (s = `translate3d(${o}px, ${r}px, ${n}px) `), (1 !== e.x || 1 !== e.y) && (s += `scale(${1/e.x}, ${1/e.y}) `), i) {
                        let {
                            transformPerspective: t,
                            rotate: e,
                            rotateX: o,
                            rotateY: r,
                            skewX: n,
                            skewY: a
                        } = i;
                        t && (s = `perspective(${t}px) ${s}`), e && (s += `rotate(${e}deg) `), o && (s += `rotateX(${o}deg) `), r && (s += `rotateY(${r}deg) `), n && (s += `skewX(${n}deg) `), a && (s += `skewY(${a}deg) `)
                    }
                    let a = t.x.scale * e.x,
                        l = t.y.scale * e.y;
                    return (1 !== a || 1 !== l) && (s += `scale(${a}, ${l})`), s || "none"
                }(this.projectionDeltaWithTransform, this.treeScale, o);
                i && (r = i(o, r)), t.transform = r;
                let {
                    x: n,
                    y: a
                } = this.projectionDelta;
                for (let e in t.transformOrigin = `${100*n.origin}% ${100*a.origin}% 0`, s.animationValues ? t.opacity = s === this ? o.opacity ? ? this.latestValues.opacity ? ? 1 : this.preserveOpacity ? this.latestValues.opacity : o.opacityExit : t.opacity = s === this ? void 0 !== o.opacity ? o.opacity : "" : void 0 !== o.opacityExit ? o.opacityExit : 0, tF.scaleCorrectors) {
                    if (void 0 === o[e]) continue;
                    let {
                        correct: i,
                        applyTo: n,
                        isCSSVariable: a
                    } = tF.scaleCorrectors[e], l = "none" === r ? o[e] : i(o[e], s);
                    if (n) {
                        let e = n.length;
                        for (let i = 0; i < e; i++) t[n[i]] = l
                    } else a ? this.options.visualElement.renderState.vars[e] = l : t[e] = l
                }
                this.options.layoutId && (t.pointerEvents = s === this ? (0, tH.resolveMotionValue)(e ? .pointerEvents) || "" : "none")
            }
            clearSnapshot() {
                this.resumeFrom = this.snapshot = void 0
            }
            resetTree() {
                this.root.nodes.forEach(t => t.currentAnimation ? .stop()), this.root.nodes.forEach(t7), this.root.sharedNodes.clear()
            }
        }
    }

    function tJ(t) {
        t.updateLayout()
    }

    function tQ(t) {
        let e = t.resumeFrom ? .snapshot || t.snapshot;
        if (t.isLead() && t.layout && e && t.hasListeners("didUpdate")) {
            let {
                layoutBox: i,
                measuredBox: o
            } = t.layout, {
                animationType: n
            } = t.options, a = e.source !== t.layout.source;
            "size" === n ? r(t => {
                let s = a ? e.measuredBox[t] : e.layoutBox[t],
                    o = g(s);
                s.min = i[t].min, s.max = s.min + o
            }) : el(n, e.layoutBox, i) && r(s => {
                let o = a ? e.measuredBox[s] : e.layoutBox[s],
                    r = g(i[s]);
                o.max = o.min + r, t.relativeTarget && !t.currentAnimation && (t.isProjectionDirty = !0, t.relativeTarget[s].max = t.relativeTarget[s].min + r)
            });
            let l = (0, s.createDelta)();
            v(l, i, e.layoutBox);
            let h = (0, s.createDelta)();
            a ? v(h, t.applyTransform(o, !0), e.measuredBox) : v(h, i, e.layoutBox);
            let u = !ty(l),
                c = !1;
            if (!t.resumeFrom) {
                let o = t.getClosestProjectingParent();
                if (o && !o.resumeFrom) {
                    let {
                        snapshot: r,
                        layout: n
                    } = o;
                    if (r && n) {
                        let a = (0, s.createBox)();
                        P(a, e.layoutBox, r.layoutBox);
                        let l = (0, s.createBox)();
                        P(l, i, n.layoutBox), tD(a, l) || (c = !0), o.options.layoutRoot && (t.relativeTarget = l, t.relativeTargetOrigin = a, t.relativeParent = o)
                    }
                }
            }
            t.notifyListeners("didUpdate", {
                layout: i,
                snapshot: e,
                delta: h,
                layoutDelta: l,
                hasLayoutChanged: u,
                hasRelativeLayoutChanged: c
            })
        } else if (t.isLead()) {
            let {
                onExitComplete: e
            } = t.options;
            e && e()
        }
        t.options.transition = void 0
    }

    function t0(t) {
        tI.statsBuffer.value && tY.nodes++, t.parent && (t.isProjecting() || (t.isProjectionDirty = t.parent.isProjectionDirty), t.isSharedProjectionDirty || (t.isSharedProjectionDirty = !!(t.isProjectionDirty || t.parent.isProjectionDirty || t.parent.isSharedProjectionDirty)), t.isTransformDirty || (t.isTransformDirty = t.parent.isTransformDirty))
    }

    function t1(t) {
        t.isProjectionDirty = t.isSharedProjectionDirty = t.isTransformDirty = !1
    }

    function t5(t) {
        t.clearSnapshot()
    }

    function t7(t) {
        t.clearMeasurements()
    }

    function t9(t) {
        t.isLayoutDirty = !1
    }

    function t8(t) {
        let {
            visualElement: e
        } = t.options;
        e && e.getProps().onBeforeLayoutMeasure && e.notify("BeforeLayoutMeasure"), t.resetTransform()
    }

    function t2(t) {
        t.finishAnimation(), t.targetDelta = t.relativeTarget = t.target = void 0, t.isProjectionDirty = !0
    }

    function t3(t) {
        t.resolveTargetDelta()
    }

    function t4(t) {
        t.calcProjection()
    }

    function t6(t) {
        t.resetSkewAndRotation()
    }

    function et(t) {
        t.removeLeadSnapshot()
    }

    function ee(t, e, i) {
        t.translate = (0, u.mixNumber)(e.translate, 0, i), t.scale = (0, u.mixNumber)(e.scale, 1, i), t.origin = e.origin, t.originPoint = e.originPoint
    }

    function ei(t, e, i, s) {
        t.min = (0, u.mixNumber)(e.min, i.min, s), t.max = (0, u.mixNumber)(e.max, i.max, s)
    }

    function es(t) {
        return t.animationValues && void 0 !== t.animationValues.opacityExit
    }
    let eo = {
            duration: .45,
            ease: [.4, 0, .1, 1]
        },
        er = t => "u" > typeof navigator && navigator.userAgent && navigator.userAgent.toLowerCase().includes(t),
        en = er("applewebkit/") && !er("chrome/") ? Math.round : i.noop;

    function ea(t) {
        t.min = en(t.min), t.max = en(t.max)
    }

    function el(t, e, i) {
        return "position" === t || "preserve-aspect" === t && !(.2 >= Math.abs(tT(e) - tT(i)))
    }

    function eh(t) {
        return t !== t.root && t.scroll ? .wasRoot
    }
    let eu = t_({
            attachResizeListener: (t, e) => (0, m.addDomEvent)(t, "resize", e),
            measureScroll: () => ({
                x: document.documentElement.scrollLeft || document.body.scrollLeft,
                y: document.documentElement.scrollTop || document.body.scrollTop
            }),
            checkIsScrollRoot: () => !0
        }),
        ec = {
            current: void 0
        },
        em = t_({
            measureScroll: t => ({
                x: t.scrollLeft,
                y: t.scrollTop
            }),
            defaultParent: () => {
                if (!ec.current) {
                    let t = new eu({});
                    t.mount(window), t.setOptions({
                        layoutScroll: !0
                    }), ec.current = t
                }
                return ec.current
            },
            resetTransform: (t, e) => {
                t.style.transform = void 0 !== e ? e : "none"
            },
            checkIsScrollRoot: t => "fixed" === window.getComputedStyle(t).position
        }),
        ed = {
            pan: {
                Feature: q
            },
            drag: {
                Feature: H,
                ProjectionNode: em,
                MeasureLayout: to
            }
        };
    t.s(["drag", () => ed], 89599);
    let ep = {
        layout: {
            ProjectionNode: em,
            MeasureLayout: to
        }
    };
    t.s(["layout", () => ep], 10666)
}]);