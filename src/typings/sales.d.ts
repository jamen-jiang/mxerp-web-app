declare namespace Sales {
  interface BulkOrderRequest extends Base.PagedResultRequestDto {
    productType: string;
    group: string | null;
    number: string | null;
    customerOrderNumber: string | null;
    customerPONumber: string | null;
    orderRef: string | null;
    customerSerialNumber: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    deliveryOnStart: Date | null;
    deliveryOnEnd: Date | null;
    status: string;
    isConfirm: boolean | null;
    storeId: number | null;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    customerSpuCode: string | null;
    customerSpuBagNumber: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
  }
  interface BulkOrderDto extends Base.AuditedEntityDto, Base.Store, Base.CustomerGroup {
    productType?: string | null;
    isAssign?: boolean;
    number?: string | null;
    customerOrderNumber?: string | null;
    customerPONumber?: string | null;
    orderRef?: string | null;
    customerSerialNumber?: string | null;
    transportWay?: string | null;
    deliveryOn?: Date | null;
    qty?: number | null;
    deductQty?: number | null;
    customizedQty?: number | null;
    leaveStockQty?: number | null;
    oweQty?: number | null;
    status?: string;
    finishedTime?: Date | null;
    remark?: string | null;

    bulkOrderItems: Array<BulkOrderItemDto>;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface BulkOrderItemDto extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.Spu, Base.Supplier, Base.Warehouse {
    id?: number | null;
    bulkOrderId?: number | null;
    isAssign?: boolean;
    isConfirm?: boolean;
    packetInfo?: string | null;
    remark?: string | null;
    qty?: number | null;
    deductQty?: number | null;
    customizedQty?: number | null;
    leaveStockQty?: number | null;
    oweQty?: number | null;
    pendingLeaveStockQty?: number | null;
    skuInfos?: Array<BulkOrderItemSkuInfoDto> | null;
  }
  interface BulkOrderItemSkuInfoDto extends Base.SkuInfoDto {
    bulkOrderId?: number | null;
    bulkOrderItemId?: number | null;
    pendingPurchaseQty?: number | null;
  }
  interface BulkOrderItemQueryRequest extends Base.PagedResultRequestDto {
    id: number | null;
    productType: string | null;
    number: string | null;
    customerOrderNumber: string | null;
    customerPONumber: string | null;
    orderRef: string | null;
    customerSerialNumber: string | null;
    invoicePrintOnStart: Date | null;
    invoicePrintOnEnd: Date | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
    isConfirm: boolean | null;
    storeId: number | null;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    customerSpuCode: string | null;
    customerSpuBagNumber: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
  }
  interface BulkOrderItemQueryDto extends Base.AuditedEntityDto, Base.Store, Base.CustomerGroup, Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.Spu, Base.Supplier, Base.Warehouse {
    isAssign?: boolean;
    isConfirm?: boolean;
    bulkOrderId?: number | null;
    productType: string | null;
    number?: string | null;
    customerOrderNumber?: string | null;
    customerPONumber?: string | null;
    orderRef?: string | null;
    customerSerialNumber?: string | null;
    transportWay?: string | null;
    deliveryOn?: Date | null;
    packetInfo?: string | null;
    bulkOrderRemark?: string | null;
    status?: string;
    remark?: string | null;
    qty?: number | null;
    deductQty?: number | null;
    customizedQty?: number | null;
    leaveStockQty?: number | null;
    oweQty?: number | null;
    pendingLeaveStockQty?: number | null;
    skuInfos?: Array<BulkOrderItemSkuInfoDto> | null;
  }
  interface GenerateBatchFromBulkOrder {
    bulkOrderId?: number | null;
    bulkOrderItemId?: number | null;
    purchaseBatchId?: number | null;
    remark?: string | null;
    skuInfos: Array<Base.SkuInfoDto>;
  }
  interface AssignBulkOrderItem {
    id?: number | null;
    leaveStockPlanSkuInfos: Array<Base.SkuInfoDto>;
    purchasePlanSkuInfos: Array<Base.SkuInfoDto>;
  }
  interface BatchModifyBulkOrder {
    ids?: Array<number>;
    transportWay?: string | null;
    deliveryOn?: Date | null;
  }
  interface LeaveWarehouseOrderRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    type: string | null;
    number: string | null;
    customerGroupId: number | null;
    leaveStockBatchNumber: string | null;
    relationType: string | null;
    relationNumber: string | null;
    relationCustomerOrderNumber: string | null;
    relationCustomerPONumber: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    isPrinted: boolean | null;
  }
  interface LeaveWarehouseOrderDto extends Base.AuditedEntityDto, Base.CustomerGroup {
    productType?: string | null;
    type?: string | null;
    statementNumber?: string | null;
    number?: string | null;
    sendCompanyId?: number | null;
    sendCompanyCode?: string | null;
    sendCompanyName?: string | null;
    sender?: string | null;
    senderTelephone?: string | null;
    sendArea?: string | null;
    sendAddress?: string | null;
    deliveryCompanyId?: number | null;
    deliveryCompanyCode?: string | null;
    deliveryCompanyName?: string | null;
    deliveryer?: string | null;
    deliveryerTelephone?: string | null;
    deliveryArea?: string | null;
    deliveryAddress?: string | null;
    qty?: number | null;
    money?: number | null;
    isPrinted?: boolean;
    printerId?: number | null;
    printer?: string | null;
    printedTime?: Date | null;
    leaveWarehouseOrderItems?: Array<LeaveWarehouseOrderItemDto>;
  }
  interface LeaveWarehouseOrderItemDto extends Base.SalesSpu, Base.Spu {
    id?: number | null;
    leaveWarehouseOrderId?: number | null;
    leaveStockBatchId?: number | null;
    leaveStockBatchNumber?: string | null;
    warehouseId?: number | null;
    warehouseCode?: string | null;
    warehouseName?: string | null;
    relationType?: string | null;
    relationId?: number | null;
    relationNumber?: string | null;
    relationCustomerOrderNumber?: string | null;
    relationCustomerPONumber?: string | null;
    qty?: number | null;
    price?: number | null;
    currencyCode?: string | null;
    remark?: string | null;
  }
  interface LeaveWarehouseOrderItemQueryRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    type: string | null;
    number: string | null;
    customerGroupId: number | null;
    leaveStockBatchNumber: string | null;
    warehouseId: number | null;
    relationType: string | null;
    relationNumber: string | null;
    relationCustomerOrderNumber: string | null;
    relationCustomerPONumber: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    isPrinted: boolean | null;
  }
  interface LeaveWarehouseOrderItemExpandedDto extends Base.AuditedEntityDto, Base.CustomerGroup, Base.SalesSpu, Base.Spu {
    leaveWarehouseOrderId?: number | null;
    leaveStockBatchId?: number | null;
    leaveStockBatchNumber?: string | null;
    warehouseId?: number | null;
    warehouseCode?: string | null;
    warehouseName?: string | null;
    relationType?: string | null;
    relationId?: number | null;
    relationNumber?: string | null;
    relationCustomerOrderNumber?: string | null;
    relationCustomerPONumber?: string | null;
    qty?: number | null;
    price?: number | null;
    money?: number | null;
    currencyCode?: string | null;
    remark?: string | null;

    productType?: string | null;
    type?: string | null;
    number?: string | null;
    statementNumber: string | null;
    sendCompanyId?: number | null;
    sendCompanyCode?: string | null;
    sendCompanyName?: string | null;
    sender?: string | null;
    senderTelephone?: string | null;
    sendArea?: string | null;
    sendAddress?: string | null;
    deliveryCompanyId?: number | null;
    deliveryCompanyCode?: string | null;
    deliveryCompanyName?: string | null;
    deliveryer?: string | null;
    deliveryerTelephone?: string | null;
    deliveryArea?: string | null;
    deliveryAddress?: string | null;
    isPrinted?: boolean;
    printerId?: number | null;
    printer?: string | null;
    printedTime?: Date | null;
  }
  interface RetailOrderRequest extends Base.PagedResultRequestDto {
    number: string | null;
    group: string | null;
    outArea: string | null;
    customerOrderNumber: string | null;
    customerPONumber: string | null;
    documentaryBarCode: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    finishedTimeStart: Date | null;
    finishedTimeEnd: Date | null;
    status: string;
    storeId: number | null;
    storeCityCode: string | null;
    customerGroupId: number | null;
    salesSpuCodeR: string | null;
    customerSpuCodeR: string | null;
    customerSpuBagNumberR: string | null;
    spuIdR: number | null;
    supplierIdR: number | null;
    warehouseIdR: number | null;
    salesSpuCodeL: string | null;
    customerSpuCodeL: string | null;
    customerSpuBagNumberL: string | null;
    spuIdL: string | null;
    supplierIdL: number | null;
    warehouseIdL: number | null;

    noInputWorkStepId: string | null;
    inputWorkStepId: string | null;
    isPrinted: boolean | null;
    isBilling: boolean | null;
    reason: string | null;
    coating: string | null;
    notInIds: Array<number>;
  }
  interface RetailOrderDto
    extends Base.AuditedEntityDto,
      Base.Store,
      Base.CustomerGroup,
      Base.SalesSpuR,
      Base.SalesSpuL,
      Base.CustomerSpuR,
      Base.CustomerSpuL,
      Base.BrandR,
      Base.BrandL,
      Base.SpuR,
      Base.SpuL,
      Base.SupplierR,
      Base.SupplierL,
      Base.WarehouseR,
      Base.WarehouseL {
    number?: string | null;
    outArea?: string | null;
    sequenceNumber?: string | null;
    hknumber?: string | null;
    customerOrderNumber?: string | null;
    customerPONumber?: string | null;
    documentaryBarCode?: string | null;
    outGood?: number | null;
    outGoodTime?: string | null;
    material?: string | null;
    retailOrderItemIdR?: number | null;
    degreesTypeR?: string | null;
    sphR?: number | null;
    cylR?: number | null;
    addR?: number | null;
    diameterR?: number | null;
    axisR?: number | null;
    pdR?: number | null;
    phR?: number | null;
    baseR?: string | null;
    centerThicknessR?: number | null;
    knifeSideR?: boolean;
    decenterR?: string | null;
    prismR?: string | null;
    qtyR?: number | null;
    leaveStockQtyR?: number | null;
    retailOrderItemIdL?: number | null;
    degreesTypeL?: string | null;
    sphL?: number | null;
    cylL?: number | null;
    addL?: number | null;
    diameterL?: number | null;
    axisL?: number | null;
    pdL?: number | null;
    phL?: number | null;
    baseL?: string | null;
    centerThicknessL?: number | null;
    knifeSideL?: boolean;
    decenterL?: string | null;
    prismL?: string | null;
    qtyL?: number | null;
    leaveStockQtyL?: number | null;
    coating?: string | null;
    tintingColor?: string | null;
    mirror?: string | null;
    tintingCode?: string | null;
    tintingName?: string | null;
    uv?: boolean;
    hard?: boolean;
    polish?: boolean;
    auro?: string | null;
    edge?: string | null;
    super?: string | null;
    special?: string | null;
    specialCode?: string | null;
    zuanKong?: string | null;
    frame?: string | null;
    status?: string;
    finishedTime?: Date | null;
    remark?: string | null;
    isPrinted?: boolean;
    //workStepCode?: string | null;
    //workStepName?: string | null;
    //reason?: string | null;
    retailOrderTrackings?: Array<RetailOrderTrackingDto> | null;
    currentRetailOrderTracking?: RetailOrderTrackingDto | null;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface RetailOrderTrackingDto extends Base.CreationAuditedEntityDto {
    outDepartmentId?: number | null;
    //outDepartmentCode?: string | null;
    outDepartmentName?: string | null;
    inDepartmentId?: number | null;
    //inDepartmentCode?: string | null;
    inDepartmentName?: string | null;
    workStepId?: number | null;
    workStepName?: string | null;
    reason?: string | null;
    employeeId?: number | null;
    employeeName?: string | null;
  }
  interface AddRetailOrderTrackingRequest {
    retailOrderNumber?: string | null;
    retailOrderWorkStepId?: number | null;
    employeeId?: number | null;
    reason?: string | null;
  }
  interface PackingSlipRequest extends Base.PagedResultRequestDto {
    orderNumber: string | null;
    customerOrderNumber: string | null;
    storeId: number | null;
    storeCityCode: string | null;
    salesLensCode: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
  }
  interface PackingSlipDto extends Base.AuditedEntityDto, Base.Store {
    qrCode?: string | null;
    cartonNo?: number | null;
    orderNumber?: string | null;
    customerOrderNumber?: string | null;
    orderer?: string | null;
    brand?: string | null;
    coating?: string | null;
    uv?: boolean;
    hard?: boolean;
    salesLensCodeR?: string | null;
    salesLensNameR?: string | null;
    isRxR?: boolean;
    diameterR?: number | null;
    qtyR?: number | null;
    sphr?: number | null;
    cylr?: number | null;
    axisR?: number | null;
    addR?: number | null;
    prism1R?: string | null;
    base1R?: string | null;
    prism2R?: string | null;
    base2R?: string | null;
    etr?: string | null;
    bcr?: string | null;
    decenterR?: string | null;
    angleR?: string | null;
    distanceR?: string | null;
    thicknessR?: string | null;
    colourR?: string | null;
    intermediateDistanceR?: string | null;
    readingDistanceR?: string | null;
    vertexDistanceR?: string | null;
    wrapAngleR?: string | null;
    tiltAngleR?: string | null;
    pdr?: number | null;
    eyePointR?: string | null;
    freamDataBoxAR?: string | null;
    freamDataBoxBR?: string | null;
    freamDataBoxEDR?: string | null;
    dblr?: number | null;
    mirrorCoatingR?: string | null;
    salesLensCodeL?: string | null;
    salesLensNameL?: string | null;
    isRxL?: boolean;
    diameterL?: number | null;
    qtyL?: number | null;
    sphl?: number | null;
    cyll?: number | null;
    axisL?: number | null;
    addL?: number | null;
    prism1L?: string | null;
    base1L?: string | null;
    prism2L?: string | null;
    base2L?: string | null;
    etl?: string | null;
    bcl?: string | null;
    decenterL?: string | null;
    angleL?: string | null;
    distanceL?: string | null;
    thicknessL?: string | null;
    colourL?: string | null;
    intermediateDistanceL?: string | null;
    readingDistanceL?: string | null;
    vertexDistanceL?: string | null;
    wrapAngleL?: string | null;
    tiltAngleL?: string | null;
    pdl?: number | null;
    eyePointL?: string | null;
    freamDataBoxAL?: string | null;
    freamDataBoxBL?: string | null;
    freamDataBoxEDL?: string | null;
    dbll?: number | null;
    mirrorCoatingL?: string | null;
    remark?: string | null;
    deliveredOn?: Date | null;
  }
}
