export function triggerDownload(filename: string, content: string | Blob, mime = "text/plain") {
  const blob = typeof content === "string" ? new Blob([content], { type: mime }) : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapePdfString(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapLines(text: string, maxChars = 90): string[] {
  const out: string[] = [];
  text.split("\n").forEach(para => {
    if (para.length <= maxChars) { out.push(para); return; }
    const words = para.split(" ");
    let line = "";
    words.forEach(w => {
      if ((line + " " + w).trim().length > maxChars) { out.push(line); line = w; }
      else line = line ? line + " " + w : w;
    });
    if (line) out.push(line);
  });
  return out;
}

/** Generates a minimal valid PDF (single page, Helvetica) and triggers download. */
export function generatePDF(title: string, body: string, filename: string) {
  const lines = wrapLines(`${title}\n${"=".repeat(Math.min(title.length, 60))}\n\n${body}`);
  const lineHeight = 14;
  const pageHeight = 792;
  const topMargin = 750;
  const leftMargin = 50;

  let stream = "BT\n/F1 11 Tf\n" + lineHeight + " TL\n" + leftMargin + " " + topMargin + " Td\n";
  lines.forEach((ln, i) => {
    if (i === 0) stream += `(${escapePdfString(ln)}) Tj\n`;
    else stream += `T*\n(${escapePdfString(ln)}) Tj\n`;
  });
  stream += "ET";

  const objects: string[] = [];
  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push("<< /Type /Pages /Count 1 /Kids [3 0 R] >>");
  objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 ${pageHeight}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>`);
  objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach(off => {
    pdf += String(off).padStart(10, "0") + " 00000 n \n";
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  triggerDownload(filename, new Blob([pdf], { type: "application/pdf" }));
}

export function downloadPolicyPDF(title: string, body: string) {
  const safe = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const fullBody = `Issued by: Rudlyn People & Culture\nClassification: Internal\nDocument ID: POL-${Date.now().toString(36).toUpperCase()}\n\n${body}\n\n---\n(c) Rudlyn 2026. All rights reserved.`;
  generatePDF(title, fullBody, `Rudlyn-${safe}.pdf`);
}

export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map(r => r.map(escape).join(",")).join("\n");
  triggerDownload(filename, csv, "text/csv;charset=utf-8");
}

export function downloadJSON(filename: string, data: unknown) {
  triggerDownload(filename, JSON.stringify(data, null, 2), "application/json");
}
