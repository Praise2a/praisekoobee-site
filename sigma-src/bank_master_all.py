"""Master Black Belt practice bank: computed families plus concept families, 300 in all. Original wording, machine-checked only.
Domains I to VI are 60, 60, 45, 30, 30 and 75, so a 100-question attempt draws 20, 20, 15, 10, 10 and 25."""
import warnings; warnings.filterwarnings('ignore')
import bank_master_gen1, bank_master_gen2, bank_master_gen3, bank_master_c1, bank_master_c2, bank_master_c3, bank_master_c4
from bank_master_lib import OUT, OUTC, DOMS
from bank_lib import check
import bank_master_balance; bank_master_balance.apply(OUTC)
TARGET = {'I': 60, 'II': 60, 'III': 45, 'IV': 30, 'V': 30, 'VI': 75}
DRAW = {'I': 20, 'II': 20, 'III': 15, 'IV': 10, 'V': 10, 'VI': 25}
# repeated templates: keep the first two of a triple (content pass 2026-12-25)
TRIPLES = {('I', 'Net present value'): 2, ('II', 'Belt coverage'): 2, ('III', 'PERT estimate'): 2, ('III', 'PERT standard deviation'): 2, ('III', 'Critical path'): 2,
           ('III', 'Probability of finishing by a date'): 2, ('III', 'Earned value: CPI'): 2, ('III', 'Earned value: SPI'): 2, ('IV', 'Class planning'): 2, ('VI', 'Design size'): 2}
for (d, o), keep in TRIPLES.items():
    same = [i for i in OUT[d] if i['objective'] == o]
    assert len(same) > keep, (d, o)
    for i in same[keep:]: OUT[d].remove(i)
ITEMS = []
for d in DOMS: ITEMS += OUT[d] + OUTC[d]
POS = check(ITEMS)
COUNTS = {d: len(OUT[d]) + len(OUTC[d]) for d in DOMS}
assert COUNTS == TARGET, COUNTS
assert len(ITEMS) == 300
if __name__ == '__main__': print(len(ITEMS), COUNTS, POS)
