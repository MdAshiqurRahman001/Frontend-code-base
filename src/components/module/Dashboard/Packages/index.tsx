"use client";

import { useState } from "react";
import { DEMO_PACKAGES } from "@/constants/demoData";
import {
  useGetPackagesQuery,
  useCreatePackageMutation,
  useDeletePackageMutation,
} from "@/redux/api/packagesApi";
import { PackagePlan } from "@/types";
import { PackageFormValues } from "@/schema/package.schema";
import { toList } from "@/utils/apiList";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  DEMO_NOT_SAVED,
  DemoPreviewBanner,
  QueryEmpty,
  QueryError,
  QueryLoading,
} from "@/components/shared/QueryState";
import { toast } from "sonner";
import PackagesHeader from "./PackagesHeader";
import PackagesGrid from "./PackagesGrid";
import CreatePackageModal from "./CreatePackageModal";
import PackageDetailsModal from "./PackageDetailsModal";

const toFeatures = (value: string) =>
  value
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);

export default function PackagesModule() {
  const { data, isLoading, isError, error, refetch } = useGetPackagesQuery();
  const [createPackageApi] = useCreatePackageMutation();
  const [deletePackageApi] = useDeletePackageMutation();

  const [showDemo, setShowDemo] = useState(false);
  const [demoPackages, setDemoPackages] = useState<PackagePlan[]>(DEMO_PACKAGES);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PackagePlan | null>(null);

  const isDemo = isError && showDemo;
  const packages = isDemo ? demoPackages : toList<PackagePlan>(data?.data);

  const handleCreatePackage = async (values: PackageFormValues) => {
    const body = {
      name: values.name,
      price: values.price,
      billingPeriod: values.billingPeriod,
      features: toFeatures(values.features),
    };
    if (isDemo) {
      setDemoPackages((prev) => [...prev, { id: Date.now(), ...body }]);
      setIsCreateOpen(false);
      toast.info(DEMO_NOT_SAVED);
      return;
    }
    try {
      await createPackageApi(body).unwrap();
      setIsCreateOpen(false);
      toast.success(`Package "${values.name}" created.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not create the package."));
      return false;
    }
  };

  const handleDeletePackage = async (id: number | string) => {
    if (isDemo) {
      setDemoPackages((prev) => prev.filter((p) => p.id !== id));
      toast.info(DEMO_NOT_SAVED);
      return;
    }
    try {
      await deletePackageApi(id).unwrap();
      toast.success("Package deleted.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not delete the package."));
    }
  };

  const renderBody = () => {
    if (isLoading) return <QueryLoading label="Loading packages..." />;
    if (isError && !showDemo) {
      return (
        <QueryError
          title="Could not load packages"
          error={error}
          onRetry={refetch}
          onShowDemo={() => setShowDemo(true)}
        />
      );
    }
    if (packages.length === 0) {
      return (
        <QueryEmpty
          message="No packages yet."
          action={
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="text-sm font-medium text-indigo-600 hover:underline cursor-pointer"
            >
              Create the first package
            </button>
          }
        />
      );
    }
    return (
      <PackagesGrid
        packages={packages}
        onSelectPackage={setSelectedPackage}
        onDeletePackage={handleDeletePackage}
      />
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {isDemo && (
        <DemoPreviewBanner
          onRetry={() => {
            setShowDemo(false);
            refetch();
          }}
        />
      )}

      {/* 1. Header with Add Package CTA */}
      <PackagesHeader onOpenCreate={() => setIsCreateOpen(true)} />

      {/* 2. Packages Grid with loading / empty / error states */}
      {renderBody()}

      {/* 3. Create Package Modal (stays open when the API rejects the package) */}
      <CreatePackageModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreatePackage}
      />

      {/* 4. View Details Modal */}
      <PackageDetailsModal pkg={selectedPackage} onClose={() => setSelectedPackage(null)} />
    </div>
  );
}
