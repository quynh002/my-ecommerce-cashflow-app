
export type Location = 'Fuzhou' | 'A-Jian' | 'Overseas Warehouse';

export interface ProductVariation {
  id: string;
  color: string;
  size: string;
  quantity: number | '';
  sku?: string;
}

export interface PurchaseRecord {
  id: string;
  productName: string;
  imageUrl: string;
  variations: ProductVariation[];
  unitPrice: number;
  totalAmount: number;
  purchaseDate: string;
  payer: 'Annie' | 'Leo';
  location: Location;
}

export interface InventoryStats {
  totalSpent: number;
  totalQuantity: number;
  locationDistribution: Record<Location, number>;
  monthlyFlow: Array<{ month: string; amount: number; sortKey: string }>;
}

export interface ProductMaster {
  name: string;
  imageUrl: string;
}
