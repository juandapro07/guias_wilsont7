import csv,unittest
from pathlib import Path
from contrato import *
CORTE="2026-12-03T12:00:00.000Z"
class Pruebas(unittest.TestCase):
    def setUp(self):
        with Path(__file__).with_name("asesorias_demo.csv").open() as f:self.d=list(csv.DictReader(f))
    def test_demo(self):self.assertEqual(validar(self.d,CORTE),3)
    def test_duplicado(self):
        with self.assertRaises(ValueError):validar(self.d+self.d,CORTE)
    def test_tipo(self):
        with self.assertRaises(ValueError):filtro({"estado":"programada"})
    def test_fecha(self):
        with self.assertRaises(ValueError):instante("2026-12-03")
    def test_doble(self):
        self.d[2]["cupo_id"]="C-001"
        with self.assertRaises(ValueError):validar(self.d,CORTE)
    def test_corte(self):
        with self.assertRaises(ValueError):validar(self.d,"2026-11-01T00:00:00.000Z")
    def test_campo_extra(self):
        self.d[0]["telefono"]="x"
        with self.assertRaises(ValueError):validar(self.d,CORTE)
