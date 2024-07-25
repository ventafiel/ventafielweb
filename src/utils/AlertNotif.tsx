// import Alert from '@mui/material/Alert'
// import { useState, useEffect } from 'react'

// =

// type Prop = {
//   open: boolean
//   onClose: () => void
//   message: string
//   type: string
// }

// const AlertNotif = ({ open, onClose, message ,type}: Prop) => {

//   const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
//     null
//   )

//   useEffect(()=>{
//     setAlert({ message: message, severity: type })

//   },[message, type])

//   return (
//     <>
//       {alert && (
//         <div
//           style={{
//             position: 'fixed',
//             top: 0,
//             left: 0,
//             right: 0,
//             zIndex: 9999,
//             padding: '10px',
//             display: 'flex',
//             justifyContent: 'center',
//             pointerEvents: 'none'
//           }}
//         >
//           <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity={type}>
//             {message}
//           </Alert>
//         </div>
//       )}
//     </>
//   )
// }

// export default AlertNotif
