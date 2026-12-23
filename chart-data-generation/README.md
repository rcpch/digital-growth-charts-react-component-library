# Chart data generation

`s/generate-chart-data` reproduces the bundled CDC height and weight curves for both sexes from the `rcpchgrowth` release pinned in `requirements.txt`. The component renders these curves locally. No API server is needed.

Run these commands from the repository root with Python 3 and `venv` available. The first command sets up an isolated environment.

```sh
s/generate-chart-data --check
chart-data-generation/.venv/bin/python -B chart-data-generation/test_generate.py
```

`--check` reports missing or changed files and exits non-zero without writing chart data. To regenerate the eight files, run `s/generate-chart-data` and inspect `git diff -- src/chartdata/`. For any difference, identify the affected ages, magnitude and cause. Stop for maintainer review before committing changed clinical values and verify rendering in Storybook.

## Output shape

Each `MANIFEST` entry writes two files:

- `<name>.json` - the raw data (`create_chart()`'s return value, with the always-empty/unlicensed `fenton` segment dropped).
- `<name>.ts` - a thin, also-generated wrapper that imports the JSON and re-exports it as a typed `ReferenceGroup` constant, so no consumer import site changes.

## Coverage

The four entries in `MANIFEST` use `THREE_PERCENT_CENTILES`. All 9,144 points match the original TypeScript data. Check each additional mapping against its original data, including the segment boundaries. The generator does not check unmapped files (see [R13 and R14](../spec/roadmap.md)).

Two CDC mappings remain under review with `rcpchgrowth` 4.6.5:

- BMI: `[3, 5, 10, 25, 50, 75, 85, 90, 95, 98, 99, 99.9, 99.99]` reproduces the centile set. The infant segment returns `data: []` where the committed file has `data: null`.
- Head circumference (OFC): `[3, 10, 25, 50, 75, 90, 97]` reproduces the centile set. The second age is `0.0417` years where the committed file has `0.0192`.
