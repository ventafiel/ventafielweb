import { Button, Typography, Box, CardHeader } from '@mui/material'

interface BannerReferidosProps {
  onCrearReferido: () => void
}

const BannerReferidos = ({ onCrearReferido }: BannerReferidosProps) => (
  <Box display="flex" alignItems="center" justifyContent="start" sx={{ background: '#fafbfc', borderRadius: 3, p: 3, mb: 3 }}>
    <CardHeader
                  title={<img src="https://i.ibb.co/xqs3hv8m/Illustrations.png" alt="Uber" style={{ height: 300 }} />}
                  className='pbe-0'
                />
    {/* <Box sx={{ minWidth: 120, mr: 3 }}>
      <Image src="https://i.ibb.co/ccmN7dm1/test-new-1.png" alt="Wallet" width={100} height={100} />
    </Box> */}
    <Box flex={1}>
      <Typography variant="h4" sx={{ fontWeight: 500 }}>
        Recomienda nuestra suite Ventafiel y recibe 
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 500 }}>
        un 15% de cash back de lo que contraten tus 
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 500 }}>
        referidos
      </Typography>
      <br />
      <Button variant="contained" color="primary" sx={{ ml: 4 }} onClick={onCrearReferido}>
      + Crear Referido
      </Button>
    </Box>
    <br />
    
  </Box>
)

export default BannerReferidos
