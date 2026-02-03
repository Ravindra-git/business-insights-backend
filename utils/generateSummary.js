export const generateSummary = (parsedData, fileName) => {
  let summary = {
    fileName,
    type: "text",
  };

  if (Array.isArray(parsedData)) {
    // CSV or structured data
    summary.type = "table";
    summary.rows = parsedData.length;
    summary.columns = parsedData.length > 0 ? Object.keys(parsedData[0]) : [];
    summary.sample = parsedData.slice(0, 5);
  } else if (typeof parsedData === "object") {
    // JSON object
    summary.type = "json";
    summary.keys = Object.keys(parsedData);
    summary.sample = parsedData;
  } else if (typeof parsedData === "string") {
    // Text content (PDF, TXT, DOCX)
    summary.type = "text";
    summary.contentLength = parsedData.length;
    summary.preview = parsedData.substring(0, 500);
    summary.wordCount = parsedData.split(/\s+/).length;
  }

  return summary;
};