const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_TEXT_CHARS = 8000;

export type ParsedResume = {
  text: string;
  truncated: boolean;
};

async function inflateBytes(
  data: Uint8Array,
  format: "deflate" | "deflate-raw",
): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("This browser does not support compressed file reading.");
  }
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  const stream = new Blob([copy])
    .stream()
    .pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function decodeText(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

function decodeXmlEntities(xml: string): string {
  return xml
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) =>
      String.fromCharCode(parseInt(h, 16)),
    );
}

async function parseDocx(bytes: Uint8Array): Promise<string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  while (offset + 30 <= bytes.length) {
    if (view.getUint32(offset, true) !== 0x04034b50) break;
    const flags = view.getUint16(offset + 6, true);
    const method = view.getUint16(offset + 8, true);
    const compressedSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameStart = offset + 30;
    const name = decodeText(bytes.subarray(nameStart, nameStart + nameLen));
    const dataStart = nameStart + nameLen + extraLen;

    // Bit 3 (data descriptor) sets compressedSize to 0 in local header; locate central directory when needed.
    if (flags & 0x08 || compressedSize === 0) {
      return parseDocxFromCentralDir(bytes, view);
    }

    const dataEnd = dataStart + compressedSize;
    if (dataEnd > bytes.length) break;
    if (name === "word/document.xml") {
      const slice = bytes.subarray(dataStart, dataEnd);
      const xmlBytes =
        method === 0
          ? slice
          : method === 8
            ? await inflateBytes(slice, "deflate-raw")
            : null;
      if (!xmlBytes) {
        throw new Error("Unsupported DOCX compression method.");
      }
      return decodeXmlEntities(
        decodeText(xmlBytes)
          .replace(/<\/w:p>/g, "\n")
          .replace(/<w:tab\/>/g, " ")
          .replace(/<[^>]+>/g, " "),
      );
    }
    offset = dataEnd;
  }
  return parseDocxFromCentralDir(bytes, view);
}

async function parseDocxFromCentralDir(
  bytes: Uint8Array,
  view: DataView,
): Promise<string> {
  // Locate End of Central Directory (0x06054b50) from the end of the file.
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) {
    throw new Error("Could not read this DOCX archive.");
  }
  const cdOffset = view.getUint32(eocd + 16, true);
  const totalEntries = view.getUint16(eocd + 10, true);
  let pos = cdOffset;
  for (let i = 0; i < totalEntries && pos + 46 <= bytes.length; i++) {
    if (view.getUint32(pos, true) !== 0x02014b50) break;
    const method = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOffset = view.getUint32(pos + 42, true);
    const name = decodeText(bytes.subarray(pos + 46, pos + 46 + nameLen));
    if (name === "word/document.xml" && localOffset + 30 <= bytes.length) {
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + compressedSize);
      const xmlBytes =
        method === 0
          ? slice
          : method === 8
            ? await inflateBytes(slice, "deflate-raw")
            : null;
      if (!xmlBytes) {
        throw new Error("Unsupported DOCX compression method.");
      }
      return decodeXmlEntities(
        decodeText(xmlBytes)
          .replace(/<\/w:p>/g, "\n")
          .replace(/<w:tab\/>/g, " ")
          .replace(/<[^>]+>/g, " "),
      );
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error("Could not find document content inside this DOCX file.");
}

function unescapePdfLiteral(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\([()\\])/g, "$1")
    .replace(/\\([0-7]{1,3})/g, (_, oct) =>
      String.fromCharCode(parseInt(oct, 8)),
    );
}

function extractPdfStrings(content: string): string[] {
  const chunks: string[] = [];
  const textBlocks = content.match(/BT[\s\S]*?ET/g) ?? [content];
  for (const block of textBlocks) {
    const matches = block.match(/\((?:\\.|[^\\)])*\)/g);
    if (!matches) continue;
    const line = matches
      .map((m) => unescapePdfLiteral(m.slice(1, -1)))
      .join("")
      .trim();
    if (line && /[a-zA-Z0-9]/.test(line)) chunks.push(line);
  }
  return chunks;
}

async function parsePdf(bytes: Uint8Array): Promise<string> {
  const latin = new TextDecoder("latin1").decode(bytes);
  const parts: string[] = [];
  let search = 0;

  while (search < latin.length) {
    const streamIdx = latin.indexOf("stream", search);
    if (streamIdx === -1) break;
    const dictStart = Math.max(0, streamIdx - 300);
    const header = latin.slice(dictStart, streamIdx);
    let dataStart = streamIdx + 6;
    if (latin[dataStart] === "\r" && latin[dataStart + 1] === "\n") {
      dataStart += 2;
    } else if (latin[dataStart] === "\n" || latin[dataStart] === "\r") {
      dataStart += 1;
    }
    const endIdx = latin.indexOf("endstream", dataStart);
    if (endIdx === -1) break;

    let dataEnd = endIdx;
    if (latin[dataEnd - 1] === "\n") dataEnd--;
    if (latin[dataEnd - 1] === "\r") dataEnd--;

    const slice = bytes.subarray(dataStart, dataEnd);
    let decoded = "";
    if (/\/FlateDecode\b/.test(header)) {
      try {
        decoded = new TextDecoder("latin1").decode(
          await inflateBytes(slice, "deflate"),
        );
      } catch {
        // Ignore non-text or malformed compressed streams (e.g. embedded fonts/images).
      }
    } else if (!/\/DCTDecode|\/JPXDecode|\/CCITTFaxDecode/.test(header)) {
      decoded = latin.slice(dataStart, dataEnd);
    }

    if (decoded) {
      parts.push(...extractPdfStrings(decoded));
    }
    search = endIdx + 9;
  }

  if (!parts.length) {
    parts.push(...extractPdfStrings(latin));
  }

  const combined = parts.join(" ").replace(/\s+/g, " ").trim();
  if (!combined) {
    throw new Error(
      "No readable text found in this PDF (it may be a scanned image). Paste your résumé text below instead.",
    );
  }
  return combined;
}

export async function parseResumeFile(file: File): Promise<ParsedResume> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("File exceeds the 2 MB limit. Use a smaller file or paste text.");
  }
  const name = file.name.toLowerCase();
  let raw = "";
  if (name.endsWith(".txt") || name.endsWith(".md") || file.type === "text/plain") {
    raw = await file.text();
  } else if (
    name.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    raw = await parseDocx(new Uint8Array(await file.arrayBuffer()));
  } else if (name.endsWith(".pdf") || file.type === "application/pdf") {
    raw = await parsePdf(new Uint8Array(await file.arrayBuffer()));
  } else {
    throw new Error("Unsupported file type. Upload a .pdf, .docx, .txt, or .md file.");
  }

  const normalized = raw
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!normalized) {
    throw new Error("The uploaded file appears to be empty.");
  }
  const truncated = normalized.length > MAX_TEXT_CHARS;
  return {
    text: truncated ? normalized.slice(0, MAX_TEXT_CHARS) : normalized,
    truncated,
  };
}
