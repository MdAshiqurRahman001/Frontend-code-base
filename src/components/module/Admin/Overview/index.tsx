"use client";

import { useGetUserListQuery } from "@/redux/api/userApi";
import { useGetUserSubscriptionsQuery } from "@/redux/api/subscriptionApi";
import { useGetAllNotificationsQuery } from "@/redux/api/notificationApi";
import { QueryError } from "@/components/shared/QueryState";
import AdminHeaderBanner from "./AdminHeaderBanner";
import AdminStatsGrid from "./AdminStatsGrid";
import RecentUsersList from "./RecentUsersList";
import QuickActions from "./QuickActions";

export default function AdminOverviewModule() {
  const usersQ = useGetUserListQuery({ limit: 1 });
  const pendingQ = useGetUserListQuery({ isApproved: false, limit: 1 });
  const subsQ = useGetUserSubscriptionsQuery({ status: "ACTIVE", limit: 1 });
  const recentQ = useGetUserListQuery({ limit: 5, sortBy: "createdAt", sortOrder: "desc" });
  const notiQ = useGetAllNotificationsQuery({ limit: 1 });
  const userData = usersQ.data;
  const pendingData = pendingQ.data;
  const subData = subsQ.data;
  const recentUsersData = recentQ.data;
  const isUsersLoading = recentQ.isLoading;
  const notiData = notiQ.data;

  const countQueries = [usersQ, pendingQ, subsQ, notiQ];
  const countError = countQueries.find((q) => q.isError)?.error;
  const hasCountError = countQueries.some((q) => q.isError);

  const totalUsers = userData?.data?.meta?.total ?? 0;
  const pendingApprovals = pendingData?.data?.meta?.total ?? 0;
  const activeSubscriptions = subData?.data?.meta?.total ?? 0;
  const totalNotifications = notiData?.data?.meta?.total ?? 0;
  const recentUsers = recentUsersData?.data?.data ?? [];

  return (
    <div className="space-y-6 py-4">
      {/* Header Banner */}
      <AdminHeaderBanner />

      {/* Stats Grid */}
      {hasCountError ? (
        <QueryError
          title="Could not load the admin counts"
          error={countError}
          onRetry={() => countQueries.forEach((q) => q.isError && q.refetch())}
        />
      ) : (
        <AdminStatsGrid
          totalUsers={totalUsers}
          pendingApprovals={pendingApprovals}
          activeSubscriptions={activeSubscriptions}
          totalNotifications={totalNotifications}
        />
      )}

      {/* Main Grid: Recent Registrations & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {recentQ.isError ? (
          <QueryError title="Could not load recent users" error={recentQ.error} onRetry={recentQ.refetch} />
        ) : (
          <RecentUsersList recentUsers={recentUsers} isLoading={isUsersLoading} />
        )}
        <QuickActions />
      </div>
    </div>
  );
}
