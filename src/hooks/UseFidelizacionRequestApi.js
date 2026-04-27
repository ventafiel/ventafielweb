'use client'
import { useEffect, useMemo, useState } from 'react'

const UseFidelizacionHook = (fn, params) => {
  const [data, setData] = useState([])

  const [loading, setLoading] = useState(false)

  const paramsKey = useMemo(() => {
    if (params == null) return 'null'

    if (typeof params !== 'object') return String(params)

    try {
      return JSON.stringify(params)
    } catch {
      return String(params)
    }
  }, [params])

  const fetchData = async () => {
    setLoading(true)

    try {
      const response = await fn(params)

      setData(response)
    } catch (error) {
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [fn, paramsKey])

  const refresh = async () => fetchData()

  return { data, loading, refresh }
}

export default UseFidelizacionHook
