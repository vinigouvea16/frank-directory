"""
FTI recalculation — mirrors supabase/functions.sql (updated formula)
Reads NH_ProviderInfo_May2026_CALIFORNIA.csv and frank_FTI_CA_facilities.csv,
applies the current formula, and prints a comparison report.
"""
import csv
from datetime import date, datetime
from pathlib import Path

CURRENT_DATE = date(2026, 6, 16)
BASE = Path(__file__).parent

def _float(v, default=0.0):
    try:
        return float(v) if v and str(v).strip() else default
    except:
        return default

def _int(v, default=0):
    try:
        return int(float(v)) if v and str(v).strip() else default
    except:
        return default

def _date(v):
    if not v or not str(v).strip():
        return None
    for fmt in ('%Y-%m-%d', '%m/%d/%Y', '%Y/%m/%d'):
        try:
            return datetime.strptime(str(v).strip(), fmt).date()
        except:
            pass
    return None

def months_ago(d):
    if d is None:
        return 999
    return (CURRENT_DATE - d).days / 30.44

def years_since(d):
    if d is None:
        return 0
    return (CURRENT_DATE - d).days / 365.25

def calculate_fti(row):
    v_f4 = 7   # provisional — HCRIS Phase 3
    v_f6 = 10  # always full for non-credentialed
    v_enforcement = False

    # F1: Sector Tenure & Track Record (max 20)
    approved_date = _date(row.get('Date First Approved to Provide Medicare and Medicaid Services'))
    years = years_since(approved_date)
    if years >= 15:
        v_f1 = 18
    elif years >= 10:
        v_f1 = 14
    elif years >= 5:
        v_f1 = 10
    else:
        v_f1 = 3

    ownership_changed = str(row.get('Provider Changed Ownership in Last 12 Months', 'N')).strip().upper() == 'Y'
    # SQL checks > 2; CSV only has Y/N for last 12 months — never triggers penalty
    if ownership_changed:
        pass  # would need cumulative count; treat as 1, never > 2

    overall_rating = _int(row.get('Overall Rating'))
    if overall_rating >= 4:
        v_f1 += 2
    v_f1 = max(0, min(20, v_f1))

    # Enforcement flag
    payment_denials = _int(row.get('Number of Payment Denials'))
    if payment_denials > 0:
        v_enforcement = True

    # F2: Regulatory Standing (max 25)
    total_penalty_count = _int(row.get('Total Number of Penalties'))
    total_fines_amount  = _float(row.get('Total Amount of Fines in Dollars'))

    if total_penalty_count == 0 and total_fines_amount == 0:
        v_f2 = 23
    elif total_penalty_count <= 3:
        v_f2 = 18
    elif total_penalty_count <= 6:
        v_f2 = 13
    else:
        v_f2 = 7

    if total_fines_amount > 100000:
        v_f2 -= 4

    sff = str(row.get('Special Focus Status', '')).strip()
    if sff:
        v_f2 = min(v_f2, 5)
    v_f2 = max(0, min(25, v_f2))

    # F3: QM proxy (max 20)
    qm_rating = _int(row.get('QM Rating'))
    if qm_rating >= 4:
        v_f3 = 13
    elif qm_rating == 3:
        v_f3 = 10
    elif qm_rating == 2:
        v_f3 = 7
    else:
        v_f3 = 5

    recent_deficiencies = _int(row.get('Rating Cycle 1 Total Number of Health Deficiencies'))
    if recent_deficiencies > 10:
        v_f3 -= 2
    v_f3 = max(0, min(20, v_f3))

    # F5: Survey recency (max 10)
    survey_date = _date(row.get('Rating Cycle 1 Standard Survey Health Date'))
    mo = months_ago(survey_date)
    if mo <= 15:
        v_f5 = 9
    elif mo <= 24:
        v_f5 = 6
    elif mo <= 36:
        v_f5 = 3
    else:
        v_f5 = 1
    v_f5 = max(0, min(10, v_f5))

    # Enforcement override
    if v_enforcement:
        v_f1 = v_f2 = v_f3 = v_f4 = v_f5 = v_f6 = 0

    v_total = v_f1 + v_f2 + v_f3 + v_f4 + v_f5 + v_f6

    if v_enforcement:
        v_band = 'Needs Attention'
    elif v_total >= 85:
        v_band = 'Platinum'
    elif v_total >= 70:
        v_band = 'Gold'
    elif v_total >= 55:
        v_band = 'Silver'
    else:
        v_band = 'Needs Attention'

    return {
        'score': round(v_total, 1),
        'band': v_band,
        'f1': v_f1, 'f2': v_f2, 'f3': v_f3,
        'f4': v_f4, 'f5': v_f5, 'f6': v_f6,
        'enforcement': v_enforcement,
    }

