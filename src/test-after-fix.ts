import { Elysia, t } from "elysia";

// This test demonstrates the fix: guard() schemas are now accessible via getFlattenedRoutes()

const app = new Elysia().guard(
  {
    body: t.Object({
      username: t.String(),
      password: t.String(),
    }),
  },
  (app) =>
    app
      .post("/sign-up", ({ body }) => body)
      .post("/sign-in", ({ body }) => body),
);

console.log("=== Testing getFlattenedRoutes() ===\n");

// @ts-expect-error - accessing protected method for testing
const normalRoutes = app.getGlobalRoutes();
// @ts-expect-error - accessing protected method for testing
const flattenedRoutes = app.getFlattenedRoutes();

console.log("Normal routes (getGlobalRoutes):");
for (const route of normalRoutes) {
  console.log(`  ${route.method} ${route.path}`);
  console.log(
    `    - Has standaloneValidator: ${!!route.hooks?.standaloneValidator?.length}`,
  );
  console.log(`    - Has direct body schema: ${!!route.hooks?.body}`);
}

console.log("\nFlattened routes (getFlattenedRoutes):");
for (const route of flattenedRoutes) {
  console.log(`  ${route.method} ${route.path}`);
  console.log(
    `    - Has standaloneValidator: ${!!route.hooks?.standaloneValidator?.length}`,
  );
  console.log(`    - Has direct body schema: ${!!route.hooks?.body}`);
  if (route.hooks?.body) {
    console.log(`    - Body schema type: ${route.hooks.body.type}`);
    console.log(
      `    - Body properties: ${Object.keys(route.hooks.body.properties || {}).join(", ")}`,
    );
  }
}

const signUpRoute = flattenedRoutes.find((r) => r.path === "/sign-up");
const signInRoute = flattenedRoutes.find((r) => r.path === "/sign-in");

console.log("\n=== Results ===");
if (signUpRoute?.hooks.body && signInRoute?.hooks.body) {
  console.log("✓ SUCCESS: Both routes have body schemas after flattening");
  console.log("✓ OpenAPI plugin can now read these schemas");
} else {
  console.log("✗ FAILED: Routes missing body schemas");
  process.exit(1);
}
