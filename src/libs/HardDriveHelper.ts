import { S3 } from '@aws-sdk/client-s3'

export const endpoint = 'https://nyc3.digitaloceanspaces.com'
console.log('[[endpoint]]:', endpoint)



export const HardDriveHelper = new S3({
  endpoint,
  region: 'us-east-1',
  credentials: {
    accessKeyId: 'DO00HYZYYRXW7YPBGV7Y',
    secretAccessKey: '6SzGLrAZ9llCSbOdcuuvqHkLa/XMx+Su4q0cm50tqpk' 
  }
})
