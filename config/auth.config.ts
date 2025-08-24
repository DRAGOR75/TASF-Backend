export enum USER_ROLE {
  USER = 'user',
  COACH = 'coach',
  ADMIN = 'admin',
}

export const AUTH_CONFIG = {
  FRONT_END_BASE: process.env.FRONT_END_BASE,
  STATIC_PASSWORD: process.env.STATIC_PASSWORD,
}
