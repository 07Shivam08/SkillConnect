import { z } from 'zod'

/*
 * Form validation rules. They mirror the backend's Bean Validation rules, so users see
 * mistakes immediately instead of after a round trip to the server.
 */

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required'),
})
export type LoginValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name must be at most 100 characters'),
    email: z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address')),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(64, 'Password must be at most 64 characters')
      .regex(/[A-Za-z]/, 'Password must contain a letter')
      .regex(/\d/, 'Password must contain a number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
export type RegisterValues = z.infer<typeof registerSchema>

export const COURSE_LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const

export const courseSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(150, 'Title must be at most 150 characters'),
  category: z.string().trim().min(1, 'Category is required').max(60, 'Category must be at most 60 characters'),
  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must be at most 2000 characters'),
  duration: z.string().trim().min(1, 'Duration is required').max(50, 'Duration must be at most 50 characters'),
  trainer: z.string().trim().min(1, 'Trainer is required').max(100, 'Trainer name must be at most 100 characters'),
  fee: z
    .number({ error: 'Fee must be a number' })
    .min(0, 'Fee cannot be negative')
    .max(99999999.99, 'Fee is too large')
    .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, {
      message: 'Fee can have at most 2 decimal places',
    }),
  level: z.enum(COURSE_LEVELS, { error: 'Choose a level' }),
})
export type CourseValues = z.infer<typeof courseSchema>
