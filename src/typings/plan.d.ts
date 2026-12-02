declare namespace Plan {
  interface PlanResponse {
    leaveStockPlan?: Warehouse.LeaveStockPlanResponse | null;
    purchasePlan?: Purchase.PurchasePlanResponse | null;
  }
}
