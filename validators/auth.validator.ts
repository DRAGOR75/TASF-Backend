import { z } from 'zod'

const loginSchema = z.object({
  userName: z.string().nonempty('Username is required'),
  password: z.string().nonempty('Password is required'),
})
const resetPasswordSchema = z.object({
  newPassword: z.string().nonempty('Password is required'),
})

const signupSchema = z.object({
  userName: z
    .string()
    .min(3, 'Username must be at least 3 characters long')
    .max(255, 'Username must be at most 255 characters long'),
  email: z
    .string()
    .email('Invalid email address')
    .max(255, 'Email must be at most 255 characters long'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(255, 'Password must be at most 255 characters long'),
  firstName: z
    .string()
    .nonempty('First name is required')
    .max(255, 'First name must be at most 255 characters long'),
  lastName: z
    .string()
    .nonempty('Last name is required')
    .max(255, 'Last name must be at most 255 characters long'),
  phoneNo: z
    .string()
    .regex(/^[0-9]{10,15}$/, 'Phone number must be between 10 and 15 digits')
    .optional(),
})

export { signupSchema, loginSchema, resetPasswordSchema }
