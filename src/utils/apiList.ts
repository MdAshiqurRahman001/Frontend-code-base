/**
 * List endpoints answer either `data: T[]` or `data: { meta, data: T[] }`
 * (docs/System_Design.md §5). Return the array in both cases.
 */
export const toList = <T>(data: unknown): T[] => {
  if (Array.isArray(data)) return data as T[];
  const nested = (data as { data?: unknown } | null | undefined)?.data;
  return Array.isArray(nested) ? (nested as T[]) : [];
};
