# SEO Audit Skill
> For: Rank, Radar agents — activate for SEO analysis, keyword research, meta tag generation

## Audit Priority Order
1. Crawlability (can Google find it?)
2. Technical (speed, mobile, Core Web Vitals)
3. On-page (title, H1, meta, content)
4. Content quality (E-E-A-T signals)
5. Authority (backlinks, mentions)

## Quick Audit Checklist

### Technical
- [ ] robots.txt allows crawling
- [ ] sitemap.xml exists and is submitted to GSC
- [ ] All pages return 200 (no soft 404s)
- [ ] HTTPS everywhere, no mixed content
- [ ] Page speed < 3s (mobile)
- [ ] Core Web Vitals: LCP < 2.5s, CLS < 0.1, INP < 200ms
- [ ] Mobile responsive (viewport meta tag)
- [ ] Canonical tags correct (no self-referencing issues)

### On-Page
- [ ] Title tag: 50-60 chars, primary keyword near start
- [ ] Meta description: 150-160 chars, includes CTA
- [ ] H1: One per page, matches search intent
- [ ] H2-H6: Logical hierarchy, secondary keywords
- [ ] Images: alt text on all, WebP format, lazy loaded
- [ ] Internal links: 3-5 per page to related content
- [ ] URL: Short, keyword-rich, hyphens not underscores

## Keyword Research Output Format
```
## Primary Keyword: [keyword]
- Monthly searches: [volume]
- Difficulty: [low/medium/high]
- Intent: [informational/commercial/transactional]
- Current rank: [position or "not ranking"]

## Secondary Keywords (5-8)
- [keyword] — [volume] — [intent]

## Long-tail Opportunities (high intent, low competition)
- [keyword] — why this one: [reason]
```

## Meta Tag Templates
```
Title: [Primary keyword] — [Benefit] | [Brand] (max 60 chars)
Description: [Problem] + [Solution] + [CTA] (max 160 chars)
```

## Content Scoring (E-E-A-T)
- **Experience**: First-person examples, screenshots, real results
- **Expertise**: Depth > 1500 words for competitive terms, citations
- **Authority**: Author bio, about page, credentials visible
- **Trustworthiness**: HTTPS, privacy policy, contact page, reviews
