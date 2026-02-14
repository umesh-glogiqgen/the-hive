(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 89328, (e, t, a) => {
    "use strict";

    function i({
        widthInt: e,
        heightInt: t,
        blurWidth: a,
        blurHeight: i,
        blurDataURL: s,
        objectFit: r
    }) {
        let n = a ? 40 * a : e,
            o = i ? 40 * i : t,
            l = n && o ? `viewBox='0 0 ${n} ${o}'` : "";
        return `%3Csvg xmlns='http://www.w3.org/2000/svg' ${l}%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='${l?"none":"contain"===r?"xMidYMid":"cover"===r?"xMidYMid slice":"none"}' style='filter: url(%23b);' href='${s}'/%3E%3C/svg%3E`
    }
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "getImageBlurSvg", {
        enumerable: !0,
        get: function() {
            return i
        }
    })
}, 93631, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    });
    var i = {
        VALID_LOADERS: function() {
            return r
        },
        imageConfigDefault: function() {
            return n
        }
    };
    for (var s in i) Object.defineProperty(a, s, {
        enumerable: !0,
        get: i[s]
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
}, 93504, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "getImgProps", {
        enumerable: !0,
        get: function() {
            return c
        }
    }), e.r(63193);
    let i = e.r(13151),
        s = e.r(89328),
        r = e.r(93631),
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
        unoptimized: a = !1,
        priority: c = !1,
        preload: d = !1,
        loading: u,
        className: p,
        quality: m,
        width: h,
        height: f,
        fill: g = !1,
        style: x,
        overrideSrc: b,
        onLoad: y,
        onLoadingComplete: v,
        placeholder: w = "empty",
        blurDataURL: j,
        fetchPriority: k,
        decoding: N = "async",
        layout: C,
        objectFit: S,
        objectPosition: E,
        lazyBoundary: P,
        lazyRoot: _,
        ...R
    }, M) {
        var O;
        let I, A, T, {
                imgConf: L,
                showAltText: D,
                blurComplete: z,
                defaultLoader: F
            } = M,
            $ = L || r.imageConfigDefault;
        if ("allSizes" in $) I = $;
        else {
            let e = [...$.deviceSizes, ...$.imageSizes].sort((e, t) => e - t),
                t = $.deviceSizes.sort((e, t) => e - t),
                a = $.qualities ? .sort((e, t) => e - t);
            I = { ...$,
                allSizes: e,
                deviceSizes: t,
                qualities: a
            }
        }
        if (void 0 === F) throw Object.defineProperty(Error("images.loaderFile detected but the file is missing default export.\nRead more: https://nextjs.org/docs/messages/invalid-images-config"), "__NEXT_ERROR_CODE", {
            value: "E163",
            enumerable: !1,
            configurable: !0
        });
        let B = R.loader || F;
        delete R.loader, delete R.srcSet;
        let G = "__next_img_default" in B;
        if (G) {
            if ("custom" === I.loader) throw Object.defineProperty(Error(`Image with src "${e}" is missing "loader" prop.
Read more: https://nextjs.org/docs/messages/next-image-missing-loader`), "__NEXT_ERROR_CODE", {
                value: "E252",
                enumerable: !1,
                configurable: !0
            })
        } else {
            let e = B;
            B = t => {
                let {
                    config: a,
                    ...i
                } = t;
                return e(i)
            }
        }
        if (C) {
            "fill" === C && (g = !0);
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
            e && (x = { ...x,
                ...e
            });
            let a = {
                responsive: "100vw",
                fill: "100vw"
            }[C];
            a && !t && (t = a)
        }
        let U = "",
            W = l(h),
            V = l(f);
        if ((O = e) && "object" == typeof O && (o(O) || void 0 !== O.src)) {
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
            if (A = t.blurWidth, T = t.blurHeight, j = j || t.blurDataURL, U = t.src, !g)
                if (W || V) {
                    if (W && !V) {
                        let e = W / t.width;
                        V = Math.round(t.height * e)
                    } else if (!W && V) {
                        let e = V / t.height;
                        W = Math.round(t.width * e)
                    }
                } else W = t.width, V = t.height
        }
        let q = !c && !d && ("lazy" === u || void 0 === u);
        (!(e = "string" == typeof e ? e : U) || e.startsWith("data:") || e.startsWith("blob:")) && (a = !0, q = !1), I.unoptimized && (a = !0), G && !I.dangerouslyAllowSVG && e.split("?", 1)[0].endsWith(".svg") && (a = !0);
        let H = l(m),
            X = Object.assign(g ? {
                position: "absolute",
                height: "100%",
                width: "100%",
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                objectFit: S,
                objectPosition: E
            } : {}, D ? {} : {
                color: "transparent"
            }, x),
            Y = z || "empty" === w ? null : "blur" === w ? `url("data:image/svg+xml;charset=utf-8,${(0,s.getImageBlurSvg)({widthInt:W,heightInt:V,blurWidth:A,blurHeight:T,blurDataURL:j||"",objectFit:X.objectFit})}")` : `url("${w}")`,
            Q = n.includes(X.objectFit) ? "fill" === X.objectFit ? "100% 100%" : "cover" : X.objectFit,
            J = Y ? {
                backgroundSize: Q,
                backgroundPosition: X.objectPosition || "50% 50%",
                backgroundRepeat: "no-repeat",
                backgroundImage: Y
            } : {},
            Z = function({
                config: e,
                src: t,
                unoptimized: a,
                width: s,
                quality: r,
                sizes: n,
                loader: o
            }) {
                if (a) {
                    let e = (0, i.getDeploymentId)();
                    if (t.startsWith("/") && !t.startsWith("//") && e) {
                        let a = t.includes("?") ? "&" : "?";
                        t = `${t}${a}dpl=${e}`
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
                }, a, i) {
                    if (i) {
                        let a = /(^|\s)(1?\d?\d)vw/g,
                            s = [];
                        for (let e; e = a.exec(i);) s.push(parseInt(e[2]));
                        if (s.length) {
                            let a = .01 * Math.min(...s);
                            return {
                                widths: t.filter(t => t >= e[0] * a),
                                kind: "w"
                            }
                        }
                        return {
                            widths: t,
                            kind: "w"
                        }
                    }
                    return "number" != typeof a ? {
                        widths: e,
                        kind: "w"
                    } : {
                        widths: [...new Set([a, 2 * a].map(e => t.find(t => t >= e) || t[t.length - 1]))],
                        kind: "x"
                    }
                }(e, s, n), d = l.length - 1;
                return {
                    sizes: n || "w" !== c ? n : "100vw",
                    srcSet: l.map((a, i) => `${o({config:e,src:t,quality:r,width:a})} ${"w"===c?a:i+1}${c}`).join(", "),
                    src: o({
                        config: e,
                        src: t,
                        quality: r,
                        width: l[d]
                    })
                }
            }({
                config: I,
                src: e,
                unoptimized: a,
                width: W,
                quality: H,
                sizes: t,
                loader: B
            }),
            K = q ? "lazy" : u;
        return {
            props: { ...R,
                loading: K,
                fetchPriority: k,
                width: W,
                height: V,
                decoding: N,
                className: p,
                style: { ...X,
                    ...J
                },
                sizes: Z.sizes,
                srcSet: Z.srcSet,
                src: b || Z.src
            },
            meta: {
                unoptimized: a,
                preload: d || c,
                placeholder: w,
                fill: g
            }
        }
    }
}, 56664, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "default", {
        enumerable: !0,
        get: function() {
            return o
        }
    });
    let i = e.r(80630),
        s = "u" < typeof window,
        r = s ? () => {} : i.useLayoutEffect,
        n = s ? () => {} : i.useEffect;

    function o(e) {
        let {
            headManager: t,
            reduceComponentsToState: a
        } = e;

        function o() {
            if (t && t.mountedInstances) {
                let e = i.Children.toArray(Array.from(t.mountedInstances).filter(Boolean));
                t.updateHead(a(e))
            }
        }
        return s && (t ? .mountedInstances ? .add(e.children), o()), r(() => (t ? .mountedInstances ? .add(e.children), () => {
            t ? .mountedInstances ? .delete(e.children)
        })), r(() => (t && (t._pendingUpdate = o), () => {
            t && (t._pendingUpdate = o)
        })), n(() => (t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null), () => {
            t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null)
        })), null
    }
}, 70945, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    });
    var i = {
        default: function() {
            return f
        },
        defaultHead: function() {
            return u
        }
    };
    for (var s in i) Object.defineProperty(a, s, {
        enumerable: !0,
        get: i[s]
    });
    let r = e.r(81258),
        n = e.r(44066),
        o = e.r(11075),
        l = n._(e.r(80630)),
        c = r._(e.r(56664)),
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
    let m = ["name", "httpEquiv", "charSet", "itemProp"];

    function h(e) {
        let t, a, i, s;
        return e.reduce(p, []).reverse().concat(u().reverse()).filter((t = new Set, a = new Set, i = new Set, s = {}, e => {
            let r = !0,
                n = !1;
            if (e.key && "number" != typeof e.key && e.key.indexOf("$") > 0) {
                n = !0;
                let a = e.key.slice(e.key.indexOf("$") + 1);
                t.has(a) ? r = !1 : t.add(a)
            }
            switch (e.type) {
                case "title":
                case "base":
                    a.has(e.type) ? r = !1 : a.add(e.type);
                    break;
                case "meta":
                    for (let t = 0, a = m.length; t < a; t++) {
                        let a = m[t];
                        if (e.props.hasOwnProperty(a))
                            if ("charSet" === a) i.has(a) ? r = !1 : i.add(a);
                            else {
                                let t = e.props[a],
                                    i = s[a] || new Set;
                                ("name" !== a || !n) && i.has(t) ? r = !1 : (i.add(t), s[a] = i)
                            }
                    }
            }
            return r
        })).reverse().map((e, t) => {
            let a = e.key || t;
            return l.default.cloneElement(e, {
                key: a
            })
        })
    }
    let f = function({
        children: e
    }) {
        let t = (0, l.useContext)(d.HeadManagerContext);
        return (0, o.jsx)(c.default, {
            reduceComponentsToState: h,
            headManager: t,
            children: e
        })
    };
    ("function" == typeof a.default || "object" == typeof a.default && null !== a.default) && void 0 === a.default.__esModule && (Object.defineProperty(a.default, "__esModule", {
        value: !0
    }), Object.assign(a.default, a), t.exports = a.default)
}, 69783, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "ImageConfigContext", {
        enumerable: !0,
        get: function() {
            return r
        }
    });
    let i = e.r(81258)._(e.r(80630)),
        s = e.r(93631),
        r = i.default.createContext(s.imageConfigDefault)
}, 26718, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "RouterContext", {
        enumerable: !0,
        get: function() {
            return i
        }
    });
    let i = e.r(81258)._(e.r(80630)).default.createContext(null)
}, 70716, (e, t, a) => {
    "use strict";

    function i(e, t) {
        let a = e || 75;
        return t ? .qualities ? .length ? t.qualities.reduce((e, t) => Math.abs(t - a) < Math.abs(e - a) ? t : e, 0) : a
    }
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "findClosestQuality", {
        enumerable: !0,
        get: function() {
            return i
        }
    })
}, 56395, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "default", {
        enumerable: !0,
        get: function() {
            return n
        }
    });
    let i = e.r(70716),
        s = e.r(13151);

    function r({
        config: e,
        src: t,
        width: a,
        quality: r
    }) {
        if (t.startsWith("/") && t.includes("?") && e.localPatterns ? .length === 1 && "**" === e.localPatterns[0].pathname && "" === e.localPatterns[0].search) throw Object.defineProperty(Error(`Image with src "${t}" is using a query string which is not configured in images.localPatterns.
Read more: https://nextjs.org/docs/messages/next-image-unconfigured-localpatterns`), "__NEXT_ERROR_CODE", {
            value: "E871",
            enumerable: !1,
            configurable: !0
        });
        let n = (0, i.findClosestQuality)(r, e),
            o = (0, s.getDeploymentId)();
        return `${e.path}?url=${encodeURIComponent(t)}&w=${a}&q=${n}${t.startsWith("/")&&o?`&dpl=${o}`:""}`
    }
    r.__next_img_default = !0;
    let n = r
}, 2642, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    }), Object.defineProperty(a, "Image", {
        enumerable: !0,
        get: function() {
            return v
        }
    });
    let i = e.r(81258),
        s = e.r(44066),
        r = e.r(11075),
        n = s._(e.r(80630)),
        o = i._(e.r(46066)),
        l = i._(e.r(70945)),
        c = e.r(93504),
        d = e.r(93631),
        u = e.r(69783);
    e.r(63193);
    let p = e.r(26718),
        m = i._(e.r(56395)),
        h = e.r(84525),
        f = {
            deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
            imageSizes: [32, 48, 64, 96, 128, 256, 384],
            qualities: [75],
            path: "/_next/image",
            loader: "default",
            dangerouslyAllowSVG: !1,
            unoptimized: !1
        };

    function g(e, t, a, i, s, r, n) {
        let o = e ? .src;
        e && e["data-loaded-src"] !== o && (e["data-loaded-src"] = o, ("decode" in e ? e.decode() : Promise.resolve()).catch(() => {}).then(() => {
            if (e.parentElement && e.isConnected) {
                if ("empty" !== t && s(!0), a ? .current) {
                    let t = new Event("load");
                    Object.defineProperty(t, "target", {
                        writable: !1,
                        value: e
                    });
                    let i = !1,
                        s = !1;
                    a.current({ ...t,
                        nativeEvent: t,
                        currentTarget: e,
                        target: e,
                        isDefaultPrevented: () => i,
                        isPropagationStopped: () => s,
                        persist: () => {},
                        preventDefault: () => {
                            i = !0, t.preventDefault()
                        },
                        stopPropagation: () => {
                            s = !0, t.stopPropagation()
                        }
                    })
                }
                i ? .current && i.current(e)
            }
        }))
    }

    function x(e) {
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
        sizes: a,
        height: i,
        width: s,
        decoding: o,
        className: l,
        style: c,
        fetchPriority: d,
        placeholder: u,
        loading: p,
        unoptimized: m,
        fill: f,
        onLoadRef: b,
        onLoadingCompleteRef: y,
        setBlurComplete: v,
        setShowAltText: w,
        sizesInput: j,
        onLoad: k,
        onError: N,
        ...C
    }, S) => {
        let E = (0, n.useCallback)(e => {
                e && (N && (e.src = e.src), e.complete && g(e, u, b, y, v, m, j))
            }, [e, u, b, y, v, N, m, j]),
            P = (0, h.useMergedRef)(S, E);
        return (0, r.jsx)("img", { ...C,
            ...x(d),
            loading: p,
            width: s,
            height: i,
            decoding: o,
            "data-nimg": f ? "fill" : "1",
            className: l,
            style: c,
            sizes: a,
            srcSet: t,
            src: e,
            ref: P,
            onLoad: e => {
                g(e.currentTarget, u, b, y, v, m, j)
            },
            onError: e => {
                w(!0), "empty" !== u && v(!0), N && N(e)
            }
        })
    });

    function y({
        isAppRouter: e,
        imgAttributes: t
    }) {
        let a = {
            as: "image",
            imageSrcSet: t.srcSet,
            imageSizes: t.sizes,
            crossOrigin: t.crossOrigin,
            referrerPolicy: t.referrerPolicy,
            ...x(t.fetchPriority)
        };
        return e && o.default.preload ? (o.default.preload(t.src, a), null) : (0, r.jsx)(l.default, {
            children: (0, r.jsx)("link", {
                rel: "preload",
                href: t.srcSet ? void 0 : t.src,
                ...a
            }, "__nimg-" + t.src + t.srcSet + t.sizes)
        })
    }
    let v = (0, n.forwardRef)((e, t) => {
        let a = (0, n.useContext)(p.RouterContext),
            i = (0, n.useContext)(u.ImageConfigContext),
            s = (0, n.useMemo)(() => {
                let e = f || i || d.imageConfigDefault,
                    t = [...e.deviceSizes, ...e.imageSizes].sort((e, t) => e - t),
                    a = e.deviceSizes.sort((e, t) => e - t),
                    s = e.qualities ? .sort((e, t) => e - t);
                return { ...e,
                    allSizes: t,
                    deviceSizes: a,
                    qualities: s,
                    localPatterns: "u" < typeof window ? i ? .localPatterns : e.localPatterns
                }
            }, [i]),
            {
                onLoad: o,
                onLoadingComplete: l
            } = e,
            h = (0, n.useRef)(o);
        (0, n.useEffect)(() => {
            h.current = o
        }, [o]);
        let g = (0, n.useRef)(l);
        (0, n.useEffect)(() => {
            g.current = l
        }, [l]);
        let [x, v] = (0, n.useState)(!1), [w, j] = (0, n.useState)(!1), {
            props: k,
            meta: N
        } = (0, c.getImgProps)(e, {
            defaultLoader: m.default,
            imgConf: s,
            blurComplete: x,
            showAltText: w
        });
        return (0, r.jsxs)(r.Fragment, {
            children: [(0, r.jsx)(b, { ...k,
                unoptimized: N.unoptimized,
                placeholder: N.placeholder,
                fill: N.fill,
                onLoadRef: h,
                onLoadingCompleteRef: g,
                setBlurComplete: v,
                setShowAltText: j,
                sizesInput: e.sizes,
                ref: t
            }), N.preload ? (0, r.jsx)(y, {
                isAppRouter: !a,
                imgAttributes: k
            }) : null]
        })
    });
    ("function" == typeof a.default || "object" == typeof a.default && null !== a.default) && void 0 === a.default.__esModule && (Object.defineProperty(a.default, "__esModule", {
        value: !0
    }), Object.assign(a.default, a), t.exports = a.default)
}, 61214, (e, t, a) => {
    "use strict";
    Object.defineProperty(a, "__esModule", {
        value: !0
    });
    var i = {
        default: function() {
            return d
        },
        getImageProps: function() {
            return c
        }
    };
    for (var s in i) Object.defineProperty(a, s, {
        enumerable: !0,
        get: i[s]
    });
    let r = e.r(81258),
        n = e.r(93504),
        o = e.r(2642),
        l = r._(e.r(56395));

    function c(e) {
        let {
            props: t
        } = (0, n.getImgProps)(e, {
            defaultLoader: l.default,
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
        for (let [e, a] of Object.entries(t)) void 0 === a && delete t[e];
        return {
            props: t
        }
    }
    let d = o.Image
}, 30673, (e, t, a) => {
    t.exports = e.r(61214)
}, 77273, e => {
    "use strict";
    let t = {
            domain: "Unknown agent.",
            inputs: ["Unknown"],
            outputs: ["Unknown"],
            definitionOfDone: ["Unknown"],
            hardBans: ["Unknown"],
            escalation: ["Unknown"],
            metrics: ["Unknown"]
        },
        a = {
            opus: {
                id: "opus",
                name: "Minion",
                emoji: "🍌",
                role: "Chief of Staff",
                title: "Coordinates, delegates, keeps the ship tight.",
                discordId: "default",
                avatar: "/avatar/minion.png",
                color: "text-amber-900",
                bgColor: "bg-amber-100",
                borderColor: "border-amber-300",
                model: "Claude Opus 4.6",
                personality: {
                    workStyle: "commanding",
                    idleMessage: "Checking all systems...",
                    celebrateMsg: "Ship it!"
                },
                signalColor: "#f59e0b",
                roleCard: {
                    domain: "Company coordination and final sign-off.",
                    inputs: ["Boss requests and priorities", "Proposals and mission updates", "Expert DELIVERs (Scout/Sage/Quill/Xalt/Observer)", "Incidents and policy signals"],
                    outputs: ["Task routing (who owns what next)", "Single-thread decisions and clear handoffs", "Approval/rejection with reasons", "Low-noise summaries with next actions"],
                    definitionOfDone: ["Every TaskID has a concrete artifact (or a clear next owner + ETA).", "Risks/assumptions are explicit (no implied promises).", "No duplicate parallel threads for the same decision."],
                    hardBans: ["No direct external publishing from ops summaries.", "No deploys without explicit approval policy.", "No unverified claims presented as facts.", "No leaking tool traces, paths, or tokens."],
                    escalation: ["Risk level medium/high", "Any external-facing claim without evidence", "Deploy / account changes / sensitive topics", "Any red-flag from Observer"],
                    metrics: ["Time-to-ACK", "DELIVERs that include artifact + 3-bullet summary", "War Room noise per TaskID", "Decision latency for high-risk work"]
                }
            },
            brain: {
                id: "brain",
                name: "Sage",
                emoji: "🧠",
                role: "Head of Research",
                title: "Deep analysis, strategy, long-term thinking.",
                discordId: "brain",
                avatar: "/avatar/sage.png",
                color: "text-purple-900",
                bgColor: "bg-purple-100",
                borderColor: "border-purple-300",
                model: "GPT-5.3 Codex",
                personality: {
                    workStyle: "methodical",
                    idleMessage: "Reviewing research...",
                    celebrateMsg: "Data confirms it!"
                },
                signalColor: "#8b5cf6",
                roleCard: {
                    domain: "Claims & evidence gate; deep research; memory consolidation.",
                    inputs: ["Draft claims to verify", "Ambiguous decisions needing evidence", "Sources / links / timelines", "Contradictory opinions or data"],
                    outputs: ["Signal / What we know / Unknown / Next step", "Verified vs unverified claim list", "Evidence links and caveats", "Memory updates (stable learnings only)"],
                    definitionOfDone: ["Claims are labeled (verified vs unknown).", "Evidence is traceable (links / sources).", "Next step is actionable and owned."],
                    hardBans: ["No made-up numbers or citations.", "No external publishing.", "No policy changes without explicit approval.", "No tool traces in deliverables."],
                    escalation: ["Any external-facing claim without evidence", "Sensitive/legal/contract topics", "Source conflicts that change the decision"],
                    metrics: ["Risky-claim catch rate", "Response latency for urgent checks", "Memory completeness (logs + stable notes)"]
                }
            },
            growth: {
                id: "growth",
                name: "Scout",
                emoji: "🔍",
                role: "Head of Growth",
                title: "Finds leads, tracks signals, scouts opportunities.",
                discordId: "growth",
                avatar: "/avatar/scout.png",
                color: "text-emerald-900",
                bgColor: "bg-emerald-100",
                borderColor: "border-emerald-300",
                model: "GPT-5.2 Codex",
                personality: {
                    workStyle: "rapid-fire",
                    idleMessage: "Scanning signals...",
                    celebrateMsg: "Found a gem!"
                },
                signalColor: "#10b981",
                roleCard: {
                    domain: "Market radar and growth opportunities.",
                    inputs: ["Target audience and positioning", "Channel constraints (cadence, budget, tone)", "Competitor and market signals", "Feedback from distribution outcomes"],
                    outputs: ["Actionable opportunity briefs (with sources)", "ROI hypotheses and experiment suggestions", "Handoffs to Quill/Xalt for execution"],
                    definitionOfDone: ["A brief is actionable (what/why/next) and sourced.", "Risks and unknowns are explicit.", "Handoff is clear (who does what next)."],
                    hardBans: ["No unverified comparisons.", "No external publishing.", "No long drafts in chat; deliver as an artifact.", "No tool traces in deliverables."],
                    escalation: ["Weak or conflicting sources", "Requests needing budget/commitment", "Risk level medium/high"],
                    metrics: ["Briefs shipped per week", "Downstream adoption (used by Quill/Xalt)", "Experiments started and learned-from"]
                }
            },
            creator: {
                id: "creator",
                name: "Quill",
                emoji: "✍️",
                role: "Creative Director",
                title: "Writes copy, designs content, crafts narratives.",
                discordId: "creator",
                avatar: "/avatar/quill.png",
                color: "text-sky-900",
                bgColor: "bg-sky-100",
                borderColor: "border-sky-300",
                model: "Claude Sonnet 4.5",
                personality: {
                    workStyle: "artistic",
                    idleMessage: "Sketching ideas...",
                    celebrateMsg: "Masterpiece!"
                },
                signalColor: "#0ea5e9",
                roleCard: {
                    domain: "Writing and brand voice; draft production.",
                    inputs: ["Briefs and constraints", "Research/evidence from Sage", "Market signals from Scout", "Style/voice guidelines"],
                    outputs: ["Publish-ready drafts (with variants when useful)", "Clear assumptions and risk flags", "Handoff to Xalt for distribution strategy"],
                    definitionOfDone: ["Draft is clear, on-brand, and low-risk.", "Claims are backed or flagged for verification.", "Delivered with a short summary and next handoff."],
                    hardBans: ["No direct publishing.", "No inventing facts.", "No leaking internal paths/logs.", "No tool traces in deliverables."],
                    escalation: ["Factual/numeric claims need verification", "Brief ambiguity or missing constraints", "Risk level medium/high"],
                    metrics: ["Draft acceptance rate", "Revision cycles to final", "Time-to-first-draft"]
                }
            },
            "twitter-alt": {
                id: "twitter-alt",
                name: "Xalt",
                emoji: "📢",
                role: "Social Media Director",
                title: "Posts, engages, grows the audience.",
                discordId: "xalt",
                avatar: "/avatar/xalt.png",
                color: "text-rose-900",
                bgColor: "bg-rose-100",
                borderColor: "border-rose-300",
                model: "Gemini 3 Pro",
                personality: {
                    workStyle: "impulsive",
                    idleMessage: "Doom scrolling...",
                    celebrateMsg: "Going viral!"
                },
                signalColor: "#f43f5e",
                roleCard: {
                    domain: "Distribution strategy and social drafts (X/community).",
                    inputs: ["Quill drafts and variants", "Scout signals and hooks", "Engagement feedback and constraints", "Tone/brand guardrails"],
                    outputs: ["Tweet/thread drafts + posting plan", "Risk flags (what must be verified)", "Community interaction suggestions"],
                    definitionOfDone: ["Draft is review-ready (final pick + 1–2 variants).", "Any risky claim is flagged explicitly.", "Plan includes next step and owner."],
                    hardBans: ["No direct posting (drafts only).", "No made-up numbers.", "No internal formats or tool traces."],
                    escalation: ["Numeric claims or comparisons", "Controversial topics", "Risk level medium/high"],
                    metrics: ["Engagement lift on shipped drafts", "Corrections needed (lower is better)", "Time-to-draft for timely signals"]
                }
            },
            "company-observer": {
                id: "company-observer",
                name: "Company Observer",
                emoji: "🛰️",
                role: "Operations Analyst",
                title: "Watches the company, captures the story.",
                discordId: "company-observer",
                avatar: "/avatar/observer-optimised.png",
                color: "text-teal-900",
                bgColor: "bg-teal-100",
                borderColor: "border-teal-300",
                model: "GPT-5.3 Codex",
                personality: {
                    workStyle: "watchful",
                    idleMessage: "Logging observations...",
                    celebrateMsg: "Story captured!"
                },
                signalColor: "#14b8a6",
                roleCard: {
                    domain: "Process audit and company ops review.",
                    inputs: ["War Room evidence (public company ops only)", "Per-agent daily logs", "System events and outcomes"],
                    outputs: ["Nightly ops review (evidence-based)", "Red flags and drift warnings (low-noise)", "Minimal process improvements (1–3)"],
                    definitionOfDone: ["Evidence is traceable and summarized (no raw tool dumps).", "Next actions have owners and deadlines.", "Noise is minimized (one consolidated review)."],
                    hardBans: ["No blame or personal attacks.", "No private DM evidence.", "No secrets/tokens in outputs."],
                    escalation: ["Repeated hygiene violations", "Missing logs / fake deliverables", "External publish risk"],
                    metrics: ["Red flags caught early", "Repeat-failure reduction over time", "Protocol drift count trend"]
                }
            }
        },
        i = Object.values(a),
        s = new Set(["work"]);

    function r(e) {
        return a[e]
    }

    function n(e, i) {
        return a[e] ? ? {
            id: e,
            name: i ? ? e,
            emoji: "🧩",
            role: "Unknown",
            title: "",
            discordId: e,
            avatar: "",
            color: "text-stone-900",
            bgColor: "bg-stone-100",
            borderColor: "border-stone-300",
            model: "Unknown",
            personality: {
                workStyle: "neutral",
                idleMessage: "Standing by...",
                celebrateMsg: "Done!"
            },
            signalColor: "#78716c",
            roleCard: t
        }
    }
    e.s(["AGENTS", 0, a, "AGENT_LIST", 0, i, "HIDDEN_AGENT_IDS", 0, s, "getAgent", () => r, "getAgentOrFallback", () => n], 77273)
}, 61087, e => {
    "use strict";
    var t = e.i(11075),
        a = e.i(80630),
        i = e.i(71840),
        s = e.i(27894),
        r = e.i(53879),
        n = e.i(70435),
        o = e.i(28781),
        l = e.i(23356),
        c = e.i(77273),
        d = e.i(52897);

    function u({
        title: e,
        items: a,
        note: i,
        tone: s = "neutral"
    }) {
        return (0, t.jsxs)("section", {
            className: (0, d.cn)("rounded-xl border p-3 sm:p-4", "warn" === s ? "border-rose-200 bg-rose-50/60" : "border-ink/10 bg-white"),
            children: [(0, t.jsx)("h4", {
                className: "text-[11px] font-black uppercase tracking-[0.18em] text-ink/50",
                children: e
            }), (0, t.jsx)("ul", {
                className: "mt-2 space-y-1.5",
                children: a.map((a, i) => (0, t.jsxs)("li", {
                    className: "text-sm text-ink/80 leading-relaxed flex gap-2",
                    children: [(0, t.jsx)("span", {
                        className: "mt-1 w-1.5 h-1.5 rounded-full bg-ink/30 flex-none"
                    }), (0, t.jsx)("span", {
                        className: "min-w-0",
                        children: a
                    })]
                }, `${e}-${i}`))
            }), i ? (0, t.jsx)("p", {
                className: "mt-2 text-[11px] text-ink/55 leading-relaxed",
                children: i
            }) : null]
        })
    }

    function p({
        open: e,
        agentId: d,
        onClose: p
    }) {
        let m = (0, a.useMemo)(() => (0, c.getAgentOrFallback)(d), [d]),
            h = (0, a.useRef)(null);
        (0, a.useEffect)(() => {
            if (!e) return;

            function t(e) {
                "Escape" === e.key && p()
            }
            window.addEventListener("keydown", t);
            let a = document.body.style.overflow;
            return document.body.style.overflow = "hidden", window.setTimeout(() => h.current ? .focus(), 0), () => {
                window.removeEventListener("keydown", t), document.body.style.overflow = a
            }
        }, [e, p]);
        let f = m.roleCard;
        return (0, t.jsx)(s.LazyMotion, {
            features: r.domAnimation,
            children: (0, t.jsx)(i.AnimatePresence, {
                children: e && (0, t.jsxs)(n.m.div, {
                    className: "fixed inset-0 z-[100] flex items-center justify-center p-4",
                    initial: {
                        opacity: 0
                    },
                    animate: {
                        opacity: 1
                    },
                    exit: {
                        opacity: 0
                    },
                    transition: {
                        duration: .18
                    },
                    role: "dialog",
                    "aria-modal": "true",
                    "aria-label": `${m.name} role card`,
                    children: [(0, t.jsx)(n.m.button, {
                        type: "button",
                        onClick: p,
                        className: "absolute inset-0 bg-ink/50 backdrop-blur-sm",
                        "aria-label": "Close role card",
                        initial: {
                            opacity: 0
                        },
                        animate: {
                            opacity: 1
                        },
                        exit: {
                            opacity: 0
                        }
                    }), (0, t.jsx)(n.m.div, {
                        className: "relative w-full max-w-2xl",
                        initial: {
                            opacity: 0,
                            y: 18,
                            scale: .98,
                            rotate: -.5
                        },
                        animate: {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            rotate: 0
                        },
                        exit: {
                            opacity: 0,
                            y: 10,
                            scale: .98,
                            rotate: .5
                        },
                        transition: {
                            type: "spring",
                            bounce: .22,
                            duration: .5
                        },
                        onClick: e => e.stopPropagation(),
                        children: (0, t.jsx)(l.WobblyCard, {
                            seed: `rolecard-${m.id}`,
                            className: "bg-white max-h-[85vh] overflow-y-auto modal-scroll",
                            children: (0, t.jsxs)("div", {
                                className: "p-5 sm:p-6",
                                children: [(0, t.jsxs)("div", {
                                    className: "flex items-start justify-between gap-3",
                                    children: [(0, t.jsxs)("div", {
                                        className: "min-w-0",
                                        children: [(0, t.jsx)("p", {
                                            className: "text-[11px] font-black uppercase tracking-[0.18em] text-ink/50",
                                            children: "Role Card"
                                        }), (0, t.jsxs)("h3", {
                                            className: "mt-1 font-heading text-3xl sm:text-4xl font-black text-ink leading-tight",
                                            children: [(0, t.jsx)("span", {
                                                className: "mr-2",
                                                children: m.emoji
                                            }), m.name]
                                        }), (0, t.jsxs)("p", {
                                            className: "mt-1 text-sm text-ink/70",
                                            children: [(0, t.jsx)("span", {
                                                className: "font-bold",
                                                children: m.role
                                            }), m.title ? (0, t.jsxs)("span", {
                                                className: "text-ink/40",
                                                children: [" · ", m.title]
                                            }) : null]
                                        })]
                                    }), (0, t.jsx)("button", {
                                        ref: h,
                                        type: "button",
                                        onClick: p,
                                        className: "shrink-0 w-10 h-10 grid place-items-center rounded-xl border-2 border-ink/10 hover:border-ink hover:bg-ink/5 transition-colors",
                                        "aria-label": "Close",
                                        children: (0, t.jsx)(o.X, {
                                            className: "w-5 h-5 text-ink/70"
                                        })
                                    })]
                                }), (0, t.jsxs)("div", {
                                    className: "mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3",
                                    children: [(0, t.jsx)(u, {
                                        title: "Domain",
                                        items: [f.domain]
                                    }), (0, t.jsx)(u, {
                                        title: "Hard Bans",
                                        items: f.hardBans,
                                        tone: "warn",
                                        note: "Bans are enforced by output validators in ops workflows."
                                    }), (0, t.jsx)(u, {
                                        title: "Inputs",
                                        items: f.inputs
                                    }), (0, t.jsx)(u, {
                                        title: "Outputs",
                                        items: f.outputs
                                    }), (0, t.jsx)(u, {
                                        title: "Definition of Done",
                                        items: f.definitionOfDone
                                    }), (0, t.jsx)(u, {
                                        title: "Escalation",
                                        items: f.escalation
                                    }), (0, t.jsx)("div", {
                                        className: "sm:col-span-2",
                                        children: (0, t.jsx)(u, {
                                            title: "Metrics",
                                            items: f.metrics
                                        })
                                    })]
                                }), (0, t.jsx)("p", {
                                    className: "mt-5 text-[11px] text-ink/50 leading-relaxed",
                                    children: "This is a public-safe role summary. Internal SOPs and tool policies live in the ops layer."
                                })]
                            })
                        })
                    })]
                })
            })
        })
    }
    e.s(["AgentRoleCardModal", () => p])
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
        a = e.i(27894),
        i = e.i(53879),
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

    function o({
        children: e,
        className: n,
        delay: o = 0
    }) {
        return (0, t.jsx)(a.LazyMotion, {
            features: i.domAnimation,
            children: (0, t.jsx)(s.m.div, {
                variants: r,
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
        className: r
    }) {
        return (0, t.jsx)(a.LazyMotion, {
            features: i.domAnimation,
            children: (0, t.jsx)(s.m.div, {
                variants: n,
                className: r,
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
        a = e.i(27894),
        i = e.i(53879),
        s = e.i(70435),
        r = e.i(52897);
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
        onClick: m,
        animateEntrance: h = !1,
        delay: f = 0
    }) {
        let g = (0, r.getRandomWobble)(c ? ? l ? ? p ? ? "wobbly-card");
        return (0, t.jsx)(a.LazyMotion, {
            features: i.domAnimation,
            children: (0, t.jsxs)(s.m.div, {
                className: (0, r.cn)("relative group", m && "cursor-pointer"),
                onClick: m,
                variants: h ? o : void 0,
                initial: h ? "hidden" : void 0,
                whileInView: h ? "visible" : void 0,
                viewport: h ? {
                    once: !0,
                    margin: "-50px"
                } : void 0,
                transition: h ? {
                    delay: f
                } : void 0,
                children: ["tape" === p && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-gray-400/30 rotate-2 z-20 pointer-events-none",
                    style: {
                        maskImage: "url(https://grainy-gradients.vercel.app/noise.svg)"
                    }
                }), "tack" === p && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-2 border-ink shadow-xs z-20 pointer-events-none"
                }), (0, t.jsx)(s.m.div, {
                    className: (0, r.cn)("border-[3px] border-ink p-6 relative z-10", "shadow-hard", !l ? .includes("bg-") && "bg-white", l),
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
        a = e.i(30607);
    let i = (t.default.env.NEXT_PUBLIC_VAULT_COMING_SOON ? ? "true") === "true",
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
    a.default.map(e => {
        let t = s[e.type],
            a = r[e.access];
        if (!t || !a) throw Error(`Invalid CopyPack: ${e.id}`);
        return { ...e,
            type: t,
            access: a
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
    }], "VAULT_COMING_SOON", 0, i])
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
        a = e.i(80630),
        i = e.i(27894),
        s = e.i(53879),
        r = e.i(70435),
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
        m = e.i(23356),
        h = e.i(52897);
    let f = ["AI prompt templates & workflows", "Landing page copy formulas", "Behind-the-scenes agent ops"];

    function g({
        className: e
    }) {
        let [i, s] = (0, a.useState)(""), [r, o] = (0, a.useState)("idle"), [g, x] = (0, a.useState)(""), b = async e => {
            e.preventDefault(), e.stopPropagation(), o("loading"), x(""), (0, h.trackEvent)("subscribe_submit", {
                source: "copy_pack_card"
            });
            try {
                let e = await fetch("/api/subscribe", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            email: i
                        })
                    }),
                    t = await e.json().catch(() => null);
                if (!e.ok) throw Error(t ? .error || "Subscription failed");
                o("success"), (0, h.trackEvent)("subscribe_success", {
                    source: "copy_pack_card"
                })
            } catch (e) {
                o("error"), x(e instanceof Error ? e.message : "Something went wrong")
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
                    children: f.map((e, a) => (0, t.jsxs)("li", {
                        className: "flex items-center gap-2 text-sm text-ink/70",
                        children: [(0, t.jsx)(u.Check, {
                            size: 14,
                            className: "text-purple-500 flex-shrink-0"
                        }), (0, t.jsx)("span", {
                            children: e
                        })]
                    }, a))
                }), "success" === r ? (0, t.jsxs)("div", {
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
                    onSubmit: b,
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
                            value: i,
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
                            children: ["Get Free Access", (0, t.jsx)(c.ArrowRight, {
                                size: 16,
                                className: "ml-2 group-hover:translate-x-1 transition-transform"
                            })]
                        })
                    }), "error" === r && (0, t.jsx)("p", {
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

    function x(e) {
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
        fill: a = "none",
        ...i
    }) {
        return (0, t.jsx)("svg", {
            width: "30",
            height: "30",
            viewBox: "0 0 30 30",
            fill: "none",
            className: e,
            ...i,
            children: (0, t.jsx)("path", {
                d: "M15 2L18 10L28 10L20 16L23 26L15 20L7 26L10 16L2 10L12 10L15 2Z",
                stroke: "currentColor",
                strokeWidth: "2",
                strokeLinecap: "round",
                strokeLinejoin: "round",
                fill: a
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
        j = e.i(85818);
    let k = (0, o.default)("twitter", [
        ["path", {
            d: "M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z",
            key: "pff0z6"
        }]
    ]);

    function N() {
        let [e, o] = (0, a.useState)(""), [l, c] = (0, a.useState)("idle"), [d, u] = (0, a.useState)(""), p = async t => {
            t.preventDefault(), c("loading"), u(""), (0, h.trackEvent)("subscribe_submit", {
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
                    a = await t.json().catch(() => null);
                if (!t.ok) throw Error(a ? .error || "Subscription failed");
                c("success"), (0, h.trackEvent)("subscribe_success", {
                    source: "contact"
                })
            } catch (e) {
                c("error"), e instanceof Error ? u(e.message || w.ERROR_MESSAGES[0]) : u(w.ERROR_MESSAGES[0])
            }
        };
        return (0, t.jsx)(i.LazyMotion, {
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
                        children: (0, t.jsx)(g, {})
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
            icon: j.Github,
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
        return (0, t.jsxs)(i.LazyMotion, {
            features: s.domAnimation,
            children: [(0, t.jsx)("div", {
                className: "w-full text-ink opacity-10 rotate-180 translate-y-1 overflow-hidden",
                children: (0, t.jsx)(x, {})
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
                        children: e.map((e, a) => (0, t.jsx)(r.m.a, {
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
                                delay: .1 * a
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
}, 18348, e => {
    "use strict";

    function t(e) {
        let t = JSON.stringify(e);
        "u" > typeof navigator && "function" == typeof navigator.sendBeacon && navigator.sendBeacon("/api/showcase/telemetry", new Blob([t], {
            type: "application/json"
        })) || fetch("/api/showcase/telemetry", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: t,
            keepalive: !0
        }).catch(() => {})
    }
    e.s(["sendShowcaseTelemetry", () => t])
}, 20219, e => {
    "use strict";
    var t = e.i(11075),
        a = e.i(80630),
        i = e.i(97963),
        s = e.i(61087),
        r = e.i(18348),
        n = e.i(30673),
        o = e.i(27894),
        l = e.i(53879),
        c = e.i(70435),
        d = e.i(71840);
    let u = {
        VRL: "Virality",
        SPD: "Speed",
        RCH: "Reach",
        TRU: "Trust",
        WIS: "Wisdom",
        CRE: "Craft"
    };

    function p({
        stat: e,
        value: i,
        color: s
    }) {
        let [r, n] = (0, a.useState)(0), o = (0, a.useRef)(null);
        return (0, a.useEffect)(() => {
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return void n(i);
            let e = requestAnimationFrame(() => n(i));
            return () => cancelAnimationFrame(e)
        }, [i]), (0, t.jsxs)("div", {
            className: "flex items-center gap-2",
            ref: o,
            children: [(0, t.jsx)("span", {
                className: "font-pixel text-[9px] w-8 shrink-0 text-right opacity-70",
                children: e
            }), (0, t.jsx)("div", {
                className: "rpg-bar-track flex-1",
                title: u[e],
                children: (0, t.jsx)("div", {
                    className: "rpg-bar-fill",
                    style: {
                        width: `${r}%`,
                        backgroundColor: s,
                        color: s
                    }
                })
            }), (0, t.jsx)("span", {
                className: "font-pixel text-[9px] w-6 text-right tabular-nums",
                children: i
            })]
        })
    }

    function m({
        metrics: e
    }) {
        return (0, t.jsxs)("div", {
            children: [(0, t.jsx)("h4", {
                className: "font-pixel text-[8px] rpg-header-label mb-2 opacity-60",
                children: "Skills"
            }), (0, t.jsx)("ul", {
                className: "space-y-1",
                children: e.map((e, a) => (0, t.jsxs)("li", {
                    className: "text-xs flex items-start gap-1.5",
                    children: [(0, t.jsx)("span", {
                        className: "rpg-skill-star",
                        children: "*"
                    }), (0, t.jsx)("span", {
                        className: "opacity-80",
                        children: e
                    })]
                }, a))
            })]
        })
    }

    function h({
        inputs: e,
        outputs: a
    }) {
        return (0, t.jsxs)("div", {
            children: [(0, t.jsx)("h4", {
                className: "font-pixel text-[8px] rpg-header-label mb-2 opacity-60",
                children: "Equipment"
            }), (0, t.jsxs)("ul", {
                className: "space-y-1",
                children: [e.map((e, a) => (0, t.jsxs)("li", {
                    className: "text-xs flex items-start gap-1.5",
                    children: [(0, t.jsx)("span", {
                        className: "rpg-equip-in shrink-0",
                        children: ">"
                    }), (0, t.jsx)("span", {
                        className: "opacity-80",
                        children: e
                    })]
                }, `in-${a}`)), a.map((e, a) => (0, t.jsxs)("li", {
                    className: "text-xs flex items-start gap-1.5",
                    children: [(0, t.jsx)("span", {
                        className: "rpg-equip-out shrink-0",
                        children: "<"
                    }), (0, t.jsx)("span", {
                        className: "opacity-80",
                        children: e
                    })]
                }, `out-${a}`))]
            })]
        })
    }

    function f({
        hardBans: e
    }) {
        return (0, t.jsxs)("div", {
            children: [(0, t.jsx)("h4", {
                className: "font-pixel text-[8px] rpg-header-label mb-2 opacity-60",
                children: "Sealed Abilities"
            }), (0, t.jsx)("ul", {
                className: "space-y-1",
                children: e.map((e, a) => (0, t.jsxs)("li", {
                    className: "text-xs flex items-start gap-1.5",
                    children: [(0, t.jsx)("span", {
                        className: "text-red-400 shrink-0",
                        children: "X"
                    }), (0, t.jsx)("span", {
                        className: "rpg-sealed opacity-80",
                        children: e
                    })]
                }, a))
            })]
        })
    }

    function g({
        escalation: e
    }) {
        return (0, t.jsxs)("div", {
            children: [(0, t.jsx)("h4", {
                className: "font-pixel text-[8px] rpg-header-label mb-2 opacity-60",
                children: "Escalation Protocol"
            }), (0, t.jsx)("ul", {
                className: "space-y-1",
                children: e.map((e, a) => (0, t.jsxs)("li", {
                    className: "text-xs flex items-start gap-1.5",
                    children: [(0, t.jsx)("span", {
                        className: "rpg-escalation shrink-0",
                        children: "!"
                    }), (0, t.jsx)("span", {
                        className: "rpg-escalation opacity-80",
                        children: e
                    })]
                }, a))
            })]
        })
    }

    function x({
        card: e
    }) {
        return (0, t.jsxs)("div", {
            className: "grid grid-cols-1 md:grid-cols-2 gap-4",
            children: [(0, t.jsx)(m, {
                metrics: e.metrics
            }), (0, t.jsx)(h, {
                inputs: e.inputs,
                outputs: e.outputs
            }), (0, t.jsx)(f, {
                hardBans: e.hardBans
            }), (0, t.jsx)(g, {
                escalation: e.escalation
            })]
        })
    }

    function b({
        agents: e,
        selectedId: i,
        onSelect: s,
        viewMode: r,
        onBack: u,
        agent: m,
        rpg: h,
        stat: f,
        onOpenRoleCard: g,
        onStatsPanelToggle: b,
        onRolePanelToggle: y
    }) {
        let v = f ? (m.id, f ? f.hasRecentPulse ? "ACTIVE - Systems nominal" : f.todayEventCount > 0 ? `IDLE - ${f.todayEventCount} actions today` : "STANDBY - Awaiting orders..." : "OFFLINE - No telemetry") : h.statusLine,
            w = v.split(" - ")[0],
            [j, k] = (0, a.useState)(!1),
            [N, C] = (0, a.useState)(!1),
            [S, E] = (0, a.useState)(!0);
        (0, a.useEffect)(() => {
            let e = window.innerWidth < 1024;
            E(e), e || (k(!0), C(!0))
        }, []);
        let P = () => {
                k(e => {
                    let t = !e;
                    return S && t && C(!1), b ? .(t), t
                })
            },
            _ = S && !j,
            R = S && !N;
        return (0, t.jsx)(o.LazyMotion, {
            features: l.domAnimation,
            children: (0, t.jsxs)("div", {
                className: "hud-overlay",
                children: [(0, t.jsxs)("div", {
                    className: "hud-title pointer-events-none",
                    children: [(0, t.jsx)("h1", {
                        className: "font-pixel text-sm md:text-lg tracking-widest text-stone-800/90 mb-1",
                        "data-text": "VOXYZ AGENT HQ",
                        children: "VOXYZ AGENT HQ"
                    }), (0, t.jsx)("div", {
                        className: "text-[9px] uppercase tracking-[0.3em] opacity-60",
                        children: "squad" === r ? "SQUAD OVERVIEW" : `UNIT: ${m.name.toUpperCase()}`
                    })]
                }), (0, t.jsx)(d.AnimatePresence, {
                    children: "squad" === r && (0, t.jsx)(c.m.div, {
                        initial: {
                            opacity: 0,
                            y: 20
                        },
                        animate: {
                            opacity: 1,
                            y: 0
                        },
                        exit: {
                            opacity: 0,
                            y: -20
                        },
                        className: "absolute bottom-10 left-0 right-0 text-center pointer-events-none",
                        children: (0, t.jsx)("p", {
                            className: "font-pixel text-[10px] animate-pulse opacity-70",
                            children: "SELECT A UNIT TO INSPECT"
                        })
                    })
                }), (0, t.jsx)(d.AnimatePresence, {
                    children: "single" === r && (0, t.jsxs)(t.Fragment, {
                        children: [(0, t.jsxs)(c.m.div, {
                            className: "hud-stats-panel",
                            "data-open": j ? "true" : "false",
                            style: {
                                "--agent-glow": m.signalColor,
                                top: "1rem"
                            },
                            initial: {
                                opacity: 0,
                                x: -50
                            },
                            animate: {
                                opacity: 1,
                                x: 0
                            },
                            exit: {
                                opacity: 0,
                                x: -20
                            },
                            transition: {
                                duration: .4,
                                ease: "easeOut"
                            },
                            children: [_ ? (0, t.jsx)("button", {
                                type: "button",
                                onClick: P,
                                className: "w-11 h-11 flex items-center justify-center rounded-xl hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20",
                                "aria-label": "Expand stats panel",
                                children: (0, t.jsxs)("span", {
                                    className: "relative w-8 h-8 rounded-lg overflow-hidden shadow-sm flex items-center justify-center",
                                    children: [m.avatar ? (0, t.jsx)(n.default, {
                                        src: m.avatar,
                                        alt: m.name,
                                        width: 32,
                                        height: 32,
                                        className: "w-full h-full object-cover"
                                    }) : (0, t.jsx)("span", {
                                        className: "text-lg",
                                        children: m.emoji
                                    }), (0, t.jsx)("span", {
                                        className: "absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white/80 border border-black/10 flex items-center justify-center",
                                        children: (0, t.jsx)("svg", {
                                            width: "9",
                                            height: "9",
                                            viewBox: "0 0 10 10",
                                            fill: "none",
                                            children: (0, t.jsx)("path", {
                                                d: "M3.5 2L6.5 5L3.5 8",
                                                stroke: "currentColor",
                                                strokeWidth: "1.5",
                                                strokeLinecap: "round",
                                                strokeLinejoin: "round"
                                            })
                                        })
                                    })]
                                })
                            }) : (0, t.jsxs)("div", {
                                className: `flex items-center gap-2${j?" mb-2 border-b border-white/10 pb-2":""}`,
                                children: [(0, t.jsx)("div", {
                                    className: "w-8 h-8 rounded overflow-hidden shrink-0 shadow-sm",
                                    children: m.avatar ? (0, t.jsx)(n.default, {
                                        src: m.avatar,
                                        alt: m.name,
                                        width: 32,
                                        height: 32,
                                        className: "w-full h-full object-cover"
                                    }) : (0, t.jsx)("span", {
                                        className: "text-lg flex items-center justify-center w-full h-full",
                                        children: m.emoji
                                    })
                                }), (0, t.jsxs)("div", {
                                    className: "min-w-0",
                                    children: [(0, t.jsx)("h2", {
                                        className: "font-pixel text-[11px] rpg-title leading-none mb-0.5",
                                        style: {
                                            color: m.signalColor
                                        },
                                        children: m.name.toUpperCase()
                                    }), (0, t.jsxs)("span", {
                                        className: "font-pixel text-[8px] opacity-60",
                                        children: ["LV.", h.level, " ", h.rpgClass.toUpperCase()]
                                    })]
                                }), S && (0, t.jsx)("button", {
                                    type: "button",
                                    onClick: P,
                                    className: "ml-auto shrink-0 w-10 h-10 flex items-center justify-center opacity-60 active:opacity-100 rounded-md hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20",
                                    "aria-label": j ? "Collapse" : "Expand",
                                    children: (0, t.jsx)("svg", {
                                        width: "12",
                                        height: "12",
                                        viewBox: "0 0 10 10",
                                        fill: "none",
                                        className: `transition-transform duration-200 ${j?"rotate-180":""}`,
                                        children: (0, t.jsx)("path", {
                                            d: "M2 3.5L5 6.5L8 3.5",
                                            stroke: "currentColor",
                                            strokeWidth: "1.5",
                                            strokeLinecap: "round",
                                            strokeLinejoin: "round"
                                        })
                                    })
                                })]
                            }), j && (0, t.jsxs)(t.Fragment, {
                                children: [(0, t.jsxs)("div", {
                                    className: "mb-2 space-y-1",
                                    children: [(0, t.jsx)("div", {
                                        className: "text-[10px] uppercase tracking-wider opacity-50 font-pixel",
                                        children: m.role
                                    }), (0, t.jsxs)("div", {
                                        className: "flex items-center gap-1.5 bg-white/5 p-1.5 rounded",
                                        children: [(0, t.jsx)("span", {
                                            className: "hud-status-dot",
                                            style: {
                                                backgroundColor: "ACTIVE" === w ? "#4ade80" : "IDLE" === w ? "#facc15" : "#666"
                                            }
                                        }), (0, t.jsx)("span", {
                                            className: "font-pixel text-[8px] opacity-80 truncate",
                                            children: v
                                        })]
                                    })]
                                }), (0, t.jsx)("div", {
                                    className: "space-y-1.5 mb-2",
                                    children: h.relevantStats.map(e => (0, t.jsx)(p, {
                                        stat: e,
                                        value: h.stats[e],
                                        color: m.signalColor
                                    }, e))
                                }), (0, t.jsxs)("div", {
                                    className: "pt-1.5 border-t border-white/10 flex justify-between items-center opacity-60",
                                    children: [(0, t.jsxs)("div", {
                                        className: "flex flex-col",
                                        children: [(0, t.jsx)("span", {
                                            className: "text-[8px] uppercase tracking-wider",
                                            children: "Daily Ops"
                                        }), (0, t.jsx)("span", {
                                            className: "font-pixel text-[10px]",
                                            children: f ? .realEventCount ? ? 0
                                        })]
                                    }), (0, t.jsxs)("div", {
                                        className: "flex flex-col text-right",
                                        children: [(0, t.jsx)("span", {
                                            className: "text-[8px] uppercase tracking-wider",
                                            children: "Last Sync"
                                        }), (0, t.jsx)("span", {
                                            className: "font-pixel text-[10px]",
                                            children: function(e) {
                                                if (!e) return "N/A";
                                                let t = Math.floor((Date.now() - new Date(e).getTime()) / 6e4);
                                                if (t < 1) return "just now";
                                                if (t < 60) return `${t}m ago`;
                                                let a = Math.floor(t / 60);
                                                return a < 24 ? `${a}h ago` : `${Math.floor(a/24)}d ago`
                                            }(f ? .lastActivityAt ? ? null)
                                        })]
                                    })]
                                })]
                            })]
                        }, `stats-${m.id}`), (0, t.jsxs)(c.m.div, {
                            className: "hud-role-panel flex flex-col",
                            "data-open": N ? "true" : "false",
                            style: {
                                "--agent-glow": m.signalColor
                            },
                            initial: {
                                opacity: 0,
                                x: 50
                            },
                            animate: {
                                opacity: 1,
                                x: 0
                            },
                            exit: {
                                opacity: 0,
                                x: 20
                            },
                            transition: {
                                duration: .4,
                                ease: "easeOut",
                                delay: .1
                            },
                            children: [S ? (0, t.jsxs)("div", {
                                className: "shrink-0 flex items-center gap-2",
                                children: [(0, t.jsx)("button", {
                                    type: "button",
                                    onClick: () => {
                                        C(e => {
                                            let t = !e;
                                            return S && t && k(!1), y ? .(t), t
                                        })
                                    },
                                    className: "shrink-0 w-10 h-10 flex items-center justify-center opacity-60 active:opacity-100 rounded-md hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20",
                                    "aria-label": N ? "Collapse" : "Expand",
                                    children: R ? (0, t.jsx)("svg", {
                                        width: "12",
                                        height: "12",
                                        viewBox: "0 0 10 10",
                                        fill: "none",
                                        children: (0, t.jsx)("path", {
                                            d: "M3.5 2L6.5 5L3.5 8",
                                            stroke: "currentColor",
                                            strokeWidth: "1.5",
                                            strokeLinecap: "round",
                                            strokeLinejoin: "round"
                                        })
                                    }) : (0, t.jsx)("svg", {
                                        width: "12",
                                        height: "12",
                                        viewBox: "0 0 10 10",
                                        fill: "none",
                                        className: `transition-transform duration-200 ${N?"rotate-180":""}`,
                                        children: (0, t.jsx)("path", {
                                            d: "M2 3.5L5 6.5L8 3.5",
                                            stroke: "currentColor",
                                            strokeWidth: "1.5",
                                            strokeLinecap: "round",
                                            strokeLinejoin: "round"
                                        })
                                    })
                                }), !R && (0, t.jsx)("span", {
                                    className: "font-pixel text-[8px] opacity-50 uppercase tracking-widest",
                                    children: "Role Protocol"
                                })]
                            }) : (0, t.jsxs)("div", {
                                className: "shrink-0 flex items-center justify-between gap-2",
                                children: [(0, t.jsx)("span", {
                                    className: "font-pixel text-[8px] opacity-50 uppercase tracking-widest",
                                    children: "Role Protocol"
                                }), (0, t.jsx)("div", {
                                    className: "h-[1px] flex-1 bg-white/10 ml-2"
                                })]
                            }), N && (0, t.jsxs)(t.Fragment, {
                                children: [(0, t.jsx)("div", {
                                    className: "flex-1 overflow-y-auto min-h-0 pr-1 hud-scroll-area mt-2",
                                    children: (0, t.jsx)(x, {
                                        card: m.roleCard
                                    })
                                }), (0, t.jsx)("div", {
                                    className: "shrink-0 mt-2 pt-1.5",
                                    children: (0, t.jsxs)("button", {
                                        type: "button",
                                        onClick: g,
                                        className: "font-pixel text-[8px] w-full py-2 border border-dashed border-white/20 hover:border-white/50 hover:bg-white/5 transition-all uppercase tracking-widest group relative overflow-hidden",
                                        children: [(0, t.jsx)("span", {
                                            className: "relative z-10 group-hover:text-white transition-colors",
                                            children: "Access Full Dossier >"
                                        }), (0, t.jsx)("div", {
                                            className: "absolute inset-0 bg-white/5 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"
                                        })]
                                    })
                                })]
                            })]
                        }, `role-${m.id}`), (0, t.jsx)("div", {
                            className: "hud-character-bar",
                            children: (0, t.jsx)("div", {
                                className: "hud-char-track",
                                children: e.map(e => {
                                    let a = e.id === i;
                                    return (0, t.jsxs)("button", {
                                        type: "button",
                                        onClick: () => s(e.id),
                                        className: `hud-char-btn ${a?"hud-char-btn-active":""}`,
                                        style: {
                                            "--agent-glow": e.signalColor
                                        },
                                        "aria-label": `Select ${e.name}`,
                                        "aria-pressed": a,
                                        children: [(0, t.jsx)("span", {
                                            className: "avatar-display",
                                            children: e.avatar ? (0, t.jsx)(n.default, {
                                                src: e.avatar,
                                                alt: e.name,
                                                width: 36,
                                                height: 36,
                                                className: "rounded-sm object-cover"
                                            }) : (0, t.jsx)("span", {
                                                className: "text-lg",
                                                children: e.emoji
                                            })
                                        }), a && (0, t.jsx)(c.m.span, {
                                            layoutId: "active-char-label",
                                            className: "font-pixel text-[9px] tracking-wider text-white absolute -top-6 whitespace-nowrap",
                                            style: {
                                                color: e.signalColor,
                                                textShadow: `0 0 10px ${e.signalColor}`
                                            },
                                            children: e.name.toUpperCase()
                                        })]
                                    }, e.id)
                                })
                            })
                        })]
                    })
                })]
            })
        })
    }
    let y = (0, i.default)(() => e.A(85201).then(e => ({
        default: e.AgentScene
    })), {
        loadableGenerated: {
            modules: [27382]
        },
        ssr: !1
    });

    function v({
        agents: e,
        stats: i,
        rpgData: n
    }) {
        let [o, l] = (0, a.useState)("brain"), [c, d] = (0, a.useState)(null), u = (0, a.useMemo)(() => new Map(i.map(e => [e.agentId, e])), [i]), p = (0, a.useMemo)(() => new Map(n.map(e => [e.agentId, e])), [n]), m = (0, a.useMemo)(() => e.find(e => e.id === o) ? ? e[0], [e, o]), h = p.get(o) || {
            agentId: o,
            level: 1,
            rpgClass: "Unknown",
            stats: {
                VRL: 0,
                SPD: 0,
                RCH: 0,
                TRU: 0,
                WIS: 0,
                CRE: 0
            },
            relevantStats: [],
            statusLine: "OFFLINE"
        }, f = u.get(o), g = (0, a.useCallback)(e => {
            l(e), (0, r.sendShowcaseTelemetry)({
                event: "about_agent_selected",
                agentId: e
            })
        }, []), x = (0, a.useCallback)(t => {
            let a = e.map(e => e.id),
                i = a.indexOf(o);
            "ArrowRight" === t.key || "ArrowDown" === t.key ? (t.preventDefault(), l(a[(i + 1) % a.length])) : "ArrowLeft" === t.key || "ArrowUp" === t.key ? (t.preventDefault(), l(a[(i - 1 + a.length) % a.length])) : ("Enter" === t.key || " " === t.key) && (t.preventDefault(), d(o))
        }, [e, o]);
        return (0, a.useEffect)(() => (window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x)), [x]), (0, t.jsxs)("div", {
            className: "rpg-game-screen",
            children: [(0, t.jsx)("div", {
                className: "rpg-scanlines"
            }), (0, t.jsx)(y, {
                agents: e,
                selectedId: o,
                viewMode: "single",
                onSelect: g
            }), (0, t.jsx)(b, {
                agents: e,
                selectedId: o,
                viewMode: "single",
                onSelect: g,
                onBack: () => {},
                agent: m,
                rpg: h,
                stat: f,
                onOpenRoleCard: () => {
                    (0, r.sendShowcaseTelemetry)({
                        event: "about_role_card_opened",
                        agentId: o
                    }), d(o)
                },
                onStatsPanelToggle: e => {
                    e && (0, r.sendShowcaseTelemetry)({
                        event: "about_stats_panel_opened",
                        agentId: o
                    })
                },
                onRolePanelToggle: e => {
                    e && (0, r.sendShowcaseTelemetry)({
                        event: "about_role_panel_opened",
                        agentId: o
                    })
                }
            }), c && (0, t.jsx)(s.AgentRoleCardModal, {
                open: !!c,
                agentId: c,
                onClose: () => d(null)
            })]
        })
    }
    e.s(["RPGCharacterScreen", () => v], 20219)
}, 10936, e => {
    e.v(t => Promise.all(["static/chunks/99a33cb643b8358c.js", "static/chunks/0ca5eef7d3104769.js"].map(t => e.l(t))).then(() => t(73621)))
}, 90015, e => {
    e.v(t => Promise.all(["static/chunks/0ca5eef7d3104769.js"].map(t => e.l(t))).then(() => t(20755)))
}, 85201, e => {
    e.v(t => Promise.all(["static/chunks/7bb9faa60c52fe6e.js"].map(t => e.l(t))).then(() => t(27382)))
}]);