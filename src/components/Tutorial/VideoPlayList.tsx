'use client'

// Component Imports
import VerticalNav, { Menu, MenuItem, SubMenu } from '@menu/vertical-menu'

// Hook
import { useEffect, useState } from 'react'
import { Card, Grid, Typography } from '@mui/material'
import type { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'
import OptionMenu from '@/@core/components/option-menu'
import EditTutorialDrawer from '@/components/Tutorial/EditTutorialDrawer'

// import { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'
import { DeleteTutorial } from '@/libs/Tutorial/TutorialRequestApi'
import { useAtom } from 'jotai'
import { updatePlayList, currentTutorialData, resetPlayList } from './atom'

type props = {
  dataPlayList: TutorialTypes[]
}

const VideoList = ({ dataPlayList }: props) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const [openedit, setOpenEdit] = useState(false)
  const [currentData, setCurrentData] = useState({})
  const [currentParams, SetCurrentParams] = useState<TutorialTypes>({})

  const [selectedItem, setSelectedItem] = useState(0)
  const [update, setUpdatePlayList] = useAtom(updatePlayList)
  const [, setCurrentTutorialData] = useAtom(currentTutorialData)
  const [reset, setResetPlayList] = useAtom(resetPlayList)
  const [duracionTotal, setDuracionTotal] = useState(0)

  const CalculateTotalTime = (duracion: string) => {
    const [hours, minutes, seconds] = duracion.split(':').map(Number)

    const totalSeconds = hours * 3600 + minutes * 60 + seconds

    setDuracionTotal(prevTotalTime => prevTotalTime + totalSeconds)
  }

  useEffect(() => {
    setDuracionTotal(0)
  }, [update])

  useEffect(() => {
    if (reset) {
      const index = 1

      setCurrentTutorialData(dataPlayList[0])

      setCurrentTutorialData({ ...dataPlayList[0], index })
    }

    dataPlayList.map(item => {
      CalculateTotalTime(item.duracion ?? '')
    })
  }, [dataPlayList])

  const handleMenuItemClick = (item: TutorialTypes, indice: number) => {
    const index = indice + 1

    setSelectedItem(index)
    setCurrentTutorialData(item)
    setCurrentTutorialData({ ...item, index })
    setResetPlayList(false)
  }

  const handleOpenEditDrawer = () => {
    setOpenEdit(prev => !prev)
  }

  useEffect(() => {
    if (currentParams.id) {
      handleDelete()
    }
  }, [currentParams])

  const handleDelete = () => {
    const params = {
      id: currentParams.id,

      producto: currentParams.producto
    }

    DeleteTutorial(params).then(() => {
      setUpdatePlayList(prev => !prev)
    })
  }

  return (
    <>
      <EditTutorialDrawer
        open={openedit}
        setOpen={setOpenEdit}
        titulo='Editar Tutorial'
        data={currentData}
        updateTable={() => { }}
      />
      <Card className='max-h-[600px] overflow-y-auto'>
        <VerticalNav width={360} customStyles={{ height: 'auto' }}>
          <Menu
            menuItemStyles={{
              button: ({ open, level }) => ({
                ...(level === 1 && { paddingInlineStart: '20px' }),
                paddingBlock: '12px',
                fontWeight: open ? 500 : 400,
                ':hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.1)'
                }
              })
            }}
          >
            <SubMenu
              label={`${selectedItem} / ${dataPlayList.length} | ${duracionTotal <= 60 ? duracionTotal + ' seg' : duracionTotal < 3600 ? (duracionTotal / 60).toFixed(1) + ' min' : (duracionTotal / 60 / 60).toFixed(1) + ' hor'}`}
              rootStyles={{ background: '#2F2B3D0F' }}
              defaultOpen={true}
            >
              {dataPlayList?.map((item, index) => (
                <MenuItem
                  key={index}
                  onClick={() => handleMenuItemClick(item, index)}
                  rootStyles={{
                    background:
                      selectedItem === index + 1
                        ? 'linear-gradient(to left, rgba(67, 93, 255, 0.7), rgba(67, 93, 255, 1))'
                        : '#ffffff'
                  }}
                >
                  <Grid container spacing={2}>
                    <Grid item xs={10}>
                      <div>
                        <Typography
                          variant='h6'
                          sx={{
                            color: selectedItem === index + 1 ? '#ffffff' : '#000000'
                          }}
                        >
                          {index + 1}. {item.titulo}
                        </Typography>
                        <Typography
                          variant='body2'
                          sx={{
                            color: selectedItem === index + 1 ? '#ffffff' : '#000000'
                          }}
                        >
                          {item.duracion}
                        </Typography>
                      </div>
                    </Grid>
                    {
                      valor.correo == "abalaguer@tennosbusiness.com" || valor.correo == "pruebaproveerdor@magycorp.com" ? (
                        <Grid item xs={2}>
                          <OptionMenu
                            iconClassName='text-[22px] text-textSecondary'
                            options={[
                              {
                                text: 'Editar',
                                icon: 'tabler-edit text-[22px]',
                                menuItemProps: {
                                  className: 'flex items-center gap-2 text-textSecondary',
                                  onClick: async () => {
                                    setCurrentData(item)
                                    handleOpenEditDrawer()
                                  }
                                }
                              },
                              {
                                text: 'Eliminar',
                                icon: 'tabler-trash text-[22px]',
                                menuItemProps: {
                                  className: 'flex items-center gap-2 text-textSecondary',
                                  onClick: () => {
                                    SetCurrentParams({ ...currentData, id: item.id, producto: item.producto })
                                  }
                                }
                              }
                            ]}
                          />
                        </Grid>
                      ) : (
                        <></>
                      )
                    }
                  </Grid>
                </MenuItem>
              ))}
            </SubMenu>
          </Menu>
        </VerticalNav>
      </Card >
    </>
  )
}

export default VideoList
