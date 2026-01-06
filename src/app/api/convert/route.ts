import { NextRequest, NextResponse } from 'next/server';
import { processFile } from '@/lib/file-processor';
import archiver from 'archiver';
import { PassThrough } from 'stream';

// Set strict runtime limits if needed, but Vercel default is usually fine for 50MB
export const maxDuration = 60; // 60 seconds

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];

    if (files.length === 0) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }

    // Validation
    const totalSize = files.reduce((acc, f) => acc + f.size, 0);
    if (totalSize > 200 * 1024 * 1024) { // 200MB
       return NextResponse.json({ error: 'Total file size exceeds 200MB' }, { status: 400 });
    }

    // Process files
    // Note: processFile returns { fileName, originalEncoding, content (Buffer), type }
    const processedFiles = await Promise.all(files.map(async (file) => {
      const buffer = Buffer.from(await file.arrayBuffer());
      return processFile(buffer, file.name);
    }));

    // If single file, return it directly
    if (processedFiles.length === 1) {
      const file = processedFiles[0];
      const headers = new Headers();
      // Use a generic binary type or specific if known. 
      // For CSV/Text, text/plain or text/csv is good.
      // But let's use application/octet-stream to force download/save usually, 
      // or rely on Content-Disposition.
      headers.set('Content-Type', 'application/octet-stream'); 
      headers.set('Content-Disposition', `attachment; filename="${encodeURIComponent(file.fileName)}"`);
      // Add custom header for original encoding info
      headers.set('X-Original-Encoding', file.originalEncoding);
      
      return new NextResponse(new Uint8Array(file.content), {
        status: 200,
        headers,
      });
    }

    // If multiple, return ZIP
    const archive = archiver('zip', { zlib: { level: 9 } });
    const stream = new PassThrough();
    
    // Pipe archive to the stream
    archive.pipe(stream);

    // Append files
    processedFiles.forEach(f => {
      archive.append(f.content, { name: f.fileName });
    });

    // Finalize the archive
    archive.finalize();

    // Convert Node stream to Web ReadableStream
    const readable = new ReadableStream({
      start(controller) {
        stream.on('data', (chunk) => controller.enqueue(chunk));
        stream.on('end', () => controller.close());
        stream.on('error', (err) => controller.error(err));
      }
    });

    const headers = new Headers();
    headers.set('Content-Type', 'application/zip');
    headers.set('Content-Disposition', `attachment; filename="converted_files_utf8.zip"`);

    return new NextResponse(readable, { headers });

  } catch (error) {
    console.error('Conversion error:', error);
    return NextResponse.json({ error: 'Conversion failed or server error' }, { status: 500 });
  }
}
