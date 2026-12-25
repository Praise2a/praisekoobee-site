"""Assembles the Green Belt bank: the 18 sample families plus the computed and concept families (batches bank_green_gen, c1, c2, c3).
Targets are three times each exam domain count: 33, 60, 60, 54, 48, 45 = 300. Machine-checked only; no reviewer yet."""
import bank_green, bank_green_gen, bank_green_c1, bank_green_c2, bank_green_c3
from bank_lib import check
DOMS = ['I', 'II', 'III', 'IV', 'V', 'VI']
ITEMS = list(bank_green.ITEMS)
for d in DOMS: ITEMS += bank_green_gen.OUT[d]
ITEMS += bank_green_c1.ITEMS_I + bank_green_c1.ITEMS_II + bank_green_c2.ITEMS_III + bank_green_c2.ITEMS_IV + bank_green_c3.ITEMS_V + bank_green_c3.ITEMS_VI
check(ITEMS)
TARGET = {'I': 33, 'II': 60, 'III': 60, 'IV': 54, 'V': 48, 'VI': 45}
if __name__ == '__main__':
    from collections import Counter
    c = Counter(i['domain'] for i in ITEMS); print(len(ITEMS), dict(c), {d: c[d] - TARGET[d] for d in DOMS})
