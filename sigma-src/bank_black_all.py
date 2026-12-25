"""Black Belt practice bank: computed families plus concept families, 450 in all. Machine-checked only."""
import warnings; warnings.filterwarnings('ignore')
import bank_black_gen1, bank_black_gen2, bank_black_c1, bank_black_c2, bank_black_c3, bank_black_c4
from bank_black_lib import OUT, OUTC, DOMS
from bank_lib import check
TARGET = {'I': 36, 'II': 36, 'III': 45, 'IV': 60, 'V': 75, 'VI': 66, 'VII': 63, 'VIII': 51, 'IX': 18}
ITEMS = []
for d in DOMS: ITEMS += OUT[d] + OUTC[d]
check(ITEMS)
COUNTS = {d: len(OUT[d]) + len(OUTC[d]) for d in DOMS}
assert all(COUNTS[d] >= TARGET[d] for d in DOMS), COUNTS
if __name__ == '__main__': print(len(ITEMS), COUNTS)
