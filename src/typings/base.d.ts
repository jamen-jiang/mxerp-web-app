declare namespace Base {
  /** 对应 Snow.Application.Dtos.EntityDto */
  interface EntityDto {
    id?: number | null;
  }

  /** 对应 Snow.Application.Dtos.CreationAuditedEntityDto */
  interface CreationAuditedEntityDto extends EntityDto {
    creatorId?: number | null;
    creator?: string | null;
    creationTime?: Date | null;
  }

  /** 对应 Snow.Application.Dtos.AuditedEntityDto */
  interface AuditedEntityDto extends CreationAuditedEntityDto {
    lastModifierId?: number | null;
    lastModifier?: string | null;
    lastModificationTime?: Date | null;
  }
  /** 对应 Snow.Application.Dtos.PagedResultRequestDto */
  interface PagedResultRequestDto {
    uniqueKeys: Array<number | string>;
    /** 每页大小 */
    pageSize?: number;
    /** 当前页码 */
    pageIndex?: number;
    /** 查询对象 */
  }
  /**
   * @description 统一返回列表
   */
  interface ListResultDto<T = any> {
    /**
     * @description 列表
     */
    items: T[];
  }
  /**
   * @description 统一返回分页列表
   */
  interface PagedResultDto<T = any> extends ListResultDto<T> {
    /**
     * @description 数据总数
     */
    totalCount: number;
  }
  /**
   * @description 操作结果明细
   */
  interface OperationResultDto {
    /**
     * @description 是否成功
     */
    isSuccess: boolean;
    /**
     * @description 提示消息
     */
    message: string;
  }
  /**
   * @description 统一返回对象
   */
  interface ApiResult<T = any> {
    /**
     * 状态码
     */
    status: number;
    /**
     * 提示消息
     */
    message: string;
    /**
     * 返回的数据
     */
    data: T;
    /**
     * 是否成功
     */
    isSuccess: boolean;
    /**
     * @description 附加信息
     */
    details?: string;
    /**
     * @description 链路追踪 Id
     */
    traceId?: string;
  }
  interface ComboBox {
    category: string;
    comboBoxItems: Array<ComboBoxItem>;
  }
  interface ComboBoxItem {
    label: string | (() => any);
    value: string;
    disabled?: boolean;
    license?: string;
    i18ns?: Array<BasicData.I18nDto>;
  }
  interface SelectOptionDto {
    type?: string;
    value?: any;
    label?: string;
    disabled?: boolean;
  }
  interface TreeSelectOptionDto {
    type?: string;
    pKey?: any;
    key?: any;
    /** 原始主键（key 已加类型前缀用于保证全局唯一，取值请用 id） */
    id?: any;
    label?: string;
    disabled?: boolean;
    children?: Array<TreeSelectOptionDto>;
  }
  interface Tree<T> {
    id: number;
    parentId?: number;
    children?: Array<T>;
  }
  interface SkuInfoViewRequest {
    productType?: string | null;
    qtyType?: string | null;
    isSales?: boolean | null;
    skuInfos?: Array<SkuInfoDto> | null;
  }
  interface Relation {
    relationType?: string | null;
    relationId?: number | null;
    relationItemId?: number | null;
    relationNumber?: string | null;
    relationCustomerOrderNumber?: string | null;
    relationCustomerPONumber?: string | null;
    relationOrderRef?: string | null;
  }
  interface Store {
    storeId?: number | null;
    storeCode?: string | null;
    storeName?: string | null;
    storeCityCode?: string | null;
    storeCityName?: string | null;
  }
  interface Company {
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    companyGroup?: string | null;
  }
  interface CustomerGroup {
    customerGroupId?: number | null;
    customerGroupCode?: string | null;
    customerGroupName?: string | null;
  }
  interface SalesSpu {
    salesSpuId?: number | null;
    salesSpuCode?: string | null;
    salesSpuName?: string | null;
    salesSpuDescription?: string | null;
  }
  interface SalesSpuR {
    salesSpuIdR?: number | null;
    salesSpuCodeR?: string | null;
    salesSpuNameR?: string | null;
    salesSpuDescriptionR?: string | null;
    salesSpuPacketInfoR?: string | null;
  }
  interface SalesSpuL {
    salesSpuIdL?: number | null;
    salesSpuCodeL?: string | null;
    salesSpuNameL?: string | null;
    salesSpuDescriptionL?: string | null;
    salesSpuPacketInfoL?: string | null;
  }
  interface CustomerSpu {
    customerSpuId?: number | null;
    customerSpuCode?: string | null;
    customerSpuBagNumber?: string | null;
  }
  interface CustomerSpuR {
    customerSpuIdR?: number | null;
    customerSpuCodeR?: string | null;
    customerSpuBagNumberR?: string | null;
  }
  interface CustomerSpuL {
    customerSpuIdL?: number | null;
    customerSpuCodeL?: string | null;
    customerSpuBagNumberL?: string | null;
  }
  interface Brand {
    brandId?: number | null;
    brandCode?: string | null;
    brandName?: string | null;
  }
  interface BrandR {
    brandIdR?: number | null;
    brandCodeR?: string | null;
    brandNameR?: string | null;
  }
  interface BrandL {
    brandIdL?: number | null;
    brandCodeL?: string | null;
    brandNameL?: string | null;
  }
  interface Warehouse {
    warehouseId?: number | null;
    warehouseCode?: string | null;
    warehouseName?: string | null;
  }
  interface WarehouseR {
    warehouseIdR?: number | null;
    warehouseCodeR?: string | null;
    warehouseNameR?: string | null;
  }
  interface WarehouseL {
    warehouseIdL?: number | null;
    warehouseCodeL?: string | null;
    warehouseNameL?: string | null;
  }
  interface Currency {
    currencyCode?: string | null;
  }
  interface LicenseItem {
    productType: string;
    license: string;
  }
  interface Spu {
    spuId?: number | null;
    spuCode?: string | null;
    spuName?: string | null;
    spuDescription?: string | null;
    spuGroup?: string | null;
  }
  interface SpuR {
    spuIdR?: number | null;
    spuCodeR?: string | null;
    spuNameR?: string | null;
    spuDescriptionR?: string | null;
    spuGroupR?: string | null;
  }
  interface SpuL {
    spuIdL?: number | null;
    spuCodeL?: string | null;
    spuNameL?: string | null;
    spuDescriptionL?: string | null;
    spuGroupL?: string | null;
  }
  interface Supplier {
    supplierId?: number | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    supplierNumber?: string | null;
  }
  interface SupplierR {
    supplierIdR?: number | null;
    supplierCodeR?: string | null;
    supplierNameR?: string | null;
    supplierNumberR?: string | null;
  }
  interface SupplierL {
    supplierIdL?: number | null;
    supplierCodeL?: string | null;
    supplierNameL?: string | null;
    supplierNumberL?: string | null;
  }
  interface SkuInfoDto extends QtyDto {
    id?: number | null;
    salesSpuId?: number | null;
    salesSpuCode?: string | null;
    salesSpuName?: string | null;
    salesSpuDescription?: string | null;
    skuId?: number | null;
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
    unit?: string | null;
    price?: number | null;
    taxRate?: number | null;
    spuAttributes?: Record<string, any>;
    specAttributes?: BasicData.SpecAttributesDto | null;
    otherAttributes?: Record<string, any>;
  }
  interface QtyDto {
    qty?: number | null;
    freezeQty?: number | null;
    upperLimitQty?: number | null;
    lowerLimitQty?: number | null;
    enterStockQty?: number | null;
    leaveStockQty?: number | null;
    purchaseQty?: number | null;
    profitQty?: number | null;
    lossQty?: number | null;
    deductQty?: number | null;
    customizedQty?: number | null;
    oweQty?: number | null;
    actualQty?: number | null;
    reversalQty?: number | null;
    pendingLeaveStockQty?: number | null;
    canLeaveStockQty?: number | null;
  }
  interface Tip {
    content: string;
    status: string;
  }
  interface TipResult {
    tips: Array<Tip>;
  }
  interface BasicSkuDto {
    salesSpuId?: number | null;
    skuId?: number | null;
    spuId?: number | null;
    specAttributes?: BasicData.SpecAttributesDto | null;
  }
}
