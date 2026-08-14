const ALLOWED_IMAGE_TYPES = ['image/webp', 'image/jpeg', 'image/png']

export const PRODUCT_IMAGE_DIMENSIONS_ERROR = 'La imagen debe medir exactamente 1080 × 1080 píxeles'
export const BANNER_IMAGE_DIMENSIONS_ERROR =
  'El banner debe medir idealmente 1600 × 900 píxeles. La medida mínima aceptada es 1280 × 720 píxeles y siempre debe mantener la proporción 16:9.'
export const IMAGE_FORMAT_ERROR = 'Formato no válido. Solo se permiten imágenes WebP, JPG y PNG.'

const getImageDimensions = (file: File): Promise<{ width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const image = new Image()
    const objectUrl = URL.createObjectURL(file)

    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight })
      URL.revokeObjectURL(objectUrl)
    }

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('No se pudo leer la imagen seleccionada.'))
    }

    image.src = objectUrl
  })

const validateFormat = (file: File) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new Error(IMAGE_FORMAT_ERROR)
}

export const validateProductImage = async (file: File): Promise<void> => {
  validateFormat(file)
  const { width, height } = await getImageDimensions(file)

  if (width !== 1080 || height !== 1080) throw new Error(PRODUCT_IMAGE_DIMENSIONS_ERROR)
}

export const validateBannerImage = async (file: File): Promise<void> => {
  validateFormat(file)
  const { width, height } = await getImageDimensions(file)

  if (width < 1280 || height < 720 || width * 9 !== height * 16) throw new Error(BANNER_IMAGE_DIMENSIONS_ERROR)
}
