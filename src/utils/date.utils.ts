import { format, formatDistanceToNow, isValid, parseISO } from "date-fns";
import { toZonedTime } from "date-fns-tz";

/**
 * Calculates the time difference between the given date and the current date.
 * Returns the time left (e.g., "in 5 days") or "Expired" if the date has passed.
 *
 * @param date - The target date to compare against the current date.
 *
 * @returns A string representing the time difference, or "Expired" if the date has passed.
 */
export const dateDifferenceFromNow = (date: Date) => {
  const now = new Date();
  const timeLeft = date > now ? formatDistanceToNow(date, { addSuffix: true }) : "Expired";
  return timeLeft;
};

export const getTimePeriod = (timePeriod: number, timePeriodType: "hours" | "days") => {
  if (timePeriodType === "hours") {
    return new Date(Date.now() + timePeriod * 60 * 60 * 1000);
  }
  return new Date(Date.now() + timePeriod * 24 * 60 * 60 * 1000);
};

export const formatUtcDate = (date: string, formatString = "yyyy-MM-dd kk:mm:ssxxx") => {
  if (isValid(parseISO(date))) {
    const parsedTime = parseISO(date);
    const dateUTC = format(toZonedTime(parsedTime, "UTC"), formatString);
    return dateUTC;
  } else {
    return "Invalid date";
  }
};
