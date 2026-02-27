import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Migration "migration";

(with migration = Migration.run)
actor {
  type BudgetId = Nat;
  type TransactionId = Nat;
  type Category = Text;
  type CurrencyCode = Text; // ISO 4217 code like "USD", "EUR"

  type Allocation = {
    category : Category;
    amount : Nat;
  };

  type Budget = {
    id : BudgetId;
    name : Text;
    description : Text;
    totalAmount : Nat;
    allocations : [Allocation];
    currency : CurrencyCode;
  };

  type Transaction = {
    id : TransactionId;
    budgetId : BudgetId;
    description : Text;
    amount : Nat;
    category : Category;
    transactionType : { #income; #expense };
    timestamp : Nat;
  };

  type BudgetSummary = {
    totalAllocated : Nat;
    totalSpent : Nat;
    totalIncome : Nat;
    remainingBalance : Int;
    currency : CurrencyCode;
  };

  let budgets = Map.empty<Principal, List.List<Budget>>();
  let transactions = Map.empty<Principal, List.List<Transaction>>();
  var nextBudgetId = 1;
  var nextTransactionId = 1;

  // Budgets

  public shared ({ caller }) func createBudget(name : Text, description : Text, totalAmount : Nat, allocations : [Allocation], currency : CurrencyCode) : async BudgetId {
    let budget : Budget = {
      id = nextBudgetId;
      name;
      description;
      totalAmount;
      allocations;
      currency;
    };

    let userBudgets = switch (budgets.get(caller)) {
      case (null) {
        let newList = List.empty<Budget>();
        newList.add(budget);
        newList;
      };
      case (?existingBudgets) {
        existingBudgets.add(budget);
        existingBudgets;
      };
    };

    budgets.add(caller, userBudgets);
    nextBudgetId += 1;
    budget.id;
  };

  public shared ({ caller }) func updateBudget(id : BudgetId, name : Text, description : Text, totalAmount : Nat, allocations : [Allocation], currency : CurrencyCode) : async () {
    let userBudgets = switch (budgets.get(caller)) {
      case (null) { Runtime.trap("Budget not found") };
      case (?b) { b };
    };

    let updatedBudgets = userBudgets.map<Budget, Budget>(
      func(budget) {
        if (budget.id == id) {
          {
            id;
            name;
            description;
            totalAmount;
            allocations;
            currency;
          };
        } else {
          budget;
        };
      }
    );

    budgets.add(caller, updatedBudgets);
  };

  public shared ({ caller }) func deleteBudget(id : BudgetId) : async () {
    let userBudgets = switch (budgets.get(caller)) {
      case (null) { return () };
      case (?b) { b };
    };

    let filteredBudgets = userBudgets.filter(func(b) { b.id != id });
    budgets.add(caller, filteredBudgets);
  };

  public query ({ caller }) func getBudgets() : async [Budget] {
    switch (budgets.get(caller)) {
      case (null) { [] };
      case (?b) { b.toArray() };
    };
  };

  public query ({ caller }) func getBudget(id : BudgetId) : async Budget {
    let userBudgets = switch (budgets.get(caller)) {
      case (null) { Runtime.trap("Budget not found") };
      case (?b) { b };
    };

    let found = userBudgets.find(func(b) { b.id == id });
    switch (found) {
      case (?budget) { budget };
      case (null) { Runtime.trap("Budget not found") };
    };
  };

  // Transactions

  public shared ({ caller }) func addTransaction(budgetId : BudgetId, description : Text, amount : Nat, category : Category, transactionType : { #income; #expense }, timestamp : Nat) : async TransactionId {
    let transaction : Transaction = {
      id = nextTransactionId;
      budgetId;
      description;
      amount;
      category;
      transactionType;
      timestamp;
    };

    let userTransactions = switch (transactions.get(caller)) {
      case (null) {
        let newList = List.empty<Transaction>();
        newList.add(transaction);
        newList;
      };
      case (?existingTransactions) {
        existingTransactions.add(transaction);
        existingTransactions;
      };
    };

    transactions.add(caller, userTransactions);
    nextTransactionId += 1;
    transaction.id;
  };

  public shared ({ caller }) func deleteTransaction(id : TransactionId) : async () {
    let userTransactions = switch (transactions.get(caller)) {
      case (null) { return () };
      case (?t) { t };
    };

    let filteredTransactions = userTransactions.filter(func(t) { t.id != id });
    transactions.add(caller, filteredTransactions);
  };

  public query ({ caller }) func getTransactionsByBudget(budgetId : BudgetId) : async [Transaction] {
    switch (transactions.get(caller)) {
      case (null) { [] };
      case (?t) {
        t.filter(func(trans) { trans.budgetId == budgetId }).toArray();
      };
    };
  };

  // Budget Summary

  public query ({ caller }) func getBudgetSummary(budgetId : BudgetId) : async BudgetSummary {
    let budget = switch (budgets.get(caller)) {
      case (null) { Runtime.trap("Budget not found") };
      case (?b) {
        let found = b.find(func(budget) { budget.id == budgetId });
        switch (found) {
          case (?budget) { budget };
          case (null) { Runtime.trap("Budget not found") };
        };
      };
    };

    let userTransactions = switch (transactions.get(caller)) {
      case (null) { List.empty<Transaction>() };
      case (?t) { t };
    };

    var totalSpent = 0;
    var totalIncome = 0;

    userTransactions.forEach(
      func(transaction) {
        if (transaction.budgetId == budgetId) {
          switch (transaction.transactionType) {
            case (#income) { totalIncome += transaction.amount };
            case (#expense) { totalSpent += transaction.amount };
          };
        };
      }
    );

    var totalAllocated = 0;
    for (allocation in budget.allocations.values()) {
      totalAllocated += allocation.amount;
    };

    {
      totalAllocated;
      totalSpent;
      totalIncome;
      remainingBalance = budget.totalAmount - totalSpent : Int;
      currency = budget.currency;
    };
  };
};
