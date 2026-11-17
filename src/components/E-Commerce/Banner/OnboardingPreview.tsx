'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import type { OnboardingContent } from '@/types/apps/Shopping/OnboardingTypes'
import { ONBOARDING_FULLSCREEN_WIDTH, ONBOARDING_FULLSCREEN_HEIGHT } from '@/utils/imageValidation'

type Props = { content: OnboardingContent; image: string }

// Llena la pantalla sin deformar la imagen; cover recorta si la proporcion cambia.
function FullScreenPreview({ image }: { image: string }) {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 280,
        aspectRatio: `${ONBOARDING_FULLSCREEN_WIDTH} / ${ONBOARDING_FULLSCREEN_HEIGHT}`,
        mx: 'auto',
        position: 'relative',
        bgcolor: 'background.paper',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgb(0 0 0 / 8%)'
      }}
    >
      {image ? (
        <Box
          component='img'
          src={image}
          alt='Vista previa de pantalla completa'
          sx={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }}
        />
      ) : (
        <Box
          sx={{
            height: '100%',
            display: 'grid',
            placeContent: 'center',
            textAlign: 'center',
            p: 4,
            bgcolor: 'rgb(0 0 0 / 8%)'
          }}
        >
          <Typography sx={{ bgcolor: 'rgb(255 255 255 / 90%)', borderRadius: 1, p: 3, color: '#444' }}>
            Selecciona una imagen vertical
          </Typography>
        </Box>
      )}
      <Box
        aria-hidden='true'
        sx={{
          position: 'absolute',
          bottom: 3,
          left: 3,
          right: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#fff',
          bgcolor: 'rgb(0 0 0 / 40%)',
          borderRadius: 2,
          px: 3,
          py: 2
        }}
      >
        <Typography sx={{ color: 'inherit', fontSize: 11 }}>Omitir</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {[0, 1, 2].map(dot => (
            <Box
              key={dot}
              sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: dot ? 'rgb(255 255 255 / 45%)' : '#fff' }}
            />
          ))}
        </Box>
        <Box
          sx={{
            width: 24,
            height: 24,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '50%',
            bgcolor: '#fff',
            color: '#333'
          }}
        >
          <i className='tabler-arrow-right text-base' />
        </Box>
      </Box>
    </Box>
  )
}

// Muestra la imagen y los textos mientras se edita el formulario.
export default function OnboardingPreview({ content, image }: Props) {
  const fullScreen = content.tipoPresentacion === 'PantallaCompleta'

  return (
    <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5, height: '100%', minHeight: 440 }}>
      <Typography variant='overline' color='text.secondary' sx={{ display: 'block', mb: 3, textAlign: 'center' }}>
        Vista previa
      </Typography>
      {fullScreen ? (
        <FullScreenPreview image={image} />
      ) : (
        <Box
          sx={{
            maxWidth: 280,
            mx: 'auto',
            bgcolor: '#fff',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgb(0 0 0 / 8%)'
          }}
        >
          <Box sx={{ height: 170, bgcolor: '#f1f2f5', display: 'grid', placeItems: 'center' }}>
            {image ? (
              <Box
                component='img'
                src={image}
                alt='Vista previa de la promoción'
                sx={{ width: '100%', height: 170, objectFit: 'contain' }}
              />
            ) : (
              <i className='tabler-photo text-4xl text-gray-400' />
            )}
          </Box>
          <Box sx={{ px: 4, pt: 4, pb: 7, textAlign: 'center', minHeight: 200, overflowWrap: 'anywhere' }}>
            {content.etiqueta && (
              <Box
                sx={{
                  bgcolor: '#eaf5e8',
                  color: '#2e6d24',
                  borderRadius: 1,
                  px: 2,
                  py: 1,
                  mb: 5,
                  fontSize: 12
                }}
              >
                {content.etiqueta}
              </Box>
            )}
            <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1.15, color: '#222' }}>
              {content.titulo || 'Título de tu promoción'}
            </Typography>
            {content.textoDestacado && (
              <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1.15, color: 'primary.main' }}>
                {content.textoDestacado}
              </Typography>
            )}
            <Typography sx={{ fontSize: 12, color: '#888', mt: 3 }}>
              {content.descripcion || 'La descripción aparecerá aquí.'}
            </Typography>
          </Box>
        </Box>
      )}
      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', textAlign: 'center', mt: 3 }}>
        {fullScreen ? 'La imagen ocupa toda la pantalla.' : 'Vista orientativa del contenido.'}
      </Typography>
    </Box>
  )
}
