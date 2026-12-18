import { Transform } from 'class-transformer';

/** String ke aage peeche ki khali jagah hata deta hai */
export const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

/** Trim + chhote letters (email ke liye) */
export const TrimLower = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value));
