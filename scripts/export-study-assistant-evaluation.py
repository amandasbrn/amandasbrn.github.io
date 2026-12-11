"""Export recorded study-assistant comparison rows for the portfolio explorer.

Usage: python scripts/export-study-assistant-evaluation.py /path/to/project
"""
import csv
import json
import sys
from collections import Counter
from pathlib import Path

root = Path(sys.argv[1])
source = root / 'reports/tuning/dpo_comparison_lr1e-6_beta0.1_steps20_r16.csv'
with source.open(encoding='utf-8-sig', newline='') as f:
    rows = list(csv.DictReader(f))
if len(rows) != 20:
    raise ValueError('Expected 20 recorded evaluation prompts')
metrics = ('clarity', 'correctness', 'exam_usefulness', 'conciseness', 'overall')
output = []
for row in rows:
    record = {key: row[key] for key in ('id', 'topic', 'subtopic', 'prompt', 'difficulty', 'baseline_answer', 'dpo_answer', 'comparison_winner', 'evaluation_notes', 'baseline_evaluation_notes')}
    for model in ('baseline', 'dpo'):
        record[model + '_scores'] = {metric: float(row[f'{model}_{metric}_score']) for metric in metrics}
    delta = record['dpo_scores']['overall'] - record['baseline_scores']['overall']
    winner = 'dpo' if delta > 1e-7 else 'baseline' if delta < -1e-7 else 'tie'
    if winner != record['comparison_winner']:
        raise ValueError('Recorded winner does not match scores: ' + record['id'])
    output.append(record)
means = {model: {metric: sum(row[model + '_scores'][metric] for row in output) / len(output) for metric in metrics} for model in ('baseline', 'dpo')}
counts = Counter(row['comparison_winner'] for row in output)
if counts != {'dpo': 8, 'tie': 6, 'baseline': 6}:
    raise ValueError('Unexpected winner counts: ' + str(counts))
dest = Path('assets/study-assistant-evaluation.json')
dest.write_text(json.dumps({'source':str(source.relative_to(root)), 'means':means, 'winner_counts':dict(counts), 'rows':output}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
print('Exported', len(output), 'rows; counts:', dict(counts), 'means:', means)
