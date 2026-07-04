import { Injectable, Logger } from '@nestjs/common';
import type { OcrEngineAdapter, OcrResult } from './ocr.interface';

/**
 * Real, zero-API-key OCR engine.
 *  - PDFs: extracts the embedded text layer with pdfjs-dist (GST portal notices
 *    are digitally generated PDFs, so this covers the vast majority of uploads).
 *    Lines are reconstructed from glyph Y-coordinates so the downstream regex
 *    parser sees the notice the way it is laid out.
 *  - Images (photos/scans of notices): OCR via tesseract.js (English).
 *  - Scanned/image-only PDFs: the text layer yields little/no text; we return
 *    what we got with low confidence and a hint so the practitioner re-uploads
 *    the portal PDF or page photos. (Rasterising PDFs needs native deps we
 *    deliberately avoid on Render.)
 */
@Injectable()
export class TesseractOcrEngine implements OcrEngineAdapter {
  readonly name = 'tesseract';
  private readonly logger = new Logger('TesseractOcrEngine');

  async extract(buffer: Buffer, mimeType: string): Promise<OcrResult> {
    if (mimeType === 'application/pdf') return this.fromPdf(buffer);
    if (mimeType.startsWith('image/')) return this.fromImage(buffer);
    if (mimeType.startsWith('text/')) {
      return { text: buffer.toString('utf8'), confidence: 1, engine: this.name };
    }
    return {
      text: `Unsupported file type for OCR: ${mimeType}. Upload a PDF or an image of the notice.`,
      confidence: 0,
      engine: this.name,
    };
  }

  private async fromPdf(buffer: Buffer): Promise<OcrResult> {
    try {
      const text = (await this.extractPdfText(buffer)).trim();
      if (text.length >= 80) {
        return { text: this.normalise(text), confidence: 0.98, engine: this.name };
      }
      // Likely a scanned/image-only PDF.
      return {
        text: this.normalise(text) +
          (text.length ? '\n\n' : '') +
          '[OCR NOTE: This PDF has little or no embedded text — it appears to be a scanned image. ' +
          'For accurate analysis, upload the original PDF downloaded from the GST portal, or clear photos (JPG/PNG) of each page.]',
        confidence: text.length ? 0.4 : 0.1,
        engine: this.name,
      };
    } catch (err) {
      this.logger.error(`PDF text extraction failed: ${(err as Error).message}`);
      return {
        text: '[OCR NOTE: Could not read this PDF. It may be corrupted or password-protected. Remove the password (GST portal PDFs are usually unprotected) and re-upload.]',
        confidence: 0,
        engine: this.name,
      };
    }
  }

  private async fromImage(buffer: Buffer): Promise<OcrResult> {
    try {
      const { createWorker } = await import('tesseract.js').catch(() => {
        throw new Error('Install `tesseract.js` to OCR images (OCR_DRIVER=tesseract)');
      });
      const worker = await createWorker('eng');
      try {
        const { data } = await worker.recognize(buffer);
        return {
          text: this.normalise(data.text ?? ''),
          confidence: Math.max(0, Math.min(1, (data.confidence ?? 0) / 100)),
          engine: this.name,
        };
      } finally {
        await worker.terminate();
      }
    } catch (err) {
      this.logger.error(`Image OCR failed: ${(err as Error).message}`);
      return {
        text: '[OCR NOTE: Could not extract text from this image. Upload a sharper, well-lit photo or the PDF from the GST portal.]',
        confidence: 0,
        engine: this.name,
      };
    }
  }

  /** Text-layer extraction via pdfjs-dist, reconstructing lines from Y coords. */
  private async extractPdfText(buffer: Buffer): Promise<string> {
    // pdfjs-dist v4 is ESM-only; the API compiles to CommonJS, where TS would
    // turn `import()` into `require()`. Use a true dynamic import instead.
    const dynamicImport = new Function('m', 'return import(m)') as (m: string) => Promise<any>;
    const pdfjs: any = await dynamicImport('pdfjs-dist/legacy/build/pdf.mjs').catch(() => {
      throw new Error('Install `pdfjs-dist` to extract PDF text (OCR_DRIVER=tesseract)');
    });
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useSystemFonts: true,
      isEvalSupported: false,
    }).promise;
    const pages: string[] = [];
    try {
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const tc = await page.getTextContent();
        // Group items into lines by their Y transform (rounded), keep X order.
        const lines = new Map<number, { x: number; str: string }[]>();
        for (const item of tc.items as any[]) {
          if (typeof item.str !== 'string' || !item.str.trim()) continue;
          const y = Math.round(item.transform[5]);
          // Merge items within 2px vertical tolerance into an existing line.
          let key = y;
          for (const k of lines.keys()) if (Math.abs(k - y) <= 2) { key = k; break; }
          const arr = lines.get(key) ?? [];
          arr.push({ x: item.transform[4], str: item.str });
          lines.set(key, arr);
        }
        const ordered = [...lines.entries()]
          .sort((a, b) => b[0] - a[0]) // PDF Y grows upward → top lines first
          .map(([, items]) => items.sort((a, b) => a.x - b.x).map((it) => it.str).join(' '));
        pages.push(ordered.join('\n'));
      }
    } finally {
      await doc.destroy().catch(() => undefined);
    }
    return pages.join('\n\n');
  }

  /** Collapse OCR noise: repeated blank lines, trailing spaces, stray form feeds. */
  private normalise(text: string): string {
    return text
      .replace(/\f/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
}
