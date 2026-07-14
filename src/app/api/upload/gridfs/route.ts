import { NextResponse } from 'next/server';
import { MongoClient, GridFSBucket } from 'mongodb';
import { Readable } from 'stream';

const uri = process.env.MONGODB_URI as string;
const client = new MongoClient(uri);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    await client.connect();
    const db = client.db(); // uses default db from URI
    const bucket = new GridFSBucket(db, { bucketName: 'courseImages' });

    const buffer = Buffer.from(await file.arrayBuffer());
    const stream = Readable.from(buffer);

    return new Promise<NextResponse>((resolve, reject) => {
      const uploadStream = bucket.openUploadStream(file.name, {
        contentType: file.type,
      } as any);

      stream.pipe(uploadStream)
        .on('error', (error) => {
          console.error(error);
          resolve(NextResponse.json({ error: 'Upload failed' }, { status: 500 }));
        })
        .on('finish', () => {
          resolve(NextResponse.json({ id: uploadStream.id.toString(), filename: file.name }));
        });
    });

  } catch (error) {
    console.error('GridFS Upload Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
