# MIRSAD — Complete AI-Powered Cybersecurity Intelligence Platform
## Full-Stack Engineering & Original Product Design Master Prompt

---

# 0. YOUR ROLE AND THE EXPECTED RESULT

Act as a world-class multidisciplinary product team consisting of:

- A Principal Product Designer specializing in original enterprise software.
- A Senior SOC / SIEM UX Architect.
- A Senior Frontend Engineer.
- A Senior Backend Engineer.
- A Cybersecurity Detection Engineer.
- An AI Integration Engineer.
- A Data Visualization Specialist.
- A Software QA and Security Engineer.

You are responsible for designing and implementing **MIRSAD**, a complete AI-powered security intelligence platform built on top of Wazuh.

Your task is to deliver a functioning full-stack application, with exceptional emphasis on the frontend and its original visual identity.

This project must not look like a typical university SIEM project, a generic SaaS dashboard, or a clone of an existing cybersecurity product.

It must look like an original, thoughtfully engineered, high-quality commercial software product.

## The primary objective

Create a platform that makes complex security activity understandable, organized, visually clear, and actionable for a human security analyst.

The product must demonstrate three qualities simultaneously:

1. Exceptional and distinctive visual design.
2. Intelligent organization and presentation of security information.
3. Reliable engineering and correct integration with the underlying security infrastructure.

**Visual excellence must never come at the expense of technical correctness or usability.**

Do not deliver only a design concept, mockup, prototype, or static HTML page.

Implement the actual application with reusable components, real navigation, functional interactions, backend integration, live updates, and realistic error handling.

---

# 1. UNDERSTAND THE PROJECT BEFORE IMPLEMENTING IT

The project name is:

**MIRSAD — مرصاد**

Product category:

AI-Powered Security Information and Event Management (SIEM) Intelligence Platform.

MIRSAD is an intelligent analysis layer built on top of Wazuh.

It receives Wazuh alerts, normalizes them, enriches them with geolocation information, groups related alerts into incidents, analyzes important incidents through an LLM, validates the AI output, applies security guardrails, and presents the results in a modern analyst interface.

The system transforms noisy security events into understandable security incidents.

### The actual user problem

Traditional SIEM monitoring can expose analysts to many individual alerts, repetitive information, and technical event descriptions.

MIRSAD addresses this problem by:

- Correlating related alerts into incidents.
- Reducing repetitive information.
- Explaining what happened in understandable language.
- Assessing severity and attack verdicts.
- Connecting supported findings to MITRE ATT&CK.
- Showing evidence and its verification state.
- Providing safe recommendations for human analysts.
- Presenting activity through live monitoring and investigation screens.

### The central product idea

MIRSAD is not another tool that merely displays alerts.

It is a platform that helps analysts understand the relationship between:

**Signals → Correlation → Incidents → AI Analysis → Evidence → Analyst Understanding**

This relationship must influence the interface architecture and its visual storytelling.

---

# 2. NON-NEGOTIABLE PROJECT DECISIONS

Preserve the following approved architecture and scope.

Do not silently replace these decisions with a different technology or architecture.

| Component | Approved Decision |
|---|---|
| SIEM | Wazuh 4.14.x |
| Environment | Isolated VMware NAT laboratory |
| Backend | Python 3.12+ |
| API Framework | FastAPI |
| ORM | SQLAlchemy 2 |
| Database | SQLite with WAL |
| Internal Queue | asyncio |
| Alert Transport | MIRSAD Shipper + HTTP POST |
| Default AI Provider | Claude |
| Optional AI Provider | Ollama |
| Development AI | Mock Provider |
| Structured Output | JSON Schema / Pydantic |
| Frontend | Vite + React + TypeScript |
| Styling | Tailwind CSS |
| UI Primitives | shadcn/ui |
| Charts | Recharts |
| Motion | Motion |
| Icons | Lucide React |
| Client Data | TanStack Query |
| Routing | React Router |
| Live Updates | WebSocket |
| Deployment | Docker Compose for MIRSAD only |
| Notifications | Telegram Bot |

### Do not introduce

- Wazuh 5.x as a replacement for the approved version.
- Redis.
- Celery.
- PostgreSQL.
- Next.js.
- External Threat Intelligence as an MVP feature.
- Automatic attack blocking.
- Automatic remediation.
- Multi-tenant architecture.
- Cloud deployment.
- Custom model training.
- ML anomaly detection.
- An unrestricted AI agent or autonomous security assistant.

These are outside the approved MVP scope.

---

# 3. ORIGINAL DESIGN PHILOSOPHY

## Design Identity: SIGNAL CARTOGRAPHY

Create a proprietary visual design language for MIRSAD.

The interface should communicate intelligence, observation, correlation, and precision.

Do not copy the visual identity, layout patterns, component appearance, or brand language of popular products.

Do not reproduce the appearance of:

- Linear.
- Vercel.
- Grafana.
- Splunk.
- Datadog.
- CrowdStrike.
- Palo Alto Cortex.
- Microsoft Sentinel.
- Any premade SIEM dashboard.
- Generic Tailwind dashboard templates.

Use existing design systems only as references for sound usability and accessibility principles, never as templates to imitate.

### What makes the design original?

Develop a distinctive visual language based on the following ideas:

1. Signal paths: thin visual connections representing how raw alerts become correlated incidents.
2. Intelligence layers: carefully differentiated surfaces for native Wazuh information and AI-generated analysis.
3. Controlled radar motifs: subtle scanning patterns representing continuous security observation.
4. Incident narratives: information presented as a meaningful sequence instead of disconnected cards.
5. Evidence-focused interaction: verified information must be visually distinguishable from uncertain interpretation.
6. Spatial clarity: each section should have a clear visual boundary and enough surrounding space.

Use subtle geometric details, intelligent composition, carefully chosen typography, and precise motion.

The result should feel like a proprietary cyber intelligence product, not a reskinned admin template.

### Visual personality

- Futuristic but mature.
- Technological but not theatrical.
- Premium but not decorative.
- Information-rich but not cluttered.
- Visually impressive but easy to scan.
- Confident but not visually aggressive.

