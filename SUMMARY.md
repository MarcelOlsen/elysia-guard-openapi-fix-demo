# Fix Summary: guard() Schemas in OpenAPI

## Overview

Fixed missing requestBody schemas in OpenAPI documentation when using `guard()` in Elysia.

**Issue**: Guard schemas stored in `standaloneValidator` arrays were invisible to the OpenAPI plugin.

**Solution**: Added `getFlattenedRoutes()` method to Elysia core that merges standaloneValidator into direct hook properties.

## Changes Made

### 1. Elysia Core (`elysiajs/elysia`)

**File**: `src/index.ts`

**Added methods**:
- `getFlattenedRoutes()` - Returns routes with merged schemas (lines 343-354)
- `mergeStandaloneValidators()` - Merges standaloneValidator arrays (lines 359-405)
- `mergeSchemaProperty()` - Handles TypeBox schema merging (lines 410-437)
- `mergeResponseSchema()` - Handles response status codes (lines 442-482)

**Import added**: `mergeObjectSchemas` from './schema'

**Tests**: `test/core/flattened-routes.test.ts` (7 tests, all passing)

### 2. OpenAPI Plugin (`elysiajs/elysia-openapi`)

**File**: `src/openapi.ts`

**Changed line 298**:
```typescript
// Before
const routes = app.getGlobalRoutes()

// After
const routes = app.getFlattenedRoutes?.() ?? app.getGlobalRoutes()
```

Backward compatible with older Elysia versions via optional chaining.

## Technical Details

### How It Works

1. Guard schemas are stored internally in `route.hooks.standaloneValidator[]`
2. `getFlattenedRoutes()` iterates through routes and merges these arrays
3. Schemas are merged into direct properties: `route.hooks.body`, `route.hooks.query`, etc.
4. OpenAPI plugin reads the flattened routes and generates correct documentation

### Schema Merging Logic

- **TypeBox Objects**: Properties and required arrays are merged
- **Non-objects**: Combined using TypeBox Intersect
- **String references**: Last one wins (model name)
- **Response schemas**: Status code objects are merged

### Backward Compatibility

- `getGlobalRoutes()` unchanged - existing behavior preserved
- `getFlattenedRoutes()` is a new addition - zero breaking changes
- OpenAPI plugin falls back to `getGlobalRoutes()` if new method unavailable

## Repository Structure

```
elysia-guard-openapi-fix-demo/
├── README.md              # Project overview and setup
├── VERIFICATION.md        # Step-by-step testing guide
├── ADR.md                # Architecture decision record
├── SUMMARY.md            # This file
├── package.json          # Links to local packages
└── src/
    ├── index.ts          # Demo server with guard()
    └── test-after-fix.ts # Direct test of getFlattenedRoutes()
```

## Testing the Fix

Quick test:

```bash
cd /Users/marcelolsen/Projects/elysia-guard-openapi-fix-demo
bun install
bun run test:after
```

Full verification:

```bash
bun run dev  # Start server
curl http://localhost:3000/docs/json | jq '.paths'
```

See `VERIFICATION.md` for detailed step-by-step guide.

## Performance Impact

- Zero overhead for apps not using `getFlattenedRoutes()`
- Merging is lazy - only happens when requested
- Merging cost is minimal - object spreading and array mapping

## Files Changed

### Elysia
- `src/index.ts`: +143 lines
- `test/core/flattened-routes.test.ts`: +164 lines (new file)

### OpenAPI Plugin
- `src/openapi.ts`: +4 lines, -1 line

## Next Steps

1. **Submit PRs**:
   - elysiajs/elysia: Add `getFlattenedRoutes()` method
   - elysiajs/elysia-openapi: Use `getFlattenedRoutes()`

2. **PR Description Template**:
   ```markdown
   Fixes #XXX - guard() schemas missing from OpenAPI spec

   Changes:
   - [Elysia] Add getFlattenedRoutes() method to expose guard schemas
   - [OpenAPI] Use getFlattenedRoutes() instead of getGlobalRoutes()

   See ADR.md for technical details.
   Reproduction case: elysia-guard-openapi-fix-demo/
   ```

3. **Version Bumps**:
   - Elysia: Minor version (new method added)
   - OpenAPI: Patch version (bug fix, backward compatible)

## Additional Documentation

- **ADR.md**: Full technical reasoning and alternatives considered
- **VERIFICATION.md**: Complete testing procedure with expected outputs
- **README.md**: Quick setup and usage guide

## Credits

Implementation tested with:
- Elysia 1.4.15 (modified)
- @elysiajs/openapi 1.4.1 (modified)
- Bun 1.2.0
- TypeBox (via Elysia)

## Contact

For questions about this fix:
1. Check ADR.md for technical rationale
2. Run VERIFICATION.md to reproduce
3. Review test output from `bun run test:after`
