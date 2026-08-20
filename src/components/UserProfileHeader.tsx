'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'

// import Button from '@mui/material/Button'

import Dialog from '@mui/material/Dialog'
import DialogCloseButton from '@/components/Reservaciones/Configuracion/DialogCloseButton'
import { getInitials } from '@/utils/getInitials'

// import { useState } from 'react'

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data: any
}

const UserProfileHeader = ({ open, setOpen, data }: RoleDialogProps) => {
  return (
    <Dialog maxWidth='md' scroll='body' open={open} sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}>
      <DialogCloseButton onClick={() => setOpen(false)} disableRipple>
        <i className='tabler-x' />
      </DialogCloseButton>
      <Card>
        <CardMedia image={data?.coverImg} className='bs-[250px]' />
        <CardContent className='flex gap-5 justify-center flex-col items-center md:items-end md:flex-row !pt-0 md:justify-start'>
          <div className='flex rounded-bs-md mbs-[-40px] border-[5px] mis-[-5px] border-be-0  border-backgroundPaper bg-backgroundPaper'>
            <Avatar
              variant='rounded'
              src={data?.profileImg || undefined}
              alt={data?.fullName || 'Usuario'}
              sx={{ width: 120, height: 120, fontSize: 36 }}
            >
              {!data?.profileImg ? getInitials(data?.fullName) : null}
            </Avatar>
          </div>
          <div className='flex is-full justify-start self-end flex-col items-center gap-6 sm-gap-0 sm:flex-row sm:justify-between sm:items-end '>
            <div className='flex flex-col items-center sm:items-start gap-2'>
              <Typography variant='h4'>{data?.fullName}</Typography>
              <div className='flex flex-wrap gap-6 justify-center sm:justify-normal'>
                <div className='flex items-center gap-2'>
                  {data?.designationIcon && <i className={data?.designationIcon} />}
                  <Typography className='font-medium'>{data?.designation}</Typography>
                </div>
                <div className='flex items-center gap-2'>
                  <i className='tabler-mail' />
                  <Typography className='font-medium'>{data?.location}</Typography>
                </div>
                <div className='flex items-center gap-2'>
                  <i className='tabler-user' />
                  <Typography className='font-medium'>{data?.joiningDate}</Typography>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Dialog>
  )
}

export default UserProfileHeader
