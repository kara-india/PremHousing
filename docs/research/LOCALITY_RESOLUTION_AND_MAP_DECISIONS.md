# PREM locality resolution and map decisions

**Decision record: 2026-11-30.** This document records the owner's answers and implementation gates. It does not authorize production database changes.

## Phase 1

- **1.1d:** phone and Google sign-in are deferred and do not block Phase 1.
- **1.2:** launch with email/password, customer and broker onboarding, Remember me, recovery, and resumable profiles.
- **1.3:** broker approval is admin-only; MahaRERA checks are manual; staff access is role-authorized across brokers; deletion is admin-only; no self-elevation.
- **1.4:** use one shared auth context. Staff permissions derive only from trusted server-controlled metadata or equivalent secure provisioning.

## Phase 4 geography and evidence

- **4.0:** NVDA + Chrome screen-reader target; preserve keyboard/focus/contrast/reduced-motion behavior.
- **4.2:** prefer OSM for open geographic features; assess Geofabrik India extracts, targeted Overpass, and occasional deliberate Nominatim verification. Keep Mapbox as basemap; do not use public OSM tiles as unlimited production tiles. OSM neighbourhood labels do not guarantee usable boundaries.
- **4.3:** HPI is internal city-level context. Public rate colors require separate approval; asking prices, rents, and transactions remain separate.
- **4.4:** only source-reviewed straight-line distances; label as straight-line, never travel time; omit when coordinates/evidence are insufficient.
- **4.5:** no thematic polygons or 3D until boundaries and metrics are validated; preserve current map presentation meanwhile.
- **4.6:** JP North Celeste → Kashimira is the first locality-association fixture. It is not a verified property coordinate. Codex researches a repeatable free/open validation method; no fabricated coordinates.
- **4.7 / 4.12.A:** assess every broad-Mira-Road listing. Use exact/normalized project aliases, address, independent permitted corroboration, and PIN/geography only as supporting evidence. A title alone cannot auto-assign an ambiguous record. Confidence: High (strong project/address match plus corroboration), Medium (plausible/incomplete), Low (broad/ambiguous). Medium/Low remain unchanged. Prepare a reviewable report containing ID, current/proposed locality, detected project, evidence/source, confidence, rationale, and manual-review flag. Preserve history and IDs. No database write before owner review and separate approval.
- **4.8:** persist OSM POIs separately from PREM inventory with source, license, attribution, OSM ID, extraction/review dates, category, coordinates, provenance, and confidence. Initial categories: transit, hospitals, schools/colleges, parks/recreation, shopping/markets. No refresh cadence approved; recommend after coverage/update/operations assessment. Review ODbL before public distribution.

## Phase 4.12 explorer requirements

- **4.12 overall:** both distinct experiences remain in PREM; Locality Intelligence appears below Property Explorer on the homepage and remains available as a full page.
- **4.12.A:** Mira-Bhayandar is market/city context; verified neighbourhoods remain distinct. Resolve broad labels using the 4.7 evidence workflow; do not infer or overwrite.
- **4.12.B:** geographic data distinguishes Verified, Estimated, User-entered, Source-derived, and Unavailable; retain source, license, attribution, confidence, review date, plus extraction date, methodology, precision, and evidence references where applicable.
- **4.12.C:** preserve map-first design, visual identity, proportions, and interaction model. Verified property coordinates may be shown subject to privacy/precision rules; locality-only evidence contributes to locality aggregates; broad Mira Road records are market-wide and must not collapse to one misleading point. No random scatter or fabricated polygons; use zoom-appropriate aggregation and a legend distinguishing property/locality/aggregate markers.
- **4.12.D:** preserve all existing `locality_insights` records and values. Show only fields with permitted public-use rights, using read-only access and appropriate RLS. Hide fields with unresolved provenance/rights. Never invent values or claim unverified infrastructure/returns.
- **4.12.E:** retain useful zero-inventory locality discovery; keep market, broad Mira Road, and verified neighbourhoods distinct; synchronize selection, map, results, and insights.
- **4.12.F:** desktop remains map-first with accessible results/context. Mobile remains map-first with a clear List toggle and accessible panel/bottom sheet.
- **4.12.G:** keep open until production-config browser and screen-reader checks pass, classification report is reviewed, map aggregation and insights are verified, and the owner approves any production data changes.

## Consolidated backlog

- **Duplicate 4.4 ranking:** preference profiles remain explainable filters; no unsupported numeric rankings or investment scores.
- **Duplicate 4.5 POIs:** merge with 4.8; use its category priority.
- **Duplicate 4.6 acceptance:** merge into the authoritative geographic validation task.

## Preservation and release gates

Preserve all published property IDs/fields/status, all insight values, and locality master IDs. Never fill missing facts or coordinates with invented values; do not infer neighbourhood from PIN/city alone; keep exact property coordinates private where appropriate; do not change Mapbox or map-first design without approval. No paid APIs/subscriptions, production writes/migrations/bulk updates, deployments, or crawler/SQL edits are authorized here. Any reassignment must be reversible and separately approved by PREM after reviewing the report.
