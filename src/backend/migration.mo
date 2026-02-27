import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";

module {
  type BudgetId = Nat;
  type TransactionId = Nat;
  type Category = Text;
  type CurrencyCode = Text;

  type Allocation = {
    category : Category;
    amount : Nat;
  };

  type OldBudget = {
    id : BudgetId;
    name : Text;
    description : Text;
    totalAmount : Nat;
    allocations : [Allocation];
  };

  type NewBudget = {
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

  type OldActor = {
    budgets : Map.Map<Principal, List.List<OldBudget>>;
    transactions : Map.Map<Principal, List.List<Transaction>>;
    nextBudgetId : Nat;
    nextTransactionId : Nat;
  };

  type NewActor = {
    budgets : Map.Map<Principal, List.List<NewBudget>>;
    transactions : Map.Map<Principal, List.List<Transaction>>;
    nextBudgetId : Nat;
    nextTransactionId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    let newBudgets = old.budgets.map<Principal, List.List<OldBudget>, List.List<NewBudget>>(
      func(_principal, oldBudgetList) {
        oldBudgetList.map<OldBudget, NewBudget>(
          func(oldBudget) {
            { oldBudget with currency = "USD" }; // Default to "USD"
          }
        );
      }
    );

    {
      old with
      budgets = newBudgets
    };
  };
};
