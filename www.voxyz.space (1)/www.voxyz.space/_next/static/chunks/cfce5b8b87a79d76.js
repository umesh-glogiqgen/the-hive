(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 56664, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "default", {
        enumerable: !0,
        get: function() {
            return o
        }
    });
    let r = e.r(80630),
        a = "u" < typeof window,
        s = a ? () => {} : r.useLayoutEffect,
        n = a ? () => {} : r.useEffect;

    function o(e) {
        let {
            headManager: t,
            reduceComponentsToState: i
        } = e;

        function o() {
            if (t && t.mountedInstances) {
                let e = r.Children.toArray(Array.from(t.mountedInstances).filter(Boolean));
                t.updateHead(i(e))
            }
        }
        return a && (t ? .mountedInstances ? .add(e.children), o()), s(() => (t ? .mountedInstances ? .add(e.children), () => {
            t ? .mountedInstances ? .delete(e.children)
        })), s(() => (t && (t._pendingUpdate = o), () => {
            t && (t._pendingUpdate = o)
        })), n(() => (t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null), () => {
            t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null)
        })), null
    }
}, 70945, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    });
    var r = {
        default: function() {
            return f
        },
        defaultHead: function() {
            return u
        }
    };
    for (var a in r) Object.defineProperty(i, a, {
        enumerable: !0,
        get: r[a]
    });
    let s = e.r(81258),
        n = e.r(44066),
        o = e.r(11075),
        l = n._(e.r(80630)),
        c = s._(e.r(56664)),
        d = e.r(37150);

    function u() {
        return [(0, o.jsx)("meta", {
            charSet: "utf-8"
        }, "charset"), (0, o.jsx)("meta", {
            name: "viewport",
            content: "width=device-width"
        }, "viewport")]
    }

    function p(e, t) {
        return "string" == typeof t || "number" == typeof t ? e : t.type === l.default.Fragment ? e.concat(l.default.Children.toArray(t.props.children).reduce((e, t) => "string" == typeof t || "number" == typeof t ? e : e.concat(t), [])) : e.concat(t)
    }
    e.r(63193);
    let h = ["name", "httpEquiv", "charSet", "itemProp"];

    function m(e) {
        let t, i, r, a;
        return e.reduce(p, []).reverse().concat(u().reverse()).filter((t = new Set, i = new Set, r = new Set, a = {}, e => {
            let s = !0,
                n = !1;
            if (e.key && "number" != typeof e.key && e.key.indexOf("$") > 0) {
                n = !0;
                let i = e.key.slice(e.key.indexOf("$") + 1);
                t.has(i) ? s = !1 : t.add(i)
            }
            switch (e.type) {
                case "title":
                case "base":
                    i.has(e.type) ? s = !1 : i.add(e.type);
                    break;
                case "meta":
                    for (let t = 0, i = h.length; t < i; t++) {
                        let i = h[t];
                        if (e.props.hasOwnProperty(i))
                            if ("charSet" === i) r.has(i) ? s = !1 : r.add(i);
                            else {
                                let t = e.props[i],
                                    r = a[i] || new Set;
                                ("name" !== i || !n) && r.has(t) ? s = !1 : (r.add(t), a[i] = r)
                            }
                    }
            }
            return s
        })).reverse().map((e, t) => {
            let i = e.key || t;
            return l.default.cloneElement(e, {
                key: i
            })
        })
    }
    let f = function({
        children: e
    }) {
        let t = (0, l.useContext)(d.HeadManagerContext);
        return (0, o.jsx)(c.default, {
            reduceComponentsToState: m,
            headManager: t,
            children: e
        })
    };
    ("function" == typeof i.default || "object" == typeof i.default && null !== i.default) && void 0 === i.default.__esModule && (Object.defineProperty(i.default, "__esModule", {
        value: !0
    }), Object.assign(i.default, i), t.exports = i.default)
}, 89328, (e, t, i) => {
    "use strict";

    function r({
        widthInt: e,
        heightInt: t,
        blurWidth: i,
        blurHeight: r,
        blurDataURL: a,
        objectFit: s
    }) {
        let n = i ? 40 * i : e,
            o = r ? 40 * r : t,
            l = n && o ? `viewBox='0 0 ${n} ${o}'` : "";
        return `%3Csvg xmlns='http://www.w3.org/2000/svg' ${l}%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='${l?"none":"contain"===s?"xMidYMid":"cover"===s?"xMidYMid slice":"none"}' style='filter: url(%23b);' href='${a}'/%3E%3C/svg%3E`
    }
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "getImageBlurSvg", {
        enumerable: !0,
        get: function() {
            return r
        }
    })
}, 93631, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    });
    var r = {
        VALID_LOADERS: function() {
            return s
        },
        imageConfigDefault: function() {
            return n
        }
    };
    for (var a in r) Object.defineProperty(i, a, {
        enumerable: !0,
        get: r[a]
    });
    let s = ["default", "imgix", "cloudinary", "akamai", "custom"],
        n = {
            deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
            imageSizes: [32, 48, 64, 96, 128, 256, 384],
            path: "/_next/image",
            loader: "default",
            loaderFile: "",
            domains: [],
            disableStaticImages: !1,
            minimumCacheTTL: 14400,
            formats: ["image/webp"],
            maximumRedirects: 3,
            maximumResponseBody: 5e7,
            dangerouslyAllowLocalIP: !1,
            dangerouslyAllowSVG: !1,
            contentSecurityPolicy: "script-src 'none'; frame-src 'none'; sandbox;",
            contentDispositionType: "attachment",
            localPatterns: void 0,
            remotePatterns: [],
            qualities: [75],
            unoptimized: !1
        }
}, 93504, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "getImgProps", {
        enumerable: !0,
        get: function() {
            return c
        }
    }), e.r(63193);
    let r = e.r(13151),
        a = e.r(89328),
        s = e.r(93631),
        n = ["-moz-initial", "fill", "none", "scale-down", void 0];

    function o(e) {
        return void 0 !== e.default
    }

    function l(e) {
        return void 0 === e ? e : "number" == typeof e ? Number.isFinite(e) ? e : NaN : "string" == typeof e && /^[0-9]+$/.test(e) ? parseInt(e, 10) : NaN
    }

    function c({
        src: e,
        sizes: t,
        unoptimized: i = !1,
        priority: c = !1,
        preload: d = !1,
        loading: u,
        className: p,
        quality: h,
        width: m,
        height: f,
        fill: g = !1,
        style: b,
        overrideSrc: x,
        onLoad: y,
        onLoadingComplete: v,
        placeholder: w = "empty",
        blurDataURL: k,
        fetchPriority: j,
        decoding: C = "async",
        layout: S,
        objectFit: _,
        objectPosition: P,
        lazyBoundary: N,
        lazyRoot: E,
        ...O
    }, R) {
        var M;
        let I, z, A, {
                imgConf: L,
                showAltText: T,
                blurComplete: F,
                defaultLoader: D
            } = R,
            G = L || s.imageConfigDefault;
        if ("allSizes" in G) I = G;
        else {
            let e = [...G.deviceSizes, ...G.imageSizes].sort((e, t) => e - t),
                t = G.deviceSizes.sort((e, t) => e - t),
                i = G.qualities ? .sort((e, t) => e - t);
            I = { ...G,
                allSizes: e,
                deviceSizes: t,
                qualities: i
            }
        }
        if (void 0 === D) throw Object.defineProperty(Error("images.loaderFile detected but the file is missing default export.\nRead more: https://nextjs.org/docs/messages/invalid-images-config"), "__NEXT_ERROR_CODE", {
            value: "E163",
            enumerable: !1,
            configurable: !0
        });
        let $ = O.loader || D;
        delete O.loader, delete O.srcSet;
        let B = "__next_img_default" in $;
        if (B) {
            if ("custom" === I.loader) throw Object.defineProperty(Error(`Image with src "${e}" is missing "loader" prop.
Read more: https://nextjs.org/docs/messages/next-image-missing-loader`), "__NEXT_ERROR_CODE", {
                value: "E252",
                enumerable: !1,
                configurable: !0
            })
        } else {
            let e = $;
            $ = t => {
                let {
                    config: i,
                    ...r
                } = t;
                return e(r)
            }
        }
        if (S) {
            "fill" === S && (g = !0);
            let e = {
                intrinsic: {
                    maxWidth: "100%",
                    height: "auto"
                },
                responsive: {
                    width: "100%",
                    height: "auto"
                }
            }[S];
            e && (b = { ...b,
                ...e
            });
            let i = {
                responsive: "100vw",
                fill: "100vw"
            }[S];
            i && !t && (t = i)
        }
        let U = "",
            q = l(m),
            W = l(f);
        if ((M = e) && "object" == typeof M && (o(M) || void 0 !== M.src)) {
            let t = o(e) ? e.default : e;
            if (!t.src) throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include src. Received ${JSON.stringify(t)}`), "__NEXT_ERROR_CODE", {
                value: "E460",
                enumerable: !1,
                configurable: !0
            });
            if (!t.height || !t.width) throw Object.defineProperty(Error(`An object should only be passed to the image component src parameter if it comes from a static image import. It must include height and width. Received ${JSON.stringify(t)}`), "__NEXT_ERROR_CODE", {
                value: "E48",
                enumerable: !1,
                configurable: !0
            });
            if (z = t.blurWidth, A = t.blurHeight, k = k || t.blurDataURL, U = t.src, !g)
                if (q || W) {
                    if (q && !W) {
                        let e = q / t.width;
                        W = Math.round(t.height * e)
                    } else if (!q && W) {
                        let e = W / t.height;
                        q = Math.round(t.width * e)
                    }
                } else q = t.width, W = t.height
        }
        let H = !c && !d && ("lazy" === u || void 0 === u);
        (!(e = "string" == typeof e ? e : U) || e.startsWith("data:") || e.startsWith("blob:")) && (i = !0, H = !1), I.unoptimized && (i = !0), B && !I.dangerouslyAllowSVG && e.split("?", 1)[0].endsWith(".svg") && (i = !0);
        let V = l(h),
            Y = Object.assign(g ? {
                position: "absolute",
                height: "100%",
                width: "100%",
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                objectFit: _,
                objectPosition: P
            } : {}, T ? {} : {
                color: "transparent"
            }, b),
            X = F || "empty" === w ? null : "blur" === w ? `url("data:image/svg+xml;charset=utf-8,${(0,a.getImageBlurSvg)({widthInt:q,heightInt:W,blurWidth:z,blurHeight:A,blurDataURL:k||"",objectFit:Y.objectFit})}")` : `url("${w}")`,
            J = n.includes(Y.objectFit) ? "fill" === Y.objectFit ? "100% 100%" : "cover" : Y.objectFit,
            Z = X ? {
                backgroundSize: J,
                backgroundPosition: Y.objectPosition || "50% 50%",
                backgroundRepeat: "no-repeat",
                backgroundImage: X
            } : {},
            K = function({
                config: e,
                src: t,
                unoptimized: i,
                width: a,
                quality: s,
                sizes: n,
                loader: o
            }) {
                if (i) {
                    let e = (0, r.getDeploymentId)();
                    if (t.startsWith("/") && !t.startsWith("//") && e) {
                        let i = t.includes("?") ? "&" : "?";
                        t = `${t}${i}dpl=${e}`
                    }
                    return {
                        src: t,
                        srcSet: void 0,
                        sizes: void 0
                    }
                }
                let {
                    widths: l,
                    kind: c
                } = function({
                    deviceSizes: e,
                    allSizes: t
                }, i, r) {
                    if (r) {
                        let i = /(^|\s)(1?\d?\d)vw/g,
                            a = [];
                        for (let e; e = i.exec(r);) a.push(parseInt(e[2]));
                        if (a.length) {
                            let i = .01 * Math.min(...a);
                            return {
                                widths: t.filter(t => t >= e[0] * i),
                                kind: "w"
                            }
                        }
                        return {
                            widths: t,
                            kind: "w"
                        }
                    }
                    return "number" != typeof i ? {
                        widths: e,
                        kind: "w"
                    } : {
                        widths: [...new Set([i, 2 * i].map(e => t.find(t => t >= e) || t[t.length - 1]))],
                        kind: "x"
                    }
                }(e, a, n), d = l.length - 1;
                return {
                    sizes: n || "w" !== c ? n : "100vw",
                    srcSet: l.map((i, r) => `${o({config:e,src:t,quality:s,width:i})} ${"w"===c?i:r+1}${c}`).join(", "),
                    src: o({
                        config: e,
                        src: t,
                        quality: s,
                        width: l[d]
                    })
                }
            }({
                config: I,
                src: e,
                unoptimized: i,
                width: q,
                quality: V,
                sizes: t,
                loader: $
            }),
            Q = H ? "lazy" : u;
        return {
            props: { ...O,
                loading: Q,
                fetchPriority: j,
                width: q,
                height: W,
                decoding: C,
                className: p,
                style: { ...Y,
                    ...Z
                },
                sizes: K.sizes,
                srcSet: K.srcSet,
                src: x || K.src
            },
            meta: {
                unoptimized: i,
                preload: d || c,
                placeholder: w,
                fill: g
            }
        }
    }
}, 69783, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "ImageConfigContext", {
        enumerable: !0,
        get: function() {
            return s
        }
    });
    let r = e.r(81258)._(e.r(80630)),
        a = e.r(93631),
        s = r.default.createContext(a.imageConfigDefault)
}, 26718, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "RouterContext", {
        enumerable: !0,
        get: function() {
            return r
        }
    });
    let r = e.r(81258)._(e.r(80630)).default.createContext(null)
}, 70716, (e, t, i) => {
    "use strict";

    function r(e, t) {
        let i = e || 75;
        return t ? .qualities ? .length ? t.qualities.reduce((e, t) => Math.abs(t - i) < Math.abs(e - i) ? t : e, 0) : i
    }
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "findClosestQuality", {
        enumerable: !0,
        get: function() {
            return r
        }
    })
}, 56395, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "default", {
        enumerable: !0,
        get: function() {
            return n
        }
    });
    let r = e.r(70716),
        a = e.r(13151);

    function s({
        config: e,
        src: t,
        width: i,
        quality: s
    }) {
        if (t.startsWith("/") && t.includes("?") && e.localPatterns ? .length === 1 && "**" === e.localPatterns[0].pathname && "" === e.localPatterns[0].search) throw Object.defineProperty(Error(`Image with src "${t}" is using a query string which is not configured in images.localPatterns.
Read more: https://nextjs.org/docs/messages/next-image-unconfigured-localpatterns`), "__NEXT_ERROR_CODE", {
            value: "E871",
            enumerable: !1,
            configurable: !0
        });
        let n = (0, r.findClosestQuality)(s, e),
            o = (0, a.getDeploymentId)();
        return `${e.path}?url=${encodeURIComponent(t)}&w=${i}&q=${n}${t.startsWith("/")&&o?`&dpl=${o}`:""}`
    }
    s.__next_img_default = !0;
    let n = s
}, 2642, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "Image", {
        enumerable: !0,
        get: function() {
            return v
        }
    });
    let r = e.r(81258),
        a = e.r(44066),
        s = e.r(11075),
        n = a._(e.r(80630)),
        o = r._(e.r(46066)),
        l = r._(e.r(70945)),
        c = e.r(93504),
        d = e.r(93631),
        u = e.r(69783);
    e.r(63193);
    let p = e.r(26718),
        h = r._(e.r(56395)),
        m = e.r(84525),
        f = {
            deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
            imageSizes: [32, 48, 64, 96, 128, 256, 384],
            qualities: [75],
            path: "/_next/image",
            loader: "default",
            dangerouslyAllowSVG: !1,
            unoptimized: !1
        };

    function g(e, t, i, r, a, s, n) {
        let o = e ? .src;
        e && e["data-loaded-src"] !== o && (e["data-loaded-src"] = o, ("decode" in e ? e.decode() : Promise.resolve()).catch(() => {}).then(() => {
            if (e.parentElement && e.isConnected) {
                if ("empty" !== t && a(!0), i ? .current) {
                    let t = new Event("load");
                    Object.defineProperty(t, "target", {
                        writable: !1,
                        value: e
                    });
                    let r = !1,
                        a = !1;
                    i.current({ ...t,
                        nativeEvent: t,
                        currentTarget: e,
                        target: e,
                        isDefaultPrevented: () => r,
                        isPropagationStopped: () => a,
                        persist: () => {},
                        preventDefault: () => {
                            r = !0, t.preventDefault()
                        },
                        stopPropagation: () => {
                            a = !0, t.stopPropagation()
                        }
                    })
                }
                r ? .current && r.current(e)
            }
        }))
    }

    function b(e) {
        return n.use ? {
            fetchPriority: e
        } : {
            fetchpriority: e
        }
    }
    "u" < typeof window && (globalThis.__NEXT_IMAGE_IMPORTED = !0);
    let x = (0, n.forwardRef)(({
        src: e,
        srcSet: t,
        sizes: i,
        height: r,
        width: a,
        decoding: o,
        className: l,
        style: c,
        fetchPriority: d,
        placeholder: u,
        loading: p,
        unoptimized: h,
        fill: f,
        onLoadRef: x,
        onLoadingCompleteRef: y,
        setBlurComplete: v,
        setShowAltText: w,
        sizesInput: k,
        onLoad: j,
        onError: C,
        ...S
    }, _) => {
        let P = (0, n.useCallback)(e => {
                e && (C && (e.src = e.src), e.complete && g(e, u, x, y, v, h, k))
            }, [e, u, x, y, v, C, h, k]),
            N = (0, m.useMergedRef)(_, P);
        return (0, s.jsx)("img", { ...S,
            ...b(d),
            loading: p,
            width: a,
            height: r,
            decoding: o,
            "data-nimg": f ? "fill" : "1",
            className: l,
            style: c,
            sizes: i,
            srcSet: t,
            src: e,
            ref: N,
            onLoad: e => {
                g(e.currentTarget, u, x, y, v, h, k)
            },
            onError: e => {
                w(!0), "empty" !== u && v(!0), C && C(e)
            }
        })
    });

    function y({
        isAppRouter: e,
        imgAttributes: t
    }) {
        let i = {
            as: "image",
            imageSrcSet: t.srcSet,
            imageSizes: t.sizes,
            crossOrigin: t.crossOrigin,
            referrerPolicy: t.referrerPolicy,
            ...b(t.fetchPriority)
        };
        return e && o.default.preload ? (o.default.preload(t.src, i), null) : (0, s.jsx)(l.default, {
            children: (0, s.jsx)("link", {
                rel: "preload",
                href: t.srcSet ? void 0 : t.src,
                ...i
            }, "__nimg-" + t.src + t.srcSet + t.sizes)
        })
    }
    let v = (0, n.forwardRef)((e, t) => {
        let i = (0, n.useContext)(p.RouterContext),
            r = (0, n.useContext)(u.ImageConfigContext),
            a = (0, n.useMemo)(() => {
                let e = f || r || d.imageConfigDefault,
                    t = [...e.deviceSizes, ...e.imageSizes].sort((e, t) => e - t),
                    i = e.deviceSizes.sort((e, t) => e - t),
                    a = e.qualities ? .sort((e, t) => e - t);
                return { ...e,
                    allSizes: t,
                    deviceSizes: i,
                    qualities: a,
                    localPatterns: "u" < typeof window ? r ? .localPatterns : e.localPatterns
                }
            }, [r]),
            {
                onLoad: o,
                onLoadingComplete: l
            } = e,
            m = (0, n.useRef)(o);
        (0, n.useEffect)(() => {
            m.current = o
        }, [o]);
        let g = (0, n.useRef)(l);
        (0, n.useEffect)(() => {
            g.current = l
        }, [l]);
        let [b, v] = (0, n.useState)(!1), [w, k] = (0, n.useState)(!1), {
            props: j,
            meta: C
        } = (0, c.getImgProps)(e, {
            defaultLoader: h.default,
            imgConf: a,
            blurComplete: b,
            showAltText: w
        });
        return (0, s.jsxs)(s.Fragment, {
            children: [(0, s.jsx)(x, { ...j,
                unoptimized: C.unoptimized,
                placeholder: C.placeholder,
                fill: C.fill,
                onLoadRef: m,
                onLoadingCompleteRef: g,
                setBlurComplete: v,
                setShowAltText: k,
                sizesInput: e.sizes,
                ref: t
            }), C.preload ? (0, s.jsx)(y, {
                isAppRouter: !i,
                imgAttributes: j
            }) : null]
        })
    });
    ("function" == typeof i.default || "object" == typeof i.default && null !== i.default) && void 0 === i.default.__esModule && (Object.defineProperty(i.default, "__esModule", {
        value: !0
    }), Object.assign(i.default, i), t.exports = i.default)
}, 54267, e => {
    "use strict";
    let t = (0, e.i(98631).default)("check", [
        ["path", {
            d: "M20 6 9 17l-5-5",
            key: "1gmf2c"
        }]
    ]);
    e.s(["Check", () => t], 54267)
}, 85818, e => {
    "use strict";
    let t = (0, e.i(98631).default)("github", [
        ["path", {
            d: "M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4",
            key: "tonef"
        }],
        ["path", {
            d: "M9 18c-4.51 2-5-2-7-2",
            key: "9comsn"
        }]
    ]);
    e.s(["Github", () => t], 85818)
}, 13481, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(27894),
        r = e.i(53879),
        a = e.i(70435);
    let s = {
            hidden: {
                opacity: 0,
                y: 40
            },
            visible: {
                opacity: 1,
                y: 0,
                transition: {
                    duration: .6,
                    ease: [.25, .46, .45, .94],
                    staggerChildren: .1
                }
            }
        },
        n = {
            hidden: {
                opacity: 0,
                y: 20
            },
            visible: {
                opacity: 1,
                y: 0,
                transition: {
                    duration: .5,
                    ease: [.25, .46, .45, .94]
                }
            }
        };

    function o({
        children: e,
        className: n,
        delay: o = 0
    }) {
        return (0, t.jsx)(i.LazyMotion, {
            features: r.domAnimation,
            children: (0, t.jsx)(a.m.div, {
                variants: s,
                initial: "hidden",
                whileInView: "visible",
                viewport: {
                    once: !0,
                    margin: "-80px"
                },
                transition: {
                    delay: o
                },
                className: n,
                children: e
            })
        })
    }

    function l({
        children: e,
        className: s
    }) {
        return (0, t.jsx)(i.LazyMotion, {
            features: r.domAnimation,
            children: (0, t.jsx)(a.m.div, {
                variants: n,
                className: s,
                children: e
            })
        })
    }
    e.s(["AnimatedItem", () => l, "AnimatedSection", () => o])
}, 52512, e => {
    "use strict";
    let t = (0, e.i(98631).default)("arrow-right", [
        ["path", {
            d: "M5 12h14",
            key: "1ays0h"
        }],
        ["path", {
            d: "m12 5 7 7-7 7",
            key: "xquz4c"
        }]
    ]);
    e.s(["ArrowRight", () => t], 52512)
}, 30607, e => {
    e.v([{
        id: "cp-radar-starter-pack",
        hotspotId: null,
        title: "Radar Starter Pack",
        type: "copy",
        description: "7-day validation landing page copy, anti-red-ocean checklist, and a two-round prompt system.",
        access: "free",
        downloadUrl: "/copy-packs/radar-starter-pack.md"
    }, {
        id: "cp-stripe-checkout-loop-pack",
        hotspotId: null,
        title: "Stripe Checkout Loop Pack",
        type: "code",
        description: "Checkout session, success/cancel handling, and webhook verification templates.",
        access: "paid"
    }, {
        id: "cp-vault-delivery-pack",
        hotspotId: null,
        title: "Vault Delivery Pack",
        type: "code",
        description: "Paid entitlement checks and GitHub invite delivery flow.",
        access: "paid"
    }, {
        id: "cp-email-lifecycle-pack",
        hotspotId: null,
        title: "Email Lifecycle Pack",
        type: "copy",
        description: "Subscribe flow copy plus welcome and purchase email templates.",
        access: "paid"
    }, {
        id: "cp-analytics-funnel-pack",
        hotspotId: null,
        title: "Analytics Funnel Pack",
        type: "checklist",
        description: "Subscribe to purchase funnel events and tracking checklist.",
        access: "paid"
    }, {
        id: "cp-legal-refund-terms-pack",
        hotspotId: null,
        title: "Legal + Refund Terms Pack",
        type: "copy",
        description: "Digital product terms, refund rules, and policy templates.",
        access: "paid"
    }])
}, 23356, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(27894),
        r = e.i(53879),
        a = e.i(70435),
        s = e.i(52897);
    let n = {
            type: "spring",
            stiffness: 500,
            damping: 20,
            mass: .8
        },
        o = {
            hidden: {
                opacity: 0,
                y: 20,
                rotate: -1
            },
            visible: {
                opacity: 1,
                y: 0,
                rotate: 0,
                transition: {
                    type: "spring",
                    bounce: .3,
                    duration: .6
                }
            }
        };

    function l({
        children: e,
        className: l,
        seed: c,
        hoverEffect: d = !1,
        activeEffect: u = !1,
        decoration: p = "none",
        onClick: h,
        animateEntrance: m = !1,
        delay: f = 0
    }) {
        let g = (0, s.getRandomWobble)(c ? ? l ? ? p ? ? "wobbly-card");
        return (0, t.jsx)(i.LazyMotion, {
            features: r.domAnimation,
            children: (0, t.jsxs)(a.m.div, {
                className: (0, s.cn)("relative group", h && "cursor-pointer"),
                onClick: h,
                variants: m ? o : void 0,
                initial: m ? "hidden" : void 0,
                whileInView: m ? "visible" : void 0,
                viewport: m ? {
                    once: !0,
                    margin: "-50px"
                } : void 0,
                transition: m ? {
                    delay: f
                } : void 0,
                children: ["tape" === p && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-gray-400/30 rotate-2 z-20 pointer-events-none",
                    style: {
                        maskImage: "url(https://grainy-gradients.vercel.app/noise.svg)"
                    }
                }), "tack" === p && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-2 border-ink shadow-xs z-20 pointer-events-none"
                }), (0, t.jsx)(a.m.div, {
                    className: (0, s.cn)("border-[3px] border-ink p-6 relative z-10", "shadow-hard", !l ? .includes("bg-") && "bg-white", l),
                    style: {
                        borderRadius: g
                    },
                    whileHover: d ? {
                        y: -8,
                        rotate: 1,
                        boxShadow: "10px 10px 0px 0px #2d2d2d",
                        transition: n
                    } : void 0,
                    whileTap: d || u ? {
                        y: 2,
                        x: 2,
                        boxShadow: "2px 2px 0px 0px #2d2d2d",
                        transition: {
                            duration: .1
                        }
                    } : void 0,
                    children: e
                })]
            })
        })
    }
    e.s(["WobblyCard", () => l])
}, 72064, e => {
    "use strict";
    var t = e.i(44548),
        i = e.i(30607);
    let r = (t.default.env.NEXT_PUBLIC_VAULT_COMING_SOON ? ? "true") === "true",
        a = {
            prompt: "prompt",
            copy: "copy",
            ui: "ui",
            code: "code",
            checklist: "checklist"
        },
        s = {
            free: "free",
            subscriber: "subscriber",
            paid: "paid"
        };
    i.default.map(e => {
        let t = a[e.type],
            i = s[e.access];
        if (!t || !i) throw Error(`Invalid CopyPack: ${e.id}`);
        return { ...e,
            type: t,
            access: i
        }
    }), e.s(["ERROR_MESSAGES", 0, ["Subscription failed. Please try again, or email voxyz.developer@gmail.com", "Failed to load data. Please check your connection.", "Link expired. See the latest version on the homepage."], "PRIVACY_PROMISE", 0, "Prompts, templates, and behind-the-scenes ops. No spam, unsubscribe anytime.", "PRODUCTS", 0, [{
        id: "5",
        name: "VoxYZ Vault",
        tagline: "Private copy packs and templates for shipping small products.",
        url: "/vault",
        status: "Coming Soon",
        price: "Coming soon",
        category: "Copy",
        keyPoints: ["5 paid packs + starter", "Private GitHub delivery", "Packs + runnable template (Core+)"],
        description: "Private vault of copy packs, templates, and systems for shipping micro-products.",
        bestFor: "Founders who want copy-ready assets and a runnable template without starting from scratch.",
        whatYouGet: "5 paid packs + Radar Starter Pack, plus a runnable template in Core and above.",
        evidence: "Delivery via GitHub invite (revocable access).",
        support: "Email support via voxyz.developer@gmail.com.",
        details: {
            faq: "Delivery: After purchase, enter your GitHub username. We will invite you to the private Vault repo within 24 hours.",
            refundPolicy: "No refunds after access is granted, except for non-delivery (24h), critical defects not fixed within 7 days, duplicate charges, or accidental purchase with no access (24h)."
        }
    }, {
        id: "4",
        name: "Ship Faster",
        tagline: "Most AI tools give you pieces. This gives you a process.",
        url: "https://github.com/Heyvhuang/ship-faster",
        status: "Live",
        price: "Free · MIT (GitHub)",
        category: "Copy",
        keyPoints: ["32 composable skills", "7 runnable templates", "Works with any AI agent"],
        description: "From idea to deploy — without losing context. Composable skills with resumable runs, approval gates, and artifact-first workflows.",
        bestFor: "AI coding agents (Claude Code, Cursor, OpenCode) and developers who want reproducible, auditable AI-assisted development.",
        whatYouGet: "32 composable skills + 7 runnable templates. Install via curl, git clone, or npx skills.sh.",
        evidence: "Repo live (Jan 2026). Updated when there’s something worth copying.",
        support: "GitHub repo — issues and PRs welcome.",
        details: {
            faq: "Install skills via curl/npx to ~/.claude/skills/. Works with Claude Code, Cursor, OpenCode, or any MCP-capable agent. Templates in /templates are runnable projects.",
            refundPolicy: "Free and open-source (MIT)."
        }
    }, {
        id: "1",
        name: "StepSketch",
        tagline: "Turn guide steps into double-sided cards.",
        url: "https://www.stepsketch.net/",
        status: "Live",
        price: "See billing",
        category: "Creator",
        keyPoints: ["Instant layouts", "Front & back sides", "One-click export"],
        description: "Upload product photos, paste your steps, and generate a print-ready export pack.",
        bestFor: "Teams who need quick-start guides or product instruction cards.",
        whatYouGet: "Front/back images + an export pack (front.jpg, back.jpg, manifest.json).",
        evidence: "Live at stepsketch.net.",
        support: "Support and billing are managed inside StepSketch.",
        details: {
            faq: "Exports include front.jpg, back.jpg, and manifest.json.",
            refundPolicy: "See billing for pricing and refund terms."
        }
    }], "VAULT_COMING_SOON", 0, r])
}, 31305, e => {
    "use strict";
    let t = (0, e.i(98631).default)("mail", [
        ["path", {
            d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
            key: "132q7q"
        }],
        ["rect", {
            x: "2",
            y: "4",
            width: "20",
            height: "16",
            rx: "2",
            key: "izxlao"
        }]
    ]);
    e.s(["Mail", () => t], 31305)
}, 39257, e => {
    "use strict";
    let t = (0, e.i(98631).default)("sparkles", [
        ["path", {
            d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
            key: "1s2grr"
        }],
        ["path", {
            d: "M20 2v4",
            key: "1rf3ol"
        }],
        ["path", {
            d: "M22 4h-4",
            key: "gwowj6"
        }],
        ["circle", {
            cx: "4",
            cy: "20",
            r: "2",
            key: "6kqj1y"
        }]
    ]);
    e.s(["Sparkles", () => t], 39257)
}, 12111, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(80630),
        r = e.i(27894),
        a = e.i(53879),
        s = e.i(70435),
        n = e.i(18677),
        o = e.i(98631);
    let l = (0, o.default)("gift", [
        ["rect", {
            x: "3",
            y: "8",
            width: "18",
            height: "4",
            rx: "1",
            key: "bkv52"
        }],
        ["path", {
            d: "M12 8v13",
            key: "1c76mn"
        }],
        ["path", {
            d: "M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7",
            key: "6wjy6b"
        }],
        ["path", {
            d: "M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5",
            key: "1ihvrl"
        }]
    ]);
    var c = e.i(52512),
        d = e.i(31305),
        u = e.i(54267),
        p = e.i(39257),
        h = e.i(23356),
        m = e.i(52897);
    let f = ["AI prompt templates & workflows", "Landing page copy formulas", "Behind-the-scenes agent ops"];

    function g({
        className: e
    }) {
        let [r, a] = (0, i.useState)(""), [s, o] = (0, i.useState)("idle"), [g, b] = (0, i.useState)(""), x = async e => {
            e.preventDefault(), e.stopPropagation(), o("loading"), b(""), (0, m.trackEvent)("subscribe_submit", {
                source: "copy_pack_card"
            });
            try {
                let e = await fetch("/api/subscribe", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email: r
                        })
                    }),
                    t = await e.json().catch(() => null);
                if (!e.ok) throw Error(t ? .error || "Subscription failed");
                o("success"), (0, m.trackEvent)("subscribe_success", {
                    source: "copy_pack_card"
                })
            } catch (e) {
                o("error"), b(e instanceof Error ? e.message : "Something went wrong")
            }
        };
        return (0, t.jsx)(h.WobblyCard, {
            className: (0, m.cn)("bg-gradient-to-br from-purple-50 to-blue-50", e),
            decoration: "tape",
            hoverEffect: !0,
            children: (0, t.jsxs)("div", {
                className: "flex flex-col h-full",
                children: [(0, t.jsxs)("div", {
                    className: "flex items-center gap-2 mb-3 text-purple-600",
                    children: [(0, t.jsx)(l, {
                        size: 20
                    }), (0, t.jsx)("span", {
                        className: "font-bold uppercase tracking-wider text-xs",
                        children: "Free Resources"
                    })]
                }), (0, t.jsx)("h3", {
                    className: "font-heading text-xl font-bold mb-2",
                    children: "Builder's Toolkit"
                }), (0, t.jsx)("p", {
                    className: "font-body text-ink/70 text-sm mb-4",
                    children: "Get our best templates, prompts, and insights — free forever."
                }), (0, t.jsx)("ul", {
                    className: "space-y-2 mb-5",
                    children: f.map((e, i) => (0, t.jsxs)("li", {
                        className: "flex items-center gap-2 text-sm text-ink/70",
                        children: [(0, t.jsx)(u.Check, {
                            size: 14,
                            className: "text-purple-500 flex-shrink-0"
                        }), (0, t.jsx)("span", {
                            children: e
                        })]
                    }, i))
                }), "success" === s ? (0, t.jsxs)("div", {
                    className: "p-4 bg-green-100 border-2 border-green-600 rounded-xl text-center",
                    children: [(0, t.jsx)(p.Sparkles, {
                        className: "mx-auto mb-2 text-green-600",
                        size: 24
                    }), (0, t.jsx)("p", {
                        className: "font-bold text-green-800 text-sm",
                        children: "You're in! 🎉"
                    }), (0, t.jsx)("p", {
                        className: "text-green-700 text-xs mt-1",
                        children: "Check your inbox for the good stuff."
                    })]
                }) : (0, t.jsxs)("form", {
                    onSubmit: x,
                    className: "space-y-3",
                    children: [(0, t.jsxs)("div", {
                        className: "relative",
                        children: [(0, t.jsx)(d.Mail, {
                            size: 16,
                            className: "absolute left-3 top-1/2 -translate-y-1/2 text-ink/30"
                        }), (0, t.jsx)("input", {
                            type: "email",
                            required: !0,
                            placeholder: "your@email.com",
                            value: r,
                            onChange: e => a(e.target.value),
                            className: "w-full pl-9 pr-4 py-2.5 bg-white border-2 border-ink/20 rounded-lg text-sm font-body focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all placeholder:text-ink/30"
                        })]
                    }), (0, t.jsx)(n.Button, {
                        type: "submit",
                        variant: "primary",
                        size: "sm",
                        className: "w-full justify-center group",
                        disabled: "loading" === s,
                        children: "loading" === s ? "Subscribing..." : (0, t.jsxs)(t.Fragment, {
                            children: ["Get Free Access", (0, t.jsx)(c.ArrowRight, {
                                size: 16,
                                className: "ml-2 group-hover:translate-x-1 transition-transform"
                            })]
                        })
                    }), "error" === s && (0, t.jsx)("p", {
                        className: "text-red-600 text-xs font-medium text-center",
                        children: g
                    }), (0, t.jsx)("p", {
                        className: "text-center text-[10px] text-ink/40 font-medium",
                        children: "No spam, ever. Unsubscribe anytime."
                    })]
                })]
            })
        })
    }

    function b(e) {
        return (0, t.jsx)("svg", {
            width: "100%",
            height: "24",
            viewBox: "0 0 1200 24",
            fill: "none",
            preserveAspectRatio: "none",
            ...e,
            children: (0, t.jsx)("path", {
                d: "M0 12C30 12 40 4 70 4C100 4 110 20 140 20C170 20 180 8 210 8C240 8 250 16 280 16C310 16 320 6 350 6C380 6 390 18 420 18C450 18 460 10 490 10C520 10 530 22 560 22C590 22 600 8 630 8C660 8 670 18 700 18C730 18 740 6 770 6C800 6 810 20 840 20C870 20 880 8 910 8C940 8 950 18 980 18C1010 18 1020 6 1050 6C1080 6 1090 18 1120 18C1150 18 1160 8 1190 8C1220 8 1230 16 1260 16",
                stroke: "currentColor",
                strokeWidth: "3",
                strokeLinecap: "round"
            })
        })
    }

    function x({
        className: e,
        fill: i = "none",
        ...r
    }) {
        return (0, t.jsx)("svg", {
            width: "30",
            height: "30",
            viewBox: "0 0 30 30",
            fill: "none",
            className: e,
            ...r,
            children: (0, t.jsx)("path", {
                d: "M15 2L18 10L28 10L20 16L23 26L15 20L7 26L10 16L2 10L12 10L15 2Z",
                stroke: "currentColor",
                strokeWidth: "2",
                strokeLinecap: "round",
                strokeLinejoin: "round",
                fill: i
            })
        })
    }

    function y(e) {
        return (0, t.jsx)("svg", {
            width: "40",
            height: "40",
            viewBox: "0 0 40 40",
            fill: "none",
            ...e,
            children: (0, t.jsx)("path", {
                d: "M20 20C25 20 28 15 25 10C22 5 15 5 10 10C5 15 5 25 10 30C15 35 25 35 30 30C35 25 35 15 30 10",
                stroke: "currentColor",
                strokeWidth: "2",
                strokeLinecap: "round"
            })
        })
    }
    var v = e.i(13481),
        w = e.i(72064),
        k = e.i(85818);
    let j = (0, o.default)("twitter", [
        ["path", {
            d: "M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z",
            key: "pff0z6"
        }]
    ]);

    function C() {
        let [e, o] = (0, i.useState)(""), [l, c] = (0, i.useState)("idle"), [d, u] = (0, i.useState)(""), p = async t => {
            t.preventDefault(), c("loading"), u(""), (0, m.trackEvent)("subscribe_submit", {
                source: "contact"
            });
            try {
                let t = await fetch("/api/subscribe", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email: e
                        })
                    }),
                    i = await t.json().catch(() => null);
                if (!t.ok) throw Error(i ? .error || "Subscription failed");
                c("success"), (0, m.trackEvent)("subscribe_success", {
                    source: "contact"
                })
            } catch (e) {
                c("error"), e instanceof Error ? u(e.message || w.ERROR_MESSAGES[0]) : u(w.ERROR_MESSAGES[0])
            }
        };
        return (0, t.jsx)(r.LazyMotion, {
            features: a.domAnimation,
            children: (0, t.jsxs)(v.AnimatedSection, {
                className: "py-12 px-4 max-w-5xl mx-auto relative",
                children: [(0, t.jsx)("div", {
                    className: "absolute top-0 right-10 hidden md:block text-mint opacity-40 rotate-12",
                    children: (0, t.jsx)(y, {})
                }), (0, t.jsxs)("div", {
                    className: "grid grid-cols-1 md:grid-cols-2 gap-12 items-start md:items-center relative z-10",
                    children: [(0, t.jsxs)(v.AnimatedItem, {
                        className: "text-left flex flex-col gap-8",
                        children: [(0, t.jsxs)("div", {
                            children: [(0, t.jsx)("h2", {
                                className: "font-heading text-4xl md:text-5xl font-bold mb-4 text-ink",
                                children: "Get the playbooks"
                            }), (0, t.jsx)("p", {
                                className: "text-xl text-ink/70 leading-relaxed",
                                children: "AI prompts, reusable templates, and behind-the-scenes ops — delivered when there's something worth copying."
                            })]
                        }), (0, t.jsx)("div", {
                            className: "max-w-md",
                            children: "success" === l ? (0, t.jsx)("div", {
                                className: "p-4 bg-green-50 border-2 border-green-800 text-green-800 rounded-xl font-bold animate-in zoom-in",
                                children: "Thanks! Check your inbox for confirmation."
                            }) : (0, t.jsxs)("form", {
                                onSubmit: p,
                                className: "flex flex-col gap-3 relative z-10",
                                children: [(0, t.jsxs)("div", {
                                    className: "flex flex-col sm:flex-row gap-3",
                                    children: [(0, t.jsx)("input", {
                                        type: "email",
                                        required: !0,
                                        placeholder: "your@email.com",
                                        value: e,
                                        onChange: e => o(e.target.value),
                                        className: "flex-1 px-4 py-3 bg-white border-2 border-ink font-body text-lg focus:outline-none focus:ring-2 focus:ring-secondary/50 rounded-lg shadow-xs transition-shadow placeholder:text-ink/30"
                                    }), (0, t.jsx)(n.Button, {
                                        type: "submit",
                                        disabled: "loading" === l,
                                        className: "whitespace-nowrap",
                                        children: "loading" === l ? "..." : "Subscribe"
                                    })]
                                }), "error" === l && (0, t.jsx)("p", {
                                    className: "text-red-600 font-bold text-sm",
                                    children: d || w.ERROR_MESSAGES[0]
                                }), (0, t.jsxs)("p", {
                                    className: "text-xs text-ink/40 font-bold uppercase tracking-wide flex items-center gap-2",
                                    children: [(0, t.jsx)("span", {
                                        className: "w-2 h-2 rounded-full bg-green-500 inline-block"
                                    }), w.PRIVACY_PROMISE]
                                })]
                            })
                        })]
                    }), (0, t.jsx)(s.m.div, {
                        className: "w-full max-w-sm mx-auto md:ml-auto",
                        initial: {
                            opacity: 0,
                            x: 30
                        },
                        whileInView: {
                            opacity: 1,
                            x: 0
                        },
                        viewport: {
                            once: !0
                        },
                        transition: {
                            type: "spring",
                            bounce: .3,
                            delay: .2
                        },
                        children: (0, t.jsx)(g, {})
                    })]
                })]
            })
        })
    }

    function S() {
        let e = [{
            href: "https://x.com/Voxyz_AI",
            icon: j,
            label: "Twitter",
            bg: "#C9B8FF",
            color: "#2d2d2d"
        }, {
            href: "https://github.com/Heyvhuang",
            icon: k.Github,
            label: "GitHub",
            bg: "#2d2d2d",
            color: "#ffffff"
        }, {
            href: "mailto:voxyz.developer@gmail.com",
            icon: d.Mail,
            label: "Email",
            bg: "#FF7F6E",
            color: "#2d2d2d"
        }];
        return (0, t.jsxs)(r.LazyMotion, {
            features: a.domAnimation,
            children: [(0, t.jsx)("div", {
                className: "w-full text-ink opacity-10 rotate-180 translate-y-1 overflow-hidden",
                children: (0, t.jsx)(b, {})
            }), (0, t.jsxs)(s.m.footer, {
                className: "pt-10 pb-20 px-4 max-w-4xl mx-auto text-center relative",
                initial: {
                    opacity: 0,
                    y: 30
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
                children: [(0, t.jsx)("div", {
                    className: "absolute left-10 bottom-10 opacity-20 hidden md:block",
                    children: (0, t.jsx)(x, {
                        className: "w-8 h-8 rotate-12"
                    })
                }), (0, t.jsx)("div", {
                    className: "absolute right-10 top-10 opacity-20 hidden md:block",
                    children: (0, t.jsx)(x, {
                        className: "w-6 h-6 -rotate-12"
                    })
                }), (0, t.jsxs)("div", {
                    className: "flex flex-col items-center gap-6",
                    children: [(0, t.jsx)("div", {
                        className: "flex gap-6",
                        children: e.map((e, i) => (0, t.jsx)(s.m.a, {
                            href: e.href,
                            "aria-label": e.label,
                            target: e.href.startsWith("mailto") ? void 0 : "_blank",
                            rel: e.href.startsWith("mailto") ? void 0 : "noreferrer",
                            className: "p-3 border-2 border-ink rounded-full shadow-hard-sm bg-white",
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
                                delay: .1 * i
                            },
                            whileHover: {
                                y: -4,
                                boxShadow: "6px 6px 0px 0px #2d2d2d",
                                backgroundColor: e.bg,
                                color: e.color,
                                scale: 1.1
                            },
                            whileTap: {
                                y: 2,
                                boxShadow: "1px 1px 0px 0px #2d2d2d"
                            },
                            children: (0, t.jsx)(e.icon, {})
                        }, e.href))
                    }), (0, t.jsxs)("p", {
                        className: "font-heading text-ink/50",
                        children: ["© ", new Date().getFullYear(), " VoxYZ Space. Built with Next.js & Tailwind."]
                    }), (0, t.jsxs)("div", {
                        className: "flex gap-4 text-xs font-bold text-ink/40 uppercase",
                        children: [(0, t.jsx)(s.m.a, {
                            href: "/insights",
                            className: "hover:text-ink",
                            whileHover: {
                                scale: 1.05
                            },
                            children: "Insights"
                        }), (0, t.jsx)(s.m.a, {
                            href: "/privacy",
                            className: "hover:text-ink",
                            whileHover: {
                                scale: 1.05
                            },
                            children: "Privacy"
                        }), (0, t.jsx)(s.m.a, {
                            href: "/terms",
                            className: "hover:text-ink",
                            whileHover: {
                                scale: 1.05
                            },
                            children: "Terms"
                        })]
                    })]
                })]
            })]
        })
    }
    e.s(["ContactSubscribe", () => C, "Footer", () => S], 12111)
}, 10936, e => {
    e.v(t => Promise.all(["static/chunks/99a33cb643b8358c.js", "static/chunks/0ca5eef7d3104769.js"].map(t => e.l(t))).then(() => t(73621)))
}, 90015, e => {
    e.v(t => Promise.all(["static/chunks/0ca5eef7d3104769.js"].map(t => e.l(t))).then(() => t(20755)))
}]);