import zlib from "node:zlib";

export interface ParsedSpreadsheet {
  headers: string[];
  rows: Record<string, string>[];
  fileType: "csv" | "xlsx";
}

function normalizeHeaderKey(header: string): string {
  return header.trim().replace(/^\uFEFF/, "");
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function colRefToIndex(ref: string): number {
  const lettersMatch = ref.match(/^[A-Z]+/i);
  if (!lettersMatch) return -1;
  const letters = lettersMatch[0].toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i += 1) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return col - 1;
}

/**
 * Parse RFC-4180 CSV text handling quoted fields, escaped quotes (""), CRLF/LF, and BOM.
 */
export function parseCsvText(csvText: string): { headers: string[]; rows: Record<string, string>[] } {
  const cleaned = csvText.replace(/^\uFEFF/, "");
  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (cleaned[i + 1] === "\n") i += 1;
      row.push(cell);
      if (row.some((v) => v.trim() !== "")) matrix.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      if (row.some((v) => v.trim() !== "")) matrix.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((v) => v.trim() !== "")) matrix.push(row);
  }

  if (matrix.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = matrix[0].map((h) => normalizeHeaderKey(h));
  const rows: Record<string, string>[] = [];
  for (let r = 1; r < matrix.length; r += 1) {
    const line = matrix[r];
    if (!line.some((v) => v.trim() !== "")) continue;
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (!key) continue;
      obj[key] = (line[c] ?? "").trim();
    }
    rows.push(obj);
  }

  return { headers, rows };
}

/**
 * Extract files from a standard ZIP archive using the Central Directory (handles data descriptors safely).
 */
function extractZipEntries(buffer: Buffer): Map<string, Buffer> {
  const entries = new Map<string, Buffer>();

  // Locate End of Central Directory record (signature 0x06054b50)
  let eocdOffset = -1;
  const minOffset = Math.max(0, buffer.length - 65557);
  for (let i = buffer.length - 22; i >= minOffset; i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    throw new Error("Invalid .xlsx file: ZIP central directory not found.");
  }

  const totalEntries = buffer.readUInt16LE(eocdOffset + 10);
  const centralDirOffset = buffer.readUInt32LE(eocdOffset + 16);

  let cursor = centralDirOffset;
  for (let i = 0; i < totalEntries && cursor + 46 <= buffer.length; i += 1) {
    const sig = buffer.readUInt32LE(cursor);
    if (sig !== 0x02014b50) break;

    const compressionMethod = buffer.readUInt16LE(cursor + 10);
    const compressedSize = buffer.readUInt32LE(cursor + 20);
    const fileNameLen = buffer.readUInt16LE(cursor + 28);
    const extraLen = buffer.readUInt16LE(cursor + 30);
    const commentLen = buffer.readUInt16LE(cursor + 32);
    const localHeaderOffset = buffer.readUInt32LE(cursor + 42);

    const fileName = buffer.toString("utf8", cursor + 46, cursor + 46 + fileNameLen);
    cursor += 46 + fileNameLen + extraLen + commentLen;

    if (localHeaderOffset + 30 > buffer.length) continue;
    if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) continue;

    const localNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > buffer.length) continue;

    const compressedSlice = buffer.subarray(dataStart, dataEnd);
    try {
      const content =
        compressionMethod === 0
          ? Buffer.from(compressedSlice)
          : compressionMethod === 8
          ? zlib.inflateRawSync(compressedSlice)
          : null;
      if (content) {
        entries.set(fileName, content);
      }
    } catch {
      // Skip corrupted or unsupported entry
    }
  }

  return entries;
}

function parseSharedStrings(xml: string): string[] {
  const strings: string[] = [];
  const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let siMatch: RegExpExecArray | null;
  while ((siMatch = siRegex.exec(xml)) !== null) {
    const body = siMatch[1];
    const parts: string[] = [];
    const tRegex = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let tMatch: RegExpExecArray | null;
    while ((tMatch = tRegex.exec(body)) !== null) {
      parts.push(decodeXmlEntities(tMatch[1]));
    }
    strings.push(parts.join(""));
  }
  return strings;
}

