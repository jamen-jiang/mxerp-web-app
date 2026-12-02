declare namespace Statistics {
  interface EveryOrderCountResponse {
    type?: string;
    totalCount?: number;
    todayCount?: number;
  }
  interface EveryOrderEveryStatusCountResponse {
    type?: string;
    qty?: number;
    details?: Array<EveryOrderEveryStatusCountDetailResponse>;
  }
  interface EveryOrderEveryStatusCountDetailResponse {
    status?: string;
    qty?: number;
  }
  interface EveryDayStockResponse {
    name?: string;
    warehouseId?: number;
    group?: string;
    value?: number;
  }
  interface EveryDayOrderQtyResponse {
    name?: string;
    companyId?: number;
    group?: string;
    value?: number;
  }
}
