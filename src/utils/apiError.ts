/**
 * Read the message the API sent with a failed RTK Query call
 * (`error.data.message`, see docs/System_Design.md §5), or use the fallback.
 */
export const getApiErrorMessage = (err: unknown, fallback: string): string => {
  const error = err as { data?: { message?: unknown }; error?: unknown } | undefined;
  if (typeof error?.data?.message === "string" && error.data.message) {
    return error.data.message;
  }
  if (typeof error?.error === "string" && error.error) {
    return error.error;
  }
  return fallback;
};
