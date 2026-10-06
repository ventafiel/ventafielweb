'use client'

// React Imports
import { useState } from 'react'
import type { ComponentType } from 'react'

type OpenDialogOnElementClickProps = {
  element: ComponentType<any>
  dialog: ComponentType<any>
  elementProps?: any
  titulo?: string
  data?: object
  updateTable?: () => void
  dialogProps?: Record<string, unknown>
}

const OpenDialogOnElementClick = (props: OpenDialogOnElementClickProps) => {
  // Props
  const { element: Element, dialog: Dialog, elementProps, titulo, data, updateTable, dialogProps } = props

  // States
  const [open, setOpen] = useState(false)

  // Extract onClick from elementProps
  const { onClick: elementOnClick, ...restElementProps } = elementProps

  // Handle onClick event
  const handleOnClick = (e: MouseEvent) => {
    elementOnClick && elementOnClick(e)
    setOpen(true)
  }

  return (
    <>
      {/* Receive element component as prop and we will pass onclick event which changes state to open */}
      <Element onClick={handleOnClick} {...restElementProps} />
      {/* dialogProps permite pasar datos extra al drawer, por ejemplo la sucursal/empresa seleccionada. */}
      <Dialog open={open} setOpen={setOpen} titulo={titulo} data={data} updateTable={updateTable} {...dialogProps} />
    </>
  )
}

export default OpenDialogOnElementClick
