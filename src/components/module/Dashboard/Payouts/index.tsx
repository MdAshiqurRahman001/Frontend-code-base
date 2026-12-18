"use client";

import { useState } from "react";
import { DEMO_PAYOUTS } from "@/constants/demoData";
import {
  useGetPayoutsQuery,
  useApprovePayoutMutation,
  useRejectPayoutMutation,
} from "@/redux/api/payoutApi";
import { PayoutRequest } from "@/types";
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
import PayoutsHeader from "./PayoutsHeader";
import PayoutMetricsCards from "./PayoutMetricsCards";
import PayoutsTable from "./PayoutsTable";
import PayoutReviewModal from "./PayoutReviewModal";

export default function PayoutsModule() {
  const { data, isLoading, isError, error, refetch } = useGetPayoutsQuery();
  const [approvePayoutApi] = useApprovePayoutMutation();
  const [rejectPayoutApi] = useRejectPayoutMutation();

  const [showDemo, setShowDemo] = useState(false);
  const [demoPayouts, setDemoPayouts] = useState<PayoutRequest[]>(DEMO_PAYOUTS);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);

  const isDemo = isError && showDemo;
  const payouts = isDemo ? demoPayouts : toList<PayoutRequest>(data?.data);

  const setDemoStatus = (id: number | string, status: PayoutRequest["status"]) => {
    setDemoPayouts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    setSelectedPayout(null);
    toast.info(DEMO_NOT_SAVED);
  };

  const handleApprove = async (id: number | string) => {
    if (isDemo) return setDemoStatus(id, "Approved");
    try {
      await approvePayoutApi(id).unwrap();
      setSelectedPayout(null);
      toast.success("Payout approved.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not approve the payout."));
    }
  };

  const handleReject = async (id: number | string) => {
    if (isDemo) return setDemoStatus(id, "Rejected");
    try {
      await rejectPayoutApi({ id, reason: "Administrative review" }).unwrap();
      setSelectedPayout(null);
      toast.success("Payout request rejected.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not reject the payout."));
    }
  };

  const renderBody = () => {
    if (isLoading) return <QueryLoading label="Loading payout requests..." />;
    if (isError && !showDemo) {
      return (
        <QueryError
          title="Could not load payout requests"
          error={error}
          onRetry={refetch}
          onShowDemo={() => setShowDemo(true)}
        />
      );
    }
    if (payouts.length === 0) return <QueryEmpty message="No payout requests yet." />;
    return <PayoutsTable payouts={payouts} onSelectPayout={setSelectedPayout} />;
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

      {/* 1. Header */}
      <PayoutsHeader />

      {/* 2. Overview Metrics (static sample figures) */}
      <PayoutMetricsCards />

      {/* 3. Table with loading / empty / error states */}
      {renderBody()}

      {/* 4. Review Dialog */}
      <PayoutReviewModal
        payout={selectedPayout}
        onClose={() => setSelectedPayout(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