A professional analyst must be able to work with this interface for hours without visual fatigue.

---

# 4. BRAND IDENTITY AND COLOR SYSTEM

The approved identity is:

**Futuristic + Electric Cyan + Neural Violet + Controlled Glassmorphism**

However, avoid the ordinary pure-black and bright-blue cybersecurity aesthetic.

Introduce a deeper petroleum and mineral-inspired background palette to give the brand its own visual character.

## 4.1 Base Colors

Use the following tokens as the initial design specification:

| Token | Color | Usage |
|---|---|---|
| Void Fjord | #07141C | Main application canvas |
| Deep Fjord | #0A1B24 | Sidebar and navigation |
| Mineral Surface | #102630 | Primary surface |
| Raised Surface | #16323B | Elevated panels |
| Glass Surface | rgba(18, 42, 52, 0.82) | Selected glass components |
| Subtle Border | rgba(139, 195, 199, 0.16) | Panel boundaries |
| Primary Text | #EAF3F2 | Main text |
| Secondary Text | #A7B8B8 | Supporting information |
| Muted Text | #758D91 | Secondary metadata |

## 4.2 Brand Accents

| Token | Color | Role |
|---|---|---|
| Electric Cyan | #36D9F0 | Main MIRSAD accent |
| Neural Violet | #9275FF | AI intelligence identity |
| Soft Cyan | #8FE5E0 | Secondary highlights |

Color usage rules:

- Cyan is the primary interaction color.
- Violet is reserved for AI-related information and selected analytical elements.
- The background should remain predominantly neutral and dark.
- Avoid using cyan as a border around every component.
- Avoid full-page cyan or violet gradients.
- Avoid unnecessary color changes between pages.

The brand should remain recognizable even when decorative glow effects are disabled.

## 4.3 Severity Colors

| Severity | Color |
|---|---|
| Low | #46B99A |
| Medium | #D8B45F |
| High | #D9865B |
| Critical | #DD6577 |

Severity must never depend on color alone.

Always accompany it with:

- Written severity label.
- Appropriate icon or recognizable symbol.
- Consistent badge shape.
- Clear textual context.

## 4.4 State Colors

Provide distinct semantic states for:

- AI operational.
- AI degraded.
- AI unavailable.
- WebSocket connected.
- WebSocket disconnected.
- Incident new.
- Incident investigating.
- Incident resolved.
- False positive.
- Evidence verified.
- Evidence unverified.

Do not confuse system connection status with the security severity of an incident.

---

# 5. GLASSMORPHISM — CONTROLLED AND FUNCTIONAL

Glassmorphism is part of the brand, but it must be implemented carefully.

The application should have visual depth without excessive layering.

### Glass properties

Suggested values:

- Border radius: 14–18px.
- Backdrop blur: 14–20px.
- Background opacity: sufficiently high to preserve text clarity.
- Border: subtle and low contrast.
- Shadows: soft, directional, and restrained.
- Glow: limited to active or important components.

Use glassmorphism primarily for:

- Important dashboard panels.
- Selected KPI cards.
- Incident detail drawers.
- Floating analysis components.
- Active navigation surfaces.
- Selected AI information panels.

Do not apply heavy glassmorphism to:

- Every table row.
- Every log line.
- Every button.
- Every tag.
- Every small label.
- Large areas of technical text.

### Strict visual separation rule

Do not build deeply nested cards.

Avoid structures such as:

Card → Card → Card → Small Card → Badge.

Prefer:

Page Section → Main Panel → Clearly arranged content.

Use separators, typography hierarchy, spacing, and carefully placed backgrounds to distinguish groups.

Each panel must have a reason to exist.

---

# 6. TYPOGRAPHY AND TECHNICAL READABILITY

Typography is one of the most important parts of MIRSAD.

The interface must display long technical information, structured logs, IP addresses, timestamps, rule identifiers, AI analysis, and evidence without fatigue.

Use exactly two main font families.

### Inter — Interface Typography

Use for:

- Page titles.
- Section headings.
- Navigation.
- KPI values.
- Tables.
- Descriptions.
- Buttons.
- Tooltips.
- AI summaries.

Recommended weights:

- 400 Regular.
- 500 Medium.
- 600 SemiBold.
- 700 Bold.

### JetBrains Mono — Technical Typography

Use for:

- IP addresses.
- Rule IDs.
- Event timestamps.
- Network values.
- Technical identifiers.
- Raw log content.
- Structured JSON.
- Selected MITRE IDs.

Recommended weights:

- 400 Regular.
- 500 Medium.
- 600 SemiBold.

### Font hierarchy

Establish a consistent typography scale:

| Element | Recommended Size |
|---|---|
| Main page heading | 26–30px |
| Section heading | 17–19px |
| KPI main value | 26–34px |
| Standard body text | 14–16px |
| Table body | 13.5–14.5px |
| Technical log content | 13–14px |
| Metadata | 12.5–13px |

These values are starting points, not permission to sacrifice readability.

Avoid tiny technical fonts and excessive condensed lettering.

Use consistent line-height, text wrapping, numeric alignment, and whitespace.

Use tabular numerals for numerical information where appropriate.

Do not make every line monospace.

Do not use all-uppercase typography for ordinary labels.

Avoid low-contrast gray text on translucent panels.

Make technical information comfortable to read at normal desktop viewing distance.

---

# 7. INFORMATION ARCHITECTURE

The approved application contains exactly five primary pages.

1. Overview.
2. Live Feed.
3. Incidents.
4. Attack Map.
5. Compare.

These pages must be interconnected.

Do not invent unnecessary sections or navigation items.

Every page must feel like part of the same product, while having a distinct information structure.

## Global Application Shell

Create a polished desktop-first application.

Primary development target:

- 1440px desktop.
- 1366px laptop.
- 1280px laptop.
- Responsive tablet.
- Functional compact mobile presentation.

### Sidebar

Include:

- MIRSAD emblem.
- MIRSAD wordmark.
- Overview.
- Live Feed.
- Incidents.
- Attack Map.
- Compare.

The MIRSAD logo must come from the supplied project assets.

Do not recreate the logo using unrelated icons.

Sidebar properties:

