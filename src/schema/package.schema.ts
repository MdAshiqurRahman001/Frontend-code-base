import { z } from "zod";

// Create-package form (module/Dashboard/Packages/CreatePackageModal.tsx)
export const packageSchema = z.object({
  name: z.string().min(2, "Package name is required"),
  price: z.coerce.number().min(1, "Price must be greater than 0"),
  billingPeriod: z.enum(["monthly", "yearly"]),
  features: z.string().min(3, "Enter at least one feature"),
});

export type PackageFormValues = z.infer<typeof packageSchema>;
