# South East Health System Intelligence

An app for the 17 acute trusts and four ICBs in NHS England South East, built entirely from published, aggregate NHS data. It holds no patient-level data.

**Owner:** Aabir Chakraborty, Medical Director (Commissioning), NHS England South East.

## What it covers

| Tab | What it shows |
|---|---|
| Executive summary | Flow and elective plan for any provider or ICB: trends, forecasts, flow costs and workforce, quality table |
| Flow | Corridor care, front door, beds, discharge and community capacity; a costed plan per ICB and trust to reach 90% occupancy with no corridor care |
| Elective | Waiting lists and RTT projections against the national standards, by trust and specialty; surgery, day case, length of stay and clinical audits |
| Quality | Mortality, CQC, cancer, patient experience, infections, maternity, stroke, hip fracture, soft intelligence |
| Finance | Highlights, system and trust position, savings, deficit support, relative cost |
| Workforce | Staff in post, doctors by specialty and grade, estimated pay cost against activity, English tertiary centres as comparators |
| Data | Recommendations, sources, data quality and data guide for every domain, plus model settings |

## Running it

It is a static site. Serve the folder with any web server and open `index.html`, for example:

```
python3 -m http.server 8000
```

Flow and Quality load in frames from `flow/` and `quality/`.

## Data and updates

All sources are listed in the app's Data tab. `pipeline/` holds the update guide (`UPDATE.md`), the list of sources and their latest periods (`manifest.json`), the build scripts and the raw extracts. A weekly scheduled run checks each publisher for new releases and updates the app when every check passes.

## Caveats

Figures are estimates from public data for asking questions, not verdicts. Elective recovery is not costed from public data: that needs Model Hospital, GIRFT and Waiting List Minimum Data Set data with commissioning data. See the Data tab for each domain's known issues.
