import mongoose from "mongoose";

export async function mongoconnect() {
  try {
    await mongoose.connect(process.env.MONGOURI);
    console.log("database connected succsessfully");
  } catch (err) {
    console.error("database connection failed:", err.message);
  }
}