# ── Load CMS data ────────────────────────────────────────────────────────────
cms_rows = {}
with open(BASE / 'NH_ProviderInfo_May2026_CALIFORNIA.csv', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        ccn = row['CMS Certification Number (CCN)'].strip()
        cms_rows[ccn] = row

# ── Load Ron's spreadsheet ───────────────────────────────────────────────────
ron_rows = {}
with open(BASE / 'frank_FTI_CA_facilities.csv', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        ccn = row['CCN'].strip()
        ron_rows[ccn] = row

# ── Calculate & compare ──────────────────────────────────────────────────────
results = []
for ccn, cms in cms_rows.items():
    calc = calculate_fti(cms)
    ron  = ron_rows.get(ccn)
    ron_score = float(ron['FTI_Base']) if ron else None
    ron_band  = ron.get('Band_Base', '') if ron else None

    results.append({
        'ccn': ccn,
        'name': cms['Provider Name'][:40],
        'our_score': calc['score'],
        'our_band': calc['band'],
        'ron_score': ron_score,
        'ron_band': ron_band,
        'f1': calc['f1'], 'f2': calc['f2'], 'f3': calc['f3'],
        'f4': calc['f4'], 'f5': calc['f5'], 'f6': calc['f6'],
        'enforcement': calc['enforcement'],
        'in_ron': ron is not None,
    })

results.sort(key=lambda r: r['ccn'])

# ── Summary stats ────────────────────────────────────────────────────────────
total_cms       = len(results)
in_ron          = [r for r in results if r['in_ron']]
exact_match     = [r for r in in_ron if abs(r['our_score'] - r['ron_score']) < 0.5]
within_5        = [r for r in in_ron if 0.5 <= abs(r['our_score'] - r['ron_score']) < 5]
diverge         = [r for r in in_ron if abs(r['our_score'] - r['ron_score']) >= 5]
missing_from_ron= [r for r in results if not r['in_ron']]
in_ron_not_cms  = len(ron_rows) - len(in_ron)

# ── Band distribution ─────────────────────────────────────────────────────────
from collections import Counter
band_dist = Counter(r['our_band'] for r in results)
enforcement_count = sum(1 for r in results if r['enforcement'])

# ── Print report ─────────────────────────────────────────────────────────────
SEP = '─' * 118

print('FTI Recalculation — Updated Formula (June 16 2026)')
print(f'Formula: F1 tenure | F2 regulatory | F3 QM proxy | F4=7 provisional | F5 survey recency | F6=10')
print(SEP)
print(f'Total facilities in CMS California data : {total_cms}')
print(f'Facilities in Ron\'s spreadsheet         : {len(ron_rows)}')
print(f'Matched (in both)                        : {len(in_ron)}')
print(f'  Exact match (< 0.5 pts diff)           : {len(exact_match)}')
print(f'  Close (0.5 – 5 pts diff)               : {len(within_5)}')
print(f'  Significant divergence (≥ 5 pts)       : {len(diverge)}')
print(f'In Ron\'s sheet but not in CMS data       : {in_ron_not_cms}')
print(f'In CMS data but not in Ron\'s sheet       : {len(missing_from_ron)}')
print(f'Enforcement flag triggered               : {enforcement_count}')
print()
print('Band distribution (our new scores):')
for band in ['Platinum', 'Gold', 'Silver', 'Needs Attention']:
    print(f'  {band:<20} {band_dist[band]:>5}')
print(SEP)

# ── Per-facility comparison (only facilities in Ron's sheet) ─────────────────
print()
print(f'{"CCN":<8} {"Facility":<42} {"Ron":>6} {"Ours":>6} {"Diff":>7}  {"Ron Band":<18} {"Our Band":<18} {"Status"}')
print('─' * 118)

for r in in_ron:
    diff = r['our_score'] - r['ron_score']
    diff_str = f'{diff:+.1f}'
    if abs(diff) < 0.5:
        status = '✓ exact'
    elif abs(diff) < 5:
        status = '~ within 5pts'
    else:
        band_diff = r['our_band'] != r['ron_band']
        status = f'⚠ SCORE DIFF{" + BAND DIFF" if band_diff else ""}'
    print(f'{r["ccn"]:<8} {r["name"]:<42} {r["ron_score"]:>6.1f} {r["our_score"]:>6.1f} {diff_str:>7}  {r["ron_band"]:<18} {r["our_band"]:<18} {status}')

print()
print(SEP)
print(f'F-score sample (first 20 facilities, for verification):')
print(f'{"CCN":<8} {"Name":<32} F1  F2  F3  F4  F5  F6  Total  Band')
print('─' * 90)
for r in results[:20]:
    print(f'{r["ccn"]:<8} {r["name"]:<32} {r["f1"]:>2}  {r["f2"]:>2}  {r["f3"]:>2}  {r["f4"]:>2}  {r["f5"]:>2}  {r["f6"]:>2}  {r["our_score"]:>5}  {r["our_band"]}')
