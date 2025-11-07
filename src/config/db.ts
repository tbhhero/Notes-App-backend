import mongoose from "mongoose";

export async function connectDatabase(mongoUri: string): Promise<void> {
  if (!mongoUri) {
    throw new Error("MONGODB_URI is not defined");
  }
  await mongoose.connect(mongoUri);
}


