declare namespace BasicData {
  interface StoreRequest extends Base.PageRequest {
    companyId: number | null;
    code: string | null;
    name: string | null;
  }
  interface GetBasicStoresRequest extends Base.PageRequest {
    code: string | null;
  }
  interface StoreResponse extends Base.Response {
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    code?: string | null;
    name?: string | null;
    shortName?: string | null;
    number?: string | null;
    invoiceTitle?: string | null;
    telephone?: string | null;
    fax?: string | null;
    email?: string | null;
    cityCode?: string | null;
    cityName?: string | null;
    areaCode?: string | null;
    postCode?: string | null;
    logisticsCode?: string | null;
    logisticsName?: string | null;
    address?: string | null;
    billingAddress?: string | null;
    signer?: string | null;
    convertCode?: string | null;
    storeContacts?: Array<StoreContactResponse>;
  }
  interface StoreContactResponse extends Base.Response {
    storeId?: number | null;
    name?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    telephone?: string | null;
    area?: string | null;
    address?: string | null;
  }
  interface CurrencyRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface CurrencyResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    symbol?: string | null;
    acceptRate?: number | null;
    adjustRate?: number | null;
    standard?: boolean;
    isEnable?: boolean;
  }
  interface SalesSpuRequest extends Base.PageRequest {
    productType: string | null;
    companyId: number | null;
    code: string | null;
    spuId: number | null;
    warehouseId: number | null;
  }
  interface GetBasicSalesSpusRequest extends Base.PageRequest {
    productType: string;
    companyId: number | null;
    code: string | null;
  }
  interface SalesSpuResponse extends Base.Response {
    productType?: string;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    code?: string | null;
    name?: string | null;
    description?: string | null;
    bulkOrderPacketInfo?: string | null;
    retailOrderPacketInfo?: string | null;
    price?: number | null;
    currencyCode?: string | null;
    salesSpuAssignItems?: Array<SalesSpuAssignItemResponse>;
    salesSpuWorkSteps?: Array<SalesSpuWorkStepResponse>;
    salesSpuRoutings?: Array<SalesSpuRoutingResponse>;
    workStepIds?: Array<number> | null;
    attachmentIds?: Array<number> | null;
    markingAttachmentIds?: Array<number> | null;
    attributes?: Record<string, any>;
  }
  interface SalesSpuAssignItemResponse {
    id?: number | null;
    salesSpuId?: number | null;
    sequence?: number | null;
    spuId?: number | null;
    spuCode?: string | null;
    spuName?: string | null;
    spuDescription?: string | null;
    supplierId?: number | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    warehouseId?: number | null;
    warehouseCode?: string | null;
    warehouseName?: string | null;
    isPriorityCustomized?: boolean;
  }
  interface SalesSpuWorkStepResponse {
    id?: number | null;
    salesSpuId?: number | null;
    workStepId?: number | null;
    sequence?: number | null;
    workStepCode?: string | null;
    workStepName?: string | null;
  }
  interface SalesSpuRoutingResponse {
    id?: number | null;
    salesSpuId?: number | null;
    spuId?: number | null;
    spuCode?: string | null;
    spuName?: string | null;
    routingId?: number | null;
    routingCode?: string | null;
    routingName?: string | null;
  }
  interface SalesSpuRoutingPayload {
    spuId: number;
    routingId: number;
  }
  interface CustomerSpuRequest extends Base.PageRequest {
    productType: string | null;
    companyId: number | null;
    salesSpuCode: string | null;
    code: string | null;
    name: string | null;
  }
  interface CustomerSpuResponse extends Base.Response {
    productType?: string;
    code?: string | null;
    name?: string | null;
    bagNumber?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    salesSpuId?: number | null;
    salesSpuCode?: string | null;
    salesSpuName?: string | null;
    brandId?: number | null;
    brandCode?: string | null;
    brandName?: string | null;
    attachmentIds?: Array<number> | null;
  }
  // interface GetBasicCustomerLensesRequest extends Base.PageRequest {
  //   salesLensId: number | null;
  //   code: string | null;
  // }
  interface DiameterRequest extends Base.PageRequest {
    size: number | null;
  }
  interface DiameterResponse extends Base.Response {
    size?: number | null;
    color?: string | null;
    r?: number | null;
    g?: number | null;
    b?: number | null;
    isDefault?: boolean;
    remark?: string | null;
  }
  interface EmployeeRequest extends Base.PageRequest {
    number: string | null;
    barCode: string | null;
    name: string | null;
    departmentId: number | null;
    isEnable: boolean | null;
  }
  interface EmployeeResponse extends Base.Response {
    number?: string | null;
    barCode?: string | null;
    name?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    gender?: boolean;
    isEnable?: boolean;
    remark?: string | null;
    disabled: boolean;
  }
  interface SupplierRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface SupplierResponse extends Base.Response {
    code?: string | null;
    oldCode?: string | null;
    name?: string | null;
    number?: string | null;
    shortName?: string | null;
    address?: string | null;
    telephone?: string | null;
    fax?: string | null;
    email?: string | null;
    contactPerson?: string | null;
    taxRateId?: string | null;
    taxRateCode?: string | null;
    taxRateName?: string | null;
    payMode?: string | null;
    deliveryMode?: string | null;
    remark?: string | null;
  }
  interface DictionaryRequest extends Base.PageRequest {
    name: string | null;
    category: string | null;
  }
  interface DictionaryResponse extends Base.Response {
    name?: string | null;
    category?: string | null;
    remark?: string | null;
    dictionaryItems?: Array<DictionaryItemResponse>;
  }
  interface DictionaryItemRequest extends Base.PageRequest {
    dictionaryId: number;
    label: string | null;
    value: string | null;
  }
  interface DictionaryItemResponse extends Base.Response {
    dictionaryId?: number | null;
    label?: string | null;
    enLabel?: string | null;
    value?: string | null;
    sort?: number | null;
    remark?: string | null;
    i18ns?: Array<I18nResponse> | null;
  }
  interface LensRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    supplierCode: string | null;
  }

  interface LensResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    description?: string | null;
    brand?: string | null;
    type?: string | null;
    material?: string | null;
    maxSPH?: number | null;
    minSPH?: number | null;
    maxCYL?: number | null;
    minCYL?: number | null;
    maxADD?: number | null;
    minADD?: number | null;
    size?: string | null;
    purchasePrice?: number | null;
    unit?: string | null;
    refraction?: string | null;
    technology?: string | null;
    focus?: string | null;
    texture?: string | null;
    specialApply?: string | null;
    isEnable?: boolean;
    shelf1?: string | null;
    shelf2?: string | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    supplierNumber?: string | null;
    currencyCode?: string | null;
  }
  interface ProcessRequest extends Base.PageRequest {
    type: string | null;
    code: string | null;
    name: string | null;
  }
  interface ProcessResponse extends Base.Response {
    type?: string | null;
    code?: string | null;
    name?: string | null;
    price?: number | null;
    cost?: number | null;
    isCFUsable?: boolean;
    isKCUsable?: boolean;
    remark?: string | null;
  }
  export interface WarehouseRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  export interface WarehouseResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    address?: string | null;
    manageManName?: string | null;
    telephone?: string | null;
    isDefault?: boolean;
    remark?: string | null;
  }
  interface WorkStepRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface WorkStepResponse extends Base.Response {
    prevSequence?: number | null;
    prevName?: string | null;
    nextSequence?: number | null;
    nextName?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    sequence?: number | null;
    code?: string | null;
    name?: string | null;
    isMust?: boolean;
    remark?: string | null;
  }
  interface BrandRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface BrandResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    remark?: string | null;
  }
  interface RoutingRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
    disabled?: boolean | null;
  }
  interface RoutingResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    disabled?: boolean;
    remark?: string | null;
    routingSteps?: Array<RoutingStepResponse>;
    /** 工序Id集合（后端计算属性） */
    workStepIds?: Array<number>;
    /** 工序行数量（后端计算属性） */
    stepCount?: number;
  }
  interface RoutingStepResponse {
    id?: number | null;
    routingId?: number | null;
    sequence?: number | null;
    workStepId?: number | null;
    workStepCode?: string | null;
    workStepName?: string | null;
    departmentId?: number | null;
    departmentName?: string | null;
    isMust?: boolean;
    timeInMins?: number | null;
    remark?: string | null;
  }
  /** 路线工序行提交载荷（不含 id，顺序由前端数组下标 + 1 生成） */
  interface RoutingStepPayload {
    /** 编辑态允许为空（未选择工序），提交前必须由表单校验拦下 */
    workStepId: number | null;
    sequence: number;
    isMust?: boolean;
    timeInMins?: number | null;
    remark?: string | null;
  }
  /** 路线新增/修改提交载荷 */
  interface RoutingPayload {
    id?: number | null;
    code: string;
    name: string;
    remark?: string | null;
    steps?: Array<RoutingStepPayload>;
  }
  interface RetailOrderWorkStepRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface RetailOrderWorkStepResponse extends Base.Response {
    sequence?: number | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    code?: string | null;
    name?: string | null;
    prevSequence?: number | null;
    prevName?: string | null;
    nextSequence?: number | null;
    nextName?: string | null;
    remark?: string | null;
  }
  interface SemiProductLensRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
    supplierCode: string | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
  }

  interface SemiProductLensResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    description?: string | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    supplierNumber?: string | null;
    materialBrand?: string | null;
    materialAction?: string | null;
    refraction?: string | null;
    lensStyle?: string | null;
    coating?: string | null;
    unit?: string | null;
    semiProductLensItems?: Array<SemiProductLensItemResponse>;
  }

  interface SemiProductLensItemResponse extends SemiProductLensResponse {
    semiProductLensId?: number | null;
    diameter?: number | null;
    base?: number | null;
    add?: number | null;
    eyeType?: string | null;
    opc?: string | null;
    cThk?: number | null;
    eThk?: number | null;
    sag?: number | null;
  }
  interface I18nResponse extends Base.Response {
    type?: string | null;
    relationId?: number | null;
    language?: string | null;
    value?: string | null;
  }
  interface SMDCustomerRequest extends Base.PageRequest {
    code?: string | null;
  }
  interface SMDCustomerResponse extends Base.Response {
    parentCustomerCode?: string | null;
    code?: string | null;
    sender?: string | null;
    senderTelephone?: string | null;
    senderAddress?: string | null;
    recipientCompany?: string | null;
    recipient?: string | null;
    recipientTelephone?: string | null;
    recipientAddress?: string | null;
    payMode?: string | null;
    consignmentPaymentMonthlySettlementCardNumber?: string | null;
    consignmentGoods?: string | null;
    consignmentGoodsContent?: string | null;
    consignmentGoodsCode?: string | null;
    consignmentGoodsQty?: number | null;
    qty?: number | null;
    actualWeight?: number | null;
    chargeableWeight?: number | null;
    businessType?: string | null;
    isCollectionOnDelivery?: string | null;
    collectionOnDeliveryAmount?: number | null;
    collectionCardNumber?: string | null;
    isInsured?: string | null;
    insuredAmount?: number | null;
    standardizedPackaging?: number | null;
    otherAmount?: number | null;
    personalizedPackaging?: number | null;
    isSelfPickup?: string | null;
    isSignTheReceipt?: string | null;
    isScheduledDelivery?: string | null;
    deliveryDate?: Date | null;
    deliveryTimeSpan?: string | null;
    isElectronicAcceptance?: string | null;
    photoType?: string | null;
    isPolicyDelivery?: string | null;
    isPhotoVerification?: string | null;
    isFragile?: string | null;
    fragileAmount?: number | null;
    isSpecialDeliveryReceipt?: string | null;
    isOverlengthAndOverweightService?: string | null;
    overlengthAndOverweightServiceAmount?: number | null;
    isDoorToDoorInstallation?: string | null;
    installationType?: string | null;
    receiver?: string | null;
    senderSignature?: string | null;
    senderDate?: Date | null;
    signForSMSNotification?: string | null;
    deliverySMSToWarehouse?: string | null;
    senderRemark?: string | null;
    long?: number | null;
    wide?: number | null;
    tall?: number | null;
    extendedField1?: string | null;
    extendedField2?: string | null;
    extendedField3?: string | null;
    extendedField4?: string | null;
  }
  interface AttributeRequest extends Base.PageRequest {
    productType: string;
    scope: string;
    code: string | null;
    name: string | null;
  }
  interface AttributeResponse extends Base.Response {
    productType?: string | null;
    scope?: string | null;
    code?: string | null;
    name?: string | null;
    inputType?: string | null;
    dataType?: string | null;
    isKey?: boolean;
    isRequired?: boolean;
    isFilter?: boolean;
    sort?: number | null;
    remark?: string | null;
    attributeItems?: Array<AttributeItemResponse>;
    attributeValidateRules?: Array<AttributeValidateRuleResponse>;
  }
  interface AttributeItemResponse extends Base.Response {
    attributeId?: number | null;
    value?: string | null;
    name?: string | null;
    isDefault?: boolean;
    sort?: number | null;
  }
  interface AttributeValidateRuleResponse extends Base.Response {
    attributeId?: number | null;
    expression?: string | null;
    errorMessage?: string | null;
    sort?: number | null;
  }
  interface SpuRequest extends Base.PageRequest {
    productType: string;
    supplierId: number | null;
    code: string | null;
    name: string | null;
    attributes: Record<string, any> | null;
  }
  interface GetBasicSpusRequest extends Base.PageRequest {
    productType: string;
    code: string | null;
  }
  interface SpuResponse extends Base.Response {
    productType?: string | null;
    group?: string | null;
    supplierId?: number | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    brandId?: number | null;
    brandCode?: string | null;
    brandName?: string | null;
    code?: string | null;
    name?: string | null;
    description?: string | null;
    purchasePrice?: number | null;
    currencyId?: number | null;
    currencyCode?: string | null;
    currencyName?: string | null;
    unitId?: number | null;
    unitCode?: string | null;
    unitName?: string | null;
    taxRateId?: string | null;
    taxRateCode?: string | null;
    taxRateName?: string | null;
    moq?: number | null;
    disabled?: boolean;
    remark?: string | null;
    attributes?: Record<string, any>;
    companyIds?: Array<number>;
    companies?: Array<BasicData.CompanyResponse>;
  }
  interface SkuRequest extends Base.PageRequest {
    productType: string;
    spuId: number | null;
    opc: string | null;
    supplierId: number | null;
    keyAttributes: Record<string, any> | null;
  }
  interface SkuResponse extends Base.Response {
    productType?: string | null;
    supplierId?: number | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    brandId?: number | null;
    brandCode?: string | null;
    brandName?: string | null;
    spuId?: number | null;
    spuCode?: string | null;
    spuName?: string | null;
    spuDescription?: string | null;
    opc?: string | null;
    purchasePrice?: number | null;
    currencyId?: number | null;
    currencyCode?: string | null;
    currencyName?: string | null;
    unitId?: number | null;
    unitCode?: string | null;
    unitName?: string | null;
    taxRateId?: string | null;
    taxRateCode?: string | null;
    taxRateName?: string | null;
    moq?: number | null;
    disabled?: boolean;
    remark?: string | null;
    spuAttributes?: Record<string, any>;
    keyAttributes?: Record<string, any>;
    otherAttributes?: Record<string, any>;
    attributes?: Record<string, any>;
  }
  interface SalesSkuRequest extends Base.PageRequest {
    productType: string;
    companyId: number | null;
    salesSpuCode: string | null;
    keyAttributes: Record<string, any> | null;
  }
  interface SalesSkuResponse extends Base.Response {
    productType?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    salesSpuId?: number | null;
    salesSpuCode?: string | null;
    salesSpuName?: string | null;
    salesSpuDescription?: string | null;
    opc?: string | null;
    remark?: string | null;
    salesSpuAttributes?: Record<string, any>;
    keyAttributes?: Record<string, any>;
    otherAttributes?: Record<string, any>;
    attributes?: Record<string, any>;
  }
  interface TaxRateRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface TaxRateResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    rate?: number | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface UnitRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface UnitResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface PositionRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface PositionResponse extends Base.Response {
    category?: string | null;
    code?: string | null;
    name?: string | null;
    shortName?: string | null;
    endProductCode?: string | null;
    semiProductCode?: string | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface SpuBrandRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface SpuBrandResponse extends Base.Response {
    code?: string | null;
    name?: string | null;
    remark?: string | null;
  }
  interface CompanyRequest extends Base.PageRequest {
    code: string | null;
    name: string | null;
  }
  interface CompanyResponse extends Base.Response {
    region?: string | null;
    group?: string | null;
    code?: string | null;
    name?: string | null;
    shortName?: string | null;
    numberCode?: string | null;
    telephone?: string | null;
    fax?: string | null;
    email?: string | null;
    areaCode?: string | null;
    postCode?: string | null;
    currencyId?: number | null;
    currencyCode?: string | null;
    markUp?: number | null;
    address?: string | null;
    billingAddress?: string | null;
    sort?: number | null;
    remark?: string | null;
    companyContacts?: Array<CompanyContactResponse>;
  }
  interface CompanyContactResponse extends Base.Response {
    companyId?: number | null;
    name?: string | null;
    telephone?: string | null;
    area?: string | null;
    address?: string | null;
  }
  interface SalesSpuOtherAssignItemRequest extends Base.PageRequest {
    companyId: number | null;
    salesSpuCode: string | null;
    coating: string | null;
    spuId: number | null;
    warehouseId: number | null;
  }
  interface SalesSpuOtherAssignItemResponse extends Base.Response, Base.Company, Base.SalesSpu, Base.Spu, Base.Supplier, Base.Warehouse {
    coating?: string | null;
  }
  /** 成品代码配置分页请求 */
  interface EndProductCodeConfigRequest extends Base.PageRequest {
    category: string | null;
    code: string | null;
    degreesType: string | null;
  }

  /** 成品代码配置响应 */
  interface EndProductCodeConfigResponse extends Base.Response {
    category?: string | null;
    spuId?: number | null;
    spuCode?: string | null;
    degreesType?: string | null;
    sort?: number | null;
  }
}
