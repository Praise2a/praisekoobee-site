"""Shared Prairie Works case file for Yellow: 200 shipments, four documentation checks. Simulated. Computed, asserted, written to CSV."""
import csv, os
CHECKS = ['record_present', 'record_signed', 'quantity_matches', 'label_correct']
# which shipments fail which checks (index -> failed checks). 12 defective shipments, 15 defects.
FAIL = {7: [0], 23: [0], 41: [0, 1], 58: [1], 66: [2], 79: [0], 92: [0, 3], 111: [1], 128: [2], 140: [0, 1], 163: [3], 187: [2]}
# totals by check: record_present 6, record_signed 4, quantity 3, label 2
def stats():
    n = 200
    defective = len(FAIL)
    defects = sum(len(v) for v in FAIL.values())
    by = [sum(1 for v in FAIL.values() if c in v) for c in range(4)]
    return dict(n=n, defective=defective, defects=defects, by=by, checks=4,
                pct=100 * defective / n, fpy=100 * (n - defective) / n, dpu=defects / n, dpmo=defects / (n * 4) * 1e6)
S = stats()
assert S['defective'] == 12 and S['defects'] == 15 and S['by'] == [6, 4, 3, 2], S
assert abs(S['pct'] - 6.0) < 1e-9 and abs(S['fpy'] - 94.0) < 1e-9 and abs(S['dpu'] - 0.075) < 1e-12 and round(S['dpmo']) == 18750
def write_csv(path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['shipment_id', 'shift', 'record_present', 'record_signed', 'quantity_matches', 'label_correct', 'defects', 'data_label'])
        for i in range(200):
            fl = FAIL.get(i, [])
            w.writerow(['PW-%04d' % (2001 + i), ['day', 'evening', 'night'][i % 3]] + [0 if c in fl else 1 for c in range(4)] + [len(fl), 'simulated'])
def check_sheet_template(path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['shipment_id', 'checked_by', 'record_present (1 yes 0 no)', 'record_signed', 'quantity_matches', 'label_correct', 'notes'])
        for _ in range(10): w.writerow(['', '', '', '', '', '', ''])
if __name__ == '__main__':
    print(S)
