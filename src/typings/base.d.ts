declare namespace Base {
  interface Response {
    id?: number | null;
    createdBy?: number | null;
    createdByName?: string | null;
    createdOn?: Date | null;
    updatedBy?: number | null;
    updatedByName?: string | null;
    updatedOn?: Date | null;
  }
  /** 统一请求分页对象 */
  interface PageRequest {
    uniqueValues: Array<number | string>;
    /** 每页大小 */
    pageSize?: number;
    /** 当前页码 */
    pageIndex?: number;
    /** 查询对象 */
  }
  /**
   * @description 统一返回分页列表
   */
  interface PageResponse<T = any> {
    /**
     * @description 数据总数
     */
    totalCount: number;
    /**
     * @description 每页大小
     */
    pageSize: number;
    /**
     * @description 当前页码
     */
    pageIndex: number;
    /**
     * @description 列表
     */
    list: T[];
  }
  /**
   * @description 统一返回对象
   */
  interface ApiResponse<T = any> {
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
    i18ns?: Array<BasicData.I18nResponse>;
  }
  interface SelectOptionResponse {
    type?: string;
    value?: any;
    label?: string;
    disabled?: boolean;
  }
  interface TreeSelectOptionResponse {
    type?: string;
    pKey?: any;
    key?: any;
    /** 原始主键（key 已加类型前缀用于保证全局唯一，取值请用 id） */
    id?: any;
    label?: string;
    disabled?: boolean;
    children?: Array<TreeSelectOptionResponse>;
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
    skuInfos?: Array<SkuInfoResponse> | null;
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
  interface SkuInfoResponse extends QtyResponse {
    id?: number | null;
    salesSkuId?: number | null;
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
    skuAttributes?: Record<string, any>;
    otherAttributes?: Record<string, any>;
  }
  interface QtyResponse {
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
  interface BasicSkuResponse {
    salesSkuId?: number | null;
    salesSpuId?: number | null;
    skuId?: number | null;
    spuId?: number | null;
    keyAttributes?: Record<string, any>;
  }
}
