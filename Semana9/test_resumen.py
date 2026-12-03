"""Prueba del resumen del extracto (denominador correcto). Sin servidor."""
import unittest
from pathlib import Path

from resumen_csv import resumir

CORTE = "2026-12-03T12:00:00.000Z"


class Resumen(unittest.TestCase):
    def test_demo(self):
        r = resumir(Path(__file__).with_name("asesorias_demo.csv"), CORTE)
        self.assertEqual((r["filas"], r["iniciativas_distintas"], r["cupos_distintos"]), (3, 2, 2))
        self.assertEqual((r["programadas"], r["canceladas"]), (2, 1))
        # Error frecuente: dividir 1 cancelación entre 2 cupos daría 1/2. La unidad es la asesoría: 1/3.
        self.assertEqual(r["proporcion_cancelacion"], "1/3")

    def test_corte_anterior_rechaza(self):
        with self.assertRaises(ValueError):
            resumir(Path(__file__).with_name("asesorias_demo.csv"), "2026-11-01T00:00:00.000Z")


if __name__ == "__main__":
    unittest.main(verbosity=2)
