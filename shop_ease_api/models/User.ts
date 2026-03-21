import { model, Schema } from "mongoose";

const addressSchema = new Schema({
  street: { type: String },
  city: { type: String },
  country: { type: String },
  postalCode: { type: String },
  formattedAddress: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },
});

const validateEmail = (email: string) => /^\S+@\S+\.\S+$/.test(email);

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: validateEmail,
        message: "Please enter a valid email address",
      },
    },
    imageUrl: {
      type: String,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      trim: true,
    },
    role: {
      type: String,
      enum: ["admin", "customer"],
      default: "customer",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    shippingAddress: addressSchema,
    billingAddress: addressSchema,
    phoneNumber: {
      type: String,
    },
    cart: {
      type: Schema.Types.ObjectId,
      ref: "Cart",
    },
    wishlist: {
      type: Schema.Types.ObjectId,
      ref: "Wishlist",
    },
    orders: [
      {
        type: Schema.Types.ObjectId,
        ref: "Order",
      },
    ],
    dateOfBirth: {
      type: Date,
      required: false,
    },
    socialMediaLinks: {
      facebook: { type: String, required: false },
      twitter: { type: String, required: false },
      instagram: { type: String, required: false },
      linkedIn: { type: String, required: false },
    },
  },
  { timestamps: true }
);

export default model("User", userSchema);
