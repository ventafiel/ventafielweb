import { atom } from 'jotai'
import { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'

export const updatePlayList = atom(false)
export const resetPlayList = atom(true)
export const currentTutorialData = atom({})
