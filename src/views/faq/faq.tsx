'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'

// Type Imports

// Component Imports
// import FaqHeader from '@views/pages/faq/FaqHeader'
import Faqs from '@/views/faq/Faqs'
import FaqFooter from '@/views/faq/FaqFooter'

const FAQ = ({ data }: { data: any[] }) => {
  // States
  const [searchValue] = useState('')

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        {/* <FaqHeader searchValue={searchValue} setSearchValue={setSearchValue} /> */}
      </Grid>
      <Grid item xs={12}>
        <Faqs faqData={data} searchValue={searchValue} />
      </Grid>
      <Grid item xs={12}>
        <FaqFooter />
      </Grid>
    </Grid>
  )
}

export default FAQ
