"""Create the small HourLens portfolio extract from the project's exported Parquet files.

Usage: python scripts/export-hourlens-data.py /path/to/hourlens-demand-attention
"""
import json
import sys
from pathlib import Path
import numpy as np
import pandas as pd

source = Path(sys.argv[1])
models = {'naive':'store_naive','forest':'store_random_forest','lstm':'store_lstm_baseline','attention':'store_lstm_attention','regularized':'store_lstm_attention_reg'}
keys = ['city_id','store_id','datetime']
frames = {}
for label, stem in models.items():
    data = pd.read_parquet(source / 'outputs/predictions' / (stem + '_predictions.parquet'))
    data['datetime'] = pd.to_datetime(data['datetime'])
    data = data.set_index(keys).sort_index()
    if data.index.duplicated().any(): raise ValueError('Duplicate prediction keys: '+stem)
    frames[label] = data
common = frames['naive'].index
for frame in frames.values(): common = common.intersection(frame.index)
if len(common) != 4166: raise ValueError(f'Unexpected common observation count: {len(common)}')
actual = frames['naive'].loc[common, 'actual']
metrics = {}
for label, frame in frames.items():
    data = frame.loc[common]
    if not np.allclose(data.actual, actual): raise ValueError('Actual values disagree: '+label)
    error = data.prediction - actual
    metrics[label] = {'mae':round(float(error.abs().mean()),6), 'rmse':round(float(np.sqrt((error**2).mean())),6)}
attention = pd.read_parquet(source/'outputs/attention/store_lstm_attention_reg_weights.parquet')
attention['datetime'] = pd.to_datetime(attention['datetime'])
attention = attention.set_index(keys).sort_index()
hourly = pd.read_parquet(source/'data/processed/store_hourly_demand_sample.parquet')
hour_profile = hourly.groupby('hour').demand.mean().sort_index().round(4).tolist()
hourly['datetime'] = pd.to_datetime(hourly['datetime'])
hourly_lookup = hourly.set_index(keys)['demand']
if hourly_lookup.index.duplicated().any(): raise ValueError('Duplicate hourly sales keys')
selected = common[common.get_level_values('datetime').normalize().isin(pd.to_datetime(['2024-06-20','2024-06-21']))]
series = {}
for key in selected:
    city, store, date = key
    stamp = pd.Timestamp(date).strftime('%Y-%m-%d %H:%M')
    row = {'time':stamp, 'actual':round(float(actual.loc[key]),4), 'pred':{n:round(float(d.loc[key,'prediction']),4) for n,d in frames.items()}}
    if key not in attention.index: raise ValueError('Missing attention for '+str(key))
    row['weights'] = [round(float(attention.loc[key,f'attn_t_minus_{lag}']),6) for lag in range(24,0,-1)]
    history_keys = [(city, store, pd.Timestamp(date) - pd.Timedelta(hours=lag)) for lag in range(24,0,-1)]
    if any(k not in hourly_lookup.index for k in history_keys): raise ValueError('Missing historical hour for '+str(key))
    row['history'] = [round(float(hourly_lookup.loc[k]),4) for k in history_keys]
    series.setdefault(str(store), []).append(row)
result={'source':'HourLens project exports; matched city/store/timestamp; attention from regularized model','common_n':len(common),'metrics':metrics,'hour_profile':hour_profile,'series':series}
Path('assets/hourlens-extract.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
print(f"Saved {sum(len(v) for v in series.values())} matched hours across {len(series)} stores")
print('Common-window metrics:', metrics)
