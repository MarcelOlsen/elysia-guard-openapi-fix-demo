# ADR: Exposing guard() Schemas to OpenAPI Plugin

**Status:** Implemented
**Date:** 2025-11-06

## Problem Statement

Guard schemas defined via `guard()` are not exposed in the OpenAPI specification. Routes appear in the documentation but lack requestBody and parameter schemas.

### Current Behavior

```typescript
app.guard({
  body: t.Object({
    username: t.String(),
    password: t.String()
  })
}, (app) =>
  app
    .post('/sign-up', ({ body }) => body)
    .post('/sign-in', ({ body }) => body)
)
```

Runtime: Works correctly - validation happens, types are accurate.
OpenAPI output: Routes exist but have no requestBody schema defined.

### Root Cause

Elysia stores guard schemas in `route.hooks.standaloneValidator[]` arrays. The OpenAPI plugin only reads direct schema properties (`route.hooks.body`, `route.hooks.query`, etc.) and has no knowledge of the standaloneValidator structure.

## Decision

Implement `getFlattenedRoutes()` in Elysia core that merges standaloneValidator arrays into direct hook properties. Update the OpenAPI plugin to use this method.

### Architecture

**Elysia Core:**
- Add `getFlattenedRoutes()`: protected method that returns routes with merged schemas
- Add `mergeStandaloneValidators()`: helper that flattens standaloneValidator arrays
- Add `mergeSchemaProperty()`: handles TypeBox schema merging logic
- Add `mergeResponseSchema()`: handles response status code object merging

**OpenAPI Plugin:**
- Replace `app.getGlobalRoutes()` with `app.getFlattenedRoutes?.() ?? app.getGlobalRoutes()`
- Maintains backward compatibility with older Elysia versions

## Rationale

### Why This Approach

1. **Separation of concerns**: Merging logic belongs in Elysia core, not scattered across plugins
2. **Reusability**: Any plugin can benefit from flattened routes
3. **Backward compatibility**: Existing `getGlobalRoutes()` behavior unchanged
4. **Type safety**: Leverages existing TypeBox utilities (`mergeObjectSchemas`)

### Alternatives Considered

**1. Plugin-side merging**

Have each plugin implement standaloneValidator reading and merging.

Rejected: Duplicates logic, error-prone, couples plugins to internal implementation details.

**2. Modify getGlobalRoutes() directly**

Make `getGlobalRoutes()` return flattened routes by default.

Rejected: Breaking change, violates principle of least surprise, requires major version bump.

**3. Public standaloneValidator API**

Expose standaloneValidator as part of public API and document merging strategy.

Rejected: Leaks implementation details, makes refactoring harder, pushes complexity to consumers.

**4. Event/hook system**

Add lifecycle hooks for schema registration and modification.

Rejected: Overcomplicated, adds unnecessary overhead, difficult to reason about.

## Implementation Details

### Merging Algorithm

1. Iterate through `standaloneValidator` array
2. For each validator, merge its schemas into direct properties
3. Handle schema conflicts:
   - TypeBox objects: merge properties and required arrays
   - Non-objects: create Intersect type
   - String references: last one wins
4. Response schemas: merge status code objects

### Edge Cases Handled

- Nested guards (multiple standaloneValidators in chain)
- Mixed guard + direct schemas on same route
- All schema types: body, headers, query, params, cookie, response
- TypeBox Intersect types for non-object schemas
- Status code conflicts in response schemas

### Performance Impact

Merging is lazy - only executed when `getFlattenedRoutes()` is called. Zero overhead for applications not using this method.

## Testing

Test coverage includes:
- Basic guard schema merging
- Nested guard structures
- Direct schema + guard schema combination
- All schema property types
- Response schema with multiple status codes
- Backward compatibility (routes without standaloneValidator)

All tests passing: `test/core/flattened-routes.test.ts`

## Migration

No breaking changes. Additive only.

**For plugin authors:**
```typescript
// Backward compatible approach
const routes = app.getFlattenedRoutes?.() ?? app.getGlobalRoutes()
```

**For end users:**
No changes required. Update Elysia and OpenAPI plugin versions when released.

## Future Considerations

- Consider making `getFlattenedRoutes()` the default in a future major version
- Monitor for other plugin needs that might benefit from similar flattening utilities
- Evaluate if standaloneValidator concept should be abstracted further

## References

- Original issue: Guard schemas missing from OpenAPI spec
- Related code: `src/index.ts:4461-4631` (guard implementation)
- OpenAPI plugin: `src/openapi.ts:298` (route reading)
