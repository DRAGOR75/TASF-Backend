// utils/passwordUtils.js

import bcrypt from 'bcrypt'
import crypt from 'crypto'
import { authHelper } from '../helpers'
import { AUTH_CONFIG } from '../config'
const userNames = []
// Function to generate a random pepper

// The pepper value should ideally be stored in environment variables
// For this example, we'll generate it once, but in a real application, you'd use a constant secret
const PEPPER = '7rgFcotQDZKI4UI12Z0y237n1X3L9SB3ilwQNrpE'
// Function to hash a password with pepper
async function hashPassword(password: string) {
  try {
    const saltRounds = 10 // Adjust as needed
    const passwordWithPepper = PEPPER + password // Append pepper to the password
    const hashedPassword = await bcrypt.hash(passwordWithPepper, saltRounds)
    return hashedPassword
  } catch (error) {
    console.error('Error hashing password:', error)
    throw new Error('Failed to hash password')
  }
}

// Function to validate and match a password with a hashed password
async function validatePassword(inputPassword: string, storedHash: string) {
  try {
    const inputPasswordWithPepper = PEPPER + inputPassword // Append pepper to the input password
    const isMatch = await bcrypt.compare(inputPasswordWithPepper, storedHash)
    return isMatch
  } catch (error) {
    console.error('Error validating password:', error)
    throw new Error('Failed to validate password')
  }
}

async function generateUsername(
  athleteName = '',
  birthDate = '',
  coachName = '',
  index = 0,
) {
  let username: string

  if (!coachName) {
    // Generate athlete username
    username = `${athleteName.slice(0, 3).toLowerCase()}${birthDate}${index}`
  } else {
    // Generate coach username
    const randomNumber = index
    username = `${coachName}00${randomNumber}`
  }

  return username.replaceAll(/[-/]/g, '')
}
function generateStaticPassword(firstName = '') {
  return `${firstName.slice(0, 5).toLowerCase()}@${AUTH_CONFIG.STATIC_PASSWORD}`
}

export {
  hashPassword,
  validatePassword,
  generateUsername,
  generateStaticPassword,
}
