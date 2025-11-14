import mongoose from "mongoose";
import User from "../model/User.js";

async function seed() {
  await mongoose.connect("mongodb://localhost:27017/scalerplus");

  await User.create({
    username: "user@gmail.com",
    password: "1234",
    name: "user",
    email: "user@gmail.com"
  });

  console.log("User added successfully");
  process.exit();
}

seed();
