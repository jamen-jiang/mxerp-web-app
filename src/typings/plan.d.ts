declare namespace Plan {
  interface PlanDto {
    leaveStockPlan?: Warehouse.LeaveStockPlanDto | null;
    purchasePlan?: Purchase.PurchasePlanDto | null;
  }
}
