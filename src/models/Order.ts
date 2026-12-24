import { Schema, models, model } from 'mongoose';

const OrderSchema = new Schema(
  {
    userId: { type: String, default: null },
    customerName: { type: String, default: 'Guest Customer' },
    customerEmail: { type: String, default: '' },
    customerPhone: { type: String, default: '' },
    shippingAddress: { type: String, default: '' },
    paymentMethod: { type: String, default: 'cod' },
    promoCode: { type: String, default: '' },
    discountAmount: { type: Number, default: 0 },
    codFee: { type: Number, default: 0 },
    gstRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    orderNote: { type: String, default: '' },
    courierName: { type: String, default: '' },
    trackingNumber: { type: String, default: '' },
    trackingUrl: { type: String, default: '' },
    adminNote: { type: String, default: '' },
    refundStatus: { type: String, enum: ['none', 'requested', 'refunded'], default: 'none' },
    refundNote: { type: String, default: '' },
    items: [
      {
        productId: { type: String, required: true },
        title: { type: String, required: true },
        color: { type: String, required: true },
        size: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        image: { type: String },
      },
    ],
    subtotal: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, default: 'confirmed' },
  },
  { timestamps: true }
);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ customerEmail: 1, createdAt: -1 });

export const OrderModel = models.Order || model('Order', OrderSchema);
