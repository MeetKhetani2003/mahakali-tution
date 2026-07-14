import { NextResponse } from 'next/server';
import { MongoClient, GridFSBucket, ObjectId } from 'mongodb';

const uri = process.env.MONGODB_URI as string;
const client = new MongoClient(uri);

export async function GET(req: Request, context: any) {
  try {
    const resolvedParams = await context.params;
    const id = resolvedParams.id;
    if (!id || !ObjectId.isValid(id)) {
      return new NextResponse('Invalid Image ID', { status: 400 });
    }

    await client.connect();
    const db = client.db();
    const bucket = new GridFSBucket(db, { bucketName: 'courseImages' });

    // Find the file to get its content type
    const files = await bucket.find({ _id: new ObjectId(id) }).toArray();
    if (files.length === 0) {
      return new NextResponse('Image not found', { status: 404 });
    }

    const file = files[0];
    const downloadStream = bucket.openDownloadStream(new ObjectId(id));

    // Convert stream to readable web stream
    const readable = new ReadableStream({
      start(controller) {
        downloadStream.on('data', (chunk) => controller.enqueue(chunk));
        downloadStream.on('end', () => controller.close());
        downloadStream.on('error', (err) => controller.error(err));
      }
    });

    return new NextResponse(readable, {
      headers: {
        'Content-Type': (file as any).contentType || 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      }
    });

  } catch (error) {
    console.error('Error fetching image from GridFS:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
