import { Schema, models, model } from 'mongoose';

const AddressSchema = new Schema(
  {
    label: { type: String, default: 'Home' },
    line1: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    postalCode: { type: String, required: true },
    country: { type: String, default: 'India' },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    passwordHash: { type: String, required: true },
    addresses: { type: [AddressSchema], default: [] },
    wishlist: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const UserModel = models.User || model('User', UserSchema);
