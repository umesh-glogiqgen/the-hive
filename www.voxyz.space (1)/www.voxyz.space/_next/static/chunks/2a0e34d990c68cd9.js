(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 23356, e => {
    "use strict";
    var t = e.i(11075),
        r = e.i(27894),
        i = e.i(53879),
        a = e.i(70435),
        o = e.i(52897);
    let n = {
            type: "spring",
            stiffness: 500,
            damping: 20,
            mass: .8
        },
        s = {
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
        seed: d,
        hoverEffect: c = !1,
        activeEffect: u = !1,
        decoration: p = "none",
        onClick: f,
        animateEntrance: m = !1,
        delay: g = 0
    }) {
        let h = (0, o.getRandomWobble)(d ? ? l ? ? p ? ? "wobbly-card");
        return (0, t.jsx)(r.LazyMotion, {
            features: i.domAnimation,
            children: (0, t.jsxs)(a.m.div, {
                className: (0, o.cn)("relative group", f && "cursor-pointer"),
                onClick: f,
                variants: m ? s : void 0,
                initial: m ? "hidden" : void 0,
                whileInView: m ? "visible" : void 0,
                viewport: m ? {
                    once: !0,
                    margin: "-50px"
                } : void 0,
                transition: m ? {
                    delay: g
                } : void 0,
                children: ["tape" === p && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-gray-400/30 rotate-2 z-20 pointer-events-none",
                    style: {
                        maskImage: "url(https://grainy-gradients.vercel.app/noise.svg)"
                    }
                }), "tack" === p && (0, t.jsx)("div", {
                    className: "absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-2 border-ink shadow-xs z-20 pointer-events-none"
                }), (0, t.jsx)(a.m.div, {
                    className: (0, o.cn)("border-[3px] border-ink p-6 relative z-10", "shadow-hard", !l ? .includes("bg-") && "bg-white", l),
                    style: {
                        borderRadius: h
                    },
                    whileHover: c ? {
                        y: -8,
                        rotate: 1,
                        boxShadow: "10px 10px 0px 0px #2d2d2d",
                        transition: n
                    } : void 0,
                    whileTap: c || u ? {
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
}, 89328, (e, t, r) => {
    "use strict";

    function i({
        widthInt: e,
        heightInt: t,
        blurWidth: r,
        blurHeight: i,
        blurDataURL: a,
        objectFit: o
    }) {
        let n = r ? 40 * r : e,
            s = i ? 40 * i : t,
            l = n && s ? `viewBox='0 0 ${n} ${s}'` : "";
        return `%3Csvg xmlns='http://www.w3.org/2000/svg' ${l}%3E%3Cfilter id='b' color-interpolation-filters='sRGB'%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3CfeColorMatrix values='1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1' result='s'/%3E%3CfeFlood x='0' y='0' width='100%25' height='100%25'/%3E%3CfeComposite operator='out' in='s'/%3E%3CfeComposite in2='SourceGraphic'/%3E%3CfeGaussianBlur stdDeviation='20'/%3E%3C/filter%3E%3Cimage width='100%25' height='100%25' x='0' y='0' preserveAspectRatio='${l?"none":"contain"===o?"xMidYMid":"cover"===o?"xMidYMid slice":"none"}' style='filter: url(%23b);' href='${a}'/%3E%3C/svg%3E`
    }
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "getImageBlurSvg", {
        enumerable: !0,
        get: function() {
            return i
        }
    })
}, 93631, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    });
    var i = {
        VALID_LOADERS: function() {
            return o
        },
        imageConfigDefault: function() {
            return n
        }
    };
    for (var a in i) Object.defineProperty(r, a, {
        enumerable: !0,
        get: i[a]
    });
    let o = ["default", "imgix", "cloudinary", "akamai", "custom"],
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
}, 93504, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "getImgProps", {
        enumerable: !0,
        get: function() {
            return d
        }
    }), e.r(63193);
    let i = e.r(13151),
        a = e.r(89328),
        o = e.r(93631),
        n = ["-moz-initial", "fill", "none", "scale-down", void 0];

    function s(e) {
        return void 0 !== e.default
    }

    function l(e) {
        return void 0 === e ? e : "number" == typeof e ? Number.isFinite(e) ? e : NaN : "string" == typeof e && /^[0-9]+$/.test(e) ? parseInt(e, 10) : NaN
    }

    function d({
        src: e,
        sizes: t,
        unoptimized: r = !1,
        priority: d = !1,
        preload: c = !1,
        loading: u,
        className: p,
        quality: f,
        width: m,
        height: g,
        fill: h = !1,
        style: b,
        overrideSrc: y,
        onLoad: v,
        onLoadingComplete: x,
        placeholder: w = "empty",
        blurDataURL: k,
        fetchPriority: C,
        decoding: j = "async",
        layout: S,
        objectFit: P,
        objectPosition: M,
        lazyBoundary: E,
        lazyRoot: _,
        ...O
    }, N) {
        var R;
        let D, A, I, {
                imgConf: T,
                showAltText: z,
                blurComplete: $,
                defaultLoader: L
            } = N,
            B = T || o.imageConfigDefault;
        if ("allSizes" in B) D = B;
        else {
            let e = [...B.deviceSizes, ...B.imageSizes].sort((e, t) => e - t),
                t = B.deviceSizes.sort((e, t) => e - t),
                r = B.qualities ? .sort((e, t) => e - t);
            D = { ...B,
                allSizes: e,
                deviceSizes: t,
                qualities: r
            }
        }
        if (void 0 === L) throw Object.defineProperty(Error("images.loaderFile detected but the file is missing default export.\nRead more: https://nextjs.org/docs/messages/invalid-images-config"), "__NEXT_ERROR_CODE", {
            value: "E163",
            enumerable: !1,
            configurable: !0
        });
        let W = O.loader || L;
        delete O.loader, delete O.srcSet;
        let F = "__next_img_default" in W;
        if (F) {
            if ("custom" === D.loader) throw Object.defineProperty(Error(`Image with src "${e}" is missing "loader" prop.
Read more: https://nextjs.org/docs/messages/next-image-missing-loader`), "__NEXT_ERROR_CODE", {
                value: "E252",
                enumerable: !1,
                configurable: !0
            })
        } else {
            let e = W;
            W = t => {
                let {
                    config: r,
                    ...i
                } = t;
                return e(i)
            }
        }
        if (S) {
            "fill" === S && (h = !0);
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
            let r = {
                responsive: "100vw",
                fill: "100vw"
            }[S];
            r && !t && (t = r)
        }
        let U = "",
            H = l(m),
            q = l(g);
        if ((R = e) && "object" == typeof R && (s(R) || void 0 !== R.src)) {
            let t = s(e) ? e.default : e;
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
            if (A = t.blurWidth, I = t.blurHeight, k = k || t.blurDataURL, U = t.src, !h)
                if (H || q) {
                    if (H && !q) {
                        let e = H / t.width;
                        q = Math.round(t.height * e)
                    } else if (!H && q) {
                        let e = q / t.height;
                        H = Math.round(t.width * e)
                    }
                } else H = t.width, q = t.height
        }
        let G = !d && !c && ("lazy" === u || void 0 === u);
        (!(e = "string" == typeof e ? e : U) || e.startsWith("data:") || e.startsWith("blob:")) && (r = !0, G = !1), D.unoptimized && (r = !0), F && !D.dangerouslyAllowSVG && e.split("?", 1)[0].endsWith(".svg") && (r = !0);
        let V = l(f),
            X = Object.assign(h ? {
                position: "absolute",
                height: "100%",
                width: "100%",
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                objectFit: P,
                objectPosition: M
            } : {}, z ? {} : {
                color: "transparent"
            }, b),
            K = $ || "empty" === w ? null : "blur" === w ? `url("data:image/svg+xml;charset=utf-8,${(0,a.getImageBlurSvg)({widthInt:H,heightInt:q,blurWidth:A,blurHeight:I,blurDataURL:k||"",objectFit:X.objectFit})}")` : `url("${w}")`,
            Q = n.includes(X.objectFit) ? "fill" === X.objectFit ? "100% 100%" : "cover" : X.objectFit,
            Y = K ? {
                backgroundSize: Q,
                backgroundPosition: X.objectPosition || "50% 50%",
                backgroundRepeat: "no-repeat",
                backgroundImage: K
            } : {},
            J = function({
                config: e,
                src: t,
                unoptimized: r,
                width: a,
                quality: o,
                sizes: n,
                loader: s
            }) {
                if (r) {
                    let e = (0, i.getDeploymentId)();
                    if (t.startsWith("/") && !t.startsWith("//") && e) {
                        let r = t.includes("?") ? "&" : "?";
                        t = `${t}${r}dpl=${e}`
                    }
                    return {
                        src: t,
                        srcSet: void 0,
                        sizes: void 0
                    }
                }
                let {
                    widths: l,
                    kind: d
                } = function({
                    deviceSizes: e,
                    allSizes: t
                }, r, i) {
                    if (i) {
                        let r = /(^|\s)(1?\d?\d)vw/g,
                            a = [];
                        for (let e; e = r.exec(i);) a.push(parseInt(e[2]));
                        if (a.length) {
                            let r = .01 * Math.min(...a);
                            return {
                                widths: t.filter(t => t >= e[0] * r),
                                kind: "w"
                            }
                        }
                        return {
                            widths: t,
                            kind: "w"
                        }
                    }
                    return "number" != typeof r ? {
                        widths: e,
                        kind: "w"
                    } : {
                        widths: [...new Set([r, 2 * r].map(e => t.find(t => t >= e) || t[t.length - 1]))],
                        kind: "x"
                    }
                }(e, a, n), c = l.length - 1;
                return {
                    sizes: n || "w" !== d ? n : "100vw",
                    srcSet: l.map((r, i) => `${s({config:e,src:t,quality:o,width:r})} ${"w"===d?r:i+1}${d}`).join(", "),
                    src: s({
                        config: e,
                        src: t,
                        quality: o,
                        width: l[c]
                    })
                }
            }({
                config: D,
                src: e,
                unoptimized: r,
                width: H,
                quality: V,
                sizes: t,
                loader: W
            }),
            Z = G ? "lazy" : u;
        return {
            props: { ...O,
                loading: Z,
                fetchPriority: C,
                width: H,
                height: q,
                decoding: j,
                className: p,
                style: { ...X,
                    ...Y
                },
                sizes: J.sizes,
                srcSet: J.srcSet,
                src: y || J.src
            },
            meta: {
                unoptimized: r,
                preload: c || d,
                placeholder: w,
                fill: h
            }
        }
    }
}, 56664, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "default", {
        enumerable: !0,
        get: function() {
            return s
        }
    });
    let i = e.r(80630),
        a = "u" < typeof window,
        o = a ? () => {} : i.useLayoutEffect,
        n = a ? () => {} : i.useEffect;

    function s(e) {
        let {
            headManager: t,
            reduceComponentsToState: r
        } = e;

        function s() {
            if (t && t.mountedInstances) {
                let e = i.Children.toArray(Array.from(t.mountedInstances).filter(Boolean));
                t.updateHead(r(e))
            }
        }
        return a && (t ? .mountedInstances ? .add(e.children), s()), o(() => (t ? .mountedInstances ? .add(e.children), () => {
            t ? .mountedInstances ? .delete(e.children)
        })), o(() => (t && (t._pendingUpdate = s), () => {
            t && (t._pendingUpdate = s)
        })), n(() => (t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null), () => {
            t && t._pendingUpdate && (t._pendingUpdate(), t._pendingUpdate = null)
        })), null
    }
}, 70945, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    });
    var i = {
        default: function() {
            return g
        },
        defaultHead: function() {
            return u
        }
    };
    for (var a in i) Object.defineProperty(r, a, {
        enumerable: !0,
        get: i[a]
    });
    let o = e.r(81258),
        n = e.r(44066),
        s = e.r(11075),
        l = n._(e.r(80630)),
        d = o._(e.r(56664)),
        c = e.r(37150);

    function u() {
        return [(0, s.jsx)("meta", {
            charSet: "utf-8"
        }, "charset"), (0, s.jsx)("meta", {
            name: "viewport",
            content: "width=device-width"
        }, "viewport")]
    }

    function p(e, t) {
        return "string" == typeof t || "number" == typeof t ? e : t.type === l.default.Fragment ? e.concat(l.default.Children.toArray(t.props.children).reduce((e, t) => "string" == typeof t || "number" == typeof t ? e : e.concat(t), [])) : e.concat(t)
    }
    e.r(63193);
    let f = ["name", "httpEquiv", "charSet", "itemProp"];

    function m(e) {
        let t, r, i, a;
        return e.reduce(p, []).reverse().concat(u().reverse()).filter((t = new Set, r = new Set, i = new Set, a = {}, e => {
            let o = !0,
                n = !1;
            if (e.key && "number" != typeof e.key && e.key.indexOf("$") > 0) {
                n = !0;
                let r = e.key.slice(e.key.indexOf("$") + 1);
                t.has(r) ? o = !1 : t.add(r)
            }
            switch (e.type) {
                case "title":
                case "base":
                    r.has(e.type) ? o = !1 : r.add(e.type);
                    break;
                case "meta":
                    for (let t = 0, r = f.length; t < r; t++) {
                        let r = f[t];
                        if (e.props.hasOwnProperty(r))
                            if ("charSet" === r) i.has(r) ? o = !1 : i.add(r);
                            else {
                                let t = e.props[r],
                                    i = a[r] || new Set;
                                ("name" !== r || !n) && i.has(t) ? o = !1 : (i.add(t), a[r] = i)
                            }
                    }
            }
            return o
        })).reverse().map((e, t) => {
            let r = e.key || t;
            return l.default.cloneElement(e, {
                key: r
            })
        })
    }
    let g = function({
        children: e
    }) {
        let t = (0, l.useContext)(c.HeadManagerContext);
        return (0, s.jsx)(d.default, {
            reduceComponentsToState: m,
            headManager: t,
            children: e
        })
    };
    ("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && void 0 === r.default.__esModule && (Object.defineProperty(r.default, "__esModule", {
        value: !0
    }), Object.assign(r.default, r), t.exports = r.default)
}, 69783, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "ImageConfigContext", {
        enumerable: !0,
        get: function() {
            return o
        }
    });
    let i = e.r(81258)._(e.r(80630)),
        a = e.r(93631),
        o = i.default.createContext(a.imageConfigDefault)
}, 26718, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "RouterContext", {
        enumerable: !0,
        get: function() {
            return i
        }
    });
    let i = e.r(81258)._(e.r(80630)).default.createContext(null)
}, 70716, (e, t, r) => {
    "use strict";

    function i(e, t) {
        let r = e || 75;
        return t ? .qualities ? .length ? t.qualities.reduce((e, t) => Math.abs(t - r) < Math.abs(e - r) ? t : e, 0) : r
    }
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "findClosestQuality", {
        enumerable: !0,
        get: function() {
            return i
        }
    })
}, 56395, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "default", {
        enumerable: !0,
        get: function() {
            return n
        }
    });
    let i = e.r(70716),
        a = e.r(13151);

    function o({
        config: e,
        src: t,
        width: r,
        quality: o
    }) {
        if (t.startsWith("/") && t.includes("?") && e.localPatterns ? .length === 1 && "**" === e.localPatterns[0].pathname && "" === e.localPatterns[0].search) throw Object.defineProperty(Error(`Image with src "${t}" is using a query string which is not configured in images.localPatterns.
Read more: https://nextjs.org/docs/messages/next-image-unconfigured-localpatterns`), "__NEXT_ERROR_CODE", {
            value: "E871",
            enumerable: !1,
            configurable: !0
        });
        let n = (0, i.findClosestQuality)(o, e),
            s = (0, a.getDeploymentId)();
        return `${e.path}?url=${encodeURIComponent(t)}&w=${r}&q=${n}${t.startsWith("/")&&s?`&dpl=${s}`:""}`
    }
    o.__next_img_default = !0;
    let n = o
}, 2642, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    }), Object.defineProperty(r, "Image", {
        enumerable: !0,
        get: function() {
            return x
        }
    });
    let i = e.r(81258),
        a = e.r(44066),
        o = e.r(11075),
        n = a._(e.r(80630)),
        s = i._(e.r(46066)),
        l = i._(e.r(70945)),
        d = e.r(93504),
        c = e.r(93631),
        u = e.r(69783);
    e.r(63193);
    let p = e.r(26718),
        f = i._(e.r(56395)),
        m = e.r(84525),
        g = {
            deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
            imageSizes: [32, 48, 64, 96, 128, 256, 384],
            qualities: [75],
            path: "/_next/image",
            loader: "default",
            dangerouslyAllowSVG: !1,
            unoptimized: !1
        };

    function h(e, t, r, i, a, o, n) {
        let s = e ? .src;
        e && e["data-loaded-src"] !== s && (e["data-loaded-src"] = s, ("decode" in e ? e.decode() : Promise.resolve()).catch(() => {}).then(() => {
            if (e.parentElement && e.isConnected) {
                if ("empty" !== t && a(!0), r ? .current) {
                    let t = new Event("load");
                    Object.defineProperty(t, "target", {
                        writable: !1,
                        value: e
                    });
                    let i = !1,
                        a = !1;
                    r.current({ ...t,
                        nativeEvent: t,
                        currentTarget: e,
                        target: e,
                        isDefaultPrevented: () => i,
                        isPropagationStopped: () => a,
                        persist: () => {},
                        preventDefault: () => {
                            i = !0, t.preventDefault()
                        },
                        stopPropagation: () => {
                            a = !0, t.stopPropagation()
                        }
                    })
                }
                i ? .current && i.current(e)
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
    let y = (0, n.forwardRef)(({
        src: e,
        srcSet: t,
        sizes: r,
        height: i,
        width: a,
        decoding: s,
        className: l,
        style: d,
        fetchPriority: c,
        placeholder: u,
        loading: p,
        unoptimized: f,
        fill: g,
        onLoadRef: y,
        onLoadingCompleteRef: v,
        setBlurComplete: x,
        setShowAltText: w,
        sizesInput: k,
        onLoad: C,
        onError: j,
        ...S
    }, P) => {
        let M = (0, n.useCallback)(e => {
                e && (j && (e.src = e.src), e.complete && h(e, u, y, v, x, f, k))
            }, [e, u, y, v, x, j, f, k]),
            E = (0, m.useMergedRef)(P, M);
        return (0, o.jsx)("img", { ...S,
            ...b(c),
            loading: p,
            width: a,
            height: i,
            decoding: s,
            "data-nimg": g ? "fill" : "1",
            className: l,
            style: d,
            sizes: r,
            srcSet: t,
            src: e,
            ref: E,
            onLoad: e => {
                h(e.currentTarget, u, y, v, x, f, k)
            },
            onError: e => {
                w(!0), "empty" !== u && x(!0), j && j(e)
            }
        })
    });

    function v({
        isAppRouter: e,
        imgAttributes: t
    }) {
        let r = {
            as: "image",
            imageSrcSet: t.srcSet,
            imageSizes: t.sizes,
            crossOrigin: t.crossOrigin,
            referrerPolicy: t.referrerPolicy,
            ...b(t.fetchPriority)
        };
        return e && s.default.preload ? (s.default.preload(t.src, r), null) : (0, o.jsx)(l.default, {
            children: (0, o.jsx)("link", {
                rel: "preload",
                href: t.srcSet ? void 0 : t.src,
                ...r
            }, "__nimg-" + t.src + t.srcSet + t.sizes)
        })
    }
    let x = (0, n.forwardRef)((e, t) => {
        let r = (0, n.useContext)(p.RouterContext),
            i = (0, n.useContext)(u.ImageConfigContext),
            a = (0, n.useMemo)(() => {
                let e = g || i || c.imageConfigDefault,
                    t = [...e.deviceSizes, ...e.imageSizes].sort((e, t) => e - t),
                    r = e.deviceSizes.sort((e, t) => e - t),
                    a = e.qualities ? .sort((e, t) => e - t);
                return { ...e,
                    allSizes: t,
                    deviceSizes: r,
                    qualities: a,
                    localPatterns: "u" < typeof window ? i ? .localPatterns : e.localPatterns
                }
            }, [i]),
            {
                onLoad: s,
                onLoadingComplete: l
            } = e,
            m = (0, n.useRef)(s);
        (0, n.useEffect)(() => {
            m.current = s
        }, [s]);
        let h = (0, n.useRef)(l);
        (0, n.useEffect)(() => {
            h.current = l
        }, [l]);
        let [b, x] = (0, n.useState)(!1), [w, k] = (0, n.useState)(!1), {
            props: C,
            meta: j
        } = (0, d.getImgProps)(e, {
            defaultLoader: f.default,
            imgConf: a,
            blurComplete: b,
            showAltText: w
        });
        return (0, o.jsxs)(o.Fragment, {
            children: [(0, o.jsx)(y, { ...C,
                unoptimized: j.unoptimized,
                placeholder: j.placeholder,
                fill: j.fill,
                onLoadRef: m,
                onLoadingCompleteRef: h,
                setBlurComplete: x,
                setShowAltText: k,
                sizesInput: e.sizes,
                ref: t
            }), j.preload ? (0, o.jsx)(v, {
                isAppRouter: !r,
                imgAttributes: C
            }) : null]
        })
    });
    ("function" == typeof r.default || "object" == typeof r.default && null !== r.default) && void 0 === r.default.__esModule && (Object.defineProperty(r.default, "__esModule", {
        value: !0
    }), Object.assign(r.default, r), t.exports = r.default)
}, 61214, (e, t, r) => {
    "use strict";
    Object.defineProperty(r, "__esModule", {
        value: !0
    });
    var i = {
        default: function() {
            return c
        },
        getImageProps: function() {
            return d
        }
    };
    for (var a in i) Object.defineProperty(r, a, {
        enumerable: !0,
        get: i[a]
    });
    let o = e.r(81258),
        n = e.r(93504),
        s = e.r(2642),
        l = o._(e.r(56395));

    function d(e) {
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
        for (let [e, r] of Object.entries(t)) void 0 === r && delete t[e];
        return {
            props: t
        }
    }
    let c = s.Image
}, 30673, (e, t, r) => {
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
        r = {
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
        i = Object.values(r),
        a = new Set(["work"]);

    function o(e) {
        return r[e]
    }

    function n(e, i) {
        return r[e] ? ? {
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
    e.s(["AGENTS", 0, r, "AGENT_LIST", 0, i, "HIDDEN_AGENT_IDS", 0, a, "getAgent", () => o, "getAgentOrFallback", () => n], 77273)
}, 72200, e => {
    "use strict";
    let t = (0, e.i(98631).default)("chevron-down", [
        ["path", {
            d: "m6 9 6 6 6-6",
            key: "qrunsl"
        }]
    ]);
    e.s(["ChevronDown", () => t], 72200)
}, 22230, e => {
    "use strict";
    let t = (0, e.i(98631).default)("chevron-up", [
        ["path", {
            d: "m18 15-6-6-6 6",
            key: "153udz"
        }]
    ]);
    e.s(["ChevronUp", () => t], 22230)
}, 54267, e => {
    "use strict";
    let t = (0, e.i(98631).default)("check", [
        ["path", {
            d: "M20 6 9 17l-5-5",
            key: "1gmf2c"
        }]
    ]);
    e.s(["Check", () => t], 54267)
}, 53668, e => {
    "use strict";
    let t = (0, e.i(98631).default)("circle-x", [
        ["circle", {
            cx: "12",
            cy: "12",
            r: "10",
            key: "1mglay"
        }],
        ["path", {
            d: "m15 9-6 6",
            key: "1uzhvr"
        }],
        ["path", {
            d: "m9 9 6 6",
            key: "z0biqf"
        }]
    ]);
    e.s(["XCircle", () => t], 53668)
}, 24392, e => {
    "use strict";
    let t = (0, e.i(98631).default)("activity", [
        ["path", {
            d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
            key: "169zse"
        }]
    ]);
    e.s(["Activity", () => t], 24392)
}, 53154, e => {
    "use strict";
    let t = (0, e.i(98631).default)("arrow-left", [
        ["path", {
            d: "m12 19-7-7 7-7",
            key: "1l729n"
        }],
        ["path", {
            d: "M19 12H5",
            key: "x3x0zl"
        }]
    ]);
    e.s(["ArrowLeft", () => t], 53154)
}, 91133, (e, t, r) => {
    t.exports = e.r(49968)
}, 24136, e => {
    "use strict";
    var t = e.i(80630),
        r = e.i(20755);

    function i() {
        let [e, i] = (0, t.useState)(null), [a, o] = (0, t.useState)(!0), [n, s] = (0, t.useState)(!1), [l, d] = (0, t.useState)(!1);
        (0, t.useEffect)(() => {
            if (!r.isSupabaseConfigured) {
                o(!1), d(!0);
                return
            }
            let e = (0, r.createClient)();
            if (!e) {
                o(!1), d(!0);
                return
            }
            let t = () => {
                d(!1), fetch("/api/auth/me").then(e => e.ok ? e.json() : null).then(e => {
                    e && "boolean" == typeof e.isAdmin ? s(e.isAdmin) : s(!1)
                }).catch(e => {
                    console.error("useAuth: admin check failed:", e), s(!1)
                }).finally(() => {
                    d(!0)
                })
            };
            e.auth.getUser().then(({
                data: {
                    user: e
                }
            }) => {
                i(e), o(!1)
            }), t();
            let {
                data: {
                    subscription: a
                }
            } = e.auth.onAuthStateChange((e, r) => {
                i(r ? .user ? ? null), t()
            });
            return () => a.unsubscribe()
        }, []);
        let c = (0, t.useCallback)(async () => {
                let e = (0, r.createClient)();
                if (!e) return {
                    error: Error("Supabase not configured")
                };
                let {
                    error: t
                } = await e.auth.signInWithOAuth({
                    provider: "google",
                    options: {
                        redirectTo: `${window.location.origin}/auth/callback?next=${window.location.pathname}`
                    }
                });
                return {
                    error: t
                }
            }, []),
            u = (0, t.useCallback)(async e => {
                let t = (0, r.createClient)();
                if (!t) return {
                    error: Error("Supabase not configured")
                };
                let {
                    error: i
                } = await t.auth.signInWithOtp({
                    email: e,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback?next=${window.location.pathname}`
                    }
                });
                return {
                    error: i
                }
            }, []),
            p = (0, t.useCallback)(async (e, t) => {
                let i = (0, r.createClient)();
                if (!i) return {
                    error: Error("Supabase not configured")
                };
                let {
                    error: a
                } = await i.auth.signInWithPassword({
                    email: e,
                    password: t
                });
                return {
                    error: a
                }
            }, []);
        return {
            user: e,
            loading: a,
            isAdmin: n,
            adminChecked: l,
            signInWithGoogle: c,
            signInWithEmail: u,
            signInWithPassword: p,
            signUpWithPassword: (0, t.useCallback)(async (e, t) => {
                let i = (0, r.createClient)();
                if (!i) return {
                    error: Error("Supabase not configured")
                };
                let {
                    error: a
                } = await i.auth.signUp({
                    email: e,
                    password: t,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback?next=${window.location.pathname}`
                    }
                });
                return {
                    error: a
                }
            }, []),
            signOut: (0, t.useCallback)(async () => {
                let e = (0, r.createClient)();
                e && (await e.auth.signOut(), i(null), s(!1))
            }, []),
            isSupabaseConfigured: r.isSupabaseConfigured
        }
    }
    e.s(["useAuth", () => i])
}, 64200, e => {
    "use strict";
    var t = e.i(11075),
        r = e.i(52897);

    function i({
        className: e
    }) {
        return (0, t.jsx)("div", {
            className: (0, r.cn)("animate-pulse bg-ink/10 rounded", e),
            "aria-hidden": "true"
        })
    }
    e.s(["Skeleton", () => i])
}, 76596, e => {
    "use strict";
    var t = e.i(80630);
    let r = (0, t.createContext)(null),
        i = {
            didCatch: !1,
            error: null
        };
    class a extends t.Component {
        constructor(e) {
            super(e), this.resetErrorBoundary = this.resetErrorBoundary.bind(this), this.state = i
        }
        static getDerivedStateFromError(e) {
            return {
                didCatch: !0,
                error: e
            }
        }
        resetErrorBoundary(...e) {
            let {
                error: t
            } = this.state;
            null !== t && (this.props.onReset ? .({
                args: e,
                reason: "imperative-api"
            }), this.setState(i))
        }
        componentDidCatch(e, t) {
            this.props.onError ? .(e, t)
        }
        componentDidUpdate(e, t) {
            let {
                didCatch: r
            } = this.state, {
                resetKeys: a
            } = this.props;
            r && null !== t.error && function(e = [], t = []) {
                return e.length !== t.length || e.some((e, r) => !Object.is(e, t[r]))
            }(e.resetKeys, a) && (this.props.onReset ? .({
                next: a,
                prev: e.resetKeys,
                reason: "keys"
            }), this.setState(i))
        }
        render() {
            let {
                children: e,
                fallbackRender: i,
                FallbackComponent: a,
                fallback: o
            } = this.props, {
                didCatch: n,
                error: s
            } = this.state, l = e;
            if (n) {
                let e = {
                    error: s,
                    resetErrorBoundary: this.resetErrorBoundary
                };
                if ("function" == typeof i) l = i(e);
                else if (a) l = (0, t.createElement)(a, e);
                else if (void 0 !== o) l = o;
                else throw s
            }
            return (0, t.createElement)(r.Provider, {
                value: {
                    didCatch: n,
                    error: s,
                    resetErrorBoundary: this.resetErrorBoundary
                }
            }, l)
        }
    }
    e.s(["ErrorBoundary", () => a])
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
        r = e.i(27894),
        i = e.i(53879),
        a = e.i(70435),
        o = e.i(80630),
        n = e.i(59878);
    let s = {
        some: 0,
        all: 1
    };

    function l(e, {
        root: t,
        margin: r,
        amount: i,
        once: a = !1,
        initial: d = !1
    } = {}) {
        let [c, u] = (0, o.useState)(d);
        return (0, o.useEffect)(() => {
            if (!e.current || a && c) return;
            let o = {
                root: t && t.current || void 0,
                margin: r,
                amount: i
            };
            return function(e, t, {
                root: r,
                margin: i,
                amount: a = "some"
            } = {}) {
                let o = (0, n.resolveElements)(e),
                    l = new WeakMap,
                    d = new IntersectionObserver(e => {
                        e.forEach(e => {
                            let r = l.get(e.target);
                            if (!!r !== e.isIntersecting)
                                if (e.isIntersecting) {
                                    let r = t(e.target, e);
                                    "function" == typeof r ? l.set(e.target, r) : d.unobserve(e.target)
                                } else "function" == typeof r && (r(e), l.delete(e.target))
                        })
                    }, {
                        root: r,
                        rootMargin: i,
                        threshold: "number" == typeof a ? a : s[a]
                    });
                return o.forEach(e => d.observe(e)), () => d.disconnect()
            }(e.current, () => (u(!0), a ? void 0 : () => u(!1)), o)
        }, [t, e, r, a, i]), c
    }
    var d = e.i(83690),
        c = e.i(69552),
        u = e.i(4008),
        p = e.i(61980);
    let f = {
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
            icon: u.Hammer,
            label: "Building",
            subLabel: "In development"
        },
        shipped: {
            color: "#ff4d4d",
            fillColor: "#fca5a5",
            icon: p.Rocket,
            label: "Shipped",
            subLabel: "Live products"
        }
    };

    function m({
        value: e,
        delay: r = 0
    }) {
        let [i, a] = (0, o.useState)(0), n = (0, o.useRef)(null), s = l(n, {
            once: !0
        });
        return (0, o.useEffect)(() => {
            if (!s) return;
            let t = setTimeout(() => {
                let t = performance.now(),
                    r = i => {
                        let o = Math.min((i - t) / 1500, 1);
                        a(Math.round((1 - Math.pow(1 - o, 3)) * e)), o < 1 && requestAnimationFrame(r)
                    };
                requestAnimationFrame(r)
            }, r);
            return () => clearTimeout(t)
        }, [e, r, s]), (0, t.jsx)("span", {
            ref: n,
            children: i
        })
    }

    function g({
        delay: e,
        duration: r,
        pathId: i
    }) {
        return (0, t.jsx)(a.m.path, {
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
                duration: r,
                delay: e,
                repeat: 1 / 0,
                ease: "linear",
                rotate: {
                    duration: r / 2,
                    repeat: 1 / 0,
                    repeatType: "reverse"
                }
            },
            style: {
                offsetPath: `url(#${i})`
            }
        })
    }

    function h({
        counts: e
    }) {
        let n = (0, o.useRef)(null),
            s = l(n, {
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
            u = c.map(e => 24 + 46 * Math.sqrt(e.count / d)),
            p = (0, o.useMemo)(() => {
                let e = [{
                        x: 0,
                        h: u[0]
                    }, {
                        x: 175,
                        h: .7 * u[0] + .3 * u[1]
                    }, {
                        x: 350,
                        h: .5 * u[1] + .5 * u[2]
                    }, {
                        x: 525,
                        h: .5 * u[2] + .5 * u[3]
                    }, {
                        x: 700,
                        h: u[3]
                    }],
                    t = e.map((t, r) => {
                        if (0 === r) return `M ${t.x},${50-t.h/2}`;
                        let i = e[r - 1],
                            a = (i.x + t.x) / 2;
                        return `C ${a},${50-i.h/2} ${a},${50-t.h/2} ${t.x},${50-t.h/2}`
                    }).join(" "),
                    r = [...e].reverse().map((t, r) => {
                        if (0 === r) return `L ${t.x},${50+t.h/2}`;
                        let i = [...e].reverse()[r - 1],
                            a = (i.x + t.x) / 2;
                        return `C ${a},${50+i.h/2} ${a},${50+t.h/2} ${t.x},${50+t.h/2}`
                    }).join(" ");
                return `${t} ${r} Z`
            }, [u]),
            h = (0, o.useMemo)(() => Array.from({
                length: 8
            }, (e, t) => ({
                id: t,
                delay: .8 * t,
                duration: 6 + 47 * t % 100 / 100 * 2
            })), []);
        return (0, t.jsx)(r.LazyMotion, {
            features: i.domAnimation,
            children: (0, t.jsxs)("div", {
                ref: n,
                className: "w-full",
                children: [(0, t.jsx)("div", {
                    className: "grid grid-cols-4 gap-2 md:gap-4 mb-4",
                    children: c.map((e, r) => {
                        let i = f[e.key],
                            o = i.icon;
                        return (0, t.jsxs)(a.m.div, {
                            className: "flex flex-col items-center text-center group cursor-default",
                            initial: {
                                opacity: 0,
                                y: -20
                            },
                            animate: s ? {
                                opacity: 1,
                                y: 0
                            } : {},
                            transition: {
                                delay: .2 + .1 * r
                            },
                            children: [(0, t.jsx)(a.m.div, {
                                className: "w-11 h-11 md:w-12 md:h-12 rounded-xl border-2 border-ink flex items-center justify-center mb-2 bg-paper shadow-hard-sm",
                                whileHover: {
                                    scale: 1.1,
                                    rotate: 5,
                                    backgroundColor: i.fillColor
                                },
                                transition: {
                                    type: "spring",
                                    stiffness: 400
                                },
                                children: (0, t.jsx)(o, {
                                    size: 22,
                                    className: "text-ink"
                                })
                            }), (0, t.jsx)(a.m.div, {
                                className: "font-heading text-2xl md:text-3xl font-black text-ink leading-none",
                                initial: {
                                    scale: 0
                                },
                                animate: s ? {
                                    scale: 1
                                } : {},
                                transition: {
                                    delay: .4 + .1 * r,
                                    type: "spring",
                                    bounce: .4
                                },
                                children: (0, t.jsx)(m, {
                                    value: e.count,
                                    delay: 500 + 100 * r
                                })
                            }), (0, t.jsx)("div", {
                                className: "text-[10px] md:text-xs font-bold uppercase tracking-wider mt-1 text-ink/70 group-hover:text-ink transition-colors",
                                children: i.label
                            }), (0, t.jsx)("div", {
                                className: "text-[9px] md:text-[10px] text-ink/40 hidden sm:block",
                                children: i.subLabel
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
                                    stopColor: f.watching.fillColor
                                }), (0, t.jsx)("stop", {
                                    offset: "35%",
                                    stopColor: f.validating.fillColor
                                }), (0, t.jsx)("stop", {
                                    offset: "70%",
                                    stopColor: f.building.fillColor
                                }), (0, t.jsx)("stop", {
                                    offset: "100%",
                                    stopColor: f.shipped.fillColor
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
                        }), [0, 1, 2, 3].map(e => (0, t.jsx)(a.m.line, {
                            x1: 175 * e + 87.5,
                            y1: -20,
                            x2: 175 * e + 87.5,
                            y2: 95,
                            stroke: Object.values(f)[e].color,
                            strokeWidth: "1.5",
                            strokeDasharray: "4 6",
                            strokeLinecap: "round",
                            opacity: "0.3",
                            initial: {
                                pathLength: 0,
                                opacity: 0
                            },
                            animate: s ? {
                                pathLength: 1,
                                opacity: .3
                            } : {},
                            transition: {
                                delay: .8 + .1 * e,
                                duration: .8
                            }
                        }, `guide-${e}`)), (0, t.jsx)(a.m.path, {
                            d: p,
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
                            animate: s ? {
                                opacity: .9,
                                scaleX: 1,
                                x: 0
                            } : {},
                            transition: {
                                duration: 1.2,
                                ease: "easeOut"
                            }
                        }), (0, t.jsx)(a.m.path, {
                            d: p,
                            fill: "none",
                            stroke: "#2d2d2d",
                            strokeWidth: "2.5",
                            filter: "url(#pencil-stroke)",
                            opacity: "0.8",
                            initial: {
                                pathLength: 0
                            },
                            animate: s ? {
                                pathLength: 1
                            } : {},
                            transition: {
                                duration: 1.5,
                                ease: "easeInOut"
                            }
                        }), s && h.map(e => (0, t.jsx)(g, {
                            delay: e.delay + .8,
                            duration: e.duration,
                            pathId: "flowPath"
                        }, e.id))]
                    }), (0, t.jsxs)(a.m.div, {
                        className: "text-center mt-2 flex items-center justify-center gap-2 text-ink/30",
                        initial: {
                            opacity: 0
                        },
                        animate: s ? {
                            opacity: 1
                        } : {},
                        transition: {
                            delay: 1.2
                        },
                        children: [(0, t.jsx)("span", {
                            className: "text-[10px] md:text-xs font-body",
                            children: "Ideas flow from left to right"
                        }), (0, t.jsx)(a.m.span, {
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
    e.s(["FlowRiver", () => h], 65993)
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
}, 34780, e => {
    "use strict";
    var t = e.i(55616),
        r = e.i(29138),
        i = e.i(74311),
        a = e.i(89599),
        o = e.i(6273),
        n = e.i(10666);
    let s = { ...i.animations,
            ...o.gestureAnimations,
            ...a.drag,
            ...n.layout
        },
        l = (0, r.createMotionProxy)(s, t.createDomVisualElement);
    e.s(["motion", () => l], 34780)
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
}, 69552, 4008, e => {
    "use strict";
    var t = e.i(98631);
    let r = (0, t.default)("flask-conical", [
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
    e.s(["FlaskConical", () => r], 69552);
    let i = (0, t.default)("hammer", [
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
    e.s(["Hammer", () => i], 4008)
}, 73812, e => {
    "use strict";
    let t = {
            Watching: 20,
            Validating: 40,
            Building: 60,
            Shipped: 100,
            Dropped: 0
        },
        r = [{
            key: "prototype",
            label: "Prototype Complete",
            bonus: 5
        }, {
            key: "core_dev",
            label: "Core Features",
            bonus: 10
        }, {
            key: "beta",
            label: "Beta Testing",
            bonus: 15
        }, {
            key: "launch_ready",
            label: "Launch Ready",
            bonus: 10
        }];

    function i(e, i) {
        let a = t[e] ? ? 0;
        return "Building" === e && i && 0 !== i.length ? Math.min(a + r.reduce((e, t) => i.includes(t.key) ? e + t.bonus : e, 0), 100) : a
    }

    function a(e) {
        switch (e) {
            case "Shipped":
                return "bg-emerald-400";
            case "Building":
                return "bg-blue-400";
            case "Validating":
                return "bg-amber-400";
            case "Watching":
            default:
                return "bg-stone-300";
            case "Dropped":
                return "bg-rose-300"
        }
    }
    e.s(["MILESTONES", 0, r, "calculateProgress", () => i, "getProgressColor", () => a])
}, 17060, e => {
    "use strict";
    let t = ["positioning", "wedge", "whyNotCrowded", "pricingMoment", "first10PaidUsers", "designLanguage", "pageStructure", "coreFeatures", "mainFlow", "validationActions"],
        r = {
            positioning: "Product Positioning",
            wedge: "Wedge",
            whyNotCrowded: "Why Not Crowded",
            pricingMoment: "Pricing Moment",
            first10PaidUsers: "First 10 Paid Users",
            designLanguage: "Design Language",
            pageStructure: "Page Structure",
            coreFeatures: "Core Features",
            mainFlow: "Main Flow",
            validationActions: "Validation Actions"
        };

    function i({
        prompt: e,
        solutionName: i
    }) {
        let a = String(i ? ? "").trim() || "Product",
            o = [];
        for (let i of t) {
            let t = function(e) {
                if ("string" == typeof e) {
                    let t = e.trim();
                    return t.length > 0 ? t : ""
                }
                if (Array.isArray(e)) {
                    let t = e.filter(e => "string" == typeof e).map(e => e.trim()).filter(Boolean);
                    return 0 === t.length ? "" : t.join("\n")
                }
                return ""
            }(e[i]);
            if (!t) continue;
            let a = r[i] ? ? i;
            o.push(`## ${a}

${t}`)
        }
        let n = o.join("\n\n---\n\n");
        return `# ${a} - Product Prompt

${n}`
    }
    e.s(["PROMPT_PACK_SECTION_ORDER", 0, t, "PROMPT_PACK_SECTION_TITLE", 0, r, "formatPromptPackText", () => i])
}, 33870, e => {
    "use strict";
    e.s(["HOTSPOT_STATUS_CONFIG", 0, {
        Shipped: {
            badge: {
                color: "text-emerald-950",
                bg: "bg-emerald-400",
                borderColor: "border-emerald-950",
                displayName: "Shipped"
            },
            select: {
                color: "text-emerald-900",
                bg: "bg-emerald-300"
            }
        },
        Building: {
            badge: {
                color: "text-blue-950",
                bg: "bg-blue-400",
                borderColor: "border-blue-950",
                displayName: "Building"
            },
            select: {
                color: "text-blue-900",
                bg: "bg-blue-300"
            }
        },
        Validating: {
            badge: {
                color: "text-amber-950",
                bg: "bg-amber-400",
                borderColor: "border-amber-950",
                displayName: "Validating"
            },
            select: {
                color: "text-amber-900",
                bg: "bg-amber-300"
            }
        },
        Watching: {
            badge: {
                color: "text-stone-950",
                bg: "bg-stone-300",
                borderColor: "border-stone-950",
                displayName: "Watching"
            },
            select: {
                color: "text-stone-600",
                bg: "bg-stone-200"
            }
        },
        Dropped: {
            badge: {
                color: "text-rose-950",
                bg: "bg-rose-400",
                borderColor: "border-rose-950",
                displayName: "Dropped"
            },
            select: {
                color: "text-rose-900",
                bg: "bg-rose-300"
            }
        }
    }, "HOTSPOT_STATUS_ORDER", 0, ["Shipped", "Building", "Validating", "Watching", "Dropped"]])
}, 8787, 16859, e => {
    "use strict";
    var t = e.i(11075),
        r = e.i(12780),
        i = e.i(13862),
        a = e.i(61980),
        o = e.i(31016),
        n = e.i(53668),
        s = e.i(52897),
        l = e.i(33870);
    let d = {
        Watching: (0, t.jsx)(r.Radar, {
            size: 12
        }),
        Validating: (0, t.jsx)(i.Clock, {
            size: 12
        }),
        Building: (0, t.jsx)(a.Rocket, {
            size: 12
        }),
        Shipped: (0, t.jsx)(o.CheckCircle, {
            size: 12
        }),
        Dropped: (0, t.jsx)(n.XCircle, {
            size: 12
        })
    };

    function c({
        status: e,
        className: r
    }) {
        let i = l.HOTSPOT_STATUS_CONFIG[e].badge;
        return (0, t.jsxs)("span", {
            className: (0, s.cn)("px-2 py-1 text-xs font-bold rounded-full flex items-center gap-1.5 border-2 w-fit shadow-sm", i.bg, i.color, i.borderColor, r),
            children: [d[e], i.displayName]
        })
    }
    e.s(["StatusBadge", () => c], 8787);
    var u = e.i(80630),
        p = e.i(30673);
    let f = (0, e.i(98631).default)("search", [
        ["path", {
            d: "m21 21-4.34-4.34",
            key: "14j7rj"
        }],
        ["circle", {
            cx: "11",
            cy: "11",
            r: "8",
            key: "4ej97u"
        }]
    ]);
    var m = e.i(69552),
        g = e.i(4008);
    let h = {
        Watching: {
            icon: f,
            label: "Exploring...",
            gradient: "from-stone-200 to-stone-300"
        },
        Validating: {
            icon: m.FlaskConical,
            label: "Validating...",
            gradient: "from-amber-100 to-amber-200"
        },
        Building: {
            icon: g.Hammer,
            label: "In Development",
            gradient: "from-blue-100 to-blue-200"
        },
        Shipped: {
            icon: a.Rocket,
            label: "Preview Soon",
            gradient: "from-emerald-100 to-emerald-200"
        },
        Dropped: {
            icon: n.XCircle,
            label: "Discontinued",
            gradient: "from-rose-100 to-rose-200"
        }
    };

    function b({
        status: e
    }) {
        let r = h[e],
            i = r.icon;
        return (0, t.jsxs)("div", {
            className: `w-full h-full bg-gradient-to-br ${r.gradient} flex flex-col items-center justify-center gap-2`,
            children: [(0, t.jsx)("div", {
                className: "p-3 bg-white/50 rounded-full border border-ink/10",
                children: (0, t.jsx)(i, {
                    size: 24,
                    className: "text-ink/60",
                    strokeWidth: 2
                })
            }), (0, t.jsx)("span", {
                className: "text-xs font-body font-bold text-ink/50 uppercase tracking-wider",
                children: r.label
            })]
        })
    }

    function y({
        screenshotUrl: e,
        status: r,
        solutionName: i,
        hoverOverlay: a
    }) {
        let [o, n] = (0, u.useState)(!1), l = !e || o;
        return (0, t.jsxs)("div", {
            className: "relative w-full aspect-[16/10] overflow-hidden border-2 border-ink bg-muted group-hover:shadow-md transition-shadow",
            style: {
                borderRadius: (0, s.getRandomWobble)(`screenshot-${i}`)
            },
            children: [(0, t.jsxs)("div", {
                className: "absolute top-3 left-3 z-10 flex gap-1.5",
                children: [(0, t.jsx)("div", {
                    className: "w-2.5 h-2.5 rounded-full bg-[#ff5f57] border border-[#e0443e]"
                }), (0, t.jsx)("div", {
                    className: "w-2.5 h-2.5 rounded-full bg-[#febc2e] border border-[#d89e24]"
                }), (0, t.jsx)("div", {
                    className: "w-2.5 h-2.5 rounded-full bg-[#28c840] border border-[#1aab29]"
                })]
            }), l ? (0, t.jsx)(b, {
                status: r
            }) : (0, t.jsx)(p.default, {
                src: e,
                alt: `${i} preview`,
                fill: !0,
                className: "object-cover object-top",
                sizes: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
                loading: "lazy",
                onError: () => n(!0)
            }), a]
        })
    }
    e.s(["ScreenshotPreview", () => y], 16859)
}, 10307, e => {
    "use strict";
    let t = (0, e.i(98631).default)("copy", [
        ["rect", {
            width: "14",
            height: "14",
            x: "8",
            y: "8",
            rx: "2",
            ry: "2",
            key: "17jyea"
        }],
        ["path", {
            d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
            key: "zix9uf"
        }]
    ]);
    e.s(["Copy", () => t], 10307)
}, 25923, e => {
    "use strict";
    let t = (0, e.i(98631).default)("heart", [
        ["path", {
            d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
            key: "mvr1a0"
        }]
    ]);
    e.s(["Heart", () => t], 25923)
}, 5479, 33029, e => {
    "use strict";

    function t(e) {
        let t = e.trim();
        if (!t) return null;
        let r = t.match(/^https?:\/\/([^/?#]+)([^?#]*)/i);
        return r ? {
            hostname: r[1].replace(/:\d+$/, "").replace(/^www\./, "").toLowerCase(),
            pathname: r[2] && r[2].length > 0 ? r[2] : "/"
        } : null
    }

    function r(e, r) {
        let i = t(e),
            a = e.trim();
        if (!i) {
            let e = a.slice(0, 60);
            return e + (a.length > e.length ? "..." : "")
        }
        let o = r ? .maxPathChars ? ? 30,
            n = "/" === i.pathname ? "" : i.pathname,
            s = n.length > o ? n.slice(0, o) + "..." : n;
        return i.hostname + s
    }
    e.s(["formatHttpUrlDisplay", () => r, "parseHttpUrl", () => t], 33029);
    let i = {
        "news.ycombinator.com": "HN",
        "github.com": "GitHub",
        "producthunt.com": "PH",
        "huggingface.co": "HF",
        "reddit.com": "Reddit",
        "twitter.com": "X",
        "x.com": "X",
        "arxiv.org": "arXiv",
        "indiehackers.com": "IH"
    };

    function a(e) {
        let r = t(e);
        if (!r) return null;
        for (let [e, t] of Object.entries(i))
            if (r.hostname === e || r.hostname.endsWith(`.${e}`)) return t;
        return null
    }
    e.s(["getSourceLabel", () => a], 5479)
}, 10936, e => {
    e.v(t => Promise.all(["static/chunks/7801fe0ca459ad60.js"].map(t => e.l(t))).then(() => t(73621)))
}, 90015, e => {
    e.v(e => Promise.resolve().then(() => e(20755)))
}, 85270, e => {
    e.v(t => Promise.all(["static/chunks/ba7c36b18d309f72.js"].map(t => e.l(t))).then(() => t(13878)))
}]);