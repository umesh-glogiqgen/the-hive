# User Research Skill
> For: Flux agent — activate for UX design, user flows, persona creation, accessibility review

## UX Design Principles (always apply)
1. **Progressive disclosure** — show only what's needed for current step
2. **Recognition over recall** — labels > icons, show options don't make users remember
3. **Error prevention > error messages** — disable invalid states, confirm destructive actions
4. **Feedback for every action** — loading, success, error states for all interactions
5. **Accessibility first** — WCAG 2.1 AA minimum (contrast 4.5:1, keyboard nav, ARIA labels)

## User Persona Format
```
## Persona: [Name], [Role]
Age: [range] | Location: [region] | Tech-savvy: [low/medium/high]

Goals:
- [Primary goal they're trying to achieve]
- [Secondary goal]

Pain Points:
- [Specific frustration with current solutions]
- [Time/money/effort wasted]

Context of Use:
- When: [morning routine, in meeting, late at night]
- Device: [mobile/desktop/both]
- Frequency: [daily/weekly/monthly]

Quote: "[What they'd actually say about this problem]"

Design Implications:
- [Specific UI/UX choice this persona demands]
```

## User Flow Template
```
Entry Point → [Trigger/need]
  ↓
Step 1: [Action] → [What they see/decide]
  ↓
Step 2: [Action] → [What they see/decide]
  ↓
Success State: [What they got, how they feel]

Error States:
- [What can go wrong at Step 1] → [How UI recovers]
- [What can go wrong at Step 2] → [How UI recovers]
```

## Component Design Checklist
- [ ] Empty state (what shows when no data)
- [ ] Loading state (skeleton or spinner)
- [ ] Error state (with recovery action)
- [ ] Mobile layout (< 375px wide)
- [ ] Dark mode (if app supports it)
- [ ] Keyboard navigation (tab order logical)
- [ ] Screen reader text (aria-label on icon buttons)
- [ ] Focus visible (outline on focused elements)

## Accessibility Quick-Check
- Color contrast: use WebAIM contrast checker (4.5:1 min)
- Images: alt text describes the information, not the appearance
- Forms: label linked to input via htmlFor/id
- Buttons: descriptive text ("Save changes" not "Submit")
- Links: describe destination ("View pricing" not "Click here")
