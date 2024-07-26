import React from 'react'

import Image from 'next/image'

type Prop = {
  Img: string
}

const Logo = ({ Img }: Prop) => {
  return (
    <div className='logo-container'>
      <Image src={Img.length > 0 ? Img : '/images/Logo/1.png'} width={200} height={50} alt='' />
    </div>
  )
}

export default Logo
