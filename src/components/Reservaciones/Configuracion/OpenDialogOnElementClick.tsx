'use client'

// React Imports
import { useState } from 'react'
import type { ComponentType } from 'react'

/**
 * Props del wrapper que abre dialogos al hacer click en un elemento disparador.
 */
type OpenDialogOnElementClickProps = {
  element: ComponentType<any>
  dialog: ComponentType<any>
  elementProps?: any
  dialogProps?: any
  onRefresh?: () => Promise<void> | void
}

/**
 * Componente adaptador para renderizar un disparador y su dialogo asociado.
 */
const OpenDialogOnElementClick = (props: OpenDialogOnElementClickProps) => {
  // Props
  const { element: Element, dialog: Dialog, elementProps, dialogProps, onRefresh } = props

  // States
  const [open, setOpen] = useState(false)

  // Extract onClick from elementProps
  const { onClick: elementOnClick, ...restElementProps } = elementProps

  /**
   * Ejecuta el onClick original del elemento y abre el dialogo.
   */
  const handleOnClick = (e: MouseEvent) => {
    elementOnClick && elementOnClick(e)
    setOpen(true)
  }

  return (
    <>
      {/* Receive element component as prop and we will pass onclick event which changes state to open */}
      <Element onClick={handleOnClick} {...restElementProps} />
      {/* Receive dialog component as prop and we will pass open and setOpen props to that component */}
      <Dialog open={open} setOpen={setOpen} data={dialogProps} onRefresh={onRefresh} />
    </>
  )
}

export default OpenDialogOnElementClick
