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

const PreferencesSchema = new Schema(
  {
    orderUpdatesSms: { type: Boolean, default: true },
    orderUpdatesWhatsapp: { type: Boolean, default: true },
    newsletter: { type: Boolean, default: false },
    customLoomAlerts: { type: Boolean, default: true },
  },
  { _id: false }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    alternatePhone: { type: String, default: '', trim: true },
    companyName: { type: String, default: '', trim: true },
    gstin: { type: String, default: '', trim: true, uppercase: true },
    preferredContact: {
      type: String,
      enum: ['whatsapp', 'email', 'phone'],
      default: 'whatsapp',
    },
    preferredRoomStyle: { type: String, default: '', trim: true },
    preferredCurrency: { type: String, default: 'INR', trim: true },
    preferences: { type: PreferencesSchema, default: () => ({}) },
    passwordHash: { type: String, required: true },
    addresses: { type: [AddressSchema], default: [] },
    wishlist: { type: [String], default: [] },
    isDisabled: { type: Boolean, default: false },
    adminNote: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

export const UserModel = models.User || model('User', UserSchema);
