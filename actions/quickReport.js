"use server";

import { db } from "@/lib/prisma";
import formatCurrency from "@/lib/formatCurrency";
import { checkUser } from "@/lib/checkUser";
import { sendEmail } from "./send-email";
import EmailTemplate from "@/emails/template";

// Lightweight quick report: totals and top category — minimal work and tokens
export async function generateQuickReport(userId) {
  if (!userId) return { error: "Unauthorized" };

  // Fetch totals for last 30 days
  const now = new Date();
  const start = new Date();
  start.setDate(now.getDate() - 30);

  const transactions = await db.transaction.findMany({
    where: {
      userId,
      date: {
        gte: start,
        lte: now,
      },
    },
    select: {
      amount: true,
      type: true,
      category: true,
    },
  });

  const totals = transactions.reduce(
    (acc, t) => {
      const amt = Number(t.amount);
      if (t.type === "EXPENSE") acc.expenses += amt;
      else acc.income += amt;

      acc.byCategory[t.category] = (acc.byCategory[t.category] || 0) + amt;
      return acc;
    },
    { income: 0, expenses: 0, byCategory: {} }
  );

  // Find top expense category
  let topCategory = null;
  let topAmount = 0;
  for (const [cat, amt] of Object.entries(totals.byCategory)) {
    if (amt > topAmount) {
      topAmount = amt;
      topCategory = cat;
    }
  }

  return {
    period: "Last 30 days",
    totalIncome: formatCurrency(totals.income),
    totalExpenses: formatCurrency(totals.expenses),
    net: formatCurrency(totals.income - totals.expenses),
    topCategory: topCategory ? `${topCategory} (${formatCurrency(topAmount)})` : "-",
    // Raw values helpful for emails or further processing
    _raw: {
      income: totals.income,
      expenses: totals.expenses,
      net: totals.income - totals.expenses,
      byCategory: totals.byCategory,
      topCategory: topCategory,
      topAmount: topAmount,
    },
  };
}

// Generate quick report for the current user and email it to their account email
export async function generateQuickReportAndEmail() {
  const user = await checkUser();
  if (!user) return { error: "Unauthorized" };

  const report = await generateQuickReport(user.id);

  // Prepare data for email template (monthly-report shape)
  const emailData = {
    month: report.period,
    stats: {
      totalIncome: report._raw.income,
      totalExpenses: report._raw.expenses,
      byCategory: report._raw.byCategory,
    },
    insights: [
      `Top category: ${report._raw.topCategory || "-"} (${report._raw.topAmount ? formatCurrency(report._raw.topAmount) : "-"})`,
    ],
  };

  // Send email (server action)
  let emailResult = { success: false };
  try {
    emailResult = await sendEmail({
      to: user.email,
      subject: "Your Quick Financial Report",
      react: EmailTemplate({ userName: user.name || "", type: "monthly-report", data: emailData }),
    });
  } catch (error) {
    console.error("Failed to send quick report email:", error);
    emailResult = { success: false, error: String(error) };
  }

  // Log user and email result for debugging delivery issues
  try {
    console.log("QuickReport: emailed report", { userEmail: user.email, emailResult });
  } catch (e) {
    console.error("QuickReport: failed logging email result", e);
  }

  return { report, emailResult };
}
