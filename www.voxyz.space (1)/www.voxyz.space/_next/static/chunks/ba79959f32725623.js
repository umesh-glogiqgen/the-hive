(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push(["object" == typeof document ? document.currentScript : void 0, 79278, e => {
    "use strict";
    let t = (0, e.i(98631).default)("loader-circle", [
        ["path", {
            d: "M21 12a9 9 0 1 1-6.219-8.56",
            key: "13zald"
        }]
    ]);
    e.s(["Loader2", () => t], 79278)
}, 98227, e => {
    "use strict";
    let t = (0, e.i(98631).default)("lock", [
        ["rect", {
            width: "18",
            height: "11",
            x: "3",
            y: "11",
            rx: "2",
            ry: "2",
            key: "1w4ew1"
        }],
        ["path", {
            d: "M7 11V7a5 5 0 0 1 10 0v4",
            key: "fwvmzm"
        }]
    ]);
    e.s(["Lock", () => t], 98227)
}, 54646, e => {
    "use strict";
    var t = e.i(11075),
        i = e.i(80630),
        n = e.i(71840),
        s = e.i(70435),
        a = e.i(83690);
    let o = (0, e.i(98631).default)("eye-off", [
        ["path", {
            d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
            key: "ct8e1f"
        }],
        ["path", {
            d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
            key: "151rxh"
        }],
        ["path", {
            d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
            key: "13bj9a"
        }],
        ["path", {
            d: "m2 2 20 20",
            key: "1ooewy"
        }]
    ]);
    var l = e.i(79278),
        r = e.i(98227),
        c = e.i(31305),
        d = e.i(28781),
        u = e.i(52897),
        x = e.i(20755);
    let b = {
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
        m = {
            hidden: {
                opacity: 0,
                y: 30,
                scale: .95,
                rotate: -1
            },
            visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: 0
            },
            exit: {
                opacity: 0,
                y: 20,
                scale: .95,
                rotate: 1
            }
        };

    function p({
        open: e,
        onClose: p,
        onAuthed: h
    }) {
        let [g, f] = (0, i.useState)("password"), [y, k] = (0, i.useState)("signin"), [j, v] = (0, i.useState)(""), [w, N] = (0, i.useState)(""), [C, S] = (0, i.useState)(!1), [z, M] = (0, i.useState)(!1), [L, A] = (0, i.useState)(!1), [P, T] = (0, i.useState)(null), $ = () => {
            v(""), N(""), M(!1), T(null), S(!1)
        }, B = async () => {
            if (A(!0), T(null), !x.isSupabaseConfigured) {
                A(!1), T("Supabase not configured");
                return
            }
            let e = (0, x.createClient)();
            if (!e) {
                A(!1), T("Supabase not configured");
                return
            }
            let {
                error: t
            } = await e.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/auth/callback?next=${window.location.pathname}`
                }
            });
            (A(!1), t) ? T(t.message): p()
        }, I = async e => {
            if (e.preventDefault(), !j) return;
            if (A(!0), T(null), !x.isSupabaseConfigured) {
                A(!1), T("Supabase not configured");
                return
            }
            let t = (0, x.createClient)();
            if (!t) {
                A(!1), T("Supabase not configured");
                return
            }
            let {
                error: i
            } = await t.auth.signInWithOtp({
                email: j,
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback?next=${window.location.pathname}`
                }
            });
            A(!1), i ? T(i.message) : M(!0)
        }, W = async e => {
            if (e.preventDefault(), !j || !w) return;
            if (A(!0), T(null), !x.isSupabaseConfigured) {
                A(!1), T("Supabase not configured");
                return
            }
            let t = (0, x.createClient)();
            if (!t) {
                A(!1), T("Supabase not configured");
                return
            }
            let {
                error: i
            } = "signin" === y ? await t.auth.signInWithPassword({
                email: j,
                password: w
            }) : await t.auth.signUp({
                email: j,
                password: w,
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback?next=${window.location.pathname}`
                }
            });
            (A(!1), i) ? T(i.message): "signup" === y ? M(!0) : (h ? .(), p(), $())
        };
        return (0, t.jsx)(n.AnimatePresence, {
            children: e && (0, t.jsx)(s.m.div, {
                className: "fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm",
                onClick: p,
                variants: b,
                initial: "hidden",
                animate: "visible",
                exit: "exit",
                transition: {
                    duration: .2
                },
                children: (0, t.jsxs)(s.m.div, {
                    className: "bg-white border-2 border-ink shadow-[8px_8px_0px_0px_#2d2d2d] rounded-xl p-8 w-full max-w-md relative",
                    onClick: e => e.stopPropagation(),
                    variants: m,
                    initial: "hidden",
                    animate: "visible",
                    exit: "exit",
                    transition: {
                        type: "spring",
                        bounce: .3,
                        duration: .4
                    },
                    children: [(0, t.jsx)("button", {
                        onClick: p,
                        className: "absolute top-4 right-4 text-ink/40 hover:text-ink transition-colors",
                        children: (0, t.jsx)(d.X, {
                            size: 20
                        })
                    }), (0, t.jsxs)("div", {
                        className: "text-center mb-6",
                        children: [(0, t.jsx)("h3", {
                            className: "font-heading text-2xl font-black text-ink mb-2",
                            children: "Welcome Back"
                        }), (0, t.jsx)("p", {
                            className: "font-body text-sm text-ink/60",
                            children: "Sign in to access your account"
                        })]
                    }), z ? (0, t.jsxs)("div", {
                        className: "text-center py-4",
                        children: [(0, t.jsx)(c.Mail, {
                            size: 32,
                            className: "mx-auto mb-2 text-accent"
                        }), (0, t.jsx)("p", {
                            className: "font-body font-bold text-ink",
                            children: "Check your email!"
                        }), (0, t.jsx)("p", {
                            className: "font-body text-sm text-ink/60 mt-1",
                            children: "signup" === y ? "Confirm your email to complete signup" : `We sent a magic link to ${j}`
                        }), (0, t.jsx)("button", {
                            onClick: () => {
                                $(), p()
                            },
                            className: "mt-3 text-sm text-ink/50 hover:text-accent",
                            children: "Close"
                        })]
                    }) : (0, t.jsxs)(t.Fragment, {
                        children: [(0, t.jsxs)("button", {
                            onClick: B,
                            className: "w-full flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-ink rounded-lg font-body font-bold hover:bg-ink/5 transition-colors mb-3",
                            disabled: L,
                            children: [(0, t.jsxs)("svg", {
                                className: "w-5 h-5",
                                viewBox: "0 0 24 24",
                                children: [(0, t.jsx)("path", {
                                    fill: "#4285F4",
                                    d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                }), (0, t.jsx)("path", {
                                    fill: "#34A853",
                                    d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                }), (0, t.jsx)("path", {
                                    fill: "#FBBC05",
                                    d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                }), (0, t.jsx)("path", {
                                    fill: "#EA4335",
                                    d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                })]
                            }), "Continue with Google"]
                        }), (0, t.jsxs)("div", {
                            className: "relative my-3",
                            children: [(0, t.jsx)("div", {
                                className: "absolute inset-0 flex items-center",
                                children: (0, t.jsx)("div", {
                                    className: "w-full border-t border-ink/20"
                                })
                            }), (0, t.jsx)("div", {
                                className: "relative flex justify-center text-xs",
                                children: (0, t.jsx)("span", {
                                    className: "px-2 bg-white text-ink/50",
                                    children: "or with email"
                                })
                            })]
                        }), (0, t.jsxs)("div", {
                            className: "flex mb-3 border-2 border-ink/20 rounded-lg overflow-hidden",
                            children: [(0, t.jsxs)("button", {
                                type: "button",
                                onClick: () => {
                                    f("password"), T(null)
                                },
                                className: (0, u.cn)("flex-1 py-1.5 text-xs font-bold transition-colors", "password" === g ? "bg-ink text-white" : "bg-white text-ink/60 hover:bg-ink/5"),
                                children: [(0, t.jsx)(r.Lock, {
                                    size: 12,
                                    className: "inline mr-1"
                                }), "Password"]
                            }), (0, t.jsxs)("button", {
                                type: "button",
                                onClick: () => {
                                    f("magic"), T(null)
                                },
                                className: (0, u.cn)("flex-1 py-1.5 text-xs font-bold transition-colors", "magic" === g ? "bg-ink text-white" : "bg-white text-ink/60 hover:bg-ink/5"),
                                children: [(0, t.jsx)(c.Mail, {
                                    size: 12,
                                    className: "inline mr-1"
                                }), "Magic Link"]
                            })]
                        }), P && (0, t.jsx)("div", {
                            className: "mb-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-600",
                            children: P
                        }), "magic" === g ? (0, t.jsxs)("form", {
                            onSubmit: I,
                            children: [(0, t.jsx)("input", {
                                type: "email",
                                value: j,
                                onChange: e => v(e.target.value),
                                placeholder: "your@email.com",
                                className: "w-full px-3 py-2 border-2 border-ink/30 rounded-lg font-body text-sm focus:border-ink focus:outline-none mb-2"
                            }), (0, t.jsxs)("button", {
                                type: "submit",
                                disabled: L || !j,
                                className: "w-full flex items-center justify-center gap-2 px-4 py-2 bg-ink text-white rounded-lg font-body font-bold hover:bg-ink/80 transition-colors disabled:opacity-50",
                                children: [L ? (0, t.jsx)(l.Loader2, {
                                    size: 16,
                                    className: "animate-spin"
                                }) : (0, t.jsx)(c.Mail, {
                                    size: 16
                                }), "Send Magic Link"]
                            })]
                        }) : (0, t.jsxs)("form", {
                            onSubmit: W,
                            children: [(0, t.jsx)("input", {
                                type: "email",
                                value: j,
                                onChange: e => v(e.target.value),
                                placeholder: "your@email.com",
                                className: "w-full px-3 py-2 border-2 border-ink/30 rounded-lg font-body text-sm focus:border-ink focus:outline-none mb-2"
                            }), (0, t.jsxs)("div", {
                                className: "relative mb-2",
                                children: [(0, t.jsx)("input", {
                                    type: C ? "text" : "password",
                                    value: w,
                                    onChange: e => N(e.target.value),
                                    placeholder: "Password",
                                    className: "w-full px-3 py-2 pr-10 border-2 border-ink/30 rounded-lg font-body text-sm focus:border-ink focus:outline-none"
                                }), (0, t.jsx)("button", {
                                    type: "button",
                                    onClick: () => S(!C),
                                    className: "absolute right-2 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink",
                                    children: C ? (0, t.jsx)(o, {
                                        size: 16
                                    }) : (0, t.jsx)(a.Eye, {
                                        size: 16
                                    })
                                })]
                            }), (0, t.jsxs)("button", {
                                type: "submit",
                                disabled: L || !j || !w,
                                className: "w-full flex items-center justify-center gap-2 px-4 py-2 bg-ink text-white rounded-lg font-body font-bold hover:bg-ink/80 transition-colors disabled:opacity-50",
                                children: [L ? (0, t.jsx)(l.Loader2, {
                                    size: 16,
                                    className: "animate-spin"
                                }) : (0, t.jsx)(r.Lock, {
                                    size: 16
                                }), "signin" === y ? "Sign In" : "Sign Up"]
                            }), (0, t.jsx)("button", {
                                type: "button",
                                onClick: () => k("signin" === y ? "signup" : "signin"),
                                className: "w-full mt-2 text-xs text-ink/50 hover:text-accent",
                                children: "signin" === y ? "Don't have an account? Sign up" : "Already have an account? Sign in"
                            })]
                        })]
                    })]
                })
            })
        })
    }
    e.s(["SignInModal", () => p], 54646)
}, 73621, e => {
    e.n(e.i(54646))
}]);