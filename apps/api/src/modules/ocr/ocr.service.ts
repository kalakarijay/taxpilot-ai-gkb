import { Inject, Injectable } from '@nestjs/common';
import { OCR_ENGINE, type OcrEngineAdapter } from './ocr.interface';
import { NoticeType, defaultReplyDays } from '@taxpilot/shared';

export interface ParsedNotice {
  noticeType: NoticeType;
  noticeNumber?: string;
  din?: string;
  gstin?: string;
  taxPeriod?: string;
  demandAmount?: number;
  officerName?: string;
  legalName?: string;
  issuedDate?: Date;
  dueDate?: Date;
  replyWithinDays?: number;
  sectionsCited: string[];
}

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

@Injectable()
export class OcrService {
  constructor(@Inject(OCR_ENGINE) private readonly engine: OcrEngineAdapter) {}

  extract(buffer: Buffer, mimeType: string) {
    return this.engine.extract(buffer, mimeType);
  }

  /**
   * Heuristic parser: pull structured fields from raw OCR text.
   * Best-effort — the AI SUMMARY pass refines anything missed here.
   */
  parse(text: string): ParsedNotice {
    const upper = text.toUpperCase();

    // ---- Notice type (order matters: DRC-01A before DRC-01) ----
    const typeMap: [RegExp, NoticeType][] = [
      [/ASMT[\s-]?10/, NoticeType.ASMT_10],
      [/GSTR[\s-]?3A/, NoticeType.GSTR_3A],
      [/ADT[\s-]?0?1/, NoticeType.ADT_01],
      [/DRC[\s-]?0?1A/, NoticeType.DRC_01A],
      [/DRC[\s-]?0?1(?![0-9BC])/, NoticeType.DRC_01],
      [/DRC[\s-]?0?3/, NoticeType.DRC_03],
      [/REG[\s-]?17/, NoticeType.REG_17],
      [/RFD[\s-]?0?8/, NoticeType.RFD_08],
      [/CMP[\s-]?0?5/, NoticeType.CMP_05],
      [/PMT[\s-]?0?9/, NoticeType.PMT_09],
      // Fallbacks by statutory phrase when the form number is illegible.
      [/SCRUTINY OF (?:THE )?RETURNS?/, NoticeType.ASMT_10],
      [/SHOW CAUSE NOTICE.*SECTION\s*7[34]/s, NoticeType.DRC_01],
      [/CANCELLATION OF (?:YOUR )?REGISTRATION/, NoticeType.REG_17],
      [/REJECTION OF (?:THE )?REFUND/, NoticeType.RFD_08],
      [/NOTICE TO RETURN DEFAULTER/, NoticeType.GSTR_3A],
    ];
    const noticeType = typeMap.find(([re]) => re.test(upper))?.[1] ?? NoticeType.OTHER;

    // ---- Identifiers ----
    const gstin = text.match(/\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]\b/)?.[0];
    const din = text.match(/\bDIN[\s:.-]*([0-9]{20}|[A-Z0-9]{4}[\s-]?[A-Z0-9]{4}[\s-]?[A-Z0-9]{4}[\s-]?[A-Z0-9]{8})\b/i)?.[1]?.replace(/[\s-]/g, '');
    const noticeNumber =
      text.match(/(?:Reference|Ref\.?|Notice|SCN|Order)\s*(?:No\.?|Number)?\s*[:\-]?\s*([A-Z]{2}[A-Z0-9\/-]{8,})/i)?.[1] ??
      text.match(/\bZ[A-Z][0-9]{13,}\b/)?.[0]; // portal ARN-style reference
    const legalName = text.match(/(?:Legal Name|Name of (?:the )?Taxpayer|M\/s\.?)\s*[:\-]?\s*([A-Z][A-Za-z0-9 &.,()'-]{3,80})/)?.[1]?.trim();

    // ---- Tax period ----
    const taxPeriod =
      text.match(/(?:Tax Period|Period|F\.?Y\.?)\s*[:\-]?\s*([A-Za-z0-9 \/-]+\d{2,4}(?:\s*(?:to|-|–)\s*[A-Za-z0-9 \/-]+\d{2,4})?)/i)?.[1]?.trim() ??
      text.match(/\b(FY\s*20\d{2}-\d{2,4}|20\d{2}-\d{2,4})\b/)?.[1];

    // ---- Amount: take the LARGEST rupee figure (total demand usually dominates) ----
    let demandAmount: number | undefined;
    const amountMatches = [...text.matchAll(/(?:Rs\.?|INR|₹)\s*([\d,]+(?:\.\d+)?)/gi)]
      .map((m) => Number(m[1].replace(/,/g, '')))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (amountMatches.length) demandAmount = Math.max(...amountMatches);

    // ---- Officer ----
    const officerName = text.match(
      /(Superintendent|Assistant Commissioner|Deputy Commissioner|Joint Commissioner|Additional Commissioner|State Tax Officer|Proper Officer)[^\n]*/i,
    )?.[0]?.trim().slice(0, 120);

    // ---- Dates ----
    const issuedDate =
      this.parseDate(text.match(/(?:Date of (?:issue|notice)|Dated?|Date)\s*[:\-]?\s*([0-9]{1,2}[\/.-][0-9]{1,2}[\/.-][0-9]{2,4})/i)?.[1]) ??
      this.parseDate(text.match(/\b([0-9]{1,2}[\/.-][0-9]{1,2}[\/.-]20[0-9]{2})\b/)?.[1]) ??
      this.parseTextDate(text.match(/(?:Dated?|Date)\s*[:\-]?\s*([0-9]{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+[,]?\s+20[0-9]{2})/i)?.[1]);

    // Explicit due date stated in the notice.
    let dueDate =
      this.parseDate(text.match(/(?:on or before|by|latest by|due date|reply by|respond by|appear on)\s*[:\-]?\s*([0-9]{1,2}[\/.-][0-9]{1,2}[\/.-][0-9]{2,4})/i)?.[1]) ??
      this.parseTextDate(text.match(/(?:on or before|by|latest by|due date)\s*[:\-]?\s*([0-9]{1,2}(?:st|nd|rd|th)?\s+[A-Za-z]+[,]?\s+20[0-9]{2})/i)?.[1]);

    // "within N days" window.
    const withinDays = text.match(/within\s+(?:a period of\s+)?(\d{1,3})\s+(?:working\s+)?days/i)?.[1];
    const replyWithinDays = withinDays ? Number(withinDays) : (defaultReplyDays(noticeType) ?? undefined);

    // Compute due date from issue date + window when not explicitly stated.
    if (!dueDate && issuedDate && replyWithinDays) {
      dueDate = new Date(issuedDate.getTime() + replyWithinDays * 864e5);
    }

    // ---- Sections cited ----
    const sectionsCited = [
      ...new Set(
        [...text.matchAll(/[Ss]ection\s+(\d{1,3}[A-Z]?(?:\(\d+\))?)/g)].map((m) => `Section ${m[1]}`),
      ),
    ].slice(0, 12);

    return {
      noticeType, noticeNumber, din, gstin, taxPeriod, demandAmount, officerName,
      legalName, issuedDate, dueDate, replyWithinDays, sectionsCited,
    };
  }

  /** dd/mm/yyyy | dd-mm-yyyy | dd.mm.yy → Date (Indian day-first convention). */
  private parseDate(raw?: string): Date | undefined {
    if (!raw) return undefined;
    const m = raw.match(/^([0-9]{1,2})[\/.-]([0-9]{1,2})[\/.-]([0-9]{2,4})$/);
    if (!m) return undefined;
    const [, d, mo, yRaw] = m;
    const y = yRaw.length === 2 ? 2000 + Number(yRaw) : Number(yRaw);
    const day = Number(d), month = Number(mo) - 1;
    if (day < 1 || day > 31 || month < 0 || month > 11 || y < 2017 || y > 2100) return undefined;
    const date = new Date(Date.UTC(y, month, day));
    return Number.isNaN(date.getTime()) ? undefined : date;
  }

  /** "24th September 2024" / "24 Sep, 2024" → Date. */
  private parseTextDate(raw?: string): Date | undefined {
    if (!raw) return undefined;
    const m = raw.match(/([0-9]{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)[,]?\s+(20[0-9]{2})/);
    if (!m) return undefined;
    const month = MONTHS[m[2].slice(0, 3).toLowerCase()];
    if (month === undefined) return undefined;
    const date = new Date(Date.UTC(Number(m[3]), month, Number(m[1])));
    return Number.isNaN(date.getTime()) ? undefined : date;
  }
}
