// 'use client'
// import { useEffect, useState } from 'react'
// import { Clientes } from '../types/apps/Tickets/Clientes.ts'

// const UseClientsRequestHook = (fn, params) => {
//   const [data, setData] = useState<Clientes[]>()

//   const [loading, setLoading] = useState(false)

//   const fetchData = async () => {
//     setLoading(true)

//     try {
//       const response = await fn(params)

//       setData(response.Clientes)
//     } catch (error) {
//     } finally {
//       setLoading(false)
//     }
//   }

//   useEffect(() => {
//     fetchData()
//   }, [])

//   const refresh = async () => fetchData()

//   return { data, loading, refresh }
// }

// export default UseClientsRequestHook