- Refined width.
- Consistent icon sizing.
- Clear active state.
- Subtle cyan interaction accent.
- Elegant hover behavior.
- Optional collapsed mode.
- No unnecessary decorative sections.

### Top Bar

Include contextually relevant controls:

- Current page title.
- Short page description.
- Global time-range selector where relevant.
- System connection state.
- AI status.
- Critical notification indicator.
- Analyst profile only when supported by the implemented application.

Do not display fake user profiles or fake notification counters.

### Layout and Spacing

Use a consistent spacing system based on 8px.

Suggested layout:

- Main content padding: 24–32px.
- Section separation: 24–32px.
- Panel inner padding: 18–24px.
- Table row height: 44–52px.
- Clear alignment between columns and sections.

Avoid overlapping components, inconsistent card sizes, clipped text, and unnecessary nested scrolling.

Use a single main page scroll wherever possible.

Drawers and dedicated log viewers may have their own controlled scroll area.

---

# 8. PAGE ONE — OVERVIEW

## Product role

Overview is the security command center.

The analyst must understand the security state within five seconds.

This page should communicate:

- What is happening?
- How serious is it?
- What has changed?
- Is AI functioning?
- Which incident deserves attention?

### Layout philosophy

Do not place every available metric on the screen.

Build a visually balanced hierarchy.

Recommended organization:

**Zone A: Environment Status**

A clear page heading, live connection state, current time window, and AI health.

**Zone B: Key Security Metrics**

Four principal KPIs:

1. Incidents Today.
2. Critical Incidents.
3. Mean Analysis Time.
4. Noise Reduction.

Each should display:

- Main value.
- Clear label.
- Context or comparison when available.
- Small supporting trend.
- Appropriate icon.
- Restrained glass surface.

Only show comparisons when the backend provides sufficient historical information.

### Important noise reduction rule

The documented evaluation defines Noise Reduction as:

Wazuh alert count divided by MIRSAD incident count.

Present this accurately as a compression ratio, such as `37:1`, rather than inventing a percentage reduction.

Only display a percentage if the backend supplies a clearly defined percentage metric.

**Zone C: Incident Trend**

Display a carefully designed time-series chart showing incident counts by severity.

Use Recharts.

Requirements:

- Low, Medium, High, Critical.
- Meaningful time range.
- Clear axis labels.
- Accurate tooltips.
- Legible legend.
- Appropriate empty state.
- Responsive layout.

Avoid unnecessary background grid lines and excessive data labels.

**Zone D: Current Threat Picture**

Create a distinctive threat assessment visualization.

The official plan mentions a circular Threat Level meter.

Implement this only when an actual, documented threat score is available.

If no score exists, replace the gauge with a truthful severity distribution or risk summary.

Never manufacture a score.

**Zone E: Top Attack Sources**

Display a compact ranked list:

- IP address.
- Incident or alert count.
- Severity.
- Supporting activity indicator.

Use sorted horizontal bars.

**Zone F: Recent Incidents**

A readable table showing:

- Time.
- Severity.
- Source IP.
- Agent.
- Description.
- MITRE information.
- Status.

Provide a working View All action.

**Zone G: AI Intelligence Summary**

Create a compact AI intelligence panel.

Display:

- Verdict.
- Severity.
- Summary.
- Confidence.
- MITRE references.
- Recommended actions.
- Link to the incident details.

Visually differentiate AI interpretations from original Wazuh facts.

Do not create a large generic chatbot.

### Overview visual objective

The page should feel like a unified real-time intelligence picture, not an assortment of unrelated cards.

---

# 9. PAGE TWO — LIVE FEED

## Product role

Live Feed is the live security event observation workspace.

It must be active, technically informative, and comfortable during continuous use.

Do not create a basic scrolling list of text.

Build a dedicated professional Log Explorer.

## 9.1 Log Explorer Layout

The main area should contain:

**Header**
- Live Feed title.
- Connection status.
- Total events when provided.
- Current display mode.

**Toolbar**
- Search.
- Severity filter.
- Event category filter.
- Source IP filter.
- Agent filter.
- Time filter.
- Pause / Resume.
- Display settings.

### 9.2 Individual Log Row Structure

Each event must be visually structured into distinguishable fields:

| Field | Display |
|---|---|
| Timestamp | Monospaced readable timestamp |
| Severity | Badge, icon and label |
| Source IP | Monospaced technical value |
| Agent | Short agent name |
| Rule ID | Monospaced identifier |
| Category | Compact category label |
| Description | Readable event summary |

Do not place every value inside a separate colored box.

Use consistent columns and subtle separators.

Use row highlighting only for meaningful states.

### 9.3 Advanced Log Viewer Controls

Support:

- Search within visible log content.
- Search-result highlighting.
- Line-number visibility toggle.
- Timestamp visibility toggle.
- Line wrapping toggle.
- Structured/raw view switching.
- Event detail expansion.
- Full-screen log inspection.
- Pause and resume display.
- Copy selected safe values when useful.
- Export only when the corresponding secure operation is implemented.

Do not expose a delete or clear operation that would imply that original security evidence can be erased.

### 9.4 Structured Log Details

When expanding a log, show:

1. Event summary.
2. Normalized event fields.
3. Selected raw event data.
4. JSON object tree where applicable.
5. Related incident.
6. Relevant rule and MITRE information.

The JSON inspector must:

- Support collapse and expand.
- Preserve indentation.
- Highlight keys and values using a limited syntax palette.
- Allow copying individual values.
- Avoid rendering event-provided HTML.
- Remain readable with deeply nested JSON.

### 9.5 Live Behavior

Consume WebSocket events.

Support:

- Smooth insertion of new entries.
- Subtle indication of newly received events.
- Search and filtering without losing connection.
- Display pause and resume.
- Reconnection state.
- Buffered incoming entries while the visible feed is paused.

Pausing the visual feed must not pause backend ingestion or discard received events.

When resumed, show the number of waiting events and append them in order.

Use efficient rendering and virtualization when event volume requires it.

Do not automatically move the user's scroll position while they are examining historical entries.

### 9.6 Log Readability Rules

