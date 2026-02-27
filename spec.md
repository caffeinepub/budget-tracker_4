# Reetha bud

## Current State
A budget tracker app where users can create budgets with category allocations and log income/expense transactions. All amounts are displayed hardcoded in USD ($ symbol, en-US locale). The `Budget` type in the backend has no `currency` field. The frontend `formatCurrency` util is fixed to USD.

## Requested Changes (Diff)

### Add
- `currency` field (Text, e.g. "USD", "EUR", "GBP") to the `Budget` backend type
- Currency selector dropdown in `BudgetForm` with a wide range of ~40+ world currencies (USD, EUR, GBP, JPY, CAD, AUD, CHF, CNY, INR, BRL, MXN, KRW, SGD, HKD, NOK, SEK, DKK, PLN, CZK, HUF, RON, TRY, ZAR, NGN, KES, GHS, EGP, SAR, AED, QAR, KWD, BHD, PKR, BDT, VND, THB, MYR, IDR, PHP, NZD, ARS, CLP, COP, PEN, UAH, ILS)
- `formatCurrency(amount, currency)` overload in format utility

### Modify
- `createBudget` and `updateBudget` backend functions to accept and store `currency : Text`
- `formatCurrency` in `format.ts` to accept an optional currency code parameter (default "USD" for backward compat)
- `BudgetDetail`, `Dashboard` (BudgetCard), `AddTransactionModal` to pass `budget.currency` to `formatCurrency`

### Remove
- Hardcoded `$` symbol prefix in `BudgetForm` amount inputs (replaced by currency symbol via Intl)

## Implementation Plan
1. Regenerate backend with `currency` field on Budget and updated create/update signatures
2. Update `format.ts`: `formatCurrency(cents, currency?)` using Intl with the given currency code
3. Update `BudgetForm`: add currency state, add `<Select>` dropdown with 40+ currencies, pass currency to mutations
4. Update `BudgetDetail`: read `budget.currency`, pass to all `formatCurrency` calls and `CategoryProgress` / `TransactionRow`
5. Update `Dashboard` `BudgetCard`: pass `budget.currency` to `formatCurrency`
6. Update `AddTransactionModal` if it calls `formatCurrency`

## UX Notes
- Currency selector should show both the code and full name (e.g. "USD - US Dollar")
- Default selection should be USD
- Currency is set per budget and cannot be changed after creation (or can be changed in edit mode)
- The `$` prefix span in amount inputs should be removed; currency symbol is implied by the formatted output
