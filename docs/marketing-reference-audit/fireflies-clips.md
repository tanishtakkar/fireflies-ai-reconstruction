# Page Spec: Fireflies Clips (`/product/clips`)
Source: `Doc1.docx` → `image3.png` (3785 × 9249 px)

## Section-by-Section Structure (Exact Source Order)
1. **Marketing Header** (transparent over starry blue hero, with primary CTA routing/scrolling to `#waitlist`)
2. **Hero** (Starry cobalt-blue gradient `#0D1B4C` → `#1E3A8A` → `#000000`):
   - H1: "Fireflies Clips"
   - Subtitle: "Screen recording in the browser. Record, share a link, and every clip comes with notes and a step-by-step guide."
   - **Working Inline Waitlist Form**: email input (`name@work.com`) + purple "Join Waitlist" button wired to `POST /api/v1/demo-requests` (`source: "clips_waitlist"`) with validation, loading state, and persisted confirmation message.
   - Sub-caption: "Coming soon. Works on every plan, including free."
   - Hero Visual: Realistic macOS screen-recording preview showing a "Sales Playbook / Active Deals" dark table UI, bottom-right webcam presenter PiP card, and red recording control bar (`03:09` + pause/stop/mic/cam controls).
3. **Hit Record. Talk It Through. Share.** (`#000000`):
   - Left-aligned heading & subtitle, followed by a large bordered dark showcase container (`#0A0A0C`) with interactive left preview stage + right 4-item stacked selector:
     - `Record anything` — A tab, a window, your whole screen, or just your camera.
     - `Explain it like you're there` — Turn on your camera and mic and talk people through it.
     - `Notes and transcript` — Every clip gets its own video page with notes and a transcript, just like a meeting.
     - `Trim and share` — Cut out what you don't need, then share the link with anyone.
4. **Turn Any Recording Into A Guide** (`#000000`):
   - Centered heading, subtitle, 4-column interactive guide tabs with top indicator bar (`Feature walkthroughs`, `Bug reports`, `Design feedback`, `Training and SOPs`) + generated step-by-step SOP preview card.
5. **Enterprise-Grade Security** (`#000000`, 4-column dark privacy pillars, honestly framed).
6. **Frequently Asked Questions** (`#000000`, 8-item single-column accordion):
   - "What is Fireflies.ai Clips?", "Is Fireflies.ai Clips free?", "How do I record my screen in Chrome?", "Can I record my screen and camera at the same time?", "Can I record system audio?", "Can I edit a recording?", "Can Fred turn a screen recording into a step-by-step guide?", "Does Clips work on desktop, and when can I get it?"
7. **Join the Waitlist Card** (`#0F0F12` rounded container, `#waitlist`):
   - Centered heading "Join the Waitlist", subtitle, working inline email input + "Join Waitlist" button backed by `POST /api/v1/demo-requests`.
8. **Shared 5-Column Dark Footer**
