// import Typography from '@mui/material/Typography'

// import { Grid } from '@mui/material'
// import CardContent from '@mui/material/CardContent'
// import { useState } from 'react'

// import Dialog from '@mui/material/Dialog'
// import DialogTitle from '@mui/material/DialogTitle'
// import DialogContent from '@mui/material/DialogContent'
// import Button from '@mui/material/Button'
// import CustomTextField from '@core/components/mui/TextField'
// import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
// import { getAllCountries, getAllCities, getAllStates } from '@/libs/FidelizacionApi/FidelizacionRequestApi'

// // import type { SecuenciasTypes } from '@/types/apps/Comprobantes/Secuencias'

// import DialogCloseButton from '@components/utils/DialogCloseButton'

// type Prop = {
//   open: boolean
//   onClose: () => void
// }
// interface Country {
//   countryId: number
//   country: string
//   countryCode: string
// }

// const DialogCreateSucursales = ({ open, onClose }: Prop) => {
//   const handleClose = () => {
//     onClose()
//   }

//   const [pais, setPais] = useState<number>(68)

//   const datacontries = UseFidelizacionRequestApi(getAllCountries)

//   // InsertNewSucursal

//   const countryOptions = UseFidelizacionRequestApi(getAllCountries).data as Country[]

//   return (
//     <>
//       <Dialog
//         onClose={handleClose}
//         aria-labelledby='customized-dialog-title'
//         open={open}
//         sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
//       >
//         <DialogTitle
//           id='customized-dialog-title'
//           sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
//         >
//           <Typography variant='h3' component='span'>
//             Crear Sucursal
//           </Typography>
//           <Typography>Creacion de Nueva Sucursal</Typography>

//           <DialogCloseButton
//             onClick={handleClose}
//             disableRipple
//             sx={{ position: 'absolute', top: '8px', right: '8px' }}
//           >
//             <i className='tabler-x' />
//           </DialogCloseButton>
//         </DialogTitle>

//         <DialogContent>
//           <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
//             <Grid container spacing={6}>
//               <Grid item xs={12} sm={2} md={6} lg={4}>
//                 <CustomTextField label='RNC Sucursal' fullWidth placeholder='Enter your email' />
//               </Grid>
//               <Grid item xs={12} sm={2} md={6} lg={8}>
//                 <CustomTextField label='Nombre' fullWidth placeholder='Enter your email' />
//               </Grid>
//               <Grid item xs={12} sm={8} md={6} lg={12}>
//                 <CustomTextField label='Linea de texto 2' fullWidth placeholder='Enter your email' />
//               </Grid>
//               <Grid item xs={12} sm={8} md={6} lg={12}>
//                 <CustomTextField label='Linea de texto 3' fullWidth placeholder='Enter your email' />
//               </Grid>
//               <Grid item xs={12} sm={8} md={6} lg={12}>
//                 <CustomTextField label='Linea de texto 1' fullWidth placeholder='Enter your email' />
//               </Grid>
//               <Grid item xs={12} sm={8} md={6} lg={4}>
//                 <CustomTextField
//                   select
//                   id='select-country'
//                   value={pais}
//                   onChange={e => setPais(Number(e.target.value))}
//                   className='is-[250px]'
//                   SelectProps={{ displayEmpty: true }}

//                   // onClick={() => handleSelectCountryClick(parmas, getAllStates)}
//                 >
//                   {countryOptions.map(option => (
//                     <MenuItem key={option.countryId} value={option.countryId}>
//                       {option.country}
//                     </MenuItem>
//                   ))}
//                 </CustomTextField>{' '}
//               </Grid>
//               <Grid item xs={12} sm={8} md={6} lg={4}>
//                 <CustomTextField label='Estado' fullWidth placeholder='Enter your email' />
//               </Grid>
//               <Grid item xs={12} sm={8} md={6} lg={4}>
//                 <CustomTextField label='Ciudad' fullWidth placeholder='Enter your email' />
//               </Grid>

//               <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
//                 <Button onClick={handleClose} variant='tonal'>
//                   Guardar
//                 </Button>
//                 <Button onClick={handleClose} variant='tonal' color='secondary'>
//                   Cancelar
//                 </Button>
//               </Grid>
//             </Grid>
//           </CardContent>
//         </DialogContent>
//       </Dialog>
//     </>
//   )
// }

// export default DialogCreateSucursales
