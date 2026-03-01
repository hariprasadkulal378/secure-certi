import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";

const main = async () => {
  await connectDB();
  const rl = readline.createInterface({ input, output });
  const name = await rl.question("Super admin name: ");
  const email = await rl.question("Super admin email: ");
  const password = await rl.question("Super admin password: ");
  rl.close();

  const exists = await User.findOne({ email });
  if (exists) {
    // eslint-disable-next-line no-console
    console.log("User already exists");
    process.exit(0);
  }

  await User.create({ name, email, password, role: "super-admin" });
  // eslint-disable-next-line no-console
  console.log("Super admin created");
  process.exit(0);
};

main();

