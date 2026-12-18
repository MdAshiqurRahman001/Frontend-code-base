"use client";

import {
  useGetMyUserSubscriptionQuery,
  useGetSubscriptionOffersQuery,
} from "@/redux/api/subscriptionApi";
import { QueryEmpty, QueryError, QueryLoading } from "@/components/shared/QueryState";
import { toast } from "sonner";
import SubscriptionsHeader from "./SubscriptionsHeader";
import SubscriptionPlanCards from "./SubscriptionPlanCards";
import SubscriptionGuaranteeFooter from "./SubscriptionGuaranteeFooter";
import { PlanCardItem, toPlanCard } from "./types";

export default function DashboardUserSubscriptionsModule() {
  const offersQ = useGetSubscriptionOffersQuery({});
  const mySubQ = useGetMyUserSubscriptionQuery();

  const plans = (offersQ.data?.data?.data ?? []).map(toPlanCard);
  const activePlanId =
    mySubQ.data?.data?.find((s) => s.status === "ACTIVE")?.subscriptionOfferId ?? null;

  // POST /usersubscriptions/:offerId needs a paymentId, and no payment flow exists yet
  // (PRD open question). Subscribing stays a labelled preview action until then.
  const handleSubscribe = (plan: PlanCardItem) => {
    toast.info(`Checkout for "${plan.name}" is not set up yet. No payment was taken.`);
  };

  const renderPlans = () => {
    if (offersQ.isLoading) return <QueryLoading label="Loading plans..." />;
    if (offersQ.isError) {
      return <QueryError title="Could not load plans" error={offersQ.error} onRetry={offersQ.refetch} />;
    }
    if (plans.length === 0) return <QueryEmpty message="No subscription plans are available yet." />;
    return (
      <SubscriptionPlanCards packages={plans} activePlanId={activePlanId} onSubscribe={handleSubscribe} />
    );
  };

  return (
    <div className="space-y-6 py-4 pb-10">
      {/* Header */}
      <SubscriptionsHeader />

      {mySubQ.isError && (
        <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          Your current plan could not be loaded.{" "}
          <button type="button" onClick={() => mySubQ.refetch()} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </p>
      )}

      {/* Subscription Cards Grid */}
      {renderPlans()}

      {/* Benefits Footer */}
      <SubscriptionGuaranteeFooter />
    </div>
  );
}
