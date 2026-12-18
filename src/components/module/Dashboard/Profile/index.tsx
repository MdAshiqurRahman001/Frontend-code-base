"use client";

import { useState } from "react";
import { useGetMyProfileQuery } from "@/redux/api/authApi";
import { useUpdateProfileMutation, useUploadPhotoMutation } from "@/redux/api/userApi";
import { useChangePasswordMutation } from "@/redux/api/authApi";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { selectCurrentUser, updateUser } from "@/redux/features/auth/authSlice";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/utils/apiError";
import { QueryError, QueryLoading } from "@/components/shared/QueryState";
import ProfileAvatarCard from "./ProfileAvatarCard";
import ProfileTabs from "./ProfileTabs";
import ProfileDetailsForm from "./ProfileDetailsForm";
import ChangePasswordForm from "./ChangePasswordForm";
import { ProfileFormData, PasswordFormData, ProfileTab } from "./types";

export default function DashboardProfileModule() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const { data, isLoading, isError, error, refetch } = useGetMyProfileQuery(undefined);

  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [uploadPhoto, { isLoading: isUploading }] = useUploadPhotoMutation();
  const [changePassword, { isLoading: isChanging }] = useChangePasswordMutation();

  const [activeTab, setActiveTab] = useState<ProfileTab>("profile");

  const profile = data?.data ?? currentUser;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadPhoto(formData).unwrap();
      dispatch(updateUser({ profileImage: res.data }));
      refetch();
      toast.success("Profile photo updated.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not upload the photo."));
    } finally {
      e.target.value = "";
    }
  };

  const handleProfileSubmit = async (formDataValues: ProfileFormData) => {
    try {
      const formData = new FormData();
      formData.append("fullName", formDataValues.fullName);
      formData.append("phoneNumber", formDataValues.phoneNumber);
      const res = await updateProfile(formData).unwrap();
      dispatch(updateUser(res.data));
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update your profile."));
    }
  };

  const handlePasswordSubmit = async (passwordData: PasswordFormData) => {
    try {
      await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      }).unwrap();
      toast.success("Password changed successfully.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not change your password."));
    }
  };

  if (isLoading && !profile) return <QueryLoading label="Loading your profile..." />;
  if (isError && !profile) {
    return <QueryError title="Could not load your profile" error={error} onRetry={refetch} />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4 pb-10">
      <h1 className="text-xl font-bold text-gray-900">My Profile</h1>

      {isError && (
        <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          Showing your saved details: the latest profile could not be loaded.{" "}
          <button type="button" onClick={() => refetch()} className="font-semibold underline cursor-pointer">
            Retry
          </button>
        </p>
      )}

      {/* Avatar Section */}
      <ProfileAvatarCard
        profile={profile}
        isUploading={isUploading}
        onPhotoChange={handlePhotoChange}
      />

      {/* Tabs */}
      <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Profile Form */}
      {activeTab === "profile" && (
        <ProfileDetailsForm
          profile={profile}
          isUpdating={isUpdating}
          onSubmit={handleProfileSubmit}
        />
      )}

      {/* Change Password Form */}
      {activeTab === "password" && (
        <ChangePasswordForm
          isChanging={isChanging}
          onSubmit={handlePasswordSubmit}
        />
      )}
    </div>
  );
}
