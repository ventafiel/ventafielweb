'use client'
import { useOptionContext } from '@/hooks/UseOptionContext'
import { useState } from 'react'

interface OptionProps {
  children: React.ReactElement | React.ReactElement[]
}

const Option = ({ children }: OptionProps) => {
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
