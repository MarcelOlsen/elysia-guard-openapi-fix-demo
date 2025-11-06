import { openapi } from "@elysiajs/openapi";
import { Elysia, t } from "elysia";

// Reproduction case from GitHub issue
// https://github.com/elysiajs/elysia/issues/XXX

const app = new Elysia()
  .guard(
    {
      body: t.Object({
        username: t.String(),
        password: t.String(),
      }),
    },
    (app) =>
      app
        .post("/sign-up", ({ body }) => {
          return { success: true, username: body.username };
        })
        .post("/sign-in", ({ body: _body }) => {
          return { success: true, message: "Logged in" };
        }),
  )
  .get("/", () => "Server is running")
  .use(
    openapi({
      path: "/docs",
      documentation: {
        info: {
          title: "Guard Schema Test API",
          version: "1.0.0",
          description: "Testing guard() schemas in OpenAPI documentation",
        },
      },
    }),
  )
  .listen(3000);

console.log("Server running at http://localhost:3000");
console.log("OpenAPI docs at http://localhost:3000/docs");
console.log("OpenAPI JSON at http://localhost:3000/docs/json");
console.log(
  "\nCheck if /sign-up and /sign-in have requestBody schemas in the docs",
);

app.stop();
