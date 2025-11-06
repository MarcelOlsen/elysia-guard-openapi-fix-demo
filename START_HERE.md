# Start Here

This demo project proves that the guard() schema fix works correctly.

## Quick Start (2 minutes)

```bash
# Install dependencies
bun install

# Test the core fix
bun run test:after

# Start the demo server
bun run dev

# In another terminal, verify OpenAPI output
curl http://localhost:3000/docs/json | jq '.paths."/sign-up".post.requestBody'
```

If you see a requestBody schema with username and password fields, the fix works.

## Documentation Structure

Read in this order:

1. **README.md** - Project overview and basic setup
2. **VERIFICATION.md** - Complete step-by-step testing guide
3. **ADR.md** - Technical decision record (why we did it this way)
4. **SUMMARY.md** - High-level summary of all changes

## What This Demo Proves

Before the fix:
```json
{
  "/sign-up": {
    "post": {
      "operationId": "postSign-up"
    }
  }
}
```

After the fix:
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

## Project Files

- `src/index.ts` - Demo API server using guard()
- `src/test-after-fix.ts` - Direct test of the fix
- `package.json` - Links to local fixed versions

## Questions?

- Technical details → ADR.md
- Testing procedure → VERIFICATION.md
- Change summary → SUMMARY.md
- Quick overview → README.md
