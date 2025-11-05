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
}

const PageCustomization: React.FC<PageCustomizationProps> = ({
  onSaveLogo,
  onSaveBanner,
  onSaveColor,
  onDeleteLogo,
  onDeleteBanner
}) => {
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [bannerPreview, setBannerPreview] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string>('#436CFF')

  const logoInputRef = useRef<HTMLInputElement>(null)
  const bannerInputRef = useRef<HTMLInputElement>(null)

  const predefinedColors = [
    '#436CFF',
    '#0D9394',
    '#FFAB1D',
    '#EB3D63',
    '#7367F0'
  ]

  const handleLogoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    
    if (file) {
      setLogoFile(file)
      const reader = new FileReader()

      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      
      reader.readAsDataURL(file)
    }
  }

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

  const handleSaveLogo = () => {
    if (logoFile && onSaveLogo) {
      onSaveLogo(logoFile)
    }
  }

  const handleDeleteLogo = () => {
    setLogoFile(null)
    setLogoPreview(null)
    
    if (logoInputRef.current) {
      logoInputRef.current.value = ''
    }
    
    if (onDeleteLogo) {
      onDeleteLogo()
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

  const handleSaveColor = () => {
    if (onSaveColor) {
      onSaveColor(selectedColor)
    }
  }

  const handleColorSelect = (color: string) => {
    setSelectedColor(color)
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
      {/* Logo Section */}
      <Card
        sx={{
          flex: '1 1 0',
          boxShadow: '0px 3px 12px rgba(47, 43, 61, 0.14)',
          borderRadius: 1.5
        }}
      >
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
            Personalización de tu página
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
                width: 293,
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
              onClick={() => logoInputRef.current?.click()}
            >
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="Logo preview"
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
                    Sube tu logo aquí
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ textAlign: 'center', color: 'text.disabled' }}
                  >
                    PNG transparente 512 x 512 px máximo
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
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                style={{ display: 'none' }}
                onChange={handleLogoSelect}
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
                onClick={handleDeleteLogo}
                disabled={!logoFile && !logoPreview}
                sx={{ textTransform: 'capitalize' }}
              >
                Eliminar Logo
              </Button>
              <Button
                variant="contained"
                fullWidth
                onClick={handleSaveLogo}
                disabled={!logoFile}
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
                  disabled={!bannerFile && !bannerPreview}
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

        {/* Color Picker Section */}
        <Card
          sx={{
            boxShadow: '0px 3px 12px rgba(47, 43, 61, 0.14)',
            borderRadius: 1.5
          }}
        >
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 500 }}>
              Personaliza el color de tu Pagina
            </Typography>

            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 3.75
              }}
            >
              {/* Color Swatches */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 1.25,
                  alignItems: 'center'
                }}
              >
                {predefinedColors.map((color) => (
                  <Box
                    key={color}
                    onClick={() => handleColorSelect(color)}
                    sx={{
                      width: 50,
                      height: 50,
                      p: 1,
                      border: '1px solid #E6E5E7',
                      borderRadius: 1.25,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      position: 'relative',
                      ...(selectedColor === color && {
                        borderColor: color,
                        borderWidth: 2
                      })
                    }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 33,
                        bgcolor: color,
                        borderRadius: 1.25
                      }}
                    />
                  </Box>
                ))}
                
                {/* Custom Color Picker */}
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    p: 1,
                    border: '1px solid #E6E5E7',
                    borderRadius: 1.25,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 33,
                      bgcolor: '#EFEEF0',
                      borderRadius: 1.25,
                      position: 'relative'
                    }}
                  >
                    <input
                      type="color"
                      value={selectedColor}
                      onChange={(e) => handleColorSelect(e.target.value)}
                      style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        cursor: 'pointer'
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 24,
                        height: 24,
                        pointerEvents: 'none'
                      }}
                    >
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle
                          cx="12"
                          cy="10"
                          r="3"
                          stroke="rgba(47, 43, 61, 0.90)"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="8"
                          stroke="rgba(47, 43, 61, 0.90)"
                          strokeWidth="1.5"
                        />
                      </svg>
                    </Box>
                  </Box>
                </Box>
              </Box>

              {/* Save Button */}
              <Button
                variant="contained"
                fullWidth
                onClick={handleSaveColor}
                sx={{
                  textTransform: 'capitalize',
                  boxShadow: '0px 2px 6px rgba(115, 103, 240, 0.30)'
                }}
              >
                Guardar
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}

export default PageCustomization
