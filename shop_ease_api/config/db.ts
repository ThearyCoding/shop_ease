import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

export const connectDatabase = async () => {
  const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL;

  if (!mongoUri) {
    throw new Error("MongoDB connection string is missing in .env file");
  }

  await mongoose.connect(mongoUri, {
    dbName: "test",
  });
};
