declare namespace Statistics {
  interface EveryOrderCountDto {
    type?: string;
    totalCount?: number;
    todayCount?: number;
  }
  interface EveryOrderEveryStatusCountDto {
    type?: string;
    qty?: number;
    details?: Array<EveryOrderEveryStatusCountDetailDto>;
  }
  interface EveryOrderEveryStatusCountDetailDto {
    status?: string;
    qty?: number;
  }
  interface EveryDayStockDto {
    name?: string;
    warehouseId?: number;
    group?: string;
    value?: number;
  }
  interface EveryDayOrderQtyDto {
    name?: string;
    companyId?: number;
    group?: string;
    value?: number;
  }
}
