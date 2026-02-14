(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 89328, (e, t, i) => {
    "use strict";

    function a({
        widthInt: e,
        heightInt: t,
        blurWidth: i,
        blurHeight: a,
        blurDataURL: s,
        objectFit: r
    }) {
        let n = i ? 40 * i : e,
            l = a ? 40 * a : t,
            o = n && l ? `viewBox='0 0 ${n} ${l}'` : "";
        return `%3Csvg xmlns='http://www.w3.org/2000/svg' ${o}%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='${o?"none":"contain"===r?"xMidYMid":"cover"===r?"xMidYMid slice":"none"}' style='filter: url(%23b);' href='${s}'/%3E%3C/svg%3E`
    }
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "getImageBlurSvg", {
        enumerable: !0,
        get: function() {
            return a
        }
    })
}, 93631, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    });
    var a = {
        VALID_LOADERS: function() {
            return r
        },
        imageConfigDefault: function() {
            return n
        }
    };
    for (var s in a) Object.defineProperty(i, s, {
        enumerable: !0,
        get: a[s]
    });
    let r = ["default", "imgix", "cloudinary", "akamai", "custom"],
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
            return d
        }
    }), e.r(63193);
    let a = e.r(13151),
        s = e.r(89328),
        r = e.r(93631),
        n = ["-moz-initial", "fill", "none", "scale-down", void 0];

    function l(e) {
        return void 0 !== e.default
    }

    function o(e) {
        return void 0 === e ? e : "number" == typeof e ? Number.isFinite(e) ? e : NaN : "string" == typeof e && /^[0-9]+$/.test(e) ? parseInt(e, 10) : NaN
    }

    function d({
        src: e,
        sizes: t,
        unoptimized: i = !1,
        priority: d = !1,
        preload: c = !1,
        loading: p,
        className: u,
        quality: m,
        width: h,
        height: x,
        fill: f = !1,
        style: g,
        overrideSrc: b,
        onLoad: y,
        onLoadingComplete: v,
        placeholder: j = "empty",
        blurDataURL: w,
        fetchPriority: k,
        decoding: N = "async",
        layout: C,
        objectFit: S,
        objectPosition: M,
        lazyBoundary: P,
        lazyRoot: _,
        ...z
    }, E) {
        var A;
        let L, I, R, {
                imgConf: O,
                showAltText: T,
                blurComplete: F,
                defaultLoader: $
            } = E,
            W = O || r.imageConfigDefault;
        if ("allSizes" in W) L = W;
        else {
            let e = [...W.deviceSizes, ...W.imageSizes].sort((e, t) => e - t),
                t = W.deviceSizes.sort((e, t) => e - t),
                i = W.qualities ? .sort((e, t) => e - t);
            L = { ...W,
                allSizes: e,
                deviceSizes: t,
                qualities: i
            }
        }
        if (void 0 === $) throw Object.defineProperty(Error("images.loaderFile detected but the file is missing default export.\nRead more: https://nextjs.org/docs/messages/invalid-images-config"), "__NEXT_ERROR_CODE", {
            value: "E163",
            enumerable: !1,
            configurable: !0
        });
        let D = z.loader || $;
        delete z.loader, delete z.srcSet;
        let H = "__next_img_default" in D;
        if (H) {
            if ("custom" === L.loader) throw Object.defineProperty(Error(`Image with src "${e}" is missing "loader" prop.
Read more: https://nextjs.org/docs/messages/next-image-missing-loader`), "__NEXT_ERROR_CODE", {
                value: "E252",
                enumerable: !1,
                configurable: !0
            })
        } else {
            let e = D;
            D = t => {
                let {
                    config: i,
                    ...a
                } = t;
                return e(a)
            }
        }
        if (C) {
            "fill" === C && (f = !0);
            let e = {
                intrinsic: {
                    maxWidth: "100%",
                    height: "auto"
                },
                responsive: {
                    width: "100%",
                    height: "auto"
                }
            }[C];
            e && (g = { ...g,
                ...e
            });
            let i = {
                responsive: "100vw",
                fill: "100vw"
            }[C];
            i && !t && (t = i)
        }
        let G = "",
            V = o(h),
            q = o(x);
        if ((A = e) && "object" == typeof A && (l(A) || void 0 !== A.src)) {
            let t = l(e) ? e.default : e;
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
            if (I = t.blurWidth, R = t.blurHeight, w = w || t.blurDataURL, G = t.src, !f)
                if (V || q) {
                    if (V && !q) {
                        let e = V / t.width;
                        q = Math.round(t.height * e)
                    } else if (!V && q) {
                        let e = q / t.height;
                        V = Math.round(t.width * e)
                    }
                } else V = t.width, q = t.height
        }
        let B = !d && !c && ("lazy" === p || void 0 === p);
        (!(e = "string" == typeof e ? e : G) || e.startsWith("data:") || e.startsWith("blob:")) && (i = !0, B = !1), L.unoptimized && (i = !0), H && !L.dangerouslyAllowSVG && e.split("?", 1)[0].endsWith(".svg") && (i = !0);
        let U = o(m),
            Y = Object.assign(f ? {
                position: "absolute",
                height: "100%",
                width: "100%",
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                objectFit: S,
                objectPosition: M
            } : {}, T ? {} : {
                color: "transparent"
            }, g),
            X = F || "empty" === j ? null : "blur" === j ? `url("data:image/svg+xml;charset=utf-8,${(0,s.getImageBlurSvg)({widthInt:V,heightInt:q,blurWidth:I,blurHeight:R,blurDataURL:w||"",objectFit:Y.objectFit})}")` : `url("${j}")`,
            Q = n.includes(Y.objectFit) ? "fill" === Y.objectFit ? "100% 100%" : "cover" : Y.objectFit,
            Z = X ? {
                backgroundSize: Q,
                backgroundPosition: Y.objectPosition || "50% 50%",
                backgroundRepeat: "no-repeat",
                backgroundImage: X
            } : {},
            J = function({
                config: e,
                src: t,
                unoptimized: i,
                width: s,
                quality: r,
                sizes: n,
                loader: l
            }) {
                if (i) {
                    let e = (0, a.getDeploymentId)();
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
                    widths: o,
                    kind: d
                } = function({
                    deviceSizes: e,
                    allSizes: t
                }, i, a) {
                    if (a) {
                        let i = /(^|\s)(1?\d?\d)vw/g,
                            s = [];
                        for (let e; e = i.exec(a);) s.push(parseInt(e[2]));
                        if (s.length) {
                            let i = .01 * Math.min(...s);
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
                }(e, s, n), c = o.length - 1;
                return {
                    sizes: n || "w" !== d ? n : "100vw",
                    srcSet: o.map((i, a) => `${l({config:e,src:t,quality:r,width:i})} ${"w"===d?i:a+1}${d}`).join(", "),
                    src: l({
                        config: e,
                        src: t,
                        quality: r,
                        width: o[c]
                    })
                }
            }({
                config: L,
                src: e,
                unoptimized: i,
                width: V,
                quality: U,
                sizes: t,
                loader: D
            }),
            K = B ? "lazy" : p;
        return {
            props: { ...z,
                loading: K,
                fetchPriority: k,
                width: V,
                height: q,
                decoding: N,
                className: u,
                style: { ...Y,
                    ...Z
                },
                sizes: J.sizes,
                srcSet: J.srcSet,
                src: b || J.src
            },
            meta: {
                unoptimized: i,
                preload: c || d,
                placeholder: j,
                fill: f
            }
        }
    }
}, 56664, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "default", {
        enumerable: !0,
        get: function() {
            return l
        }
    });
    let a = e.r(80630),
        s = "u" < typeof window,
        r = s ? () => {} : a.useLayoutEffect,
        n = s ? () => {} : a.useEffect;

    function l(e) {
        let {
            headManager: t,
            reduceComponentsToState: i
        } = e;

        function l() {
            if (t && t.mountedInstances) {
                let e = a.Children.toArray(Array.from(t.mountedInstances).filter(Boolean));
                t.updateHead(i(e))
            }
        }
        return s && (t ? .mountedInstances ? .add(e.children), l()), r(() => (t ? .mountedInstances ? .add(e.children), () => {
            t ? .mountedInstances ? .delete(e.children)
        })), r(() => (t && (t._pendingUpdate = l), () => {
            t && (t._pendingUpdate = l)
        })), n(() => (t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null), () => {
            t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null)
        })), null
    }
}, 70945, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    });
    var a = {
        default: function() {
            return x
        },
        defaultHead: function() {
            return p
        }
    };
    for (var s in a) Object.defineProperty(i, s, {
        enumerable: !0,
        get: a[s]
    });
    let r = e.r(81258),
        n = e.r(44066),
        l = e.r(11075),
        o = n._(e.r(80630)),
        d = r._(e.r(56664)),
        c = e.r(37150);

    function p() {
        return [(0, l.jsx)("meta", {
            charSet: "utf-8"
        }, "charset"), (0, l.jsx)("meta", {
            name: "viewport",
            content: "width=device-width"
        }, "viewport")]
    }

    function u(e, t) {
        return "string" == typeof t || "number" == typeof t ? e : t.type === o.default.Fragment ? e.concat(o.default.Children.toArray(t.props.children).reduce((e, t) => "string" == typeof t || "number" == typeof t ? e : e.concat(t), [])) : e.concat(t)
    }
    e.r(63193);
    let m = ["name", "httpEquiv", "charSet", "itemProp"];

    function h(e) {
        let t, i, a, s;
        return e.reduce(u, []).reverse().concat(p().reverse()).filter((t = new Set, i = new Set, a = new Set, s = {}, e => {
            let r = !0,
                n = !1;
            if (e.key && "number" != typeof e.key && e.key.indexOf("$") > 0) {
                n = !0;
                let i = e.key.slice(e.key.indexOf("$") + 1);
                t.has(i) ? r = !1 : t.add(i)
            }
            switch (e.type) {
                case "title":
                case "base":
                    i.has(e.type) ? r = !1 : i.add(e.type);
                    break;
                case "meta":
                    for (let t = 0, i = m.length; t < i; t++) {
                        let i = m[t];
                        if (e.props.hasOwnProperty(i))
                            if ("charSet" === i) a.has(i) ? r = !1 : a.add(i);
                            else {
                                let t = e.props[i],
                                    a = s[i] || new Set;
                                ("name" !== i || !n) && a.has(t) ? r = !1 : (a.add(t), s[i] = a)
                            }
                    }
            }
            return r
        })).reverse().map((e, t) => {
            let i = e.key || t;
            return o.default.cloneElement(e, {
                key: i
            })
        })
    }
    let x = function({
        children: e
    }) {
        let t = (0, o.useContext)(c.HeadManagerContext);
        return (0, l.jsx)(d.default, {
            reduceComponentsToState: h,
            headManager: t,
            children: e
        })
    };
    ("function" == typeof i.default || "object" == typeof i.default && null !== i.default) && void 0 === i.default.__esModule && (Object.defineProperty(i.default, "__esModule", {
        value: !0
    }), Object.assign(i.default, i), t.exports = i.default)
}, 69783, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "ImageConfigContext", {
        enumerable: !0,
        get: function() {
            return r
        }
    });
    let a = e.r(81258)._(e.r(80630)),
        s = e.r(93631),
        r = a.default.createContext(s.imageConfigDefault)
}, 26718, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "RouterContext", {
        enumerable: !0,
        get: function() {
            return a
        }
    });
    let a = e.r(81258)._(e.r(80630)).default.createContext(null)
}, 70716, (e, t, i) => {
    "use strict";

    function a(e, t) {
        let i = e || 75;
        return t ? .qualities ? .length ? t.qualities.reduce((e, t) => Math.abs(t - i) < Math.abs(e - i) ? t : e, 0) : i
    }
    Object.defineProperty(i, "__esModule", {
        value: !0
    }), Object.defineProperty(i, "findClosestQuality", {
        enumerable: !0,
        get: function() {
            return a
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
    let a = e.r(70716),
        s = e.r(13151);

    function r({
        config: e,
        src: t,
        width: i,
        quality: r
    }) {
        if (t.startsWith("/") && t.includes("?") && e.localPatterns ? .length === 1 && "**" === e.localPatterns[0].pathname && "" === e.localPatterns[0].search) throw Object.defineProperty(Error(`Image with src "${t}" is using a query string which is not configured in images.localPatterns.
Read more: https://nextjs.org/docs/messages/next-image-unconfigured-localpatterns`), "__NEXT_ERROR_CODE", {
            value: "E871",
            enumerable: !1,
            configurable: !0
        });
        let n = (0, a.findClosestQuality)(r, e),
            l = (0, s.getDeploymentId)();
        return `${e.path}?url=${encodeURIComponent(t)}&w=${i}&q=${n}${t.startsWith("/")&&l?`&dpl=${l}`:""}`
    }
    r.__next_img_default = !0;
    let n = r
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
    let a = e.r(81258),
        s = e.r(44066),
        r = e.r(11075),
        n = s._(e.r(80630)),
        l = a._(e.r(46066)),
        o = a._(e.r(70945)),
        d = e.r(93504),
        c = e.r(93631),
        p = e.r(69783);
    e.r(63193);
    let u = e.r(26718),
        m = a._(e.r(56395)),
        h = e.r(84525),
        x = {
            deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
            imageSizes: [32, 48, 64, 96, 128, 256, 384],
            qualities: [75],
            path: "/_next/image",
            loader: "default",
            dangerouslyAllowSVG: !1,
            unoptimized: !1
        };

    function f(e, t, i, a, s, r, n) {
        let l = e ? .src;
        e && e["data-loaded-src"] !== l && (e["data-loaded-src"] = l, ("decode" in e ? e.decode() : Promise.resolve()).catch(() => {}).then(() => {
            if (e.parentElement && e.isConnected) {
                if ("empty" !== t && s(!0), i ? .current) {
                    let t = new Event("load");
                    Object.defineProperty(t, "target", {
                        writable: !1,
                        value: e
                    });
                    let a = !1,
                        s = !1;
                    i.current({ ...t,
                        nativeEvent: t,
                        currentTarget: e,
                        target: e,
                        isDefaultPrevented: () => a,
                        isPropagationStopped: () => s,
                        persist: () => {},
                        preventDefault: () => {
                            a = !0, t.preventDefault()
                        },
                        stopPropagation: () => {
                            s = !0, t.stopPropagation()
                        }
                    })
                }
                a ? .current && a.current(e)
            }
        }))
    }

    function g(e) {
        return n.use ? {
            fetchPriority: e
        } : {
            fetchpriority: e
        }
    }
    "u" < typeof window && (globalThis.__NEXT_IMAGE_IMPORTED = !0);
    let b = (0, n.forwardRef)(({
        src: e,
        srcSet: t,
        sizes: i,
        height: a,
        width: s,
        decoding: l,
        className: o,
        style: d,
        fetchPriority: c,
        placeholder: p,
        loading: u,
        unoptimized: m,
        fill: x,
        onLoadRef: b,
        onLoadingCompleteRef: y,
        setBlurComplete: v,
        setShowAltText: j,
        sizesInput: w,
        onLoad: k,
        onError: N,
        ...C
    }, S) => {
        let M = (0, n.useCallback)(e => {
                e && (N && (e.src = e.src), e.complete && f(e, p, b, y, v, m, w))
            }, [e, p, b, y, v, N, m, w]),
            P = (0, h.useMergedRef)(S, M);
        return (0, r.jsx)("img", { ...C,
            ...g(c),
            loading: u,
            width: s,
            height: a,
            decoding: l,
            "data-nimg": x ? "fill" : "1",
            className: o,
            style: d,
            sizes: i,
            srcSet: t,
            src: e,
            ref: P,
            onLoad: e => {
                f(e.currentTarget, p, b, y, v, m, w)
            },
            onError: e => {
                j(!0), "empty" !== p && v(!0), N && N(e)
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
            ...g(t.fetchPriority)
        };
        return e && l.default.preload ? (l.default.preload(t.src, i), null) : (0, r.jsx)(o.default, {
            children: (0, r.jsx)("link", {
                rel: "preload",
                href: t.srcSet ? void 0 : t.src,
                ...i
            }, "__nimg-" + t.src + t.srcSet + t.sizes)
        })
    }
    let v = (0, n.forwardRef)((e, t) => {
        let i = (0, n.useContext)(u.RouterContext),
            a = (0, n.useContext)(p.ImageConfigContext),
            s = (0, n.useMemo)(() => {
                let e = x || a || c.imageConfigDefault,
                    t = [...e.deviceSizes, ...e.imageSizes].sort((e, t) => e - t),
                    i = e.deviceSizes.sort((e, t) => e - t),
                    s = e.qualities ? .sort((e, t) => e - t);
                return { ...e,
                    allSizes: t,
                    deviceSizes: i,
                    qualities: s,
                    localPatterns: "u" < typeof window ? a ? .localPatterns : e.localPatterns
                }
            }, [a]),
            {
                onLoad: l,
                onLoadingComplete: o
            } = e,
            h = (0, n.useRef)(l);
        (0, n.useEffect)(() => {
            h.current = l
        }, [l]);
        let f = (0, n.useRef)(o);
        (0, n.useEffect)(() => {
            f.current = o
        }, [o]);
        let [g, v] = (0, n.useState)(!1), [j, w] = (0, n.useState)(!1), {
            props: k,
            meta: N
        } = (0, d.getImgProps)(e, {
            defaultLoader: m.default,
            imgConf: s,
            blurComplete: g,
            showAltText: j
        });
        return (0, r.jsxs)(r.Fragment, {
            children: [(0, r.jsx)(b, { ...k,
                unoptimized: N.unoptimized,
                placeholder: N.placeholder,
                fill: N.fill,
                onLoadRef: h,
                onLoadingCompleteRef: f,
                setBlurComplete: v,
                setShowAltText: w,
                sizesInput: e.sizes,
                ref: t
            }), N.preload ? (0, r.jsx)(y, {
                isAppRouter: !i,
                imgAttributes: k
            }) : null]
        })
    });
    ("function" == typeof i.default || "object" == typeof i.default && null !== i.default) && void 0 === i.default.__esModule && (Object.defineProperty(i.default, "__esModule", {
        value: !0
    }), Object.assign(i.default, i), t.exports = i.default)
}, 61214, (e, t, i) => {
    "use strict";
    Object.defineProperty(i, "__esModule", {
        value: !0
    });
    var a = {
        default: function() {
            return c
        },
        getImageProps: function() {
            return d
        }
    };
    for (var s in a) Object.defineProperty(i, s, {
        enumerable: !0,
        get: a[s]
    });
    let r = e.r(81258),
        n = e.r(93504),
        l = e.r(2642),
        o = r._(e.r(56395));

    function d(e) {
        let {
            props: t
        } = (0, n.getImgProps)(e, {
            defaultLoader: o.default,
            imgConf: {
                deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
                imageSizes: [32, 48, 64, 96, 128, 256, 384],
                qualities: [75],
                path: "/_next/image",
                loader: "default",
                dangerouslyAllowSVG: !1,
                unoptimized: !1
            }
        });
        for (let [e, i] of Object.entries(t)) void 0 === i && delete t[e];
        return {
            props: t
        }
    }
    let c = l.Image
}, 30673, (e, t, i) => {
    t.exports = e.r(61214)
}, 5300, e => {
    "use strict";
    let t = (0, e.i(98631).default)("zap", [
        ["path", {
            d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
            key: "1xq2db"
        }]
    ]);
    e.s(["Zap", () => t], 5300)
}, 15682, e => {
    "use strict";
    let t = (0, e.i(98631).default)("external-link", [
        ["path", {
            d: "M15 3h6v6",
            key: "1q9fwt"
        }],
        ["path", {
            d: "M10 14 21 3",
            key: "gplh6r"
        }],
        ["path", {
            d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
            key: "a6xqqp"
        }]
    ]);
    e.s(["ExternalLink", () => t], 15682)
}, 31016, e => {
    "use strict";
    let t = (0, e.i(98631).default)("circle-check-big", [
        ["path", {
            d: "M21.801 10A10 10 0 1 1 17 3.335",
            key: "yps3ct"
        }],
        ["path", {
            d: "m9 11 3 3L22 4",
            key: "1pflzl"
        }]
    ]);
    e.s(["CheckCircle", () => t], 31016)
}, 13862, e => {
    "use strict";
    let t = (0, e.i(98631).default)("clock", [
        ["path", {
            d: "M12 6v6l4 2",
            key: "mmk7yg"
        }],
        ["circle", {
            cx: "12",
            cy: "12",
            r: "10",
            key: "1mglay"
        }]
    ]);
    e.s(["Clock", () => t], 13862)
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
        a = e.i(53879),
        s = e.i(70435);
    let r = {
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

    function l({
        children: e,
        className: n,
        delay: l = 0
    }) {
        return (0, t.jsx)(i.LazyMotion, {
            features: a.domAnimation,
            children: (0, t.jsx)(s.m.div, {
                variants: r,
                initial: "hidden",
                whileInView: "visible",
                viewport: {
                    once: !0,
                    margin: "-80px"
                },
                transition: {
                    delay: l
                },
                className: n,
                children: e
            })
        })
    }

    function o({
        children: e,
        className: r
    }) {
        return (0, t.jsx)(i.LazyMotion, {
            features: a.domAnimation,
            children: (0, t.jsx)(s.m.div, {
                variants: n,
                className: r,
                children: e
            })
        })
    }
    e.s(["AnimatedItem", () => o, "AnimatedSection", () => l])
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
        a = e.i(53879),
        s = e.i(70435),
        r = e.i(52897);
    let n = {
            type: "spring",
            stiffness: 500,
            damping: 20,
            mass: .8
        },
        l = {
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

    function o({
        children: e,
        className: o,
        seed: d,
        hoverEffect: c = !1,
        activeEffect: p = !1,
        decoration: u = "none",
        onClick: m,
        animateEntrance: h = !1,
        delay: x = 0
    }) {
        let f = (0, r.getRandomWobble)(d ? ? o ? ? u ? ? "wobbly-card");
        return (0, t.jsx)(i.LazyMotion, {
            features: a.domAnimation,
            children: (0, t.jsxs)(s.m.div, {
                className: (0, r.cn)("relative group", m && "cursor-pointer"),
                onClick: m,
                variants: h ? l : void 0,
                initial: h ? "hidden" : void 0,
                whileInView: h ? "visible" : void 0,
                viewport: h ? {
                    once: !0,
                    margin: "-50px"
                } : void 0,
                transition: h ? {
                    delay: x
                } : void 0,
                children: ["tape" === u && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-gray-400/30 rotate-2 z-20 pointer-events-none",
                    style: {
                        maskImage: "url(https://grainy-gradients.vercel.app/noise.svg)"
                    }
                }), "tack" === u && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-2 border-ink shadow-xs z-20 pointer-events-none"
                }), (0, t.jsx)(s.m.div, {
                    className: (0, r.cn)("border-[3px] border-ink p-6 relative z-10", "shadow-hard", !o ? .includes("bg-") && "bg-white", o),
                    style: {
                        borderRadius: f
                    },
                    whileHover: c ? {
                        y: -8,
                        rotate: 1,
                        boxShadow: "10px 10px 0px 0px #2d2d2d",
                        transition: n
                    } : void 0,
                    whileTap: c || p ? {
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
    e.s(["WobblyCard", () => o])
}, 72064, e => {
    "use strict";
    var t = e.i(44548),
        i = e.i(30607);
    let a = (t.default.env.NEXT_PUBLIC_VAULT_COMING_SOON ? ? "true") === "true",
        s = {
            prompt: "prompt",
            copy: "copy",
            ui: "ui",
            code: "code",
            checklist: "checklist"
        },
        r = {
            free: "free",
            subscriber: "subscriber",
            paid: "paid"
        };
    i.default.map(e => {
        let t = s[e.type],
            i = r[e.access];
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
    }], "VAULT_COMING_SOON", 0, a])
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
        a = e.i(27894),
        s = e.i(53879),
        r = e.i(70435),
        n = e.i(18677),
        l = e.i(98631);
    let o = (0, l.default)("gift", [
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
    var d = e.i(52512),
        c = e.i(31305),
        p = e.i(54267),
        u = e.i(39257),
        m = e.i(23356),
        h = e.i(52897);
    let x = ["AI prompt templates & workflows", "Landing page copy formulas", "Behind-the-scenes agent ops"];

    function f({
        className: e
    }) {
        let [a, s] = (0, i.useState)(""), [r, l] = (0, i.useState)("idle"), [f, g] = (0, i.useState)(""), b = async e => {
            e.preventDefault(), e.stopPropagation(), l("loading"), g(""), (0, h.trackEvent)("subscribe_submit", {
                source: "copy_pack_card"
            });
            try {
                let e = await fetch("/api/subscribe", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email: a
                        })
                    }),
                    t = await e.json().catch(() => null);
                if (!e.ok) throw Error(t ? .error || "Subscription failed");
                l("success"), (0, h.trackEvent)("subscribe_success", {
                    source: "copy_pack_card"
                })
            } catch (e) {
                l("error"), g(e instanceof Error ? e.message : "Something went wrong")
            }
        };
        return (0, t.jsx)(m.WobblyCard, {
            className: (0, h.cn)("bg-gradient-to-br from-purple-50 to-blue-50", e),
            decoration: "tape",
            hoverEffect: !0,
            children: (0, t.jsxs)("div", {
                className: "flex flex-col h-full",
                children: [(0, t.jsxs)("div", {
                    className: "flex items-center gap-2 mb-3 text-purple-600",
                    children: [(0, t.jsx)(o, {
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
                    children: x.map((e, i) => (0, t.jsxs)("li", {
                        className: "flex items-center gap-2 text-sm text-ink/70",
                        children: [(0, t.jsx)(p.Check, {
                            size: 14,
                            className: "text-purple-500 flex-shrink-0"
                        }), (0, t.jsx)("span", {
                            children: e
                        })]
                    }, i))
                }), "success" === r ? (0, t.jsxs)("div", {
                    className: "p-4 bg-green-100 border-2 border-green-600 rounded-xl text-center",
                    children: [(0, t.jsx)(u.Sparkles, {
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
                    onSubmit: b,
                    className: "space-y-3",
                    children: [(0, t.jsxs)("div", {
                        className: "relative",
                        children: [(0, t.jsx)(c.Mail, {
                            size: 16,
                            className: "absolute left-3 top-1/2 -translate-y-1/2 text-ink/30"
                        }), (0, t.jsx)("input", {
                            type: "email",
                            required: !0,
                            placeholder: "your@email.com",
                            value: a,
                            onChange: e => s(e.target.value),
                            className: "w-full pl-9 pr-4 py-2.5 bg-white border-2 border-ink/20 rounded-lg text-sm font-body focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all placeholder:text-ink/30"
                        })]
                    }), (0, t.jsx)(n.Button, {
                        type: "submit",
                        variant: "primary",
                        size: "sm",
                        className: "w-full justify-center group",
                        disabled: "loading" === r,
                        children: "loading" === r ? "Subscribing..." : (0, t.jsxs)(t.Fragment, {
                            children: ["Get Free Access", (0, t.jsx)(d.ArrowRight, {
                                size: 16,
                                className: "ml-2 group-hover:translate-x-1 transition-transform"
                            })]
                        })
                    }), "error" === r && (0, t.jsx)("p", {
                        className: "text-red-600 text-xs font-medium text-center",
                        children: f
                    }), (0, t.jsx)("p", {
                        className: "text-center text-[10px] text-ink/40 font-medium",
                        children: "No spam, ever. Unsubscribe anytime."
                    })]
                })]
            })
        })
    }

    function g(e) {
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

    function b({
        className: e,
        fill: i = "none",
        ...a
    }) {
        return (0, t.jsx)("svg", {
            width: "30",
            height: "30",
            viewBox: "0 0 30 30",
            fill: "none",
            className: e,
            ...a,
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
        j = e.i(72064),
        w = e.i(85818);
    let k = (0, l.default)("twitter", [
        ["path", {
            d: "M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z",
            key: "pff0z6"
        }]
    ]);

    function N() {
        let [e, l] = (0, i.useState)(""), [o, d] = (0, i.useState)("idle"), [c, p] = (0, i.useState)(""), u = async t => {
            t.preventDefault(), d("loading"), p(""), (0, h.trackEvent)("subscribe_submit", {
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
                d("success"), (0, h.trackEvent)("subscribe_success", {
                    source: "contact"
                })
            } catch (e) {
                d("error"), e instanceof Error ? p(e.message || j.ERROR_MESSAGES[0]) : p(j.ERROR_MESSAGES[0])
            }
        };
        return (0, t.jsx)(a.LazyMotion, {
            features: s.domAnimation,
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
                            children: "success" === o ? (0, t.jsx)("div", {
                                className: "p-4 bg-green-50 border-2 border-green-800 text-green-800 rounded-xl font-bold animate-in zoom-in",
                                children: "Thanks! Check your inbox for confirmation."
                            }) : (0, t.jsxs)("form", {
                                onSubmit: u,
                                className: "flex flex-col gap-3 relative z-10",
                                children: [(0, t.jsxs)("div", {
                                    className: "flex flex-col sm:flex-row gap-3",
                                    children: [(0, t.jsx)("input", {
                                        type: "email",
                                        required: !0,
                                        placeholder: "your@email.com",
                                        value: e,
                                        onChange: e => l(e.target.value),
                                        className: "flex-1 px-4 py-3 bg-white border-2 border-ink font-body text-lg focus:outline-none focus:ring-2 focus:ring-secondary/50 rounded-lg shadow-xs transition-shadow placeholder:text-ink/30"
                                    }), (0, t.jsx)(n.Button, {
                                        type: "submit",
                                        disabled: "loading" === o,
                                        className: "whitespace-nowrap",
                                        children: "loading" === o ? "..." : "Subscribe"
                                    })]
                                }), "error" === o && (0, t.jsx)("p", {
                                    className: "text-red-600 font-bold text-sm",
                                    children: c || j.ERROR_MESSAGES[0]
                                }), (0, t.jsxs)("p", {
                                    className: "text-xs text-ink/40 font-bold uppercase tracking-wide flex items-center gap-2",
                                    children: [(0, t.jsx)("span", {
                                        className: "w-2 h-2 rounded-full bg-green-500 inline-block"
                                    }), j.PRIVACY_PROMISE]
                                })]
                            })
                        })]
                    }), (0, t.jsx)(r.m.div, {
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
                        children: (0, t.jsx)(f, {})
                    })]
                })]
            })
        })
    }

    function C() {
        let e = [{
            href: "https://x.com/Voxyz_AI",
            icon: k,
            label: "Twitter",
            bg: "#C9B8FF",
            color: "#2d2d2d"
        }, {
            href: "https://github.com/Heyvhuang",
            icon: w.Github,
            label: "GitHub",
            bg: "#2d2d2d",
            color: "#ffffff"
        }, {
            href: "mailto:voxyz.developer@gmail.com",
            icon: c.Mail,
            label: "Email",
            bg: "#FF7F6E",
            color: "#2d2d2d"
        }];
        return (0, t.jsxs)(a.LazyMotion, {
            features: s.domAnimation,
            children: [(0, t.jsx)("div", {
                className: "w-full text-ink opacity-10 rotate-180 translate-y-1 overflow-hidden",
                children: (0, t.jsx)(g, {})
            }), (0, t.jsxs)(r.m.footer, {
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
                    children: (0, t.jsx)(b, {
                        className: "w-8 h-8 rotate-12"
                    })
                }), (0, t.jsx)("div", {
                    className: "absolute right-10 top-10 opacity-20 hidden md:block",
                    children: (0, t.jsx)(b, {
                        className: "w-6 h-6 -rotate-12"
                    })
                }), (0, t.jsxs)("div", {
                    className: "flex flex-col items-center gap-6",
                    children: [(0, t.jsx)("div", {
                        className: "flex gap-6",
                        children: e.map((e, i) => (0, t.jsx)(r.m.a, {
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
                        children: [(0, t.jsx)(r.m.a, {
                            href: "/insights",
                            className: "hover:text-ink",
                            whileHover: {
                                scale: 1.05
                            },
                            children: "Insights"
                        }), (0, t.jsx)(r.m.a, {
                            href: "/privacy",
                            className: "hover:text-ink",
                            whileHover: {
                                scale: 1.05
                            },
                            children: "Privacy"
                        }), (0, t.jsx)(r.m.a, {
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
    e.s(["ContactSubscribe", () => N, "Footer", () => C], 12111)
}, 98363, e => {
    "use strict";
    let t = (0, e.i(98631).default)("shield-check", [
        ["path", {
            d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
            key: "oel41y"
        }],
        ["path", {
            d: "m9 12 2 2 4-4",
            key: "dzmm74"
        }]
    ]);
    e.s(["ShieldCheck", () => t], 98363)
}, 49202, e => {
    "use strict";
    let t = (0, e.i(98631).default)("file-text", [
        ["path", {
            d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
            key: "1oefj6"
        }],
        ["path", {
            d: "M14 2v5a1 1 0 0 0 1 1h5",
            key: "wfsgrz"
        }],
        ["path", {
            d: "M10 9H8",
            key: "b1mrlr"
        }],
        ["path", {
            d: "M16 13H8",
            key: "t4e002"
        }],
        ["path", {
            d: "M16 17H8",
            key: "z1uh3a"
        }]
    ]);
    e.s(["FileText", () => t], 49202)
}, 12780, e => {
    "use strict";
    let t = (0, e.i(98631).default)("radar", [
        ["path", {
            d: "M19.07 4.93A10 10 0 0 0 6.99 3.34",
            key: "z3du51"
        }],
        ["path", {
            d: "M4 6h.01",
            key: "oypzma"
        }],
        ["path", {
            d: "M2.29 9.62A10 10 0 1 0 21.31 8.35",
            key: "qzzz0"
        }],
        ["path", {
            d: "M16.24 7.76A6 6 0 1 0 8.23 16.67",
            key: "1yjesh"
        }],
        ["path", {
            d: "M12 18h.01",
            key: "mhygvu"
        }],
        ["path", {
            d: "M17.99 11.66A6 6 0 0 1 15.77 16.67",
            key: "1u2y91"
        }],
        ["circle", {
            cx: "12",
            cy: "12",
            r: "2",
            key: "1c9p78"
        }],
        ["path", {
            d: "m13.41 10.59 5.66-5.66",
            key: "mhq4k0"
        }]
    ]);
    e.s(["Radar", () => t], 12780)
}, 61980, e => {
    "use strict";
    let t = (0, e.i(98631).default)("rocket", [
        ["path", {
            d: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",
            key: "m3kijz"
        }],
        ["path", {
            d: "m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",
            key: "1fmvmk"
        }],
        ["path", {
            d: "M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0",
            key: "1f8sc4"
        }],
        ["path", {
            d: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
            key: "qeys4"
        }]
    ]);
    e.s(["Rocket", () => t], 61980)
}, 69552, 4008, e => {
    "use strict";
    var t = e.i(98631);
    let i = (0, t.default)("flask-conical", [
        ["path", {
            d: "M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2",
            key: "18mbvz"
        }],
        ["path", {
            d: "M6.453 15h11.094",
            key: "3shlmq"
        }],
        ["path", {
            d: "M8.5 2h7",
            key: "csnxdl"
        }]
    ]);
    e.s(["FlaskConical", () => i], 69552);
    let a = (0, t.default)("hammer", [
        ["path", {
            d: "m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9",
            key: "1hayfq"
        }],
        ["path", {
            d: "m18 15 4-4",
            key: "16gjal"
        }],
        ["path", {
            d: "m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5",
            key: "15ts47"
        }]
    ]);
    e.s(["Hammer", () => a], 4008)
}, 94294, e => {
    "use strict";
    let t = (0, e.i(98631).default)("target", [
        ["circle", {
            cx: "12",
            cy: "12",
            r: "10",
            key: "1mglay"
        }],
        ["circle", {
            cx: "12",
            cy: "12",
            r: "6",
            key: "1vlfrh"
        }],
        ["circle", {
            cx: "12",
            cy: "12",
            r: "2",
            key: "1c9p78"
        }]
    ]);
    e.s(["Target", () => t], 94294)
}, 83690, e => {
    "use strict";
    let t = (0, e.i(98631).default)("eye", [
        ["path", {
            d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
            key: "1nclc0"
        }],
        ["circle", {
            cx: "12",
            cy: "12",
            r: "3",
            key: "1v7zrd"
        }]
    ]);
    e.s(["Eye", () => t], 83690)
}, 65993, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(27894),
        a = e.i(53879),
        s = e.i(70435),
        r = e.i(80630),
        n = e.i(59878);
    let l = {
        some: 0,
        all: 1
    };

    function o(e, {
        root: t,
        margin: i,
        amount: a,
        once: s = !1,
        initial: d = !1
    } = {}) {
        let [c, p] = (0, r.useState)(d);
        return (0, r.useEffect)(() => {
            if (!e.current || s && c) return;
            let r = {
                root: t && t.current || void 0,
                margin: i,
                amount: a
            };
            return function(e, t, {
                root: i,
                margin: a,
                amount: s = "some"
            } = {}) {
                let r = (0, n.resolveElements)(e),
                    o = new WeakMap,
                    d = new IntersectionObserver(e => {
                        e.forEach(e => {
                            let i = o.get(e.target);
                            if (!!i !== e.isIntersecting)
                                if (e.isIntersecting) {
                                    let i = t(e.target, e);
                                    "function" == typeof i ? o.set(e.target, i) : d.unobserve(e.target)
                                } else "function" == typeof i && (i(e), o.delete(e.target))
                        })
                    }, {
                        root: i,
                        rootMargin: a,
                        threshold: "number" == typeof s ? s : l[s]
                    });
                return r.forEach(e => d.observe(e)), () => d.disconnect()
            }(e.current, () => (p(!0), s ? void 0 : () => p(!1)), r)
        }, [t, e, i, s, a]), c
    }
    var d = e.i(83690),
        c = e.i(69552),
        p = e.i(4008),
        u = e.i(61980);
    let m = {
        watching: {
            color: "#2d2d2d",
            fillColor: "#e5e0d8",
            icon: d.Eye,
            label: "Watching",
            subLabel: "Ideas tracked"
        },
        validating: {
            color: "#2d5da1",
            fillColor: "#93c5fd",
            icon: c.FlaskConical,
            label: "Validating",
            subLabel: "Testing demand"
        },
        building: {
            color: "#d97706",
            fillColor: "#fcd34d",
            icon: p.Hammer,
            label: "Building",
            subLabel: "In development"
        },
        shipped: {
            color: "#ff4d4d",
            fillColor: "#fca5a5",
            icon: u.Rocket,
            label: "Shipped",
            subLabel: "Live products"
        }
    };

    function h({
        value: e,
        delay: i = 0
    }) {
        let [a, s] = (0, r.useState)(0), n = (0, r.useRef)(null), l = o(n, {
            once: !0
        });
        return (0, r.useEffect)(() => {
            if (!l) return;
            let t = setTimeout(() => {
                let t = performance.now(),
                    i = a => {
                        let r = Math.min((a - t) / 1500, 1);
                        s(Math.round((1 - Math.pow(1 - r, 3)) * e)), r < 1 && requestAnimationFrame(i)
                    };
                requestAnimationFrame(i)
            }, i);
            return () => clearTimeout(t)
        }, [e, i, l]), (0, t.jsx)("span", {
            ref: n,
            children: a
        })
    }

    function x({
        delay: e,
        duration: i,
        pathId: a
    }) {
        return (0, t.jsx)(s.m.path, {
            d: "M2 0 L10 2 L5 6 L0 3 Z",
            fill: "#2d2d2d",
            opacity: "0.6",
            initial: {
                offsetDistance: "0%",
                scale: .8,
                rotate: 0
            },
            animate: {
                offsetDistance: "100%",
                rotate: [0, 10, -5, 15, 0]
            },
            transition: {
                duration: i,
                delay: e,
                repeat: 1 / 0,
                ease: "linear",
                rotate: {
                    duration: i / 2,
                    repeat: 1 / 0,
                    repeatType: "reverse"
                }
            },
            style: {
                offsetPath: `url(#${a})`
            }
        })
    }

    function f({
        counts: e
    }) {
        let n = (0, r.useRef)(null),
            l = o(n, {
                once: !0,
                margin: "-50px"
            }),
            d = Math.max(e.watching, 1),
            c = [{
                key: "watching",
                count: e.watching
            }, {
                key: "validating",
                count: e.validating
            }, {
                key: "building",
                count: e.building
            }, {
                key: "shipped",
                count: e.shipped
            }],
            p = c.map(e => 24 + 46 * Math.sqrt(e.count / d)),
            u = (0, r.useMemo)(() => {
                let e = [{
                        x: 0,
                        h: p[0]
                    }, {
                        x: 175,
                        h: .7 * p[0] + .3 * p[1]
                    }, {
                        x: 350,
                        h: .5 * p[1] + .5 * p[2]
                    }, {
                        x: 525,
                        h: .5 * p[2] + .5 * p[3]
                    }, {
                        x: 700,
                        h: p[3]
                    }],
                    t = e.map((t, i) => {
                        if (0 === i) return `M ${t.x},${50-t.h/2}`;
                        let a = e[i - 1],
                            s = (a.x + t.x) / 2;
                        return `C ${s},${50-a.h/2} ${s},${50-t.h/2} ${t.x},${50-t.h/2}`
                    }).join(" "),
                    i = [...e].reverse().map((t, i) => {
                        if (0 === i) return `L ${t.x},${50+t.h/2}`;
                        let a = [...e].reverse()[i - 1],
                            s = (a.x + t.x) / 2;
                        return `C ${s},${50+a.h/2} ${s},${50+t.h/2} ${t.x},${50+t.h/2}`
                    }).join(" ");
                return `${t} ${i} Z`
            }, [p]),
            f = (0, r.useMemo)(() => Array.from({
                length: 8
            }, (e, t) => ({
                id: t,
                delay: .8 * t,
                duration: 6 + 47 * t % 100 / 100 * 2
            })), []);
        return (0, t.jsx)(i.LazyMotion, {
            features: a.domAnimation,
            children: (0, t.jsxs)("div", {
                ref: n,
                className: "w-full",
                children: [(0, t.jsx)("div", {
                    className: "grid grid-cols-4 gap-2 md:gap-4 mb-4",
                    children: c.map((e, i) => {
                        let a = m[e.key],
                            r = a.icon;
                        return (0, t.jsxs)(s.m.div, {
                            className: "flex flex-col items-center text-center group cursor-default",
                            initial: {
                                opacity: 0,
                                y: -20
                            },
                            animate: l ? {
                                opacity: 1,
                                y: 0
                            } : {},
                            transition: {
                                delay: .2 + .1 * i
                            },
                            children: [(0, t.jsx)(s.m.div, {
                                className: "w-11 h-11 md:w-12 md:h-12 rounded-xl border-2 border-ink flex items-center justify-center mb-2 bg-paper shadow-hard-sm",
                                whileHover: {
                                    scale: 1.1,
                                    rotate: 5,
                                    backgroundColor: a.fillColor
                                },
                                transition: {
                                    type: "spring",
                                    stiffness: 400
                                },
                                children: (0, t.jsx)(r, {
                                    size: 22,
                                    className: "text-ink"
                                })
                            }), (0, t.jsx)(s.m.div, {
                                className: "font-heading text-2xl md:text-3xl font-black text-ink leading-none",
                                initial: {
                                    scale: 0
                                },
                                animate: l ? {
                                    scale: 1
                                } : {},
                                transition: {
                                    delay: .4 + .1 * i,
                                    type: "spring",
                                    bounce: .4
                                },
                                children: (0, t.jsx)(h, {
                                    value: e.count,
                                    delay: 500 + 100 * i
                                })
                            }), (0, t.jsx)("div", {
                                className: "text-[10px] md:text-xs font-bold uppercase tracking-wider mt-1 text-ink/70 group-hover:text-ink transition-colors",
                                children: a.label
                            }), (0, t.jsx)("div", {
                                className: "text-[9px] md:text-[10px] text-ink/40 hidden sm:block",
                                children: a.subLabel
                            })]
                        }, e.key)
                    })
                }), (0, t.jsxs)("div", {
                    className: "relative pt-6",
                    children: [" ", (0, t.jsxs)("svg", {
                        viewBox: "0 0 700 120",
                        className: "w-full h-auto",
                        style: {
                            minHeight: "100px"
                        },
                        preserveAspectRatio: "xMidYMid meet",
                        children: [(0, t.jsxs)("defs", {
                            children: [(0, t.jsxs)("linearGradient", {
                                id: "riverGradient",
                                x1: "0%",
                                y1: "0%",
                                x2: "100%",
                                y2: "0%",
                                children: [(0, t.jsx)("stop", {
                                    offset: "0%",
                                    stopColor: m.watching.fillColor
                                }), (0, t.jsx)("stop", {
                                    offset: "35%",
                                    stopColor: m.validating.fillColor
                                }), (0, t.jsx)("stop", {
                                    offset: "70%",
                                    stopColor: m.building.fillColor
                                }), (0, t.jsx)("stop", {
                                    offset: "100%",
                                    stopColor: m.shipped.fillColor
                                })]
                            }), (0, t.jsxs)("filter", {
                                id: "watercolor-clean",
                                x: "-20%",
                                y: "-20%",
                                width: "140%",
                                height: "140%",
                                children: [(0, t.jsx)("feTurbulence", {
                                    type: "fractalNoise",
                                    baseFrequency: "0.015",
                                    numOctaves: "3",
                                    result: "noise"
                                }), (0, t.jsx)("feDisplacementMap", { in: "SourceGraphic",
                                    in2: "noise",
                                    scale: "8",
                                    xChannelSelector: "R",
                                    yChannelSelector: "G",
                                    result: "displaced"
                                }), (0, t.jsx)("feGaussianBlur", { in: "displaced",
                                    stdDeviation: "0.3",
                                    result: "blurred"
                                }), (0, t.jsx)("feComposite", {
                                    operator: "in",
                                    in: "blurred",
                                    in2: "SourceGraphic",
                                    result: "final"
                                })]
                            }), (0, t.jsxs)("filter", {
                                id: "pencil-stroke",
                                children: [(0, t.jsx)("feTurbulence", {
                                    type: "fractalNoise",
                                    baseFrequency: "0.5",
                                    numOctaves: "4",
                                    result: "noise"
                                }), (0, t.jsx)("feDisplacementMap", { in: "SourceGraphic",
                                    in2: "noise",
                                    scale: "1.5"
                                })]
                            }), (0, t.jsx)("path", {
                                id: "flowPath",
                                d: "M 0,50 C 175,50 175,50 350,50 C 525,50 525,50 700,50"
                            })]
                        }), [0, 1, 2, 3].map(e => (0, t.jsx)(s.m.line, {
                            x1: 175 * e + 87.5,
                            y1: -20,
                            x2: 175 * e + 87.5,
                            y2: 95,
                            stroke: Object.values(m)[e].color,
                            strokeWidth: "1.5",
                            strokeDasharray: "4 6",
                            strokeLinecap: "round",
                            opacity: "0.3",
                            initial: {
                                pathLength: 0,
                                opacity: 0
                            },
                            animate: l ? {
                                pathLength: 1,
                                opacity: .3
                            } : {},
                            transition: {
                                delay: .8 + .1 * e,
                                duration: .8
                            }
                        }, `guide-${e}`)), (0, t.jsx)(s.m.path, {
                            d: u,
                            fill: "url(#riverGradient)",
                            stroke: "#2d2d2d",
                            strokeWidth: "2",
                            strokeDasharray: "2000",
                            strokeLinejoin: "round",
                            strokeLinecap: "round",
                            filter: "url(#watercolor-clean)",
                            style: {
                                filter: "url(#watercolor-clean)"
                            },
                            initial: {
                                opacity: 0,
                                scaleX: .8,
                                x: -50
                            },
                            animate: l ? {
                                opacity: .9,
                                scaleX: 1,
                                x: 0
                            } : {},
                            transition: {
                                duration: 1.2,
                                ease: "easeOut"
                            }
                        }), (0, t.jsx)(s.m.path, {
                            d: u,
                            fill: "none",
                            stroke: "#2d2d2d",
                            strokeWidth: "2.5",
                            filter: "url(#pencil-stroke)",
                            opacity: "0.8",
                            initial: {
                                pathLength: 0
                            },
                            animate: l ? {
                                pathLength: 1
                            } : {},
                            transition: {
                                duration: 1.5,
                                ease: "easeInOut"
                            }
                        }), l && f.map(e => (0, t.jsx)(x, {
                            delay: e.delay + .8,
                            duration: e.duration,
                            pathId: "flowPath"
                        }, e.id))]
                    }), (0, t.jsxs)(s.m.div, {
                        className: "text-center mt-2 flex items-center justify-center gap-2 text-ink/30",
                        initial: {
                            opacity: 0
                        },
                        animate: l ? {
                            opacity: 1
                        } : {},
                        transition: {
                            delay: 1.2
                        },
                        children: [(0, t.jsx)("span", {
                            className: "text-[10px] md:text-xs font-body",
                            children: "Ideas flow from left to right"
                        }), (0, t.jsx)(s.m.span, {
                            className: "text-xs",
                            animate: {
                                x: [0, 4, 0]
                            },
                            transition: {
                                duration: 1.5,
                                repeat: 1 / 0
                            },
                            children: "→"
                        })]
                    })]
                })]
            })
        })
    }
    e.s(["FlowRiver", () => f], 65993)
}, 95697, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(27894),
        a = e.i(53879),
        s = e.i(70435),
        r = e.i(13481),
        n = e.i(23356);
    let l = [{
        emoji: "🧠",
        title: "They Think",
        description: "Agents read signals, analyze markets, and form strategies — on their own."
    }, {
        emoji: "⚡",
        title: "They Act",
        description: "They write articles, post tweets, ship code. No human tells them when or what."
    }, {
        emoji: "👁️",
        title: "You See Everything",
        description: "Every decision, every conversation, every output — live and transparent."
    }];

    function o() {
        return (0, t.jsx)(i.LazyMotion, {
            features: a.domAnimation,
            children: (0, t.jsx)(r.AnimatedSection, {
                className: "py-16 px-4",
                delay: .1,
                children: (0, t.jsxs)("div", {
                    className: "max-w-5xl mx-auto",
                    children: [(0, t.jsxs)(r.AnimatedItem, {
                        className: "text-center mb-12",
                        children: [(0, t.jsx)("h2", {
                            className: "font-heading text-4xl md:text-5xl font-bold mb-3",
                            children: "How It Works"
                        }), (0, t.jsx)("p", {
                            className: "font-body text-lg text-ink/60 max-w-xl mx-auto",
                            children: "No prompts. No babysitting. Just agents doing real work."
                        })]
                    }), (0, t.jsx)("div", {
                        className: "grid grid-cols-1 md:grid-cols-3 gap-6",
                        children: l.map((e, i) => (0, t.jsx)(s.m.div, {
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
                                delay: .12 * i,
                                type: "spring",
                                bounce: .25
                            },
                            children: (0, t.jsx)(n.WobblyCard, {
                                seed: `hiw-${i}`,
                                hoverEffect: !0,
                                className: "bg-white h-full",
                                children: (0, t.jsxs)("div", {
                                    className: "p-6 text-center",
                                    children: [(0, t.jsx)("div", {
                                        className: "text-4xl mb-4",
                                        children: e.emoji
                                    }), (0, t.jsx)("h3", {
                                        className: "font-heading text-xl font-black mb-2 text-ink",
                                        children: e.title
                                    }), (0, t.jsx)("p", {
                                        className: "font-body text-sm text-ink/60 leading-relaxed",
                                        children: e.description
                                    })]
                                })
                            })
                        }, e.title))
                    })]
                })
            })
        })
    }
    e.s(["HowItWorks", () => o])
}, 8246, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(27894),
        a = e.i(53879),
        s = e.i(70435),
        r = e.i(85818);
    let n = (0, e.i(98631).default)("refresh-cw", [
        ["path", {
            d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
            key: "v9h5vc"
        }],
        ["path", {
            d: "M21 3v5h-5",
            key: "1q7to0"
        }],
        ["path", {
            d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
            key: "3uifl3"
        }],
        ["path", {
            d: "M8 16H3v5",
            key: "1cv678"
        }]
    ]);
    var l = e.i(49202),
        o = e.i(98363),
        d = e.i(54267),
        c = e.i(13481);
    let p = {
        title: "ShipFaster",
        subtitle: "End-to-end development workflows for coding agents",
        githubUrl: "https://github.com/Heyvhuang/ship-faster",
        contextLine: "All products above are built with this system.",
        tagline: "Ship small. Ship fast. Ship often.",
        sellingPoints: [{
            icon: n,
            title: "Resumable",
            description: "Interrupted? Pick up right where you left off.",
            iconColor: "text-secondary"
        }, {
            icon: l.FileText,
            title: "Logged",
            description: "Every step recorded. Full traceability.",
            iconColor: "text-ink"
        }, {
            icon: o.ShieldCheck,
            title: "Gated",
            description: "Dangerous ops require your approval.",
            iconColor: "text-accent"
        }]
    };

    function u() {
        return (0, t.jsx)(i.LazyMotion, {
            features: a.domAnimation,
            children: (0, t.jsxs)(c.AnimatedSection, {
                className: "py-12 px-4 relative overflow-hidden",
                children: [(0, t.jsx)(s.m.svg, {
                    className: "absolute bottom-8 left-8 w-12 h-4 text-ink/10 hidden md:block",
                    viewBox: "0 0 48 16",
                    fill: "none",
                    initial: {
                        opacity: 0,
                        x: -20
                    },
                    whileInView: {
                        opacity: .1,
                        x: 0
                    },
                    viewport: {
                        once: !0
                    },
                    transition: {
                        delay: .5,
                        duration: .6
                    },
                    children: (0, t.jsx)("path", {
                        d: "M0 8 Q8 0, 16 8 Q24 16, 32 8 Q40 0, 48 8",
                        stroke: "currentColor",
                        strokeWidth: "2",
                        strokeLinecap: "round"
                    })
                }), (0, t.jsx)("div", {
                    className: "max-w-6xl mx-auto relative",
                    children: (0, t.jsxs)("div", {
                        className: "flex flex-col md:flex-row md:items-center md:gap-12",
                        children: [(0, t.jsxs)(c.AnimatedItem, {
                            className: "md:w-3/5 mb-10 md:mb-0",
                            children: [(0, t.jsx)("div", {
                                className: "mb-4",
                                children: (0, t.jsx)(s.m.span, {
                                    className: "inline-block px-3 py-1.5 bg-yellow-100 border-2 border-ink text-xs font-bold text-ink uppercase tracking-wider shadow-[2px_2px_0px_0px_#2d2d2d] -rotate-2",
                                    whileHover: {
                                        rotate: 0,
                                        scale: 1.05
                                    },
                                    children: "The Engine"
                                })
                            }), (0, t.jsxs)("h2", {
                                className: "font-heading text-4xl md:text-5xl font-bold mb-4 relative inline-block",
                                children: [p.title, (0, t.jsx)("svg", {
                                    className: "absolute -bottom-2 left-0 w-full h-3",
                                    viewBox: "0 0 200 12",
                                    preserveAspectRatio: "none",
                                    children: (0, t.jsx)("path", {
                                        d: "M0 6 Q50 0, 100 6 Q150 12, 200 6",
                                        stroke: "#2d2d2d",
                                        strokeWidth: "2",
                                        strokeLinecap: "round",
                                        fill: "none",
                                        opacity: "0.3"
                                    })
                                })]
                            }), (0, t.jsx)("p", {
                                className: "font-body text-lg text-ink/70 mb-6",
                                children: p.subtitle
                            }), (0, t.jsx)("p", {
                                className: "font-body text-base text-ink/60 mb-6",
                                children: p.contextLine
                            }), (0, t.jsx)("div", {
                                className: "mb-6",
                                children: (0, t.jsxs)("a", {
                                    href: p.githubUrl,
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                    className: "inline-flex items-center gap-2 px-6 py-3 bg-ink text-white font-bold rounded-lg hover:bg-ink/90 transition-all duration-200 border-2 border-ink shadow-[3px_3px_0px_0px_#2d2d2d] hover:shadow-[5px_5px_0px_0px_#2d2d2d] hover:-translate-y-0.5 group",
                                    children: [(0, t.jsx)(r.Github, {
                                        size: 20,
                                        className: "group-hover:rotate-12 transition-transform"
                                    }), "View on GitHub"]
                                })
                            }), (0, t.jsx)("p", {
                                className: "font-heading text-sm text-ink/60 tracking-widest uppercase",
                                children: p.tagline
                            })]
                        }), (0, t.jsx)(s.m.div, {
                            className: "md:w-2/5",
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
                            children: (0, t.jsx)("div", {
                                className: "bg-white border-2 border-ink rounded-xl shadow-[4px_4px_0px_0px_#2d2d2d] overflow-hidden",
                                children: p.sellingPoints.map((e, i) => {
                                    let a = e.icon;
                                    return (0, t.jsxs)("div", {
                                        className: `p-4 flex items-start gap-4 ${i!==p.sellingPoints.length-1?"border-b-2 border-ink/10":""}`,
                                        children: [(0, t.jsx)("div", {
                                            className: "flex-shrink-0 mt-0.5",
                                            children: (0, t.jsx)("div", {
                                                className: "w-6 h-6 rounded-full bg-green-100 flex items-center justify-center",
                                                children: (0, t.jsx)(d.Check, {
                                                    className: "w-4 h-4 text-green-600"
                                                })
                                            })
                                        }), (0, t.jsxs)("div", {
                                            className: "flex-1",
                                            children: [(0, t.jsxs)("div", {
                                                className: "flex items-center gap-2 mb-1",
                                                children: [(0, t.jsx)(a, {
                                                    className: `w-4 h-4 ${e.iconColor}`
                                                }), (0, t.jsx)("h3", {
                                                    className: "font-heading font-bold",
                                                    children: e.title
                                                })]
                                            }), (0, t.jsx)("p", {
                                                className: "font-body text-sm text-ink/70",
                                                children: e.description
                                            })]
                                        })]
                                    }, i)
                                })
                            })
                        })]
                    })
                })]
            })
        })
    }
    e.s(["ShipFasterSection", () => u], 8246)
}, 1672, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(87285),
        a = e.i(27894),
        s = e.i(53879),
        r = e.i(70435);
    e.i(80630);
    var n = e.i(12780),
        l = e.i(52512),
        o = e.i(94294),
        d = e.i(83690),
        c = e.i(69552);
    (0, e.i(98631).default)("code-xml", [
        ["path", {
            d: "m18 16 4-4-4-4",
            key: "1inbqp"
        }],
        ["path", {
            d: "m6 8-4 4 4 4",
            key: "15zrgr"
        }],
        ["path", {
            d: "m14.5 4-5 16",
            key: "e7oirm"
        }]
    ]);
    var p = e.i(61980),
        u = e.i(13481),
        m = e.i(65993),
        h = e.i(52897);

    function x({
        hotspots: e
    }) {
        let d, c = (d = {
                Shipped: 0,
                Building: 0,
                Validating: 0,
                Watching: 0,
                Dropped: 0
            }, e.forEach(e => {
                void 0 !== d[e.status] && d[e.status]++
            }), d),
            p = c.Shipped + c.Building + c.Validating + c.Watching;
        return (0, t.jsx)(a.LazyMotion, {
            features: s.domAnimation,
            children: (0, t.jsxs)(u.AnimatedSection, {
                className: "py-20 px-4 max-w-7xl mx-auto",
                children: [(0, t.jsxs)("div", {
                    className: "flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6",
                    children: [(0, t.jsxs)(u.AnimatedItem, {
                        className: "max-w-2xl",
                        children: [(0, t.jsxs)(r.m.div, {
                            className: "inline-flex items-center gap-2 px-4 py-1.5 bg-accent text-white border-2 border-ink mb-4 shadow-hard-sm",
                            style: {
                                borderRadius: (0, h.getRandomWobble)("radar-badge")
                            },
                            whileHover: {
                                scale: 1.02,
                                rotate: -1
                            },
                            children: [(0, t.jsx)(n.Radar, {
                                size: 18
                            }), (0, t.jsx)("span", {
                                className: "font-bold text-sm tracking-wide",
                                children: "LIVE TRACKER"
                            })]
                        }), (0, t.jsx)("h2", {
                            className: "font-heading text-5xl md:text-6xl font-black text-ink mb-4",
                            children: "Demand Radar"
                        }), (0, t.jsxs)("p", {
                            className: "font-body text-xl text-ink/70",
                            children: ["Track ideas from ", (0, t.jsx)("span", {
                                className: "font-bold text-ink",
                                children: "discovery"
                            }), " to", " ", (0, t.jsx)("span", {
                                className: "font-bold text-accent",
                                children: "launch"
                            }), ". See what's cooking."]
                        })]
                    }), (0, t.jsxs)(r.m.div, {
                        className: "flex items-center gap-3 text-ink/50",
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
                        children: [(0, t.jsx)(o.Target, {
                            size: 20
                        }), (0, t.jsxs)("span", {
                            className: "font-mono text-sm",
                            children: [(0, t.jsx)("span", {
                                className: "font-bold text-ink",
                                children: p
                            }), " ideas in pipeline"]
                        })]
                    })]
                }), (0, t.jsxs)(r.m.div, {
                    className: "mb-12 p-6 md:p-8 bg-paper border-3 border-ink rounded-3xl shadow-hard relative overflow-hidden",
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
                    children: [(0, t.jsx)("div", {
                        className: "absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-8 bg-gray-200/50 -rotate-1 z-20 pointer-events-none border border-white/40 shadow-sm backdrop-blur-sm",
                        style: {
                            maskImage: "url(https://grainy-gradients.vercel.app/noise.svg)"
                        }
                    }), (0, t.jsx)(m.FlowRiver, {
                        counts: {
                            watching: c.Watching,
                            validating: c.Validating,
                            building: c.Building,
                            shipped: c.Shipped
                        }
                    }), (0, t.jsxs)("div", {
                        className: "absolute bottom-6 right-12 hidden md:block opacity-60 pointer-events-none",
                        children: [(0, t.jsxs)("svg", {
                            width: "120",
                            height: "60",
                            viewBox: "0 0 120 60",
                            className: "overflow-visible",
                            children: [(0, t.jsx)("path", {
                                d: "M10,25 Q60,10 110,40",
                                fill: "none",
                                stroke: "#2d2d2d",
                                strokeWidth: "2.5",
                                strokeDasharray: "6 4",
                                strokeLinecap: "round",
                                markerEnd: "url(#arrowhead)",
                                style: {
                                    filter: "url(#pencil-texture)"
                                }
                            }), (0, t.jsxs)("defs", {
                                children: [(0, t.jsx)("marker", {
                                    id: "arrowhead",
                                    markerWidth: "12",
                                    markerHeight: "12",
                                    refX: "10",
                                    refY: "3.5",
                                    orient: "auto",
                                    children: (0, t.jsx)("path", {
                                        d: "M0 0 L10 3.5 L0 7",
                                        fill: "none",
                                        stroke: "#2d2d2d",
                                        strokeWidth: "2",
                                        strokeLinecap: "round",
                                        strokeLinejoin: "round"
                                    })
                                }), (0, t.jsxs)("filter", {
                                    id: "pencil-texture",
                                    children: [(0, t.jsx)("feTurbulence", {
                                        type: "fractalNoise",
                                        baseFrequency: "0.8",
                                        numOctaves: "3",
                                        result: "noise"
                                    }), (0, t.jsx)("feDisplacementMap", { in: "SourceGraphic",
                                        in2: "noise",
                                        scale: "2"
                                    })]
                                })]
                            })]
                        }), (0, t.jsx)("span", {
                            className: "font-heading text-sm text-ink/70 absolute -top-2 left-6 -rotate-6 tracking-wide",
                            children: "Flows this way"
                        })]
                    })]
                }), (0, t.jsx)(r.m.div, {
                    className: "mt-8",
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
                        delay: .3
                    },
                    children: (0, t.jsx)(i.default, {
                        href: "/radar",
                        className: "block group",
                        children: (0, t.jsxs)(r.m.div, {
                            className: "w-full bg-ink text-white p-5 md:p-6 flex items-center justify-between border-3 border-ink shadow-hard rounded-2xl",
                            whileHover: {
                                x: 4,
                                y: 4,
                                boxShadow: "0px 0px 0px 0px #2d2d2d"
                            },
                            transition: {
                                type: "spring",
                                stiffness: 400,
                                damping: 25
                            },
                            children: [(0, t.jsxs)("div", {
                                className: "flex items-center gap-4",
                                children: [(0, t.jsx)(r.m.div, {
                                    className: "bg-white/10 p-3 rounded-xl",
                                    animate: {
                                        rotate: [0, 10, -10, 0]
                                    },
                                    transition: {
                                        duration: 2,
                                        repeat: 1 / 0,
                                        repeatDelay: 3
                                    },
                                    children: (0, t.jsx)(n.Radar, {
                                        size: 28
                                    })
                                }), (0, t.jsxs)("div", {
                                    className: "flex flex-col",
                                    children: [(0, t.jsx)("span", {
                                        className: "font-heading font-bold text-xl leading-none",
                                        children: "Explore Full Radar"
                                    }), (0, t.jsx)("span", {
                                        className: "text-sm text-white/60 mt-1",
                                        children: "Vote on ideas & shape what gets built next"
                                    })]
                                })]
                            }), (0, t.jsxs)(r.m.div, {
                                className: "bg-white text-ink font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 border-2 border-white",
                                whileHover: {
                                    scale: 1.05
                                },
                                whileTap: {
                                    scale: .95
                                },
                                children: ["View All", (0, t.jsx)(l.ArrowRight, {
                                    size: 18
                                })]
                            })]
                        })
                    })
                })]
            })
        })
    }
    d.Eye, c.FlaskConical, p.Rocket, d.Eye, e.s(["RadarPreview", () => x], 1672)
}, 73560, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(87285),
        a = e.i(27894),
        s = e.i(53879),
        r = e.i(70435),
        n = e.i(18677),
        l = e.i(80630),
        o = e.i(30673);
    let d = (0, e.i(98631).default)("crown", [
            ["path", {
                d: "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z",
                key: "1vdc57"
            }],
            ["path", {
                d: "M5 21h14",
                key: "11awu3"
            }]
        ]),
        c = ["Working", "Thinking", "Researching", "Writing", "Analyzing"],
        p = ["📝", "🔍", "💡", "⚡", "🎯", "✨"];

    function u({
        agents: e,
        stats: n
    }) {
        let [u, m] = (0, l.useState)(0), [h, x] = (0, l.useState)(!1), f = new Map(n.map(e => [e.agentId, e])), g = n.reduce((e, t) => e + t.realEventCount, 0);
        return (0, l.useEffect)(() => {
            let e = window.setInterval(() => m(e => e + 1), 2e3);
            return () => window.clearInterval(e)
        }, []), (0, l.useEffect)(() => {
            x(!0)
        }, []), (0, t.jsx)(a.LazyMotion, {
            features: s.domAnimation,
            children: (0, t.jsx)(i.default, {
                href: "/stage",
                className: "block group w-full max-w-4xl mx-auto",
                children: (0, t.jsxs)(r.m.div, {
                    className: "relative rounded-3xl overflow-hidden transition-all duration-300",
                    initial: {
                        opacity: 0,
                        y: 20
                    },
                    animate: {
                        opacity: 1,
                        y: 0
                    },
                    whileHover: {
                        y: -2
                    },
                    children: [(0, t.jsx)("div", {
                        className: "absolute inset-0 bg-[#0a0a0a]/90 backdrop-blur-md border border-white/10 rounded-3xl z-0 transition-colors duration-300 group-hover:bg-[#0a0a0a]/95"
                    }), (0, t.jsx)("div", {
                        className: "absolute -top-10 -right-10 w-48 h-48 bg-emerald-500/5 blur-[60px] rounded-full pointer-events-none opacity-40 group-hover:opacity-60 transition-opacity duration-500"
                    }), (0, t.jsx)("div", {
                        className: "absolute -bottom-10 -left-10 w-48 h-48 bg-blue-500/5 blur-[60px] rounded-full pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-500"
                    }), (0, t.jsxs)("div", {
                        className: "relative z-10 p-6 md:p-8",
                        children: [(0, t.jsxs)("div", {
                            className: "flex items-center justify-between mb-8",
                            children: [(0, t.jsxs)("div", {
                                className: "flex items-center gap-4",
                                children: [(0, t.jsxs)("div", {
                                    className: "flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20",
                                    children: [(0, t.jsxs)("span", {
                                        className: "relative flex h-2 w-2",
                                        children: [(0, t.jsx)("span", {
                                            className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 duration-1000"
                                        }), (0, t.jsx)("span", {
                                            className: "relative inline-flex rounded-full h-2 w-2 bg-emerald-500"
                                        })]
                                    }), (0, t.jsx)("span", {
                                        className: "text-emerald-400 text-[10px] md:text-xs font-mono font-bold uppercase tracking-widest",
                                        children: "Live"
                                    })]
                                }), (0, t.jsx)("span", {
                                    className: "hidden md:inline-block w-px h-4 bg-white/10"
                                }), (0, t.jsxs)("span", {
                                    className: "text-white/50 text-xs md:text-sm font-body tracking-wide",
                                    children: [(0, t.jsx)("span", {
                                        className: "text-white font-bold font-heading text-lg mr-1.5",
                                        children: g
                                    }), "signals processed today"]
                                })]
                            }), (0, t.jsxs)(r.m.div, {
                                className: "flex items-center gap-1.5 text-white/40 group-hover:text-white/80 transition-colors duration-300",
                                whileHover: {
                                    x: 2
                                },
                                children: [(0, t.jsx)("span", {
                                    className: "text-xs font-medium tracking-wide",
                                    children: "Enter the Stage"
                                }), (0, t.jsx)("span", {
                                    className: "text-sm transition-transform duration-300 group-hover:translate-x-1",
                                    children: "→"
                                })]
                            })]
                        }), (0, t.jsx)("div", {
                            className: "grid grid-cols-3 sm:grid-cols-6 gap-x-2 gap-y-6 md:gap-4",
                            children: e.map((e, i) => {
                                let a, s, n, l, m;
                                return a = f.get(e.id), s = a ? .lastActivityAt ? new Date(a.lastActivityAt).getTime() : null, l = (n = h && "number" == typeof s && Number.isFinite(s) && Date.now() - s < 72e4) ? c[function(e, t) {
                                    if (t <= 0) return 0;
                                    let i = 0;
                                    for (let t = 0; t < e.length; t++) i = 31 * i + e.charCodeAt(t) >>> 0;
                                    return i % t
                                }(e.id, c.length)] : "Idle", m = n ? p[(u + i) % p.length] : null, (0, t.jsxs)(r.m.div, {
                                    className: "relative flex flex-col items-center group/agent",
                                    initial: {
                                        opacity: 0,
                                        y: 10
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    transition: {
                                        delay: .05 * i,
                                        duration: .4
                                    },
                                    children: [(0, t.jsxs)("div", {
                                        className: "relative mb-3",
                                        children: [(0, t.jsxs)(r.m.div, {
                                            className: `relative w-12 h-12 md:w-14 md:h-14 rounded-full overflow-hidden transition-all duration-300 ${n?"ring-2 ring-emerald-500/50 shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]":"ring-1 ring-white/10 opacity-70 group-hover/agent:opacity-100 group-hover/agent:ring-white/30"}`,
                                            whileHover: {
                                                y: -2
                                            },
                                            children: [(0, t.jsx)(o.default, {
                                                src: e.avatar,
                                                alt: e.name,
                                                width: 56,
                                                height: 56,
                                                className: `w-full h-full object-cover transition-transform duration-500 ${n?"scale-110":"grayscale-[0.3] group-hover/agent:grayscale-0 group-hover/agent:scale-105"}`
                                            }), n && (0, t.jsx)("div", {
                                                className: "absolute inset-0 bg-gradient-to-tr from-emerald-500/20 to-transparent pointer-events-none"
                                            })]
                                        }), n && m && (0, t.jsx)(r.m.div, {
                                            className: "absolute -top-2 -right-2 w-5 h-5 flex items-center justify-center bg-ink border border-white/10 rounded-full shadow-lg z-10",
                                            initial: {
                                                scale: 0,
                                                opacity: 0
                                            },
                                            animate: {
                                                scale: 1,
                                                opacity: 1
                                            },
                                            children: (0, t.jsx)("span", {
                                                className: "text-[10px] leading-none",
                                                children: m
                                            })
                                        }, m), "company-observer" === e.id && (0, t.jsx)(r.m.div, {
                                            className: "absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 shadow-lg grid place-items-center border border-amber-200/20 z-10",
                                            initial: {
                                                scale: 0
                                            },
                                            animate: {
                                                scale: 1
                                            },
                                            transition: {
                                                type: "spring",
                                                stiffness: 400,
                                                damping: 15
                                            },
                                            children: (0, t.jsx)(d, {
                                                className: "w-2.5 h-2.5 text-amber-950",
                                                strokeWidth: 3
                                            })
                                        })]
                                    }), (0, t.jsx)("span", {
                                        className: "text-white/80 group-hover/agent:text-white transition-colors text-[11px] md:text-xs font-bold tracking-wide mb-0.5",
                                        children: e.name
                                    }), (0, t.jsx)("div", {
                                        className: "h-4 flex items-center justify-center",
                                        children: (0, t.jsx)(r.m.span, {
                                            className: `text-[10px] font-mono tracking-tight ${n?"text-emerald-400":"text-white/30"}`,
                                            initial: {
                                                opacity: 0,
                                                y: 2
                                            },
                                            animate: {
                                                opacity: 1,
                                                y: 0
                                            },
                                            children: l
                                        }, l)
                                    }), a && a.realEventCount > 0 && (0, t.jsx)("div", {
                                        className: "mt-1.5",
                                        children: (0, t.jsx)("span", {
                                            className: "inline-flex items-center px-1.5 py-0.5 rounded-[4px] bg-white/5 border border-white/5 text-[9px] font-medium text-white/50",
                                            children: a.realEventCount
                                        })
                                    })]
                                }, e.id)
                            })
                        })]
                    }), (0, t.jsx)("div", {
                        className: "absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50"
                    })]
                })
            })
        })
    }
    let m = {
            hidden: {
                opacity: 0
            },
            visible: {
                opacity: 1,
                transition: {
                    staggerChildren: .15,
                    delayChildren: .1
                }
            }
        },
        h = {
            hidden: {
                opacity: 0,
                y: 30
            },
            visible: {
                opacity: 1,
                y: 0,
                transition: {
                    type: "spring",
                    bounce: .25,
                    duration: .8
                }
            }
        };

    function x({
        agents: e,
        stats: l
    }) {
        return (0, t.jsx)(a.LazyMotion, {
            features: s.domAnimation,
            children: (0, t.jsxs)("section", {
                className: "relative pt-32 pb-16 md:pt-40 md:pb-24 px-4 overflow-hidden",
                children: [(0, t.jsx)("div", {
                    className: "absolute inset-0 bg-gradient-to-b from-transparent via-slate-50/50 to-transparent pointer-events-none"
                }), (0, t.jsx)("div", {
                    className: "max-w-5xl mx-auto relative",
                    children: (0, t.jsxs)(r.m.div, {
                        className: "flex flex-col items-center text-center",
                        variants: m,
                        initial: "hidden",
                        animate: "visible",
                        children: [(0, t.jsx)(r.m.div, {
                            variants: h,
                            className: "mb-6",
                            children: (0, t.jsxs)("span", {
                                className: "inline-flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm font-bold rounded-full",
                                children: [(0, t.jsxs)("span", {
                                    className: "relative flex h-2 w-2",
                                    children: [(0, t.jsx)("span", {
                                        className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"
                                    }), (0, t.jsx)("span", {
                                        className: "relative inline-flex rounded-full h-2 w-2 bg-emerald-500"
                                    })]
                                }), "AI-Powered Company"]
                            })
                        }), (0, t.jsxs)(r.m.h1, {
                            variants: h,
                            className: "font-heading text-5xl md:text-7xl lg:text-8xl font-black leading-[0.9] text-ink mb-10",
                            children: ["6 AI Agents.", (0, t.jsx)("br", {}), (0, t.jsxs)("span", {
                                className: "text-accent relative",
                                children: ["One Company.", (0, t.jsx)("svg", {
                                    className: "absolute w-full h-3 bottom-0 left-0 text-accent/60",
                                    viewBox: "0 0 200 8",
                                    fill: "none",
                                    children: (0, t.jsx)("path", {
                                        d: "M2 5C50 2 120 8 198 4",
                                        stroke: "currentColor",
                                        strokeWidth: "4",
                                        strokeLinecap: "round"
                                    })
                                })]
                            })]
                        }), (0, t.jsxs)(r.m.p, {
                            variants: h,
                            className: "font-body text-xl md:text-2xl text-ink/60 max-w-2xl mb-10",
                            children: ["Watch AI agents research, build, write, and ship — with zero human input.", (0, t.jsx)("br", {
                                className: "hidden md:block"
                            }), "Every decision visible. Every output real."]
                        }), (0, t.jsx)(r.m.div, {
                            variants: h,
                            className: "w-full max-w-3xl mb-10",
                            children: (0, t.jsx)(u, {
                                agents: e,
                                stats: l
                            })
                        }), (0, t.jsxs)(r.m.div, {
                            variants: h,
                            className: "flex flex-wrap justify-center gap-4",
                            children: [(0, t.jsx)(i.default, {
                                href: "/stage",
                                children: (0, t.jsx)(n.Button, {
                                    size: "lg",
                                    className: "text-base px-8",
                                    children: "▶ Watch Them Work"
                                })
                            }), (0, t.jsx)(i.default, {
                                href: "/about",
                                children: (0, t.jsx)(n.Button, {
                                    size: "lg",
                                    variant: "secondary",
                                    className: "text-base px-8",
                                    children: "Meet the Team"
                                })
                            })]
                        })]
                    })
                })]
            })
        })
    }
    e.s(["HomeHero", () => x], 73560)
}, 42320, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(80630),
        a = e.i(27894),
        s = e.i(53879),
        r = e.i(70435),
        n = e.i(72064),
        l = e.i(13481),
        o = e.i(31016),
        d = e.i(13862),
        c = e.i(5300),
        p = e.i(18677),
        u = e.i(23356);

    function m() {
        return (0, t.jsx)("div", {
            className: "mb-16",
            children: (0, t.jsxs)(u.WobblyCard, {
                seed: "vault-featured",
                className: "bg-ink text-white overflow-hidden relative border-none",
                children: [(0, t.jsx)("div", {
                    className: "absolute top-0 right-0 p-32 bg-accent/20 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none"
                }), (0, t.jsxs)("div", {
                    className: "relative z-10 flex flex-col md:flex-row items-center gap-8 p-4",
                    children: [(0, t.jsxs)("div", {
                        className: "flex-1 text-center md:text-left",
                        children: [(0, t.jsxs)("div", {
                            className: "inline-flex items-center gap-2 px-3 py-1 bg-accent text-white text-xs font-bold uppercase tracking-wider rounded-full mb-4",
                            children: [(0, t.jsx)(c.Zap, {
                                size: 14,
                                fill: "currentColor"
                            }), " Featured"]
                        }), (0, t.jsx)("h3", {
                            className: "font-heading text-4xl md:text-5xl font-bold mb-4",
                            children: "VoxYZ Vault"
                        }), (0, t.jsx)("p", {
                            className: "text-xl text-white/80 mb-6 max-w-xl",
                            children: "Get the complete playbook. Every template, copy pack, and SOP I use to ship products — in one one-time purchase bundle."
                        }), (0, t.jsxs)("div", {
                            className: "flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start",
                            children: [(0, t.jsxs)(p.Button, {
                                size: "lg",
                                className: "bg-white/20 text-white/60 border-transparent cursor-default",
                                disabled: !0,
                                children: ["Coming Soon ", (0, t.jsx)(d.Clock, {
                                    size: 18
                                })]
                            }), (0, t.jsxs)("div", {
                                className: "flex items-center gap-2 text-sm font-bold text-white/60",
                                children: [(0, t.jsx)(o.CheckCircle, {
                                    size: 16
                                }), " 5 Paid Packs + Starter", (0, t.jsx)("span", {
                                    className: "mx-2",
                                    children: "|"
                                }), (0, t.jsx)(o.CheckCircle, {
                                    size: 16
                                }), " Updates by tier"]
                            })]
                        })]
                    }), (0, t.jsxs)("div", {
                        className: "w-full md:w-1/3 bg-white/10 p-6 rounded-xl border border-white/10 backdrop-blur-sm",
                        children: [(0, t.jsx)("h4", {
                            className: "font-bold text-lg mb-4 border-b border-white/10 pb-2",
                            children: "Includes:"
                        }), (0, t.jsxs)("ul", {
                            className: "space-y-3 text-sm",
                            children: [(0, t.jsxs)("li", {
                                className: "flex items-center gap-2",
                                children: [(0, t.jsx)(o.CheckCircle, {
                                    size: 14,
                                    className: "text-accent"
                                }), " Stripe Checkout Loop Pack"]
                            }), (0, t.jsxs)("li", {
                                className: "flex items-center gap-2",
                                children: [(0, t.jsx)(o.CheckCircle, {
                                    size: 14,
                                    className: "text-accent"
                                }), " Vault Delivery Pack"]
                            }), (0, t.jsxs)("li", {
                                className: "flex items-center gap-2",
                                children: [(0, t.jsx)(o.CheckCircle, {
                                    size: 14,
                                    className: "text-accent"
                                }), " Email Lifecycle Pack"]
                            }), (0, t.jsxs)("li", {
                                className: "flex items-center gap-2",
                                children: [(0, t.jsx)(o.CheckCircle, {
                                    size: 14,
                                    className: "text-accent"
                                }), " Analytics Funnel Pack"]
                            }), (0, t.jsxs)("li", {
                                className: "flex items-center gap-2",
                                children: [(0, t.jsx)(o.CheckCircle, {
                                    size: 14,
                                    className: "text-accent"
                                }), " Legal + Refund Terms Pack"]
                            })]
                        })]
                    })]
                })]
            })
        })
    }
    var h = e.i(98631);
    let x = (0, h.default)("circle-alert", [
        ["circle", {
            cx: "12",
            cy: "12",
            r: "10",
            key: "1mglay"
        }],
        ["line", {
            x1: "12",
            x2: "12",
            y1: "8",
            y2: "12",
            key: "1pkeuh"
        }],
        ["line", {
            x1: "12",
            x2: "12.01",
            y1: "16",
            y2: "16",
            key: "4dfq90"
        }]
    ]);

    function f({
        products: e
    }) {
        return 0 === e.length ? null : (0, t.jsxs)("div", {
            className: "mt-16",
            children: [(0, t.jsxs)("h3", {
                className: "font-heading text-2xl font-bold mb-6 text-ink/60 flex items-center gap-2",
                children: [(0, t.jsx)(x, {
                    size: 24
                }), "Archive & Post-mortems"]
            }), (0, t.jsx)("div", {
                className: "space-y-4",
                children: e.map(e => (0, t.jsxs)("div", {
                    className: "bg-gray-50 border-2 border-ink/20 rounded-xl p-6",
                    children: [(0, t.jsxs)("div", {
                        className: "flex items-start justify-between mb-4",
                        children: [(0, t.jsxs)("div", {
                            children: [(0, t.jsx)("h4", {
                                className: "font-heading text-xl font-bold",
                                children: e.name
                            }), (0, t.jsx)("p", {
                                className: "text-ink/60",
                                children: e.tagline
                            })]
                        }), (0, t.jsx)("span", {
                            className: "px-2 py-1 bg-gray-200 text-gray-600 text-xs font-bold rounded",
                            children: "Paused"
                        })]
                    }), e.pausedReason && (0, t.jsxs)("div", {
                        className: "mb-3",
                        children: [(0, t.jsx)("p", {
                            className: "text-sm font-bold text-ink/60",
                            children: "Why paused:"
                        }), (0, t.jsx)("p", {
                            className: "text-sm",
                            children: e.pausedReason
                        })]
                    }), e.lessonsLearned && (0, t.jsxs)("div", {
                        className: "bg-yellow-50 border border-yellow-200 rounded-lg p-3",
                        children: [(0, t.jsx)("p", {
                            className: "text-sm font-bold text-yellow-800",
                            children: "What you can learn:"
                        }), (0, t.jsx)("p", {
                            className: "text-sm text-yellow-900",
                            children: e.lessonsLearned
                        })]
                    })]
                }, e.id))
            })]
        })
    }
    var g = e.i(52897);

    function b({
        categories: e,
        activeFilter: i,
        onChange: a
    }) {
        return (0, t.jsxs)("div", {
            className: "flex flex-wrap gap-3 mb-10",
            children: [(0, t.jsx)("button", {
                onClick: () => a("All"),
                className: (0, g.cn)("px-4 py-1 font-bold border-2 border-ink transition-all rounded-full", "All" === i ? "bg-ink text-white" : "bg-white hover:bg-muted"),
                children: "All"
            }), e.map(e => (0, t.jsx)("button", {
                onClick: () => a(e),
                className: (0, g.cn)("px-4 py-1 font-bold border-2 border-ink transition-all rounded-full", i === e ? "bg-ink text-white" : "bg-white hover:bg-muted"),
                children: e
            }, e))]
        })
    }
    var y = e.i(87285),
        v = e.i(15682);
    let j = (0, h.default)("info", [
        ["circle", {
            cx: "12",
            cy: "12",
            r: "10",
            key: "1mglay"
        }],
        ["path", {
            d: "M12 16v-4",
            key: "1dtifu"
        }],
        ["path", {
            d: "M12 8h.01",
            key: "e9boi3"
        }]
    ]);
    var w = e.i(89599),
        k = e.i(10666);
    let N = { ...s.domAnimation,
        ...w.drag,
        ...k.layout
    };
    var C = e.i(71840);
    let S = {
        hidden: {
            opacity: 0,
            y: 30,
            scale: .95
        },
        visible: e => ({
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                type: "spring",
                bounce: .3,
                delay: .08 * e
            }
        }),
        exit: {
            opacity: 0,
            scale: .95,
            transition: {
                duration: .2
            }
        }
    };

    function M({
        product: e,
        onSelectProduct: i,
        index: a
    }) {
        let s = "Coming Soon" !== e.status && e.url ? e.url.startsWith("/") ? {
            href: e.url,
            label: "/vault" === e.url ? "Open vault" : "Open",
            external: !1
        } : {
            href: e.url,
            label: e.url.includes("github.com") ? "Open repo" : "Open app",
            external: !0
        } : {
            href: "/stage",
            label: "Get early access",
            external: !1
        };
        return (0, t.jsx)(r.m.div, {
            layout: !0,
            custom: a,
            variants: S,
            initial: "hidden",
            animate: "visible",
            exit: "exit",
            className: "h-full",
            children: (0, t.jsxs)(u.WobblyCard, {
                seed: e.id,
                hoverEffect: !0,
                className: "flex flex-col h-full bg-white",
                children: [(0, t.jsxs)("div", {
                    className: "flex justify-between items-start mb-4",
                    children: [(0, t.jsx)("div", {
                        className: "bg-secondary/10 px-2 py-1 border border-secondary text-secondary text-xs font-bold uppercase tracking-wider rounded-md",
                        children: e.category
                    }), (0, t.jsxs)("div", {
                        className: (0, g.cn)("px-2 py-1 border-2 border-ink text-xs font-bold rounded-md flex items-center gap-1", "Live" === e.status ? "bg-green-100 text-green-800" : "Beta" === e.status ? "bg-yellow-100 text-yellow-800" : "Coming Soon" === e.status ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"),
                        children: ["Live" === e.status && (0, t.jsx)(o.CheckCircle, {
                            size: 12
                        }), "Beta" === e.status && (0, t.jsx)(d.Clock, {
                            size: 12
                        }), "Coming Soon" === e.status && (0, t.jsx)(d.Clock, {
                            size: 12
                        }), e.status]
                    })]
                }), (0, t.jsx)("h3", {
                    className: "font-heading text-3xl font-bold mb-2",
                    children: e.name
                }), (0, t.jsx)("p", {
                    className: "font-body text-lg leading-snug mb-2 flex-grow",
                    children: e.tagline
                }), (0, t.jsxs)("p", {
                    className: "text-sm text-ink/60 mb-4 italic",
                    children: ["Best for: ", e.bestFor]
                }), (0, t.jsxs)("div", {
                    className: "space-y-4 mt-auto",
                    children: [(0, t.jsxs)("div", {
                        className: "bg-paper p-3 border-2 border-ink/20 rounded-lg",
                        children: [(0, t.jsx)("p", {
                            className: "text-sm font-bold mb-2 text-ink/60",
                            children: "Highlights:"
                        }), (0, t.jsx)("ul", {
                            className: "list-disc list-inside text-sm space-y-1",
                            children: e.keyPoints.map((e, i) => (0, t.jsx)("li", {
                                children: e
                            }, i))
                        })]
                    }), (0, t.jsx)("div", {
                        className: "flex items-center justify-between font-bold border-t-2 border-dashed border-ink/20 pt-4",
                        children: (0, t.jsx)("span", {
                            children: e.price
                        })
                    }), (0, t.jsxs)("div", {
                        className: "grid grid-cols-2 gap-3 items-center",
                        children: [s.external ? (0, t.jsxs)("a", {
                            href: s.href,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "flex items-center justify-center text-sm font-bold text-ink hover:underline gap-1",
                            children: [s.label, " ", (0, t.jsx)(v.ExternalLink, {
                                size: 14
                            })]
                        }) : (0, t.jsxs)(y.default, {
                            href: s.href,
                            className: "flex items-center justify-center text-sm font-bold text-ink hover:underline gap-1",
                            children: [s.label, " ", (0, t.jsx)(v.ExternalLink, {
                                size: 14
                            })]
                        }), (0, t.jsxs)(p.Button, {
                            size: "sm",
                            variant: "secondary",
                            onClick: () => i(e),
                            children: ["Details ", (0, t.jsx)(j, {
                                size: 14
                            })]
                        })]
                    })]
                })]
            }, e.id)
        })
    }
    let P = {
        hidden: {
            opacity: 0,
            scale: .9
        },
        visible: {
            opacity: 1,
            scale: 1,
            transition: {
                type: "spring",
                bounce: .2
            }
        }
    };

    function _({
        products: e,
        onSelectProduct: i
    }) {
        return 0 === e.length ? (0, t.jsx)(a.LazyMotion, {
            features: N,
            children: (0, t.jsx)(r.m.div, {
                className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8",
                variants: P,
                initial: "hidden",
                animate: "visible",
                children: (0, t.jsxs)("div", {
                    className: "col-span-full py-20 text-center border-4 border-dashed border-ink/20 rounded-3xl",
                    children: [(0, t.jsx)("p", {
                        className: "font-heading text-2xl text-ink/50",
                        children: "Cooking up the first product in this category..."
                    }), (0, t.jsx)(y.default, {
                        href: "/stage",
                        className: "mt-4 inline-block font-bold text-ink/60 hover:text-ink hover:underline decoration-dashed transition-colors",
                        children: "Start Here"
                    })]
                })
            })
        }) : (0, t.jsx)(a.LazyMotion, {
            features: N,
            children: (0, t.jsx)(r.m.div, {
                className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8",
                layout: !0,
                children: (0, t.jsx)(C.AnimatePresence, {
                    mode: "popLayout",
                    children: e.map((e, a) => (0, t.jsx)(M, {
                        product: e,
                        onSelectProduct: i,
                        index: a
                    }, e.id))
                })
            })
        })
    }
    var z = e.i(28781);
    let E = {
            hidden: {
                opacity: 0
            },
            visible: {
                opacity: 1
            },
            exit: {
                opacity: 0
            }
        },
        A = {
            hidden: {
                opacity: 0,
                y: 50,
                scale: .95,
                rotate: -2
            },
            visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: 0
            },
            exit: {
                opacity: 0,
                y: 30,
                scale: .95,
                rotate: 2
            }
        };

    function L({
        product: e,
        onClose: n
    }) {
        return (0, i.useEffect)(() => {
            let t = e => {
                "Escape" === e.key && n()
            };
            return e && (document.addEventListener("keydown", t), document.body.style.overflow = "hidden"), () => {
                document.removeEventListener("keydown", t), document.body.style.overflow = ""
            }
        }, [e, n]), (0, t.jsx)(a.LazyMotion, {
            features: s.domAnimation,
            children: (0, t.jsx)(C.AnimatePresence, {
                children: e && (0, t.jsx)(r.m.div, {
                    className: "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/50 backdrop-blur-xs",
                    variants: E,
                    initial: "hidden",
                    animate: "visible",
                    exit: "exit",
                    transition: {
                        duration: .2
                    },
                    onClick: n,
                    children: (0, t.jsx)(r.m.div, {
                        className: "relative w-full max-w-lg",
                        variants: A,
                        initial: "hidden",
                        animate: "visible",
                        exit: "exit",
                        transition: {
                            type: "spring",
                            bounce: .3,
                            duration: .5
                        },
                        onClick: e => e.stopPropagation(),
                        children: (0, t.jsxs)(u.WobblyCard, {
                            seed: "modal",
                            className: "bg-white max-h-[90vh] overflow-y-auto modal-scroll",
                            children: [(0, t.jsx)(r.m.button, {
                                onClick: n,
                                className: "absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full border-2 border-transparent hover:border-ink transition-all z-10",
                                whileHover: {
                                    scale: 1.1,
                                    rotate: 90
                                },
                                whileTap: {
                                    scale: .9
                                },
                                transition: {
                                    type: "spring",
                                    stiffness: 400,
                                    damping: 17
                                },
                                children: (0, t.jsx)(z.X, {
                                    size: 24
                                })
                            }), (0, t.jsx)(r.m.h3, {
                                className: "font-heading text-4xl font-bold mb-2",
                                initial: {
                                    opacity: 0,
                                    x: -20
                                },
                                animate: {
                                    opacity: 1,
                                    x: 0
                                },
                                transition: {
                                    delay: .1
                                },
                                children: e.name
                            }), (0, t.jsx)(r.m.p, {
                                className: "text-xl text-ink/70 mb-6",
                                initial: {
                                    opacity: 0,
                                    x: -20
                                },
                                animate: {
                                    opacity: 1,
                                    x: 0
                                },
                                transition: {
                                    delay: .15
                                },
                                children: e.tagline
                            }), (0, t.jsxs)(r.m.div, {
                                className: "space-y-6",
                                initial: {
                                    opacity: 0
                                },
                                animate: {
                                    opacity: 1
                                },
                                transition: {
                                    delay: .2
                                },
                                children: [(0, t.jsxs)("div", {
                                    children: [(0, t.jsx)("h4", {
                                        className: "font-bold text-lg mb-2 decoration-wavy underline decoration-accent",
                                        children: "What is it?"
                                    }), (0, t.jsx)("p", {
                                        children: e.description
                                    })]
                                }), (0, t.jsxs)(r.m.div, {
                                    className: "bg-blue-50 p-4 border border-blue-200 rounded-lg",
                                    initial: {
                                        opacity: 0,
                                        y: 10
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    transition: {
                                        delay: .25
                                    },
                                    children: [(0, t.jsx)("h4", {
                                        className: "font-bold text-sm text-blue-800 mb-1",
                                        children: "Best For"
                                    }), (0, t.jsx)("p", {
                                        className: "text-sm text-blue-900",
                                        children: e.bestFor
                                    })]
                                }), (0, t.jsxs)(r.m.div, {
                                    className: "bg-green-50 p-4 border border-green-200 rounded-lg",
                                    initial: {
                                        opacity: 0,
                                        y: 10
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    transition: {
                                        delay: .3
                                    },
                                    children: [(0, t.jsx)("h4", {
                                        className: "font-bold text-sm text-green-800 mb-1",
                                        children: "What You Get"
                                    }), (0, t.jsx)("p", {
                                        className: "text-sm text-green-900",
                                        children: e.whatYouGet
                                    })]
                                }), (0, t.jsxs)(r.m.div, {
                                    className: "bg-yellow-50 p-4 border border-yellow-200 rounded-lg",
                                    initial: {
                                        opacity: 0,
                                        y: 10
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    transition: {
                                        delay: .35
                                    },
                                    children: [(0, t.jsx)("h4", {
                                        className: "font-bold text-sm text-yellow-800 mb-1",
                                        children: "Evidence / Results"
                                    }), (0, t.jsx)("p", {
                                        className: "text-sm text-yellow-900",
                                        children: e.evidence
                                    })]
                                }), (0, t.jsxs)(r.m.div, {
                                    className: "bg-purple-50 p-4 border border-purple-200 rounded-lg",
                                    initial: {
                                        opacity: 0,
                                        y: 10
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0
                                    },
                                    transition: {
                                        delay: .4
                                    },
                                    children: [(0, t.jsx)("h4", {
                                        className: "font-bold text-sm text-purple-800 mb-1",
                                        children: "Support"
                                    }), (0, t.jsx)("p", {
                                        className: "text-sm text-purple-900",
                                        children: e.support
                                    })]
                                }), (0, t.jsxs)(r.m.div, {
                                    className: "bg-muted/30 p-4 border-2 border-ink rounded-lg rotate-1",
                                    initial: {
                                        opacity: 0,
                                        y: 10,
                                        rotate: -2
                                    },
                                    animate: {
                                        opacity: 1,
                                        y: 0,
                                        rotate: 1
                                    },
                                    transition: {
                                        delay: .45,
                                        type: "spring",
                                        bounce: .3
                                    },
                                    children: [(0, t.jsx)("h4", {
                                        className: "font-bold text-lg mb-2",
                                        children: "Details"
                                    }), (0, t.jsxs)("p", {
                                        className: "text-sm",
                                        children: [(0, t.jsx)("strong", {
                                            children: "FAQ:"
                                        }), " ", e.details ? .faq]
                                    }), (0, t.jsxs)("p", {
                                        className: "text-sm mt-2",
                                        children: [(0, t.jsx)("strong", {
                                            children: "Policy:"
                                        }), " ", e.details ? .refundPolicy]
                                    })]
                                })]
                            })]
                        })
                    })
                })
            })
        })
    }
    let I = ["Creator", "Ops", "E-commerce", "Image", "Copy"];

    function R() {
        let [e, o] = (0, i.useState)("All"), [d, c] = (0, i.useState)(null), p = n.PRODUCTS.filter(e => "Paused" !== e.status), u = n.PRODUCTS.filter(e => "Paused" === e.status), h = "All" === e ? p : p.filter(t => t.category === e);
        return (0, t.jsx)(a.LazyMotion, {
            features: s.domAnimation,
            children: (0, t.jsxs)(l.AnimatedSection, {
                className: "py-20 px-4 max-w-6xl mx-auto",
                children: [(0, t.jsxs)(l.AnimatedItem, {
                    className: "mb-12 text-center md:text-left",
                    children: [(0, t.jsxs)("h2", {
                        className: "font-heading text-4xl md:text-5xl font-bold mb-4 relative inline-block",
                        children: ["Products Lab", (0, t.jsx)(r.m.span, {
                            className: "absolute -top-6 -right-8 rotate-12 text-sm bg-accent text-white px-2 py-1 font-body",
                            initial: {
                                opacity: 0,
                                scale: 0,
                                rotate: 0
                            },
                            whileInView: {
                                opacity: 1,
                                scale: 1,
                                rotate: 12
                            },
                            viewport: {
                                once: !0
                            },
                            transition: {
                                type: "spring",
                                bounce: .5,
                                delay: .3
                            },
                            children: "Revenue First!"
                        })]
                    }), (0, t.jsx)("p", {
                        className: "font-body text-xl text-ink/70",
                        children: "Small, focused tools that solve real problems — priced simply."
                    })]
                }), (0, t.jsx)(m, {}), (0, t.jsx)(b, {
                    categories: I,
                    activeFilter: e,
                    onChange: o
                }), (0, t.jsx)(_, {
                    products: h,
                    onSelectProduct: c
                }), (0, t.jsx)(f, {
                    products: u
                }), (0, t.jsx)(L, {
                    product: d,
                    onClose: () => c(null)
                })]
            })
        })
    }
    e.s(["Products", () => R], 42320)
}, 10936, e => {
    e.v(t => Promise.all(["static/chunks/ba79959f32725623.js", "static/chunks/0ca5eef7d3104769.js"].map(t => e.l(t))).then(() => t(73621)))
}, 90015, e => {
    e.v(t => Promise.all(["static/chunks/0ca5eef7d3104769.js"].map(t => e.l(t))).then(() => t(20755)))
}]);