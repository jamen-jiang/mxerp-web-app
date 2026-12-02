declare namespace Shipment {
  interface ShipmentRequest {
    leaveStockOrderNumber: string | null;
    expressCompanyName: string | null;
    expressNumber: string | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
  }
  interface ShipmentResponse extends Base.Response {
    leaveStockOrderNumber?: string;
    expressCompanyName?: string;
    expressNumber?: string;
  }
}
