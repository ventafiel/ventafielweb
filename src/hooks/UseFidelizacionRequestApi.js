'use client'
import { useEffect, useState } from 'react'

const UseFidelizacionHook = (fn, params) => {
  const [data, setData] = useState([])

  const [loading, setLoading] = useState(false)

  const fetchData = async () => {
    setLoading(true)

    try {
      const response = await fn(params)

      //console.log('Esta es la respuseta de la respuesta', response)
      setData(response)
    } catch (error) {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const refresh = async () => fetchData()

  return { data, loading, refresh }
}

export default UseFidelizacionHook
