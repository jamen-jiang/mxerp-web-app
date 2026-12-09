declare namespace Report {
  interface ExportSpuStockActionLogStatisticsRangesRequest {
    productType: string | null;
    lensCode: string | null;
    warehouseCode: string | null;
    month: string | null;
    types: Array<string> | null;
  }
  interface SpuStockActionLogStatisticsRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    type: string | null;
    spuId: number | null;
    warehouseId: number | null;
    finishedTimeStart: Date | null;
    finishedTimeEnd: Date | null;
  }
  interface SpuStockActionLogStatisticsDto {
    /** 产品Id */
    spuId: number | null;

    /** 产品代码 */
    spuCode: string | null;

    /** 产品名称 */
    spuName: string | null;

    /** 供应商代码（可空） */
    supplierCode: string | null;
    supplierOldCode: string | null;
    /** 仓库Id */
    warehouseId: number | null;

    /** 仓库代码 */
    warehouseCode: string | null;

    /** 仓库名称 */
    warehouseName: string | null;

    /** 期初 */
    opening: number | null;

    /** 期末 */
    ending: number | null;

    /** 动态列：业务类型/客户代码 -> 数量 */
    dynamics: Record<string, number> | null;
  }
  interface EndProductStockActionLogStatisticsRequest extends Base.PagedResultRequestDto {
    finishedTimeStart: Date | null;
    finishedTimeEnd: Date | null;
    spuId: number | null;
    type: string | null;
    degreesType: string | null;
  }
  /** 镜种出入库记录统计响应 */
  interface EndProductStockActionLogStatisticsDto {
    /** 镜种Id */
    spuId: number | null;

    /** 供应商代码（可空） */
    supplierCode: string | null;

    /** 镜种代码 */
    spuCode: string | null;

    /** 镜种名称 */
    spuName: string | null;

    /** 度数类型 */
    degreesType: string | null;

    /** 库存 */
    stock: number | null;
    /** 动态列：业务类型/客户代码 -> 数量 */
    dynamics: Record<string, number> | null;
  }
}
