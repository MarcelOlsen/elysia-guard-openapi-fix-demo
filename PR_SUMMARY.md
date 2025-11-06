# Pull Requests Created

## Summary

Successfully created PRs for both Elysia core and OpenAPI plugin to fix guard() schemas missing from OpenAPI documentation.

## Pull Requests

### 1. Elysia Core
**PR:** https://github.com/elysiajs/elysia/pull/1533
**Title:** :wrench: fix: expose guard() schemas to plugins via getFlattenedRoutes()
**Branch:** `fix/expose-guard-schemas-to-plugins`

**Changes:**
- Added `getFlattenedRoutes()` method (lines 343-354)
- Added `mergeStandaloneValidators()` helper (lines 359-405)
- Added `mergeSchemaProperty()` helper (lines 410-437)
- Added `mergeResponseSchema()` helper (lines 442-482)
- Added test suite: `test/core/flattened-routes.test.ts` (7 tests)
- Files changed: 2 (+320 lines)

### 2. OpenAPI Plugin
**PR:** https://github.com/elysiajs/elysia-openapi/pull/300
**Title:** :wrench: fix: use getFlattenedRoutes() to include guard() schemas
**Branch:** `fix/use-flattened-routes-for-guard-schemas`

**Changes:**
- Updated `src/openapi.ts` line 298
- Changed from `getGlobalRoutes()` to `getFlattenedRoutes?.() ?? getGlobalRoutes()`
- Files changed: 1 (+4 lines, -1 line)
- Depends on: elysiajs/elysia#1533

## Demo Repository

**Repo:** https://github.com/MarcelOlsen/elysia-guard-openapi-fix-demo

Contains:
- Working reproduction case
- Step-by-step verification guide
- Architecture Decision Record (ADR)
- Complete documentation

## Testing

Both changes have been tested together:

```bash
cd /Users/marcelolsen/Projects/elysia-guard-openapi-fix-demo
bun install
bun run test:after
```

Results:
```
✓ SUCCESS: Both routes have body schemas after flattening
✓ OpenAPI plugin can now read these schemas
```

## Impact

**Before Fix:**
```json
{
  "/sign-up": {
    "post": {
      "operationId": "postSign-up"
    }
  }
}
```

**After Fix:**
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

## Backward Compatibility

Both changes are fully backward compatible:
- Elysia: New method added, existing behavior unchanged
- OpenAPI: Falls back to old method for older Elysia versions

## Next Steps

1. Wait for maintainer review
2. Address any feedback
3. Once merged, new versions will be published
4. Update demo repo with published versions

## Questions?

For technical details, see:
- ADR.md - Architecture decision record
- VERIFICATION.md - Testing procedure
- Demo repo - https://github.com/MarcelOlsen/elysia-guard-openapi-fix-demo
