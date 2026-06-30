import { NextResponse } from "next/server";
import { Resend } from "resend";

function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function buildPlanHtml(data: Record<string, string>) {
  const rows = [
    ["Date", data.date],
    ["Activity", data.finalActivity],
    ["Preferred time", data.time],
    ["Dinner", `${data.dinnerType || ""} - ${data.finalDinner || ""}`],
    ["Dress code", data.dresscode],
    ["Gift category", data.finalGift],
    ["Extra note", data.note || "No extra note"],
    ["Confirmation email", data.email],
  ];

  return `
    <div style="font-family: Arial, sans-serif; background:#fff7fb; padding:28px; color:#4a102a;">
      <div style="max-width:680px; margin:auto; background:white; border-radius:24px; padding:28px; border:1px solid #fbcfe8;">
        <h1 style="margin:0 0 12px; color:#be185d;">Date plan confirmed</h1>
        <p style="font-size:16px; line-height:1.6;">Here is the selected plan:</p>
        <table style="width:100%; border-collapse:collapse; margin-top:18px;">
          ${rows
            .map(
              ([label, value]) => `
                <tr>
                  <td style="width:36%; padding:12px; border-bottom:1px solid #fce7f3; font-weight:700; color:#9d174d;">${escapeHtml(label)}</td>
                  <td style="padding:12px; border-bottom:1px solid #fce7f3;">${escapeHtml(value)}</td>
                </tr>`
            )
            .join("")}
        </table>
        <p style="margin-top:24px; color:#831843;">Have a good date.</p>
      </div>
    </div>
  `;
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const receiverEmail = process.env.RECEIVER_EMAIL || "huahongkhanhcnvn2022.1@gmail.com";
    const senderEmail = process.env.SENDER_EMAIL || "onboarding@resend.dev";
    const apiKey = process.env.RESEND_API_KEY;

    if (!data?.email || typeof data.email !== "string") {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing RESEND_API_KEY. Add it to Vercel Environment Variables or .env.local." },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);
    const html = buildPlanHtml(data);

    const result = await resend.emails.send({
      from: `Plan Our Date <${senderEmail}>`,
      to: [receiverEmail, data.email],
      subject: "Date plan confirmed",
      html,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong while sending the email." },
      { status: 500 }
    );
  }
}
