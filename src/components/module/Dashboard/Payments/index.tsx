"use client";

import { useState } from "react";
import { DEMO_TRANSACTIONS } from "@/constants/demoData";
import { useGetTransactionsQuery } from "@/redux/api/paymentApi";
import { PaymentTransaction } from "@/types";
import { toList } from "@/utils/apiList";
import {
  DemoPreviewBanner,
  QueryEmpty,
  QueryError,
  QueryLoading,
} from "@/components/shared/QueryState";
import PaymentsHeader from "./PaymentsHeader";
import PaymentMetricsCards from "./PaymentMetricsCards";
import PaymentsTable from "./PaymentsTable";
import PaymentReceiptModal from "./PaymentReceiptModal";

export default function PaymentsModule() {
  const { data, isLoading, isError, error, refetch } = useGetTransactionsQuery();
  const [showDemo, setShowDemo] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<PaymentTransaction | null>(null);

  const isDemo = isError && showDemo;
  const transactions = isDemo ? DEMO_TRANSACTIONS : toList<PaymentTransaction>(data?.data);

  const renderBody = () => {
    if (isLoading) return <QueryLoading label="Loading transactions..." />;
    if (isError && !showDemo) {
      return (
        <QueryError
          title="Could not load transactions"
          error={error}
          onRetry={refetch}
          onShowDemo={() => setShowDemo(true)}
        />
      );
    }
    if (transactions.length === 0) return <QueryEmpty message="No transactions yet." />;
    return <PaymentsTable transactions={transactions} onSelectTxn={setSelectedTxn} />;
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
      <PaymentsHeader />

      {/* 2. Metrics Summary (static sample figures) */}
      <PaymentMetricsCards />

      {/* 3. TanStack Data Table with loading / empty / error states */}
      {renderBody()}

      {/* 4. Receipt Modal */}
      <PaymentReceiptModal transaction={selectedTxn} onClose={() => setSelectedTxn(null)} />
    </div>
  );
}
