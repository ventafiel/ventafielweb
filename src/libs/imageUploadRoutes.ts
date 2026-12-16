const apiPath = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/api`

export const imageUploadRoutes = {
  Empresa: `${apiPath}/Empresa`,
  Upload: `${apiPath}/Upload`
}
