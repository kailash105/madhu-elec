import { launchChecklist } from "../src/lib/schema";
import { check } from "./files";

const { content, errors } = check();
if (errors.length || !content) {
  console.error(`\nContent has ${errors.length} problem(s):\n`);
  errors.forEach((e) => console.error(`  - ${e}`));
  console.error("");
  process.exit(1);
}
console.log(`Content is valid: ${content.products.length} products in ${content.categories.length} categories.`);
const todo = launchChecklist(content);
if (todo.length) {
  console.log("\nStill needed from the shop before launch:");
  todo.forEach((t) => console.log(`  - ${t}`));
}
