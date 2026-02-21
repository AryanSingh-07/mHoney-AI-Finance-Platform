"use server";

import { Resend } from "resend";

export async function sendEmail({ to, subject, react }) {
  const resend = new Resend(process.env.RESEND_API_KEY || "");

  // Allow configuring a verified from address via ENV.
  const FROM = process.env.RESEND_FROM || "mHoney <onboarding@resend.dev>";
  // Optional env to allow a single test recipient when using the onboarding resend.dev domain.
  const TEST_RECIPIENT = process.env.RESEND_TEST_RECIPIENT || "";

  // If the from address is still the onboarding resend.dev testing domain, prevent
  // sending to arbitrary recipients — Resend enforces this and will reject the request.
  if (FROM.includes("resend.dev")) {
    if (!TEST_RECIPIENT) {
      const err = "Resend testing domain in use. To send to other recipients verify a domain in Resend and set RESEND_FROM; or set RESEND_TEST_RECIPIENT to allow one test recipient.";
      console.warn(err, { to, FROM });
      return { success: false, error: err };
    }

    if (TEST_RECIPIENT && to !== TEST_RECIPIENT) {
      const err = `Resend testing domain can only send to the account owner/test recipient (${TEST_RECIPIENT}). Recipient ${to} not allowed.`;
      console.warn(err, { to, FROM, TEST_RECIPIENT });
      return { success: false, error: err };
    }
  }

  try {
    const data = await resend.emails.send({
      from: FROM,
      to,
      subject,
      react,
    });

    console.log("Resend: email sent", { to, subject, id: data?.id, status: data });

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error: String(error) };
  }
}
