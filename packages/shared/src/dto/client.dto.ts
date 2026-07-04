import { z } from 'zod';
import { GSTIN_REGEX, PAN_REGEX } from '../constants';

export const createClientSchema = z.object({
  businessName: z.string().min(2).max(160),
  legalName: z.string().max(200).optional(),
  gstin: z.string().regex(GSTIN_REGEX, 'Invalid GSTIN').optional().or(z.literal('')),
  pan: z.string().regex(PAN_REGEX, 'Invalid PAN').optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().max(20).optional(),
  addressLine1: z.string().max(200).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Invalid pincode').optional().or(z.literal('')),
  managerId: z.string().cuid().optional(),
  notes: z.string().max(2000).optional(),
  tagIds: z.array(z.string().cuid()).optional(),
});
export type CreateClientInput = z.infer<typeof createClientSchema>;
export const updateClientSchema = createClientSchema.partial();
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
