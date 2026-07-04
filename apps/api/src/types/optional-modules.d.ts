// Optional provider SDKs loaded via dynamic import(). They are not installed by
// default (the stub drivers run without them), so declare them as `any` to keep
// the build green until a real driver is enabled and its package installed.
declare module '@anthropic-ai/sdk';
declare module '@google/generative-ai';
declare module 'openai';
declare module 'razorpay';
declare module 'stripe';
declare module '@aws-sdk/client-s3';
declare module '@aws-sdk/s3-request-presigner';
declare module 'pdfjs-dist/legacy/build/pdf.mjs';
declare module 'tesseract.js';
