import * as React from 'react';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';

import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores';
import YearSelector from '@/components/Years, Moths & Days selectors/YearSelector';
import GlobalSearcher from '@/components/GlobalSearcher'
import OpenNewDrawerForCreationButton from '@/components/OpenNewDrawerForCreationButton'

// import { TraduccionPages } from '@/utils/TraduccionPages';

// import { useParams } from 'next/navigation';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: (theme.vars ?? theme).palette.text.secondary,
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027',
  }),
}));


type props = {
  handleSellerSelected : (selectedSellerId: string) => void;
  onYearChanged: (newYear: number) => void;
  onGlobalSearchChanged: (value: (string | number)) => void;
  onDrawerOpened: (isOpen: boolean) => void;
}

const KanbanFilters = ({ handleSellerSelected, onYearChanged, onGlobalSearchChanged, onDrawerOpened }: props) => {
 // const params = useParams();

  const handleSellerSelect = (selectedSellerId: string) => {

    handleSellerSelected(selectedSellerId);

    // setSeller(selectedSellerId)

    // getfilterdatos(selectedSellerId, typePlanFilter)
  }

  const onYearChange = (newYear: number) => {

    onYearChanged(newYear);

        // setYearFilter(newYear)
  }

  const HandleSearchChange = (value: (string | number)) => {

    onGlobalSearchChanged(value);

    // setGlobalFilter(value)
  }

  const HandleDrawerOpen = (isOpen : boolean) => {

    onDrawerOpened(isOpen);

  }

  return (

    // <div>
    //   <h2>Kanban Filters</h2>
    //   {/* Add filter options here */}
    // </div>
     <Box sx={{ flexGrow: 1 }}>
      <Grid container spacing={3} direction="row"
        sx={{
          justifyContent: "end",
          alignItems: "center",
        }}
      >
         <Grid item xs={2.3} >
          <Item>
            <YearSelector /*label={TraduccionPages(params).AppModule.Encabezado.Titulos[1]}*/ setYear={onYearChange} />
          </Item>
        </Grid>
        <Grid item xs={4.56} >

        </Grid>
        <Grid item xs={2.33}>
          <Item>
            <CustomSelectVendedores label="" supervisor={0} onSellerSelect={handleSellerSelect} />
          </Item>
        </Grid>
        <Grid item xs={2.31}>
          <Item>
            <GlobalSearcher onChange={(value) => HandleSearchChange(value)} />
          </Item>
        </Grid>
          <Grid item xs={0.5}>
          <Item>
            <OpenNewDrawerForCreationButton onClick={(isOpen) => HandleDrawerOpen(isOpen)} />
          </Item>
        </Grid>
      </Grid>
    </Box>
  );
};

export default KanbanFilters;
