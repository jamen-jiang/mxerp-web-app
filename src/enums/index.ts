export enum SetupStoreId {
  App = 'app-store',
  Theme = 'theme-store',
  Auth = 'auth-store',
  Route = 'route-store',
  Tab = 'tab-store',
  dictionary = 'dictionary-store',
  attribute = 'attribute-store',
  specAttribute = 'spec-attribute-store',
  i18n = 'i18n-store',
  socket = 'socket-store',
  SignalR = 'signalr-store',
  Stomp = 'stomp-store',
  Notification = 'Notification',
  Ref = 'Ref',
  Enum = 'enum-store',
}
export enum OrganizationTypeEnum {
  Company = 'Company',
  Department = 'Department',
}
export enum EntityTypeEnum {
  Spu = 'Spu',
  Sku = 'Sku',
  SalesSpu = 'SalesSpu',
  SalesSku = 'SalesSku',
}
/// <summary>
/// 输入类型
/// </summary>
export enum InputTypeEnum {
  Text = 'Text',
  Number = 'Number',
  DateTime = 'DateTime',
  Select = 'Select',
  MultiSelect = 'MultiSelect',
  Checkbox = 'Checkbox',
  Radio = 'Radio',
  Switch = 'Switch',
}
/// <summary>
/// 数据类型
/// </summary>
export enum DataTypeEnum {
  String = 'String',
  Integer = 'Integer',
  Decimal = 'Decimal',
  Boolean = 'Boolean',
}
export enum ActionEnum {
  ADD = 'Add',
  EDIT = 'EDIT',
  DETAIL = 'DETAIL',
}
export enum SkuInfoActionEnum {
  ADD = 'Add',
  EDIT = 'EDIT',
  Transform = 'Transform',
  Copy = 'Copy',
}
export enum AppTypeEnum {
  Catalog = 'Catalog',
  App = 'App',
  Resource = 'Resource',
}
export enum CompanyRegionEnum {
  Domestic = 'Domestic',
  International = 'International',
}
export enum MasterEnum {
  Role = 'Role',
  User = 'User',
  Department = 'Department',
}
export enum RoleMasterEnum {
  User = 'User',
  Department = 'Department',
}
export enum AccessEnum {
  App = 'App',
  Resource = 'Resource',
}
export enum InventoryOrderStatusEnum {
  Pending = 'Pending',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum EnterStockOrderStatusEnum {
  Pending = 'Pending',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum LeaveStockOrderStatusEnum {
  Pending = 'Pending',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum PurchaseOrderStatusEnum {
  Pending = 'Pending',
  EnterStock = 'EnterStock',
  PartialEnterStock = 'PartialEnterStock',
  AllEnterStock = 'AllEnterStock',
  OverEnterStock = 'OverEnterStock',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum PurchaseRequisitionOrderStatusEnum {
  Pending = 'Pending',
  PendingApproval = 'PendingApproval',
  PendingPurchaseCheck = 'PendingPurchaseCheck',
  Delivery = 'Delivery',
  PartialDelivered = 'PartialDelivered',
  AllDelivered = 'AllDelivered',
  OverDelivered = 'OverDelivered',
  Finished = 'Finished',
  ApprovalRejected = 'ApprovalRejected',
  PurchaseCheckRejected = 'PurchaseCheckRejected',
  Canceled = 'Canceled',
}
export enum BusinessOrderTypeEnum {
  PurchaseOrder = 'PurchaseOrder',
  TransferOrder = 'TransferOrder',
  TransferLensOrder = 'TransferLensOrder',
  InventoryOrder = 'InventoryOrder',
  RetailOrder = 'RetailOrder',
  BulkOrder = 'BulkOrder',
  ExternalLeaveStockOrder = 'ExternalLeaveStockOrder',
  LeaveStockOrder = 'LeaveStockOrder',
  EnterStockOrder = 'EnterStockOrder',
  PurchaseRequisitionOrder = 'PurchaseRequisitionOrder',
  LeaveStockBatch = 'LeaveStockBatch',
  PurchaseBatch = 'PurchaseBatch',
}
export enum LeaveStockBatchStatusEnum {
  Pending = 'Pending',
  Finished = 'Finished',
  BillIssued = 'BillIssued',
  Canceled = 'Canceled',
}
export enum EnterStockBatchStatusEnum {
  Pending = 'Pending',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum PurchaseBatchStatusEnum {
  Pending = 'Pending',
  PartialPurchased = 'PartialPurchased',
  AllPurchased = 'AllPurchased',
  OverPurchased = 'OverPurchased',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum LeaveStockBusinessTypeEnum {
  ReversalLeaveStock = 'ReversalLeaveStock',
}
export enum EnterStockBusinessTypeEnum {
  ReversalEnterStock = 'ReversalEnterStock',
  OrderEnterStock = 'OrderEnterStock',
}
export enum ContractStatusEnum {
  Pending = 'Pending',
  Checked = 'Checked',
  Ended = 'Ended',
}
export enum RetailOrderStatusEnum {
  Pending = 'Pending',
  Delivery = 'Delivery',
  Delivered = 'Delivered',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum BulkOrderStatusEnum {
  Pending = 'Pending',
  Delivery = 'Delivery',
  PartialDelivered = 'PartialDelivered',
  AllDelivered = 'AllDelivered',
  OverDelivered = 'OverDelivered',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum ProcessTypeEnum {
  Coating = 'Coating',
  TintingColor = 'TintingColor',
  Mirror = 'Mirror',
  TintingCode = 'TintingCode',
  TintingName = 'TintingName',
  // UV = 'UV',
  Frame = 'Frame',
  // Hard = 'Hard',
  // PaoGuang = 'PaoGuang',
  CaiBian = 'CaiBian',
  CheBian = 'CheBian',
  KaiKeng = 'KaiKeng',
  PiHua = 'PiHua',
  // KnifeEdge = 'KnifeEdge',
  // Base = 'Base',
  ZuanKong = 'ZuanKong',
  // OtherProcess = 'OtherProcess',
  // ExtraProcess = 'ExtraProcess',
}
export enum RetailOrderImportFormatEnum {
  AS系列 = 'AS系列',
  HKEGG = 'HKEGG',
  MDGlass = 'MDGlass',
}
export enum AttachmentOwnerTypeEnum {
  BulkOrderItem = 'BulkOrderItem',
  SalesLens = 'SalesLens',
  CustomerLens = 'CustomerLens',
  SalesLensMarking = 'SalesLensMarking',
  Spu = 'Spu',
}
export enum FactoryOrderLeaveStockLogTypeEnum {
  Sales = 'Sales',
  Reloading = 'Reloading',
}
export enum OrderEventOrderTypeEnum {
  BulkOrder = 'BulkOrder',
  EndProductLeaveStockOrder = 'EndProductLeaveStockOrder',
  RetailOrder = 'RetailOrder',
}
export enum ErrorEventTypeEnum {
  AutomaticReceivingOrders = 'AutomaticReceivingOrders',
}
export enum StockActionStatisticsLogTypeEnum {
  Opening = 'Opening',
  Ending = 'Ending',
  Stock = 'Stock',
}
export enum OweOrderStatusEnum {
  Pending = 'Pending',
  Checked = 'Checked',
  Canceled = 'Canceled',
}
export enum LeaveStockOrderTypeEnum {
  Deduct = 'Deduct',
  Customized = 'Customized',
}
export enum QtyTypeEnum {
  Qty = 'Qty',
  FreezeQty = 'FreezeQty',
  UpperLimitQty = 'UpperLimitQty',
  LowerLimitQty = 'LowerLimitQty',
  EnterStockQty = 'EnterStockQty',
  LeaveStockQty = 'LeaveStockQty',
  PurchaseQty = 'PurchaseQty',
  ProfitQty = 'ProfitQty',
  LossQty = 'LossQty',
  DeductQty = 'DeductQty',
  CustomizedQty = 'CustomizedQty',
  OweQty = 'OweQty',
  ActualQty = 'ActualQty',
  ReversalQty = 'ReversalQty',
  PendingLeaveStockQty = 'PendingLeaveStockQty',
  CanLeaveStockQty = 'CanLeaveStockQty',
}
export enum OrderFolderEnum {
  Pending = 'Pending',
  Success = 'Success',
  Fail = 'Fail',
}
export enum LeaveWarehouseBusinessOrderTypeEnum {
  RetailOrder = 'RetailOrder',
  BulkOrder = 'BulkOrder',
}
export enum ExternalLeaveStockOrderStatusEnum {
  Pending = 'Pending',
  Finished = 'Finished',
  Canceled = 'Canceled',
}
export enum OrderTrackingBusinessOrderTypeEnum {
  LeaveStockOrder = 'LeaveStockOrder',
  ExternalLeaveStockOrder = 'ExternalLeaveStockOrder',
}
export enum WorkStepEnum {
  送仓库 = '送仓库',
  发料 = '发料',
  扣账 = '扣账',
  送包装 = '送包装',
  ETC = 'ETC',
  打唛 = '打唛',
  黄油 = '黄油',
  打印条码 = '打印条码',
  换镜袋 = '换镜袋',
  贴背贴 = '贴背贴',
  打包 = '打包',
  装箱明细 = '装箱明细',
  出货检查 = '出货检查',
  封箱 = '封箱',
}
export enum LeaveWarehouseOrderTypeEnum {
  Normal = 'Normal',
  Second = 'Second',
}
export enum RetailOrderBarCodePrintTypeEnum {
  KTASAHIS = 'KTASAHIS',
  OD = 'OD',
  TWOD = 'TWOD',
  RodenStock = 'RodenStock',
  Jins = 'Jins',
  Jins174 = 'Jins174',
  TWJins = 'TWJins',
  SMD = 'SMD',
  HKOD = 'HKOD',
  SEA = 'SEA',
}
export enum RetailOrderWarrantyCardPrintTypeEnum {
  AFC = 'AFC',
  ASAHI = 'ASAHI',
  VAT = 'VAT',
  HKVAT = 'HKVAT',
  SEA = 'SEA',
  KH = 'KH',
}
export enum RetailOrderWorkStepTypeEnum {
  Warehouse = '仓库',
  Package = '包装',
}
export enum RetailOrdeBagPrintTypeEnum {
  RodenStock = 'RodenStock',
}
export enum RetailOrdeRXBagPrintTypeEnum {
  Common = 'Common',
}
export enum RetailOrderWorkStepEnum {
  JieShouDingDan = 'JieShouDingDan',
  SongCangKu = 'SongCangKu',
  SongBaoZhuang = 'SongBaoZhuang',
  ChuHuo = 'ChuHuo',
  QuXiao = 'QuXiao',
}
export enum ProductTypeEnum {
  EndProduct = 'EndProduct',
  SemiProduct = 'SemiProduct',
  Accessory = 'Accessory',
  Other = 'Other',
}
export enum StockActionOrderTypeEnum {
  LeaveStockOrder = 'LeaveStockOrder',
  EnterStockOrder = 'EnterStockOrder',
}
export enum NotificationEventOrderTypeEnum {
  BulkOrder = 'BulkOrder',
  LeaveStockOrder = 'LeaveStockOrder',
  RetailOrder = 'RetailOrder',
}
export enum NotificationTypeEnum {
  Order = 'Order',
  Other = 'Other',
}
export enum EyeTypeEnum {
  RL = 'RL',
  R = 'R',
  L = 'L',
}
export enum I18nTypeEnum {
  Dictionary = 'Dictionary',
}
export enum FtpFolderEnum {
  Template = 'Template',
}
export enum WorkBusinessTypeEnum {
  PurchaseRequisitionOrder = 'PurchaseRequisitionOrder',
}
export enum WorkTypeEnum {
  MyPublish = 'MyPublish',
  ToDo = 'ToDo',
  Done = 'Done',
}
export enum UserTaskStatusEnum {
  Approve = 'Approve',
  Refuse = 'Refuse',
}
