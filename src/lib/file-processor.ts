import iconv from 'iconv-lite';
import jschardet from 'jschardet';
import * as XLSX from 'xlsx';
import path from 'path';

export interface ProcessedFile {
  fileName: string;
  originalEncoding: string;
  content: Buffer;
  type: 'text' | 'excel';
}

export async function detectEncoding(buffer: Buffer): Promise<string> {
  // jschardet.detect returns { encoding: string | null, confidence: number }
  const result = jschardet.detect(buffer);
  return result.encoding || 'utf-8';
}

export async function processFile(
  buffer: Buffer, 
  fileName: string
): Promise<ProcessedFile> {
  const ext = path.extname(fileName).toLowerCase();
  
  // Handle Excel files
  if (['.xlsx', '.xls'].includes(ext)) {
    return processExcel(buffer, fileName);
  }

  // Handle Text files
  return processText(buffer, fileName);
}

async function processText(buffer: Buffer, fileName: string): Promise<ProcessedFile> {
  let encoding = await detectEncoding(buffer);
  
  // Normalize encoding names if necessary (iconv-lite handles most)
  if (encoding === 'ascii') encoding = 'utf-8';
  
  let contentStr = '';
  try {
    // Decode using detected encoding
    contentStr = iconv.decode(buffer, encoding);
  } catch (error) {
    console.error(`Decoding failed for ${fileName} with encoding ${encoding}`, error);
    // Fallback
    contentStr = buffer.toString('utf-8');
    encoding = 'unknown (fallback to utf-8)';
  }

  // Re-encode to UTF-8 Buffer
  const newBuffer = Buffer.from(contentStr, 'utf-8');
  
  return {
    fileName: fileName,
    originalEncoding: encoding,
    content: newBuffer,
    type: 'text'
  };
}

async function processExcel(buffer: Buffer, fileName: string): Promise<ProcessedFile> {
  // Read the workbook
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  
  // Get the first sheet
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new Error('Excel file is empty');
  }
  const sheet = workbook.Sheets[sheetName];
  
  // Convert to CSV
  const csvOutput = XLSX.utils.sheet_to_csv(sheet);
  
  // Create UTF-8 Buffer
  const newBuffer = Buffer.from(csvOutput, 'utf-8');
  
  const newFileName = fileName.replace(/\.(xlsx|xls)$/i, '.csv');
  
  return {
    fileName: newFileName,
    originalEncoding: 'Excel', // Special marker for Excel
    content: newBuffer,
    type: 'excel'
  };
}