function parseWorksheetMatrix(sheetXml: string, sharedStrings: string[]): string[][] {
  const matrix: string[][] = [];
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rowMatch: RegExpExecArray | null;

  while ((rowMatch = rowRegex.exec(sheetXml)) !== null) {
    const rowBody = rowMatch[1];
    const rowValues: string[] = [];
    const cellRegex = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cellMatch: RegExpExecArray | null;
    let fallbackCol = 0;

    while ((cellMatch = cellRegex.exec(rowBody)) !== null) {
      const attrs = cellMatch[1] || "";
      const inner = cellMatch[2] || "";
      const refMatch = attrs.match(/\br="([^"]+)"/);
      const typeMatch = attrs.match(/\bt="([^"]+)"/);
      const colIdx = refMatch ? colRefToIndex(refMatch[1]) : fallbackCol;
      fallbackCol = colIdx + 1;

      const cellType = typeMatch ? typeMatch[1] : "";
      let value = "";

      if (cellType === "inlineStr") {
        const inlineMatch = inner.match(/<t\b[^>]*>([\s\S]*?)<\/t>/);
        value = inlineMatch ? decodeXmlEntities(inlineMatch[1]) : "";
      } else {
        const vMatch = inner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        const rawVal = vMatch ? decodeXmlEntities(vMatch[1]) : "";
        if (cellType === "s") {
          const idx = Number(rawVal);
          value = Number.isInteger(idx) && sharedStrings[idx] !== undefined ? sharedStrings[idx] : "";
        } else {
          value = rawVal;
        }
      }

      if (colIdx >= 0) {
        while (rowValues.length <= colIdx) rowValues.push("");
        rowValues[colIdx] = value.trim();
      }
    }

    if (rowValues.some((v) => v !== "")) {
      matrix.push(rowValues);
    }
  }

  return matrix;
}

/**
 * Parse a .xlsx workbook buffer (reads the first worksheet).
 */
export function parseXlsxBuffer(buffer: Buffer): { headers: string[]; rows: Record<string, string>[] } {
  const entries = extractZipEntries(buffer);
  const sharedStringsXml = entries.get("xl/sharedStrings.xml")?.toString("utf8") || "";
  const sharedStrings = sharedStringsXml ? parseSharedStrings(sharedStringsXml) : [];

  const sheetKey =
    (entries.has("xl/worksheets/sheet1.xml") && "xl/worksheets/sheet1.xml") ||
    Array.from(entries.keys()).find((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k));

  if (!sheetKey) {
    throw new Error("No worksheet found inside the uploaded .xlsx workbook.");
  }

  const sheetXml = entries.get(sheetKey)!.toString("utf8");
  const matrix = parseWorksheetMatrix(sheetXml, sharedStrings);
  if (matrix.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = matrix[0].map((h) => normalizeHeaderKey(h));
  const rows: Record<string, string>[] = [];
  for (let r = 1; r < matrix.length; r += 1) {
    const line = matrix[r];
    if (!line.some((v) => v.trim() !== "")) continue;
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c += 1) {
      const key = headers[c];
      if (!key) continue;
      obj[key] = (line[c] ?? "").trim();
    }
    rows.push(obj);
  }

  return { headers, rows };
}

/**
 * Auto-detect and parse uploaded .csv or .xlsx buffer.
 */
export function parseSpreadsheetUpload(buffer: Buffer, filename: string): ParsedSpreadsheet {
  const lower = filename.toLowerCase();
  const isZipMagic = buffer.length >= 2 && buffer[0] === 0x50 && buffer[1] === 0x4b;

  if (lower.endsWith(".xlsx") || isZipMagic) {
    const parsed = parseXlsxBuffer(buffer);
    return { ...parsed, fileType: "xlsx" };
  }

  if (lower.endsWith(".csv") || lower.endsWith(".txt")) {
    const parsed = parseCsvText(buffer.toString("utf8"));
    return { ...parsed, fileType: "csv" };
  }

  throw new Error("Unsupported file format. Please upload a .csv or .xlsx spreadsheet.");
}

function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/**
 * Generate RFC-4180 UTF-8 BOM CSV content compatible with Microsoft Excel and Google Sheets.
 */
export function generateCsv(headers: string[], rows: Array<Record<string, unknown>>): string {
  const headerLine = headers.map((h) => escapeCsvCell(h)).join(",");
  const dataLines = rows.map((row) =>
    headers.map((header) => escapeCsvCell(row[header])).join(",")
  );
  return `\uFEFF${[headerLine, ...dataLines].join("\r\n")}\r\n`;
}

