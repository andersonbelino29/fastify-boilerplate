import { AppError, ErrorCodes } from "@/types/common.types";

/**
 * Utility function to get the error message and stack trace from an error object.
 * This is helpful when logging errors or returning them to the client.
 *
 * @param err - The error object to get the message and stack trace from.
 * @param logMessage - The message to log.
 * @param statusCode - The status code to return.
 * @returns An object containing the log message, error message, stack trace, and status code.
 * @example
 * const errorInfo = getErrorMessageAndStack(err, "Error occurred");
 * console.log(errorInfo);
 * Output: { logMessage: "Error occurred", errorMessage: "Error message", errStack: "Stack trace", statusCode: 500 }
 */
export const getErrorMessageAndStack = (
  err: unknown,
  message: string,
  statusCode = 500,
  status: "error" | "success" = "error"
) => {
  let errorMessage = "";
  let errorStack = "";
  if (err instanceof Error) {
    const { message, stack } = err;
    errorMessage = message;
    errorStack = stack || "";
  }
  return { message, errorMessage, errorStack, statusCode, status };
};

/**
 * @param error - The error object to get the message and stack trace from.
 * @param errorDetail - The error metadata to log, contains statusCode, message, code, details.
 * @returns An object containing the log message, error message, stack trace, status code, details.
 * @usage - Use this in catch block to throw errors
 */
export const createAppErrorFomError = (
  error: unknown,
  errorDetail: {
    statusCode: number;
    message: string;
    code?: keyof typeof ErrorCodes;
    details?: unknown;
  }
) => {
  const { statusCode, message, code, details } = errorDetail;
  const errorInfo = getErrorMessageAndStack(error, message, statusCode);
  const errorMessage = errorInfo.errorMessage;
  const errorStack = errorInfo.errorStack;

  return new AppError(statusCode, message, "error", code, errorMessage, errorStack, details);
};

/**
 * Creates an AppError object with the provided error details.
 * Useful for standardizing error handling and logging.
 *
 * @param errorDetail - The details of the error.
 * @param errorDetail.statusCode - The error status code.
 * @param errorDetail.message - The error message.
 * @param errorDetail.code - Optional error code (from ErrorCodes).
 * @param errorDetail.errorMessage - Optional detailed error message.
 * @param errorDetail.errorStack - Optional stack trace for debugging.
 * @param errorDetail.details - Optional additional error details.
 *
 * @returns An AppError object with the provided error details.
 */
export const createAppError = (errorDetail: {
  statusCode: number;
  message: string;
  code?: keyof typeof ErrorCodes;
  errorMessage?: string;
  errorStack?: string;
  details?: unknown;
}) => {
  const status = "error";
  const { statusCode, message, code, errorMessage, errorStack, details } = errorDetail;
  return new AppError(statusCode, message, status, code, errorMessage, errorStack, details);
};

export const generateFilterError = (field: string): AppError =>
  createAppError({
    statusCode: 400,
    message: `Invalid filter value for '${field}'.`,
    code: "BAD_REQUEST",
  });
