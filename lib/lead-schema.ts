import { z } from 'zod';
export const leadSchema=z.object({
  reportId:z.string().uuid(),email:z.string().trim().toLowerCase().email().max(254),
  company:z.string().trim().max(120).default(''),role:z.string().trim().max(80).default(''),
  spendBand:z.enum(['','under-100','100-1000','1000-10000','over-10000']).default(''),
  priceAlerts:z.boolean().default(false),requestCall:z.boolean().default(false),
  consent:z.literal(true),website:z.string().max(0).default(''),
}).strict();
export type LeadInput=z.infer<typeof leadSchema>;
