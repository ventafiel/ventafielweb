import { atom } from 'jotai'

import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

export const FromDateAtom = atom<Dayjs | null>(dayjs(new Date()))
