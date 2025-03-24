// 'use client'

// import React, { useState, useEffect } from 'react'
// import Grid from '@mui/material/Grid'
// import Card from '@mui/material/Card'
// import CardContent from '@mui/material/CardContent'
// import Typography from '@mui/material/Typography'
// import Box from '@mui/material/Box'
// import MenuItem from '@mui/material/MenuItem'
// import Button from '@mui/material/Button'
// import CustomTextField from '@core/components/mui/TextField'
// import Avatar from '@mui/material/Avatar'
// import IconButton from '@mui/material/IconButton'
// import SearchIcon from '@mui/icons-material/Search'
// import RemoveIcon from '@mui/icons-material/Remove'
// import PersonIcon from '@mui/icons-material/Person'
// import FileDownloadIcon from '@mui/icons-material/FileDownload'
// import TarjetahabienteTable from './TableReporte/TarjetahabienteTable'

// const TarjetabienteCliente = () => {
//   const [selectedCliente, setSelectedCliente] = useState('LEUDI ROSARIO')
//   const [searchTerm, setSearchTerm] = useState('')
//   const [totalTarjetahabientes, setTotalTarjetahabientes] = useState(18)
//   const [activeTarjetahabientes, setActiveTarjetahabientes] = useState(18)
//   const [inactiveTarjetahabientes, setInactiveTarjetahabientes] = useState(0)
  
//   // Simulated data for tarjetahabientes table
//   const [tarjetahabientes, setTarjetahabientes] = useState([
//     { 
//       id: 1, 
//       codigo: 'TH001', 
//       nombre: 'Juan Pérez', 
//       identificacion: '001-1234567-8', 
//       correo: 'juan.perez@ejemplo.com', 
//       estatus: 'Activo' 
//     },
//     { 
//       id: 2, 
//       codigo: 'TH002', 
//       nombre: 'María Rodríguez', 
//       identificacion: '002-9876543-2', 
//       correo: 'maria.rodriguez@ejemplo.com', 
//       estatus: 'Activo' 
//     },
//     { 
//       id: 3, 
//       codigo: 'TH003', 
//       nombre: 'Carlos López', 
//       identificacion: '003-5678901-2', 
//       correo: 'carlos.lopez@ejemplo.com', 
//       estatus: 'Inactivo' 
//     },
//     // More sample data...
//   ])
  
//   // Simulated clients list
//   const clientes = [
//     'LEUDI ROSARIO',
//     'EMPRESA ABC',
//     'CORPORACIÓN XYZ',
//     'GRUPO DELTA'
//   ]
  
//   const handleRefresh = () => {
//     // Simulate data refresh
//     console.log('Refreshing data for client:', selectedCliente)
//     // You would typically fetch data here
//   }
  
//   return (
//     <div>
//       {/* Header Cards */}
//       <Box sx={{ mb: 4 }}>
//         <Typography variant="h4" component="h1" sx={{ color: '#0288d1', mb: 3 }}>
//           Tarjetahabientes
//         </Typography>
        
//         <Grid container spacing={3}>
//           {/* Total Card */}
//           <Grid item xs={12} md={4}>
//             <Card elevation={2} sx={{ height: '100%' }}>
//               <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
//                   <Avatar sx={{ bgcolor: '#e0e0e0', mr: 2 }}>
//                     <PersonIcon color="primary" />
//                   </Avatar>
//                   <Box>
//                     <Typography variant="body2" color="text.secondary">
//                       Total
//                     </Typography>
//                     <Typography variant="h6" component="div" fontWeight="bold">
//                       {totalTarjetahabientes}
//                     </Typography>
//                   </Box>
//                 </Box>
//               </CardContent>
//             </Card>
//           </Grid>
          
//           {/* Activos Card */}
//           <Grid item xs={12} md={4}>
//             <Card elevation={2} sx={{ height: '100%' }}>
//               <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
//                   <Avatar sx={{ bgcolor: '#e0e0e0', mr: 2 }}>
//                     <PersonIcon color="info" />
//                   </Avatar>
//                   <Box>
//                     <Typography variant="body2" color="text.secondary">
//                       Activos
//                     </Typography>
//                     <Typography variant="h6" component="div" fontWeight="bold">
//                       {activeTarjetahabientes}
//                     </Typography>
//                   </Box>
//                 </Box>
//               </CardContent>
//             </Card>
//           </Grid>
          
//           {/* Inactivos Card */}
//           <Grid item xs={12} md={4}>
//             <Card elevation={2} sx={{ height: '100%' }}>
//               <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//                 <Box sx={{ display: 'flex', alignItems: 'center' }}>
//                   <Avatar sx={{ bgcolor: '#ffcdd2', mr: 2 }}>
//                     <PersonIcon sx={{ color: '#f44336' }} />
//                   </Avatar>
//                   <Box>
//                     <Typography variant="body2" color="text.secondary">
//                       Inactivos
//                     </Typography>
//                     <Typography variant="h6" component="div" fontWeight="bold">
//                       {inactiveTarjetahabientes}
//                     </Typography>
//                   </Box>
//                 </Box>
//               </CardContent>
//             </Card>
//           </Grid>
//         </Grid>
//       </Box>
      
//       {/* Filter Section */}
//       <Card sx={{ mb: 4 }}>
//         <CardContent>
//           <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
//             <Typography variant="h6" component="div">
//               Filtro
//             </Typography>
//             <IconButton>
//               <RemoveIcon />
//             </IconButton>
//           </Box>
          
//           <Grid container spacing={3} alignItems="flex-end">
//             <Grid item xs={12} md={4}>
//               <Typography variant="body2" sx={{ mb: 1 }}>
//                 Cliente
//               </Typography>
//               <CustomTextField
//                 select
//                 fullWidth
//                 value={selectedCliente}
//                 onChange={(e) => setSelectedCliente(e.target.value)}
//               >
//                 {clientes.map((cliente) => (
//                   <MenuItem key={cliente} value={cliente}>
//                     {cliente}
//                   </MenuItem>
//                 ))}
//               </CustomTextField>
//             </Grid>
            
//             <Grid item xs={12} md={6}>
//               <Typography variant="body2" sx={{ mb: 1 }}>
//                 Búsqueda
//               </Typography>
//               <CustomTextField
//                 fullWidth
//                 placeholder="Buscar..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 InputProps={{
//                   endAdornment: (
//                     <IconButton size="small">
//                       <SearchIcon />
//                     </IconButton>
//                   ),
//                 }}
//               />
//             </Grid>
            
//             <Grid item xs={12} md={2}>
//               <Button 
//                 variant="contained" 
//                 color="primary" 
//                 onClick={handleRefresh}
//                 sx={{ height: '40px' }}
//                 fullWidth
//               >
//                 Refrescar
//               </Button>
//             </Grid>
//           </Grid>
//         </CardContent>
//       </Card>
      
//       {/* Table Section */}
//       <TarjetahabienteTable data={tarjetahabientes} />
//     </div>
//   )
// }

// export default TarjetabienteCliente
