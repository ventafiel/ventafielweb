'use client'
import { useOptionContext } from '@/hooks/UseOptionContext'
import { ReactNode, useState } from 'react'

const Option = ({ children }: { children: ReactNode }) => {
  const [selectedOption, setSelectedOption] = useState('restaurante')

  const setOption = (option: string) => {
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
