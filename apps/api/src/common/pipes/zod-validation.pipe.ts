import { PipeTransform, BadRequestException, ArgumentMetadata } from '@nestjs/common';
import { ZodSchema, ZodError } from 'zod';

/** Validates & narrows request payloads against a Zod schema. */
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodSchema) {}

  transform(value: unknown, _metadata: ArgumentMetadata) {
    try {
      return this.schema.parse(value);
    } catch (err) {
      if (err instanceof ZodError) {
        throw new BadRequestException({
          message: err.errors.map((e) => `${e.path.join('.') || 'body'}: ${e.message}`),
          error: 'ValidationError',
          statusCode: 400,
        });
      }
      throw err;
    }
  }
}
