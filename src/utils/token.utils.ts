import crypto from "crypto";

/**
 * Utility function to generate a random token of a given length.
 *
 * This is helpful when you need a random token for various purposes, such as generating verification codes or tokens.
 *
 * @param length - The length of the token to generate. Default is 32 characters.
 * @returns A random token of the specified length.
 * @example
 * const token = generateToken();
 * console.log(token);
 * Output: "1234567890abcdef1234567890abcdef"
 */
export const generateToken = (length = 32): string => {
  const rawToken = crypto.randomBytes(length).toString("hex");
  return rawToken;
};
