import type { Database } from "@/integrations/supabase/types";

export type ApplicantStage = Database["public"]["Enums"]["applicant_stage"];

export type StageHistoryEntry = {
  stage: string;
  changed_at: string;
  changed_by?: string;
  note?: string;
};

export type ExportableApplicant = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  linkedin_url: string | null;
  years_experience: number | null;
  stage: ApplicantStage;
  rating: number | null;
  cover_letter: string | null;
  notes: string | null;
  cv_url: string | null;
  documents: Record<string, string> | null;
  stage_history: StageHistoryEntry[];
  created_at: string;
  updated_at: string;
  job_title: string;
  job_department: string;
};

export const STAGE_LABELS: Record<ApplicantStage, string> = {
  new: "Baru",
  screening: "Screening",
  interview: "Interview",
  offer: "Penawaran",
  hired: "Diterima",
  rejected: "Ditolak",
};

function formatDateId(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function escapeCsv(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function dateStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

function toFlatRows(applicants: ExportableApplicant[]) {
  return applicants.map((a, idx) => {
    const docKeys = a.documents
      ? Object.entries(a.documents)
          .filter(([, v]) => Boolean(v))
          .map(([k]) => k.replaceAll("_", " ").toUpperCase())
          .join(", ")
      : a.cv_url
        ? "CV"
        : "-";

    const historyText =
      a.stage_history.length > 0
        ? a.stage_history
            .map(
              (h) =>
                `${STAGE_LABELS[h.stage as ApplicantStage] || h.stage} (${formatDateId(h.changed_at)})`,
            )
            .join(" -> ")
        : STAGE_LABELS[a.stage];

    return {
      no: idx + 1,
      nama: a.full_name,
      email: a.email,
      telepon: a.phone || "-",
      lowongan: a.job_title || "Umum",
      departemen: a.job_department || "-",
      tahap: STAGE_LABELS[a.stage] || a.stage,
      rating: a.rating ? `${a.rating}/5` : "-",
      pengalaman: a.years_experience != null ? `${a.years_experience} tahun` : "-",
      linkedin: a.linkedin_url || "-",
      dokumen: docKeys,
      catatan: a.notes || "-",
      riwayat_tahap: historyText,
      tanggal_melamar: formatDateId(a.created_at),
    };
  });
}

const HEADERS: Array<{
  key: keyof ReturnType<typeof toFlatRows>[number];
  label: string;
  width: number;
}> = [
  { key: "no", label: "No", width: 40 },
  { key: "nama", label: "Nama Lengkap", width: 160 },
  { key: "email", label: "Email", width: 180 },
  { key: "telepon", label: "Telepon / WA", width: 120 },
  { key: "lowongan", label: "Posisi Dilamar", width: 160 },
  { key: "departemen", label: "Departemen", width: 120 },
  { key: "tahap", label: "Tahap Seleksi", width: 100 },
  { key: "rating", label: "Rating", width: 70 },
  { key: "pengalaman", label: "Pengalaman", width: 95 },
  { key: "linkedin", label: "LinkedIn", width: 160 },
  { key: "dokumen", label: "Dokumen Terunggah", width: 140 },
  { key: "catatan", label: "Catatan Internal HR", width: 200 },
  { key: "riwayat_tahap", label: "Riwayat Perpindahan Tahap", width: 220 },
  { key: "tanggal_melamar", label: "Tanggal Melamar", width: 130 },
];

export function exportApplicantsCsv(applicants: ExportableApplicant[]) {
  const rows = toFlatRows(applicants);
  const headerLine = HEADERS.map((h) => escapeCsv(h.label)).join(",");
  const bodyLines = rows.map((r) => HEADERS.map((h) => escapeCsv(r[h.key])).join(","));
  const csv = `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}`;
  triggerDownload(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    `data-pelamar-mpu-${dateStamp()}.csv`,
  );
}

export function exportApplicantsExcel(applicants: ExportableApplicant[]) {
  const rows = toFlatRows(applicants);
  const columnsXml = HEADERS.map((h) => `<Column ss:Width="${h.width}"/>`).join("");
  const headerCells = HEADERS.map(
    (h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h.label)}</Data></Cell>`,
  ).join("");
  const bodyRows = rows
    .map((r) => {
      const cells = HEADERS.map((h) => {
        const val = r[h.key];
        const type = h.key === "no" ? "Number" : "String";
        return `<Cell ss:StyleID="Body"><Data ss:Type="${type}">${escapeXml(val)}</Data></Cell>`;
      }).join("");
      return `<Row>${cells}</Row>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Color="#FFFFFF" ss:Size="10"/>
      <Interior ss:Color="#0A2540" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
    <Style ss:ID="Body">
      <Font ss:Size="10"/>
      <Alignment ss:Vertical="Top" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
  </Styles>
  <Worksheet ss:Name="Data Pelamar">
    <Table>
      ${columnsXml}
      <Row ss:Height="26">${headerCells}</Row>
      ${bodyRows}
    </Table>
  </Worksheet>
</Workbook>`;

  triggerDownload(
    new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" }),
    `data-pelamar-mpu-${dateStamp()}.xls`,
  );
}

export function exportApplicantsJson(applicants: ExportableApplicant[]) {
  const payload = {
    exported_at: new Date().toISOString(),
    company: "PT Mahesa Pilar Utama",
    total: applicants.length,
    applicants: applicants.map((a) => ({
      ...a,
      stage_label: STAGE_LABELS[a.stage] || a.stage,
    })),
  };
  triggerDownload(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" }),
    `data-pelamar-mpu-${dateStamp()}.json`,
  );
}

function buildPrintableHtml(applicants: ExportableApplicant[], filterLabel: string): string {
  const rows = toFlatRows(applicants);
  const stageSummary = (Object.keys(STAGE_LABELS) as ApplicantStage[])
    .map((stage) => {
      const count = applicants.filter((a) => a.stage === stage).length;
      return `<div class="stat"><div class="stat-val">${count}</div><div class="stat-lbl">${STAGE_LABELS[stage]}</div></div>`;
    })
    .join("");

  const tableRows = rows
    .map(
      (r) => `
      <tr>
        <td>${r.no}</td>
        <td><strong>${escapeHtml(r.nama)}</strong><br/><span class="muted">${escapeHtml(r.email)}</span><br/><span class="muted">${escapeHtml(r.telepon)}</span></td>
        <td>${escapeHtml(r.lowongan)}<br/><span class="muted">${escapeHtml(r.departemen)}</span></td>
        <td><span class="badge">${escapeHtml(r.tahap)}</span></td>
        <td>${escapeHtml(r.rating)}</td>
        <td>${escapeHtml(r.pengalaman)}</td>
        <td>${escapeHtml(r.dokumen)}</td>
        <td>${escapeHtml(r.catatan)}</td>
        <td>${escapeHtml(r.tanggal_melamar)}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Data Pelamar — PT Mahesa Pilar Utama</title>
  <style>
    @page { size: A4 landscape; margin: 14mm; }
    body { font-family: "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 11px; }
    .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0A2540; padding-bottom: 12px; margin-bottom: 16px; }
    .header h1 { margin: 0; font-size: 18px; color: #0A2540; }
    .header p { margin: 4px 0 0; color: #475569; font-size: 11px; }
    .stats { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
    .stat { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 14px; min-width: 80px; background: #f8fafc; }
    .stat-val { font-size: 16px; font-weight: 700; color: #0A2540; }
    .stat-lbl { font-size: 10px; color: #475569; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th { background: #0A2540; color: #fff; text-align: left; padding: 7px 8px; font-weight: 600; }
    td { border-bottom: 1px solid #e2e8f0; padding: 7px 8px; vertical-align: top; }
    tr:nth-child(even) td { background: #f8fafc; }
    .muted { color: #64748b; font-size: 9.5px; }
    .badge { display: inline-block; padding: 2px 7px; border-radius: 99px; background: #fef3c7; color: #92400e; font-weight: 600; font-size: 9.5px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Laporan Data Pelamar (ATS) — PT Mahesa Pilar Utama</h1>
      <p>Filter: ${escapeHtml(filterLabel)} · Total Pelamar: ${applicants.length}</p>
    </div>
    <p>Dicetak: ${escapeHtml(formatDateId(new Date().toISOString()))}</p>
  </div>
  <div class="stats">${stageSummary}</div>
  <table>
    <thead>
      <tr>
        <th>No</th>
        <th>Kandidat &amp; Kontak</th>
        <th>Posisi Dilamar</th>
        <th>Tahap</th>
        <th>Rating</th>
        <th>Pengalaman</th>
        <th>Dokumen</th>
        <th>Catatan HR</th>
        <th>Tanggal Melamar</th>
      </tr>
    </thead>
    <tbody>${tableRows}</tbody>
  </table>
</body>
</html>`;
}

export function exportApplicantsWord(
  applicants: ExportableApplicant[],
  filterLabel = "Semua Data",
) {
  const html = buildPrintableHtml(applicants, filterLabel);
  triggerDownload(
    new Blob(["\uFEFF", html], { type: "application/msword;charset=utf-8;" }),
    `laporan-pelamar-mpu-${dateStamp()}.doc`,
  );
}

export function exportApplicantsPdfPrint(
  applicants: ExportableApplicant[],
  filterLabel = "Semua Data",
) {
  const html = buildPrintableHtml(applicants, filterLabel);
  const win = window.open("", "_blank");
  if (!win) {
    throw new Error("Pop-up diblokir browser. Izinkan pop-up untuk mencetak / simpan ke PDF.");
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    win.print();
  }, 350);
}
