declare namespace Basic {
  interface GetSkuInfosRequest {
    salesSpuId?: number | null;
    spuId?: number | null;
    file: File | null;
  }
  interface ExportRangeExcelRequest {
    productType?: string | null;
    skuInfos?: Array<Base.SkuInfoResponse> | null;
  }
  // interface LensRangeResponse {
  //   sph: number;
  //   cyl: number;
  //   eyeType: string;
  //   diameter: number;
  //   base: number;
  //   add: number;
  // }
}
