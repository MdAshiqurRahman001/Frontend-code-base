"use client";

import { useState } from "react";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/features/auth/authSlice";
import { useSendSupportMessageMutation } from "@/redux/api/userApi";
import { TicketFormValues } from "@/schema/supportTicket.schema";
import { getApiErrorMessage } from "@/utils/apiError";
import { toast } from "sonner";
import SupportHeader from "./SupportHeader";
import SupportContactCards from "./SupportContactCards";
import FaqAccordion from "./FaqAccordion";
import SupportTicketForm from "./SupportTicketForm";

export default function DashboardSupportModule() {
  const currentUser = useAppSelector(selectCurrentUser);
  const [sendSupportMessage] = useSendSupportMessageMutation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // POST /users/support/message takes { name, email, phone, message } (System_Design §5).
  // Subject and category have no field of their own, so they lead the message text (inferred mapping).
  const handleTicketSubmit = async (data: TicketFormValues) => {
    if (!currentUser?.email) {
      toast.error("Sign in again to contact support.");
      return false;
    }
    try {
      await sendSupportMessage({
        name: currentUser.fullName || currentUser.email,
        email: currentUser.email,
        phone: currentUser.phoneNumber || "",
        message: `[${data.category}] ${data.subject}\n\n${data.message}`,
      }).unwrap();
      toast.success("Message sent. Our team will reach out soon.");
      return true;
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not send your message."));
      return false;
    }
  };

  const handleToggleFaq = (index: number) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  return (
    <div className="flex flex-col gap-8 w-full pb-10">
      {/* 1. Header */}
      <SupportHeader />

      {/* 2. Quick Contact Cards (demo actions) */}
      <SupportContactCards />

      {/* 3. Grid: FAQ Accordion & Ticket Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <FaqAccordion openFaq={openFaq} onToggleFaq={handleToggleFaq} />
        <SupportTicketForm onSubmit={handleTicketSubmit} />
      </div>
    </div>
  );
}
