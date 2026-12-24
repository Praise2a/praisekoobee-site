"""Assembles the Yellow Belt bank from batch files bank_yellow_1.py, bank_yellow_2.py ..."""
import importlib, os
_B = [m for m in ('bank_yellow_%d' % i for i in range(1, 12)) if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py'))]
ITEMS = [it for m in _B for it in importlib.import_module(m).ITEMS]
from bank_lib import check
check(ITEMS)
