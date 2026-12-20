# South East Urgent Care Flow – data guide for BI and IT

Owner: Aabir Chakraborty, Medical Director (Commissioning), NHS England South East
Version: 12 December 2026

## In one paragraph

Every number in this app comes from **published NHS England statistics** (plus the CQC care directory and ONS population estimates). There is **no patient-level data**, no NHS number, no record-level extract and no live connection to any system. The data are aggregate counts for trusts, ICBs, councils, the South East and England, typed into plain JavaScript files in this folder. The only data users add are **their own plans** (actions, projections and free text) in the "ICB and provider plans" tab. Those are kept in the browser's local storage on the user's own machine unless your hosting changes that. Applying information-governance and data-safety rules is for your team; this guide tells you what is there and where it came from.

## Where the data sit in the folder

| File | What it holds | Rows | Period |
|---|---|---|---|
| `data.js` → `flow` | Headline figures by trust, ICB, region, England: handovers, A&E 4h/12h, corridor care, G&A beds, ready-to-leave patients and delays by pathway (P0–P3), delay reason groups | 23 | October 2026 (beds: Jul–Sep 2026) |
| `data.js` → `detail` | Detail for the same organisations: A&E attendances and breaches by type, decision-to-admit waits, handover time bands, 37 sitrep delay reasons and their estimated cost, discharge destinations, long stays, daily corridor-care min/max/zero days | 23 | October 2026 |
| `data.js` → `community` | Intermediate care (community beds, P2): beds, occupancy, admissions, discharges, length of stay, delay reasons | 16 | October 2026 |
| `data.js` → `councils` | Discharge-ready-date delays by council of residence | 20 | September 2026 |
| `data.js` → `catchment` | Share of each trust's discharges going to each council (used to share delays between councils) | 71 | September 2026 |
| `data.js` → `trusts`, `regions` | Delays by pathway for SE trusts and all English regions | 16 / 8 | October 2026 |
| `data.js` → `england_trusts` | All English acute trusts: corridor care, beds, delays (used for the England comparisons and the "national pattern") | 117 | October 2026 |
| `data.js` → `carebeds` | Care home beds for older people per council and people aged 75+/85+ | 19 | CQC 1 Dec 2026; ONS mid-2025 |
| `trend.js` | 13-month trends (Nov 2025 – Nov 2026): A&E 4h, 12h waits from decision to admit, ready-to-leave patients, average delay, ED and ward corridor care | – | Nov 2025 – Nov 2026 |
| `series.js` → `TKS` | Monthly series for the time bar and **Trends** charts: A&E 4-hour (all and type 1), 12-hour waits (from arrival; from decision to admit), emergency admissions, ready-to-leave patients, corridor care, G&A beds and occupancy (quarterly), RTT, diagnostics, cancer. England, South East, ICBs and the 17 trusts, plus the middle half of English trusts where available. Projections for Dec 2026 – Mar 2027 are marked as such | – | Nov 2024 – Nov 2026 (series vary; see each source) |
| `trendkit.js`, `ftrend.js`, `ftrend2.js` | The time bar, trend buttons and trend explorer. `ftrend.js` rewrites the headline table for the month chosen on the time bar before the app draws; nothing is stored except the chosen month, in this browser tab | – | – |
| `journey.js` → `apFD` | Virtual ward capacity/occupancy and urgent community response (2-hour) by ICB | 6 | October 2026 |
| `journey.js` → `apMS` | Seasonal multipliers for type 1 attendances and admissions by month, flu-season uplift | – | Derived from historical monthly A&E (NHS England) |
| `models/index.html` → `BASE` | Starting position for each organisation in the plans tab (beds, occupancy, corridor care, etc.), copied from the files above | – | October 2026 |
| `core.js` → `apSrc`, `apFreq` | The source line shown in every tooltip in the app. If you change data, change these lines too | – | – |

`data_dictionary.csv` lists every field (236) with its meaning, source and period.

## Sources (all public)

