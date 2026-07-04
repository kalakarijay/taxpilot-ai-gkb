import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OCR_ENGINE } from './ocr.interface';
import { StubOcrEngine } from './stub-ocr.engine';
import { TesseractOcrEngine } from './tesseract-ocr.engine';
import { OcrService } from './ocr.service';

// Engine selected by OCR_DRIVER:
//   tesseract (default) — real extraction: pdf-parse text layer + tesseract.js for images
//   stub                — canned demo text (offline demos only)
// Google Vision / AWS Textract can be added behind the same OcrEngineAdapter contract.
@Global()
@Module({
  providers: [
    StubOcrEngine,
    TesseractOcrEngine,
    {
      provide: OCR_ENGINE,
      inject: [ConfigService, StubOcrEngine, TesseractOcrEngine],
      useFactory: (c: ConfigService, stub: StubOcrEngine, tesseract: TesseractOcrEngine) => {
        switch (c.get('drivers.ocr')) {
          case 'stub': return stub;
          default: return tesseract;
        }
      },
    },
    OcrService,
  ],
  exports: [OcrService],
})
export class OcrModule {}
