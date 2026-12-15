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
    currency: { type: String, default: 'PKR' },
    status: { type: String, default: 'confirmed' },
  },
  { timestamps: true }
);

export const OrderModel = models.Order || model('Order', OrderSchema);
