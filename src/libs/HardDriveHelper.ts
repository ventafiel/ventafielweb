import { S3 } from '@aws-sdk/client-s3'
import { secureHeapUsed } from 'crypto'
export const endpoint = 'https://nyc3.digitaloceanspaces.com'

export const HardDriveHelper = new S3({
  endpoint,
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.DG_ACCESS_KEY,
    secretAccessKey: process.env.DG_SECRET_KEY
  }
})
