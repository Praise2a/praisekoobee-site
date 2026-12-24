"""Assembles the Yellow Belt bank from batch files bank_yellow_1.py, bank_yellow_2.py ..."""
import importlib, os
_B = [m for m in ('bank_yellow_%d' % i for i in range(1, 12)) if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py'))]
ITEMS = [it for m in _B for it in importlib.import_module(m).ITEMS]
from bank_lib import check
check(ITEMS)
REMOVED = {'YB-III-120'}   # duplicate of YB-III-014 found by the stem similarity check
ITEMS = [i for i in ITEMS if i['family'] not in REMOVED]
