"""Cash payback scenarios. Inputs are editable assumptions, in baht and litres."""
from decimal import Decimal, ROUND_CEILING
import json
import sys

def calculate(case):
    def d(value):
        number = Decimal(str(value))
        if not number.is_finite() or number < 0:
            raise ValueError("All input amounts must be nonnegative and finite")
        return number
    cap = sum(d(x['baht']) for x in case['upfront'])
    price, fuel, fees, fixed, days, target, rent = (
        d(case[k]) for k in ('price_per_liter','landed_cost_per_liter','variable_per_liter',
                            'fixed_monthly','days_per_month','target_months','additional_rent_monthly'))
    if not cap or not days or not target:
        raise ValueError("Initial investment, days per month and target months must be positive")
    margin = price-fuel-fees
    rows=[]
    for sales in map(d, case['liters_per_day']):
        monthly = sales*days
        cash = monthly*margin-fixed
        rows.append(dict(liters_day=sales,revenue=monthly*price,cash=cash,
                         months=cap/cash if cash>0 else None, after_rent=cash-rent))
    ceiling = lambda amount: int(amount.to_integral_value(rounding=ROUND_CEILING))
    return dict(capital=cap,margin=margin,rows=rows,
                daily_cover=ceiling(fixed/(margin*days)) if margin>0 else None,
                daily_target=ceiling((fixed+cap/target)/(margin*days)) if margin>0 else None)

if __name__=='__main__':
    with open(sys.argv[1]) as f:
        print(json.dumps(calculate(json.load(f)), default=str, ensure_ascii=False, indent=2))
