'use client'

import React from 'react'
import PageCustomization from './PageCustomization'

/**
 * Ejemplo de uso del componente PageCustomization
 * 
 * Este componente puede ser usado en una página para permitir
 * a los usuarios personalizar el logo, banner y color de su página
 */
const PageCustomizationExample: React.FC = () => {
  const handleSaveLogo = async (file: File) => {
    console.log('Guardando logo:', file.name)
    
    // Aquí puedes implementar la lógica para subir el logo al servidor
    // Ejemplo:
    // const formData = new FormData()
    // formData.append('logo', file)
    // await fetch('/api/upload-logo', { method: 'POST', body: formData })
  }

  const handleSaveBanner = async (file: File) => {
    console.log('Guardando banner:', file.name)
    
    // Aquí puedes implementar la lógica para subir el banner al servidor
    // Ejemplo:
    // const formData = new FormData()
    // formData.append('banner', file)
    // await fetch('/api/upload-banner', { method: 'POST', body: formData })
  }

  const handleSaveColor = async (color: string) => {
    console.log('Guardando color:', color)
    
    // Aquí puedes implementar la lógica para guardar el color
    // Ejemplo:
    // await fetch('/api/update-color', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ color })
    // })
  }

  const handleDeleteLogo = async () => {
    console.log('Eliminando logo')
    
    // Aquí puedes implementar la lógica para eliminar el logo
    // Ejemplo:
    // await fetch('/api/delete-logo', { method: 'DELETE' })
  }

  const handleDeleteBanner = async () => {
    console.log('Eliminando banner')
    
    // Aquí puedes implementar la lógica para eliminar el banner
    // Ejemplo:
    // await fetch('/api/delete-banner', { method: 'DELETE' })
  }

  return (
    <PageCustomization
      onSaveLogo={handleSaveLogo}
      onSaveBanner={handleSaveBanner}
      onSaveColor={handleSaveColor}
      onDeleteLogo={handleDeleteLogo}
      onDeleteBanner={handleDeleteBanner}
    />
  )
}

export default PageCustomizationExample
