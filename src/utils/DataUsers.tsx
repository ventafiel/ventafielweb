'use serve'

import { useParams } from 'next/navigation'

export const modulos = JSON.parse(localStorage.getItem('Values')!).modulos

export const path = useParams()
