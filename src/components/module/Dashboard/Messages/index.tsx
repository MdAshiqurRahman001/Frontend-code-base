"use client";

import { useState } from "react";
import { DEMO_CHAT_CONTACTS } from "@/constants/demoData";
import { useGetConversationsQuery, useSendMessageMutation } from "@/redux/api/chatApi";
import { ChatContact, ChatMessage } from "@/types";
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
import MessagesHeader from "./MessagesHeader";
import ChatSidebar from "./ChatSidebar";
import ChatActiveHeader from "./ChatActiveHeader";
import ChatMessageList from "./ChatMessageList";
import ChatMessageInput from "./ChatMessageInput";

export default function DashboardMessagesModule() {
  const { data, isLoading, isError, error, refetch } = useGetConversationsQuery();
  const [sendMessageApi, { isLoading: isSending }] = useSendMessageMutation();

  const [showDemo, setShowDemo] = useState(false);
  const [demoContacts, setDemoContacts] = useState<ChatContact[]>(DEMO_CHAT_CONTACTS);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");

  const isDemo = isError && showDemo;
  const contacts = isDemo ? demoContacts : toList<ChatContact>(data?.data);
  const activeContact = contacts.find((c) => c.id === selectedContactId) ?? contacts[0];

  const handleSendMessage = async () => {
    const text = inputText.trim();
    if (!text || !activeContact || isSending) return;

    if (isDemo) {
      const newMsg: ChatMessage = {
        id: `msg_${Date.now()}`,
        senderId: "me",
        senderName: "You",
        senderAvatar: "",
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isMe: true,
      };
      setDemoContacts((prev) =>
        prev.map((c) =>
          c.id !== activeContact.id
            ? c
            : { ...c, messages: [...c.messages, newMsg], lastMessage: text, lastMessageTime: newMsg.timestamp }
        )
      );
      setInputText("");
      toast.info(DEMO_NOT_SAVED);
      return;
    }

    try {
      // The conversation list refetches through the "Chat" tag after a successful send.
      await sendMessageApi({ receiverId: activeContact.id, text }).unwrap();
      setInputText("");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Message not sent. Try again."));
    }
  };

  const renderChat = () => {
    if (isLoading) return <QueryLoading label="Loading conversations..." className="border-0 shadow-none md:col-span-12" />;
    if (isError && !showDemo) {
      return (
        <QueryError
          title="Could not load conversations"
          error={error}
          onRetry={refetch}
          onShowDemo={() => setShowDemo(true)}
          className="border-0 shadow-none md:col-span-12"
        />
      );
    }
    if (!activeContact) {
      return <QueryEmpty message="No conversations yet." className="border-0 shadow-none md:col-span-12" />;
    }
    return (
      <>
        {/* Left Contact Sidebar */}
        <ChatSidebar
          contacts={contacts}
          selectedContactId={activeContact.id}
          onSelectContact={setSelectedContactId}
        />

        {/* Right Chat Window */}
        <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-between bg-slate-50/30">
          <ChatActiveHeader contact={activeContact} />
          <ChatMessageList messages={activeContact.messages ?? []} />
          <ChatMessageInput
            inputText={inputText}
            onInputChange={setInputText}
            onSendMessage={handleSendMessage}
          />
        </div>
      </>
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

      {/* Header */}
      <MessagesHeader />

      {/* Main Chat Box */}
      <div className="grid grid-cols-1 md:grid-cols-12 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden min-h-[600px]">
        {renderChat()}
      </div>
    </div>
  );
}
