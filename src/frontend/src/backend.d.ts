import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Transaction {
    id: TransactionId;
    transactionType: Variant_expense_income;
    description: string;
    budgetId: BudgetId;
    timestamp: bigint;
    category: Category;
    amount: bigint;
}
export interface BudgetSummary {
    totalAllocated: bigint;
    totalIncome: bigint;
    totalSpent: bigint;
    remainingBalance: bigint;
    currency: CurrencyCode;
}
export type TransactionId = bigint;
export type BudgetId = bigint;
export interface Allocation {
    category: Category;
    amount: bigint;
}
export type CurrencyCode = string;
export type Category = string;
export interface Budget {
    id: BudgetId;
    name: string;
    description: string;
    totalAmount: bigint;
    currency: CurrencyCode;
    allocations: Array<Allocation>;
}
export enum Variant_expense_income {
    expense = "expense",
    income = "income"
}
export interface backendInterface {
    addTransaction(budgetId: BudgetId, description: string, amount: bigint, category: Category, transactionType: Variant_expense_income, timestamp: bigint): Promise<TransactionId>;
    createBudget(name: string, description: string, totalAmount: bigint, allocations: Array<Allocation>, currency: CurrencyCode): Promise<BudgetId>;
    deleteBudget(id: BudgetId): Promise<void>;
    deleteTransaction(id: TransactionId): Promise<void>;
    getBudget(id: BudgetId): Promise<Budget>;
    getBudgetSummary(budgetId: BudgetId): Promise<BudgetSummary>;
    getBudgets(): Promise<Array<Budget>>;
    getTransactionsByBudget(budgetId: BudgetId): Promise<Array<Transaction>>;
    updateBudget(id: BudgetId, name: string, description: string, totalAmount: bigint, allocations: Array<Allocation>, currency: CurrencyCode): Promise<void>;
}
