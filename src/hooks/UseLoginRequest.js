'use client'

import { useEffect, useState, useCallback } from 'react'

const UseFidelizacionHook = (fn, params) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)

    try {
      const response = await fn(params)

      setData(response)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }, [fn, params])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const refresh = async () => fetchData()

  return { data, loading, refresh }
}

export default UseFidelizacionHook
