(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 81338, 11568, 96097, 34135, 96034, 1291, 31862, 51097, 53311, 76646, 59743, e => {
    "use strict";
    let t, s, i, r, a, n;
    var o = e.i(80630),
        l = e.i(11075),
        c = o.createContext(void 0),
        u = e => {
            let t = o.useContext(c);
            if (e) return e;
            if (!t) throw Error("No QueryClient set, use QueryClientProvider to set one");
            return t
        },
        h = ({
            client: e,
            children: t
        }) => (o.useEffect(() => (e.mount(), () => {
            e.unmount()
        }), [e]), (0, l.jsx)(c.Provider, {
            value: e,
            children: t
        }));
    e.s(["QueryClientProvider", () => h, "useQueryClient", () => u], 81338);
    var d = class {
        constructor() {
            this.listeners = new Set, this.subscribe = this.subscribe.bind(this)
        }
        subscribe(e) {
            return this.listeners.add(e), this.onSubscribe(), () => {
                this.listeners.delete(e), this.onUnsubscribe()
            }
        }
        hasListeners() {
            return this.listeners.size > 0
        }
        onSubscribe() {}
        onUnsubscribe() {}
    };
    e.s(["Subscribable", () => d], 11568), e.i(44548);
    var p = {
            setTimeout: (e, t) => setTimeout(e, t),
            clearTimeout: e => clearTimeout(e),
            setInterval: (e, t) => setInterval(e, t),
            clearInterval: e => clearInterval(e)
        },
        f = new class {#
            e = p;#
            t = !1;
            setTimeoutProvider(e) {
                this.#e = e
            }
            setTimeout(e, t) {
                return this.#e.setTimeout(e, t)
            }
            clearTimeout(e) {
                this.#e.clearTimeout(e)
            }
            setInterval(e, t) {
                return this.#e.setInterval(e, t)
            }
            clearInterval(e) {
                this.#e.clearInterval(e)
            }
        };

    function y(e) {
        setTimeout(e, 0)
    }
    e.s(["systemSetTimeoutZero", () => y, "timeoutManager", () => f], 96097);
    var m = "u" < typeof window || "Deno" in globalThis;

    function b() {}

    function x(e, t) {
        return "function" == typeof e ? e(t) : e
    }

    function g(e) {
        return "number" == typeof e && e >= 0 && e !== 1 / 0
    }

    function v(e, t) {
        return Math.max(e + (t || 0) - Date.now(), 0)
    }

    function w(e, t) {
        return "function" == typeof e ? e(t) : e
    }

    function j(e, t) {
        return "function" == typeof e ? e(t) : e
    }

    function C(e, t) {
        let {
            type: s = "all",
            exact: i,
            fetchStatus: r,
            predicate: a,
            queryKey: n,
            stale: o
        } = e;
        if (n) {
            if (i) {
                if (t.queryHash !== S(n, t.options)) return !1
            } else if (!N(t.queryKey, n)) return !1
        }
        if ("all" !== s) {
            let e = t.isActive();
            if ("active" === s && !e || "inactive" === s && e) return !1
        }
        return ("boolean" != typeof o || t.isStale() === o) && (!r || r === t.state.fetchStatus) && (!a || !!a(t))
    }

    function k(e, t) {
        let {
            exact: s,
            status: i,
            predicate: r,
            mutationKey: a
        } = e;
        if (a) {
            if (!t.options.mutationKey) return !1;
            if (s) {
                if (R(t.options.mutationKey) !== R(a)) return !1
            } else if (!N(t.options.mutationKey, a)) return !1
        }
        return (!i || t.state.status === i) && (!r || !!r(t))
    }

    function S(e, t) {
        return (t ? .queryKeyHashFn || R)(e)
    }

    function R(e) {
        return JSON.stringify(e, (e, t) => E(t) ? Object.keys(t).sort().reduce((e, s) => (e[s] = t[s], e), {}) : t)
    }

    function N(e, t) {
        return e === t || typeof e == typeof t && !!e && !!t && "object" == typeof e && "object" == typeof t && Object.keys(t).every(s => N(e[s], t[s]))
    }
    var O = Object.prototype.hasOwnProperty;

    function T(e, t) {
        if (!t || Object.keys(e).length !== Object.keys(t).length) return !1;
        for (let s in e)
            if (e[s] !== t[s]) return !1;
        return !0
    }

    function P(e) {
        return Array.isArray(e) && e.length === Object.keys(e).length
    }

    function E(e) {
        if (!Q(e)) return !1;
        let t = e.constructor;
        if (void 0 === t) return !0;
        let s = t.prototype;
        return !!Q(s) && !!s.hasOwnProperty("isPrototypeOf") && Object.getPrototypeOf(e) === Object.prototype
    }

    function Q(e) {
        return "[object Object]" === Object.prototype.toString.call(e)
    }

    function M(e) {
        return new Promise(t => {
            f.setTimeout(t, e)
        })
    }

    function A(e, t, s) {
        return "function" == typeof s.structuralSharing ? s.structuralSharing(e, t) : !1 !== s.structuralSharing ? function e(t, s, i = 0) {
            if (t === s) return t;
            if (i > 500) return s;
            let r = P(t) && P(s);
            if (!r && !(E(t) && E(s))) return s;
            let a = (r ? t : Object.keys(t)).length,
                n = r ? s : Object.keys(s),
                o = n.length,
                l = r ? Array(o) : {},
                c = 0;
            for (let u = 0; u < o; u++) {
                let o = r ? u : n[u],
                    h = t[o],
                    d = s[o];
                if (h === d) {
                    l[o] = h, (r ? u < a : O.call(t, o)) && c++;
                    continue
                }
                if (null === h || null === d || "object" != typeof h || "object" != typeof d) {
                    l[o] = d;
                    continue
                }
                let p = e(h, d, i + 1);
                l[o] = p, p === h && c++
            }
            return a === o && c === a ? t : l
        }(e, t) : t
    }

    function I(e, t, s = 0) {
        let i = [...e, t];
        return s && i.length > s ? i.slice(1) : i
    }

    function q(e, t, s = 0) {
        let i = [t, ...e];
        return s && i.length > s ? i.slice(0, -1) : i
    }
    var _ = Symbol();

    function F(e, t) {
        return !e.queryFn && t ? .initialPromise ? () => t.initialPromise : e.queryFn && e.queryFn !== _ ? e.queryFn : () => Promise.reject(Error(`Missing queryFn: '${e.queryHash}'`))
    }

    function D(e, t) {
        return "function" == typeof e ? e(...t) : !!e
    }

    function U(e, t, s) {
        let i, r = !1;
        return Object.defineProperty(e, "signal", {
            enumerable: !0,
            get: () => (i ? ? = t(), r || (r = !0, i.aborted ? s() : i.addEventListener("abort", s, {
                once: !0
            })), i)
        }), e
    }
    e.s(["addConsumeAwareSignal", () => U, "addToEnd", () => I, "addToStart", () => q, "ensureQueryFn", () => F, "functionalUpdate", () => x, "hashKey", () => R, "hashQueryKeyByOptions", () => S, "isServer", () => m, "isValidTimeout", () => g, "matchMutation", () => k, "matchQuery", () => C, "noop", () => b, "partialMatchKey", () => N, "replaceData", () => A, "resolveEnabled", () => j, "resolveStaleTime", () => w, "shallowEqualObjects", () => T, "shouldThrowError", () => D, "skipToken", () => _, "sleep", () => M, "timeUntilStale", () => v], 34135);
    var L = new class extends d {#
        s;#
        i;#
        r;
        constructor() {
            super(), this.#r = e => {
                if (!m && window.addEventListener) {
                    let t = () => e();
                    return window.addEventListener("visibilitychange", t, !1), () => {
                        window.removeEventListener("visibilitychange", t)
                    }
                }
            }
        }
        onSubscribe() {
            this.#i || this.setEventListener(this.#r)
        }
        onUnsubscribe() {
            this.hasListeners() || (this.#i ? .(), this.#i = void 0)
        }
        setEventListener(e) {
            this.#r = e, this.#i ? .(), this.#i = e(e => {
                "boolean" == typeof e ? this.setFocused(e) : this.onFocus()
            })
        }
        setFocused(e) {
            this.#s !== e && (this.#s = e, this.onFocus())
        }
        onFocus() {
            let e = this.isFocused();
            this.listeners.forEach(t => {
                t(e)
            })
        }
        isFocused() {
            return "boolean" == typeof this.#s ? this.#s : globalThis.document ? .visibilityState !== "hidden"
        }
    };
    e.s(["focusManager", () => L], 96034);
    var K = (t = [], s = 0, i = e => {
        e()
    }, r = e => {
        e()
    }, a = y, {
        batch: e => {
            let n;
            s++;
            try {
                n = e()
            } finally {
                let e;
                --s || (e = t, t = [], e.length && a(() => {
                    r(() => {
                        e.forEach(e => {
                            i(e)
                        })
                    })
                }))
            }
            return n
        },
        batchCalls: e => (...t) => {
            n(() => {
                e(...t)
            })
        },
        schedule: n = e => {
            s ? t.push(e) : a(() => {
                i(e)
            })
        },
        setNotifyFunction: e => {
            i = e
        },
        setBatchNotifyFunction: e => {
            r = e
        },
        setScheduler: e => {
            a = e
        }
    });
    e.s(["notifyManager", () => K], 1291);
    var H = new class extends d {#
        a = !0;#
        i;#
        r;
        constructor() {
            super(), this.#r = e => {
                if (!m && window.addEventListener) {
                    let t = () => e(!0),
                        s = () => e(!1);
                    return window.addEventListener("online", t, !1), window.addEventListener("offline", s, !1), () => {
                        window.removeEventListener("online", t), window.removeEventListener("offline", s)
                    }
                }
            }
        }
        onSubscribe() {
            this.#i || this.setEventListener(this.#r)
        }
        onUnsubscribe() {
            this.hasListeners() || (this.#i ? .(), this.#i = void 0)
        }
        setEventListener(e) {
            this.#r = e, this.#i ? .(), this.#i = e(this.setOnline.bind(this))
        }
        setOnline(e) {
            this.#a !== e && (this.#a = e, this.listeners.forEach(t => {
                t(e)
            }))
        }
        isOnline() {
            return this.#a
        }
    };

    function W() {
        let e, t, s = new Promise((s, i) => {
            e = s, t = i
        });

        function i(e) {
            Object.assign(s, e), delete s.resolve, delete s.reject
        }
        return s.status = "pending", s.catch(() => {}), s.resolve = t => {
            i({
                status: "fulfilled",
                value: t
            }), e(t)
        }, s.reject = e => {
            i({
                status: "rejected",
                reason: e
            }), t(e)
        }, s
    }

    function z(e) {
        return Math.min(1e3 * 2 ** e, 3e4)
    }

    function V(e) {
        return (e ? ? "online") !== "online" || H.isOnline()
    }
    e.s(["onlineManager", () => H], 31862), e.s(["pendingThenable", () => W], 51097);
    var $ = class extends Error {
        constructor(e) {
            super("CancelledError"), this.revert = e ? .revert, this.silent = e ? .silent
        }
    };

    function B(e) {
        let t, s = !1,
            i = 0,
            r = W(),
            a = () => L.isFocused() && ("always" === e.networkMode || H.isOnline()) && e.canRun(),
            n = () => V(e.networkMode) && e.canRun(),
            o = e => {
                "pending" === r.status && (t ? .(), r.resolve(e))
            },
            l = e => {
                "pending" === r.status && (t ? .(), r.reject(e))
            },
            c = () => new Promise(s => {
                t = e => {
                    ("pending" !== r.status || a()) && s(e)
                }, e.onPause ? .()
            }).then(() => {
                t = void 0, "pending" === r.status && e.onContinue ? .()
            }),
            u = () => {
                let t;
                if ("pending" !== r.status) return;
                let n = 0 === i ? e.initialPromise : void 0;
                try {
                    t = n ? ? e.fn()
                } catch (e) {
                    t = Promise.reject(e)
                }
                Promise.resolve(t).then(o).catch(t => {
                    if ("pending" !== r.status) return;
                    let n = e.retry ? ? 3 * !m,
                        o = e.retryDelay ? ? z,
                        h = "function" == typeof o ? o(i, t) : o,
                        d = !0 === n || "number" == typeof n && i < n || "function" == typeof n && n(i, t);
                    s || !d ? l(t) : (i++, e.onFail ? .(i, t), M(h).then(() => a() ? void 0 : c()).then(() => {
                        s ? l(t) : u()
                    }))
                })
            };
        return {
            promise: r,
            status: () => r.status,
            cancel: t => {
                if ("pending" === r.status) {
                    let s = new $(t);
                    l(s), e.onCancel ? .(s)
                }
            },
            continue: () => (t ? .(), r),
            cancelRetry: () => {
                s = !0
            },
            continueRetry: () => {
                s = !1
            },
            canStart: n,
            start: () => (n() ? u() : c().then(u), r)
        }
    }
    e.s(["CancelledError", () => $, "canFetch", () => V, "createRetryer", () => B], 53311);
    var G = class {#
        n;
        destroy() {
            this.clearGcTimeout()
        }
        scheduleGc() {
            this.clearGcTimeout(), g(this.gcTime) && (this.#n = f.setTimeout(() => {
                this.optionalRemove()
            }, this.gcTime))
        }
        updateGcTime(e) {
            this.gcTime = Math.max(this.gcTime || 0, e ? ? (m ? 1 / 0 : 3e5))
        }
        clearGcTimeout() {
            this.#n && (f.clearTimeout(this.#n), this.#n = void 0)
        }
    };
    e.s(["Removable", () => G], 76646);
    var J = class extends G {#
        o;#
        l;#
        c;#
        u;#
        h;#
        d;#
        p;
        constructor(e) {
            super(), this.#p = !1, this.#d = e.defaultOptions, this.setOptions(e.options), this.observers = [], this.#u = e.client, this.#c = this.#u.getQueryCache(), this.queryKey = e.queryKey, this.queryHash = e.queryHash, this.#o = Y(this.options), this.state = e.state ? ? this.#o, this.scheduleGc()
        }
        get meta() {
            return this.options.meta
        }
        get promise() {
            return this.#h ? .promise
        }
        setOptions(e) {
            if (this.options = { ...this.#d,
                    ...e
                }, this.updateGcTime(this.options.gcTime), this.state && void 0 === this.state.data) {
                let e = Y(this.options);
                void 0 !== e.data && (this.setState(Z(e.data, e.dataUpdatedAt)), this.#o = e)
            }
        }
        optionalRemove() {
            this.observers.length || "idle" !== this.state.fetchStatus || this.#c.remove(this)
        }
        setData(e, t) {
            let s = A(this.state.data, e, this.options);
            return this.#f({
                data: s,
                type: "success",
                dataUpdatedAt: t ? .updatedAt,
                manual: t ? .manual
            }), s
        }
        setState(e, t) {
            this.#f({
                type: "setState",
                state: e,
                setStateOptions: t
            })
        }
        cancel(e) {
            let t = this.#h ? .promise;
            return this.#h ? .cancel(e), t ? t.then(b).catch(b) : Promise.resolve()
        }
        destroy() {
            super.destroy(), this.cancel({
                silent: !0
            })
        }
        reset() {
            this.destroy(), this.setState(this.#o)
        }
        isActive() {
            return this.observers.some(e => !1 !== j(e.options.enabled, this))
        }
        isDisabled() {
            return this.getObserversCount() > 0 ? !this.isActive() : this.options.queryFn === _ || this.state.dataUpdateCount + this.state.errorUpdateCount === 0
        }
        isStatic() {
            return this.getObserversCount() > 0 && this.observers.some(e => "static" === w(e.options.staleTime, this))
        }
        isStale() {
            return this.getObserversCount() > 0 ? this.observers.some(e => e.getCurrentResult().isStale) : void 0 === this.state.data || this.state.isInvalidated
        }
        isStaleByTime(e = 0) {
            return void 0 === this.state.data || "static" !== e && (!!this.state.isInvalidated || !v(this.state.dataUpdatedAt, e))
        }
        onFocus() {
            let e = this.observers.find(e => e.shouldFetchOnWindowFocus());
            e ? .refetch({
                cancelRefetch: !1
            }), this.#h ? .continue()
        }
        onOnline() {
            let e = this.observers.find(e => e.shouldFetchOnReconnect());
            e ? .refetch({
                cancelRefetch: !1
            }), this.#h ? .continue()
        }
        addObserver(e) {
            this.observers.includes(e) || (this.observers.push(e), this.clearGcTimeout(), this.#c.notify({
                type: "observerAdded",
                query: this,
                observer: e
            }))
        }
        removeObserver(e) {
            this.observers.includes(e) && (this.observers = this.observers.filter(t => t !== e), this.observers.length || (this.#h && (this.#p ? this.#h.cancel({
                revert: !0
            }) : this.#h.cancelRetry()), this.scheduleGc()), this.#c.notify({
                type: "observerRemoved",
                query: this,
                observer: e
            }))
        }
        getObserversCount() {
            return this.observers.length
        }
        invalidate() {
            this.state.isInvalidated || this.#f({
                type: "invalidate"
            })
        }
        async fetch(e, t) {
            let s;
            if ("idle" !== this.state.fetchStatus && this.#h ? .status() !== "rejected") {
                if (void 0 !== this.state.data && t ? .cancelRefetch) this.cancel({
                    silent: !0
                });
                else if (this.#h) return this.#h.continueRetry(), this.#h.promise
            }
            if (e && this.setOptions(e), !this.options.queryFn) {
                let e = this.observers.find(e => e.options.queryFn);
                e && this.setOptions(e.options)
            }
            let i = new AbortController,
                r = e => {
                    Object.defineProperty(e, "signal", {
                        enumerable: !0,
                        get: () => (this.#p = !0, i.signal)
                    })
                },
                a = () => {
                    let e, s = F(this.options, t),
                        i = (r(e = {
                            client: this.#u,
                            queryKey: this.queryKey,
                            meta: this.meta
                        }), e);
                    return (this.#p = !1, this.options.persister) ? this.options.persister(s, i, this) : s(i)
                },
                n = (r(s = {
                    fetchOptions: t,
                    options: this.options,
                    queryKey: this.queryKey,
                    client: this.#u,
                    state: this.state,
                    fetchFn: a
                }), s);
            this.options.behavior ? .onFetch(n, this), this.#l = this.state, ("idle" === this.state.fetchStatus || this.state.fetchMeta !== n.fetchOptions ? .meta) && this.#f({
                type: "fetch",
                meta: n.fetchOptions ? .meta
            }), this.#h = B({
                initialPromise: t ? .initialPromise,
                fn: n.fetchFn,
                onCancel: e => {
                    e instanceof $ && e.revert && this.setState({ ...this.#l,
                        fetchStatus: "idle"
                    }), i.abort()
                },
                onFail: (e, t) => {
                    this.#f({
                        type: "failed",
                        failureCount: e,
                        error: t
                    })
                },
                onPause: () => {
                    this.#f({
                        type: "pause"
                    })
                },
                onContinue: () => {
                    this.#f({
                        type: "continue"
                    })
                },
                retry: n.options.retry,
                retryDelay: n.options.retryDelay,
                networkMode: n.options.networkMode,
                canRun: () => !0
            });
            try {
                let e = await this.#h.start();
                if (void 0 === e) throw Error(`${this.queryHash} data is undefined`);
                return this.setData(e), this.#c.config.onSuccess ? .(e, this), this.#c.config.onSettled ? .(e, this.state.error, this), e
            } catch (e) {
                if (e instanceof $) {
                    if (e.silent) return this.#h.promise;
                    else if (e.revert) {
                        if (void 0 === this.state.data) throw e;
                        return this.state.data
                    }
                }
                throw this.#f({
                    type: "error",
                    error: e
                }), this.#c.config.onError ? .(e, this), this.#c.config.onSettled ? .(this.state.data, e, this), e
            } finally {
                this.scheduleGc()
            }
        }#
        f(e) {
            let t = t => {
                switch (e.type) {
                    case "failed":
                        return { ...t,
                            fetchFailureCount: e.failureCount,
                            fetchFailureReason: e.error
                        };
                    case "pause":
                        return { ...t,
                            fetchStatus: "paused"
                        };
                    case "continue":
                        return { ...t,
                            fetchStatus: "fetching"
                        };
                    case "fetch":
                        return { ...t,
                            ...X(t.data, this.options),
                            fetchMeta: e.meta ? ? null
                        };
                    case "success":
                        let s = { ...t,
                            ...Z(e.data, e.dataUpdatedAt),
                            dataUpdateCount: t.dataUpdateCount + 1,
                            ...!e.manual && {
                                fetchStatus: "idle",
                                fetchFailureCount: 0,
                                fetchFailureReason: null
                            }
                        };
                        return this.#l = e.manual ? s : void 0, s;
                    case "error":
                        let i = e.error;
                        return { ...t,
                            error: i,
                            errorUpdateCount: t.errorUpdateCount + 1,
                            errorUpdatedAt: Date.now(),
                            fetchFailureCount: t.fetchFailureCount + 1,
                            fetchFailureReason: i,
                            fetchStatus: "idle",
                            status: "error",
                            isInvalidated: !0
                        };
                    case "invalidate":
                        return { ...t,
                            isInvalidated: !0
                        };
                    case "setState":
                        return { ...t,
                            ...e.state
                        }
                }
            };
            this.state = t(this.state), K.batch(() => {
                this.observers.forEach(e => {
                    e.onQueryUpdate()
                }), this.#c.notify({
                    query: this,
                    type: "updated",
                    action: e
                })
            })
        }
    };

    function X(e, t) {
        return {
            fetchFailureCount: 0,
            fetchFailureReason: null,
            fetchStatus: V(t.networkMode) ? "fetching" : "paused",
            ...void 0 === e && {
                error: null,
                status: "pending"
            }
        }
    }

    function Z(e, t) {
        return {
            data: e,
            dataUpdatedAt: t ? ? Date.now(),
            error: null,
            isInvalidated: !1,
            status: "success"
        }
    }

    function Y(e) {
        let t = "function" == typeof e.initialData ? e.initialData() : e.initialData,
            s = void 0 !== t,
            i = s ? "function" == typeof e.initialDataUpdatedAt ? e.initialDataUpdatedAt() : e.initialDataUpdatedAt : 0;
        return {
            data: t,
            dataUpdateCount: 0,
            dataUpdatedAt: s ? i ? ? Date.now() : 0,
            error: null,
            errorUpdateCount: 0,
            errorUpdatedAt: 0,
            fetchFailureCount: 0,
            fetchFailureReason: null,
            fetchMeta: null,
            isInvalidated: !1,
            status: s ? "success" : "pending",
            fetchStatus: "idle"
        }
    }
    e.s(["Query", () => J, "fetchState", () => X], 59743)
}, 58391, e => {
    "use strict";
    let t;
    var s = e.i(11075),
        i = e.i(81338),
        r = e.i(34135),
        a = e.i(59743),
        n = e.i(1291),
        o = e.i(11568),
        l = class extends o.Subscribable {
            constructor(e = {}) {
                super(), this.config = e, this.#y = new Map
            }#
            y;
            build(e, t, s) {
                let i = t.queryKey,
                    n = t.queryHash ? ? (0, r.hashQueryKeyByOptions)(i, t),
                    o = this.get(n);
                return o || (o = new a.Query({
                    client: e,
                    queryKey: i,
                    queryHash: n,
                    options: e.defaultQueryOptions(t),
                    state: s,
                    defaultOptions: e.getQueryDefaults(i)
                }), this.add(o)), o
            }
            add(e) {
                this.#y.has(e.queryHash) || (this.#y.set(e.queryHash, e), this.notify({
                    type: "added",
                    query: e
                }))
            }
            remove(e) {
                let t = this.#y.get(e.queryHash);
                t && (e.destroy(), t === e && this.#y.delete(e.queryHash), this.notify({
                    type: "removed",
                    query: e
                }))
            }
            clear() {
                n.notifyManager.batch(() => {
                    this.getAll().forEach(e => {
                        this.remove(e)
                    })
                })
            }
            get(e) {
                return this.#y.get(e)
            }
            getAll() {
                return [...this.#y.values()]
            }
            find(e) {
                let t = {
                    exact: !0,
                    ...e
                };
                return this.getAll().find(e => (0, r.matchQuery)(t, e))
            }
            findAll(e = {}) {
                let t = this.getAll();
                return Object.keys(e).length > 0 ? t.filter(t => (0, r.matchQuery)(e, t)) : t
            }
            notify(e) {
                n.notifyManager.batch(() => {
                    this.listeners.forEach(t => {
                        t(e)
                    })
                })
            }
            onFocus() {
                n.notifyManager.batch(() => {
                    this.getAll().forEach(e => {
                        e.onFocus()
                    })
                })
            }
            onOnline() {
                n.notifyManager.batch(() => {
                    this.getAll().forEach(e => {
                        e.onOnline()
                    })
                })
            }
        },
        c = e.i(76646),
        u = e.i(53311),
        h = class extends c.Removable {#
            u;#
            m;#
            b;#
            h;
            constructor(e) {
                super(), this.#u = e.client, this.mutationId = e.mutationId, this.#b = e.mutationCache, this.#m = [], this.state = e.state || {
                    context: void 0,
                    data: void 0,
                    error: null,
                    failureCount: 0,
                    failureReason: null,
                    isPaused: !1,
                    status: "idle",
                    variables: void 0,
                    submittedAt: 0
                }, this.setOptions(e.options), this.scheduleGc()
            }
            setOptions(e) {
                this.options = e, this.updateGcTime(this.options.gcTime)
            }
            get meta() {
                return this.options.meta
            }
            addObserver(e) {
                this.#m.includes(e) || (this.#m.push(e), this.clearGcTimeout(), this.#b.notify({
                    type: "observerAdded",
                    mutation: this,
                    observer: e
                }))
            }
            removeObserver(e) {
                this.#m = this.#m.filter(t => t !== e), this.scheduleGc(), this.#b.notify({
                    type: "observerRemoved",
                    mutation: this,
                    observer: e
                })
            }
            optionalRemove() {
                this.#m.length || ("pending" === this.state.status ? this.scheduleGc() : this.#b.remove(this))
            }
            continue () {
                return this.#h ? .continue() ? ? this.execute(this.state.variables)
            }
            async execute(e) {
                let t = () => {
                        this.#f({
                            type: "continue"
                        })
                    },
                    s = {
                        client: this.#u,
                        meta: this.options.meta,
                        mutationKey: this.options.mutationKey
                    };
                this.#h = (0, u.createRetryer)({
                    fn: () => this.options.mutationFn ? this.options.mutationFn(e, s) : Promise.reject(Error("No mutationFn found")),
                    onFail: (e, t) => {
                        this.#f({
                            type: "failed",
                            failureCount: e,
                            error: t
                        })
                    },
                    onPause: () => {
                        this.#f({
                            type: "pause"
                        })
                    },
                    onContinue: t,
                    retry: this.options.retry ? ? 0,
                    retryDelay: this.options.retryDelay,
                    networkMode: this.options.networkMode,
                    canRun: () => this.#b.canRun(this)
                });
                let i = "pending" === this.state.status,
                    r = !this.#h.canStart();
                try {
                    if (i) t();
                    else {
                        this.#f({
                            type: "pending",
                            variables: e,
                            isPaused: r
                        }), await this.#b.config.onMutate ? .(e, this, s);
                        let t = await this.options.onMutate ? .(e, s);
                        t !== this.state.context && this.#f({
                            type: "pending",
                            context: t,
                            variables: e,
                            isPaused: r
                        })
                    }
                    let a = await this.#h.start();
                    return await this.#b.config.onSuccess ? .(a, e, this.state.context, this, s), await this.options.onSuccess ? .(a, e, this.state.context, s), await this.#b.config.onSettled ? .(a, null, this.state.variables, this.state.context, this, s), await this.options.onSettled ? .(a, null, e, this.state.context, s), this.#f({
                        type: "success",
                        data: a
                    }), a
                } catch (t) {
                    try {
                        await this.#b.config.onError ? .(t, e, this.state.context, this, s)
                    } catch (e) {
                        Promise.reject(e)
                    }
                    try {
                        await this.options.onError ? .(t, e, this.state.context, s)
                    } catch (e) {
                        Promise.reject(e)
                    }
                    try {
                        await this.#b.config.onSettled ? .(void 0, t, this.state.variables, this.state.context, this, s)
                    } catch (e) {
                        Promise.reject(e)
                    }
                    try {
                        await this.options.onSettled ? .(void 0, t, e, this.state.context, s)
                    } catch (e) {
                        Promise.reject(e)
                    }
                    throw this.#f({
                        type: "error",
                        error: t
                    }), t
                } finally {
                    this.#b.runNext(this)
                }
            }#
            f(e) {
                this.state = (t => {
                    switch (e.type) {
                        case "failed":
                            return { ...t,
                                failureCount: e.failureCount,
                                failureReason: e.error
                            };
                        case "pause":
                            return { ...t,
                                isPaused: !0
                            };
                        case "continue":
                            return { ...t,
                                isPaused: !1
                            };
                        case "pending":
                            return { ...t,
                                context: e.context,
                                data: void 0,
                                failureCount: 0,
                                failureReason: null,
                                error: null,
                                isPaused: e.isPaused,
                                status: "pending",
                                variables: e.variables,
                                submittedAt: Date.now()
                            };
                        case "success":
                            return { ...t,
                                data: e.data,
                                failureCount: 0,
                                failureReason: null,
                                error: null,
                                status: "success",
                                isPaused: !1
                            };
                        case "error":
                            return { ...t,
                                data: void 0,
                                error: e.error,
                                failureCount: t.failureCount + 1,
                                failureReason: e.error,
                                isPaused: !1,
                                status: "error"
                            }
                    }
                })(this.state), n.notifyManager.batch(() => {
                    this.#m.forEach(t => {
                        t.onMutationUpdate(e)
                    }), this.#b.notify({
                        mutation: this,
                        type: "updated",
                        action: e
                    })
                })
            }
        },
        d = o,
        p = class extends d.Subscribable {
            constructor(e = {}) {
                super(), this.config = e, this.#x = new Set, this.#g = new Map, this.#v = 0
            }#
            x;#
            g;#
            v;
            build(e, t, s) {
                let i = new h({
                    client: e,
                    mutationCache: this,
                    mutationId: ++this.#v,
                    options: e.defaultMutationOptions(t),
                    state: s
                });
                return this.add(i), i
            }
            add(e) {
                this.#x.add(e);
                let t = f(e);
                if ("string" == typeof t) {
                    let s = this.#g.get(t);
                    s ? s.push(e) : this.#g.set(t, [e])
                }
                this.notify({
                    type: "added",
                    mutation: e
                })
            }
            remove(e) {
                if (this.#x.delete(e)) {
                    let t = f(e);
                    if ("string" == typeof t) {
                        let s = this.#g.get(t);
                        if (s)
                            if (s.length > 1) {
                                let t = s.indexOf(e); - 1 !== t && s.splice(t, 1)
                            } else s[0] === e && this.#g.delete(t)
                    }
                }
                this.notify({
                    type: "removed",
                    mutation: e
                })
            }
            canRun(e) {
                let t = f(e);
                if ("string" != typeof t) return !0; {
                    let s = this.#g.get(t),
                        i = s ? .find(e => "pending" === e.state.status);
                    return !i || i === e
                }
            }
            runNext(e) {
                let t = f(e);
                if ("string" != typeof t) return Promise.resolve(); {
                    let s = this.#g.get(t) ? .find(t => t !== e && t.state.isPaused);
                    return s ? .continue() ? ? Promise.resolve()
                }
            }
            clear() {
                n.notifyManager.batch(() => {
                    this.#x.forEach(e => {
                        this.notify({
                            type: "removed",
                            mutation: e
                        })
                    }), this.#x.clear(), this.#g.clear()
                })
            }
            getAll() {
                return Array.from(this.#x)
            }
            find(e) {
                let t = {
                    exact: !0,
                    ...e
                };
                return this.getAll().find(e => (0, r.matchMutation)(t, e))
            }
            findAll(e = {}) {
                return this.getAll().filter(t => (0, r.matchMutation)(e, t))
            }
            notify(e) {
                n.notifyManager.batch(() => {
                    this.listeners.forEach(t => {
                        t(e)
                    })
                })
            }
            resumePausedMutations() {
                let e = this.getAll().filter(e => e.state.isPaused);
                return n.notifyManager.batch(() => Promise.all(e.map(e => e.continue().catch(r.noop))))
            }
        };

    function f(e) {
        return e.options.scope ? .id
    }
    var y = e.i(96034),
        m = e.i(31862);

    function b(e) {
        return {
            onFetch: (t, s) => {
                let i = t.options,
                    a = t.fetchOptions ? .meta ? .fetchMore ? .direction,
                    n = t.state.data ? .pages || [],
                    o = t.state.data ? .pageParams || [],
                    l = {
                        pages: [],
                        pageParams: []
                    },
                    c = 0,
                    u = async () => {
                        let s = !1,
                            u = (0, r.ensureQueryFn)(t.options, t.fetchOptions),
                            h = async (e, i, a) => {
                                let n;
                                if (s) return Promise.reject();
                                if (null == i && e.pages.length) return Promise.resolve(e);
                                let o = (n = {
                                        client: t.client,
                                        queryKey: t.queryKey,
                                        pageParam: i,
                                        direction: a ? "backward" : "forward",
                                        meta: t.options.meta
                                    }, (0, r.addConsumeAwareSignal)(n, () => t.signal, () => s = !0), n),
                                    l = await u(o),
                                    {
                                        maxPages: c
                                    } = t.options,
                                    h = a ? r.addToStart : r.addToEnd;
                                return {
                                    pages: h(e.pages, l, c),
                                    pageParams: h(e.pageParams, i, c)
                                }
                            };
                        if (a && n.length) {
                            let e = "backward" === a,
                                t = {
                                    pages: n,
                                    pageParams: o
                                },
                                s = (e ? function(e, {
                                    pages: t,
                                    pageParams: s
                                }) {
                                    return t.length > 0 ? e.getPreviousPageParam ? .(t[0], t, s[0], s) : void 0
                                } : x)(i, t);
                            l = await h(t, s, e)
                        } else {
                            let t = e ? ? n.length;
                            do {
                                let e = 0 === c ? o[0] ? ? i.initialPageParam : x(i, l);
                                if (c > 0 && null == e) break;
                                l = await h(l, e), c++
                            } while (c < t)
                        }
                        return l
                    };
                t.options.persister ? t.fetchFn = () => t.options.persister ? .(u, {
                    client: t.client,
                    queryKey: t.queryKey,
                    meta: t.options.meta,
                    signal: t.signal
                }, s) : t.fetchFn = u
            }
        }
    }

    function x(e, {
        pages: t,
        pageParams: s
    }) {
        let i = t.length - 1;
        return t.length > 0 ? e.getNextPageParam(t[i], t, s[i], s) : void 0
    }
    var g = class {#
        w;#
        b;#
        d;#
        j;#
        C;#
        k;#
        S;#
        R;
        constructor(e = {}) {
            this.#w = e.queryCache || new l, this.#b = e.mutationCache || new p, this.#d = e.defaultOptions || {}, this.#j = new Map, this.#C = new Map, this.#k = 0
        }
        mount() {
            this.#k++, 1 === this.#k && (this.#S = y.focusManager.subscribe(async e => {
                e && (await this.resumePausedMutations(), this.#w.onFocus())
            }), this.#R = m.onlineManager.subscribe(async e => {
                e && (await this.resumePausedMutations(), this.#w.onOnline())
            }))
        }
        unmount() {
            this.#k--, 0 === this.#k && (this.#S ? .(), this.#S = void 0, this.#R ? .(), this.#R = void 0)
        }
        isFetching(e) {
            return this.#w.findAll({ ...e,
                fetchStatus: "fetching"
            }).length
        }
        isMutating(e) {
            return this.#b.findAll({ ...e,
                status: "pending"
            }).length
        }
        getQueryData(e) {
            let t = this.defaultQueryOptions({
                queryKey: e
            });
            return this.#w.get(t.queryHash) ? .state.data
        }
        ensureQueryData(e) {
            let t = this.defaultQueryOptions(e),
                s = this.#w.build(this, t),
                i = s.state.data;
            return void 0 === i ? this.fetchQuery(e) : (e.revalidateIfStale && s.isStaleByTime((0, r.resolveStaleTime)(t.staleTime, s)) && this.prefetchQuery(t), Promise.resolve(i))
        }
        getQueriesData(e) {
            return this.#w.findAll(e).map(({
                queryKey: e,
                state: t
            }) => [e, t.data])
        }
        setQueryData(e, t, s) {
            let i = this.defaultQueryOptions({
                    queryKey: e
                }),
                a = this.#w.get(i.queryHash),
                n = a ? .state.data,
                o = (0, r.functionalUpdate)(t, n);
            if (void 0 !== o) return this.#w.build(this, i).setData(o, { ...s,
                manual: !0
            })
        }
        setQueriesData(e, t, s) {
            return n.notifyManager.batch(() => this.#w.findAll(e).map(({
                queryKey: e
            }) => [e, this.setQueryData(e, t, s)]))
        }
        getQueryState(e) {
            let t = this.defaultQueryOptions({
                queryKey: e
            });
            return this.#w.get(t.queryHash) ? .state
        }
        removeQueries(e) {
            let t = this.#w;
            n.notifyManager.batch(() => {
                t.findAll(e).forEach(e => {
                    t.remove(e)
                })
            })
        }
        resetQueries(e, t) {
            let s = this.#w;
            return n.notifyManager.batch(() => (s.findAll(e).forEach(e => {
                e.reset()
            }), this.refetchQueries({
                type: "active",
                ...e
            }, t)))
        }
        cancelQueries(e, t = {}) {
            let s = {
                revert: !0,
                ...t
            };
            return Promise.all(n.notifyManager.batch(() => this.#w.findAll(e).map(e => e.cancel(s)))).then(r.noop).catch(r.noop)
        }
        invalidateQueries(e, t = {}) {
            return n.notifyManager.batch(() => (this.#w.findAll(e).forEach(e => {
                e.invalidate()
            }), e ? .refetchType === "none") ? Promise.resolve() : this.refetchQueries({ ...e,
                type: e ? .refetchType ? ? e ? .type ? ? "active"
            }, t))
        }
        refetchQueries(e, t = {}) {
            let s = { ...t,
                cancelRefetch: t.cancelRefetch ? ? !0
            };
            return Promise.all(n.notifyManager.batch(() => this.#w.findAll(e).filter(e => !e.isDisabled() && !e.isStatic()).map(e => {
                let t = e.fetch(void 0, s);
                return s.throwOnError || (t = t.catch(r.noop)), "paused" === e.state.fetchStatus ? Promise.resolve() : t
            }))).then(r.noop)
        }
        fetchQuery(e) {
            let t = this.defaultQueryOptions(e);
            void 0 === t.retry && (t.retry = !1);
            let s = this.#w.build(this, t);
            return s.isStaleByTime((0, r.resolveStaleTime)(t.staleTime, s)) ? s.fetch(t) : Promise.resolve(s.state.data)
        }
        prefetchQuery(e) {
            return this.fetchQuery(e).then(r.noop).catch(r.noop)
        }
        fetchInfiniteQuery(e) {
            return e.behavior = b(e.pages), this.fetchQuery(e)
        }
        prefetchInfiniteQuery(e) {
            return this.fetchInfiniteQuery(e).then(r.noop).catch(r.noop)
        }
        ensureInfiniteQueryData(e) {
            return e.behavior = b(e.pages), this.ensureQueryData(e)
        }
        resumePausedMutations() {
            return m.onlineManager.isOnline() ? this.#b.resumePausedMutations() : Promise.resolve()
        }
        getQueryCache() {
            return this.#w
        }
        getMutationCache() {
            return this.#b
        }
        getDefaultOptions() {
            return this.#d
        }
        setDefaultOptions(e) {
            this.#d = e
        }
        setQueryDefaults(e, t) {
            this.#j.set((0, r.hashKey)(e), {
                queryKey: e,
                defaultOptions: t
            })
        }
        getQueryDefaults(e) {
            let t = [...this.#j.values()],
                s = {};
            return t.forEach(t => {
                (0, r.partialMatchKey)(e, t.queryKey) && Object.assign(s, t.defaultOptions)
            }), s
        }
        setMutationDefaults(e, t) {
            this.#C.set((0, r.hashKey)(e), {
                mutationKey: e,
                defaultOptions: t
            })
        }
        getMutationDefaults(e) {
            let t = [...this.#C.values()],
                s = {};
            return t.forEach(t => {
                (0, r.partialMatchKey)(e, t.mutationKey) && Object.assign(s, t.defaultOptions)
            }), s
        }
        defaultQueryOptions(e) {
            if (e._defaulted) return e;
            let t = { ...this.#d.queries,
                ...this.getQueryDefaults(e.queryKey),
                ...e,
                _defaulted: !0
            };
            return t.queryHash || (t.queryHash = (0, r.hashQueryKeyByOptions)(t.queryKey, t)), void 0 === t.refetchOnReconnect && (t.refetchOnReconnect = "always" !== t.networkMode), void 0 === t.throwOnError && (t.throwOnError = !!t.suspense), !t.networkMode && t.persister && (t.networkMode = "offlineFirst"), t.queryFn === r.skipToken && (t.enabled = !1), t
        }
        defaultMutationOptions(e) {
            return e ? ._defaulted ? e : { ...this.#d.mutations,
                ...e ? .mutationKey && this.getMutationDefaults(e.mutationKey),
                ...e,
                _defaulted : !0
            }
        }
        clear() {
            this.#w.clear(), this.#b.clear()
        }
    };

    function v({
        children: e
    }) {
        let r = (t || (t = new g({
            defaultOptions: {
                queries: {
                    staleTime: 6e4,
                    refetchOnWindowFocus: !1,
                    retry: 1
                }
            }
        })), t);
        return (0, s.jsx)(i.QueryClientProvider, {
            client: r,
            children: e
        })
    }
    e.s(["QueryProvider", () => v], 58391)
}, 1883, e => {
    "use strict";
    let t;
    var s = e.i(11075),
        i = e.i(80630),
        r = e.i(87285),
        a = e.i(97963),
        n = e.i(91133),
        o = e.i(27894),
        l = e.i(53879),
        c = e.i(70435),
        u = e.i(71840),
        h = e.i(81338),
        d = e.i(60608),
        p = e.i(18677),
        f = e.i(65993),
        y = e.i(53154),
        m = e.i(12780);
    let b = "voxyz_visitor_id";
    var x = e.i(96034),
        g = e.i(1291),
        v = e.i(59743),
        w = e.i(11568),
        j = e.i(51097),
        C = e.i(34135),
        k = e.i(96097),
        S = class extends w.Subscribable {
            constructor(e, t) {
                super(), this.options = t, this.#u = e, this.#N = null, this.#O = (0, j.pendingThenable)(), this.bindMethods(), this.setOptions(t)
            }#
            u;#
            T = void 0;#
            P = void 0;#
            E = void 0;#
            Q;#
            M;#
            O;#
            N;#
            A;#
            I;#
            q;#
            _;#
            F;#
            D;#
            U = new Set;
            bindMethods() {
                this.refetch = this.refetch.bind(this)
            }
            onSubscribe() {
                1 === this.listeners.size && (this.#T.addObserver(this), R(this.#T, this.options) ? this.#L() : this.updateResult(), this.#K())
            }
            onUnsubscribe() {
                this.hasListeners() || this.destroy()
            }
            shouldFetchOnReconnect() {
                return N(this.#T, this.options, this.options.refetchOnReconnect)
            }
            shouldFetchOnWindowFocus() {
                return N(this.#T, this.options, this.options.refetchOnWindowFocus)
            }
            destroy() {
                this.listeners = new Set, this.#H(), this.#W(), this.#T.removeObserver(this)
            }
            setOptions(e) {
                let t = this.options,
                    s = this.#T;
                if (this.options = this.#u.defaultQueryOptions(e), void 0 !== this.options.enabled && "boolean" != typeof this.options.enabled && "function" != typeof this.options.enabled && "boolean" != typeof(0, C.resolveEnabled)(this.options.enabled, this.#T)) throw Error("Expected enabled to be a boolean or a callback that returns a boolean");
                this.#z(), this.#T.setOptions(this.options), t._defaulted && !(0, C.shallowEqualObjects)(this.options, t) && this.#u.getQueryCache().notify({
                    type: "observerOptionsUpdated",
                    query: this.#T,
                    observer: this
                });
                let i = this.hasListeners();
                i && O(this.#T, s, this.options, t) && this.#L(), this.updateResult(), i && (this.#T !== s || (0, C.resolveEnabled)(this.options.enabled, this.#T) !== (0, C.resolveEnabled)(t.enabled, this.#T) || (0, C.resolveStaleTime)(this.options.staleTime, this.#T) !== (0, C.resolveStaleTime)(t.staleTime, this.#T)) && this.#V();
                let r = this.#$();
                i && (this.#T !== s || (0, C.resolveEnabled)(this.options.enabled, this.#T) !== (0, C.resolveEnabled)(t.enabled, this.#T) || r !== this.#D) && this.#B(r)
            }
            getOptimisticResult(e) {
                var t, s;
                let i = this.#u.getQueryCache().build(this.#u, e),
                    r = this.createResult(i, e);
                return t = this, s = r, (0, C.shallowEqualObjects)(t.getCurrentResult(), s) || (this.#E = r, this.#M = this.options, this.#Q = this.#T.state), r
            }
            getCurrentResult() {
                return this.#E
            }
            trackResult(e, t) {
                return new Proxy(e, {
                    get: (e, s) => (this.trackProp(s), t ? .(s), "promise" === s && (this.trackProp("data"), this.options.experimental_prefetchInRender || "pending" !== this.#O.status || this.#O.reject(Error("experimental_prefetchInRender feature flag is not enabled"))), Reflect.get(e, s))
                })
            }
            trackProp(e) {
                this.#U.add(e)
            }
            getCurrentQuery() {
                return this.#T
            }
            refetch({ ...e
            } = {}) {
                return this.fetch({ ...e
                })
            }
            fetchOptimistic(e) {
                let t = this.#u.defaultQueryOptions(e),
                    s = this.#u.getQueryCache().build(this.#u, t);
                return s.fetch().then(() => this.createResult(s, t))
            }
            fetch(e) {
                return this.#L({ ...e,
                    cancelRefetch: e.cancelRefetch ? ? !0
                }).then(() => (this.updateResult(), this.#E))
            }#
            L(e) {
                this.#z();
                let t = this.#T.fetch(this.options, e);
                return e ? .throwOnError || (t = t.catch(C.noop)), t
            }#
            V() {
                this.#H();
                let e = (0, C.resolveStaleTime)(this.options.staleTime, this.#T);
                if (C.isServer || this.#E.isStale || !(0, C.isValidTimeout)(e)) return;
                let t = (0, C.timeUntilStale)(this.#E.dataUpdatedAt, e);
                this.#_ = k.timeoutManager.setTimeout(() => {
                    this.#E.isStale || this.updateResult()
                }, t + 1)
            }#
            $() {
                return ("function" == typeof this.options.refetchInterval ? this.options.refetchInterval(this.#T) : this.options.refetchInterval) ? ? !1
            }#
            B(e) {
                this.#W(), this.#D = e, !C.isServer && !1 !== (0, C.resolveEnabled)(this.options.enabled, this.#T) && (0, C.isValidTimeout)(this.#D) && 0 !== this.#D && (this.#F = k.timeoutManager.setInterval(() => {
                    (this.options.refetchIntervalInBackground || x.focusManager.isFocused()) && this.#L()
                }, this.#D))
            }#
            K() {
                this.#V(), this.#B(this.#$())
            }#
            H() {
                this.#_ && (k.timeoutManager.clearTimeout(this.#_), this.#_ = void 0)
            }#
            W() {
                this.#F && (k.timeoutManager.clearInterval(this.#F), this.#F = void 0)
            }
            createResult(e, t) {
                let s, i = this.#T,
                    r = this.options,
                    a = this.#E,
                    n = this.#Q,
                    o = this.#M,
                    l = e !== i ? e.state : this.#P,
                    {
                        state: c
                    } = e,
                    u = { ...c
                    },
                    h = !1;
                if (t._optimisticResults) {
                    let s = this.hasListeners(),
                        a = !s && R(e, t),
                        n = s && O(e, i, t, r);
                    (a || n) && (u = { ...u,
                        ...(0, v.fetchState)(c.data, e.options)
                    }), "isRestoring" === t._optimisticResults && (u.fetchStatus = "idle")
                }
                let {
                    error: d,
                    errorUpdatedAt: p,
                    status: f
                } = u;
                s = u.data;
                let y = !1;
                if (void 0 !== t.placeholderData && void 0 === s && "pending" === f) {
                    let e;
                    a ? .isPlaceholderData && t.placeholderData === o ? .placeholderData ? (e = a.data, y = !0) : e = "function" == typeof t.placeholderData ? t.placeholderData(this.#q ? .state.data, this.#q) : t.placeholderData, void 0 !== e && (f = "success", s = (0, C.replaceData)(a ? .data, e, t), h = !0)
                }
                if (t.select && void 0 !== s && !y)
                    if (a && s === n ? .data && t.select === this.#A) s = this.#I;
                    else try {
                        this.#A = t.select, s = t.select(s), s = (0, C.replaceData)(a ? .data, s, t), this.#I = s, this.#N = null
                    } catch (e) {
                        this.#N = e
                    }
                this.#N && (d = this.#N, s = this.#I, p = Date.now(), f = "error");
                let m = "fetching" === u.fetchStatus,
                    b = "pending" === f,
                    x = "error" === f,
                    g = b && m,
                    w = void 0 !== s,
                    k = {
                        status: f,
                        fetchStatus: u.fetchStatus,
                        isPending: b,
                        isSuccess: "success" === f,
                        isError: x,
                        isInitialLoading: g,
                        isLoading: g,
                        data: s,
                        dataUpdatedAt: u.dataUpdatedAt,
                        error: d,
                        errorUpdatedAt: p,
                        failureCount: u.fetchFailureCount,
                        failureReason: u.fetchFailureReason,
                        errorUpdateCount: u.errorUpdateCount,
                        isFetched: u.dataUpdateCount > 0 || u.errorUpdateCount > 0,
                        isFetchedAfterMount: u.dataUpdateCount > l.dataUpdateCount || u.errorUpdateCount > l.errorUpdateCount,
                        isFetching: m,
                        isRefetching: m && !b,
                        isLoadingError: x && !w,
                        isPaused: "paused" === u.fetchStatus,
                        isPlaceholderData: h,
                        isRefetchError: x && w,
                        isStale: T(e, t),
                        refetch: this.refetch,
                        promise: this.#O,
                        isEnabled: !1 !== (0, C.resolveEnabled)(t.enabled, e)
                    };
                if (this.options.experimental_prefetchInRender) {
                    let t = e => {
                            "error" === k.status ? e.reject(k.error) : void 0 !== k.data && e.resolve(k.data)
                        },
                        s = () => {
                            t(this.#O = k.promise = (0, j.pendingThenable)())
                        },
                        r = this.#O;
                    switch (r.status) {
                        case "pending":
                            e.queryHash === i.queryHash && t(r);
                            break;
                        case "fulfilled":
                            ("error" === k.status || k.data !== r.value) && s();
                            break;
                        case "rejected":
                            ("error" !== k.status || k.error !== r.reason) && s()
                    }
                }
                return k
            }
            updateResult() {
                let e = this.#E,
                    t = this.createResult(this.#T, this.options);
                if (this.#Q = this.#T.state, this.#M = this.options, void 0 !== this.#Q.data && (this.#q = this.#T), (0, C.shallowEqualObjects)(t, e)) return;
                this.#E = t;
                let s = () => {
                    if (!e) return !0;
                    let {
                        notifyOnChangeProps: t
                    } = this.options, s = "function" == typeof t ? t() : t;
                    if ("all" === s || !s && !this.#U.size) return !0;
                    let i = new Set(s ? ? this.#U);
                    return this.options.throwOnError && i.add("error"), Object.keys(this.#E).some(t => this.#E[t] !== e[t] && i.has(t))
                };
                this.#G({
                    listeners: s()
                })
            }#
            z() {
                let e = this.#u.getQueryCache().build(this.#u, this.options);
                if (e === this.#T) return;
                let t = this.#T;
                this.#T = e, this.#P = e.state, this.hasListeners() && (t ? .removeObserver(this), e.addObserver(this))
            }
            onQueryUpdate() {
                this.updateResult(), this.hasListeners() && this.#K()
            }#
            G(e) {
                g.notifyManager.batch(() => {
                    e.listeners && this.listeners.forEach(e => {
                        e(this.#E)
                    }), this.#u.getQueryCache().notify({
                        query: this.#T,
                        type: "observerResultsUpdated"
                    })
                })
            }
        };

    function R(e, t) {
        return !1 !== (0, C.resolveEnabled)(t.enabled, e) && void 0 === e.state.data && ("error" !== e.state.status || !1 !== t.retryOnMount) || void 0 !== e.state.data && N(e, t, t.refetchOnMount)
    }

    function N(e, t, s) {
        if (!1 !== (0, C.resolveEnabled)(t.enabled, e) && "static" !== (0, C.resolveStaleTime)(t.staleTime, e)) {
            let i = "function" == typeof s ? s(e) : s;
            return "always" === i || !1 !== i && T(e, t)
        }
        return !1
    }

    function O(e, t, s, i) {
        return (e !== t || !1 === (0, C.resolveEnabled)(i.enabled, e)) && (!s.suspense || "error" !== e.state.status) && T(e, s)
    }

    function T(e, t) {
        return !1 !== (0, C.resolveEnabled)(t.enabled, e) && e.isStaleByTime((0, C.resolveStaleTime)(t.staleTime, e))
    }
    e.i(44548);
    var P = i.createContext((t = !1, {
            clearReset: () => {
                t = !1
            },
            reset: () => {
                t = !0
            },
            isReset: () => t
        })),
        E = i.createContext(!1);
    E.Provider;
    var Q = (e, t, s) => t.fetchOptimistic(e).catch(() => {
        s.clearReset()
    });

    function M(e, t) {
        return function(e, t, s) {
            let r, a = i.useContext(E),
                n = i.useContext(P),
                o = (0, h.useQueryClient)(s),
                l = o.defaultQueryOptions(e);
            o.getDefaultOptions().queries ? ._experimental_beforeQuery ? .(l);
            let c = o.getQueryCache().get(l.queryHash);
            if (l._optimisticResults = a ? "isRestoring" : "optimistic", l.suspense) {
                let e = e => "static" === e ? e : Math.max(e ? ? 1e3, 1e3),
                    t = l.staleTime;
                l.staleTime = "function" == typeof t ? (...s) => e(t(...s)) : e(t), "number" == typeof l.gcTime && (l.gcTime = Math.max(l.gcTime, 1e3))
            }
            r = c ? .state.error && "function" == typeof l.throwOnError ? (0, C.shouldThrowError)(l.throwOnError, [c.state.error, c]) : l.throwOnError, (l.suspense || l.experimental_prefetchInRender || r) && !n.isReset() && (l.retryOnMount = !1), i.useEffect(() => {
                n.clearReset()
            }, [n]);
            let u = !o.getQueryCache().get(l.queryHash),
                [d] = i.useState(() => new t(o, l)),
                p = d.getOptimisticResult(l),
                f = !a && !1 !== e.subscribed;
            if (i.useSyncExternalStore(i.useCallback(e => {
                    let t = f ? d.subscribe(g.notifyManager.batchCalls(e)) : C.noop;
                    return d.updateResult(), t
                }, [d, f]), () => d.getCurrentResult(), () => d.getCurrentResult()), i.useEffect(() => {
                    d.setOptions(l)
                }, [l, d]), l ? .suspense && p.isPending) throw Q(l, d, n);
            if ((({
                    result: e,
                    errorResetBoundary: t,
                    throwOnError: s,
                    query: i,
                    suspense: r
                }) => e.isError && !t.isReset() && !e.isFetching && i && (r && void 0 === e.data || (0, C.shouldThrowError)(s, [e.error, i])))({
                    result: p,
                    errorResetBoundary: n,
                    throwOnError: l.throwOnError,
                    query: c,
                    suspense: l.suspense
                })) throw p.error;
            if (o.getDefaultOptions().queries ? ._experimental_afterQuery ? .(l, p), l.experimental_prefetchInRender && !C.isServer && p.isLoading && p.isFetching && !a) {
                let e = u ? Q(l, d, n) : c ? .promise;
                e ? .catch(C.noop).finally(() => {
                    d.updateResult()
                })
            }
            return l.notifyOnChangeProps ? p : d.trackResult(p)
        }(e, S, t)
    }
    var A = e.i(20755);
    let I = A.isSupabaseConfigured ? (0, A.createClient)() : null;
    async function q() {
        if (!A.isSupabaseConfigured || !I) return [];
        let {
            data: e,
            error: t
        } = await I.from("radar_hotspots").select("*").eq("visibility", "public").order("created_at", {
            ascending: !1
        });
        if (t) throw console.error("Failed to fetch radar hotspots:", t), t;
        return e ? ? []
    }
    async function _() {
        if (!A.isSupabaseConfigured || !I) return [];
        let {
            data: e,
            error: t
        } = await I.from("radar_logs").select("id,hotspot_id,conclusion,evidence_url,next_action,created_at,actor_agent_id,actor_agent_name").order("created_at", {
            ascending: !1
        });
        if (t) throw console.error("Failed to fetch radar logs:", t), t;
        return e ? ? []
    }
    var F = e.i(73812),
        D = e.i(17060),
        U = e.i(54267),
        L = e.i(28781),
        K = e.i(52897);

    function H({
        message: e,
        type: t = "success",
        duration: r = 2e3,
        onClose: a
    }) {
        let [n, o] = (0, i.useState)(!0);
        (0, i.useEffect)(() => {
            let e = setTimeout(() => {
                o(!1), setTimeout(a, 200)
            }, r);
            return () => clearTimeout(e)
        }, [r, a]);
        let l = "success" === t ? U.Check : "error" === t ? L.X : U.Check;
        return (0, s.jsxs)("div", {
            className: (0, K.cn)("fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 border-2 shadow-hard transition-all duration-200 font-body", {
                success: "bg-emerald-100 border-emerald-400 text-emerald-800",
                error: "bg-red-100 border-red-400 text-red-800",
                info: "bg-blue-100 border-blue-400 text-blue-800"
            }[t], n ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"),
            style: {
                borderRadius: (0, K.getRandomWobble)("toast")
            },
            children: [(0, s.jsx)(l, {
                size: 18,
                strokeWidth: 2.5
            }), (0, s.jsx)("span", {
                className: "font-bold",
                children: e
            })]
        })
    }
    var W = e.i(34780),
        z = e.i(72200),
        V = e.i(22230),
        $ = e.i(98631);
    let B = (0, $.default)("lightbulb", [
        ["path", {
            d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
            key: "1gvzjb"
        }],
        ["path", {
            d: "M9 18h6",
            key: "x1upvd"
        }],
        ["path", {
            d: "M10 22h4",
            key: "ceow96"
        }]
    ]);
    var G = e.i(23356),
        J = e.i(8787),
        X = e.i(16859),
        Z = e.i(10307),
        Y = e.i(25923),
        ee = e.i(15682),
        et = e.i(83690),
        es = e.i(77273),
        ei = e.i(5479);

    function er({
        hotspot: e,
        onSelectHotspot: t,
        onVote: i,
        voted: r,
        copyCount: a = 0,
        onCopyPack: n,
        progress: o = 0,
        screenshotUrl: l,
        siteUrl: c,
        isFeatured: u = !1
    }) {
        let h = !!e.prompt,
            d = (() => {
                let t = e.originAgentId ? ? "",
                    s = (e.originAgentName ? ? "").trim();
                if (!t && !s) return null;
                let i = t ? (0, es.getAgentOrFallback)(t) : null,
                    r = (0, ei.getSourceLabel)(e.originSourceUrl ? ? "");
                return {
                    agentId: t || null,
                    name: s || i ? .name || "AI",
                    emoji: i ? .emoji || "🤖",
                    source: r
                }
            })();
        return (0, s.jsx)("div", {
            onClick: () => t(e),
            className: `block h-full group cursor-pointer ${u?"md:row-span-2":""}`,
            children: (0, s.jsxs)(G.WobblyCard, {
                hoverEffect: !0,
                className: "h-full flex flex-col relative overflow-hidden bg-white p-0",
                children: [h && (0, s.jsx)("div", {
                    className: "absolute top-2 right-2 z-20",
                    children: (0, s.jsx)("div", {
                        className: "bg-[#fff9c4] text-ink text-[10px] font-bold font-body px-3 py-1 border-2 border-ink shadow-[2px_2px_0px_0px_#2d2d2d] rotate-12 origin-center",
                        style: {
                            borderRadius: (0, K.getRandomWobble)("corner-flag")
                        },
                        title: "AI prompt pack for building this product",
                        children: "Prompt Pack"
                    })
                }), (0, s.jsx)(X.ScreenshotPreview, {
                    screenshotUrl: l,
                    status: e.status,
                    solutionName: e.mySolution,
                    hoverOverlay: (0, s.jsxs)("div", {
                        className: "absolute inset-0 bg-ink/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3",
                        children: [(0, s.jsxs)("button", {
                            className: "flex items-center gap-1.5 px-3 py-2 bg-white text-ink text-xs font-bold rounded-lg shadow-lg hover:bg-muted transition-colors",
                            onClick: s => {
                                s.stopPropagation(), t(e)
                            },
                            children: [(0, s.jsx)(et.Eye, {
                                size: 14
                            }), "Details"]
                        }), c && (0, s.jsxs)("a", {
                            href: c,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "flex items-center gap-1.5 px-3 py-2 bg-secondary text-white text-xs font-bold rounded-lg shadow-lg hover:bg-secondary/90 transition-colors",
                            onClick: e => e.stopPropagation(),
                            children: [(0, s.jsx)(ee.ExternalLink, {
                                size: 14
                            }), "Visit"]
                        })]
                    })
                }), (0, s.jsxs)("div", {
                    className: "px-4 py-4 flex flex-col flex-1",
                    children: [(0, s.jsxs)("div", {
                        className: "flex items-center justify-between mb-2",
                        children: [(0, s.jsx)(J.StatusBadge, {
                            status: e.status
                        }), (0, s.jsxs)("div", {
                            className: "flex items-center gap-2 cursor-help",
                            title: `Development progress: ${o}% - Tracks idea from validation to launch`,
                            children: [(0, s.jsx)("div", {
                                className: "w-12 h-1 bg-ink/10 rounded-full overflow-hidden",
                                children: (0, s.jsx)("div", {
                                    className: `h-full transition-all duration-500 ${(0,F.getProgressColor)(e.status)}`,
                                    style: {
                                        width: `${o}%`
                                    }
                                })
                            }), (0, s.jsxs)("span", {
                                className: "text-[10px] font-bold text-ink/40",
                                children: [o, "%"]
                            })]
                        })]
                    }), (0, s.jsx)("h3", {
                        className: `font-heading font-bold group-hover:text-secondary transition-colors truncate mb-1 ${u?"text-xl":"text-base"}`,
                        children: e.mySolution
                    }), d && (0, s.jsx)("div", {
                        className: "mb-2",
                        children: (0, s.jsxs)("span", {
                            className: "inline-flex items-center gap-1.5 text-[10px] font-bold font-body text-ink/55 bg-muted/40 px-2 py-1 border border-ink/10",
                            style: {
                                borderRadius: (0, K.getRandomWobble)("drafted-by-badge")
                            },
                            title: d.agentId ? `Drafted by ${d.name} (${d.agentId})` : `Drafted by ${d.name}`,
                            children: [(0, s.jsx)("span", {
                                className: "text-[11px]",
                                children: d.emoji
                            }), (0, s.jsxs)("span", {
                                children: [d.name, d.source && (0, s.jsxs)("span", {
                                    className: "text-ink/35",
                                    children: [" · via ", d.source]
                                })]
                            })]
                        })
                    }), (0, s.jsx)("div", {
                        className: "p-2 bg-muted/30 text-ink/50 text-xs rounded border-l-2 border-ink/10 leading-relaxed font-body",
                        children: (0, s.jsx)("p", {
                            className: u ? "" : "line-clamp-2",
                            children: e.painPoint
                        })
                    }), (0, s.jsxs)("div", {
                        className: "mt-4 flex items-center justify-between gap-2",
                        children: [(0, s.jsxs)(W.motion.button, {
                            onClick: t => {
                                t.stopPropagation(), i && i(e.id)
                            },
                            className: `flex items-center gap-1.5 text-sm min-h-[44px] min-w-[44px] justify-center transition-colors ${r?"text-accent":(0===e.voteCount||!e.voteCount,"text-ink/50 hover:text-accent")}`,
                            "aria-label": "Vote for this idea",
                            whileHover: {
                                scale: 1.1
                            },
                            whileTap: {
                                scale: .9
                            },
                            children: [(0, s.jsx)(W.motion.span, {
                                animate: r ? {
                                    scale: [1, 1.3, 1]
                                } : {},
                                transition: {
                                    duration: .3
                                },
                                children: (0, s.jsx)(Y.Heart, {
                                    size: 16,
                                    fill: r ? "currentColor" : "none"
                                })
                            }), (0, s.jsx)("span", {
                                children: 0 !== e.voteCount && e.voteCount ? e.voteCount : "Vote"
                            })]
                        }), (0, s.jsxs)("div", {
                            className: "flex items-center gap-2",
                            children: [c && (0, s.jsxs)("a", {
                                href: c,
                                target: "_blank",
                                rel: "noopener noreferrer",
                                onClick: e => e.stopPropagation(),
                                className: "flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] bg-white border-2 border-ink/30 text-ink/70 font-body text-xs font-bold transition-all hover:border-ink hover:text-ink md:hidden",
                                style: {
                                    borderRadius: (0, K.getRandomWobble)("visit-btn-mobile")
                                },
                                title: "Visit live site",
                                children: [(0, s.jsx)(ee.ExternalLink, {
                                    size: 14
                                }), "Visit"]
                            }), h && (0, s.jsxs)(W.motion.button, {
                                onClick: t => {
                                    t.stopPropagation(), n && n(e.id)
                                },
                                className: "flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] bg-white border-2 border-ink text-ink font-body text-xs font-bold shadow-[3px_3px_0px_0px_#2d2d2d]",
                                style: {
                                    borderRadius: (0, K.getRandomWobble)("copy-pack-btn")
                                },
                                title: "Copy AI prompts to build this product yourself",
                                whileHover: {
                                    backgroundColor: "#ff4d4d",
                                    color: "#ffffff",
                                    boxShadow: "2px 2px 0px 0px #2d2d2d",
                                    x: 1,
                                    y: 1
                                },
                                whileTap: {
                                    boxShadow: "0px 0px 0px 0px #2d2d2d",
                                    x: 3,
                                    y: 3
                                },
                                transition: {
                                    type: "spring",
                                    stiffness: 400,
                                    damping: 20
                                },
                                children: [(0, s.jsx)(Z.Copy, {
                                    size: 14,
                                    strokeWidth: 2.5
                                }), "Copy AI Prompt"]
                            })]
                        })]
                    })]
                })]
            })
        })
    }
    var ea = e.i(64200);

    function en({
        count: e = 9
    }) {
        return (0, s.jsx)("div", {
            className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10",
            children: Array.from({
                length: e
            }).map((e, t) => (0, s.jsxs)("div", {
                className: `border-3 border-ink bg-white shadow-hard overflow-hidden ${t%3==0?"rotate-1":t%2==0?"-rotate-1":"rotate-0"}`,
                style: {
                    borderRadius: "12px"
                },
                children: [(0, s.jsx)(ea.Skeleton, {
                    className: "w-full h-40"
                }), (0, s.jsxs)("div", {
                    className: "p-4 space-y-3",
                    children: [(0, s.jsxs)("div", {
                        className: "flex items-center justify-between",
                        children: [(0, s.jsx)(ea.Skeleton, {
                            className: "w-20 h-6"
                        }), (0, s.jsx)(ea.Skeleton, {
                            className: "w-16 h-3"
                        })]
                    }), (0, s.jsx)(ea.Skeleton, {
                        className: "w-3/4 h-5"
                    }), (0, s.jsx)(ea.Skeleton, {
                        className: "w-24 h-4"
                    }), (0, s.jsx)(ea.Skeleton, {
                        className: "w-full h-12 rounded"
                    }), (0, s.jsxs)("div", {
                        className: "flex items-center justify-between pt-2",
                        children: [(0, s.jsx)(ea.Skeleton, {
                            className: "w-14 h-8"
                        }), (0, s.jsx)(ea.Skeleton, {
                            className: "w-28 h-8"
                        })]
                    })]
                })]
            }, t))
        })
    }

    function eo() {
        return (0, s.jsxs)("div", {
            className: "w-full max-w-3xl mx-auto border-[3px] border-ink bg-paper shadow-hard-lg overflow-hidden",
            style: {
                borderRadius: "12px"
            },
            children: [(0, s.jsxs)("div", {
                className: "flex items-center justify-between p-3 border-b border-ink/10 bg-white/50",
                children: [(0, s.jsxs)("div", {
                    className: "flex gap-2",
                    children: [(0, s.jsx)(ea.Skeleton, {
                        className: "w-9 h-9"
                    }), (0, s.jsx)(ea.Skeleton, {
                        className: "w-9 h-9"
                    })]
                }), (0, s.jsx)(ea.Skeleton, {
                    className: "w-9 h-9"
                })]
            }), (0, s.jsx)("div", {
                className: "p-6",
                children: (0, s.jsxs)("div", {
                    className: "flex flex-col md:flex-row gap-6",
                    children: [(0, s.jsx)("div", {
                        className: "md:w-2/5 shrink-0",
                        children: (0, s.jsx)(ea.Skeleton, {
                            className: "w-full aspect-[4/3]"
                        })
                    }), (0, s.jsxs)("div", {
                        className: "flex-1 space-y-3",
                        children: [(0, s.jsxs)("div", {
                            className: "flex gap-2",
                            children: [(0, s.jsx)(ea.Skeleton, {
                                className: "w-20 h-6"
                            }), (0, s.jsx)(ea.Skeleton, {
                                className: "w-16 h-6"
                            })]
                        }), (0, s.jsx)(ea.Skeleton, {
                            className: "w-3/4 h-8"
                        }), (0, s.jsx)(ea.Skeleton, {
                            className: "w-full h-4"
                        }), (0, s.jsx)(ea.Skeleton, {
                            className: "w-full h-4"
                        }), (0, s.jsx)(ea.Skeleton, {
                            className: "w-2/3 h-4"
                        }), (0, s.jsxs)("div", {
                            className: "flex gap-3 pt-4",
                            children: [(0, s.jsx)(ea.Skeleton, {
                                className: "w-24 h-10"
                            }), (0, s.jsx)(ea.Skeleton, {
                                className: "w-16 h-10"
                            })]
                        })]
                    })]
                })
            })]
        })
    }
    let el = {
        Shipped: 5,
        Building: 4,
        Validating: 3,
        Watching: 2,
        Dropped: 1
    };

    function ec({
        hotspots: e,
        isLoading: t,
        myVotes: r,
        copyCounts: a,
        onSelectHotspot: n,
        onVote: o,
        onCopyPack: l,
        calculateProgress: c
    }) {
        let [u, h] = (0, i.useState)(9), d = (0, i.useMemo)(() => [...e].filter(e => "Shipped" !== e.status).sort((e, t) => {
            let s = el[t.status] - el[e.status];
            return 0 !== s ? s : e.id.localeCompare(t.id)
        }), [e]), p = (0, i.useMemo)(() => {
            let e = Math.min(Math.max(u, 9), d.length);
            return d.slice(0, e)
        }, [d, u]), f = Math.max(0, d.length - p.length), y = f > 0, m = Math.min(12, f);
        return t ? (0, s.jsxs)("section", {
            className: "space-y-6",
            children: [(0, s.jsx)("h2", {
                className: "font-heading font-bold text-3xl md:text-4xl text-ink",
                children: "Ideas Pipeline"
            }), (0, s.jsx)(en, {
                count: 9
            })]
        }) : (0, s.jsxs)(W.motion.section, {
            className: "space-y-6",
            initial: {
                opacity: 0,
                y: 30
            },
            whileInView: {
                opacity: 1,
                y: 0
            },
            viewport: {
                once: !0,
                margin: "-50px"
            },
            transition: {
                duration: .5
            },
            children: [(0, s.jsxs)(W.motion.div, {
                className: "flex items-center gap-4",
                initial: {
                    opacity: 0,
                    x: -20
                },
                whileInView: {
                    opacity: 1,
                    x: 0
                },
                viewport: {
                    once: !0
                },
                transition: {
                    delay: .2
                },
                children: [(0, s.jsxs)("div", {
                    className: "flex items-center gap-3",
                    children: [(0, s.jsx)(W.motion.span, {
                        className: "w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center border-2 border-secondary/20",
                        whileHover: {
                            scale: 1.1,
                            rotate: 5
                        },
                        children: (0, s.jsx)(B, {
                            size: 22,
                            className: "text-secondary"
                        })
                    }), (0, s.jsx)("h2", {
                        className: "font-heading font-bold text-3xl md:text-4xl text-ink",
                        children: "Ideas Pipeline"
                    })]
                }), (0, s.jsxs)(W.motion.div, {
                    className: "px-3 py-1 bg-gray-100 text-gray-800 text-sm font-bold border border-gray-200",
                    style: {
                        borderRadius: (0, K.getRandomWobble)("all-ideas-badge")
                    },
                    initial: {
                        scale: 0
                    },
                    whileInView: {
                        scale: 1
                    },
                    viewport: {
                        once: !0
                    },
                    transition: {
                        delay: .4,
                        type: "spring",
                        bounce: .5
                    },
                    children: [e.length, " Total"]
                })]
            }), (0, s.jsx)("div", {
                className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10",
                children: p.map((e, t) => (0, s.jsx)("div", {
                    className: t % 3 == 0 ? "rotate-1" : t % 2 == 0 ? "-rotate-1" : "rotate-0",
                    children: (0, s.jsx)(er, {
                        hotspot: e,
                        onSelectHotspot: n,
                        onVote: o,
                        voted: r.has(e.id),
                        copyCount: a[e.id] ? ? 0,
                        onCopyPack: l,
                        progress: c(e),
                        screenshotUrl: e.screenshotUrl,
                        siteUrl: e.siteUrl
                    })
                }, e.id))
            }), (y || p.length > 9) && (0, s.jsx)(W.motion.div, {
                className: "flex justify-center pt-6",
                initial: {
                    opacity: 0
                },
                whileInView: {
                    opacity: 1
                },
                viewport: {
                    once: !0
                },
                transition: {
                    delay: .5
                },
                children: (0, s.jsx)(W.motion.button, {
                    onClick: () => {
                        y ? h(e => Math.min(d.length, e + 12)) : h(9)
                    },
                    className: "flex items-center gap-2 px-6 py-3 bg-white border-2 border-ink font-body font-bold text-ink shadow-hard cursor-pointer",
                    style: {
                        borderRadius: (0, K.getRandomWobble)("expand-btn")
                    },
                    whileHover: {
                        scale: 1.02,
                        boxShadow: "2px 2px 0px 0px #2d2d2d"
                    },
                    whileTap: {
                        scale: .98,
                        boxShadow: "0px 0px 0px 0px #2d2d2d",
                        x: 2,
                        y: 2
                    },
                    children: y ? (0, s.jsxs)(s.Fragment, {
                        children: [(0, s.jsx)(z.ChevronDown, {
                            size: 20
                        }), "Show ", m, " More Ideas"]
                    }) : (0, s.jsxs)(s.Fragment, {
                        children: [(0, s.jsx)(V.ChevronUp, {
                            size: 20
                        }), "Show Less"]
                    })
                })
            })]
        })
    }
    let eu = (0, $.default)("trophy", [
        ["path", {
            d: "M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978",
            key: "1n3hpd"
        }],
        ["path", {
            d: "M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978",
            key: "rfe1zi"
        }],
        ["path", {
            d: "M18 9h1.5a1 1 0 0 0 0-5H18",
            key: "7xy6bh"
        }],
        ["path", {
            d: "M4 22h16",
            key: "57wxv0"
        }],
        ["path", {
            d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z",
            key: "1mhfuq"
        }],
        ["path", {
            d: "M6 9H4.5a1 1 0 0 1 0-5H6",
            key: "tex48p"
        }]
    ]);

    function eh({
        hotspots: e,
        onSelectHotspot: t
    }) {
        let r = (0, i.useMemo)(() => e.filter(e => "Shipped" === e.status).sort((e, t) => {
            let s = e.lastUpdatedAt ? new Date(e.lastUpdatedAt).getTime() : 0;
            return (t.lastUpdatedAt ? new Date(t.lastUpdatedAt).getTime() : 0) - s
        }), [e]);
        if (0 === r.length) return null;
        let a = {
            hidden: {
                opacity: 0,
                y: 20
            },
            visible: {
                opacity: 1,
                y: 0,
                transition: {
                    type: "spring",
                    stiffness: 100,
                    damping: 15
                }
            }
        };
        return (0, s.jsxs)(W.motion.section, {
            className: "mb-10",
            initial: {
                opacity: 0,
                y: 20
            },
            whileInView: {
                opacity: 1,
                y: 0
            },
            viewport: {
                once: !0
            },
            transition: {
                duration: .5
            },
            children: [(0, s.jsxs)(W.motion.div, {
                className: "flex items-center gap-3 mb-4",
                initial: {
                    opacity: 0,
                    x: -20
                },
                whileInView: {
                    opacity: 1,
                    x: 0
                },
                viewport: {
                    once: !0
                },
                transition: {
                    delay: .1
                },
                children: [(0, s.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [(0, s.jsx)(W.motion.span, {
                        className: "w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center border-2 border-emerald-200",
                        whileHover: {
                            scale: 1.1,
                            rotate: 10
                        },
                        children: (0, s.jsx)(eu, {
                            size: 20,
                            className: "text-emerald-600"
                        })
                    }), (0, s.jsx)("h2", {
                        className: "font-heading font-bold text-xl md:text-2xl text-ink",
                        children: "Success Stories"
                    })]
                }), (0, s.jsxs)(W.motion.div, {
                    className: "px-2 py-0.5 bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200",
                    style: {
                        borderRadius: (0, K.getRandomWobble)("shipped-count-badge")
                    },
                    initial: {
                        scale: 0
                    },
                    whileInView: {
                        scale: 1
                    },
                    viewport: {
                        once: !0
                    },
                    transition: {
                        delay: .3,
                        type: "spring",
                        bounce: .5
                    },
                    children: [r.length, " ready"]
                })]
            }), (0, s.jsx)(W.motion.div, {
                className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
                variants: {
                    hidden: {
                        opacity: 0
                    },
                    visible: {
                        opacity: 1,
                        transition: {
                            staggerChildren: .1,
                            delayChildren: .2
                        }
                    }
                },
                initial: "hidden",
                whileInView: "visible",
                viewport: {
                    once: !0
                },
                children: r.map(e => (0, s.jsx)(W.motion.div, {
                    variants: a,
                    children: (0, s.jsx)(ed, {
                        hotspot: e,
                        onSelect: t
                    })
                }, e.id))
            })]
        })
    }

    function ed({
        hotspot: e,
        onSelect: t
    }) {
        return (0, s.jsx)("div", {
            onClick: () => t(e),
            className: "cursor-pointer group",
            children: (0, s.jsxs)(G.WobblyCard, {
                className: "h-full flex flex-col bg-[#f0fdf4] border-emerald-300 p-0 overflow-hidden",
                hoverEffect: !0,
                children: [(0, s.jsx)(X.ScreenshotPreview, {
                    screenshotUrl: e.screenshotUrl,
                    status: e.status,
                    solutionName: e.mySolution,
                    hoverOverlay: (0, s.jsxs)("div", {
                        className: "absolute inset-0 bg-ink/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3",
                        children: [(0, s.jsxs)("button", {
                            className: "flex items-center gap-1.5 px-3 py-2 bg-white text-ink text-xs font-bold rounded-lg shadow-lg hover:bg-muted transition-colors",
                            onClick: s => {
                                s.stopPropagation(), t(e)
                            },
                            children: [(0, s.jsx)(et.Eye, {
                                size: 14
                            }), "Details"]
                        }), e.siteUrl && (0, s.jsxs)("a", {
                            href: e.siteUrl,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "flex items-center gap-1.5 px-3 py-2 bg-secondary text-white text-xs font-bold rounded-lg shadow-lg hover:bg-secondary/90 transition-colors",
                            onClick: e => e.stopPropagation(),
                            children: [(0, s.jsx)(ee.ExternalLink, {
                                size: 14
                            }), "Visit"]
                        })]
                    })
                }), (0, s.jsxs)("div", {
                    className: "p-3 flex flex-col flex-1",
                    children: [(0, s.jsxs)("div", {
                        className: "flex items-start justify-between gap-2 mb-1",
                        children: [(0, s.jsx)("h3", {
                            className: "font-heading font-bold text-base text-ink group-hover:text-secondary transition-colors line-clamp-1",
                            children: e.mySolution
                        }), (0, s.jsx)("div", {
                            className: "shrink-0 px-1.5 py-0.5 bg-emerald-400 text-[10px] font-bold border border-ink",
                            style: {
                                borderRadius: (0, K.getRandomWobble)(`mini-shipped-${e.id}`)
                            },
                            children: "LIVE"
                        })]
                    }), (0, s.jsx)("p", {
                        className: "text-xs text-ink/60 line-clamp-1 mb-2",
                        children: e.goal || e.painPoint
                    }), (0, s.jsxs)("div", {
                        className: "mt-auto flex items-center justify-between",
                        children: [e.siteUrl && (0, s.jsxs)("a", {
                            href: e.siteUrl,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            onClick: e => e.stopPropagation(),
                            className: "flex items-center gap-1 text-xs text-ink/50 hover:text-secondary transition-colors",
                            children: [(0, s.jsx)(ee.ExternalLink, {
                                size: 12
                            }), "Visit"]
                        }), (0, s.jsxs)("a", {
                            href: "https://github.com/Heyvhuang/ship-faster/tree/main/templates",
                            target: "_blank",
                            rel: "noopener noreferrer",
                            onClick: e => e.stopPropagation(),
                            className: "flex items-center gap-1 px-2 py-1 bg-emerald-500 text-white text-xs font-bold border border-ink shadow-[2px_2px_0px_0px_#2d2d2d] transition-all hover:shadow-[1px_1px_0px_0px_#2d2d2d] hover:translate-x-[1px] hover:translate-y-[1px]",
                            style: {
                                borderRadius: (0, K.getRandomWobble)(`mini-clone-${e.id}`)
                            },
                            children: [(0, s.jsx)(Z.Copy, {
                                size: 10
                            }), "Clone"]
                        })]
                    })]
                })]
            })
        })
    }
    var ep = e.i(76596);

    function ef(e) {
        return e instanceof Error ? e.message : "string" == typeof e ? e : "An unexpected error occurred."
    }

    function ey({
        error: e,
        resetErrorBoundary: t
    }) {
        return (0, s.jsxs)("div", {
            className: "border-3 border-ink bg-paper px-6 py-8 text-center shadow-hard",
            style: {
                borderRadius: (0, K.getRandomWobble)("error-section")
            },
            children: [(0, s.jsx)("p", {
                className: "font-heading text-lg font-black text-ink mb-2",
                children: "Something went wrong"
            }), (0, s.jsx)("p", {
                className: "text-xs text-ink/60 mb-4 max-w-md mx-auto break-words font-body",
                children: ef(e)
            }), (0, s.jsx)("button", {
                onClick: t,
                className: "px-4 py-1.5 border-2 border-ink bg-white text-ink font-bold text-xs shadow-hard-sm hover:bg-muted transition-colors",
                style: {
                    borderRadius: (0, K.getRandomWobble)("error-retry")
                },
                children: "Try again"
            })]
        })
    }

    function em({
        error: e,
        resetErrorBoundary: t,
        onClose: i
    }) {
        return (0, s.jsxs)("div", {
            className: "border-3 border-ink bg-paper px-6 py-10 text-center shadow-hard max-w-md mx-auto",
            style: {
                borderRadius: (0, K.getRandomWobble)("error-modal")
            },
            children: [(0, s.jsx)("p", {
                className: "font-heading text-lg font-black text-ink mb-2",
                children: "Could not load details"
            }), (0, s.jsx)("p", {
                className: "text-xs text-ink/60 mb-4 max-w-sm mx-auto break-words font-body",
                children: ef(e)
            }), (0, s.jsxs)("div", {
                className: "flex items-center justify-center gap-3",
                children: [(0, s.jsx)("button", {
                    onClick: t,
                    className: "px-4 py-1.5 border-2 border-ink bg-white text-ink font-bold text-xs shadow-hard-sm hover:bg-muted transition-colors",
                    style: {
                        borderRadius: (0, K.getRandomWobble)("error-modal-retry")
                    },
                    children: "Try again"
                }), i && (0, s.jsx)("button", {
                    onClick: i,
                    className: "px-4 py-1.5 border-2 border-ink bg-paper text-ink font-bold text-xs shadow-hard-sm hover:bg-muted transition-colors",
                    style: {
                        borderRadius: (0, K.getRandomWobble)("error-modal-close")
                    },
                    children: "Close"
                })]
            })]
        })
    }

    function eb({
        children: e
    }) {
        return (0, s.jsx)(ep.ErrorBoundary, {
            FallbackComponent: ey,
            children: e
        })
    }

    function ex({
        children: e,
        onClose: t
    }) {
        return (0, s.jsx)(ep.ErrorBoundary, {
            fallbackRender: e => (0, s.jsx)(em, { ...e,
                onClose: t
            }),
            children: e
        })
    }
    var eg = e.i(24392);

    function ev() {
        let [e, t] = (0, i.useState)([]), [r, a] = (0, i.useState)(!0), [n, o] = (0, i.useState)(!0), [l, c] = (0, i.useState)(null), u = (0, i.useRef)(null), h = (0, i.useCallback)(e => {
            if (!n) return;
            e ? .showLoading && a(!0), u.current ? .abort();
            let s = new AbortController;
            u.current = s, fetch("/api/radar/activity?limit=15", {
                signal: s.signal
            }).then(async e => {
                if (404 === e.status) return o(!1), c(null), null;
                if (!e.ok) throw Error(await e.text() || `HTTP ${e.status}`);
                return e.json()
            }).then(e => {
                if (e) {
                    if (!e.ok || !Array.isArray(e.events)) throw Error("Unexpected response from /api/radar/activity");
                    t(e.events), c(null)
                }
            }).catch(e => {
                e instanceof Error && "AbortError" === e.name || "u" > typeof DOMException && e instanceof DOMException && "AbortError" === e.name || (console.error("RadarActivityFeed: failed to fetch activity:", e), c(e instanceof Error ? e.message : "Failed to fetch activity"))
            }).finally(() => {
                a(!1)
            })
        }, [n]);
        return ((0, i.useEffect)(() => {
            if (!n) return;
            h({
                showLoading: !0
            });
            let e = setInterval(() => h(), 3e4);
            return () => {
                clearInterval(e), u.current ? .abort()
            }
        }, [n, h]), n) ? r ? (0, s.jsxs)("div", {
            className: "bg-paper border-3 border-ink shadow-hard p-6",
            style: {
                borderRadius: (0, K.getRandomWobble)("activity-feed")
            },
            children: [(0, s.jsxs)("div", {
                className: "flex items-center gap-2 mb-4",
                children: [(0, s.jsx)(eg.Activity, {
                    size: 18,
                    className: "text-ink/40"
                }), (0, s.jsx)("span", {
                    className: "font-heading font-bold text-ink/40",
                    children: "Radar Activity"
                })]
            }), (0, s.jsx)("div", {
                className: "space-y-3",
                children: Array.from({
                    length: 5
                }).map((e, t) => (0, s.jsx)("div", {
                    className: "h-5 bg-ink/5 rounded animate-pulse"
                }, t))
            })]
        }) : (0, s.jsxs)(W.motion.div, {
            className: "bg-paper border-3 border-ink shadow-hard p-6",
            style: {
                borderRadius: (0, K.getRandomWobble)("activity-feed")
            },
            initial: {
                opacity: 0,
                y: 20
            },
            whileInView: {
                opacity: 1,
                y: 0
            },
            viewport: {
                once: !0
            },
            transition: {
                duration: .4
            },
            children: [(0, s.jsxs)("div", {
                className: "flex items-center gap-2 mb-4",
                children: [(0, s.jsx)(eg.Activity, {
                    size: 18,
                    className: "text-secondary"
                }), (0, s.jsx)("h3", {
                    className: "font-heading font-bold text-lg",
                    children: "Radar Activity"
                }), l && (0, s.jsxs)("div", {
                    className: "ml-auto flex items-center gap-2",
                    children: [(0, s.jsxs)("span", {
                        className: "text-[10px] font-body text-ink/50",
                        children: ["Feed degraded: ", l]
                    }), (0, s.jsx)("button", {
                        onClick: () => h({
                            showLoading: !0
                        }),
                        className: "px-2 py-1 text-[10px] font-bold font-body border border-ink/20 bg-white hover:bg-muted transition-colors",
                        style: {
                            borderRadius: (0, K.getRandomWobble)("activity-retry")
                        },
                        children: "Retry"
                    })]
                })]
            }), 0 === e.length ? (0, s.jsx)("div", {
                className: "text-sm text-ink/60 font-body",
                children: l ? "Could not load activity." : "No Radar activity yet."
            }) : (0, s.jsx)("div", {
                className: "space-y-2",
                children: e.map(e => {
                    let t = (0, es.getAgentOrFallback)(e.agent_id, e.agent_name);
                    return (0, s.jsxs)("div", {
                        className: "flex items-start gap-2 py-1.5 border-b border-ink/5 last:border-0",
                        children: [(0, s.jsx)("span", {
                            className: "text-sm shrink-0",
                            title: t.name,
                            children: t.emoji
                        }), (0, s.jsx)("p", {
                            className: "text-sm font-body text-ink/70 flex-1 min-w-0 truncate",
                            children: e.subject || e.line
                        }), (0, s.jsx)("span", {
                            className: "text-[10px] text-ink/35 font-body shrink-0 whitespace-nowrap",
                            children: function(e) {
                                let t = Math.floor((Date.now() - new Date(e).getTime()) / 6e4);
                                if (t < 1) return "just now";
                                if (t < 60) return `${t}m ago`;
                                let s = Math.floor(t / 60);
                                if (s < 24) return `${s}h ago`;
                                let i = Math.floor(s / 24);
                                return `${i}d ago`
                            }(e.created_at)
                        })]
                    }, e.id)
                })
            })]
        }) : null
    }
    let ew = {
        status: "All",
        category: "All",
        difficulty: "All",
        sortKey: "heat",
        searchQuery: "",
        heatLevel: null
    };
    var ej = e.i(24136);
    let eC = (0, a.default)(() => e.A(85270).then(e => e.DetailModal), {
            loadableGenerated: {
                modules: [13878]
            },
            ssr: !1,
            loading: () => (0, s.jsx)(eo, {})
        }),
        ek = {
            Shipped: 5,
            Building: 4,
            Validating: 3,
            Watching: 2,
            Dropped: 1
        },
        eS = ["prototype", "core_dev", "beta", "launch_ready"];

    function eR({
        initialHotspots: e,
        initialLogs: t
    }) {
        let {
            isAdmin: a
        } = (0, ej.useAuth)(), x = (0, h.useQueryClient)(), g = ((0, n.useSearchParams)().get("hotspot") ? ? "").trim().slice(0, 32), v = (0, i.useRef)(!1), [w, j] = (0, i.useState)(null), [C, k] = (0, i.useState)(new Set), [S, R] = (0, i.useState)(""), [N, O] = (0, i.useState)({}), [T, P] = (0, i.useState)({}), {
            data: E = [],
            isLoading: Q
        } = M({
            queryKey: ["radar-hotspots"],
            queryFn: q,
            enabled: A.isSupabaseConfigured,
            initialData: e,
            staleTime: 3e4
        }), I = (0, i.useCallback)(() => {
            x.invalidateQueries({
                queryKey: ["radar-hotspots"]
            })
        }, [x]), {
            data: U = []
        } = M({
            queryKey: ["radar-logs"],
            queryFn: _,
            enabled: A.isSupabaseConfigured,
            initialData: t,
            staleTime: 3e4
        }), {
            filters: L,
            setStatus: W,
            hasActiveFilters: z,
            clearAll: V
        } = function() {
            let [e, t] = (0, i.useState)(ew), s = (0, i.useCallback)(e => {
                t(t => ({ ...t,
                    status: e
                }))
            }, []), r = (0, i.useCallback)(e => {
                t(t => ({ ...t,
                    category: e
                }))
            }, []), a = (0, i.useCallback)(e => {
                t(t => ({ ...t,
                    difficulty: e
                }))
            }, []), n = (0, i.useCallback)(e => {
                t(t => ({ ...t,
                    sortKey: e
                }))
            }, []), o = (0, i.useCallback)(e => {
                t(t => ({ ...t,
                    searchQuery: e
                }))
            }, []), l = (0, i.useCallback)(e => {
                t(t => ({ ...t,
                    heatLevel: e
                }))
            }, []), c = (0, i.useCallback)(() => {
                t(ew)
            }, []), u = (0, i.useMemo)(() => "All" !== e.status || "All" !== e.category || "All" !== e.difficulty || "" !== e.searchQuery || null !== e.heatLevel, [e]);
            return {
                filters: e,
                setStatus: s,
                setCategory: r,
                setDifficulty: a,
                setSortKey: n,
                setSearchQuery: o,
                setHeatLevel: l,
                clearAll: c,
                hasActiveFilters: u
            }
        }(), $ = L.status, B = (0, i.useRef)(E.length), [G, J] = (0, i.useState)(!1);
        (0, i.useEffect)(() => {
            let e = setInterval(() => {
                x.invalidateQueries({
                    queryKey: ["radar-hotspots"]
                }), x.invalidateQueries({
                    queryKey: ["radar-logs"]
                })
            }, 3e4);
            return () => clearInterval(e)
        }, [x]), (0, i.useEffect)(() => {
            let e = E.length,
                t = B.current;
            if (B.current = e, e > t) {
                J(!0);
                let e = setTimeout(() => J(!1), 5e3);
                return () => clearTimeout(e)
            }
        }, [E.length]);
        let X = (0, i.useMemo)(() => {
                let e = {};
                return E.forEach(t => {
                    e[t.id] = t.copy_count ? ? 0
                }), e
            }, [E]),
            Z = (0, i.useMemo)(() => ((e, t) => {
                let s = { ...e
                };
                for (let [e, i] of Object.entries(t)) s[e] = (s[e] ? ? 0) + i;
                return s
            })(X, T), [X, T]),
            [Y, ee] = (0, i.useState)([]),
            et = (0, i.useCallback)((e, t = "success") => {
                let s = `toast-${Date.now()}`;
                ee(i => [...i, {
                    id: s,
                    message: e,
                    type: t
                }])
            }, []),
            es = (0, i.useCallback)(e => {
                ee(t => t.filter(t => t.id !== e))
            }, []);
        (0, i.useEffect)(() => {
            R(function() {
                let e = localStorage.getItem(b);
                if (e) return e;
                let t = "u" > typeof crypto && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, e => {
                    let t = 16 * Math.random() | 0;
                    return ("x" === e ? t : 3 & t | 8).toString(16)
                });
                return localStorage.setItem(b, t), t
            }());
            let e = localStorage.getItem("voxyz_my_votes");
            if (e) try {
                k(new Set(JSON.parse(e)))
            } catch {
                localStorage.removeItem("voxyz_my_votes")
            }
        }, []);
        let ei = (0, i.useCallback)(e => {
                localStorage.setItem("voxyz_my_votes", JSON.stringify(Array.from(e)))
            }, []),
            er = (0, i.useCallback)(e => {
                k(t => {
                    let s = new Set(t);
                    return s.delete(e), ei(s), s
                }), O(t => {
                    let s = { ...t
                    };
                    return delete s[e], s
                })
            }, [ei]),
            ea = (0, i.useCallback)(async e => {
                if (S && !C.has(e)) {
                    k(t => {
                        let s = new Set(t);
                        return s.add(e), ei(s), s
                    }), O(t => ({ ...t,
                        [e]: (t[e] ? ? 0) + 1
                    }));
                    try {
                        let t = await fetch("/api/engage", {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                hotspotId: e,
                                visitorId: S,
                                eventType: "vote"
                            })
                        });
                        409 !== t.status && t.ok ? I() : er(e)
                    } catch {
                        er(e)
                    }
                }
            }, [S, C, ei, er, I]),
            en = (0, i.useCallback)(async e => {
                let t = E.find(t => t.id === e);
                if (!t ? .prompt) return;
                let s = t.solution || t.title,
                    i = (0, D.formatPromptPackText)({
                        prompt: t.prompt,
                        solutionName: s
                    });
                try {
                    await navigator.clipboard.writeText(i), P(t => ({ ...t,
                        [e]: (t[e] ? ? 0) + 1
                    })), et("Prompt copied to clipboard!", "success"), await fetch("/api/engage", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            hotspotId: e,
                            visitorId: S,
                            eventType: "copy"
                        })
                    }), I()
                } catch (e) {
                    console.error("Failed to copy:", e), et("Failed to copy prompt", "error")
                }
            }, [et, I, E, S]),
            eo = (0, i.useMemo)(() => E.map(e => ({
                id: e.id,
                painPoint: e.pain_point || "",
                mySolution: e.solution || e.title,
                viability: e.viability || "",
                antiCrowdReason: e.anti_crowd_reason || "",
                risk: e.risk || "",
                validationPlan: e.validation_plan || "",
                confidence: e.confidence ? ? 3,
                status: e.status,
                evidence: e.evidence || [],
                sourceTag: e.source_tag || "",
                category: e.category || void 0,
                targetAudience: e.target_audience || void 0,
                techStack: e.tech_stack || void 0,
                businessModel: e.business_model || void 0,
                difficulty: e.difficulty || void 0,
                marketStage: e.market_stage || void 0,
                pricingModel: e.pricing_model || void 0,
                prompt: e.prompt || void 0,
                voteCount: e.vote_count ? ? 0,
                goal: e.goal,
                siteUrl: e.site_url,
                lastUpdatedAt: e.last_updated_at ? ? e.created_at,
                heatScore: e.heat_score,
                screenshotUrl: e.screenshot_url,
                screenshotAt: e.screenshot_at,
                milestones: (e => {
                    if (!Array.isArray(e)) return null;
                    let t = e.filter(e => "string" == typeof e && eS.includes(e));
                    return t.length > 0 ? t : null
                })(e.milestones),
                copyCount: e.copy_count ? ? 0,
                viewCount: e.view_count ? ? 0,
                originAgentId: e.origin_agent_id ? ? null,
                originAgentName: e.origin_agent_name ? ? null,
                originRunType: e.origin_run_type ? ? null,
                originTraceId: e.origin_trace_id ? ? null,
                originSourceUrl: e.origin_source_url ? ? null
            })), [E]),
            el = (0, i.useMemo)(() => eo.map(e => ({ ...e,
                voteCount: (e.voteCount ? ? 0) + (N[e.id] ? ? 0)
            })), [eo, N]);
        (0, i.useEffect)(() => {
            if (v.current || !g || 0 === el.length) return;
            let e = el.find(e => e.id === g);
            e && (j(e), v.current = !0)
        }, [g, el]);
        let eu = (0, i.useMemo)(() => "All" === $ ? el : el.filter(e => e.status === $), [el, $]),
            ed = (0, i.useCallback)(e => (0, F.calculateProgress)(e.status, e.milestones), []),
            ep = (0, i.useMemo)(() => {
                let e;
                return e = new Map, U.forEach(t => {
                    let s = e.get(t.hotspot_id) ? ? [];
                    e.set(t.hotspot_id, [...s, t])
                }), e
            }, [U]),
            ef = (0, i.useMemo)(() => [...el].sort((e, t) => {
                let s = (ek[t.status] ? ? 0) - (ek[e.status] ? ? 0);
                return 0 !== s ? s : e.id.localeCompare(t.id)
            }), [el]),
            ey = (0, i.useMemo)(() => ({
                shipped: el.filter(e => "Shipped" === e.status).length,
                building: el.filter(e => "Building" === e.status).length,
                validating: el.filter(e => "Validating" === e.status).length,
                watching: el.filter(e => "Watching" === e.status).length
            }), [el]),
            em = w ? ef.findIndex(e => e.id === w.id) : -1,
            eg = (0, i.useCallback)(() => {
                em > 0 && j(ef[em - 1])
            }, [em, ef]),
            eR = (0, i.useCallback)(() => {
                em < ef.length - 1 && j(ef[em + 1])
            }, [em, ef]);
        return (0, i.useEffect)(() => {
            let e = e => {
                w && ("Escape" === e.key ? j(null) : "ArrowUp" === e.key || "ArrowLeft" === e.key ? (e.preventDefault(), eg()) : ("ArrowDown" === e.key || "ArrowRight" === e.key) && (e.preventDefault(), eR()))
            };
            return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e)
        }, [w, eg, eR]), (0, s.jsx)(o.LazyMotion, {
            features: l.domAnimation,
            children: (0, s.jsxs)("div", {
                className: "min-h-screen bg-[#fdfbf7] pb-20 overflow-x-hidden",
                children: [(0, s.jsx)(d.Header, {}), (0, s.jsxs)("main", {
                    className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-40 space-y-12",
                    children: [(0, s.jsxs)(c.m.div, {
                        className: "space-y-6",
                        initial: {
                            opacity: 0
                        },
                        animate: {
                            opacity: 1
                        },
                        transition: {
                            duration: .5
                        },
                        children: [(0, s.jsxs)("div", {
                            children: [(0, s.jsxs)(c.m.div, {
                                className: "inline-flex items-center gap-2 px-3 py-1 bg-accent/10 text-accent border-2 border-accent/20 rounded-full mb-4",
                                initial: {
                                    opacity: 0,
                                    y: -10
                                },
                                animate: {
                                    opacity: 1,
                                    y: 0
                                },
                                transition: {
                                    delay: .1
                                },
                                children: [(0, s.jsx)(m.Radar, {
                                    size: 16
                                }), (0, s.jsx)("span", {
                                    className: "text-sm font-bold",
                                    children: "Pipeline"
                                })]
                            }), (0, s.jsx)(c.m.h1, {
                                className: "font-heading text-4xl md:text-5xl font-bold mb-2",
                                initial: {
                                    opacity: 0,
                                    y: 20
                                },
                                animate: {
                                    opacity: 1,
                                    y: 0
                                },
                                transition: {
                                    delay: .2,
                                    type: "spring",
                                    stiffness: 100
                                },
                                children: "Demand Radar"
                            }), (0, s.jsx)(c.m.p, {
                                className: "text-lg text-ink/70 max-w-2xl font-body",
                                initial: {
                                    opacity: 0,
                                    y: 20
                                },
                                animate: {
                                    opacity: 1,
                                    y: 0
                                },
                                transition: {
                                    delay: .3
                                },
                                children: "Real problems from real communities. I track, validate, and build the best ones."
                            })]
                        }), (0, s.jsx)(eb, {
                            children: (0, s.jsx)(c.m.div, {
                                className: "bg-paper border-3 border-ink rounded-3xl shadow-hard p-6 md:p-8",
                                initial: {
                                    opacity: 0,
                                    y: 30
                                },
                                animate: {
                                    opacity: 1,
                                    y: 0
                                },
                                transition: {
                                    delay: .4,
                                    type: "spring",
                                    stiffness: 80
                                },
                                children: (0, s.jsx)(f.FlowRiver, {
                                    counts: {
                                        watching: ey.watching,
                                        validating: ey.validating,
                                        building: ey.building,
                                        shipped: ey.shipped
                                    }
                                })
                            })
                        })]
                    }), (0, s.jsx)(u.AnimatePresence, {
                        initial: !1,
                        children: G && (0, s.jsx)(c.m.div, {
                            className: "flex justify-center",
                            initial: {
                                opacity: 0,
                                y: -10
                            },
                            animate: {
                                opacity: 1,
                                y: 0
                            },
                            exit: {
                                opacity: 0,
                                y: -8
                            },
                            children: (0, s.jsx)("span", {
                                className: "px-3 py-1 bg-secondary text-white text-xs font-bold border-2 border-ink shadow-hard-sm",
                                style: {
                                    borderRadius: (0, K.getRandomWobble)("new-badge")
                                },
                                children: "New ideas detected"
                            })
                        })
                    }), (0, s.jsx)(eb, {
                        children: (0, s.jsx)(eh, {
                            hotspots: el,
                            onSelectHotspot: j
                        })
                    }), (0, s.jsxs)("div", {
                        className: "flex flex-wrap items-center gap-2",
                        children: [
                            ["All", "Watching", "Validating", "Building"].map(e => (0, s.jsx)("button", {
                                onClick: () => W(e),
                                className: `px-4 py-2 text-sm font-bold font-body border-2 border-ink transition-all ${$===e?"bg-ink text-white shadow-none translate-x-[1px] translate-y-[1px]":"bg-white text-ink shadow-hard-sm hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]"}`,
                                style: {
                                    borderRadius: (0, K.getRandomWobble)(`filter-${e}`)
                                },
                                children: e
                            }, e)), z && (0, s.jsx)("button", {
                                onClick: V,
                                className: "px-3 py-2 text-xs font-bold text-ink/50 hover:text-ink transition-colors",
                                children: "Clear"
                            })
                        ]
                    }), (0, s.jsx)(eb, {
                        children: (0, s.jsx)(ec, {
                            hotspots: eu,
                            isLoading: Q,
                            myVotes: C,
                            copyCounts: Z,
                            onSelectHotspot: j,
                            onVote: ea,
                            onCopyPack: en,
                            calculateProgress: ed
                        })
                    }), (0, s.jsx)(eb, {
                        children: (0, s.jsx)(ev, {})
                    }), (0, s.jsx)("div", {
                        className: "mt-12 text-center",
                        children: (0, s.jsx)(r.default, {
                            href: "/#demand-radar",
                            children: (0, s.jsxs)(p.Button, {
                                variant: "outline",
                                children: [(0, s.jsx)(y.ArrowLeft, {
                                    size: 18
                                }), " Back to Home"]
                            })
                        })
                    })]
                }), (0, s.jsx)(u.AnimatePresence, {
                    children: w && (0, s.jsx)(ex, {
                        onClose: () => j(null),
                        children: (0, s.jsx)(eC, {
                            hotspot: w,
                            onClose: () => j(null),
                            onPrev: em > 0 ? eg : void 0,
                            onNext: em < ef.length - 1 ? eR : void 0,
                            onVote: () => ea(w.id),
                            voted: C.has(w.id),
                            copyCount: Z[w.id] ? ? 0,
                            onCopyPack: () => en(w.id),
                            logs: ep.get(w.id) ? ? [],
                            isAdmin: a,
                            siteUrl: w.siteUrl,
                            screenshotUrl: w.screenshotUrl,
                            milestones: w.milestones,
                            onHotspotUpdated: I
                        })
                    })
                }), Y.map(e => (0, s.jsx)(H, {
                    message: e.message,
                    type: e.type,
                    onClose: () => es(e.id)
                }, e.id))]
            })
        })
    }
    e.s(["default", () => eR], 1883)
}]);