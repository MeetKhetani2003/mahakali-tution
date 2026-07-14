import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Certificate from '@/models/Certificate';
import mongoose from 'mongoose';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const conn = await connectToDatabase();
    
    const certificate = await Certificate.findById(id);
    if (!certificate) {
      return new NextResponse('Certificate not found', { status: 404 });
    }

    const bucket = new mongoose.mongo.GridFSBucket(conn.connection.db, {
      bucketName: 'certificates'
    });

    const fileId = new mongoose.Types.ObjectId(certificate.pdfFileId);
    
    // Check if file exists
    const files = await bucket.find({ _id: fileId }).toArray();
    if (files.length === 0) {
      return new NextResponse('PDF File not found in storage', { status: 404 });
    }

    const downloadStream = bucket.openDownloadStream(fileId);

    // Convert stream to standard Web Response Stream
    const webStream = new ReadableStream({
      start(controller) {
        downloadStream.on('data', (chunk) => controller.enqueue(chunk));
        downloadStream.on('end', () => controller.close());
        downloadStream.on('error', (err) => controller.error(err));
      }
    });

    return new NextResponse(webStream, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${certificate.serialNo}.pdf"`
      }
    });
  } catch (error: any) {
    console.error('Download error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
