# fets

## 0.8.16

### Patch Changes

- [`a78e0fd`](https://github.com/ardatan/feTS/commit/a78e0fdc25b2e8a151fe9ace3e6efa618fbdfec2) Thanks [@cursoragent](https://github.com/cursoragent)! - Load package sources with Node's TypeScript support and run the test suite with node:test.

## 0.8.15

### Patch Changes

- [#4400](https://github.com/ardatan/feTS/pull/4400) [`17d4c74`](https://github.com/ardatan/feTS/commit/17d4c7453fcfd528e72fc1d398d62aaf494504cc) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
    - Updated dependency [`qs@^6.17.2` ↗︎](https://www.npmjs.com/package/qs/v/6.17.2) (from `^6.17.1`, in `dependencies`)

- [#4330](https://github.com/ardatan/feTS/pull/4330) [`2c4efeb`](https://github.com/ardatan/feTS/commit/2c4efebfa36a7a39abd31989261b00f530ae307c) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
    - Updated dependency [`@whatwg-node/server@^0.13.3` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.13.3) (from `^0.13.0`, in `dependencies`)

- [#4400](https://github.com/ardatan/feTS/pull/4400) [`17d4c74`](https://github.com/ardatan/feTS/commit/17d4c7453fcfd528e72fc1d398d62aaf494504cc) Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
    - Updated dependency [`qs@^6.17.2` ↗︎](https://www.npmjs.com/package/qs/v/6.17.2) (from `^6.17.1`, in `dependencies`)

## 0.8.14

### Patch Changes

- [#4324](https://github.com/ardatan/feTS/pull/4324) [`014f0e7`](https://github.com/ardatan/feTS/commit/014f0e765d6197ccbddad7171e433490456f1a2f) Thanks [@ardatan](https://github.com/ardatan)! - Fix `createClient` path parameter substitution for falsy values, colon-param boundaries, and repeated placeholders
  
  `createClient` previously used `if (value)` when substituting `params` into the request path, so falsy values like `0`, `false`, and `""` left `{id}` / `:id` unreplaced. Colon-style replacements also matched parameter-name prefixes (so `:id` corrupted `:idx`) and only replaced the first occurrence of a placeholder.
  
  Path params are now substituted whenever the value is not `null`/`undefined`, `{name}` uses `replaceAll`, and `:name` is matched as a whole token with a global, boundary-aware regex.
  
  ```ts
  await client['/users/{id}'].get({ params: { id: 0 } })
  // → /users/0
  
  await client['/items/:idx/:id'].get({ params: { id: 5, idx: 9 } })
  // → /items/9/5
  
  await client['/orgs/{id}/members/{id}'].get({ params: { id: 1 } })
  // → /orgs/1/members/1
  ```

## 0.8.13

### Patch Changes

- [#4284](https://github.com/ardatan/feTS/pull/4284) [`c0bd682`](https://github.com/ardatan/feTS/commit/c0bd682daca6ab7dbe06b73a948461284dd9c828) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
    - Updated dependency [`qs@^6.17.0` ↗︎](https://www.npmjs.com/package/qs/v/6.17.0) (from `^6.16.0`, in `dependencies`)

- [#4289](https://github.com/ardatan/feTS/pull/4289) [`2b50f34`](https://github.com/ardatan/feTS/commit/2b50f3463ffd7812b94cc29a814d1b432bc9a52f) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
    - Updated dependency [`qs@^6.17.1` ↗︎](https://www.npmjs.com/package/qs/v/6.17.1) (from `^6.17.0`, in `dependencies`)

## 0.8.12

### Patch Changes

- [#4196](https://github.com/ardatan/feTS/pull/4196) [`326ff2d`](https://github.com/ardatan/feTS/commit/326ff2d325986141f4e611b0f6fc1a626d9df708) Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
    - Updated dependency [`@whatwg-node/cookie-store@^0.3.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/cookie-store/v/0.3.0) (from `^0.2.0`, in `dependencies`)
    - Updated dependency [`@whatwg-node/fetch@^0.12.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/fetch/v/0.12.0) (from `^0.10.12`, in `dependencies`)
    - Updated dependency [`@whatwg-node/server@^0.13.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.13.0) (from `^0.11.0`, in `dependencies`)

## 0.8.11

### Patch Changes

- [#4143](https://github.com/ardatan/feTS/pull/4143) [`7f27311`](https://github.com/ardatan/feTS/commit/7f27311eec6bec0395d846bc3889e1ea0b7fa357) Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
    - Updated dependency [`qs@^6.16.0` ↗︎](https://www.npmjs.com/package/qs/v/6.16.0) (from `^6.15.3`, in `dependencies`)

## 0.8.10

### Patch Changes

- [#4105](https://github.com/ardatan/feTS/pull/4105) [`4c77f89`](https://github.com/ardatan/feTS/commit/4c77f8901a5b225c0323efca053238bf42848c83) Thanks [@ardatan](https://github.com/ardatan)! - Stop treating OpenAPI 3.0 nullable `$ref`s (`nullable: true, oneOf: [{ $ref }]`) as circular schemas
  
  `HasCircularAnyOfRef` used any `$id` on an `anyOf`/`oneOf` member as a cycle signal, but `NormalizeOAS` stamps `$id` onto every resolved `$ref`. Non-recursive schemas then fell through to `DirectType`, which dropped `| null` and `additionalProperties`.
  
  Cycle detection now requires the expanded `$ref` to actually be the enclosing schema (or a nested self-reference like `RequestBody → FilterGroup → FilterGroup`). `DirectType` also maps `nullable` and `additionalProperties` for schemas that are genuinely recursive.

## 0.8.9

### Patch Changes

- [#4078](https://github.com/ardatan/feTS/pull/4078)
  [`e3be332`](https://github.com/ardatan/feTS/commit/e3be332c75b545cc417904dd7a3f4409e4453561)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix TS2615 circular reference errors for OpenAPI
  schemas that use `anyOf` / `oneOf` with recursive `$ref`s

  Schemas that model recursive unions (for example a `FilterGroup` whose `filters` items are
  `anyOf: [FilterGroup, SoloFilter]`) previously failed type-checking with TypeScript error
  **TS2615** ("Type of property X circularly references itself in mapped type") when used with
  `NormalizeOAS`, `OASModel`, `OASOutput`, or `createClient`.

  `json-schema-to-ts` expands `anyOf`/`oneOf` through `MergeSubSchema`, which produces anonymous
  mapped types that break TypeScript's cycle detection. feTS now detects these circular
  `anyOf`/`oneOf` graphs (via the `$id` markers injected by `$ref` resolution) and routes them
  through a named recursive `DirectType` alias that TypeScript can evaluate lazily—the same pattern
  as `type Tree<T> = { value: T; children: Tree<T>[] }`.

  ```ts
  // FilterGroup → filters → anyOf → FilterGroup no longer throws TS2615
  type Normalized = NormalizeOAS<typeof spec>
  type FilterGroup = OASModel<Normalized, 'FilterGroup'>
  const client = createClient<Normalized>({ endpoint: 'https://api.example.com' })
  const body = { filters: [{ field: 'targetIp' }] }
  await client['/test'].post({ json: body })
  ```

- [#4078](https://github.com/ardatan/feTS/pull/4078)
  [`e3be332`](https://github.com/ardatan/feTS/commit/e3be332c75b545cc417904dd7a3f4409e4453561)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix `globalParams` so standard `RequestInit`
  fields (e.g. `credentials`, `mode`) are applied to every request

  `createClient({ globalParams })` previously only merged feTS-specific fields (`headers`, `query`,
  `params`, `json`, `formData`, `formUrlEncoded`). Values like `credentials: 'include'` were
  silently ignored, even though they are part of `ClientRequestParams` / `RequestInit`.

  The client now spreads the remaining `RequestInit` options from `globalParams` into each request.
  Per-request options still win over global ones.

  ```ts
  const client = createClient<NormalizeOAS<typeof spec>>({
    endpoint: 'https://api.example.com',
    globalParams: {
      credentials: 'include',
      headers: { Authorization: 'Bearer …' }
    }
  })
  ```

- [#4078](https://github.com/ardatan/feTS/pull/4078)
  [`e3be332`](https://github.com/ardatan/feTS/commit/e3be332c75b545cc417904dd7a3f4409e4453561)
  Thanks [@ardatan](https://github.com/ardatan)! - Preserve `number | bigint` for `format: int64`
  fields on recursive / self-referential schemas

  When a schema recursively referenced itself (for example `Node.child → Node`), feTS disabled
  `json-schema-to-ts` deserialize mappings to avoid TS2615. That also dropped the int64 widening, so
  `integer` + `format: int64` incorrectly inferred as `number` instead of `number | bigint`.

  Recursive schemas now go through `DirectType`, which maps `format: int64` (and `format: binary`)
  the same way non-circular schemas do via deserialize.

  ```ts
  type Node = OASModel<NormalizeOAS<typeof treeOAS>, 'Node'>
  // node.number is number | bigint | undefined (was number | undefined)
  const n: Node = { number: 1n, child: { number: 2 } }
  ```

- [#4078](https://github.com/ardatan/feTS/pull/4078)
  [`e3be332`](https://github.com/ardatan/feTS/commit/e3be332c75b545cc417904dd7a3f4409e4453561)
  Thanks [@ardatan](https://github.com/ardatan)! - Coerce TypeBox query parameter values from
  strings before validation

  Query strings always arrive as strings (`?limit=10` → `{ limit: '10' }`). TypeBox schemas such as
  `Type.Number()` / `Type.Integer()` / `Type.Boolean()` then failed validation with
  `400 Bad Request`, even for valid URL input.

  The TypeBox plugin now runs `Value.Convert` on `request.query` before validating, so handlers
  receive correctly typed values and numeric/boolean query params validate successfully.

  ```ts
  createRouter().route({
    path: '/items',
    method: 'GET',
    schemas: {
      request: {
        query: Type.Object({
          limit: Type.Number(),
          active: Type.Boolean()
        })
      }
    },
    handler(request) {
      // GET /items?limit=10&active=true
      // request.query.limit === 10 (number)
      // request.query.active === true (boolean)
      return Response.json(request.query)
    }
  })
  ```

- [#4081](https://github.com/ardatan/feTS/pull/4081)
  [`efa4e40`](https://github.com/ardatan/feTS/commit/efa4e402b5ab92093ea8daff314216368658fdc7)
  Thanks [@ardatan](https://github.com/ardatan)! - Make client auth params optional when an
  operation's `security` array includes an anonymous alternative (`{}`)

  OpenAPI allows listing an empty security requirement beside authenticated schemes so callers may
  omit credentials. The client types previously still required auth params whenever any scheme was
  present. Empty `{}` entries are now detected and the corresponding auth params become optional.

- [#4083](https://github.com/ardatan/feTS/pull/4083)
  [`d7dc0ce`](https://github.com/ardatan/feTS/commit/d7dc0ce9978cd7c1294a2d78072cafbfd3edcc40)
  Thanks [@ardatan](https://github.com/ardatan)! - Pin the Swagger UI dark-theme CSS to an immutable
  jsDelivr GitHub commit

  The dark stylesheet is loaded from
  `cdn.jsdelivr.net/gh/Itz-fork/Fastapi-Swagger-UI-Dark@868ea5da…` with SRI, so upstream
  default-branch changes cannot invalidate the integrity hash or swap the file silently.

- [#4082](https://github.com/ardatan/feTS/pull/4082)
  [`0ba3386`](https://github.com/ardatan/feTS/commit/0ba3386f90f612d4d571b493f30eaf329ca2e3b0)
  Thanks [@ardatan](https://github.com/ardatan)! - Pin Swagger UI CDN assets and load them with
  Subresource Integrity (SRI)

  Swagger UI previously pulled unversioned `unpkg.com/swagger-ui-dist` scripts/styles without
  integrity checks. Assets are now pinned to `swagger-ui-dist@5.11.0` and loaded via
  `<link>`/`<script>` tags with `integrity` + `crossorigin`, so a compromised CDN cannot silently
  swap the payload.

## 0.8.8

### Patch Changes

- [#3922](https://github.com/ardatan/feTS/pull/3922)
  [`0fc6e01`](https://github.com/ardatan/feTS/commit/0fc6e019d4f35fd3c6ba0beb79dfdca3d104af3c)
  Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency [`qs@^6.15.3` ↗︎](https://www.npmjs.com/package/qs/v/6.15.3) (from `^6.14.2`,
    in `dependencies`)

- [#3983](https://github.com/ardatan/feTS/pull/3983)
  [`c87a2d0`](https://github.com/ardatan/feTS/commit/c87a2d037d0ba98a9edc738c7d7d73786d8e6214)
  Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency
    [`@sinclair/typebox@^0.34.50` ↗︎](https://www.npmjs.com/package/@sinclair/typebox/v/0.34.50)
    (from `^0.34.48`, in `dependencies`)

- [#3987](https://github.com/ardatan/feTS/pull/3987)
  [`7081e7b`](https://github.com/ardatan/feTS/commit/7081e7b7730083907825c255f0c193acaa81493b)
  Thanks [@dependabot](https://github.com/apps/dependabot)! - dependencies updates:
  - Updated dependency
    [`@sinclair/typebox@^0.34.52` ↗︎](https://www.npmjs.com/package/@sinclair/typebox/v/0.34.52)
    (from `^0.34.50`, in `dependencies`)

## 0.8.7

### Patch Changes

- [#3886](https://github.com/ardatan/feTS/pull/3886)
  [`be4b354`](https://github.com/ardatan/feTS/commit/be4b3543bd44c8e718b794eb5b1b2033f0c9a972)
  Thanks [@enisdenjo](https://github.com/enisdenjo)! - dependencies updates:
  - Updated dependency
    [`@whatwg-node/server@^0.11.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.11.0)
    (from `^0.10.18`, in `dependencies`)

## 0.8.6

### Patch Changes

- [#3650](https://github.com/ardatan/feTS/pull/3650)
  [`db80dbc`](https://github.com/ardatan/feTS/commit/db80dbc368f4cd78757403cea15c87f8f4448e05)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Allow optional request
  bodies in OpenAPI spec by respecting TypeBox `Type.Optional` modifier

  Previously, the OpenAPI plugin hardcoded `requestBody.required = true` for all JSON and formData
  request bodies, making it impossible to declare optional bodies using `Type.Optional<...>` or
  similar patterns from TypeBox.

  The plugin now checks for the TypeBox `OptionalKind` symbol on the schema and sets
  `requestBody.required` accordingly. Non-TypeBox schemas and non-optional schemas continue to
  produce `required: true` (preserving backward compatibility), while schemas wrapped with
  `Type.Optional(...)` correctly produce `required: false`.

  ```typescript
  router.route({
    path: '/example',
    method: 'POST',
    schemas: {
      request: {
        json: Type.Optional(Type.Object({ name: Type.String() }))
      }
    },
    handler: () => Response.json({ ok: true })
  })
  // → requestBody.required === false in the generated OpenAPI spec
  ```

- [#3662](https://github.com/ardatan/feTS/pull/3662)
  [`8c5d3e0`](https://github.com/ardatan/feTS/commit/8c5d3e0bc136210de9649907e0b1156072fd89e2)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix "Type of property
  circularly references itself" error with arrays of recursive objects

  Schemas where a recursive type is referenced through an array property (e.g.
  `children: { type: 'array', items: { $ref: '#/components/schemas/Node' } }`) previously triggered
  TypeScript error TS2615 when used with `createClient` or the `OASModel` / `OASOutput` /
  `OASJSONResponseSchema` helpers.

  The root cause was in the `Circular<T>` type helper, which only detected self-references via
  direct property values (`child: Node`) but not through array items (`children: Node[]`). After
  `NormalizeOAS` resolves `$ref`s it injects a `$id` field onto resolved schemas, making array items
  a _subtype_ of the parent rather than the identical type. The existing equality-based check
  therefore returned `false` for the array case, allowing `json-schema-to-ts` to try to expand the
  circular type and hit TS2615.

  A new `ArrayItemValue<T>` helper extracts the `items` schema from an array-typed JSON schema. The
  `Circular<T>` check now additionally tests whether any array-property's items extend the parent
  schema, correctly identifying circular array references and disabling the problematic deserializer
  expansion.

  **Before (broken):**

  ```typescript
  // Node.children is an array of Node — triggered TS2615
  const client = createClient<NormalizeOAS<typeof oas>>({})
  await client['/tree'].get() // Error: Type of property 'children' circularly references itself
  ```

  **After (fixed):**

  ```typescript
  const client = createClient<NormalizeOAS<typeof oas>>({})
  const res = await client['/tree'].get()
  if (res.ok) {
    const body = await res.json()
    body.children?.[0]?.children?.[0]?.number // correctly typed as number | undefined
  }
  ```

- [#3665](https://github.com/ardatan/feTS/pull/3665)
  [`5fd3022`](https://github.com/ardatan/feTS/commit/5fd3022a078141c1050e2fc4d351f6aaff772815)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix "Type of property
  circularly references itself" error for mutually-recursive schemas (e.g. Argo Workflows OpenAPI
  spec)

  Large OpenAPI specs such as Argo Workflows contain **mutually-recursive** schema references (e.g.
  `Template → DAGTemplate → DAGTask → Template`). These schemas caused TypeScript error TS2615 when
  used with `OASModel`, `OASOutput`, `OASJSONResponseSchema`, or `createClient`.

  The root cause was in the `Circular<T>` type helper, which detected only:
  1. Direct self-references (`child: Node` where `Node.child` resolves back to the same `Node` type)
  2. Array self-references added in a previous fix (`children: Node[]`)

  It did **not** detect indirect mutual recursion (Schema A → Schema B → Schema A), because the
  recursive type check `Circular<PropertyValue<A>>` eventually calls `Circular<A>` again, causing
  TypeScript to hit its recursion limit and silently fail, leaving the deserializer enabled and
  triggering TS2615 inside `json-schema-to-ts`.

  The fix extends `Circular<T>` to also return `true` when any property of the schema is a
  **resolved `$ref`** — identified by the presence of a `$id` field that `NormalizeOAS` injects.
  Such schemas were resolved from `$ref` entries in the original OpenAPI document and may
  participate in complex circular reference chains. Disabling the deserializer expansion for these
  schemas avoids the TS2615 error.

  **Before (broken):**

  ```typescript
  // Template → DAGTemplate → DAGTask → Template caused TS2615
  type NormalizedArgo = NormalizeOAS<typeof argoWorkflowsOAS>
  type TemplateType = OASModel<NormalizedArgo, 'Template'> // Error: TS2615
  const client = createClient<NormalizedArgo>({})
  await client['/workflow'].get() // Error: TS2615
  ```

  **After (fixed):**

  ```typescript
  type NormalizedArgo = NormalizeOAS<typeof argoWorkflowsOAS>
  type TemplateType = OASModel<NormalizedArgo, 'Template'> // Works!
  const client = createClient<NormalizedArgo>({})
  const res = await client['/workflow'].get() // Works!
  if (res.ok) {
    const body = await res.json()
    body.dag?.tasks?.[0]?.name // correctly typed as string | undefined
  }
  ```

- [#3652](https://github.com/ardatan/feTS/pull/3652)
  [`4c0976b`](https://github.com/ardatan/feTS/commit/4c0976b6a2a8f9a23828e06100fc861677906098)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix object types with
  array `type` (e.g. `["object", "null"]`) being inferred as `undefined`

  OpenAPI 3.1 schemas that declare a nullable object using an array type such as
  `"type": ["object", "null"]` were incorrectly inferred as `undefined` in the feTS client instead
  of resolving to the correct union type (e.g.
  `{ url: string; name: string; size: number } | null`).

  The root cause was in the `FixJSONSchema` type pipeline:
  - `FixMissingTypeObject` unconditionally added `& { type: 'object' }` to any schema with
    `properties`, even when `type` was already set. For `type: ["object", "null"]` this produced
    `{ type: ["object", "null"] } & { type: 'object' }` → `{ type: never }`, causing
    `json-schema-to-ts` to yield `undefined`.
  - `FixMissingAdditionalProperties` only matched `type: 'object'` (string literal), so schemas with
    array types never received the required `additionalProperties: false` injection.

  Both helpers have been updated to correctly handle array-style type declarations.

- [#3649](https://github.com/ardatan/feTS/pull/3649)
  [`bce414f`](https://github.com/ardatan/feTS/commit/bce414f1a1d45312de8f6927e09fd69b5cb2d9a7)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix client sending HTTP
  methods in lowercase (e.g. `patch` instead of `PATCH`). The client now normalizes all HTTP methods
  to uppercase before sending the request.

- [#3653](https://github.com/ardatan/feTS/pull/3653)
  [`742c313`](https://github.com/ardatan/feTS/commit/742c313e1900685125a024f415f8ecb4ae93d4a7)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix required query
  parameters becoming optional when mixed with header parameters in the client type generation.
  Previously, when an endpoint had both query and header parameters, required query parameters were
  incorrectly typed as optional. The fix correctly checks whether any parameter of the specific type
  (query or header) is marked as `required: true` instead of using a tuple check across all
  parameter types.

- [#3651](https://github.com/ardatan/feTS/pull/3651)
  [`3d17b72`](https://github.com/ardatan/feTS/commit/3d17b726229a4c4a3c49b480c05cd3c9eaf77304)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - fix: apply
  `encodeURIComponent` to URL path parameters in `createClient`

  Previously, path parameters were substituted into the URL as-is, which could result in malformed
  URLs when the parameter values contained characters such as spaces, slashes, question marks, or
  non-ASCII characters.

  For example, passing `{ id: 'hello world' }` to `/todo/{id}` would produce `/todo/hello world`
  instead of `/todo/hello%20world`.

  With this fix, all path parameter values are now passed through `encodeURIComponent` before being
  substituted into the URL, ensuring that the generated request URL is always valid and correctly
  encoded.

- [#3654](https://github.com/ardatan/feTS/pull/3654)
  [`a313e10`](https://github.com/ardatan/feTS/commit/a313e10783e9f05ae12f1d8f124057eb263d8eed)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Add `use()` method for
  router composition and merging

  Routers can now be composed together using the `.use()` method, allowing you to split routes
  across multiple files and merge them into a parent router.

  ```ts
  // users-router.ts
  const usersRouter = createRouter().route({
    path: '/users',
    method: 'GET',
    handler: () => Response.json({ users: [] })
  })

  // app.ts
  const app = createRouter()
    .use(usersRouter) // merge at existing paths
    .use('/api', anotherRouter) // merge under a prefix
  ```

  The `.use()` method supports:
  - Merging a sub-router at its existing paths
  - Merging with a path prefix
  - Sub-routers with their own `base` option
  - Transitive composition (a merged router can itself be merged)

  Internal routes (e.g. OpenAPI schema endpoint, Swagger UI) from sub-routers are not propagated to
  the parent router.

## 0.8.5

### Patch Changes

- [#2475](https://github.com/ardatan/feTS/pull/2475)
  [`dc7abfe`](https://github.com/ardatan/feTS/commit/dc7abfe6e1d8a1d05934f9210970d2c9e8e2e11d)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`@whatwg-node/server@^0.10.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.10.0)
    (from `^0.9.55`, in `dependencies`)

## 0.8.4

### Patch Changes

- [#2081](https://github.com/ardatan/feTS/pull/2081)
  [`6eeda76`](https://github.com/ardatan/feTS/commit/6eeda761e437660fd54353d1e3986e36c1ebd152)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`@sinclair/typebox@^0.34.0` ↗︎](https://www.npmjs.com/package/@sinclair/typebox/v/0.34.0) (from
    `^0.33.0`, in `dependencies`)

## 0.8.3

### Patch Changes

- [#1824](https://github.com/ardatan/feTS/pull/1824)
  [`047ecec`](https://github.com/ardatan/feTS/commit/047ececffe2e60d84e7c942181f342034d5fe5f2)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix nested circular references

## 0.8.2

### Patch Changes

- [#1791](https://github.com/ardatan/feTS/pull/1791)
  [`0f49090`](https://github.com/ardatan/feTS/commit/0f49090d7c677ab834a281e3c616c10a3ea611d1)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`@sinclair/typebox@^0.33.0` ↗︎](https://www.npmjs.com/package/@sinclair/typebox/v/0.33.0) (from
    `^0.32.0`, in `dependencies`)

## 0.8.1

### Patch Changes

- [#696](https://github.com/ardatan/feTS/pull/696)
  [`61889ce`](https://github.com/ardatan/feTS/commit/61889ce020504389f210ef9fc2369881067f08a1)
  Thanks [@ardatan](https://github.com/ardatan)! - More strict on request parameters typing

- [#1609](https://github.com/ardatan/feTS/pull/1609)
  [`b33d572`](https://github.com/ardatan/feTS/commit/b33d572217054b0683b673d8f50dbd0259640282)
  Thanks [@ardatan](https://github.com/ardatan)! - Support `exclusiveMinimum` or `exclusiveMaximum`
  as booleans instead of numbers only

## 0.8.0

### Minor Changes

- [#1313](https://github.com/ardatan/feTS/pull/1313)
  [`4f9c219`](https://github.com/ardatan/feTS/commit/4f9c219e7dc459ce9863a3c923adf084354e6318)
  Thanks [@colonel-sanders](https://github.com/colonel-sanders)! - Support for multipart fields
  other than string or file

## 0.7.2

### Patch Changes

- [#1238](https://github.com/ardatan/feTS/pull/1238)
  [`f780f5e`](https://github.com/ardatan/feTS/commit/f780f5e781aeda7d158f4906a738e98de0052d6a)
  Thanks [@renovate](https://github.com/apps/renovate)! - Support the latest TS version

## 0.7.1

### Patch Changes

- [`fc3654e`](https://github.com/ardatan/feTS/commit/fc3654e15c5b55927366e8d1ee803f690ec5a50d)
  Thanks [@ardatan](https://github.com/ardatan)! - Use the same EMPTY_OBJECT for proxies

## 0.7.0

### Minor Changes

- [#977](https://github.com/ardatan/feTS/pull/977)
  [`5c993ef`](https://github.com/ardatan/feTS/commit/5c993efa9749889df314890d9c03410bcbb11288)
  Thanks [@renovate](https://github.com/apps/renovate)! - Update typebox

### Patch Changes

- [#915](https://github.com/ardatan/feTS/pull/915)
  [`3be42d8`](https://github.com/ardatan/feTS/commit/3be42d8f812c96968a3107aea0c455687bc4930a)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`@sinclair/typebox@^0.32.0` ↗︎](https://www.npmjs.com/package/@sinclair/typebox/v/0.32.0) (from
    `^0.31.23`, in `dependencies`)

- [#967](https://github.com/ardatan/feTS/pull/967)
  [`98d2323`](https://github.com/ardatan/feTS/commit/98d2323c7e20551e99e8b79734ab1e3f7d33cca1)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`json-schema-to-ts@^3.0.0` ↗︎](https://www.npmjs.com/package/json-schema-to-ts/v/3.0.0) (from
    `^2.9.1`, in `dependencies`)

- [#977](https://github.com/ardatan/feTS/pull/977)
  [`5c993ef`](https://github.com/ardatan/feTS/commit/5c993efa9749889df314890d9c03410bcbb11288)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`@sinclair/typebox@^0.32.0` ↗︎](https://www.npmjs.com/package/@sinclair/typebox/v/0.32.0) (from
    `^0.31.23`, in `dependencies`)

## 0.6.8

### Patch Changes

- [#852](https://github.com/ardatan/feTS/pull/852)
  [`40ff0b4`](https://github.com/ardatan/feTS/commit/40ff0b4752edf94341231455bca8790115af25ad)
  Thanks [@thelinuxlich](https://github.com/thelinuxlich)! - Make auth params optional if they are
  provided in the client options as `globalParams`

## 0.6.7

### Patch Changes

- [#912](https://github.com/ardatan/feTS/pull/912)
  [`bb3f338`](https://github.com/ardatan/feTS/commit/bb3f3383f5f7662fb43970d964b6e0a1fd9179cc)
  Thanks [@ardatan](https://github.com/ardatan)! - Better type safety

- [#912](https://github.com/ardatan/feTS/pull/912)
  [`bb3f338`](https://github.com/ardatan/feTS/commit/bb3f3383f5f7662fb43970d964b6e0a1fd9179cc)
  Thanks [@ardatan](https://github.com/ardatan)! - Send `FormData` for `multipart/form-data`

- [#880](https://github.com/ardatan/feTS/pull/880)
  [`22b3efc`](https://github.com/ardatan/feTS/commit/22b3efc733754dbcaf8c9cde006b99eed480a11f)
  Thanks [@ardatan](https://github.com/ardatan)! - Easy JSON parsing with \`get().json()\` syntax

- [#914](https://github.com/ardatan/feTS/pull/914)
  [`3b41c50`](https://github.com/ardatan/feTS/commit/3b41c50ae5ea0bc8e18bda63e457f5ef49e35903)
  Thanks [@ardatan](https://github.com/ardatan)! - Export `registerFormats`

## 0.6.6

### Patch Changes

- [#878](https://github.com/ardatan/feTS/pull/878)
  [`7fe80cc`](https://github.com/ardatan/feTS/commit/7fe80ccc8959bbc76f81cb6f5d4e7df372b442bd)
  Thanks [@ardatan](https://github.com/ardatan)! - Support nested query parameters

- [#878](https://github.com/ardatan/feTS/pull/878)
  [`7fe80cc`](https://github.com/ardatan/feTS/commit/7fe80ccc8959bbc76f81cb6f5d4e7df372b442bd)
  Thanks [@ardatan](https://github.com/ardatan)! - \`as const\` is no longer needed for route
  schemas

## 0.6.5

### Patch Changes

- [`a4a8328`](https://github.com/ardatan/feTS/commit/a4a8328e0d771913ea817daa3d6e0c8190843ce1)
  Thanks [@ardatan](https://github.com/ardatan)! - Add request validation errors to the response
  schema only if specified

## 0.6.4

### Patch Changes

- [`adadcb2`](https://github.com/ardatan/feTS/commit/adadcb2e0b634d199d44742d7aa9f9750a657d94)
  Thanks [@ardatan](https://github.com/ardatan)! - Add a landing page configurable with
  \`landingPage\` option, and fix Swagger UI redirection problem

## 0.6.3

### Patch Changes

- [#813](https://github.com/ardatan/feTS/pull/813)
  [`88fc0c9`](https://github.com/ardatan/feTS/commit/88fc0c9e66415ed5667c32bc4a8af15856d3d0cd)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix query parameters validation

- [#814](https://github.com/ardatan/feTS/pull/814)
  [`d1a7484`](https://github.com/ardatan/feTS/commit/d1a74843b5b1c3844294a86a253a773bb5b85a09)
  Thanks [@ardatan](https://github.com/ardatan)! - Add `registerFormats` to support string formats
  such as `uuid`, `email` or `url`

- [`039991b`](https://github.com/ardatan/feTS/commit/039991b9ad94d8170efc1cb2b8393e53c242be30)
  Thanks [@ardatan](https://github.com/ardatan)! - Add termsOfService and contact fields to the
  OpenAPIInfo type

## 0.6.2

### Patch Changes

- [`f9c095a`](https://github.com/ardatan/feTS/commit/f9c095a7229c0b3876e17a33f0af669d89f77a8e)
  Thanks [@ardatan](https://github.com/ardatan)! - Add `getSetCookie` to `TypedHeaders`

## 0.6.1

### Patch Changes

- [`635a1bd`](https://github.com/ardatan/feTS/commit/635a1bdaafd8ed5db6ad5ac8ae6c8d890b9696a0)
  Thanks [@ardatan](https://github.com/ardatan)! - Skip validation for non typebox schemas

- [`635a1bd`](https://github.com/ardatan/feTS/commit/635a1bdaafd8ed5db6ad5ac8ae6c8d890b9696a0)
  Thanks [@ardatan](https://github.com/ardatan)! - Improvements in Swagger UI

- [`635a1bd`](https://github.com/ardatan/feTS/commit/635a1bdaafd8ed5db6ad5ac8ae6c8d890b9696a0)
  Thanks [@ardatan](https://github.com/ardatan)! - Export TypeBox

## 0.6.0

### Minor Changes

- [#706](https://github.com/ardatan/feTS/pull/706)
  [`2f1aab9`](https://github.com/ardatan/feTS/commit/2f1aab925375ba7599e0ef994a01a0badecacce1)
  Thanks [@ardatan](https://github.com/ardatan)! - BREAKING: `handler` doesn't accept multiple
  handlers anymore. For middleware approach, you can use `onRouteHandle`

## 0.5.0

### Minor Changes

- [#682](https://github.com/ardatan/feTS/pull/682)
  [`bf99477`](https://github.com/ardatan/feTS/commit/bf99477d36901795fe7e889d8dbba93a60ffe4c4)
  Thanks [@ardatan](https://github.com/ardatan)! - BREAKING: Drop AJV and Zod support in favor of
  TypeBox

### Patch Changes

- [#682](https://github.com/ardatan/feTS/pull/682)
  [`bf99477`](https://github.com/ardatan/feTS/commit/bf99477d36901795fe7e889d8dbba93a60ffe4c4)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Added dependency
    [`@sinclair/typebox@^0.31.18` ↗︎](https://www.npmjs.com/package/@sinclair/typebox/v/0.31.18) (to
    `dependencies`)
  - Removed dependency [`ajv@^8.12.0` ↗︎](https://www.npmjs.com/package/ajv/v/8.12.0) (from
    `dependencies`)
  - Removed dependency [`ajv-formats@^2.1.1` ↗︎](https://www.npmjs.com/package/ajv-formats/v/2.1.1)
    (from `dependencies`)
  - Removed dependency [`zod@^3.22.4` ↗︎](https://www.npmjs.com/package/zod/v/3.22.4) (from
    `dependencies`)
  - Removed dependency
    [`zod-to-json-schema@^3.20.5` ↗︎](https://www.npmjs.com/package/zod-to-json-schema/v/3.20.5)
    (from `dependencies`)

- [#597](https://github.com/ardatan/feTS/pull/597)
  [`a350cc6`](https://github.com/ardatan/feTS/commit/a350cc67018fed4f0f33cf3eb0d927223e5e9b72)
  Thanks [@Ashraf-Ali-aa](https://github.com/Ashraf-Ali-aa)! - Better support for open and closed
  brackets "{example}" for params

## 0.4.14

### Patch Changes

- [`d7ccad5`](https://github.com/ardatan/feTS/commit/d7ccad57315e38fa9a04a80453af30d900139097)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix dark mode in Swagger UI

- [#550](https://github.com/ardatan/feTS/pull/550)
  [`9aea4fc`](https://github.com/ardatan/feTS/commit/9aea4fc376ef3fc286cfb0b5fc0c99080b459dd9)
  Thanks [@romaindurand](https://github.com/romaindurand)! - Fix json field typing for client POST
  requests

## 0.4.13

### Patch Changes

- [#517](https://github.com/ardatan/feTS/pull/517)
  [`0b5278f`](https://github.com/ardatan/feTS/commit/0b5278fd6dac549376cfec58fb42223ea44911cc)
  Thanks [@mezannic](https://github.com/mezannic)! - Handle deep objects in query parameter
  serialization

## 0.4.12

### Patch Changes

- [#486](https://github.com/ardatan/feTS/pull/486)
  [`22b21ef`](https://github.com/ardatan/feTS/commit/22b21ef82c6efb0475699ba1f981197eb30afa34)
  Thanks [@ardatan](https://github.com/ardatan)! - `default` status code in operation objects should
  exclude other defined status codes

## 0.4.11

### Patch Changes

- [`a22afe3`](https://github.com/ardatan/feTS/commit/a22afe39cdf16312fbd381c6c137b20b6eaf51a4)
  Thanks [@ardatan](https://github.com/ardatan)! - Handle bigints as path parameters

## 0.4.10

### Patch Changes

- [#438](https://github.com/ardatan/feTS/pull/438)
  [`c08cc22`](https://github.com/ardatan/feTS/commit/c08cc22a9bc89fa35c26f6d81b4af53915a21aec)
  Thanks [@ardatan](https://github.com/ardatan)! - Avoid unnecessary promises for optimizations

## 0.4.9

### Patch Changes

- [`432ef94`](https://github.com/ardatan/feTS/commit/432ef945e9d952fb51ccfd4e683931653c52daf8)
  Thanks [@ardatan](https://github.com/ardatan)! - Automatically infer path parameters from `path`
  if `params` is not provided by the user

## 0.4.8

### Patch Changes

- [#380](https://github.com/ardatan/feTS/pull/380)
  [`92fe78e`](https://github.com/ardatan/feTS/commit/92fe78e1242a37687328713fd6e13d092776ce81)
  Thanks [@ardatan](https://github.com/ardatan)! - Try to fix bad security references

- [#382](https://github.com/ardatan/feTS/pull/382)
  [`d904109`](https://github.com/ardatan/feTS/commit/d9041090d7a53ac46ca3e774fe8603cc056a8db5)
  Thanks [@ardatan](https://github.com/ardatan)! - Support old Swagger definitions in `OASModel`

## 0.4.7

### Patch Changes

- [#376](https://github.com/ardatan/feTS/pull/376)
  [`5dc2a08`](https://github.com/ardatan/feTS/commit/5dc2a086d9a94925781ad6c20507d58d87c01e43)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix complex union issue happening if there are a
  lot of parameters defined in OAS, and request parameters are now simplified automatically during
  autocompletion

## 0.4.6

### Patch Changes

- [#363](https://github.com/ardatan/feTS/pull/363)
  [`85bd174`](https://github.com/ardatan/feTS/commit/85bd17471671f52d63b73379ce0c66b5c047daaf)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix the bug happening when there is no successful
  response defined in the OpenAPI spec but only `default`;

  For example;

  ```json
  {
    // No 2xx response defined.
    "responses": {
      "400": {
        "description": "Bad Request"
        //...
      },
      "default": {
        "description": "Successful response"
        //...
      }
    }
  }
  ```

  Then feTS should take the `default` response as the successful response.

  ```ts
  const response = await client['/user'].post({
    json: { name: 'John' }
  })

  if (!res.ok) {
    // 400 should be here
  } else {
    // default should be here
  }
  ```

- [#360](https://github.com/ardatan/feTS/pull/360)
  [`098806a`](https://github.com/ardatan/feTS/commit/098806ad1006496a3bf60eed85634c091de8adab)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix the bug happening when there are multiple
  request bodies are defined in a single operation.

  For example;

  If the following exists in the OpenAPI spec,

  ```json
  {
    "requestBody": {
      "application/json": "...",
      "multipart/form-data": "...",
      "required": true
    }
  }
  ```

  feTS shouldn't take both `json` and `formData` required;

  ```ts
  client['/user'].post({
    // Both shouldn't be required because only one of them is enough.
    json: { name: 'John' },
    formData: { name: 'John' }
  })
  ```

- [#363](https://github.com/ardatan/feTS/pull/363)
  [`85bd174`](https://github.com/ardatan/feTS/commit/85bd17471671f52d63b73379ce0c66b5c047daaf)
  Thanks [@ardatan](https://github.com/ardatan)! - Add comments to the types and fields

## 0.4.5

### Patch Changes

- [#358](https://github.com/ardatan/feTS/pull/358)
  [`5cc42a9`](https://github.com/ardatan/feTS/commit/5cc42a9344a600bb4395fabe595387610a5c76f9)
  Thanks [@ardatan](https://github.com/ardatan)! - Less strict `endpoint` parameter to allow users
  to give different endpoints (behind proxy etc)

## 0.4.4

### Patch Changes

- [`888dd1e`](https://github.com/ardatan/feTS/commit/888dd1e6f0d584409dd4ccd388f6258cee6efe80)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix Authentication support with JSON bodies

- [#355](https://github.com/ardatan/feTS/pull/355)
  [`b5f0c17`](https://github.com/ardatan/feTS/commit/b5f0c17adf6e64f1ddb1f1ab953e3da03b9056dc)
  Thanks [@ardatan](https://github.com/ardatan)! - Improve Swagger 2.0 support

## 0.4.3

### Patch Changes

- [#341](https://github.com/ardatan/feTS/pull/341)
  [`5222e99`](https://github.com/ardatan/feTS/commit/5222e998df5002c837518b85f3968343d56aecae)
  Thanks [@ardatan](https://github.com/ardatan)! - Set default values for `RouteHandler`'s generics

## 0.4.2

### Patch Changes

- [#335](https://github.com/ardatan/feTS/pull/335)
  [`1fdab11`](https://github.com/ardatan/feTS/commit/1fdab11c0555baf15637a53f02a95bec48bc7d61)
  Thanks [@ardatan](https://github.com/ardatan)! - Support recursive nested types

## 0.4.1

### Patch Changes

- [#326](https://github.com/ardatan/feTS/pull/326)
  [`6b2d08a`](https://github.com/ardatan/feTS/commit/6b2d08a14bb8af177e97ef132ca65a80ff79d833)
  Thanks [@ardatan](https://github.com/ardatan)! - Support `application/x-www-form-urlencoded`

- [#311](https://github.com/ardatan/feTS/pull/311)
  [`f8f269e`](https://github.com/ardatan/feTS/commit/f8f269eb7c1346ac4e01d001c03dfe8b172ab109)
  Thanks [@ardatan](https://github.com/ardatan)! - Include OAuth2 workflow

## 0.4.0

### Minor Changes

- [#223](https://github.com/ardatan/feTS/pull/223)
  [`6217215`](https://github.com/ardatan/feTS/commit/621721559528476e1fa5788f9d5b52c8fec2db87)
  Thanks [@kylem123](https://github.com/kylem123)! - Altered logic on get query params to return
  undefined when optional prop is missing or the empty string

- [#317](https://github.com/ardatan/feTS/pull/317)
  [`77d1b25`](https://github.com/ardatan/feTS/commit/77d1b2548b46c80fb15853ff035cada5628a147c)
  Thanks [@beerose](https://github.com/beerose)! - Remove Mutable from the public API

### Patch Changes

- [#320](https://github.com/ardatan/feTS/pull/320)
  [`695c091`](https://github.com/ardatan/feTS/commit/695c0919408c593bff1b16ec99708456aca3bbaf)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix allOf references

- [#321](https://github.com/ardatan/feTS/pull/321)
  [`e95fd8f`](https://github.com/ardatan/feTS/commit/e95fd8f824293bc452958ad320a4f1ed5f7eae7c)
  Thanks [@ardatan](https://github.com/ardatan)! - Support other Auth types and Security Schemes in
  OpenAPI operation definitions

## 0.3.2

### Patch Changes

- [#316](https://github.com/ardatan/feTS/pull/316)
  [`9f25175`](https://github.com/ardatan/feTS/commit/9f2517590baf06ca5e2e01c3db57299dae3bfca1)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Added dependency [`ts-toolbelt@^9.6.0` ↗︎](https://www.npmjs.com/package/ts-toolbelt/v/9.6.0) (to
    `dependencies`)

- [#316](https://github.com/ardatan/feTS/pull/316)
  [`9f25175`](https://github.com/ardatan/feTS/commit/9f2517590baf06ca5e2e01c3db57299dae3bfca1)
  Thanks [@ardatan](https://github.com/ardatan)! - - Support `parameters` in the OpenAPI Path
  objects
  - Support dots in `components.schemas` names

- [#309](https://github.com/ardatan/feTS/pull/309)
  [`663d2e0`](https://github.com/ardatan/feTS/commit/663d2e072a8b2a9ca542ac49d1bce63e0dd1a93f)
  Thanks [@ardatan](https://github.com/ardatan)! - Make `requestParams` required only if any params
  are required, otherwise keep it optional

## 0.3.1

### Patch Changes

- [#307](https://github.com/ardatan/feTS/pull/307)
  [`d15afe4`](https://github.com/ardatan/feTS/commit/d15afe4dd412e5fe94fc3bb3586a7cf19cd58c68)
  Thanks [@ardatan](https://github.com/ardatan)! - Respect security schemes and definitions in the
  request parameters (Authorization header for OAuth etc)

## 0.3.0

### Minor Changes

- [`bb0b70b`](https://github.com/ardatan/feTS/commit/bb0b70b3ea66a4b3df18d79e1a7043237be54bf1)
  Thanks [@ardatan](https://github.com/ardatan)! - BREAKING: Use `NormalizeOAS` to normalize
  imported const schema type instead of \`Mutable\`

### Patch Changes

- [`bb0b70b`](https://github.com/ardatan/feTS/commit/bb0b70b3ea66a4b3df18d79e1a7043237be54bf1)
  Thanks [@ardatan](https://github.com/ardatan)! - Client: infer types from path parameters
  automatically

## 0.2.9

### Patch Changes

- [#258](https://github.com/ardatan/feTS/pull/258)
  [`a28661e`](https://github.com/ardatan/feTS/commit/a28661e90b8adc6f9873cc6eaf21cbce99f0ad7e)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`@whatwg-node/server@^0.9.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.9.0)
    (from `^0.8.7`, in `dependencies`)

- [#279](https://github.com/ardatan/feTS/pull/279)
  [`951483c`](https://github.com/ardatan/feTS/commit/951483cc34f592e3cf19c562c0668697a6657661)
  Thanks [@ardatan](https://github.com/ardatan)! - Support response schemas for Swagger 2.0

- [#278](https://github.com/ardatan/feTS/pull/278)
  [`82d3bef`](https://github.com/ardatan/feTS/commit/82d3bef4ea3ea6fb40f398406a47b7171ade9297)
  Thanks [@ardatan](https://github.com/ardatan)! - Automatically fix definitions with `properties`
  but missing `type: object`

## 0.2.8

### Patch Changes

- [`7f1c985`](https://github.com/ardatan/feTS/commit/7f1c985b33d4de2ce7f7f30b93f64ff3f108e898)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix cookie compatibility

## 0.2.7

### Patch Changes

- [`d3e334e`](https://github.com/ardatan/feTS/commit/d3e334e4b4265915fe56100e8312a402384b6cfc)
  Thanks [@ardatan](https://github.com/ardatan)! - Performance optimizations

- [#261](https://github.com/ardatan/feTS/pull/261)
  [`bc6e8b4`](https://github.com/ardatan/feTS/commit/bc6e8b4ef9c6238d1cfdda2cbed360acc17b1bce)
  Thanks [@ardatan](https://github.com/ardatan)! - Performance optimizations for AJV

## 0.2.6

### Patch Changes

- [#251](https://github.com/ardatan/feTS/pull/251)
  [`7979639`](https://github.com/ardatan/feTS/commit/79796391c0ca6508e7b869244a30f6b63175eb1e)
  Thanks [@ardatan](https://github.com/ardatan)! - Client;
  - No more optional for each request parameter object, make them required if they are in OAS
  - Now endpoint is required if OAS has `servers.url` in `createClient` options

  Server;
  - `requestBody` is now required in the generated OAS

- [#251](https://github.com/ardatan/feTS/pull/251)
  [`7979639`](https://github.com/ardatan/feTS/commit/79796391c0ca6508e7b869244a30f6b63175eb1e)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Removed dependency
    [`openapi-types@^12.1.0` ↗︎](https://www.npmjs.com/package/openapi-types/v/12.1.0) (from
    `dependencies`)

## 0.2.5

### Patch Changes

- [`b1fa478`](https://github.com/ardatan/feTS/commit/b1fa47834f48dd1fdfe3943dd61b3a89f51a7be8)
  Thanks [@ardatan](https://github.com/ardatan)! - Small performance optimizations for lazy
  serialization

## 0.2.4

### Patch Changes

- [#226](https://github.com/ardatan/feTS/pull/226)
  [`96f0bb3`](https://github.com/ardatan/feTS/commit/96f0bb35d89ce60383dcb546290a0479c11b08a8)
  Thanks [@ardatan](https://github.com/ardatan)! - Workaround for missing type field and other
  response types

## 0.2.3

### Patch Changes

- [#220](https://github.com/ardatan/feTS/pull/220)
  [`0499f49`](https://github.com/ardatan/feTS/commit/0499f4938535205776837bcb53807defb72dd283)
  Thanks [@ardatan](https://github.com/ardatan)! - Performance optimizations

## 0.2.2

### Patch Changes

- [#216](https://github.com/ardatan/feTS/pull/216)
  [`49a7320`](https://github.com/ardatan/feTS/commit/49a7320c7bda3de82e4a51041973dbe5e60341fe)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Updated dependency
    [`@whatwg-node/fetch@^0.9.3` ↗︎](https://www.npmjs.com/package/@whatwg-node/fetch/v/0.9.3) (from
    `^0.9.0`, in `dependencies`)
  - Updated dependency
    [`@whatwg-node/server@^0.8.6` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.8.6)
    (from `^0.8.1`, in `dependencies`)

## 0.2.1

### Patch Changes

- [#199](https://github.com/ardatan/feTS/pull/199)
  [`c71c072`](https://github.com/ardatan/feTS/commit/c71c0723c6def6cad95969d66a31ae9d2063cfb3)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Updated dependency
    [`@whatwg-node/server@^0.8.1` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.8.1)
    (from `^0.8.0`, in `dependencies`)
  - Updated dependency
    [`json-schema-to-ts@^2.9.1` ↗︎](https://www.npmjs.com/package/json-schema-to-ts/v/2.9.1) (from
    `^2.7.2`, in `dependencies`)

## 0.2.0

### Minor Changes

- [`80c743c`](https://github.com/ardatan/feTS/commit/80c743c9b33a231e86c110452571d1f4c3cd41d2)
  Thanks [@ardatan](https://github.com/ardatan)! - BREAKING: OpenAPI customization is now done under
  \`openAPI\` property instead of the root option

### Patch Changes

- [#177](https://github.com/ardatan/feTS/pull/177)
  [`4de0ce6`](https://github.com/ardatan/feTS/commit/4de0ce65bac8fc1b8a2619173dcf962f21cef06a)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`@whatwg-node/cookie-store@^0.1.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/cookie-store/v/0.1.0)
    (from `^0.0.1`, in `dependencies`)
  - Updated dependency
    [`@whatwg-node/fetch@^0.9.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/fetch/v/0.9.0) (from
    `^0.8.2`, in `dependencies`)
  - Updated dependency
    [`@whatwg-node/server@^0.8.0` ↗︎](https://www.npmjs.com/package/@whatwg-node/server/v/0.8.0)
    (from `^0.7.4`, in `dependencies`)

- [`835b103`](https://github.com/ardatan/feTS/commit/835b103c47f9f1581f19801dfea7b75341860089)
  Thanks [@ardatan](https://github.com/ardatan)! - Support `servers` and `security`

## 0.1.5

### Patch Changes

- [#168](https://github.com/ardatan/feTS/pull/168)
  [`3e25f6d`](https://github.com/ardatan/feTS/commit/3e25f6d40095962cb9904d4d188d2950be20e65d)
  Thanks [@ardatan](https://github.com/ardatan)! - Respect base path in the generated OpenAPI
  document

## 0.1.4

### Patch Changes

- [`5f2b473`](https://github.com/ardatan/feTS/commit/5f2b473fef9e5f8002c702b74b502c079b47b4af)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix SwaggerUI

## 0.1.3

### Patch Changes

- [#149](https://github.com/ardatan/feTS/pull/149)
  [`9a6a6f9`](https://github.com/ardatan/feTS/commit/9a6a6f9d26e26ecac925a662a1bf08cf69e99a0a)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Added dependency [`zod@^3.21.4` ↗︎](https://www.npmjs.com/package/zod/v/3.21.4) (to
    `dependencies`)

## 0.1.2

### Patch Changes

- [`804c0b9`](https://github.com/ardatan/feTS/commit/804c0b9b07f3565b1d8ed8b2eb488e912dfcf6fd)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Added dependency [`hotscript@^1.0.11` ↗︎](https://www.npmjs.com/package/hotscript/v/1.0.11) (to
    `dependencies`)
  - Removed dependency [`zod@^3.21.4` ↗︎](https://www.npmjs.com/package/zod/v/3.21.4) (from
    `dependencies`)

- [#133](https://github.com/ardatan/feTS/pull/133)
  [`9bf4ee2`](https://github.com/ardatan/feTS/commit/9bf4ee2cd27bae9565eb124de1a2b8a7d5903c27)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`zod-to-json-schema@3.20.5` ↗︎](https://www.npmjs.com/package/zod-to-json-schema/v/3.20.5) (from
    `3.20.4`, in `dependencies`)

- [`804c0b9`](https://github.com/ardatan/feTS/commit/804c0b9b07f3565b1d8ed8b2eb488e912dfcf6fd)
  Thanks [@ardatan](https://github.com/ardatan)! - Handle $refs in all of the object types

## 0.1.1

### Patch Changes

- [`5768dd3`](https://github.com/ardatan/fets/commit/5768dd32abc195c354d9a8a1ca8b5c146ae8a47d)
  Thanks [@ardatan](https://github.com/ardatan)! - Cookies plugin and onFetch hook

## 0.1.0

### Minor Changes

- [#94](https://github.com/ardatan/fets/pull/94)
  [`4d9d110`](https://github.com/ardatan/fets/commit/4d9d110907bb8d044049445b016eca88e5a6413c)
  Thanks [@ardatan](https://github.com/ardatan)! - Make AJV opt-in

## 0.0.17

### Patch Changes

- [`f99b7fb`](https://github.com/ardatan/fets/commit/f99b7fbdafd416b8e09e40d6fc4bbc04d96a8718)
  Thanks [@ardatan](https://github.com/ardatan)! - Make inferred `RouterInput` params required

## 0.0.16

### Patch Changes

- [`900b05c`](https://github.com/ardatan/fets/commit/900b05c580a1a30c67cf2ac4ba39ad614fd4fe86)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix helper types

## 0.0.15

### Patch Changes

- [`bd791cc`](https://github.com/ardatan/fets/commit/bd791cc76194d307bbaecd045969c11e0cefce32)
  Thanks [@ardatan](https://github.com/ardatan)! - Export RouterInput and RouterOutput

## 0.0.14

### Patch Changes

- [`dffa521`](https://github.com/ardatan/fets/commit/dffa521aec9b852d446c495aa36adfcbc7c037ec)
  Thanks [@ardatan](https://github.com/ardatan)! - Prebuild Headers

## 0.0.13

### Patch Changes

- [`12a19fd`](https://github.com/ardatan/fets/commit/12a19fd3906527fa903ebfb26bdf60e4a8f5c95d)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix regression for missing iterator signature in
  TypedHeaders

## 0.0.12

### Patch Changes

- [`bde7e26`](https://github.com/ardatan/fets/commit/bde7e261ca2229f515f6689ae927529052acf8de)
  Thanks [@ardatan](https://github.com/ardatan)! - Align TypedHeaders with the default Headers

## 0.0.11

### Patch Changes

- [#41](https://github.com/ardatan/fets/pull/41)
  [`9b19754`](https://github.com/ardatan/fets/commit/9b19754f491a052a5fe5c0b6c5768e5f94988611)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Added dependency [`zod@^3.21.4` ↗︎](https://www.npmjs.com/package/zod/v/3.21.4) (to
    `dependencies`)
  - Added dependency
    [`zod-to-json-schema@3.20.4` ↗︎](https://www.npmjs.com/package/zod-to-json-schema/v/3.20.4) (to
    `dependencies`)

- [#41](https://github.com/ardatan/fets/pull/41)
  [`9b19754`](https://github.com/ardatan/fets/commit/9b19754f491a052a5fe5c0b6c5768e5f94988611)
  Thanks [@ardatan](https://github.com/ardatan)! - Relax types

- [#41](https://github.com/ardatan/fets/pull/41)
  [`9b19754`](https://github.com/ardatan/fets/commit/9b19754f491a052a5fe5c0b6c5768e5f94988611)
  Thanks [@ardatan](https://github.com/ardatan)! - Support Zod Schema

## 0.0.10

### Patch Changes

- [#35](https://github.com/ardatan/fets/pull/35)
  [`f0c1bf9`](https://github.com/ardatan/fets/commit/f0c1bf9345cfd1f4cc2021f5eac7c7fd478db7f6)
  Thanks [@ardatan](https://github.com/ardatan)! - New helpers and DX improvements

## 0.0.9

### Patch Changes

- [#15](https://github.com/ardatan/fets/pull/15)
  [`1a56d16`](https://github.com/ardatan/fets/commit/1a56d163ab057e0bb439e11cd5740c95e2573ad0)
  Thanks [@ardatan](https://github.com/ardatan)! - dependencies updates:
  - Updated dependency
    [`@ardatan/fast-json-stringify@^0.0.5` ↗︎](https://www.npmjs.com/package/@ardatan/fast-json-stringify/v/0.0.5)
    (from `^0.0.3`, in `dependencies`)

- [`5260836`](https://github.com/ardatan/fets/commit/52608362334d71ff6720842dc857697ba90644a0)
  Thanks [@ardatan](https://github.com/ardatan)! - Handle empty responses correctly

## 0.0.8

### Patch Changes

- [`3c3c7ac`](https://github.com/ardatan/fets/commit/3c3c7ac893ec30959555d12660a5289f105bc51a)
  Thanks [@ardatan](https://github.com/ardatan)! - Ability to provide schemas as models

- [`2ae7d99`](https://github.com/ardatan/fets/commit/2ae7d99d64fee65b143f1af22f0830aad6635055)
  Thanks [@ardatan](https://github.com/ardatan)! - Support integer with int64 format

## 0.0.7

### Patch Changes

- [`504707c`](https://github.com/ardatan/fets/commit/504707cc4154164b9b02d58a50ff859296c68482)
  Thanks [@ardatan](https://github.com/ardatan)! - Keep `formData` object after validation, and
  avoid extra url parsing

## 0.0.6

### Patch Changes

- [#403](https://github.com/ardatan/whatwg-node/pull/403)
  [`225b5fd`](https://github.com/ardatan/whatwg-node/commit/225b5fde78d53702fecb968cb2c8f7c113d41b47)
  Thanks [@ardatan](https://github.com/ardatan)! - Improvements

- Updated dependencies
  [[`225b5fd`](https://github.com/ardatan/whatwg-node/commit/225b5fde78d53702fecb968cb2c8f7c113d41b47)]:
  - @whatwg-node/server@0.7.4

## 0.0.5

### Patch Changes

- [#400](https://github.com/ardatan/whatwg-node/pull/400)
  [`60a215d`](https://github.com/ardatan/whatwg-node/commit/60a215d13602737c53c271ce4bb3077ad43ad943)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix Response.json incompatibility issues by
  replacing streams with deferred promises

## 0.0.4

### Patch Changes

- [`0ced08d`](https://github.com/ardatan/whatwg-node/commit/0ced08d7177aa53cc8ef5f73acdf8e08811dcd51)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix Cloudflare Workers compatibility

- Updated dependencies
  [[`3bac7e3`](https://github.com/ardatan/whatwg-node/commit/3bac7e375df861a2f7c5807731791dd3b863a9fe)]:
  - @whatwg-node/server@0.7.3

## 0.0.3

### Patch Changes

- [`5e2349d`](https://github.com/ardatan/whatwg-node/commit/5e2349d45e65a99d3182f6b0953e73094dc92b25)
  Thanks [@ardatan](https://github.com/ardatan)! - Embed fast-json-stringify and ajv into fets

## 0.0.2

### Patch Changes

- [`5146153`](https://github.com/ardatan/whatwg-node/commit/5146153fda49bc6e617c5849c23bb205bef28232)
  Thanks [@ardatan](https://github.com/ardatan)! - Fix `RouterOutput` and add `RouterClient`

## 0.0.1

### Patch Changes

- [#392](https://github.com/ardatan/whatwg-node/pull/392)
  [`1ce8f0a`](https://github.com/ardatan/whatwg-node/commit/1ce8f0a615916b2a78dfd2b973f450c9d53f46c0)
  Thanks [@renovate](https://github.com/apps/renovate)! - dependencies updates:
  - Updated dependency
    [`json-schema-to-ts@2.7.2` ↗︎](https://www.npmjs.com/package/json-schema-to-ts/v/2.7.2) (from
    `2.6.2`, in `dependencies`)

- [#380](https://github.com/ardatan/whatwg-node/pull/380)
  [`0df1ac7`](https://github.com/ardatan/whatwg-node/commit/0df1ac7d577ba831ce6431d68628b2028c37762f)
  Thanks [@ardatan](https://github.com/ardatan)! - New HTTP Framework

- Updated dependencies
  [[`0df1ac7`](https://github.com/ardatan/whatwg-node/commit/0df1ac7d577ba831ce6431d68628b2028c37762f),
  [`0df1ac7`](https://github.com/ardatan/whatwg-node/commit/0df1ac7d577ba831ce6431d68628b2028c37762f)]:
  - @whatwg-node/fetch@0.8.2
  - @whatwg-node/server@0.7.2
