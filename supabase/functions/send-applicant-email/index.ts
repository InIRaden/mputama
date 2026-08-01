// Supabase Edge Function for sending job application email notifications
// Deploy with: supabase functions deploy send-applicant-email

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

interface ApplicantNotification {
  id: string;
  job_id: string;
  full_name: string;
  email: string;
  phone?: string;
  linkedin_url?: string;
  years_experience?: number;
  cover_letter?: string;
  cv_url?: string;
  created_at: string;
}

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const { record } = (await req.json()) as { record: ApplicantNotification };

    if (!record) {
      return new Response("Missing record data", { status: 400 });
    }

    // Get job details
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: job } = await supabase
      .from("jobs")
      .select("title, department")
      .eq("id", record.job_id)
      .single();

    // Send email notification using Resend
    if (RESEND_API_KEY) {
      const emailHtml = `
        <h2>Lamaran Pekerjaan Baru</h2>
        <p><strong>Posisi:</strong> ${job?.title ?? "Unknown"}</p>
        <p><strong>Departemen:</strong> ${job?.department ?? "General"}</p>
        <hr>
        <h3>Data Pelamar</h3>
        <p><strong>Nama:</strong> ${record.full_name}</p>
        <p><strong>Email:</strong> ${record.email}</p>
        ${record.phone ? `<p><strong>Telepon:</strong> ${record.phone}</p>` : ""}
        ${record.linkedin_url ? `<p><strong>LinkedIn:</strong> <a href="${record.linkedin_url}">${record.linkedin_url}</a></p>` : ""}
        ${record.years_experience ? `<p><strong>Pengalaman:</strong> ${record.years_experience} tahun</p>` : ""}
        ${record.cv_url ? `<p><strong>CV:</strong> <a href="${record.cv_url}">Download CV</a></p>` : ""}
        ${record.cover_letter ? `<p><strong>Cover Letter:</strong></p><p>${record.cover_letter.replace(/\n/g, "<br>")}</p>` : ""}
        <hr>
        <p><small>Diterima: ${new Date(record.created_at).toLocaleString("id-ID")}</small></p>
        <p><small>ID Pelamar: ${record.id}</small></p>
        <p><a href="${SUPABASE_URL.replace(".supabase.co", "")}/admin/applicants/${record.id}">Lihat di Admin Panel</a></p>
      `;

      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "MPU Careers <careers@mputama.com>",
          to: ["hr@mputama.com"], // Change to your actual HR email
          subject: `[Careers] Lamaran Baru: ${job?.title ?? "Unknown Position"}`,
          html: emailHtml,
          reply_to: record.email,
        }),
      });

      if (!emailResponse.ok) {
        const error = await emailResponse.text();
        console.error("Resend API error:", error);
        throw new Error(`Failed to send email: ${error}`);
      }

      console.log("Applicant notification email sent successfully");

      // Send confirmation email to applicant
      const confirmationHtml = `
        <h2>Terima kasih atas lamaran Anda</h2>
        <p>Halo ${record.full_name},</p>
        <p>Kami telah menerima lamaran Anda untuk posisi <strong>${job?.title ?? "Unknown"}</strong>.</p>
        <p>Tim HR kami akan meninjau aplikasi Anda dan menghubungi Anda jika profil Anda sesuai dengan kebutuhan kami.</p>
        <p>Terima kasih atas minat Anda bergabung dengan PT Mahesa Pilar Utama.</p>
        <br>
        <p>Salam,<br>Tim HR MPU</p>
      `;

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "MPU Careers <careers@mputama.com>",
          to: [record.email],
          subject: "Lamaran Anda telah diterima - PT Mahesa Pilar Utama",
          html: confirmationHtml,
        }),
      });

      console.log("Confirmation email sent to applicant");
    } else {
      console.log("RESEND_API_KEY not configured, skipping email");
    }

    return new Response(
      JSON.stringify({ success: true, message: "Applicant notification processed" }),
      {
        headers: { "Content-Type": "application/json" },
        status: 200,
      },
    );
  } catch (error) {
    console.error("Error processing applicant notification:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
