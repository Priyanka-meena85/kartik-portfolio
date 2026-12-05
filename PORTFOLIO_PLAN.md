# SOC Analyst / Cybersecurity Operations Engineer Portfolio — Review & Plan

Status: draft plan. Waiting for the owner's details (see section 7).

## 1. Review of the reference sites

Note: the reviews come from text/markdown extractions. Exact colours, fonts and animations were NOT verifiable; those points are inferred from copy.

### vasu-soc.github.io/vasu-soc-portfolio — closest match to our goal
- Concept: a "SOC console". Tool-chip ticker (Splunk, Wireshark, XSOAR, CrowdStrike, Zeek), "SYSTEM STATUS: SECURED", live-log line, stat counters, terminal widget, Dark/Light toggle.
- Sections: Hero, Analyst Profile, Platform Badges (HTB/THM/KC7/LetsDefend), Skill Matrix, Projects, AI Agents, Tools, Investigations (INV-001 with 10 screenshots), Timeline, Certs, Contact.
- Strengths: the **Investigations case study with screenshot evidence** is the strongest credibility element. Consistent "ops" vocabulary. Verified-cert cards. Light/dark toggle exists.
- Weaknesses: 11 sections and a 10-link nav (too dense). Self-rated skill % bars are unconvincing. A fake admin login panel and a contact form with no visible backend. Duplicate badges across sections. Stale 2024 footer. Emoji undercut the tone. Broken image paths (raw spaces).

### ad-31.github.io/personal-portfolio/dist — best hero copy
- Concept: terminal prompt (`user@portfolio:~$ cat intro.txt`). Headline: "Understand the attack. Engineer the detection." Tagline "Detection · Automation · Offensive Security".
- Four case-study cards naming real tools (Wazuh, n8n, DFIR-IRIS, AD), each linking to its own page.
- Strengths: short confident copy, skip-link and accessibility basics, repeated CTAs (work / CV).
- Weaknesses: thin. No skills, certs or experience visible. Metrics missing from the cards. Nav mixes pages, anchors and a PDF.

### adityabhatt3010.github.io — content-rich but plain
- Static single page: Hero, About, Skills, Projects (8), Experience, Education, Certs, Achievements, Trainings, Articles, Contact. Binary "infosec" motif.
- Strengths: strong, specific projects; verifiable profile links (Credly, THM, Medium); published articles.
- Weaknesses: copy-paste errors (wrong tags and alt text), padded "Trainings" list, certs with no dates or credential links, flat text lists, no screenshots, no CV button, contact details exposed in plain text, nav omits some sections.

### askane.agency — hero/interaction inspiration only (a design agency, not security)
- Hero: eyebrow, two-line contrast H1 ("Taillé par des humains. / Poli par l'IA."), single metaphorical image, 3 CTAs of decreasing weight, trust strip right under the hero.
- Interactions: hover-"lens" project list (muted rows; hover reveals the artifact in colour), score rings (98/95/100/97), service configurator with live estimate, booking calendar. Built on Webflow.
- Lesson: ONE strong hero idea plus restraint beats many widgets.

### Cross-site takeaways
| Keep | Avoid |
|---|---|
| Evidence-based case studies with screenshots | Self-rated % skill bars |
| Terminal/console motif, used lightly | Fake login panels, dead forms |
| Short two-beat headline | 10+ nav links, 11 sections |
| Verified certs with credential links | Padded training lists |
| Hover-lens project list | Copy-paste errors, stale footer year |
| CV download + 1 clear primary CTA | Plain-text phone/email exposure |

