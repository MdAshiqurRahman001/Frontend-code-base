import { User, UserRole } from "@/types";
import { formatDate } from "@/utils/dateUtils";

/** One row of the user directory, built from a server `User`. */
export interface UserRow {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  status: "Active" | "Pending" | "Suspended";
  joinedDate: string;
  /** Not returned by GET /users; shown as "—". */
  earnings?: string;
  projectsCount?: number;
}

const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN: "Admin",
  USER: "User",
  MANAGER: "Manager",
  CREATOR: "Creator",
  CLIENT: "Client",
};

export const toUserRow = (u: User): UserRow => ({
  id: u.id,
  name: u.fullName || u.userName || u.email,
  email: u.email,
  avatar: u.profileImage || "",
  role: ROLE_LABEL[u.role] ?? u.role,
  status:
    u.isBlocked || u.status === "BLOCKED" || u.status === "SUSPENDED"
      ? "Suspended"
      : u.isApproved === false || u.status === "PENDING"
        ? "Pending"
        : "Active",
  joinedDate: u.createdAt ? formatDate(u.createdAt) : "—",
});
