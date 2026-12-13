"use client";

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { renderTypedSignature } from "@/components/signature-pad";
import { formatDate, formatStamp, money } from "./logic";
import { STUDIO } from "./seed";
import type { Client, Project } from "./types";

const INK = rgb(0.07, 0.07, 0.08);
const MUTE = rgb(0.37, 0.37, 0.4);
const LINE = rgb(0.85, 0.85, 0.87);

/** Standard PDF fonts only cover Latin-1, so swap the rupee sign and drop anything else they cannot draw. */
const safe = (s: string) => s.replace(/₹/g, "INR ").replace(/[^\x20-\x7E\xA0-\xFF–—‘’“”•…]/g, "");

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const out: string[] = [];
  for (const para of safe(text).split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > width && line) {
        out.push(line);
        line = word;
      } else line = next;
    }
    out.push(line);
  }
  return out;
}

class Writer {
  page!: PDFPage;
  y = 0;
  constructor(public doc: PDFDocument, public reg: PDFFont, public bold: PDFFont) {
    this.newPage();
  }
  newPage() {
    this.page = this.doc.addPage([595, 842]);
    this.y = 790;
  }
  need(h: number) {
    if (this.y - h < 60) this.newPage();
  }
  text(s: string, { size = 10, font = this.reg, color = INK, gap = 4, x = 56, width = 483 } = {}) {
    for (const line of wrap(s, font, size, width)) {
      this.need(size + gap);
      this.page.drawText(line, { x, y: this.y - size, size, font, color });
      this.y -= size + gap;
    }
  }
  rule(space = 12) {
    this.need(space * 2);
    this.y -= space;
    this.page.drawLine({ start: { x: 56, y: this.y }, end: { x: 539, y: this.y }, thickness: 0.6, color: LINE });
    this.y -= space;
  }
  caps(left: string, right?: string) {
    const size = 7.5;
    this.page.drawText(safe(left).toUpperCase(), { x: 56, y: this.y - size, size, font: this.reg, color: MUTE });
    if (right) {
      const r = safe(right).toUpperCase();
      this.page.drawText(r, { x: 539 - this.reg.widthOfTextAtSize(r, size), y: this.y - size, size, font: this.reg, color: MUTE });
    }
    this.y -= size + 6;
  }
}

async function pngBytes(dataUrl: string) {
  return new Uint8Array(await (await fetch(dataUrl)).arrayBuffer());
}

/**
 * Builds the contract PDF. For an uploaded contract it is the studio's own file; for a generated one it is laid out here.
 * When signed, a signature certificate page is added with the signer, method, time and document fingerprint.
 */
export async function contractPdf(p: Project, c: Client): Promise<Uint8Array> {
  const k = p.contract;
  const doc = k.source === "upload" && k.file ? await PDFDocument.load(await (await fetch(k.file.url)).arrayBuffer()) : await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  doc.setTitle(`${p.title} agreement - ${c.company}`);
  doc.setAuthor(STUDIO.name);
  doc.setCreator("AfterYes");

  const sig = k.signature;
  const clientSig = sig ? await doc.embedPng(await pngBytes(sig.image || (await renderTypedSignature(sig.name)))) : null;
  const studioSig = await doc.embedPng(await pngBytes(await renderTypedSignature(STUDIO.owner)));

  const w = new Writer(doc, reg, bold);
  if (k.source !== "upload") {
    w.caps("Client contract", STUDIO.name);
    w.y -= 70;
    w.text("AGREEMENT", { size: 46, font: bold, gap: 10 });
    w.y -= 8;
    w.text(`Between ${STUDIO.name} (the Studio) and ${c.company} (the Client), for ${p.title.toLowerCase()}, from ${formatDate(p.startDate)} to ${formatDate(p.launchDate)}.`, { size: 10.5, color: MUTE });
    k.clauses.forEach((cl, i) => {
      w.rule(10);
      w.text(`${String(i + 1).padStart(2, "0")}   ${cl.title}`, { size: 10.5, font: bold, gap: 6 });
      w.text(cl.body, { color: MUTE });
    });
    w.rule(10);
    w.text(`${String(k.clauses.length + 1).padStart(2, "0")}   Fees and payment`, { size: 10.5, font: bold, gap: 6 });
    w.text(`${money(p.total)} in total, paid in ${p.invoices.length} parts within 7 days of each invoice:`, { color: MUTE });
    for (const i of p.invoices) w.text(`•  ${i.label}: ${money(i.amount)}`, { color: MUTE });
    w.rule(14);
    w.need(130);
    const top = w.y;
    w.caps(`For ${STUDIO.name}`);
    w.page.drawImage(studioSig, { x: 50, y: top - 82, width: 190, height: 50 });
    w.page.drawText(safe(`${STUDIO.owner}, ${formatDate(p.contract.sentAt ?? p.startDate)}`), { x: 56, y: top - 100, size: 9, font: reg, color: MUTE });
    const right = 310;
    w.page.drawText(safe(`FOR ${c.company}`.toUpperCase()), { x: right, y: top - 7.5, size: 7.5, font: reg, color: MUTE });
    if (sig && clientSig) {
      w.page.drawImage(clientSig, { x: right - 6, y: top - 82, width: 190, height: 50 });
      w.page.drawText(safe(`${sig.name}, ${formatDate(sig.at.slice(0, 10))}`), { x: right, y: top - 100, size: 9, font: reg, color: MUTE });
    } else {
      w.page.drawLine({ start: { x: right, y: top - 80 }, end: { x: 539, y: top - 80 }, thickness: 0.6, color: LINE });
      w.page.drawText("Awaiting signature", { x: right, y: top - 100, size: 9, font: reg, color: MUTE });
    }
    w.y = top - 120;
  }

  if (sig && clientSig) {
    w.newPage();
    w.caps("Signature certificate", "AfterYes");
    w.y -= 50;
    w.text("SIGNED", { size: 46, font: bold, gap: 10 });
    w.y -= 4;
    w.text(`This page records the electronic signature on "${p.title}" between ${STUDIO.name} and ${c.company}.`, { size: 10.5, color: MUTE });
    w.rule(14);
    const rows: [string, string][] = [
      ["Document", k.source === "upload" ? k.file?.name ?? "Uploaded contract" : `${p.title} agreement (${k.source === "ai" ? "drafted with AI" : "studio template"})`],
      ["Signed by", `${sig.name}, ${c.company}`],
      ["Email on account", c.email],
      ["Method", sig.method === "drawn" ? "Drawn signature" : "Typed signature"],
      ["Signed at", formatStamp(sig.at)],
      ["Document fingerprint (SHA-256)", sig.hash],
      ["Sent by", `${STUDIO.owner}, ${STUDIO.name}`],
    ];
    for (const [l, v] of rows) {
      w.caps(l);
      w.text(v, { size: 10.5, gap: 12 });
    }
    w.need(90);
    w.caps("Signature");
    w.page.drawImage(clientSig, { x: 50, y: w.y - 70, width: 240, height: 64 });
    w.y -= 86;
    w.rule(10);
    w.text("The fingerprint is calculated from the exact contract the client saw. Any later change to the contract produces a different fingerprint.", { size: 8.5, color: MUTE });
  } else if (k.source === "upload") {
    doc.removePage(doc.getPageCount() - 1);
  }
  return doc.save();
}
