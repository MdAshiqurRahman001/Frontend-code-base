"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useDeleteUserMutation,
  useGetUserListQuery,
  useToggleBlockMutation,
} from "@/redux/api/userApi";
import { useDebounce } from "@/hooks/useDebounce";
import { getApiErrorMessage } from "@/utils/apiError";
import { NRTable } from "@/components/ui/core/NRTable";
import Pagination from "@/components/common/Pagination";
import { QueryError, QueryLoading } from "@/components/shared/QueryState";
import { toast } from "sonner";
import UsersHeader from "./UsersHeader";
import UserStatsCards from "./UserStatsCards";
import UserTableFilters, { RoleFilterType } from "./UserTableFilters";
import { getUserColumns } from "./UserTableColumns";
import UserProfileModal from "./UserProfileModal";
import { toUserRow } from "./types";

const PAGE_SIZE = 10;
const ROLE_PARAM: Record<RoleFilterType, string | undefined> = {
  All: undefined,
  Creator: "CREATOR",
  Client: "CLIENT",
};

export default function AdminUsersModule() {
  const router = useRouter();
  // `/dashboard/admin/users?isApproved=false` comes from the admin overview "Pending approvals" link.
  const pendingOnly = useSearchParams().get("isApproved") === "false";

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilterType>("All");
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const searchTerm = useDebounce(search.trim(), 400);

  const listQ = useGetUserListQuery({
    page,
    limit: PAGE_SIZE,
    searchTerm: searchTerm || undefined,
    role: ROLE_PARAM[roleFilter],
    isApproved: pendingOnly ? false : undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const totalQ = useGetUserListQuery({ limit: 1 });
  const creatorsQ = useGetUserListQuery({ limit: 1, role: "CREATOR" });
  const clientsQ = useGetUserListQuery({ limit: 1, role: "CLIENT" });

  const [toggleBlock] = useToggleBlockMutation();
  const [deleteUser] = useDeleteUserMutation();

  const rows = (listQ.data?.data?.data ?? []).map(toUserRow);
  const total = listQ.data?.data?.meta?.total ?? 0;
  const selectedUser = rows.find((u) => u.id === selectedUserId) ?? null;
  const count = (q: typeof totalQ) => q.data?.data?.meta?.total ?? "—";

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await toggleBlock({ id }).unwrap();
      toast.success(res.message || "Account status updated.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not change the account status."));
    }
  };

  const handleDeleteUser = async (id: string) => {
    const user = rows.find((u) => u.id === id);
    if (!confirm(`Delete ${user?.name ?? "this user"}?`)) return;
    try {
      await deleteUser(id).unwrap();
      setSelectedUserId(null);
      toast.success(`User "${user?.name ?? "User"}" deleted.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not delete the user."));
    }
  };

  const columns = getUserColumns({
    onSelectUser: (u) => setSelectedUserId(u.id),
    onToggleStatus: handleToggleStatus,
    onDeleteUser: handleDeleteUser,
  });

  const renderTable = () => {
    if (listQ.isLoading) return <QueryLoading label="Loading users..." className="border-0 shadow-none" />;
    if (listQ.isError) {
      return (
        <QueryError
          title="Could not load users"
          error={listQ.error}
          onRetry={listQ.refetch}
          className="border-0 shadow-none"
        />
      );
    }
    return (
      <>
        <NRTable
          columns={columns}
          data={rows}
          emptyMessage={searchTerm ? "No users match your search." : "No users yet."}
        />
        {total > PAGE_SIZE && (
          <Pagination currentPage={page} totalItem={total} limit={PAGE_SIZE} onPageChange={setPage} />
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full pb-10">
      {/* 1. Header */}
      <UsersHeader />

      {/* 2. Overview Stats (API totals) */}
      <UserStatsCards
        totalAccounts={count(totalQ)}
        verifiedCreators={count(creatorsQ)}
        enterpriseClients={count(clientsQ)}
      />

      {/* 3. Search, Filter Tabs & Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
        {pendingOnly && (
          <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <span>Showing accounts waiting for approval only.</span>
            <button
              type="button"
              onClick={() => router.replace("/dashboard/admin/users")}
              className="font-semibold underline cursor-pointer"
            >
              Show all users
            </button>
          </div>
        )}
        <UserTableFilters
          roleFilter={roleFilter}
          onRoleFilterChange={(role) => {
            setRoleFilter(role);
            setPage(1);
          }}
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />

        {renderTable()}
      </div>

      {/* 4. User Profile Details Modal */}
      <UserProfileModal
        user={selectedUser}
        onClose={() => setSelectedUserId(null)}
        onToggleStatus={handleToggleStatus}
      />
    </div>
  );
}
