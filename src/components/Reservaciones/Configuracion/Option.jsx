'use client'
import { useOptionContext } from '@/hooks/UseOptionContext'
import { useState } from 'react'

const Option = ({ children }) => {
  const [selectedOption, setSelectedOption] = useState('restaurante')

  const setOption = option => {
    setSelectedOption(option)
  }

  return (
    <useOptionContext.Provider
      value={{
        selectedOption,
        setOption
      }}
    >
      {children}
    </useOptionContext.Provider>
  )
}

export default Option
