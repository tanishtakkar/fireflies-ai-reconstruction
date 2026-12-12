# Complete Homepage Section Map — Reference vs Implementation

Authoritative references:
- Full-page homepage capture (`media_1797100593323_daba2d94.png`)
- "One Fred. Many Roles." (`media_1797100638390_70123f51.png`, 2048 × 979)
- "Animated Integration Ecosystem" (`media_1797100652368_6bbcb7fe.png`, 2002 × 1135)
- Previously approved hero (`Untitled.png`) and footer/FAQ/security references (`download (9)–(13).png`)

## Complete Vertical Section Order (Top → Bottom)

| # | Section Name | Background | Component | Previous State | Updated State |
|---|---|---|---|---|---|
| 0 | Announcement Bar + Transparent Hover Mega Header | Purple bar + transparent → dark | `MarketingShell` + `MarketingHeader` | Implemented | Preserved |
| 1 | Meet Fred Hero & Mascot Showcase | Starry sky → sunset → mountains | `HeroSection` + `FredMascot` | Implemented | Preserved |
| 2 | Capability Proof Strip | Deep cosmic purple `#0E0720` | `FredHomepageSections` | Missing | Added (truthful capability badges) |
| 3 | Fred Remembers. Never Re-Explain. | Matte dark `#0B0B0D` | `FredHomepageSections` | Missing | Added (2-col accordion + purple-lit Marketing Sync card) |
| 4 | Fred Works While You Focus. | Matte black `#060608` | `FredHomepageSections` | Missing | Added (reversed 2-col: live workflow card + 4 capabilities) |
| 5 | Talk to Fred Whenever You Want. | Deep black `#000000` | `FredHomepageSections` | Missing | Added (centered CTA + 4 AskFred capability cards) |
| 6 | One Fred. Many Roles. (Carousel) | Dark charcoal `#0E0E11` | `OneFredRolesCarousel` | Missing | Added (horizontal snap carousel, bespoke role photography with Fred mascot, prev/next arrows, partial card peek, touch/keyboard) |
| 7 | Works With The Tools You Already Use + Animated Integration Ecosystem | `#000000` + blue→purple→magenta wide panel | `IntegrationsShowcase` | Static 3-row text grid | Upgraded to 3-col category intro + continuous 3-row marquee of translucent app icon tiles + cursor-tilting frosted-glass `Marketing Sync` card |
| 8 | Supercharge your meetings with Fireflies apps. | `#090414` | `IntegrationsShowcase` (`#apps`) | Implemented | Preserved |
| 9 | Enterprise-Grade Security | Dark emerald radial glow (`ff-security-bg`) | `SecurityAndTestimonials` (`#security`) | Implemented | Preserved |
| 10 | Trusted By Teams Everywhere | `#000000` | `SecurityAndTestimonials` (`#testimonials`) | Implemented | Preserved |
| 11 | Frequently Asked Questions (11 questions, 2-col) | `#0A0A0D` | `FaqSection` (`#faq`) | Implemented | Preserved |
| 12 | Work, Handled. CTA + 5-Column Dark Footer | Purple-blue gradient card + `#000000` footer | `MarketingBottomCta` + `MarketingFooter` | Implemented | Preserved |
