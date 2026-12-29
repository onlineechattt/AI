#!/usr/bin/env python3
"""Exact Thai Personal Income Tax calculator (Revenue Code, Tax Year 2569).

Usage:
    python3 tax_calc.py --salary 60000 --parents 60000 --mortgage 80000 --insurance 60000 --thai-esg 120000 --rmf 80000
"""
import argparse
import json

BRACKETS = [
    (150_000, 0.00),
    (300_000, 0.05),
    (500_000, 0.10),
    (750_000, 0.15),
    (1_000_000, 0.20),
    (2_000_000, 0.25),
    (5_000_000, 0.30),
    (float("inf"), 0.35),
]


def calc_progressive_tax(net_income: float):
    net = max(0.0, net_income)
    prev = 0.0
    total = 0.0
    steps = []
    for upper, rate in BRACKETS:
        if net <= prev:
            break
        taxable = min(net, upper) - prev
        tax = taxable * rate
        steps.append({
            "from": int(prev + 1) if prev > 0 else 0,
            "to": int(min(net, upper)),
            "rate_pct": int(rate * 100),
            "taxable": round(taxable, 2),
            "tax": round(tax, 2),
        })
        total += tax
        prev = upper
    return round(total, 2), steps


def main():
    p = argparse.ArgumentParser(description="Compute Thai Personal Income Tax (Tax Year 2569).")
    p.add_argument("--salary", type=float, required=True, help="Monthly salary (THB)")
    p.add_argument("--bonus", type=float, default=0.0, help="Annual bonus (THB)")
    p.add_argument("--sso", type=float, default=10_500.0, help="Annual Social Security (2569 max 10,500)")
    p.add_argument("--parents", type=float, default=0.0, help="Parents allowance (30,000 per parent)")
    p.add_argument("--mortgage", type=float, default=0.0, help="Mortgage interest (max 100,000)")
    p.add_argument("--insurance", type=float, default=0.0, help="Life + health insurance (max 100,000)")
    p.add_argument("--thai-esg", type=float, default=0.0, help="Thai ESG fund (max 30% / 300,000)")
    p.add_argument("--rmf", type=float, default=0.0, help="RMF fund")
    args = p.parse_args()

    annual_income = args.salary * 12 + args.bonus
    expense = min(annual_income * 0.50, 100_000.0)
    personal = 60_000.0
    sso = min(args.sso, 10_500.0)

    baseline_net = max(0.0, annual_income - expense - personal - sso)
    baseline_tax, baseline_steps = calc_progressive_tax(baseline_net)

    extra = (
        min(args.parents, 60_000.0)
        + min(args.mortgage, 100_000.0)
        + min(args.insurance, 100_000.0)
        + min(args.thai_esg, annual_income * 0.30, 300_000.0)
        + min(args.rmf, annual_income * 0.30, 500_000.0)
    )
    planned_net = max(0.0, baseline_net - extra)
    planned_tax, planned_steps = calc_progressive_tax(planned_net)

    out = {
        "annual_income": annual_income,
        "expense_50pct_capped": expense,
        "personal": personal,
        "sso": sso,
        "baseline_net_income": baseline_net,
        "baseline_tax": baseline_tax,
        "baseline_steps": baseline_steps,
        "extra_deductions": extra,
        "planned_net_income": planned_net,
        "planned_tax": planned_tax,
        "planned_steps": planned_steps,
        "tax_saved": round(baseline_tax - planned_tax, 2),
    }
    print(json.dumps(out, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
