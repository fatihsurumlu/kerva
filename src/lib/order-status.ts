import type { ItemStatus, OrderStatus } from "@prisma/client";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Ödeme bekleniyor",
  PAID: "Ödendi",
  CANCELLED: "İptal edildi",
};

export const ITEM_STATUS_LABEL: Record<ItemStatus, string> = {
  WAITING: "Ödeme bekleniyor",
  PREPARING: "Hazırlanıyor",
  SHIPPED: "Kargoda",
  DELIVERED: "Teslim edildi",
  CANCELLED: "İptal edildi",
  RETURNED: "İade edildi",
};

export const ITEM_STATUS_COLOR: Record<ItemStatus, string> = {
  WAITING: "bg-amber-50 text-amber-800",
  PREPARING: "bg-blue-50 text-blue-800",
  SHIPPED: "bg-indigo-50 text-indigo-800",
  DELIVERED: "bg-green-50 text-green-800",
  CANCELLED: "bg-red-50 text-red-800",
  RETURNED: "bg-gray-100 text-gray-800",
};
