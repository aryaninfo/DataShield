import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export async function GET() {
  const filePath = path.join(process.cwd(), 'public', 'extension.zip');

  try {
    const fileBuffer = fs.readFileSync(filePath);

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="extension.zip"',
      },
    });
  } catch (error) {
    console.error('Error serving extension file:', error);
    return new NextResponse('Extension file not found', { status: 404 });
  }
}
