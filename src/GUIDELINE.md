# GUIDELINE: frontend (`src/`)

Only what is specific to the frontend. Shared conventions are in the root `GUIDELINE.md`.

## Add a new page (comparable example: `src/app/(dashboardLayout)/dashboard/admin/notifications`)
1. Create `src/app/(dashboardLayout)/dashboard/<route>/page.tsx`:
   ```tsx
   import FeatureModule from "@/components/module/<Domain>/<FeatureName>";

   const Page = () => {
     return <FeatureModule />;
   };

   export default Page;
   ```
2. Create `src/components/module/<Domain>/<FeatureName>/index.tsx` (orchestrator) plus sibling files for header, tabs, tables, modals, and a `types.ts` if needed.
3. Add the link to `src/components/shared/app-sidebar.tsx` if it belongs in navigation.
4. Add the screen to `docs/Screen_by_screen.md` (and the journey to `docs/User_journey.md`).

## Add an API endpoint
1. Add types to `src/types/index.ts`.
2. Add the endpoint to the right `src/redux/api/<domain>Api.ts` via `baseApi.injectEndpoints`, with `providesTags` / `invalidatesTags`. Pattern: `src/redux/api/subscriptionApi.ts`.
3. Use the exported hook in the module; update `docs/System_Design.md` section 5.

## Handle a mutation (pattern: `module/Admin/Subscriptions/index.tsx`)
```tsx
try {
  await createOffer(payload).unwrap();
  toast.success("Subscription plan created!");
} catch (err: unknown) {
  toast.error(getApiErrorMessage(err, "Failed to save plan.")); // src/utils/apiError.ts
}
```
Loading and empty states inside a child: pass `isLoading` and render a spinner/empty message (pattern: `OffersTable.tsx`).

## Load server data (pattern: `module/Dashboard/Payments/index.tsx`)
Read from the query cache; keep only UI choices in state. Shared blocks: `src/components/shared/QueryState.tsx`; list normalisation: `toList()` in `src/utils/apiList.ts`.
```tsx
const { data, isLoading, isError, error, refetch } = useGetTransactionsQuery();
const [showDemo, setShowDemo] = useState(false);       // only for unconfirmed contracts
if (isLoading) return <QueryLoading label="Loading transactions..." />;
if (isError && !showDemo)
  return <QueryError error={error} onRetry={refetch} onShowDemo={() => setShowDemo(true)} />;
const items = isError ? DEMO_TRANSACTIONS : toList<PaymentTransaction>(data?.data);
// render <DemoPreviewBanner /> when isError, <QueryEmpty /> when items.length === 0
```

## Build a form
Use `NRForm` with a Zod schema and `NRInput` / `NRSelect` (`src/components/form/`), or React Hook Form like `module/Auth/SignIn/SignInForm.tsx`. Keep the Zod schema in `src/schema/<name>.schema.ts`. Pattern: `module/Dashboard/Packages/CreatePackageModal.tsx` + `schema/package.schema.ts`.

## Build a table
Use `NRTable` (`src/components/ui/core/NRTable`) with TanStack column definitions kept in a `...Columns.tsx` or inside the table component (pattern: `module/Admin/Subscriptions/OffersTable.tsx`).

## Theme and colours
Change the palette in `src/app/globals.css` (light `:root`, dark `.dark`); keep `docs/System_Design.md` section 1 in sync.

## Commands
`npm install`, `npm run dev`, `npx tsc --noEmit`, `npm run lint`, `npm run build` (see `CLAUDE.md`).