| Topic | Publisher and collection | Where to find it | How often |
|---|---|---|---|
| A&E 4-hour and 12-hour, attendances, admissions | NHS England, A&E Attendances and Emergency Admissions (monthly) | england.nhs.uk → Statistics → A&E Waiting Times and Activity | Monthly, 2nd Thursday |
| Ambulance handovers | NHS England, handover delays from the Daily Ambulance Collection (UEC daily sitrep) | england.nhs.uk → Statistics → Urgent and Emergency Care Daily Situation Reports | Monthly with A&E |
| Corridor care (ED over 45 min; ward patients outside a bed space at 8am) | NHS England, UEC daily sitrep, corridor care (experimental, from May 2026; latest month provisional) | Same UEC sitrep page | Monthly |
| Ready-to-leave patients (NCTR), delays by pathway, reasons, destinations | NHS England, Acute Discharge Situation Report | england.nhs.uk → Statistics → Discharge Delays (Acute) | Monthly |
| Intermediate care (P2 beds) | NHS England, Intermediate Care data collection | england.nhs.uk → Statistics (community / intermediate care) | Monthly |
| Discharge ready date by council | NHS England, Discharge Ready Date statistics (from SUS) | england.nhs.uk → Statistics → Discharge Delays | Monthly, about 6 weeks behind |
| G&A beds | NHS England, KH03 Bed Availability and Occupancy | england.nhs.uk → Statistics → Bed Availability and Occupancy | Quarterly |
| Virtual wards; 2-hour urgent community response | NHS England, virtual ward capacity and occupancy; Community Services Data Set (UCR) | england.nhs.uk → Statistics; NHS England Digital (CSDS) | Monthly |
| Care home beds | CQC care directory with filters (active locations, service user band "older people") | cqc.org.uk → About us → Using CQC data | Monthly |
| Population 75+ / 85+ | ONS mid-year population estimates, local authority | ons.gov.uk | Annual |

Please confirm exact page names when you refresh: NHS England sometimes moves or renames pages.

## What we did to the published figures

1. **Selected** the South East trusts, the four ICBs, the South East region and England.
2. **Summed** trust figures to ICB where the ICB row is missing or uses pre-April 2026 codes. ICB A&E figures follow where each department is, so renamed sites (for example, S3B7B and O1Z4D) are mapped to QRL.
3. **Averaged** daily collections over the month (corridor care, ready-to-leave patients).
4. **Calculated** rates: per 100 beds, per 1,000 people aged 75+, shares of attendances.
5. **Estimated** costs of delayed bed days as bed days × a standard unit cost (stated in the app). These are estimates, not accounts.
6. **Modelled**: the scenario and plan tabs project forward from these figures with stated assumptions (seasonality, flu, beds freed by each action). Projections are clearly marked as such in the app.

No figure has been changed by hand beyond these steps. Where a published figure looks wrong, the app flags it ("Looks wrong" in the tooltip) and keeps the published value.

## Monthly refresh (about half a day once the files are in hand)

1. Download the new month's files from the pages above.
2. Rebuild `flow`, `detail`, `trusts`, `regions`, `england_trusts` and `community` for the new month, with the same columns as now (see `data_dictionary.csv`). Keep the column names; the app reads them by name.
3. Add the new month to the end of each array in `trend.js` and drop the oldest month, so 13 months show. Rebuild `series.js` with the new month (the build script adds it to every series and moves the projection window on).
4. Update the period text in `core.js` (`apSrc` and `apFreq`) and the header of `trend.js`.
5. Update `BASE` in `models/index.html` (or ask the app owner to regenerate it).
6. Check (below), then replace the files on the server.

Councils/catchment (discharge ready date) and KH03 refresh less often; update them when new data are published.

## Checks after a refresh

- England ready-to-leave total matches NHS England's published headline figure.
- South East ED corridor care equals the sum of its trusts.
- Each ICB equals the sum of its trusts for counts (handovers, attendances, breaches, beds, delays).
- No trust is missing a month in `trend.js` (a gap shows as a blank, not zero).
- Open the app: the Data tab → Data quality lists the period for each source; it should show the new month.
- Spot-check three trusts against the published spreadsheets.

## What users type in

- **Plans tab**: actions, projected beds and dates, owners, free-text notes, regional review ratings and sign-off. Stored in the browser (`localStorage`, key `seuec_plans_v2`) unless your hosting adds a shared store. Users can export to Excel and back up/restore a `.json` file.
- **Feedback button** (bottom right): free text sent to the app owner. In a hosted copy, set the address in `config.js` (`feedbackEmail`); with no address, the button copies the text for the user to paste into an email.
- Users are told not to type patient-identifiable or confidential information. Your IG rules on retention, access and audit apply to anything stored.

## Outside connections

None, other than what you choose to host. The packaged copy loads d3 and SheetJS from the local `vendor/` folder. It makes no network calls; this was tested with all network traffic blocked.

## Contact

Questions about the data or the models: Aabir Chakraborty (app owner). Use the Feedback button for fixes.

## Finance, staff and elective waits tab (added 19 December 2026)
Files: `series_res.js` (trend series), `res.js` (views, shared with the quality dashboard and the Resources and Recovery app), `fres.js` (tab wiring).
Sources: NHS England financial performance reports (quarterly, Oct 2024 to Sep 2026); NHS Oversight Framework Q2 2026/27;
RTT full monthly extracts (Nov 2024 to Oct 2026); NHS Workforce Statistics (Nov 2024 to Sep 2026); NHS Sickness Absence Rates (Nov 2024 to Aug 2026).
To refresh, rebuild `series_res.js` from the new published files and replace it here and in the other two apps.