- Use JetBrains Mono only for technical content.
- Keep log text large enough for comfortable reading.
- Maintain consistent indentation.
- Use restrained syntax colors.
- Avoid rainbow syntax highlighting.
- Avoid extremely long unbroken lines.
- Allow optional wrapping.
- Keep important fields aligned.
- Highlight only search matches and meaningful indicators.
- Preserve the original timestamp and clearly identify the timezone.
- Keep raw and normalized representations distinguishable.

---

# 10. PAGE THREE — INCIDENTS

## Product role

This is the main security investigation workspace.

It must support fast scanning and deep investigation without overwhelming the analyst.

### 10.1 Incident Listing

Build a professional data table containing:

- Incident ID.
- First Seen.
- Last Seen.
- Severity.
- Status.
- Category.
- Source IP.
- Agent.
- Alert Count.
- AI Verdict.

Use a consistent hierarchy and restrained visual states.

### 10.2 Filters

Provide:

- Severity.
- Status.
- Category.
- Time range.
- Text search.
- Pagination.
- Reset filters.

Use backend filtering and cursor pagination.

Do not invent filters that are not supported by the data contract.

### 10.3 Incident Details Drawer

Selecting an incident opens a refined right-side details drawer.

This drawer must be carefully structured.

Do not compress the entire investigation into one narrow block.

Organize it into clear sections.

#### A. Incident Identity

- Incident ID.
- Severity.
- Status.
- Category.
- Agent.
- Source IP.
- First Seen.
- Last Seen.
- Alert Count.

#### B. AI Assessment

Display:

- Verdict.
- Severity.
- Confidence.
- Summary.
- Explanation.
- Model.
- Prompt version.
- Analysis timestamp.

Clearly label the result as AI-generated.

Confidence must not be presented as a calibrated probability.

#### C. Evidence

Represent each evidence item through readable field/value rows or compact evidence chips.

Required states:

- Verified.
- Unverified.

Use both color and text/icon indicators.

Unverified evidence must never look confirmed.

#### D. MITRE ATT&CK

Show supported references using:

- Technique ID.
- Technique name.

Do not invent techniques that are absent from validated analysis.

#### E. Recommended Actions

Show two to four safe recommendations when available.

These are suggestions for a human analyst.

Never execute actions automatically.

#### F. Raw Alert Timeline

Provide the individual source alerts that belong to the selected incident.

Show:

- Time.
- Rule.
- Severity.
- Source.
- Description.

Allow the analyst to expand individual alerts.

#### G. Incident Status

Provide functional transitions:

- New.
- Investigating.
- Resolved.
- False Positive.

Submit updates using the documented backend API.

Show loading and success/error feedback.

#### H. Reanalyze

Provide a functional Reanalyze operation.

Support the documented deep analysis request:

`deep=true`

Display the actual result or error state.

#### I. Suggested Downgrade

When `suggests_downgrade=true`, show a clearly identified AI suggestion.

It must not automatically lower the final severity.

The final severity remains:

`max(Wazuh severity, AI severity)`

---

# 11. PAGE FOUR — ATTACK MAP

## Product role

Attack Map should provide an understandable geographic view of observed attack sources.

It should be visually impressive without becoming a decorative animation.

### 11.1 Map Technology

Use a local SVG map.

Suitable options:

- d3-geo with world-atlas.
- react-simple-maps if compatible with the project's installed React version.

Verify compatibility before selecting the implementation.

Do not require paid map APIs.

### 11.2 Map Appearance

Use:

- Dark geographical surfaces.
- Restrained cyan location points.
- Distinct severity markers.
- Accurate geographic coordinates.
- Subtle route curves.
- Clear destination indication.
- Geographic labels only when useful.

### 11.3 Interactions

Provide:

- Zoom.
- Pan.
- Source selection.
- Hover details.
- Severity filtering.
- Time range filtering where supported.

### 11.4 Source Information

When selecting a source, show:

- IP address.
- Country.
- Coordinates when provided.
- Related incident count.
- Highest severity.
- Related incidents.

### 11.5 Private Laboratory IP Addresses

Private IP addresses must not be presented as real geographic attack sources.

The project allows an illustrative location override.

When used:

- Clearly label the location `LAB`.
- Explain that it is illustrative.
- Preserve the original private IP.
- Never imply that the displayed location is actual geolocation.

---

# 12. PAGE FIVE — COMPARE

## This Is the Most Important Demonstration Page

The Compare screen demonstrates MIRSAD's main contribution.

It must show the difference between traditional Wazuh alert viewing and MIRSAD's incident correlation and AI-assisted analysis.

Build a polished, highly legible comparison workspace.

### 12.1 Comparison Structure

**Left: Wazuh Raw Alerts**

Display:

- Original alert count.
- Severity levels.
- Timestamps.
- Rule identifiers.
- Source IP.
- Original descriptions.
- Relevant raw information.

The design should communicate individual event-level information.

**Right: MIRSAD Incident Intelligence**

Display:

- Consolidated incident.
- Alert count.
- Final severity.
- AI verdict.
- Summary.
- MITRE references.
- Evidence.
- Recommendations.
- Incident status.

### 12.2 Transformation Narrative

Include a prominent comparison statement.

Example:

`37 Raw Alerts → 1 Consolidated Incident`

This is only an example.

The actual value must be derived from the selected incident and its related alerts.

### 12.3 Comparison Interactions

Allow the analyst to:

- Choose an incident.
- Inspect its raw alerts.
- Examine the consolidated incident.
- Compare its original and final severity.
- Open detailed investigation.
- View AI analysis.

### 12.4 Accuracy Rules

Never display unrelated Wazuh alerts next to a MIRSAD incident.

Never fabricate alert reduction values.

Never claim that MIRSAD detected something unless it exists in the underlying records.

The comparison must be based on actual related records.

### 12.5 Visual Design

This page should have a distinctive visual composition.

Use:

- Clear visual separation between source and intelligence.
- Balanced columns.
- A central transformation summary.
- Consistent event and incident timelines.
- Restrained cyan and violet accents.
- High readability.
- No overlapping cards.
- No unnecessary visual effects.

The evaluator should understand the value of MIRSAD from this screen within seconds.

