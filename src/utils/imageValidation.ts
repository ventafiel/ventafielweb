import type { OnboardingPresentation } from '@/types/apps/Shopping/OnboardingTypes'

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

// Reglas de imagen compartidas por el formulario de Onboarding y su validacion.
export const ONBOARDING_IMAGE_SIZE = 2075
export const ONBOARDING_FULLSCREEN_WIDTH = 1320
export const ONBOARDING_FULLSCREEN_HEIGHT = 2868
export const ONBOARDING_IMAGE_MAX_MB = 5
export const ONBOARDING_IMAGE_TYPES = ['image/png', 'image/jpeg'] as const

// Comprueba formato, peso y dimensiones antes de subir la imagen.
export const validateOnboardingImage = async (
  file: File,
  presentation: OnboardingPresentation = 'ImagenConTextos'
): Promise<void> => {
  if (!ONBOARDING_IMAGE_TYPES.some(type => type === file.type)) {
    throw new Error('Selecciona una imagen en formato PNG o JPG.')
  }
  if (file.size > ONBOARDING_IMAGE_MAX_MB * 1024 * 1024) {
    throw new Error(`La imagen debe pesar como máximo ${ONBOARDING_IMAGE_MAX_MB} MB.`)
  }

  const { width, height } = await getImageDimensions(file)

  if (presentation === 'PantallaCompleta') {
    if (width !== ONBOARDING_FULLSCREEN_WIDTH || height !== ONBOARDING_FULLSCREEN_HEIGHT) {
      throw new Error(
        `La imagen de pantalla completa debe medir exactamente ${ONBOARDING_FULLSCREEN_WIDTH} × ${ONBOARDING_FULLSCREEN_HEIGHT} píxeles.`
      )
    }

    return
  }

  if (width !== ONBOARDING_IMAGE_SIZE || height !== ONBOARDING_IMAGE_SIZE) {
    throw new Error(`La imagen debe medir exactamente ${ONBOARDING_IMAGE_SIZE} × ${ONBOARDING_IMAGE_SIZE} píxeles.`)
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
