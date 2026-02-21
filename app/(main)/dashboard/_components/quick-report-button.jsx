"use client";

import { Button } from "@/components/ui/button";
import useFetch from "@/hooks/use-fetch";
import { generateQuickReportAndEmail as generateQuickReport } from "@/actions/quickReport";

export default function QuickReportButton() {
  const { loading, fn, data } = useFetch(generateQuickReport);

  const handleClick = async () => {
    // client will call server action; server action expects userId from auth inside action
    fn();
  };

  return (
    <div>
      <Button onClick={handleClick} disabled={loading}>
        {loading ? "Generating..." : "Quick Report"}
      </Button>
      {data && (
        <div className="mt-2 text-sm text-muted-foreground">
          {/* handle both shapes: legacy (report) and new ({report, emailResult}) */}
          {data.report ? (
            <>
              <div>Period: {data.report.period}</div>
              <div>Income: {data.report.totalIncome}</div>
              <div>Expenses: {data.report.totalExpenses}</div>
              <div>Net: {data.report.net}</div>
              <div>Top Category: {data.report.topCategory}</div>
            </>
          ) : (
            <>
              <div>Period: {data.period}</div>
              <div>Income: {data.totalIncome}</div>
              <div>Expenses: {data.totalExpenses}</div>
              <div>Net: {data.net}</div>
              <div>Top Category: {data.topCategory}</div>
            </>
          )}

          {/* email status */}
          {data.emailResult ? (
            data.emailResult.success ? (
              <div className="mt-2 text-green-500">Email sent to your account.</div>
            ) : (
              <div className="mt-2 text-red-500">Email failed: {String(data.emailResult.error || data.emailResult)}</div>
            )
          ) : null}
        </div>
      )}
    </div>
  );
}
