declare namespace BasicData {
  interface StoreRequest extends Base.PagedResultRequestDto {
    customerGroupId: number | null;
    code: string | null;
    name: string | null;
  }
  interface GetBasicStoresRequest extends Base.PagedResultRequestDto {
    code: string | null;
  }
  interface StoreDto extends Base.AuditedEntityDto {
    customerGroupId?: number | null;
    customerGroupCode?: string | null;
    customerGroupName?: string | null;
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
    storeContacts?: Array<StoreContactDto>;
  }
  interface StoreContactDto extends Base.AuditedEntityDto {
    storeId?: number | null;
    name?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    telephone?: string | null;
    area?: string | null;
    address?: string | null;
  }
  interface CurrencyRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface CurrencyDto extends Base.AuditedEntityDto {
    code?: string | null;
    name?: string | null;
    symbol?: string | null;
    acceptRate?: number | null;
    adjustRate?: number | null;
    standard?: boolean;
    isEnable?: boolean;
  }
  interface SalesSpuRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    customerGroupId: number | null;
    code: string | null;
    spuId: number | null;
    warehouseId: number | null;
  }
  interface GetBasicSalesSpusRequest extends Base.PagedResultRequestDto {
    productType: string;
    customerGroupId?: number | null;
    code: string | null;
  }
  interface SalesSpuDto extends Base.AuditedEntityDto {
    productType?: string;
    customerGroupId?: number | null;
    customerGroupCode?: string | null;
    customerGroupName?: string | null;
    code?: string | null;
    name?: string | null;
    description?: string | null;
    bulkOrderPacketInfo?: string | null;
    retailOrderPacketInfo?: string | null;
    price?: number | null;
    currencyCode?: string | null;
    salesSpuAssignItems?: Array<SalesSpuAssignItemDto>;
    salesSpuWorkSteps?: Array<SalesSpuWorkStepDto>;
    salesSpuRoutings?: Array<SalesSpuRoutingDto>;
    workStepIds?: Array<number> | null;
    attachmentIds?: Array<number> | null;
    markingAttachmentIds?: Array<number> | null;
    attributes?: Record<string, any>;
  }
  interface SalesSpuAssignItemDto {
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
  interface SalesSpuWorkStepDto {
    id?: number | null;
    salesSpuId?: number | null;
    workStepId?: number | null;
    sequence?: number | null;
    workStepCode?: string | null;
    workStepName?: string | null;
  }
  interface SalesSpuRoutingDto {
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
  interface CustomerSpuRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    code: string | null;
    name: string | null;
  }
  interface CustomerSpuDto extends Base.AuditedEntityDto {
    productType?: string;
    code?: string | null;
    name?: string | null;
    bagNumber?: string | null;
    customerGroupId?: number | null;
    customerGroupCode?: string | null;
    customerGroupName?: string | null;
    salesSpuId?: number | null;
    salesSpuCode?: string | null;
    salesSpuName?: string | null;
    brandId?: number | null;
    brandCode?: string | null;
    brandName?: string | null;
    attachmentIds?: Array<number> | null;
  }
  // interface GetBasicCustomerLensesRequest extends Base.PagedResultRequestDto {
  //   salesLensId: number | null;
  //   code: string | null;
  // }
  interface DiameterRequest extends Base.PagedResultRequestDto {
    size: number | null;
  }
  interface DiameterDto extends Base.AuditedEntityDto {
    size?: number | null;
    color?: string | null;
    r?: number | null;
    g?: number | null;
    b?: number | null;
    isDefault?: boolean;
    remark?: string | null;
  }
  interface EmployeeRequest extends Base.PagedResultRequestDto {
    number: string | null;
    barCode: string | null;
    name: string | null;
    departmentId: number | null;
    isEnable: boolean | null;
  }
  interface EmployeeDto extends Base.AuditedEntityDto {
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
  interface SupplierRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface SupplierDto extends Base.AuditedEntityDto {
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
  interface DictionaryRequest extends Base.PagedResultRequestDto {
    name: string | null;
    category: string | null;
  }
  interface DictionaryDto extends Base.AuditedEntityDto {
    name?: string | null;
    category?: string | null;
    remark?: string | null;
    dictionaryItems?: Array<DictionaryItemDto>;
  }
  interface DictionaryItemRequest extends Base.PagedResultRequestDto {
    dictionaryId: number;
    label: string | null;
    value: string | null;
  }
  interface DictionaryItemDto extends Base.EntityDto {
    dictionaryId?: number | null;
    label?: string | null;
    enLabel?: string | null;
    value?: string | null;
    sort?: number | null;
    remark?: string | null;
    i18ns?: Array<I18nDto> | null;
  }
  interface LensRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    supplierCode: string | null;
  }

  interface LensDto extends Base.AuditedEntityDto {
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
  interface ProcessRequest extends Base.PagedResultRequestDto {
    type: string | null;
    code: string | null;
    name: string | null;
  }
  interface ProcessDto extends Base.AuditedEntityDto {
    type?: string | null;
    code?: string | null;
    name?: string | null;
    price?: number | null;
    cost?: number | null;
    isCFUsable?: boolean;
    isKCUsable?: boolean;
    remark?: string | null;
  }
  export interface WarehouseRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  export interface WarehouseDto extends Base.AuditedEntityDto {
    code?: string | null;
    name?: string | null;
    address?: string | null;
    manageManName?: string | null;
    telephone?: string | null;
    isDefault?: boolean;
    remark?: string | null;
  }
  interface WorkStepRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface WorkStepDto extends Base.AuditedEntityDto {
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
  interface BrandRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface BrandDto extends Base.AuditedEntityDto {
    code?: string | null;
    name?: string | null;
    remark?: string | null;
  }
  interface RoutingRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
    disabled?: boolean | null;
  }
  interface RoutingDto extends Base.AuditedEntityDto {
    code?: string | null;
    name?: string | null;
    disabled?: boolean;
    remark?: string | null;
    routingSteps?: Array<RoutingStepDto>;
    /** 工序Id集合（后端计算属性） */
    workStepIds?: Array<number>;
    /** 工序行数量（后端计算属性） */
    stepCount?: number;
  }
  interface RoutingStepDto {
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
  interface RetailOrderWorkStepRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface RetailOrderWorkStepDto extends Base.AuditedEntityDto {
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
  interface SemiProductLensRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
    supplierCode: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
  }

  interface SemiProductLensDto extends Base.AuditedEntityDto {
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
    semiProductLensItems?: Array<SemiProductLensItemDto>;
  }

  interface SemiProductLensItemDto extends SemiProductLensDto {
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
  interface I18nDto extends Base.EntityDto {
    type?: string | null;
    relationId?: number | null;
    language?: string | null;
    value?: string | null;
  }
  interface SMDCustomerRequest extends Base.PagedResultRequestDto {
    code?: string | null;
  }
  interface SMDCustomerDto extends Base.AuditedEntityDto {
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
  interface AttributeRequest extends Base.PagedResultRequestDto {
    productType: string;
    entityType: string;
    code: string | null;
    name: string | null;
  }
  interface AttributeDto extends Base.AuditedEntityDto {
    productType?: string | null;
    entityType?: string | null;
    code?: string | null;
    name?: string | null;
    inputType?: string | null;
    dataType?: string | null;
    isRequired?: boolean;
    isFilter?: boolean;
    sort?: number | null;
    remark?: string | null;
    attributeItems?: Array<AttributeItemDto>;
    attributeValidateRules?: Array<AttributeValidateRuleDto>;
  }
  interface AttributeItemDto extends Base.EntityDto {
    attributeId?: number | null;
    value?: string | null;
    name?: string | null;
    isDefault?: boolean;
    sort?: number | null;
  }
  interface AttributeValidateRuleDto extends Base.EntityDto {
    attributeId?: number | null;
    expression?: string | null;
    errorMessage?: string | null;
    sort?: number | null;
  }
  interface SpecAttributeRequest extends Base.PagedResultRequestDto {
    productType: string;
    code: string | null;
    name: string | null;
  }
  interface SpecAttributeDto extends Base.AuditedEntityDto {
    productType?: string | null;
    code?: string | null;
    name?: string | null;
    inputType?: string | null;
    dataType?: string | null;
    sort?: number | null;
    remark?: string | null;
    specAttributeItems?: Array<SpecAttributeItemDto>;
    specAttributeValidateRules?: Array<SpecAttributeValidateRuleDto>;
  }
  interface SpecAttributeItemDto extends Base.EntityDto {
    specAttributeId?: number | null;
    value?: string | null;
    name?: string | null;
    isDefault?: boolean;
    sort?: number | null;
  }
  interface SpecAttributeValidateRuleDto extends Base.EntityDto {
    specAttributeId?: number | null;
    expression?: string | null;
    errorMessage?: string | null;
    sort?: number | null;
  }
  interface SpuRequest extends Base.PagedResultRequestDto {
    productType: string;
    supplierId: number | null;
    code: string | null;
    name: string | null;
    attributes: Record<string, any> | null;
  }
  interface GetBasicSpusRequest extends Base.PagedResultRequestDto {
    productType: string;
    code: string | null;
  }
  interface SpuDto extends Base.AuditedEntityDto {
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
    isDisabled?: boolean;
    remark?: string | null;
    attributes?: Record<string, any>;
    companyIds?: Array<number>;
    companies?: Array<BasicData.CompanyDto>;
  }
  interface SpecAttributesDto {
    sph?: number | null;
    cyl?: number | null;
    eyeType?: string | null;
    diameter?: number | null;
    base?: number | null;
    add?: number | null;
  }
  interface SkuRequest extends Base.PagedResultRequestDto {
    productType: string;
    spuId: number | null;
    opc: string | null;
    supplierId: number | null;
    specAttributes: Record<string, string | null> | null;
    attributes?: Record<string, string | null> | null;
  }
  interface SkuDto extends Base.AuditedEntityDto {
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
    isDisabled?: boolean;
    remark?: string | null;
    spuAttributes?: Record<string, any>;
    specAttributes?: SpecAttributesDto | null;
    attributes?: Record<string, any>;
  }
  interface SalesSkuRequest extends Base.PagedResultRequestDto {
    productType: string;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    specAttributes: Record<string, string | null> | null;
    attributes?: Record<string, string | null> | null;
  }
  interface SalesSkuDto extends Base.AuditedEntityDto {
    productType?: string | null;
    customerGroupId?: number | null;
    customerGroupCode?: string | null;
    customerGroupName?: string | null;
    salesSpuId?: number | null;
    salesSpuCode?: string | null;
    salesSpuName?: string | null;
    salesSpuDescription?: string | null;
    opc?: string | null;
    remark?: string | null;
    salesSpuAttributes?: Record<string, any>;
    specAttributes?: SpecAttributesDto | null;
    attributes?: Record<string, any>;
  }
  interface TaxRateRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface TaxRateDto extends Base.AuditedEntityDto {
    code?: string | null;
    name?: string | null;
    rate?: number | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface UnitRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface UnitDto extends Base.AuditedEntityDto {
    code?: string | null;
    name?: string | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface PositionRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface PositionDto extends Base.AuditedEntityDto {
    category?: string | null;
    code?: string | null;
    name?: string | null;
    shortName?: string | null;
    endProductCode?: string | null;
    semiProductCode?: string | null;
    sort?: number | null;
    remark?: string | null;
  }
  interface SpuBrandRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface SpuBrandDto extends Base.AuditedEntityDto {
    code?: string | null;
    name?: string | null;
    remark?: string | null;
  }
  interface CompanyRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface CompanyDto extends Base.AuditedEntityDto {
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
    companyContacts?: Array<CompanyContactDto>;
  }
  interface CompanyContactDto extends Base.AuditedEntityDto {
    companyId?: number | null;
    name?: string | null;
    telephone?: string | null;
    area?: string | null;
    address?: string | null;
  }
  interface CustomerGroupDto extends Base.AuditedEntityDto {
    type?: string | null;
    code?: string | null;
    name?: string | null;
    payMode?: string | null;
    address?: string | null;
    remark?: string | null;
  }
  interface CustomerGroupRequest extends Base.PagedResultRequestDto {
    code: string | null;
    name: string | null;
  }
  interface SalesSpuOtherAssignItemRequest extends Base.PagedResultRequestDto {
    customerGroupId: number | null;
    salesSpuCode: string | null;
    coating: string | null;
    spuId: number | null;
    warehouseId: number | null;
  }
  interface SalesSpuOtherAssignItemDto extends Base.AuditedEntityDto, Base.CustomerGroup, Base.SalesSpu, Base.Spu, Base.Supplier, Base.Warehouse {
    coating?: string | null;
  }
  /** 成品代码配置分页请求 */
  interface EndProductCodeConfigRequest extends Base.PagedResultRequestDto {
    category: string | null;
    code: string | null;
    degreesType: string | null;
  }

  /** 成品代码配置响应 */
  interface EndProductCodeConfigDto extends Base.AuditedEntityDto {
    category?: string | null;
    spuId?: number | null;
    spuCode?: string | null;
    degreesType?: string | null;
    sort?: number | null;
  }
}
