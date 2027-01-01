# R21: Centile spacing

Use two-thirds SD spacing for `cole-nine-centiles` on every growth reference. Marcus Baw made this decision on 1 January 2027. [R25](roadmap.md#planned-and-completed-work) tracks implementation.

## The rule

The [UK nine-centile chart](https://growth.rcpch.ac.uk/integrator/client-specification/#the-uk-nine-centile-chart-format) uses rounded names for lines spaced exactly two-thirds of a standard deviation apart. Use the fractions in [Cole’s 1994 paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC2539730/) before rounding for display. This follows [Tim Cole’s advice on the UK references](https://github.com/rcpch/digital-growth-charts-react-component-library/pull/267#issuecomment-5859024164) and [his recommendation on consistent spacing](https://github.com/rcpch/digital-growth-charts-react-component-library/pull/267#issuecomment-5867773355).

| Chart label | 0.4th | 2nd | 9th  | 25th | 50th | 75th | 91st | 98th | 99.6th |
| ----------- | ----- | --- | ---- | ---- | ---- | ---- | ---- | ---- | ------ |
| SDS         | −8/3  | −2  | −4/3 | −2/3 | 0    | +2/3 | +4/3 | +2   | +8/3   |

Centre each Cole “on or near” band on its line. A [quarter of a centile space](https://growth.rcpch.ac.uk/integrator/client-specification/#definitions-and-terminology-of-centile-bands) is 1/6 SD. For example, +1.85 SD falls within 1/6 SD of +2, so it is on or near the 98th.

Keep the calculated SDS and percentile of a measurement. At ±2 SD the percentiles are about 2.275 and 97.725. A request for the literal 2nd and 98th percentiles gives approximately ±2.053749 SD. Preserve custom percentile lists, explicit SDS lists and the published percentile sets used by other formats.

## Where the component differed

The [component selects local curves](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/functions/getDomainsAndData.ts#L725-L951) and [plots the stored coordinates](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/CentileChart/CentileChart.tsx#L612-L628). The 41 centile datasets and four BMI SDS datasets had identical values in v7.7.4 and `c8353c8`. The table shows the spacing of the plotted 2nd and 98th lines in SD, rounded to three decimal places. UK-WHO includes both UK90 segments.

| Bundled chart                                               | Boys           | Girls        | Required spacing         |
| ----------------------------------------------------------- | -------------- | ------------ | ------------------------ |
| UK-WHO length and height                                    | ±2.054         | ±2.054       | Cole, ±2                 |
| UK-WHO weight, head circumference and BMI                   | ±2             | ±2           | Cole, ±2                 |
| UK and Ireland Down syndrome height and BMI                 | ±2.054         | ±2           | Cole, ±2                 |
| UK and Ireland Down syndrome weight and head circumference  | ±2             | ±2           | Cole, ±2                 |
| Turner syndrome height                                      | Not applicable | ±2           | Cole, ±2                 |
| CDC extended BMI                                            | +2.054 only    | +2.054 only  | Published 98th           |
| Other CDC charts, standalone WHO and US Down syndrome (AAP) | Neither line   | Neither line | Keep each percentile set |

[DSMIG describes the UK and Ireland nine-centile charts](https://www.dsmig.org.uk/information-resources/growth-charts/). The [US Down syndrome charts](https://www.cdc.gov/birth-defects/hcp/down-syndrome-growth-charts/) use the 5th to 95th centiles.

### Four datasets need different spacing

- UK-WHO height: [boys](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/chartdata/uk_who_height_male_centile_data.ts#L2409-L2411) and [girls](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/chartdata/uk_who_height_female_centile_data.ts#L2284-L2288). At 14.25 years the boys’ 98th is 181.2469 cm. The Cole line is 180.8004 cm.
- UK and Ireland Down syndrome: boys’ [height](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/chartdata/trisomy21_height_male_centile_data.ts#L1738-L1742) and [BMI](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/chartdata/trisomy21_bmi_male_centile_data.ts#L1860-L1862). At 18.75 years the boys’ BMI 98th is 42.0583 kg/m². The Cole line is 40.9885 kg/m².

All 4,860 UK-WHO height points match `rcpchgrowth` 4.3.3 with literal percentiles. [PR #267](https://github.com/rcpch/digital-growth-charts-react-component-library/pull/267/commits/db3b90c7279cbfacb11d76b4c23f2b9d469615c8) changes five lines. The 0.4th, 25th and 75th still use literal percentiles. For example, the [0.4th says `sds: -2.67`](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/chartdata/uk_who_height_male_centile_data.ts#L9-L14) but the coordinates match −2.6521 SD.

At shared ages, 1,620 points on those three lines and 27 median points still differ from the Cole output of `rcpchgrowth` 4.6.6. Both methods use zero SD at the median. Check the [two-week join](https://github.com/rcpch/digital-growth-charts-react-component-library/pull/338), age grids and changes in the reference tables separately.

### CDC extended BMI needs a metadata correction

The [boys’](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/chartdata/cdc_bmi_male_centile_data.ts#L9939-L9946) and [girls’](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/chartdata/cdc_bmi_female_centile_data.ts#L9939-L9946) files say `sds: 2.0` for the 98th. All 438 points match the `P98` column in the [CDC data](https://www.cdc.gov/growthcharts/extended-bmi-data-files.htm). Keep those coordinates. For boys aged 24 months, `P98` is 20.4957 kg/m² and `Z2` is 20.3657 kg/m².

## Where the engine and API differed

- **Chart generation.** In [`rcpchgrowth` 4.6.6](https://github.com/rcpch/rcpchgrowth-python/blob/v4.6.6/rcpchgrowth/chart_functions.py#L165-L228), only `create_uk_who_chart` honours `cole-nine-centiles`. The Turner, UK Down syndrome, CDC, AAP and WHO constructors set `cole_method = False` even when asked for Cole spacing.
- **Band text.** [`quarter_distances`](https://github.com/rcpch/rcpchgrowth-python/blob/v4.6.6/rcpchgrowth/centile_bands.py#L77-L100) centres every band on a literal percentile. It places +1.85 SD between the 91st and 98th. [`Measurement`](https://github.com/rcpch/rcpchgrowth-python/blob/v4.6.6/rcpchgrowth/measurement.py#L292-L347) also selects Cole labels for every non-CDC reference. The [tooltip](https://github.com/rcpch/digital-growth-charts-react-component-library/blob/v7.7.4/src/functions/tooltips.ts#L306-L324) can therefore name lines missing from standalone WHO and AAP charts. Check both corrected and chronological ages.
- **API coordinates.** The [server](https://github.com/rcpch/digital-growth-charts-server/blob/61b8faf0e347db6bc0ea97669f74ba57123d9f23/main.py#L171-L202) keeps existing chart files at startup. All 164 named charts at that revision match 4.3.4 output, although [the server pins 4.6.6](https://github.com/rcpch/digital-growth-charts-server/blob/61b8faf0e347db6bc0ea97669f74ba57123d9f23/requirements/common-requirements.txt#L11). Compare the [named and custom responses](https://github.com/rcpch/digital-growth-charts-server/blob/61b8faf0e347db6bc0ea97669f74ba57123d9f23/routers/ukwho.py#L208-L239) separately.

A clinician could interpret the same measurement differently from the curve and the tooltip. For [hazard 49](https://github.com/rcpch/digital-growth-charts-documentation/issues/49), check synthetic measurements on either side of each line and band boundary against the actual API response, plotted coordinates and tooltip. Record the versions and visual review with the implementation.
