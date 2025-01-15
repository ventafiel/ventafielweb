import React, { useState, useRef } from 'react'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import DialogCreateNCF from './DialogCreateNCF'
import DialogActivarNcf from './DialogActivarNcf'
import DialogNuevaGeneracion from './DialogNuevaGeneracion'
import DialogDigitalCertificate from './DialogDigitalCertificate'
import ButtonGroup from '@mui/material/ButtonGroup'

// import ArrowDropDownIcon from '@material-ui/icons'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import Grow from '@mui/material/Grow'
import Paper from '@mui/material/Paper'
import Popper from '@mui/material/Popper'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import classnames from 'classnames'
import { useTour } from '@reactour/tour'

const options = ['Crear NCF', 'Activar Nueva Generación', 'Activar NCF Electrónico', 'Subir Certificado Digital']

type SplitButtonProps = {
  onOptionClick: (selectedIndex: number) => void
}

const SplitButton: React.FC<SplitButtonProps> = ({ onOptionClick }) => {
  const { setCurrentStep } = useTour()

  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLDivElement>(null)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const handleClick = () => {
    onOptionClick(selectedIndex)
  }

  const handleMenuItemClick = (event: React.MouseEvent<HTMLLIElement, MouseEvent>, index: number) => {
    setSelectedIndex(index)
    setOpen(false)
    onOptionClick(index)
  }

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen)
    setCurrentStep(16)
  }

  const handleClose = (event: Event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target as HTMLElement)) {
      return
    }

    setOpen(false)
  }

  return (
    <React.Fragment>
      <ButtonGroup variant='contained' ref={anchorRef} aria-label='Button group with a nested menu'>
        <Button onClick={handleClick}>{options[selectedIndex]}</Button>
        <Button
          size='small'
          aria-controls={open ? 'split-button-menu' : undefined}
          aria-expanded={open ? 'true' : undefined}
          aria-label='select merge strategy'
          aria-haspopup='menu'
          onClick={handleToggle}
          className='step-16'
        >
          <i className={classnames('tabler-chevron-down')} />

          {/* <ArrowDropDownIcon /> */}
        </Button>
      </ButtonGroup>
      <Popper
        sx={{ zIndex: 1 }}
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        className='step-17'
      >
        {({ TransitionProps, placement }) => (
          <Grow
            {...TransitionProps}
            style={{ transformOrigin: placement === 'bottom' ? 'center top' : 'center bottom' }}
          >
            <Paper>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList id='split-button-menu' autoFocusItem>
                  {options.map((option, index) => (
                    <MenuItem
                      key={option}
                      selected={index === selectedIndex}
                      onClick={event => handleMenuItemClick(event, index)}
                    >

                      {option === "Crear NCF" && <i className={classnames('tabler-notes')} />}
                      {option === "Activar Nueva Generación" && <i className={classnames('tabler-power')} />}
                      {option === "Activar NCF Electrónico" && <i className={classnames('tabler-power')} />}
                      {option === "Subir Certificado Digital" && <i className={classnames('tabler-file-text')} />}

                      {option}
                    </MenuItem>
                  ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </React.Fragment>
  )
}

const FunctionSecuencias = ({ updateTable }: { updateTable: () => void }) => {
  const [openCreate, setOpenCreate] = useState<boolean>(false)

  const [Activar, setActivar] = useState<boolean>(false)

  const [NuevaGeneracion, setNuevaGeneracion] = useState<boolean>(false)
  const [certificate, setCertificate] = useState<boolean>(false)

  const handleClickOpen = (index: any) => {
    switch (index) {
      case 0:
        setOpenCreate(true)

        break
      case 2:
        setActivar(true)
        break

      case 1:
        setNuevaGeneracion(true)
        break
      case 3:
        setCertificate(true)
        break

      default:
        break
    }
  }

  const handleClose = () => {
    setActivar(false)
    setOpenCreate(false)
    setNuevaGeneracion(false)
    setCertificate(false)
  }

  return (
    <>
      <DialogCreateNCF open={openCreate} onClose={handleClose} updateTable={updateTable} />
      <DialogActivarNcf open={Activar} onClose={handleClose} />
      <DialogNuevaGeneracion open={NuevaGeneracion} onClose={handleClose} />
      <DialogDigitalCertificate open={certificate} onClose={handleClose} />

      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row space-x-10'>
        <SplitButton onOptionClick={handleClickOpen} />
      </CardContent>
    </>
  )
}

export default FunctionSecuencias
