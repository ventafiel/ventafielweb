import { endpoint, HardDriveHelper } from '@/libs/HardDriveHelper'
import { ObjectCannedACL, PutObjectCommand } from '@aws-sdk/client-s3'
import { NextResponse } from 'next/server'
import { v4 } from 'uuid'

export async function POST(req: Request) {
  const uuid = v4
  const form = await req.formData()
  const file = form.get('file') as File

  if (!file) {
    return NextResponse.json('No se recibio una imagen en la request', { status: 400 })
  }

  const bytes = await file?.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const fileExtenstion = file.name.split('.').pop()

  const params = {
    Bucket: 'imagenesventalfiel',
    Key: `${uuid()}.${fileExtenstion}`,
    Body: buffer,
    ACL: ObjectCannedACL.public_read
  }

  const result = await HardDriveHelper.send(new PutObjectCommand(params))

  return NextResponse.json({
    id: result.ETag,
    url: `${endpoint}/${params.Bucket}/${params.Key}`
  })
}
