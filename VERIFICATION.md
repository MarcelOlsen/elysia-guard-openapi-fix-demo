# Step-by-Step Verification Guide

This guide walks through verifying that the guard() schema fix works correctly.

## Prerequisites

- Bun installed
- Both `elysia` and `elysia-openapi` repositories cloned and built in parent directory

## Step 1: Verify Dependencies

Check that the demo project is linked to local versions:

```bash
cd /Users/marcelolsen/Projects/elysia-guard-openapi-fix-demo
ls -la node_modules/elysia
ls -la node_modules/@elysiajs/openapi
```

Both should be symlinks pointing to `../elysia` and `../elysia-openapi`.

## Step 2: Test Core Functionality

Run the internal test to verify `getFlattenedRoutes()` works:

```bash
bun run test:after
```

Expected output:
```
=== Testing getFlattenedRoutes() ===

Normal routes (getGlobalRoutes):
  POST /sign-up
    - Has standaloneValidator: true
    - Has direct body schema: false
  POST /sign-in
    - Has standaloneValidator: true
    - Has direct body schema: false

Flattened routes (getFlattenedRoutes):
  POST /sign-up
    - Has standaloneValidator: true
    - Has direct body schema: true
    - Body schema type: object
    - Body properties: username, password
  POST /sign-in
    - Has standaloneValidator: true
    - Has direct body schema: true
    - Body schema type: object
    - Body properties: username, password

=== Results ===
✓ SUCCESS: Both routes have body schemas after flattening
✓ OpenAPI plugin can now read these schemas
```

## Step 3: Start the Server

In a separate terminal:

```bash
cd /Users/marcelolsen/Projects/elysia-guard-openapi-fix-demo
bun run dev
```

Expected output:
```
Server running at http://localhost:3000
OpenAPI docs at http://localhost:3000/docs
OpenAPI JSON at http://localhost:3000/docs/json

Check if /sign-up and /sign-in have requestBody schemas in the docs
```

Keep this terminal open.

## Step 4: Verify OpenAPI JSON Output

In another terminal, fetch the OpenAPI spec:

```bash
curl -s http://localhost:3000/docs/json | jq '.paths'
```

Expected output should include requestBody schemas:

```json
{
  "/sign-up": {
    "post": {
      "requestBody": {
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "username": {
                  "type": "string"
                },
                "password": {
                  "type": "string"
                }
              },
              "required": [
                "username",
                "password"
              ]
            }
          },
          "application/x-www-form-urlencoded": { ... },
          "multipart/form-data": { ... }
        },
        "required": true
      },
      "operationId": "postSign-up"
    }
  },
  "/sign-in": {
    "post": {
      "requestBody": {
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "username": {
                  "type": "string"
                },
                "password": {
                  "type": "string"
                }
              },
              "required": [
                "username",
                "password"
              ]
            }
          },
          ...
        },
        "required": true
      },
      "operationId": "postSign-in"
    }
  },
  "/": {
    "get": {
      "operationId": "getIndex"
    }
  }
}
```

## Step 5: Verify Web UI

Open http://localhost:3000/docs in your browser.

You should see:
- All three endpoints listed: GET /, POST /sign-up, POST /sign-in
- Click on POST /sign-up
- Expand "Request body"
- Should show the schema with username and password fields

## Step 6: Test API Functionality

Verify the endpoints actually work:

```bash
# Test sign-up
curl -X POST http://localhost:3000/sign-up \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}'
```

Expected response:
```json
{"success":true,"username":"testuser"}
```

```bash
# Test sign-in
curl -X POST http://localhost:3000/sign-in \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"testpass123"}'
```

Expected response:
```json
{"success":true,"message":"Logged in"}
```

## Step 7: Test Validation

Verify that validation still works (should fail with missing fields):

```bash
curl -X POST http://localhost:3000/sign-up \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser"}'
```

Should return a validation error about missing password field.

## Success Criteria

✓ `getFlattenedRoutes()` method exists and works
✓ Normal routes have standaloneValidator but no direct body schema
✓ Flattened routes have body schema merged into direct properties
✓ OpenAPI JSON includes requestBody for guard() routes
✓ OpenAPI UI displays request schemas correctly
✓ API endpoints work and return correct responses
✓ Validation still functions properly

## Comparison: Before vs After

### Before Fix

OpenAPI output:
```json
{
  "/sign-up": {
    "post": {
      "operationId": "postSign-up"
      // No requestBody!
    }
  }
}
```

### After Fix

OpenAPI output:
```json
{
  "/sign-up": {
    "post": {
      "requestBody": {
        "content": {
          "application/json": {
            "schema": {
              "type": "object",
              "properties": {
                "username": { "type": "string" },
                "password": { "type": "string" }
              },
              "required": ["username", "password"]
            }
          }
        },
        "required": true
      },
      "operationId": "postSign-up"
    }
  }
}
```

## Troubleshooting

### Schemas Still Missing

Check that you're using the locally built versions:

```bash
# In elysia directory
bun run build

# In elysia-openapi directory
bun run build

# In demo directory
rm -rf node_modules
bun install
```

### Port Already in Use

If port 3000 is busy:

```bash
# Kill any existing process
lsof -ti:3000 | xargs kill -9

# Or edit src/index.ts to use a different port
```

### Dependencies Not Linking

Ensure both parent projects are built:

```bash
cd /Users/marcelolsen/Projects/elysia && bun run build
cd /Users/marcelolsen/Projects/elysia-openapi && bun run build
```

Then reinstall demo dependencies:

```bash
cd /Users/marcelolsen/Projects/elysia-guard-openapi-fix-demo
bun install
```