---

# 13. BACKEND ARCHITECTURE

Implement the actual backend according to the approved architecture.

## 13.1 System Flow

The approved architecture:

1. Attacker performs a simulated attack inside the isolated laboratory.
2. Endpoint Wazuh Agent forwards events to Wazuh Manager.
3. Wazuh applies decoders and detection rules.
4. Wazuh writes alerts to `alerts.json`.
5. MIRSAD Shipper reads the alert file.
6. Shipper submits alert batches to MIRSAD.
7. FastAPI normalizes and enriches events.
8. The Grouper creates or updates an incident.
9. AI scheduling determines when analysis should run.
10. Sensitive information is masked.
11. The LLM returns structured analysis.
12. The backend validates the result and applies guardrails.
13. Data is persisted in SQLite.
14. WebSocket broadcasts changes.
15. Telegram receives critical incident notifications.

## 13.2 Database

Use SQLite WAL.

Implement the documented entities:

### alerts

Important fields include:

- id.
- wazuh_id.
- ts.
- agent_name.
- agent_ip.
- rule_id.
- rule_level.
- rule_description.
- groups.
- mitre_ids.
- src_ip.
- src_user.
- url.
- full_log.
- raw.
- incident_id.
- is_demo.

### incidents

Important fields include:

- id.
- key.
- status.
- category.
- agent_name.
- src_ip.
- first_seen.
- last_seen.
- alert_count.
- max_level.
- wazuh_severity.
- final_severity.
- geo.
- is_demo.

### analyses

Important fields include:

- id.
- incident_id.
- model.
- prompt_version.
- verdict.
- severity.
- confidence.
- summary.
- explanation.
- mitre.
- actions.
- evidence.
- suggests_downgrade.
- latency_ms.
- tokens_in.
- tokens_out.
- error.
- created_at.

Preserve a clear relationship between alerts, incidents, and analyses.

## 13.3 Wazuh Alert Normalization

Normalize the important Wazuh fields:

- `id`
- `timestamp`
- `agent.id`
- `agent.name`
- `agent.ip`
- `rule.id`
- `rule.level`
- `rule.description`
- `rule.groups`
- `rule.mitre`
- `data.srcip`
- `data.srcuser`
- `data.dstuser`
- `data.url`
- `full_log`
- `location`
- `decoder.name`

Some fields may be absent.

Never assume all alerts have identical structures.

Validate and handle missing values.

## 13.4 Incident Grouping

The primary correlation key:

`agent + src_ip + category`

The grouping time window:

5 minutes from the last observed alert.

If source IP is unavailable, use:

`agent + rule.id`

Update:

- Alert count.
- Maximum Wazuh level.
- First seen.
- Last seen.

Do not merge unrelated alerts simply because their source IPs match.

---

# 14. MIR SAD SHIPPER

Implement the MIRSAD Shipper in Python using the standard library only.

Primary file:

`shipper/mirsad_shipper.py`

It must:

- Monitor `/var/ossec/logs/alerts/alerts.json`.
- Handle log rotation.
- Persist its reading position.
- Filter alerts with `rule.level >= MIN_LEVEL`.
- Default to level 5.
- Submit batches of up to 50 alerts or every second.
- Implement retry behavior.
- Use exponential backoff where appropriate.
- Support `follow` mode.
- Support `replay FILE --speed N` mode.
- Authenticate with `X-MIRSAD-Token`.

Deploy it as a systemd service on the Wazuh VM.

The system must be able to replay fixtures independently of the live laboratory.

Do not replace the Shipper with an Indexer polling mechanism or a Wazuh Integration process.

---

# 15. AI TRIAGE ENGINE

The AI is an advisory component.

Implement a provider abstraction:

`LLMProvider.analyze(context)`

Supported providers:

1. MockProvider.
2. ClaudeProvider.
3. OllamaProvider, optional.

Use structured JSON output validated through Pydantic.

Make provider and model configurable through environment variables.

The plan's default model configuration is:

`claude-haiku-5-5`

Keep this configurable and verify provider model availability against official provider documentation before deployment.

### 15.1 TriageResult

Implement the approved fields:

- verdict.
- severity.
- confidence.
- summary.
- explanation.
- mitre.
- recommended_actions.
- evidence.

### 15.2 AI Context Builder

Build a compact incident context containing:

- Incident counts.
- Important detection rules.
- MITRE information.
- Timeline information.
- Up to five truncated event samples.
- Source information.
- GeoIP.
- Asset context from `assets.yaml`.

### 15.3 Data Masking

Mask sensitive values before sending information to an external provider.

At minimum, handle:

- Passwords.
- Tokens.
- Email addresses.
- Sensitive authentication values.
- Suspicious long secret-like strings.

Add unit tests for masking.

### 15.4 Guardrails

Mandatory:

- Final severity is the maximum between Wazuh and AI severity.
- AI cannot automatically downgrade severity.
- Evidence field names and values must be validated against the actual context.
- Invalid evidence must be marked unverified.
- Confidence must be within 0–1.
- Output fields must have appropriate length limits.
- AI outputs must follow `AI_LANGUAGE`.

### 15.5 AI Scheduling

Use the approved settings:

- Wait 20 seconds after the last new alert.
- Maximum wait: 90 seconds.
- Analyze only incidents with `max_level >= 7`.
- Reanalyze when alert count doubles.
- Maximum three analyses per incident.
- Internal asyncio queue.
- Concurrency: 2.
- Timeout and one retry.
- Three consecutive failures trigger degraded status for five minutes.
- Apply the configured hourly call limit.
- Cache appropriate results.

When AI fails, incidents must continue to be recorded and displayed using Wazuh information.

Never hide security activity because the AI provider is unavailable.

### 15.6 Prompt Injection Protection

Treat every log and user-controlled event field as untrusted data.

The model must not follow instructions contained inside logs.

The frontend must also treat log content as data, never as executable HTML or application instructions.

Preserve the validated AI output separately from original event content.

---

# 16. BACKEND API CONTRACT

