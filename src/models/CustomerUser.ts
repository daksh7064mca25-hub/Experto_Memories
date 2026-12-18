import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICustomerUserDoc extends Document {
  email: string;
  passwordHash?: string;
  name: string;
  phone?: string;
  authProvider?: "password" | "google" | "otp";
  googleId?: string;
  otpCodeHash?: string;
  otpExpiresAt?: Date;
  resetTokenHash?: string;
  resetTokenExpiresAt?: Date;
  isSuspended?: boolean;
  suspendedAt?: Date;
  suspendedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerUserSchema = new Schema<ICustomerUserDoc>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: false,
      default: "",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    authProvider: {
      type: String,
      enum: ["password", "google", "otp"],
      default: "password",
    },
    googleId: {
      type: String,
      trim: true,
    },
    otpCodeHash: {
      type: String,
    },
    otpExpiresAt: {
      type: Date,
    },
    resetTokenHash: {
      type: String,
    },
    resetTokenExpiresAt: {
      type: Date,
    },
    isSuspended: {
      type: Boolean,
      default: false,
      index: true,
    },
    suspendedAt: {
      type: Date,
    },
    suspendedReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const CustomerUser: Model<ICustomerUserDoc> =
  mongoose.models.CustomerUser ||
  mongoose.model<ICustomerUserDoc>("CustomerUser", CustomerUserSchema);
