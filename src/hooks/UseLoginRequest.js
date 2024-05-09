'use client'

import { useEffect, useState } from 'react'

const UseLoginHook = (fn, params) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)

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
  }, [])
  const refresh = async () => fetchData()

  return { data, loading, refresh }
}

export default UseLoginHook
