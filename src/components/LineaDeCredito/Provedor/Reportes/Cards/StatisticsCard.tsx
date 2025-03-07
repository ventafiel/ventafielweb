'use client'

import React from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import CustomAvatar from '@/@core/components/mui/Avatar'

interface StatisticsCardProps {
  title: string
  value: string
  icon: string
  iconColor: 'error' | 'primary' | 'secondary' | 'success' | 'warning' | 'info'
  chartColor: string
  chartData?: number[]
}

const StatisticsCard = ({ title, value, icon, iconColor, chartColor, chartData = [40, 10, 60, 40, 20, 70, 30] }: StatisticsCardProps) => {
  // Generate path data based on provided data points
  const generatePath = (data: number[]) => {
    const maxHeight = 80;
    const width = 300;
    const segmentWidth = width / (data.length - 1);
    
    // Normalize data to fit within SVG height
    const normalizedData = data.map(point => maxHeight - (point / 100 * maxHeight));
    
    // Create SVG path
    let path = `M0,${normalizedData[0]}`;
    
    for (let i = 1; i < normalizedData.length; i++) {
      const x = i * segmentWidth;
      const y = normalizedData[i];
      const prevX = (i - 1) * segmentWidth;
      const prevY = normalizedData[i - 1];
      
      // Create a smooth curve between points
      const cpX1 = prevX + segmentWidth / 3;
      const cpX2 = x - segmentWidth / 3;
      
      path += ` C${cpX1},${prevY} ${cpX2},${y} ${x},${y}`;
    }
    
    return path;
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <CustomAvatar skin='light' color={iconColor} variant='rounded' size={42}>
          <i className={`tabler-${icon} text-[26px]`} />
        </CustomAvatar>
        <Typography variant='h5' sx={{ mt: 2 }}>{value}</Typography>
        <Typography variant='body2' color='text.secondary'>{title}</Typography>
      </CardContent>
      <div style={{ height: '80px' }}>
        <svg width="100%" height="100%" viewBox="0 0 300 80" preserveAspectRatio="none">
          <path 
            d={generatePath(chartData)}
            fill="none" 
            stroke={chartColor} 
            strokeWidth="2" 
          />
        </svg>
      </div>
    </Card>
  )
}

export default StatisticsCard
