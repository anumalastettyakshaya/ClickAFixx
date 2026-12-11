# ClickAFix: Originality and Feasibility Comparison

Owner: Harshita (comparison lead)
Inputs: Sanjana (geospatial), Gayathri (AI), Akshaya (technical feasibility)

Rule: every claim needs a source link and the date we checked it. Mark anything we can't verify as an assumption.

## Part 1: Existing platforms

| Product or platform                      | Country / target users | Official URL or source | Date checked | Citizen reporting (photo, GPS/manual, categories, tracking, community feed)     | Official workflow (dashboard, auto-routing, status updates, resolution evidence) | AI (category, severity, unrelated-image rejection, duplicates)         | Geospatial (map pins, jurisdiction mapping, radius matching, location verification) | Evidence type (documentation, live demo, source code, secondary) |
| ---------------------------------------- | ---------------------- | ---------------------- | ------------ | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Swachhata app                            | India, citizens        |                        |              |                                                                                 |                                                                                  |                                                                        |                                                                                     |                                                                  |
| Indian municipal grievance portal (name) | India, citizens        |                        |              |                                                                                 |                                                                                  |                                                                        |                                                                                     |                                                                  |
| FixMyStreet                              | UK and other countries |                        |              |                                                                                 |                                                                                  |                                                                        |                                                                                     |                                                                  |
| Ushahidi                                 | Global                 |                        |              |                                                                                 |                                                                                  |                                                                        |                                                                                     |                                                                  |
| Open311                                  | Global standard        |                        |              |                                                                                 |                                                                                  |                                                                        |                                                                                     |                                                                  |
| ClickAFix (ours)                         | India (demo)           | Live site and repo     | Dec 2026     | Photo, GPS or manual location, four categories, status tracking, community feed | Assigned complaints, status updates (in progress), resolution proof (planned)    | Gemini category and severity (merged), unrelated-image guard (planned) | Map pins (partial), GPS verification (planned)                                      | Live demo and source code                                        |

## Part 2: What matches, what's missing, what we propose

| Capability                     | Existing platforms | ClickAFix now          | Gap | Proposed improvement |
| ------------------------------ | ------------------ | ---------------------- | --- | -------------------- |
| Photo and location reporting   |                    | Yes                    |     |                      |
| Status tracking                |                    | Yes                    |     |                      |
| Auto-routing to departments    |                    | Yes (category mapping) |     |                      |
| AI category and severity       |                    | Partial                |     |                      |
| Unrelated-image rejection      |                    | Planned                |     |                      |
| Duplicate grouping             |                    | Planned                |     |                      |
| Community upvotes and priority |                    | Planned                |     |                      |
| Geo-verified resolution proof  |                    | Planned                |     |                      |

## Part 3: Feasibility

| Feature | Approach in our stack | Dependencies and owner | Effort (Low / Medium / High) | Risks (security, privacy, quota, GPS) | Decision (Build now / Simplify / Defer) | Fallback if it fails |
| ------- | --------------------- | ---------------------- | ---------------------------- | ------------------------------------- | --------------------------------------- | -------------------- |
|         |                       |                        |                              |                                       |                                         |                      |

## Part 4: Our three differentiators

1.
2.
3.

For each one, write the evidence that it is not already offered by the platforms in Part 1.
