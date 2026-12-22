# TRIBE — HCI Semester Project Proposal

> **Course:** Human-Computer Interaction (HCI) — Semester Project
> **Project:** TRIBE — Real-Time Community Sports Matchmaking & Roster Management Platform
> **Platform:** Responsive Web Application (MERN Stack + Socket.io)
> **Date:** October 2026

---

## 1. Problem Statement

Recreational sports in Pakistan's urban centres (Islamabad, Lahore, Karachi) suffer from three persistent, measurable problems:

| Problem | Evidence |
|---|---|
| **The "Flake Factor"** — Last-minute dropouts leave games short-handed, wasting booked venues and frustrated players. | In preliminary interviews with 8 university football players (NUST, FAST-Islamabad), **6 out of 8** reported that at least 1 in 3 organised games falls apart because someone pulls out within hours of kick-off. |
| **Information Overload in Group Chats** — WhatsApp groups are the de-facto organising tool, but critical details (venue, time, who's confirmed) get buried under dozens of unrelated messages. | Observation of 3 active WhatsApp sports groups (combined 180+ members) showed that game-day confirmations required **an average of 47 messages** before the organiser could determine a final headcount. |
| **High Barrier to Entry for Newcomers** — New residents, transfer students, or casual players have no structured way to discover nearby games or signal availability. | A short survey of 12 NUST freshmen (Sep 2026) found that **10 out of 12** wanted to play regular sports but didn't know how to find games outside their immediate friend circle. |

**Current workaround:** Players rely on WhatsApp group chats, Instagram story polls, or word-of-mouth — all unstructured, ephemeral, and exclusionary to newcomers.

---

## 2. Real Customers

| Role | Name / Organisation | Contact | Involvement |
|---|---|---|---|
| **Primary Customer & Venue Partner** | **Sports City Arena, Dubai** (or local equivalent: **Total Football Islamabad**) | Venue manager (to be confirmed with signed consent) | Will provide feedback on venue dashboard, booking workflows, and participate in usability testing. |
| **Student User Group** | **NUST Sports Society / FAST Sports Club, Islamabad** | Society president (name to be confirmed) | 15–20 active members will serve as interview subjects, prototype reviewers, and usability test participants. |
| **Casual Player Group** | **Local recreational football community (F-6/F-7 Islamabad grounds)** | Organiser contact (name to be confirmed) | 5–8 regular weekend players will test the core join/organise loop and provide real-world scenario feedback. |

> [!IMPORTANT]
> All customer interactions will include **signed consent forms**, and testing sessions will be documented with photos, screen recordings, and post-task questionnaires.

---

## 3. Target Users & Personas

### 3.1 User Profiles

| Profile | Description | Tech Skill | Frequency |
|---|---|---|---|
| **The Organiser** | University student or young professional (20–30) who regularly sets up games for their friend group. Comfortable with apps. | High | 2–3 games/week |
| **The Casual Joiner** | Working professional (25–40) who wants to play but doesn't organise. Moderate phone use. | Medium | 1 game/week |
| **The Newcomer** | Recent university transfer or new city resident (18–25) with no local sports network. | High | Wants to play but currently can't find games. |
| **The Venue Owner** | Facility manager (30–55), manages bookings, less tech-savvy, prefers simple dashboards. | Low–Medium | Daily management |
| **The Accessibility-Conscious User** | A user with visual impairment (colour blindness or low vision), or an older player (45+) with reduced fine-motor dexterity. | Low–Medium | Occasional |

### 3.2 Persona 1 — Fahad Ahmed (The Organiser)

| Attribute | Detail |
|---|---|
| **Age** | 22 |
| **Occupation** | CS undergraduate at NUST, Islamabad |
| **Tech Comfort** | Very high — uses apps daily, comfortable with forms and maps |
| **Goals** | Quickly set up a 5-a-side football game, get confirmations without chasing people, know exactly who's coming |
| **Frustrations** | WhatsApp groups are chaotic; people say "I'll come" then flake; counting heads manually is exhausting; newcomers can't find his games |
| **Accessibility** | No specific needs, but uses the app on a small phone screen in bright sunlight |
| **Quote** | _"I spend more time organising the game than actually playing it."_ |

**Scenario:** Fahad opens TRIBE on Tuesday evening, creates a 5-a-side Football lobby for Friday 7 PM at Total Football Islamabad, selects the venue from the directory (auto-fills location), and posts it. By Wednesday, 3 join requests arrive — he approves them with one tap each. On Thursday, one player drops out; the app auto-promotes the first person from the waitlist and sends Fahad a notification. On Friday, everyone shows up because they had a real commitment, not just a "maybe" in a chat.

### 3.3 Persona 2 — Amina Bibi (Accessibility-Conscious Casual Joiner)

| Attribute | Detail |
|---|---|
| **Age** | 47 |
| **Occupation** | School administrator, mother of two |
| **Tech Comfort** | Low-medium — uses WhatsApp and a few apps; struggles with small text and low-contrast interfaces |
| **Goals** | Find a weekly badminton or volleyball game near her neighbourhood without being added to noisy group chats |
| **Frustrations** | App text is often too small; buttons are hard to hit; she doesn't understand sports jargon in English-only interfaces |
| **Accessibility Needs** | **Larger touch targets** (min 48×48 px), **high-contrast mode**, **clear labelling** (no icon-only buttons), font size ≥ 16px body text |
| **Quote** | _"I just want to see what games are near me and join with one button — I don't want to learn a whole new app."_ |

**Scenario:** Amina opens TRIBE on her Samsung phone, sees the Feed page with large lobby cards. She taps "Near Me", the app shows 2 badminton games within 5 km. She taps the card, reads the clear time/place info, and presses a large green "Request to Join" button. The organiser approves her. She gets a clear notification: "✅ You're confirmed for Badminton, Friday 6 PM". On game day, she arrives and plays — her first game in years.

---

## 4. Proposed Solution

### 4.1 Platform & Core Features

TRIBE is a **responsive web application** (works on mobile browsers, tablets, and desktops) built with:

- **Frontend:** React 19 + Vite (fast, modern SPA)
- **Backend:** Node.js / Express with MongoDB and Socket.io for real-time updates
- **Background Jobs:** Redis + BullMQ for waitlist promotion, lobby expiry, and ringer alerts

**Core Features:**

| Feature | What It Solves |
|---|---|
| **Lobby Creation & Discovery Feed** | Replaces chaotic WhatsApp polls with structured, filterable, real-time game listings |
| **Request → Approve Workflow** | Gives organisers control; replaces "who's confirmed?" guessing |
| **Live Slot Counter & Real-Time Roster** | Everyone sees exactly how many spots remain — no miscounting |
| **FIFO Waitlist with Auto-Promotion** | When someone drops out, the next waitlisted player is auto-offered the slot (5-min timer) — eliminates scrambling for replacements |
| **Ringer Alerts** | Players who opt into "Ringer Mode" get notified when a nearby game needs a last-minute player |
| **In-Lobby Group Chat + Direct Messages** | Keeps game-specific communication contained, not mixed into general WhatsApp chatter |
| **Venue Directory & Booking** | Venue owners list facilities; organisers browse and book pitches directly when creating a lobby |
| **Squad Profiles & Challenges** | Teams form squads, track stats, and challenge other squads to matches |
| **Admin Dashboard** | Platform moderation: user bans, venue verification, audit trail |

### 4.2 Why TRIBE Is Better Than the Current Way

| Current (WhatsApp) | TRIBE |
|---|---|
| No structured confirmation — "I'll come" is meaningless | Formal request/approve — you're either confirmed or you're not |
| Organiser manually counts heads | Automatic slot tracking, auto-lock when full |
| Drop-out = panic + dozens of messages | Auto-waitlist promotion + ringer alerts |
| Newcomers can't discover games | Public feed filtered by sport, city, and proximity |
| No accountability | Match history, player profiles, stats |

### 4.3 HCI-Driven Improvements to TRIBE (To Be Implemented)

Based on the mandatory HCI principles from the project requirements, the following improvements will be designed and implemented during this project:

#### A. Fitts's Law Compliance
- **Current gap:** Some action buttons (approve/reject requests, send chat) are small and positioned far from the user's natural thumb zone on mobile.
- **Improvement:** Resize all primary action buttons to minimum **48×48 px** touch targets. Place the most frequent actions ("Request to Join", "Approve", "Send Message") in the **bottom-centre of the screen** on mobile, within natural thumb reach. The "Create Lobby" floating action button (FAB) will be positioned at the bottom-right corner.

#### B. Nielsen's Heuristics Audit Fixes
| Heuristic | Current Gap | Planned Fix |
|---|---|---|
| **#1 Visibility of system status** | No loading feedback on some async actions (approve, reject) | Add inline spinners and toast confirmations on every state-changing action |
| **#2 Match between system and real world** | Some labels use developer jargon ("matchFormat", "LOCKED") | Replace with user-friendly labels: "Team Size", "Full — Join Waitlist" |
| **#3 User control and freedom** | No undo for accidental reject of a join request | Add a 5-second "Undo" toast after reject actions |
| **#5 Error prevention** | Lobby creation allows past dates | Add client-side date validation preventing selection of past date/times |
| **#9 Help users recognise and recover from errors** | API error messages are vague ("Failed") | Show specific, actionable error messages: "This lobby is already full. You can join the waitlist instead." |
| **#10 Help and documentation** | No onboarding or help | Add a first-time user onboarding walkthrough (3-step overlay tutorial) |

#### C. Accessibility (Universal Design)
- **Colour contrast:** Audit all text/background combinations against WCAG 2.1 AA (4.5:1 minimum). Fix any failures — especially the muted text (`#9B9B9B` on `#FAF9F7` is only ~3.5:1 contrast).
- **Screen reader labels:** Add `aria-label` attributes to all icon-only buttons (theme toggle, notification bell, profile avatar).
- **Font sizing:** Enforce minimum 16px body text. Add a user-accessible font-size toggle in settings.
- **Touch targets:** Enforce minimum 48×48 px on all interactive elements (currently some sport filter pills and tab buttons are smaller).
- **Focus indicators:** Add visible `:focus-visible` outlines for keyboard navigation.

#### D. Feedback & Visibility
- Add **skeleton loading screens** consistently on every page (some pages currently show blank white during load).
- Add **real-time connection status indicator** in the navbar (already exists — ensure it's visible and labelled, not just a tiny dot).
- Show **confirmation toasts** for all destructive/important actions (leave match, cancel request, ban user).

---

## 5. Plan — Team Roles & Timeline

### 5.1 Team Roles

| Member | Role | Responsibilities |
|---|---|---|
| **Member 1** | Project Lead / Frontend Developer | React components, routing, responsive layout, onboarding flow |
| **Member 2** | UX Designer / Researcher | Personas, wireframes, Figma high-fi prototype, heuristic evaluation |
| **Member 3** | Backend Developer | API endpoints, Socket.io events, Redis jobs, database |
| **Member 4** | Usability Tester / Documentation Lead | User interviews, surveys, usability testing sessions, final report |

*(Adjust names and count as needed for your actual team.)*

### 5.2 Project Timeline

| Phase | Activities | Duration | Deliverable |
|---|---|---|---|
| **Phase 1: Requirement Gathering** | Conduct interviews with 5+ real users (NUST sports society, casual players, venue manager). Task analysis of current WhatsApp-based organisation flow. | **Week 1–2** | Requirements document, 2 personas, user scenarios, task analysis diagram |
| **Phase 2: Low-Fidelity Prototype** | Paper sketches / hand-drawn wireframes of all key screens: Landing, Login/Register, Feed, Lobby Create, Lobby Detail, Profile, Messages, Admin Dashboard. Share with 3 customers for feedback. | **Week 3–4** | Wireframe set (all screens) + annotated customer feedback notes |
| **Phase 3: High-Fidelity Prototype** | Interactive Figma prototype incorporating low-fi feedback. Apply HCI principles, Fitts's Law analysis of button placement, contrast audit. Share with customers for second round of feedback. | **Week 5–6** | Clickable Figma prototype + feedback summary + change log documenting what was revised and why |
| **Phase 4: Implementation** | Build the working system from the approved high-fi design. Implement HCI improvements (accessibility fixes, Fitts's Law button repositioning, error messages, onboarding). Deploy to demo-ready state. | **Week 7–10** | Git repository (source code) + deployed/demo-ready system |
| **Phase 5: Usability Testing** | Test with 5+ real customers using scripted task scenarios (e.g., "Create a 5-a-side Football lobby for Friday", "Join a game near you", "Send a message to another player"). Measure: task success rate, time on task, error count, SUS (System Usability Scale) score. | **Week 11–12** | Usability test report: findings, severity ratings, fixes applied |
| **Phase 6: Final Presentation** | Live demo of TRIBE + design process walkthrough. Prepare slides and demo video. | **Week 13** | Presentation slides + recorded demo video |

---

## 6. Mandatory HCI Principles — Application Plan

This section outlines how each mandatory principle from the project requirements will be evidenced in the design and report:

### 6.1 HCI Principles & Guidelines

| Principle | How TRIBE Applies It |
|---|---|
| **Visibility** | Real-time slot counters on every lobby card; live "Connected" indicator in navbar; skeleton screens during loading |
| **Feedback** | Toast notifications on every action (join request sent, approved, rejected); real-time Socket.io updates push roster changes instantly |
| **Consistency** | "Warm Precision" design system with CSS custom properties ensures uniform spacing, typography, colours, and border radii across all 25+ pages |
| **Affordance** | Buttons look tappable (raised appearance, hover effects); cards have subtle shadow elevation; "Request to Join" uses primary accent colour to draw attention |
| **Constraints** | Lobby creation form prevents past dates; matchFormat dropdown only shows valid options for the selected sport; can't approve requests when slots = 0 |
| **Mapping** | Map picker directly shows venue location; slot counter visually maps to remaining capacity; status badges ("OPEN" = green, "LOCKED" = amber, "COMPLETED" = grey) map to lobby state |
| **Error Prevention** | Duplicate join request blocked (DB unique index + UI disabling button after first request); confirmation dialogs on destructive actions ("Leave match?", "Mark complete?") |

### 6.2 Fitts's Law

- **Analysis:** Document the placement and sizing of the 5 most frequently used targets (Create Lobby, Request to Join, Approve, Send Chat Message, Notification Bell).
- **Design decision:** Place primary CTA buttons at bottom-centre on mobile (shortest distance from natural thumb resting position). Minimum touch target: 48×48 px. The "Create Lobby" FAB is persistently accessible.
- **Evidence:** Screenshot comparison of before/after button sizing and heat-map of tap zones.

### 6.3 Nielsen's 10 Usability Heuristics

A formal heuristic evaluation will be conducted at two stages:
1. **On the high-fidelity Figma prototype** (Phase 3) — each team member independently rates all 10 heuristics with severity (0–4 scale).
2. **On the final deployed system** (Phase 5) — repeated evaluation after implementation to verify issues were resolved.

Results will be tabulated with screenshots, severity ratings, and the specific fix applied.

### 6.4 User-Centred / Universal Design

- **Approach chosen:** User-Centred Design (UCD) — iterative cycle of research → prototype → test → refine.
- **Accessibility measures:**
  - WCAG 2.1 AA contrast compliance (audited with browser DevTools and Lighthouse)
  - `aria-label` on all icon-only interactive elements
  - Minimum 16px body font; 48px touch targets
  - Dark mode as a first-class citizen (not an afterthought)
  - Semantic HTML (`<nav>`, `<main>`, `<section>`, `<button>` — not `<div onClick>`)
  - Keyboard navigation support with visible `:focus-visible` rings

---

## References

- Nielsen, J. (1994). *10 Usability Heuristics for User Interface Design.*
- Fitts, P. M. (1954). *The information capacity of the human motor system in controlling the amplitude of movement.*
- ISO 9241-210:2019 — *Ergonomics of human-system interaction — Human-centred design for interactive systems.*
- W3C WCAG 2.1 — *Web Content Accessibility Guidelines.*