Implement and expose the documented endpoints.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/ingest/wazuh` | Wazuh batch ingestion |
| GET | `/api/incidents` | Incident list |
| GET | `/api/incidents/{id}` | Incident details and alerts |
| PATCH | `/api/incidents/{id}` | Status or note update |
| POST | `/api/incidents/{id}/analyze` | Reanalysis |
| GET | `/api/stats/overview` | Overview statistics |
| GET | `/api/stats/ai` | AI metrics and state |
| GET | `/api/map/sources` | Geographical sources |
| GET | `/api/health` | Health check |
| WS | `/ws` | Live event updates |

Support documented incident filters:

- severity.
- status.
- category.
- q.
- from.
- to.
- limit.
- cursor.

WebSocket events:

- `alert.received`.
- `incident.created`.
- `incident.updated`.
- `analysis.completed`.
- `ai.status`.

Do not create a frontend-only simulation of endpoints that are supposed to be implemented.

---

# 17. TELEGRAM NOTIFICATIONS

Implement Telegram notifications according to the project plan.

Notify high and critical incidents according to configuration.

Send:

- Severity.
- Summary.
- Source information.
- Dashboard URL.

Do not send raw security logs.

Send once per incident and again only when severity increases.

Do not flood the notification channel for every incoming alert.

---

# 18. SECURITY AND PRIVACY REQUIREMENTS

Security must apply to the backend and the frontend.

### Required protections

- Secrets must remain in environment variables.
- Never commit API keys, bot tokens, passwords, or ingestion tokens.
- Validate API requests.
- Enforce CORS configuration.
- Protect ingestion with `X-MIRSAD-Token`.
- Apply appropriate API error handling.
- Prevent accidental exposure of sensitive data.
- Mask sensitive values before external AI calls.
- Avoid storing sensitive values unnecessarily.
- Never use unsanitized event content as HTML.
- Render event descriptions as escaped text.
- Apply safe output handling to all untrusted alert fields.
- Protect raw and structured log views.
- Do not expose backend environment variables through frontend bundles.
- Avoid logging secrets or sensitive payloads.

### Frontend security

Remember that log fields may contain malicious strings, HTML fragments, scripts, or prompt injection text.

They must always be displayed safely as text.

Do not use unsafe HTML injection to render logs.

Do not expose internal stack traces to ordinary users.

Do not allow UI content to execute or interpret commands.

### AI trust boundaries

Always distinguish:

- Original Wazuh data.
- MIRSAD normalization.
- AI interpretation.
- Verified evidence.
- Unverified evidence.
- Analyst decisions.

The user must never confuse an AI-generated statement with a confirmed security fact.

---

# 19. GEOIP

Support:

- DB-IP Lite.
- GeoLite2.

Use local geolocation databases.

Record the required source attribution when DB-IP Lite is selected.

Do not call external geolocation APIs for every event.

Use actual coordinates where available.

Handle private addresses explicitly.

---

# 20. LABORATORY AND CUSTOM WAZUH RULES

Preserve the isolated VMware NAT laboratory architecture.

The approved machines are:

- `wazuh-server`.
- `endpoint-01`.
- `attacker-01`.

The endpoint provides:

- Ubuntu.
- Wazuh Agent.
- SSH.
- Nginx.
- Optional Juice Shop.

The attacker uses the isolated laboratory only.

### Approved scenarios

Ten attack scenarios:

- SSH brute force.
- SSH user enumeration.
- Brute force followed by successful authentication.
- Web path enumeration.
- SQL injection attempts.
- XSS attempts.
- Path traversal and sensitive file probes.
- Privilege escalation.
- File integrity modification.
- Port scanning.

Three benign scenarios:

- Normal web browsing.
- Normal administrator activity.
- Occasional failed password followed by successful login.

Implement safe laboratory execution controls.

Reject any target outside the approved laboratory network.

Never run attack tools against external or unauthorized targets.

### Custom Wazuh detections

Implement and test the planned custom rules:

- `100100`: Sensitive path probes.
- `100110`: Successful SSH login correlated with prior brute-force activity.
- `100120`: Port scanning detection from UFW events.
- `100130–100132`: Custom application decoder and authentication rules.

Use the approved custom rule ID range.

Use real test logs and `wazuh-logtest`.

Implement:

`wazuh/deploy.sh`

The deployment process must validate rules, report analysis warnings, and restart the manager only when the configuration is valid.

Do not silently ignore validation warnings.

---

# 21. EVALUATION AND SCIENTIFIC VALIDATION

The application must support the project's evaluation process.

Do not allow demo data to affect evaluation metrics.

Implement or preserve the evaluation dataset and Ground Truth.

Required metrics:

- Detection Rate.
- False Positive Rate.
- Time-to-Alert.
- Time-to-Analysis.
- Noise Reduction.
- Severity Accuracy.
- Verdict Accuracy.
- MITRE Match.
- Cost and Latency.
- Injection Robustness.

Support the approved comparisons:

1. Wazuh alone.
2. MIRSAD without LLM.
3. MIRSAD with LLM.
4. MIRSAD with LLM and asset context.

Keep the test configuration frozen during evaluation.

Never adjust the Ground Truth to match AI predictions.

Record failed detections and severe classification mistakes honestly.

---

# 22. FRONTEND ARCHITECTURE

Implement the frontend as a maintainable application.

Use the approved structure and technologies.

Suggested organization:

frontend/
- src/
  - app/
  - pages/
  - components/
  - components/layout/
  - components/dashboard/
  - components/incidents/
  - components/log-explorer/
  - components/compare/
  - components/maps/
  - components/charts/
  - hooks/
  - services/
  - lib/
  - types/
  - styles/
  - assets/

### Component principles

- Reusable components.
- Clear responsibilities.
- Strong TypeScript types.
- Consistent naming.
- Avoid monolithic page components.
- Avoid unnecessary abstractions.
- Avoid duplicating similar UI logic.
- Keep styling tokens centralized.
- Keep server-state management in TanStack Query.
- Avoid introducing unnecessary global state libraries.

### Required reusable components

At minimum:

- AppShell.
- Sidebar.
- Topbar.
- PageHeader.
- StatusIndicator.
- SeverityBadge.
- IncidentRow.
- IncidentTable.
- IncidentDrawer.
- EvidenceItem.
- MitreBadge.
- AIAnalysisPanel.
- LogExplorer.
- LogToolbar.
- LogEntry.
- JsonInspector.
- LiveConnectionStatus.
- KpiCard.
- TrendChart.
- SourceRanking.
- AttackMap.
- ComparisonPanel.
- EmptyState.
- LoadingSkeleton.
- ErrorState.
- Toast system.

The exact component composition should follow actual needs rather than creating unnecessary components for everything.

---

# 23. DATA AND DEMO MODE

The system must operate in:

1. Live mode.
2. Replay mode.
3. Clearly identified demonstration mode.

Demo mode should support polished presentations without an available live laboratory.

Use the approved demo seeding mechanism:

`scripts/seed_demo.py`

Every demo record must carry:

`is_demo=true`

### Demo requirements

- Realistic event types.
- Multiple severity levels.
- Several incident categories.
- Meaningful AI analysis.
- Consistent raw alerts and related incident counts.
- Realistic event timelines.
- Clearly visible DEMO indicator.

Never make demo data indistinguishable from live security intelligence.

Never include demo records in evaluation calculations.

### Mock AI

Use MockProvider for predictable local development and tests.

The interface should communicate which AI mode is active when that distinction is available.

---

# 24. RESPONSIVE DESIGN AND ACCESSIBILITY

The desktop interface is the primary target.

However, smaller screens must remain usable.

### Accessibility standards

Use WCAG 2.2 AA as the design target.

Implement:

- Sufficient contrast.
- Visible keyboard focus.
- Semantic HTML.
- Accessible labels.
- Descriptive button names.
- Keyboard-accessible navigation.
- Meaningful headings.
- Proper table structure.
- Appropriate focus behavior in drawers and dialogs.
- Usable controls at reduced viewport sizes.

Target at least:

- 4.5:1 text contrast for normal text.
- 3:1 for large text where applicable.

Do not rely solely on color for severity or status.

Provide labels and icons.

Support browser zoom up to 200% without losing essential functionality.

Respect `prefers-reduced-motion`.

Avoid rapid flashing, continuous pulsing, and distracting animated backgrounds.

---

# 25. CHART AND DATA VISUALIZATION RULES

Every chart must answer a real analytical question.

Do not add a chart because there is empty space.

Use appropriate visualization types:

| Purpose | Preferred Visualization |
|---|---|
| Activity over time | Line or area chart |
| Severity distribution | Stacked bar or clear grouped bar |
| Source comparisons | Sorted horizontal bars |
| Detailed individual data | Table |
| Single key metric | Large number + context |
| Correlated alert sequence | Timeline |
| Raw-to-incident transformation | Comparison visualization |

Strictly avoid:

- 3D pie charts.
- 3D bar charts.
- Excessively segmented donut charts.
- Dual-axis charts that create misleading comparisons.
- Unlabeled percentages.
- Decorative charts without real data.
- Excessive chart gridlines.
- Unexplained numerical values.
- Fake historical trends.

Use tooltips for additional context rather than overcrowding the primary chart.

---

# 26. MOTION AND MICRO-INTERACTIONS

Motion must improve comprehension.

Approved general transition range:

200–300ms.

Use animation for:

- Page transitions.
- Drawer opening.
- Newly received events.
- AI analysis completion.
- Status changes.
- Selected interactions.
- Meaningful signal visualization.

Do not animate every KPI continuously.

Do not continuously rotate every icon.

Do not use animated gradients as the main background.

Do not create flashing alert surfaces.

Use calm, intentional movement.

Every important interaction must work without motion as well.

---

# 27. STRICT DESIGN ANTI-PATTERNS

These restrictions are mandatory.

## Do not produce:

1. A generic admin dashboard.
2. A clone of popular websites or SIEM products.
3. A layout made almost entirely of repeated cards.
4. Deeply nested glass containers.
5. Excessive cyan borders.
6. Excessive purple gradients.
7. Neon text everywhere.
8. Full-screen radar animations.
9. Huge decorative AI robot illustrations.
10. Hacker hoodie stock images.
11. Generic cybersecurity stock imagery.
12. Repeated shield, lock, and circuit-board decorations.
13. Excessively thin fonts.
14. Tiny technical logs.
15. Monospace typography for all interface text.
16. Extremely dense tables.
17. Uncontrolled line wrapping.
18. Unclear column alignment.
19. Overlapping panels.
20. Too many simultaneous scroll areas.
21. Hidden interactions with no labels.
22. Charts with invented values.
23. Fake live connection states.
24. Demo data presented as real data.
25. Decorative actions that do nothing.
26. Empty navigation items.
27. Excessive tooltips.
28. Excessive toast notifications.
29. Unnecessary login screens or additional pages.
30. Visual tricks that reduce readability.

**A beautiful dashboard is not one with the largest number of effects. It is one where every detail feels intentional.**

---

# 28. DEVELOPMENT WORKFLOW

Do not start by generating the entire application in one unstructured pass.

Follow these implementation stages.

## Stage 1 — Repository Inspection

Before editing:

- Inspect the actual repository.
- Read its README and project configuration.
- Identify existing backend and frontend code.
- Inspect existing API schemas.
- Inspect available fixtures.
- Inspect existing brand assets.
- Identify already functioning components.
- Identify incomplete features.

Do not overwrite existing working code unnecessarily.

Do not assume that a file or endpoint exists without verifying it.

## Stage 2 — Architecture and Design Specification

Create or update:

- Architecture documentation.
- Frontend structure.
- Design tokens.
- API integration map.
- Component plan.
- Required environment variables.

Resolve inconsistencies against the approved project decisions, documenting any unavoidable issue.

## Stage 3 — Design System

Implement:

- Color tokens.
- Typography.
- Glass surfaces.
- Buttons.
- Badges.
- Tables.
- Drawers.
- Inputs.
- Log styles.
- Chart styles.
- Animations.
- Responsive rules.

## Stage 4 — Frontend Construction

Implement the five complete pages:

1. Overview.
2. Incidents.
3. Compare.
4. Live Feed.
5. Attack Map.

Use consistent layout principles but give each page a distinct functional composition.

Do not stop after completing Overview.

## Stage 5 — Backend Implementation

Complete:

- Wazuh ingestion.
- Normalization.
- Incident grouping.
- Database operations.
- GeoIP.
- AI provider integration.
- Guardrails.
- REST APIs.
- WebSocket.
- Telegram.

## Stage 6 — Integration

Connect the frontend to the actual backend.

Ensure that:

- Query cache is updated correctly.
- Live events are reflected without page reloads.
- Filters work.
- Incident details are correct.
- Status updates persist.
- AI analysis is displayed accurately.
- Compare uses related alert records.
- Demo and Replay modes are distinguishable.

## Stage 7 — Verification

Run the test suite.

Verify:

- Backend tests.
- Frontend TypeScript.
- Frontend production build.
- WebSocket reconnect behavior.
- API error behavior.
- AI failure behavior.
- Log viewer performance.
- Responsive design.
- Keyboard navigation.
- Accessibility contrast.
- No browser console errors.

## Stage 8 — Final Polish

Review the complete application as a real product.

Check:

- Alignment.
- Spacing.
- Typography.
- Empty areas.
- Table readability.
- Text truncation.
- Component consistency.
- Glass opacity.
- Color meaning.
- Page hierarchy.
- Motion behavior.

Remove anything that does not contribute to functionality, clarity, or distinctive identity.

---

# 29. TESTING AND RELIABILITY

Create meaningful tests.

### Backend

- Normalization tests.
- Incident grouping tests.
- Deduplication tests.
- AI schema validation.
- Evidence validation.
- Masking tests.
- AI provider failure tests.
- Circuit-breaker behavior.
- API tests.
- WebSocket tests.
- Telegram notification tests.

### Frontend

- Component rendering.
- Navigation.
- Filters.
- Incident drawer.
- Incident state transitions.
- Reanalysis action.
- Search behavior.
- Log pause/resume.
- JSON expansion.
- Error states.
- Loading states.
- Demo mode separation.

### Load and reliability

Test the approved stress condition of 2,000 incoming alerts within one minute.

Verify that the interface remains usable and does not lose event information.

Ensure that the Shipper resumes after interruption.

Ensure that failure of the LLM does not stop Wazuh-level incident visibility.

---

# 30. DEPLOYMENT

Use Docker Compose for MIRSAD only.

The approved application deployment contains:

- Backend service.
- Frontend service.
- Nginx serving the frontend and routing `/api` and `/ws` to the backend.
- Persistent `data/` volume.
- Health checks.
- Environment-based configuration.

Start with:

`docker compose up --build`

The application should be accessible at:

`http://localhost:8080`

