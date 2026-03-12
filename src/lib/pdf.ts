import pdfParse from "pdf-parse";

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  const text = data.text.trim();

  if (text.length < 50) {
    throw new Error(
      "Could not extract meaningful text from this PDF. It may be image-based or scanned. Please use a text-based PDF."
    );
  }

  return text;
}
