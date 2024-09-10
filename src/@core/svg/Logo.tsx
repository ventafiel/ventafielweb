import React, { useEffect, useState } from 'react'

// import Image from 'next/image'

type Prop = {
  Img: string
}

const Logo = ({ Img }: Prop) => {
  Img = 'https://nyc3.digitaloceanspaces.com/imagenesventalfiel/9792501d-8a3f-421d-9651-1453ada3d382.png'
  const [imageURL, setImageURL] = useState<string | null>(null)

  useEffect(() => {
    const valor = localStorage.getItem('Values')

    if (valor) {
      const valor = JSON.parse(localStorage.getItem('Values')!)

      setImageURL(valor.imageURL || Img)
    } else {
      setImageURL(Img)
    }
  }, [Img])

  if (!imageURL) {
    return null
  }

  return (
    <div
      style={{
        width: '200px',
        height: '50px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden'
      }}
    >
      <img
        src={imageURL}
        alt='Logo'
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain'
        }}
      />
    </div>
  )
}

export default Logo
