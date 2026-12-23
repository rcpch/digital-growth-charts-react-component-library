import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import generate


class ChartGenerationTests(unittest.TestCase):
    def test_reviewed_files_match_the_pinned_engine(self):
        files = generate.render_files()
        expected = {
            f"cdc_{method}_{sex}_centile_data.{suffix}"
            for method in ("height", "weight")
            for sex in ("female", "male")
            for suffix in ("json", "ts")
        }
        self.assertEqual(set(files), expected)
        for name, contents in files.items():
            with self.subTest(name=name):
                self.assertTrue((generate.OUTPUT_DIR / name).read_bytes() == contents, f"Drift in {name}")

    def test_rejects_duplicate_ages_invalid_coordinates_and_wrong_centiles(self):
        start = {"l": 50, "x": 2, "y": 85}
        for invalid in ({"x": 2}, {"x": 1}, {"y": None}, {"y": float("nan")}, {"l": 75}):
            with self.subTest(invalid=invalid):
                end = {**start, "x": 3, **invalid}
                with self.assertRaisesRegex(ValueError, "Invalid cdc_child point"):
                    generate.validate_curve({"centile": 50, "data": [start, end]}, "cdc_child")

    @patch("builtins.print")
    def test_check_reports_missing_and_modified_files_without_writing(self, report):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            path = output / "chart.ts"
            with patch.object(generate, "render_files", return_value={path.name: b"expected\n"}):
                self.assertEqual(generate.generate(output, check=True), 1)
                report.assert_called_once_with("Missing or outdated: chart.ts")
                self.assertFalse(path.exists())
                path.write_bytes(b"modified\n")
                self.assertEqual(generate.generate(output, check=True), 1)
                self.assertEqual(path.read_bytes(), b"modified\n")
                self.assertEqual(generate.generate(output, check=False), 0)
                self.assertEqual(generate.generate(output, check=True), 0)

    def test_invalid_later_chart_leaves_previous_outputs_intact(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            path = output / "cdc_height_female_centile_data.json"
            path.write_bytes(b"original")
            create_chart = generate.chart_functions.create_chart

            def missing_data(*args, **kwargs):
                segments = create_chart(*args, **kwargs)
                if kwargs["sex"] == "male":
                    segments[-1]["cdc_child"]["male"]["height"][0]["data"] = None
                return segments

            with patch.object(generate.chart_functions, "create_chart", side_effect=missing_data):
                with self.assertRaisesRegex(ValueError, "Missing cdc_child male height"):
                    generate.generate(output, check=False)
            self.assertEqual(list(output.iterdir()), [path])
            self.assertEqual(path.read_bytes(), b"original")


if __name__ == "__main__":
    unittest.main()
