const ALLOWED_IMAGE_TYPES = ['image/webp', 'image/jpeg', 'image/png']

export const CONTENT_IMAGE_DIMENSIONS_ERROR = 'La imagen del contenido debe medir exactamente 1080 x 1080 píxeles.'

export const PRODUCT_IMAGE_DIMENSIONS_ERROR = 'La imagen debe medir exactamente 1080 × 1080 píxeles'
export const BANNER_IMAGE_DIMENSIONS_ERROR = 'El banner debe medir exactamente 1600 × 900 píxeles.'
export const CATEGORY_IMAGE_DIMENSIONS_ERROR = 'La imagen de la categoría debe medir exactamente 640 × 360 píxeles.'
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

export const validateOnboardingImage = async (file: File): Promise<void> => {
  if (file.type !== 'image/png') throw new Error('Selecciona una imagen en formato PNG.')
  if (file.size > 5 * 1024 * 1024) throw new Error('La imagen debe pesar como máximo 5 MB.')

  const { width, height } = await getImageDimensions(file)

  if (width > 766 || height > 264) {
    throw new Error('La imagen debe medir como máximo 766 × 264 píxeles.')
  }
}

export const validateProductImage = async (file: File): Promise<void> => {
  validateFormat(file)
  const { width, height } = await getImageDimensions(file)

  if (width !== 1080 || height !== 1080) throw new Error(PRODUCT_IMAGE_DIMENSIONS_ERROR)
}

export const validateContentImage = async (file: File): Promise<void> => {
  validateFormat(file)
  const { width, height } = await getImageDimensions(file)

  if (width !== 1080 || height !== 1080) throw new Error(CONTENT_IMAGE_DIMENSIONS_ERROR)
}

export const validateBannerImage = async (file: File): Promise<void> => {
  validateFormat(file)
  const { width, height } = await getImageDimensions(file)

  if (width !== 1600 || height !== 900) throw new Error(BANNER_IMAGE_DIMENSIONS_ERROR)
}

export const validateCategoryImage = async (file: File): Promise<void> => {
  validateFormat(file)
  const { width, height } = await getImageDimensions(file)

  if (width !== 640 || height !== 360) throw new Error(CATEGORY_IMAGE_DIMENSIONS_ERROR)
}
