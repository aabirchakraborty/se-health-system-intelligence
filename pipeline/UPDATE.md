# Weekly data update: South East Health System Intelligence

This folder lets a scheduled Claude run refresh the app's data. Everything is public, aggregate NHS data. **Never add patient-level data.**

## How a run works
1. Read this file and `manifest.json` (same folder) from the artifact.
2. For each source in the manifest, open its publication page in the built-in browser and find the latest period published. Compare with `period` in the manifest.
3. For every source with a newer period: download the file in the browser (NHS sites are not reachable from the cloud shell), extract only the rows the app needs (the 17 South East acute trusts, the four ICBs, South East and England, plus the tertiary trusts for `tert`), print them as compact JSON with a checksum `(cs*31+charCode) mod 1e9+7`, write them into the raw file named in the manifest, and check the checksum.
4. Rebuild the data file(s) named in `builds` with the scripts in `scripts/` (copy the artifact's files into a working folder first; scripts read `raw/` and write the app's `series_*.js` files). Where no script exists, edit the named data file directly, keeping its structure.
5. Checks before saving (all must pass):
   - every trust code still present; no NaN, null where a value was before, or negative counts;
   - South East = sum of its trusts for counts; England within 0.5% of the publisher's headline figure;
   - the app opens in a headless browser on every tab and Data section with no console errors (desktop 1280 px and phone 390 px);
   - the latest period label in the app's notes and source lines is updated (search for the old month name).
5a. If any flow source changed, regenerate `plan90_data.js` (the 90% plan used by the executive summary) with `scripts/export_plan90.py`: serve the app folder locally and run it headlessly; it reads `window.apPlan90` from the Flow tab for the South East, each ICB and each trust.
6. If all checks pass, publish the changed files to the artifact and update `period` in `manifest.json`. If any check fails, publish nothing for that source and report it.
6a. Save the same changed files to the private GitHub repository aabirchakraborty/se-health-system-intelligence: attach it with push access, clone it, copy the changed files in, commit with a message naming the sources and periods, and push to main.
7. Write a short report: sources updated (old → new period), sources with nothing new, sources that failed and why.

Do not change the app's layout, wording or assumptions during an update. Do not update the public Flow app (a separate artifact) unless asked.
