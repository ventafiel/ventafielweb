'use client'
import { useEffect } from 'react'
import Script from 'next/script'
import { Input } from '@mui/material'

declare global {
  interface Window {
    PWCheckout: any
  }
}

type PropCreate = {
  openIFrame: boolean
  onClose: () => void
}

const IFrameCardNet = ({ openIFrame }: PropCreate) => {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.PWCheckout) {
      window.PWCheckout.Bind('tokenCreated', OnTokenReceived)
      window.PWCheckout.SetProperties({
        name: 'Demo Test.',
        email: '',
        image: 'https://www.cardnet.com.do/capp/images/logo_nuevo_x_2.png',
        button_label: 'Pagar #monto#',
        description: 'Cardnet Test.',
        currency: 'DOP',
        amount: '',
        lang: 'ESP',
        form_id: 'form_1',
        checkout_card: 1,
        autoSubmit: 'false',
        empty: 'false'
      })
    }
  }, [openIFrame])

  const OnTokenReceived = (token: any) => {
    console.log('Este es el Token', token)
  }

  // const handleCheckoutClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  //   event.preventDefault()
  //   const captureUrl = 'https://lab.cardnet.com.do/servicios/tokens/v1/Capture'
  //   const UniqueId = 'UI_84yfni7i-wpdx-tu0w-1eot-a4det1mfg43j'

  //   if (typeof window !== 'undefined' && window.PWCheckout) {
  //     console.log(
  //       'Opening iframe with URL:',
  //       `${captureUrl}?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ&session_id=${UniqueId}`
  //     )
  //     window.PWCheckout.OpenIframeCustom(
  //       `${captureUrl}?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ&session_id=${UniqueId}`,
  //       UniqueId
  //     )
  //   }
  // }

  return (
    <>
      {openIFrame && (
        <>
          <Script
            src='https://lab.cardnet.com.do/servicios/tokens/v1/Scripts/PWCheckout.js?key=X56VkWMBxv8IcGfgS-wtbG_I56ONV7HQ'
            strategy='lazyOnload'
            onLoad={() => {
              if (typeof window !== 'undefined' && window.PWCheckout) {
                window.PWCheckout.Bind('tokenCreated', OnTokenReceived)
                window.PWCheckout.SetProperties({
                  name: 'Demo Test.',
                  email: '',
                  image: 'https://www.cardnet.com.do/capp/images/logo_nuevo_x_2.png',
                  button_label: 'Pagar #monto#',
                  description: 'Cardnet Test.',
                  currency: 'DOP',
                  amount: '',
                  lang: 'ESP',
                  form_id: 'form_1',
                  checkout_card: 1,
                  autoSubmit: 'false',
                  empty: 'false'
                })
              }
            }}
          />
          <form id='form_1'>
            <Input name='PWToken' type='hidden' id='PWToken' />
          </form>
        </>
      )}
    </>
  )
}

export default IFrameCardNet
