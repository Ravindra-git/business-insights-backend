export const parseJSON = (buffer) => {
  try {
    return JSON.parse(buffer.toString());
  } catch (err) {
    throw new Error("Invalid JSON format");
  }
};