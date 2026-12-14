"""Confere os arquivos gerados contra uma extração independente dos PDFs."""
import json
import re
import subprocess
import unittest
from scripts.importar_si_e_perfis import ROOT, profile


class PerfisTest(unittest.TestCase):
    def test_fontes_e_periodos(self):
        profiles = json.loads((ROOT / 'data/curriculos.json').read_text())
        periods = json.loads((ROOT / 'data/periodos.json').read_text())
        for course, saved in profiles.items():
            with self.subTest(course=course):
                self.assertEqual(profile(saved['fonte']), saved)
                text = subprocess.check_output(
                    ['pdftotext', '-layout', str(ROOT / saved['fonte']), '-'], text=True)
                codes = re.findall(r'^\s*([A-Z]{2,5}\d{3,4})\s', text, re.M)
                self.assertEqual(set(codes), {c['codigo'] for c in saved['componentes']})
                self.assertEqual(len(codes), len(saved['componentes']))
                self.assertEqual(
                    sorted(n for names in periods[course].values() for n in names),
                    sorted(saved['obrigatorias']))
                # Os subtotais das seções incluem eletivas e obrigatórias.
                self.assertEqual(sum(map(int, re.findall(r'CH Total:\s*(\d+)h', text))),
                                 sum(c['cargaHoraria'] for c in saved['componentes']))


if __name__ == '__main__':
    unittest.main()
