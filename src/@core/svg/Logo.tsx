import React from 'react'

import Image from 'next/image'

const Logo = () => {
  return (
    <div className='logo-container'>
      <Image src='/images/Logo/1.png' width={200} height={50} alt='' />
    </div>
  )
}

export default Logo
