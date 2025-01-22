import { atomWithStorage } from 'jotai/utils'

// import { atom } from 'jotai'

export const moduleFromAtom = atomWithStorage<string>('moduleFrom', '')
