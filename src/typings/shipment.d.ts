declare namespace Shipment {
  interface ShipmentRequest {
    leaveStockOrderNumber: string | null;
    expressCompanyName: string | null;
    expressNumber: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
  }
  interface ShipmentDto extends Base.AuditedEntityDto {
    leaveStockOrderNumber?: string;
    expressCompanyName?: string;
    expressNumber?: string;
  }
}
