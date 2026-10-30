import { z } from 'zod'

export const leadStatuses = ['new', 'contacted', 'qualified', 'closed'] as const
const short = z.string().trim().max(300).optional().default('')
export const leadSchema = z.object({
  kind: z.enum(['enquiry', 'newsletter', 'career']).default('enquiry'),
  name: z.string().trim().max(120).optional().default(''),
  email: z.string().trim().email('Enter a valid email address.').max(254).transform(value => value.toLowerCase()),
  phone: z.string().trim().max(40).optional().default(''),
  company: short, city: short, service: short, subject: short, budget: short, timeline: short, projectType: short, technology: short,
  message: z.string().trim().max(5000).optional().default(''),
  sourceRoute: z.string().trim().max(500).regex(/^\/(?!\/)[^?#\\\x00-\x1f]*$/, 'Invalid source route.'),
  sourceTitle: z.string().trim().max(1000).optional().default(''),
  website: z.string().max(200).optional().default(''),
}).superRefine((value, ctx) => {
  if (value.kind !== 'newsletter' && value.name.length < 2) ctx.addIssue({ code: 'custom', path: ['name'], message: 'Enter your full name.' })
})

export type Lead = {
  _id: string; kind: string; name: string; email: string; phone: string; company: string; city?: string;
  service: string; subject: string; budget: string; timeline: string; projectType: string; technology: string;
  message: string; sourceRoute: string; sourceTitle: string; status: typeof leadStatuses[number];
  notes: string; createdAt: string; updatedAt: string;
}
