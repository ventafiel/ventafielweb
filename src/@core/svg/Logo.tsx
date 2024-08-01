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
    <div className='logo-container'>
      <img src={imageURL} width={200} height={50} alt='Logo' />
      {/* <Image src={imageURL} width={200} height={50} alt='Logo' /> */}
    </div>
  )
}

export default Logo
