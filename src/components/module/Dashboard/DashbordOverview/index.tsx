"use client";

import { ReactNode, useState } from "react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/features/auth/authSlice";
import { useGetMyProfileQuery } from "@/redux/api/authApi";
import {
  useGetDashboardOverviewQuery,
  useGetRevenueAnalyticsQuery,
  useGetPlatformFeedQuery,
} from "@/redux/api/analyticsApi";
import { useGetPayoutsQuery } from "@/redux/api/payoutApi";
import { PayoutRequest } from "@/types";
import { toList } from "@/utils/apiList";
import {
  DEMO_ACTIVITY_FEED,
  DEMO_OVERVIEW_METRICS,
  DEMO_PAYOUTS,
  DEMO_REVENUE_SERIES,
} from "@/constants/demoData";
import {
  DemoPreviewBanner,
  QueryEmpty,
  QueryError,
  QueryLoading,
} from "@/components/shared/QueryState";
import WelcomeBanner from "./WelcomeBanner";
import QuickAccessModules from "./QuickAccessModules";
import MetricCards, { MetricItem } from "./MetricCards";
import RevenueChart from "./RevenueChart";
import UserActivity from "./UserActivity";
import PendingPayouts from "./PendingPayouts";

const toPendingRow = (p: PayoutRequest) => ({
  id: String(p.id),
  creator: {
    name: p.name || "Creator",
    role: p.bankName || "Creator Account",
    initials: (p.name || "CR").slice(0, 2).toUpperCase(),
    avatarBg: "bg-indigo-100",
    avatarText: "text-indigo-600",
  },
  amount: p.amount,
  status: p.status === "Pending" ? "AWAITING REVIEW" : p.status,
});

interface SectionQuery {
  isLoading: boolean;
  isError: boolean;
  error?: unknown;
  refetch: () => unknown;
}

export default function DashboardOverviewModule() {
  const currentUser = useAppSelector(selectCurrentUser);
  const { data: profileData } = useGetMyProfileQuery(undefined);
  const profile = profileData?.data ?? currentUser;

  const overviewQ = useGetDashboardOverviewQuery();
  const revenueQ = useGetRevenueAnalyticsQuery();
  const feedQ = useGetPlatformFeedQuery();
  const payoutsQ = useGetPayoutsQuery();

  // Demo preview is opt-in: the analytics and payout contracts are unconfirmed (System_Design §5).
  const [showDemo, setShowDemo] = useState(false);
  const sectionQueries = [overviewQ, revenueQ, feedQ, payoutsQ];
  const isDemo = showDemo && sectionQueries.some((q) => q.isError);

  /** Loading / error / demo / live rendering shared by every section. */
  const section = (q: SectionQuery, name: string, live: () => ReactNode, demo: () => ReactNode) => {
    if (q.isLoading) return <QueryLoading label={`Loading ${name}...`} className="w-full" />;
    if (q.isError && !showDemo) {
      return (
        <QueryError
          title={`Could not load ${name}`}
          error={q.error}
          onRetry={() => q.refetch()}
          onShowDemo={() => setShowDemo(true)}
          className="w-full"
        />
      );
    }
    return q.isError ? demo() : live();
  };

  const stats = overviewQ.data?.data;
  const liveMetrics: MetricItem[] = [
    { title: "Total Revenue", value: stats?.totalRevenue ?? "—", type: "revenue" },
    { title: "Active Users", value: stats?.activeUsers ?? "—", type: "users" },
    { title: "Active Creators", value: stats?.activeCreators ?? "—", type: "creators" },
    { title: "Pending Applications", value: stats?.pendingApplications ?? "—", type: "applications" },
  ];
  const revenue = revenueQ.data?.data ?? [];
  const activities = feedQ.data?.data ?? [];
  const payouts = toList<PayoutRequest>(payoutsQ.data?.data).slice(0, 3).map(toPendingRow);

  return (
    <div className="flex flex-col gap-8 w-full pb-10">
      {isDemo && (
        <DemoPreviewBanner
          onRetry={() => {
            setShowDemo(false);
            sectionQueries.forEach((q) => q.refetch());
          }}
        />
      )}

      {/* 1. Welcome Banner */}
      <WelcomeBanner fullName={profile?.fullName} />

      {/* 2. Quick Action Cards */}
      <QuickAccessModules />

      {/* 3. Metric Summary Cards */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-base font-bold text-slate-800">Platform Analytics</h2>
          <span className="text-xs font-semibold text-slate-400">Live 30-Day Metrics</span>
        </div>
        {section(
          overviewQ,
          "platform metrics",
          () => <MetricCards metrics={liveMetrics} />,
          () => <MetricCards metrics={DEMO_OVERVIEW_METRICS} />
        )}
      </div>

      {/* 4. Charts and Live Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 flex w-full">
          {section(
            revenueQ,
            "revenue",
            () =>
              revenue.length ? (
                <RevenueChart data={revenue} />
              ) : (
                <QueryEmpty message="No revenue data yet." className="w-full" />
              ),
            () => <RevenueChart data={DEMO_REVENUE_SERIES} />
          )}
        </div>
        <div className="lg:col-span-1 flex w-full">
          {section(
            feedQ,
            "activity",
            () =>
              activities.length ? (
                <UserActivity activities={activities} />
              ) : (
                <QueryEmpty message="No recent activity." className="w-full" />
              ),
            () => <UserActivity activities={DEMO_ACTIVITY_FEED} />
          )}
        </div>
      </div>

      {/* 5. Pending Payouts Review Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="text-base font-bold text-slate-800">Pending Creator Payouts</h2>
          <button
            type="button"
            onClick={() => payoutsQ.refetch()}
            disabled={payoutsQ.isFetching}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            {payoutsQ.isFetching ? "Refreshing..." : "Refresh Queue"}
          </button>
        </div>
        {section(
          payoutsQ,
          "payout requests",
          () =>
            payouts.length ? (
              <PendingPayouts data={payouts} />
            ) : (
              <QueryEmpty message="No payout requests waiting." />
            ),
          () => <PendingPayouts data={DEMO_PAYOUTS.slice(0, 3).map(toPendingRow)} />
        )}
      </div>
    </div>
  );
}
