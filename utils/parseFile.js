import * as PDFParse from "pdf-parse";
import * as mammoth from "mammoth";
import { parseCSV } from "./parseCSV.js";
import { parseJSON } from "./parseJSON.js";

export const parseFile = async (file) => {
  const fileName = file.originalname;

  if (fileName.endsWith(".pdf")) {
    const pdfData = await PDFParse.default(file.buffer);
    return pdfData.text;
  } else if (fileName.endsWith(".docx") || fileName.endsWith(".doc")) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value;
  } else if (fileName.endsWith(".csv")) {
    const parsed = await parseCSV(file.buffer);
    return parsed;
  } else if (fileName.endsWith(".json")) {
    const parsed = parseJSON(file.buffer);
    return parsed;
  } else {
    // For txt and other text files
    return file.buffer.toString("utf-8");
  }
};