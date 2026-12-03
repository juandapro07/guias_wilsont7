"""Variante individual E08 (Juan Daniel Paniagua): estado esperado del cupo.

Ejecutar contra la base S08 preparada (solo añade fixtures):
    python -m unittest tests.integracion_variante -v

Defecto: reclamar el cupo filtrando solo por _id (sin "estado": "disponible").
Predicción: una segunda reserva del mismo cupo ya no se rechaza como regla de
negocio. El cupo se sobrescribe dentro de la transacción, la inserción choca con
el índice único parcial uq_cupo_activo, se aborta (rollback) y el servicio informa
"pendiente" en vez de "Cupo no disponible". La integridad se salva gracias al índice,
pero la respuesta al usuario es incorrecta y lo invita a reintentar.
Corrección: restablecer el estado esperado en el filtro (valor por defecto).
"""
import unittest
from datetime import datetime, timezone
from uuid import uuid4

from ue_s08.conexion import abrir
from ue_s08.dominio import ReglaNegocio, ResultadoPendiente, Solicitud
from ue_s08.repositorio import Repositorio
from ue_s08.servicio import Servicio


class VarianteEstadoEsperado(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cliente, cls.b = abrir()
        if not cls.b.iniciativas.find_one({"_id": "INI-002"}):
            cls.cliente.close()
            raise RuntimeError("Ejecute preparar.py en una base nueva autorizada")

    @classmethod
    def tearDownClass(cls):
        cls.cliente.close()

    def setUp(self):
        self.cupo = "V-" + uuid4().hex
        self.op = "VOP-" + uuid4().hex
        self.b.cupos.insert_one({"_id": self.cupo, "estado": "disponible",
                                 "fecha_programada": datetime(2026, 12, 2, 14, tzinfo=timezone.utc),
                                 "temas": ["flujo_de_caja"]})

    def segunda_reserva(self, servicio):
        primera = servicio.ejecutar(Solicitud(self.op + "1", "reservar", self.cupo, "INI-001"))
        segunda = Solicitud(self.op + "2", "reservar", self.cupo, "INI-002")
        return primera, segunda

    def comprobar_estado(self, primera, segunda):
        cupo = self.b.cupos.find_one({"_id": self.cupo})
        self.assertEqual(cupo["estado"], "reservado")
        self.assertEqual(cupo["asesoria_id"], primera["asesoria_id"])      # rollback: sigue la primera
        self.assertEqual(self.b.asesorias.count_documents({"cupo_id": self.cupo, "estado": "programada"}), 1)
        self.assertIsNone(self.b.operaciones.find_one({"_id": segunda.id_operacion}))

    def test_1_variante_defectuosa_clasifica_mal(self):
        servicio = Servicio(self.cliente, Repositorio(self.b, exigir_estado_disponible=False))
        primera, segunda = self.segunda_reserva(servicio)
        with self.assertRaises(ResultadoPendiente):        # debería ser ReglaNegocio
            servicio.ejecutar(segunda)
        self.comprobar_estado(primera, segunda)

    def test_2_regresion_con_estado_esperado(self):
        servicio = Servicio(self.cliente, Repositorio(self.b))
        primera, segunda = self.segunda_reserva(servicio)
        with self.assertRaisesRegex(ReglaNegocio, "Cupo no disponible"):
            servicio.ejecutar(segunda)
        self.comprobar_estado(primera, segunda)


if __name__ == "__main__":
    unittest.main(verbosity=2)
