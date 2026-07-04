export interface OcrResult { text: string; confidence: number; engine: string; }
export interface OcrEngineAdapter {
  readonly name: string;
  extract(buffer: Buffer, mimeType: string): Promise<OcrResult>;
}
export const OCR_ENGINE = Symbol('OCR_ENGINE');