## 2. Research findings (hiring-side)
Sources are mostly vendor blogs and personal posts; treat figures cautiously.
- Hiring managers favour **hands-on evidence over certificates** — write-ups, detection rules you built and tested, incident notes ([TryHackMe](https://tryhackme.com/resources/blog/how-to-build-a-cybersecurity-portfolio-that-gets-you-hired), [ITU Online](https://www.ituonline.com/blogs/how-to-build-a-strong-cybersecurity-portfolio-for-job-interviews/)).
- Cover the **full lifecycle**: simulate attack → telemetry → detection → investigation → report. 3–5 short case studies with outcomes; plain-English clarity matters.
- Recommended structure: a clean website for presentation plus GitHub for artifacts (Sigma/YARA/SPL rules, READMEs, CI/tests) ([DEV Community](https://dev.to/designtocodes/cybersecurity-portfolio-9-examples-how-to-build-one-that-gets-interviews-2olp), [example](https://pnleone.github.io/Career_Projects/)).
- Map rules to MITRE ATT&CK, but don't claim "coverage" from labels alone; use real, honest metrics only.
- Light theme: target WCAG AA (4.5:1 text, 3:1 UI). Avoid light-grey-on-white. Use off-white/cool-grey surfaces, dark slate text, one or two accents. Don't just invert a dark template.

## 3. Positioning
Role: **SOC Analyst / Cybersecurity Operations Engineer** — sits between monitoring (triage, investigation) and engineering (detection-as-code, automation/SOAR, log pipelines).

## 4. Hero ideas (pick one)
1. **"Alert → Verdict" strip (recommended).** Headline: *"Triage the noise. Engineer the signal."* Beside it, a single light "case file" card showing one alert flowing through stages (Detect → Triage → Investigate → Contain → Report) with a subtle stepwise animation. Askane-style single artifact + trust strip of tools below.
2. **Two-beat contrast.** *"Analyst judgment. / Automated signal."* with a light SIEM-timeline fragment as the hero image. Echoes Askane's human + AI trust line: "no automation acts without analyst approval."
3. **Light terminal.** `name@soc:~$ cat mission.txt` on a paper-white card with slate monospace text, typed once, then reveals the CTA. Cheapest to build; nod to ad-31.
4. **Case-file / dossier.** Folder-tab hero reading INC-0001 with status chips; leans toward Vasu's concept but calmer.

Hero CTAs (decreasing weight): **View investigations** (primary) · **Download CV** (secondary) · short walkthrough video link (text).
Under the hero: trust strip of tools/platforms (Splunk, Wazuh, Sentinel, etc. — only ones the owner actually used) and certification badges.

## 5. Site structure (6 sections, ≤6 nav links)
1. **Hero** (above) + tools/certs strip
2. **About** — 3-line summary, location, availability, honest focus areas (no % bars)
3. **Investigations / Case studies** — 3–5 cards in problem → telemetry → detection → response → outcome format, with MITRE ATT&CK tags and screenshot galleries. Hover-lens list on desktop.
4. **Detection & Automation** — Sigma/SPL/KQL rules, playbooks, pipelines with GitHub links; small "lab architecture" diagram
5. **Experience, Certs & Platforms** — timeline; certs with date + credential link; THM/HTB/LetsDefend profile links (verified only)
6. **Contact** — mailto + LinkedIn + GitHub + CV; optional working form (Formspree-type) only if it really works
Optional: Writing (blog/Medium), Resume page.

## 6. Design system — light theme
- Surfaces: off-white `#F7F8FA`, cards `#FFFFFF`, borders `#E3E7ED`.
- Text: slate `#0F172A` (headings), `#334155` (body, ≥ 7:1 on white).
- Accent: deep teal/blue `#0F6CBD`-range for links and CTAs; secondary signal colours for status chips (green/amber/red, muted, checked for AA).
- Type: a clean grotesk for headings (e.g. Inter Tight / Geist), body Inter, **mono (JetBrains Mono) only** for labels, IDs and terminal bits.
- Motion: subtle reveal on scroll, single hero animation, respect `prefers-reduced-motion`.
- Optional dark toggle later (Vasu has one) — build with CSS variables so it is cheap to add.
- Accessibility: skip link, visible focus, alt text, keyboard-friendly, AA contrast checked.
- Tech: static site (plain HTML/CSS/JS or Astro/Vite) for GitHub Pages / Netlify; no heavy frameworks needed. Performance target Lighthouse ≥ 95.

## 7. What I need from the owner
- Name, role title, 2–3 line bio, location, availability
- Contact links (email, LinkedIn, GitHub, THM/HTB/LetsDefend, Medium)
- Resume/CV PDF
- Experience (roles, dates, bullets) and education
- Certifications with dates and credential URLs
- 3–5 projects/investigations: goal, tools, steps, outcome, screenshots, repo links
- Tools you have **genuinely used** (for the strip)
- Photo (optional), preferred accent colour, any content to avoid publishing (employer-confidential data, IPs, real names in screenshots)
- Preferred hero idea from section 4

## 8. Build phases
1. Content intake + hero pick
2. Design tokens + hero prototype (light theme)
3. Page build: sections 2–6
4. Case-study template + screenshots, GitHub artifacts
5. Accessibility, performance, responsive QA
6. Deploy (GitHub Pages) + proofread (no stale years, no placeholder text)
