import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

/**
 * Securely hashes a plain text password using bcrypt.
 *
 * - A unique salt is generated for each password.
 * - The password is hashed with the salt to prevent rainbow table attacks.
 *
 * @param password - The plain text password to hash
 * @returns A securely hashed password string
 */
export const hashPassword = async (password: string) => {
  // Generate a unique salt
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  // hash the password with salt
  return await bcrypt.hash(password, salt);
};

/**
 * Compares a plain text password with a previously hashed password.
 *
 * bcrypt handles the salt internally and checks whether the hash matches.
 *
 * @param password - The plain text password input (e.g., from login form)
 * @param hashedPassword - The hashed password stored in the database
 * @returns A boolean indicating whether the password matches
 */
export const comparePassword = async (password: string, hashedPassword: string) => {
  return await bcrypt.compare(password, hashedPassword);
};
