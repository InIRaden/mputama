// Supabase Edge Function for sending contact form email notifications
// Deploy with: supabase functions deploy send-contact-email

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

interface ContactNotification {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject: string;
  message: string;
  created_at: string;
}

serve(async (req) => {
  try {
    // Only allow POST
    if (req.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const { record } = (await req.json()) as { record: ContactNotification };

    if (!record) {
      return new Response("Missing record data", { status: 400 });
    }

    // Send email notification using Resend
    if (RESEND_API_KEY) {
      const emailHtml = `
        <h2>Pesan Kontak Baru dari Website MPU</h2>
        <p><strong>Dari:</strong> ${record.name}</p>
        <p><strong>Email:</strong> ${record.email}</p>
        ${record.phone ? `<p><strong>Telepon:</strong> ${record.phone}</p>` : ""}
        ${record.company ? `<p><strong>Perusahaan:</strong> ${record.company}</p>` : ""}
        <p><strong>Subject:</strong> ${record.subject}</p>
        <p><strong>Pesan:</strong></p>
        <p>${record.message.replace(/\n/g, "<br>")}</p>
        <hr>
        <p><small>Diterima: ${new Date(record.created_at).toLocaleString("id-ID")}</small></p>
        <p><small>ID: ${record.id}</small></p>
      `;

      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "MPU Website <noreply@mputama.com>",
          to: ["info@mputama.com"], // Change to your actual email
          subject: `[Website] Pesan Kontak: ${record.subject}`,
          html: emailHtml,
          reply_to: record.email,
        }),
      });

      if (!emailResponse.ok) {
        const error = await emailResponse.text();
        console.error("Resend API error:", error);
        throw new Error(`Failed to send email: ${error}`);
      }

      console.log("Email sent successfully via Resend");
    } else {
      console.log("RESEND_API_KEY not configured, skipping email");
    }

    // Update contact status to 'new' and add internal note
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    await supabase
      .from("contacts")
      .update({
        status: "new",
        internal_note: "Email notification sent",
      })
      .eq("id", record.id);

    return new Response(
      JSON.stringify({ success: true, message: "Contact notification processed" }),
      {
        headers: { "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error processing contact notification:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
