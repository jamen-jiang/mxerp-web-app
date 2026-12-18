declare module '@i18n/types' {
  export type Schema = {
    Common: {
      All: string;
      Yes: string;
      No: string;
      Remark: string;
      Creator: string;
      CreationTime: string;
      LastModifier: string;
      LastModificationTime: string;
      Checker: string;
      CheckedTime: string;
      Finisher: string;
      FinishedTime: string;
      Canceler: string;
      CanceledTime: string;
      Printer: string;
      PrintedTime: string;
      BusinessType: string;
      Status: string;
      Type: string;
    };
    App: {
      PId: string;
      Type: string;
      Name: string;
      Path: string;
      Component: string;
      Redirect: string;
      License: string;
      Title: string;
      I18nKey: string;
      Icon: string;
      IsKeepAlive: string;
      FixedIndexInTab: string;
      IsMultiTab: string;
      IsHide: string;
      Sort: string;
    };
    Brand: {
      Code: string;
      Name: string;
    };
    BusinessOrder: {
      BusinessOrderNumber: string;
      BusinessCustomerOrderNumber: string;
      BusinessCustomerPONumber: string;
      BusinessOrderRef: string;
      BusinessCustomerSerialNumber: string;
      BusinessOrderType: string;
    };
    StockActionOrder: {
      StockActionOrderType: string;
      StockActionOrderBusinessType: string;
      StockActionOrderNumber: string;
    };
    BulkOrder: {
      TransportWay: string;
    };
    AppTypeEnum: {
      Catalog: string;
      App: string;
      Resource: string;
    };
    CompanyRegionEnum: {
      Domestic: string;
      International: string;
    };
    PositionCategoryEnum: {
      T: string;
      S: string;
      O: string;
    };
    EnterStockOrderStatusEnum: {
      Pending: string;
      Finished: string;
      Canceled: string;
    };
    LeaveStockOrderStatusEnum: {
      Pending: string;
      Finished: string;
      Canceled: string;
    };
    InventoryOrderStatusEnum: {
      Pending: string;
      Finished: string;
      Canceled: string;
    };
    PurchaseOrderStatusEnum: {
      Pending: string;
      EnterStock: string;
      PartialEnterStock: string;
      AllEnterStock: string;
      OverEnterStock: string;
      Finished: string;
      Canceled: string;
    };
    PurchaseRequisitionOrderStatusEnum: {
      Pending: string;
      PendingApproval: string;
      PendingPurchaseCheck: string;
      Delivery: string;
      PartialDelivered: string;
      AllDelivered: string;
      OverDelivered: string;
      Finished: string;
      ApprovalRejected: string;
      PurchaseCheckRejected: string;
      Canceled: string;
    };
    BusinessOrderTypeEnum: {
      PurchaseOrder: string;
      TransferOrder: string;
      TransferLensOrder: string;
      InventoryOrder: string;
      RetailOrder: string;
      BulkOrder: string;
      CustomizedOrder: string;
      ExternalLeaveStockOrder: string;
      LeaveStockOrder: string;
      EnterStockOrder: string;
      PurchaseRequisitionOrder: string;
      EnterStockBatch: string;
      LeaveStockBatch: string;
      PurchaseBatch: string;
    };
    RetailOrderStatusEnum: {
      Pending: string;
      Delivery: string;
      Delivered: string;
      Finished: string;
      Canceled: string;
    };
    BulkOrderStatusEnum: {
      Pending: string;
      PartialDelivered: string;
      AllDelivered: string;
      OverDelivered: string;
      Finished: string;
      Canceled: string;
    };
    CustomizedOrderStatusEnum: {
      Pending: string;
      LeaveStock: string;
      PartialLeftStock: string;
      AllLeftStock: string;
      OverLeftStock: string;
      Finished: string;
      Canceled: string;
    };
    ExternalLeaveStockOrderStatusEnum: {
      Pending: string;
      Finished: string;
      Canceled: string;
    };
    LeaveStockOrderTypeEnum: {
      Deduct: string;
      Customized: string;
    };
    BulkOrderTypeEnum: {
      Simple: string;
      Customized: string;
    };
    RetailOrderBarCodePrintTypeEnum: {
      KTASAHIS: string;
      OD: string;
      TWOD: string;
      RodenStock: string;
      Jins: string;
      Jins174: string;
      TWJins: string;
      SMD: string;
      HKOD: string;
      SEA: string;
      KT: string;
      AS704: string;
    };
    RetailOrderBagPrintTypeEnum: {
      RodenStock: string;
      PH: string;
    };
    RetailOrderRXBagPrintTypeEnum: {
      Common: string;
    };
    RetailOrderWarrantyCardPrintTypeEnum: {
      AFC: string;
      ASAHI: string;
      VAT: string;
      HKVAT: string;
      SEA: string;
      SMD: string;
    };
    ProductTypeEnum: {
      EndProduct: string;
      SemiProduct: string;
      Accessory: string;
      Other: string;
    };
    StockActionOrderTypeEnum: {
      LeaveStockOrder: string;
      EnterStockOrder: string;
    };
    SerialNumberTypeEnum: {
      EndProductBulkOrder: string;
      EndProductInventoryOrder: string;
      EndProductEnterStockBatch: string;
      EndProductLeaveStockBatch: string;
      EndProductPurchaseBatch: string;
      EndProductEnterStockOrder: string;
      EndProductLeaveStockOrder: string;
      EndProductPurchaseOrder: string;
      SemiProductBulkOrder: string;
      SemiProductInventoryOrder: string;
      SemiProductEnterStockBatch: string;
      SemiProductLeaveStockBatch: string;
      SemiProductPurchaseBatch: string;
      SemiProductEnterStockOrder: string;
      SemiProductLeaveStockOrder: string;
      SemiProductPurchaseOrder: string;
      AccessoryInventoryOrder: string;
      AccessoryEnterStockBatch: string;
      AccessoryLeaveStockBatch: string;
      AccessoryPurchaseBatch: string;
      AccessoryEnterStockOrder: string;
      AccessoryLeaveStockOrder: string;
      AccessoryPurchaseOrder: string;
      RetailOrder: string;
      PurchaseRequisitionOrder: string;
      NormalLeaveWarehouseOrder: string;
      SecondLeaveWarehouseOrder: string;
      Invoice: string;
      TripleInvoice: string;
      EndProductExternalLeaveStockOrder: string;
      SemiProductExternalLeaveStockOrder: string;
    };
    StockActionStatisticsLogTypeEnum: {
      Opening: string;
      Ending: string;
      Stock: string;
    };
    LeaveWarehouseOrderTypeEnum: {
      Normal: string;
      Second: string;
    };
    DateTypeEnum: {
      Year: string;
      Month: string;
      Day: string;
    };
    OrderEventOrderTypeEnum: {
      BulkOrder: string;
      RetailOrder: string;
      CustomizedOrder: string;
      LeaveStockOrder: string;
    };
    RetailOrderWorkStepTypeEnum: {
      Warehouse: string;
      Package: string;
    };
    ExternalOrderLogTypeEnum: {
      BulkOrder: string;
      RetailOrder: string;
    };
    AuditActionEnum: {
      Modify: string;
      Print: string;
      RejectCheck: string;
      Check: string;
      UnCheck: string;
      RejectPass: string;
      Pass: string;
      UnPass: string;
      RejectFinish: string;
      Finish: string;
      UnFinish: string;
      Cancel: string;
      Delete: string;
    };
    WorkBusinessTypeEnum: {
      PurchaseRequisitionOrder: string;
    };
    WorkStatusEnum: {
      Running: string;
      Finished: string;
    };
    UserTaskStatusEnum: {
      Approve: string;
      Refuse: string;
    };
    TaskEnum: {
      Check: string;
      Approve: string;
      PurchaseCheck: string;
    };
    AttributeScopeEnum: {
      Spu: string;
      Sku: string;
      SalesSpu: string;
      SalesSku: string;
      Common: string;
    };
    InputTypeEnum: {
      Text: string;
      Number: string;
      Select: string;
      MultiSelect: string;
      Checkbox: string;
      Radio: string;
      Switch: string;
    };
    DataTypeEnum: {
      String: string;
      Integer: string;
      Decimal: string;
      Boolean: string;
    };
    RuleTypeEnum: {
      GreaterThanOrEqual: string;
      LessThanOrEqual: string;
      GreaterThan: string;
      LessThan: string;
      Equal: string;
      NotEqual: string;
    };
    DimensionTypeEnum: {
      Row: string;
      Column: string;
    };
    LeaveStockBatchStatusEnum: {
      Pending: string;
      Finished: string;
      BillIssued: string;
      Canceled: string;
    };
    EnterStockBatchStatusEnum: {
      Pending: string;
      Finished: string;
      Canceled: string;
    };
    PurchaseBatchStatusEnum: {
      Pending: string;
      PartialPurchased: string;
      AllPurchased: string;
      OverPurchased: string;
      Finished: string;
      Canceled: string;
    };
    CompanyGroupEnum: {
      Overseas: string;
      Sea: string;
      Other: string;
      Domestic: string;
    };
    CustomerGroupTypeEnum: {
      Overseas: string;
      Sea: string;
      Other: string;
      Domestic: string;
    };
    SpuGroupEnum: {
      Common: string;
      Unusual: string;
      Dull: string;
      New: string;
    };
    SignEntryTypeEnum: {
      SignIn: string;
      RefreshToken: string;
      SignOut: string;
    };
  }
}
