import { Injectable } from '@nestjs/common';
import type { OcrEngineAdapter, OcrResult } from './ocr.interface';

/** Returns a representative GST scrutiny-notice text so parsing/AI can be demoed offline. */
@Injectable()
export class StubOcrEngine implements OcrEngineAdapter {
  readonly name = 'stub';
  async extract(): Promise<OcrResult> {
    const text = [
      'FORM GST ASMT-10',
      '[See rule 99(1)]',
      'Reference No: ZA270924001234    Date: 24/09/2024',
      'GSTIN: 27AAACN4321F1Z9    Legal Name: NIMBUS RETAIL PRIVATE LIMITED',
      'Tax Period: April 2023 to March 2024',
      'Notice for intimating discrepancies in the return after scrutiny.',
      'On scrutiny of the returns for the above period, the following discrepancies are noticed:',
      '1. Excess Input Tax Credit availed in GSTR-3B compared to GSTR-2B amounting to Rs. 8,42,000.',
      '2. You are hereby directed to explain the reasons for the aforesaid discrepancies within 30 days.',
      'If no explanation is furnished, proceedings under Section 73/74 of the CGST Act, 2017 shall be initiated.',
      'Superintendent of Central Tax, Range IV',
    ].join('\n');
    return { text, confidence: 0.94, engine: this.name };
  }
}
