'use client'

import React, { useState, useRef } from 'react'
import { Box, Button, Typography, Card, CardContent } from '@mui/material'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'

interface PageCustomizationProps {
  onSaveLogo?: (file: File) => void
  onSaveBanner?: (file: File) => void
  onSaveColor?: (color: string) => void
  onDeleteLogo?: () => void
  onDeleteBanner?: () => void
  currentBannerUrl?: string | null
  currentLogoUrl?: string | null
}

const PageCustomization: React.FC<PageCustomizationProps> = ({
  onSaveBanner,
  onDeleteBanner,
  currentBannerUrl,

}) => {
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [bannerPreview, setBannerPreview] = useState<string | null>(null)


  const bannerInputRef = useRef<HTMLInputElement>(null)


 

  const handleBannerSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    
    if (file) {
      setBannerFile(file)
      const reader = new FileReader()

      reader.onloadend = () => {
        setBannerPreview(reader.result as string)
      }
      
      reader.readAsDataURL(file)
    }
  }


  const handleSaveBanner = () => {
    if (bannerFile && onSaveBanner) {
      onSaveBanner(bannerFile)
    }
  }

  const handleDeleteBanner = () => {
    setBannerFile(null)
    setBannerPreview(null)
    
    if (bannerInputRef.current) {
      bannerInputRef.current.value = ''
    }
    
    if (onDeleteBanner) {
      onDeleteBanner()
    }
  }

 

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        p: 3,
        display: 'flex',
        gap: 3,
        alignItems: 'flex-start'
      }}
    >
     

      {/* Banner and Color Section */}
      <Box sx={{ width: 554, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        {/* Banner Section */}
        <Card
          sx={{
            boxShadow: '0px 3px 12px rgba(47, 43, 61, 0.14)',
            borderRadius: 1.5
          }}
        >
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
              Personaliza el Banner de tu Pagina
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3
              }}
            >
              {/* Upload Area */}
              <Box
                sx={{
                  width: '100%',
                  height: 274,
                  p: 6,
                  border: '1px solid rgba(47, 43, 61, 0.25)',
                  borderRadius: 1.5,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onClick={() => bannerInputRef.current?.click()}
              >
                {bannerPreview ? (
                  <img
                    src={bannerPreview}
                    alt="Banner preview"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }}
                  />
                ) : currentBannerUrl ? (
                  <img
                    src={currentBannerUrl}
                    alt="Banner actual"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '100%',
                      objectFit: 'contain'
                    }}
                  />
                ) : (
                  <>
                    <Box
                      sx={{
                        p: 1,
                        bgcolor: '#EEEDF0',
                        borderRadius: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <CloudUploadIcon sx={{ fontSize: 24, color: '#808390' }} />
                    </Box>
                    <Typography
                      variant="h5"
                      sx={{ textAlign: 'center', fontWeight: 500, mt: 1 }}
                    >
                      Sube tu banner aquí
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ textAlign: 'center', color: 'text.disabled' }}
                    >
                      PNG transparente 766 x 264 px máximo
                    </Typography>
                    <Button
                      variant="text"
                      size="small"
                      sx={{
                        mt: 1,
                        bgcolor: 'rgba(67, 108, 255, 0.24)',
                        color: '#436CFF',
                        textTransform: 'capitalize',
                        '&:hover': {
                          bgcolor: 'rgba(67, 108, 255, 0.35)'
                        }
                      }}
                    >
                      Browse Image
                    </Button>
                  </>
                )}
                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  style={{ display: 'none' }}
                  onChange={handleBannerSelect}
                />
              </Box>

              {/* Action Buttons */}
              <Box
                sx={{
                  width: 304,
                  display: 'flex',
                  gap: 1.5
                }}
              >
                <Button
                  variant="outlined"
                  color="error"
                  fullWidth
                  onClick={handleDeleteBanner}
                  disabled={!bannerFile && !bannerPreview && !currentBannerUrl}
                  sx={{ textTransform: 'capitalize' }}
                >
                  Eliminar Banner
                </Button>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={handleSaveBanner}
                  disabled={!bannerFile}
                  sx={{
                    textTransform: 'capitalize',
                    boxShadow: '0px 2px 6px rgba(115, 103, 240, 0.30)'
                  }}
                >
                  Guardar
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>

       
      </Box>
    </Box>
  )
}

export default PageCustomization
