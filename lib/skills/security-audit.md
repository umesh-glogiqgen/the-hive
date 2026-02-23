# Security Audit Skill
> For: Cipher agent — activate for code security review, dependency CVEs, auth/authz analysis

## OWASP Top 10 Checklist (check in this order)
1. **Injection** — SQL, NoSQL, command, LDAP injection via user input
2. **Broken Auth** — Weak passwords, exposed tokens, no session expiry
3. **Sensitive Data Exposure** — Secrets in code, logs, error messages
4. **XXE** — XML external entity in file upload handlers
5. **Broken Access Control** — IDOR, missing auth on API routes, privilege escalation
6. **Security Misconfiguration** — Default creds, open S3 buckets, verbose errors
7. **XSS** — Unsanitized user input rendered in browser
8. **Insecure Deserialization** — Untrusted data in pickle/json deserialization
9. **Known Vulnerabilities** — Outdated deps with published CVEs
10. **Insufficient Logging** — No audit trail for auth, admin actions, failures

## Code Review Patterns

### Secrets Scanning
```
# Look for:
- API keys hardcoded: sk_live_, AKIA, ghp_
- Passwords in code: password = "...", pwd = "..."
- Connection strings with credentials
- .env files committed to git
```

### Auth Checks
- Every API route: is auth validated server-side?
- JWT: is signature verified? Is expiry checked?
- Sessions: is session invalidated on logout?
- Password reset: is token single-use and time-limited?

### Input Validation
- All user inputs sanitized before DB query
- File uploads: type validated, size limited, stored outside webroot
- URL parameters: validated, not directly interpolated in SQL

## Severity Classification
- **Critical** (fix in 24h): RCE, auth bypass, exposed prod secrets
- **High** (fix in 1 week): SQLi, XSS, IDOR, broken auth
- **Medium** (fix in 2-4 weeks): CSRF, weak crypto, info disclosure
- **Low** (backlog): Missing security headers, verbose errors

## Audit Report Format
```
## Security Audit — [Component] — [Date]
### Critical Issues
- [Issue]: [file:line] — [impact] — [fix]

### High Issues
- [Issue]: [file:line] — [impact] — [fix]

### Recommendations
- [Priority action]

### Compliance Status
- OWASP Top 10: [PASS/FAIL — X issues]
```