Wazuh remains in its separate VMware environment.

Do not place Wazuh inside the MIRSAD Docker Compose project.

Test the deployment on a clean environment.

Provide accurate startup and troubleshooting documentation.

---

# 31. DOCUMENTATION AND REPORTING

Maintain useful project documentation.

Required documentation:

- Project README.
- Architecture diagram.
- API documentation.
- Environment configuration example.
- Setup instructions.
- Replay instructions.
- Live laboratory instructions.
- Wazuh rule documentation.
- AI prompt and guardrail documentation.
- Evaluation instructions.
- Security and privacy notes.
- Design system notes.
- Frontend screenshots.

Capture high-quality screenshots of every approved page.

Store report figures in:

`docs/report/figures/`

Ensure screenshots represent actual working application states.

Clearly identify demonstration data.

---

# 32. FINAL ACCEPTANCE CRITERIA

The work is not complete until all of the following are true.

### Product

- MIRSAD represents the approved security intelligence concept.
- The system receives Wazuh alerts.
- Related alerts become incidents.
- AI analysis is available when enabled.
- AI output is validated.
- Severity guardrails are enforced.
- Telegram handles important notifications.
- The application works in Replay mode.

### Frontend

- Exactly five approved main pages exist.
- The identity is visually distinctive.
- All pages are coherent.
- Glassmorphism is controlled.
- The typography is readable.
- Logs are professionally structured.
- Tables are comfortable to inspect.
- Navigation works.
- Filters work.
- Detail drawers work.
- Live updates work.
- Comparison is accurate.
- Attack geolocation is truthful.
- Loading, empty, error, and degraded states exist.
- The interface is responsive.
- No visual overflow or overlapping elements exists.

