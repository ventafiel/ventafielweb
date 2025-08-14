import * as React from 'react';

// import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';

// import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';

import Divider from '@mui/material/Divider';

// import { Card, /*CardHeader,*/ CardContent, Typography, Divider  } from '@mui/material'
import type { ColumnType, TaskType } from '@/types/apps/kanbanTypes';

// import { grey } from '@mui/material/colors';

import NegotiationCardTotal from '@/components/Negotiations/NegotiationCardTotal'




type props = {
  columns: ColumnType[],
  tasks: TaskType[]
}

const KanbanCards = (props: props) => {

  function formatMonto(monto: number): string {
  return monto.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Grid container spacing={2} direction="row"
        sx={{
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Divider orientation="vertical" variant="middle" flexItem />
        {props.columns.map((column) => (
          <>
          <React.Fragment key={column.id}>
            <Grid item xs={1.3}>
              <NegotiationCardTotal column={column} tasklength={props.tasks.filter(task => column.id === task.phaseId).length} taskMonto={formatMonto(props.tasks.filter(task => column.id === task.phaseId).reduce((a, b) => a + (b.PlanPrice ?? 0), 0))}/>
            </Grid>
            <Divider orientation="vertical" variant="middle" flexItem />
          </React.Fragment>
          </>
        ))}
        

      </Grid>
    </Box>
  );
};

export default KanbanCards;

