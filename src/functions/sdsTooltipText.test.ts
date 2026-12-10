import { sdsTooltipText, SDS_TERM_AREA_NAME } from './sdsTooltipText';
import { ukWhoMaleWeight } from '../testParameters/measurements/generated/ukWhoMaleWeight';
import { cdcMaleBmi } from '../testParameters/measurements/generated/cdcMaleBmi';
import { prematureTwentyTwoWeeksWeight } from '../testParameters/measurements/prematureTwentyTwoWeeks';
import { Measurement } from '../interfaces/RCPCHMeasurementObject';

// Victory's voronoi container calls the labels function with props whose `datum` is the
// original data object plus Victory's own fields (`childName`, `_x`, `_y`, ...).
const asVoronoiProps = (childName: string, point: object, y: number | null | undefined) => ({
    datum: { ...point, childName, _y: y },
});

const measurementPoint = (measurement: Measurement, ageType: 'chronological' | 'corrected', method = 'weight') => {
    const plotted = measurement.plottable_data.sds_data[`${ageType}_decimal_age_data`];
    return asVoronoiProps(`${ageType}-${method}-scatter`, measurement, plotted.y);
};

describe('sdsTooltipText', () => {
    describe('measurements', () => {
        test('describes a chronological measurement', () => {
            const label = sdsTooltipText(measurementPoint(ukWhoMaleWeight[1], 'chronological'));
            expect(label).toContain('Weight SDS: ');
            expect(label).toContain('Chronological Age: ');
        });

        test('describes a corrected measurement', () => {
            const label = sdsTooltipText(measurementPoint(prematureTwentyTwoWeeksWeight[1], 'corrected'));
            expect(label).toContain('Weight SDS: ');
            expect(label).toMatch(/Corrected (Gestational )?Age: /);
        });
    });

    // Issue #318, bug 2: the API returns a null SDS when the reference has no data, and
    // Victory's Flyout throws "props[y] is undefined" if a label is returned for such a point.
    describe('measurements with no SDS', () => {
        test('draws no tooltip for a UK-WHO measurement below 23 weeks gestation', () => {
            const birthAt22Weeks = prematureTwentyTwoWeeksWeight[0];
            expect(birthAt22Weeks.plottable_data.sds_data.corrected_decimal_age_data.y).toBeNull();
            expect(sdsTooltipText(measurementPoint(birthAt22Weeks, 'corrected'))).toBeUndefined();
        });

        test('draws no tooltip for a CDC BMI measurement under 2 years', () => {
            const bmiUnderTwo = cdcMaleBmi.find(
                (m) => m.plottable_data.sds_data.chronological_decimal_age_data.y === null,
            ) as Measurement;
            expect(bmiUnderTwo).toBeDefined();
            expect(sdsTooltipText(measurementPoint(bmiUnderTwo, 'chronological', 'bmi'))).toBeUndefined();
            expect(sdsTooltipText(measurementPoint(bmiUnderTwo, 'corrected', 'bmi'))).toBeUndefined();
        });

        test('draws no tooltip when y is missing altogether', () => {
            expect(
                sdsTooltipText(asVoronoiProps('chronological-weight-scatter', ukWhoMaleWeight[1], undefined)),
            ).toBeUndefined();
        });
    });

    // Issue #318, bug 1 (customer-reported): hovering the shaded term area threw
    // "undefined is not an object (evaluating 'datum.datum.measurement_calculated_values.chronological_sds')".
    describe('shaded term area', () => {
        const termAreaText = 'Babies born in this shaded area\nare term.';
        const termAreaPoint = { x: -0.057494866529774126, y: 2, y0: -2, l: termAreaText };

        test('shows the term area explanation', () => {
            expect(sdsTooltipText(asVoronoiProps(SDS_TERM_AREA_NAME, termAreaPoint, 2))).toBe(termAreaText);
        });

        test('draws no tooltip for any other series that is not a measurement', () => {
            // Victory's automatic name for an unnamed series, which is what the term area had before
            expect(() => sdsTooltipText(asVoronoiProps('chart-area-0', termAreaPoint, 2))).not.toThrow();
            expect(sdsTooltipText(asVoronoiProps('chart-area-0', termAreaPoint, 2))).toBeUndefined();
            expect(sdsTooltipText(asVoronoiProps('corrected-weight-something', termAreaPoint, 2))).toBeUndefined();
        });
    });

    test('describes the mid-parental height SDS line', () => {
        expect(sdsTooltipText(asVoronoiProps('mid-parental-sds', { x: 10, y: 0.5 }, 0.5))).toBe(
            'Midparental Height SDS: +0.5',
        );
    });
});
