'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import type { categoriesWithOffersType } from '@/types/apps/Offers/categoriesWithOffers'

import { GetcategoriesWithOffers } from '@/libs/OffersApi/categoriaRequest'

import { useState, useEffect } from 'react'
import DialogCrearOferta from '@/components/Offers/DialogCrearOferta'
import type { OfertasType } from '@/types/apps/Offers/Oferta'

function Listado() {
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [dataOffer, setDataOffer] = useState<OfertasType>()
  const [updateTrigger, setUpdateTrigger] = useState(false)

  const handleClickOpen = (rowdata: any) => {
    setDataOffer(rowdata)
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = () => {
    setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
    setOpenCreate(false)
  }

  const [data, setData] = useState<categoriesWithOffersType[]>([])

  useEffect(() => {
    GetcategoriesWithOffers(empresaId).then(data => {
      setData(data)
    })
  }, [empresaId, updateTrigger])

  return (
    <>
      <DialogCrearOferta
        open={openCreate}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        data={dataOffer}
        type={1}
      />
      <Card style={{ marginBottom: '20px' }}>
        {data.length > 0 ? (
          data.map(
            categoryData =>
              categoryData.offertsIdDTOs.length > 0 &&
              categoryData.categoryWithId.estado == 'ACT' && (
                <CardContent key={categoryData.categoryWithId.id}>
                  <Grid container spacing={6}>
                    <Grid item xs={12}>
                      <Typography fontSize={30} fontWeight={500}>
                        {categoryData.categoryWithId.nombre}
                      </Typography>
                      <Grid
                        container
                        spacing={2}
                        alignItems='center'
                        style={{ overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: '16px' }}
                      >
                        {categoryData.offertsIdDTOs.map(offer => (
                          <Grid item key={offer.id}>
                            <img src={offer.img1} alt={offer.nombre} width={200} />
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>

                    <Grid item xs={12}>
                      <Button variant='tonal' onClick={() => handleClickOpen(categoryData.categoryWithId)}>
                        Modificar Categoria
                      </Button>
                    </Grid>
                  </Grid>
                </CardContent>
              )
          )
        ) : (
          <div>No hay nada que mostrar</div>
        )}
      </Card>
    </>
  )
}

export default Listado