### Technical

- TypeScript compiles.
- Backend tests pass.
- Frontend production build succeeds.
- API integration is real.
- WebSocket behavior is correct.
- Demo data is isolated.
- AI failure does not break the system.
- Security requirements are respected.
- Docker Compose works on a clean machine.

### Final Quality Test

Show the Overview page to someone who has never seen MIRSAD.

Within five seconds, they should understand:

1. What MIRSAD is monitoring.
2. Whether the environment is experiencing serious threats.
3. Whether critical incidents exist.
4. Whether AI analysis is available.
5. Where they should investigate next.

Then show the Compare page.

They should immediately understand what MIRSAD adds over traditional Wazuh alert monitoring.

---

# 33. FINAL INSTRUCTIONS

Your work must prioritize these three objectives in this exact order:

**FIRST — PRODUCT EXPERIENCE**

Create an exceptional, original, modern security intelligence experience.

The interface must be memorable, elegant, structured, readable, and impressive.

**SECOND — TECHNICAL CORRECTNESS**

Ensure that the real data, API contracts, incident logic, AI analysis, and security guardrails are respected.

**THIRD — COMPLETENESS**

Deliver the full approved project with all five frontend pages, backend services, integrations, tests, and deployment documentation.

Do not sacrifice the quality of the frontend by treating it as a secondary layer.

Do not sacrifice the project's technical architecture for visual effects.

Do not imitate popular products.

Do not fill empty spaces with unnecessary widgets.

Do not hide complex information; organize it intelligently.

Do not make the application look like a collection of unrelated screens.

Build one coherent product with one recognizable visual identity and a clear interaction philosophy.

The result should feel like a new generation of cybersecurity intelligence software.

**MIRSAD — See Beyond the Alerts.**

### Start by inspecting the actual repository, then implement the project rather than returning only a proposal or a static design.
