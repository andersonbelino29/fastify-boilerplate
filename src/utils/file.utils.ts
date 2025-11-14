import { randomUUID } from "crypto";
import { formatUtcDate } from "./date.utils";
import { fileExtension } from "./string";

const generateFilename = (fileName: string) => {
  return `${formatUtcDate(new Date().toISOString(), "yyMMddHHmmss")}_${randomUUID()}.${fileExtension(fileName)}`;
};

export { generateFilename };
