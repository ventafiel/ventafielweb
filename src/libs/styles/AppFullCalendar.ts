'use client'

// MUI imports
import { alpha, styled } from '@mui/material/styles'
import type { Theme } from '@mui/material/styles'

// Styled Components
const AppFullCalendar = styled('div')(({ theme }: { theme: Theme }) => ({
  display: 'flex',
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  '& .fc': {
    zIndex: 1,

    '.fc-col-header, .fc-daygrid-body, .fc-scrollgrid-sync-table, .fc-timegrid-body, .fc-timegrid-body table': {
      width: '100% !important'
    },

    // Toolbar
    '& .fc-toolbar': {
      flexWrap: 'wrap',
      flexDirection: 'row !important',
      '&.fc-header-toolbar': {
        gap: theme.spacing(2),
        marginBottom: theme.spacing(6)
      },
      '& .fc-sidebarToggle-button': {
        color: `${theme.palette.text.secondary} !important`,
        marginInlineEnd: theme.spacing(2)
      },
      '& .fc-button-group:has(.fc-next-button)': {
        marginInlineStart: theme.spacing(2)
      },
      '.fc-prev-button, & .fc-next-button': {
        display: 'flex',
        backgroundColor: 'transparent',
        padding: theme.spacing(1.5),
        border: '0px',
        '& .fc-icon': {
          color: 'var(--mui-palette-text-primary)',
          fontSize: '1.25rem'
        },
        '&:hover, &:active, &:focus': {
          boxShadow: 'none !important',
          backgroundColor: 'transparent !important'
        }
      },
      '& .fc-toolbar-chunk:first-of-type': {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        rowGap: theme.spacing(2),
        [theme.breakpoints.down('md')]: {
          '& div:first-of-type': {
            display: 'flex',
            alignItems: 'center'
          }
        }
      },
      '& .fc-button': {
        '&:active, .&:focus': {
          boxShadow: 'none'
        }
      },
      '& .fc-button-group': {
        '& .fc-button': {
          textTransform: 'capitalize',
          '&:focus': {
            boxShadow: 'none'
          }
        },
        '& .fc-button-primary': {
          '&:not(.fc-prev-button):not(.fc-next-button)': {
            ...theme.typography.button,
            textTransform: 'capitalize',
            backgroundColor: 'var(--mui-palette-primary-lightOpacity)',
            padding: theme.spacing(1.75, 4),
            color: theme.palette.primary.main,
            borderColor: 'transparent',
            '&.fc-button-active, &:hover': {
              color: theme.palette.primary.main,
              backgroundColor: `rgb(${theme.vars.palette.primary.mainChannel} / 0.24)`
            }
          }
        },
        '& .fc-sidebarToggle-button': {
          border: 0,
          lineHeight: 0.8,
          borderColor: 'transparent',
          paddingBottom: '0 !important',
          backgroundColor: 'transparent !important',
          marginLeft: `${theme.spacing(-2)} !important`,
          padding: `${theme.spacing(1.275, 2)} !important`,
          '&:focus': {
            outline: 0,
            boxShadow: 'none'
          },
          '&:not(.fc-prev-button):not(.fc-next-button):hover': {
            backgroundColor: 'transparent !important'
          },
          '& + div': {
            marginLeft: 0
          }
        },
        '.fc-dayGridMonth-button, .fc-timeGridWeek-button, .fc-timeGridDay-button, & .fc-listMonth-button': {
          padding: theme.spacing(2.2, 6),

          '&:last-of-type, &:first-of-type': {
            borderRadius: theme.shape.borderRadius
          },
          '&:first-of-type': {
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0
          },
          '&:last-of-type': {
            borderTopLeftRadius: 0,
            borderBottomLeftRadius: 0
          }
        }
      },
      '& > * > :not(:first-of-type)': {
        marginLeft: 0
      },
      '& .fc-toolbar-title': {
        marginInline: theme.spacing(4),
        ...theme.typography.h4
      },
      '.fc-button:empty:not(.fc-sidebarToggle-button), & .fc-toolbar-chunk:empty': {
        display: 'none'
      }
    },

    // Calendar head & body common
    '& tbody td, & thead th': {
      borderColor: theme.palette.divider,
      '&.fc-col-header-cell': {
        borderLeft: 0,
        borderRight: 0
      },
      '&[role="presentation"]': {
        borderRightWidth: 0
      }
    },

    // Event Colors
    '& .fc-event': {
      '& .fc-event-title-container, .fc-event-main-frame': {
        lineHeight: 1,
        display: 'flex',
        alignItems: 'center',
        width: '100%'
      },
      '&:not(.fc-list-event)': {
        '&.event-bg-primary': {
          border: 0,
          color: theme.palette.primary.main,

          // backgroundColor: bgColors.primaryLight.backgroundColor,
          backgroundColor: `rgb(${theme.vars.palette.primary.mainChannel} / 0.16)`,
          '& .fc-event-title, & .fc-event-time': {
            ...theme.typography.caption,
            fontWeight: 500,
            color: theme.palette.primary.main,
            padding: 0
          }
        },
        '&.event-bg-success': {
          border: 0,
          color: theme.palette.success.main,

          // backgroundColor: bgColors.successLight.backgroundColor,
          backgroundColor: `rgb(${theme.vars.palette.success.mainChannel} / 0.16)`,
          '& .fc-event-title, & .fc-event-time': {
            ...theme.typography.caption,
            fontWeight: 500,
            color: theme.palette.success.main,
            padding: 0
          }
        },
        '&.event-bg-error': {
          border: 0,
          color: theme.palette.error.main,

          // backgroundColor: bgColors.errorLight.backgroundColor,
          backgroundColor: `rgb(${theme.vars.palette.error.mainChannel} / 0.16)`,
          '& .fc-event-title, & .fc-event-time': {
            ...theme.typography.caption,
            fontWeight: 500,
            color: theme.palette.error.main,
            padding: 0
          }
        },
        '&.event-bg-warning': {
          border: 0,
          color: theme.palette.warning.main,

          // backgroundColor: bgColors.warningLight.backgroundColor,
          backgroundColor: `rgb(${theme.vars.palette.warning.mainChannel} / 0.16)`,
          '& .fc-event-title, & .fc-event-time': {
            ...theme.typography.caption,
            fontWeight: 500,
            color: theme.palette.warning.main,
            padding: 0
          }
        },
        '&.event-bg-info': {
          border: 0,
          color: theme.palette.info.main,

          // backgroundColor: bgColors.infoLight.backgroundColor,
          backgroundColor: `rgb(${theme.vars.palette.info.mainChannel} / 0.16)`,
          '& .fc-event-title, & .fc-event-time': {
            ...theme.typography.caption,
            fontWeight: 500,
            color: theme.palette.info.main,
            padding: 0
          }
        }
      },
      '&.event-bg-primary': {
        '& .fc-list-event-dot': {
          borderColor: theme.palette.primary.main,
          backgroundColor: theme.palette.primary.main
        },
        '&:hover td': {
          backgroundColor: `rgb(${theme.vars.palette.primary.mainChannel} / 0.16)`
        }
      },
      '&.event-bg-success': {
        '& .fc-list-event-dot': {
          borderColor: theme.palette.success.main,
          backgroundColor: theme.palette.success.main
        },
        '&:hover td': {
          backgroundColor: `rgb(${theme.vars.palette.success.mainChannel} / 0.16)`
        }
      },
      '&.event-bg-error': {
        '& .fc-list-event-dot': {
          borderColor: theme.palette.error.main,
          backgroundColor: theme.palette.error.main
        },
        '&:hover td': {
          backgroundColor: `rgb(${theme.vars.palette.error.mainChannel} / 0.16)`
        }
      },
      '&.event-bg-warning': {
        '& .fc-list-event-dot': {
          borderColor: theme.palette.warning.main,
          backgroundColor: theme.palette.warning.main
        },
        '&:hover td': {
          backgroundColor: `rgb(${theme.vars.palette.warning.mainChannel} / 0.16)`
        }
      },
      '&.event-bg-info': {
        '& .fc-list-event-dot': {
          borderColor: theme.palette.info.main,
          backgroundColor: theme.palette.info.main
        },
        '&:hover td': {
          backgroundColor: `rgb(${theme.vars.palette.info.mainChannel} / 0.16)`
        }
      },
      '&.fc-daygrid-event': {
        marginLeft: '0px',
        marginRight: '0px',
        borderRadius: '500px'
      }
    },

    '& .fc-view-harness': {
      minHeight: '650px',
      margin: theme.spacing(0, -6)
    },

    // Calendar Head
    '& .fc-col-header': {
      '& .fc-col-header-cell': {
        fontSize: '.875rem',
        color: theme.palette.text.primary,
        '& .fc-col-header-cell-cushion': {
          ...theme.typography.body1,
          fontWeight: 500,
          padding: theme.spacing(2),
          textDecoration: 'none !important'
        }
      }
    },

    // Daygrid
    '& .fc-scrollgrid-section-liquid > td': {
      borderBottom: 0
    },
    '& .fc-daygrid-event-harness': {
      '& .fc-event': {
        padding: theme.spacing(1, 3),
        borderRadius: 4
      },
      '&:not(:last-of-type)': {
        marginBottom: theme.spacing(2.5)
      }
    },
    '& .fc-daygrid-day-bottom': {
      marginTop: theme.spacing(1.2)
    },
    '& .fc-daygrid-day': {
      padding: '8px',
      '& .fc-daygrid-day-top': {
        flexDirection: 'row'
      }
    },
    '& .fc-scrollgrid': {
      borderColor: theme.palette.divider,
      borderInlineStart: 0
    },
    '& .fc-day-past, & .fc-day-future': {
      '&.fc-daygrid-day-number': {
        color: theme.palette.text.disabled
      }
    },
    '& .fc-daygrid-day-events': {
      marginTop: theme.spacing(2)
    },

    // All Views Event
    '& .fc-daygrid-day-number, & .fc-timegrid-slot-label-cushion, & .fc-list-event-time': {
      textDecoration: 'none !important'
    },
    '& .fc-daygrid-day-number': {
      color: `${theme.palette.text.secondary} !important`
    },
    '& .fc-timegrid-slot-label-cushion, & .fc-list-event-time': {
      color: `${theme.palette.text.primary} !important`
    },
    '& .fc-day-today:not(.fc-popover)': {
      backgroundColor: 'var(--mui-palette-action-hover)'
    },

    // WeekView
    '& .fc-timegrid': {
      '& .fc-scrollgrid-section': {
        '& .fc-col-header-cell, & .fc-timegrid-axis': {
          borderLeft: 0,
          borderRight: 0,
          background: 'transparent',
          borderColor: theme.palette.divider
        },
        '& .fc-timegrid-axis': {
          borderColor: theme.palette.divider
        },
        '& .fc-timegrid-axis-frame': {
          justifyContent: 'center',
          padding: theme.spacing(2),
          alignItems: 'flex-start'
        }
      },
      '& .fc-timegrid-axis': {
        '&.fc-scrollgrid-shrink': {
          '& .fc-timegrid-axis-cushion': {
            ...theme.typography.body2,
            padding: 0,
            textTransform: 'capitalize',
            color: theme.palette.text.disabled
          }
        }
      },
      '& .fc-timegrid-slots': {
        '& .fc-timegrid-slot': {
          height: '3rem',
          borderColor: theme.palette.divider,
          '&.fc-timegrid-slot-label': {
            borderRight: 0,
            padding: theme.spacing(2),
            verticalAlign: 'top'
          },
          '&.fc-timegrid-slot-lane': {
            borderLeft: 0
          },
          '& .fc-timegrid-slot-label-frame': {
            textAlign: 'center',
            '& .fc-timegrid-slot-label-cushion': {
              display: 'block',
              padding: 0,
              ...theme.typography.body2,
              textTransform: 'uppercase'
            }
          }
        }
      },
      '& .fc-timegrid-divider': {
        display: 'none'
      },
      '& .fc-timegrid-event': {
        boxShadow: 'none'
      },
      '.fc-timegrid-col-events': {
        margin: 0,
        '& .fc-event-main-frame': {
          padding: theme.spacing(2)
        }
      }
    },

    // List View
    '& .fc-list': {
      border: 'none',
      '& th[colspan="3"]': {
        position: 'relative'
      },
      '& .fc-list-day-cushion': {
        background: 'transparent',
        padding: theme.spacing(2, 4)
      },
      '.fc-list-event': {
        cursor: 'pointer',
        '&:hover': {
          '& td': {
            // backgroundColor: `rgba(${theme.palette.customColors.main}, 0.04)`
          }
        },
        '& td': {
          borderColor: theme.palette.divider
        }
      },
      '& .fc-list-event-graphic': {
        padding: theme.spacing(2)
      },
      '& .fc-list-day': {
        backgroundColor: theme.vars.palette.action.hover,

        '& .fc-list-day-text, & .fc-list-day-side-text': {
          ...theme.typography.body1,
          fontWeight: 500,
          textDecoration: 'none'
        },

        '&  >  *': {
          background: 'none',
          borderColor: theme.palette.divider
        }
      },
      '& .fc-list-event-title': {
        ...theme.typography.body1,
        color: `${theme.palette.text.secondary} !important`,
        padding: theme.spacing(2, 4, 2, 2)
      },
      '& .fc-list-event-time': {
        ...theme.typography.body1,
        color: `${theme.palette.text.secondary} !important`,
        padding: theme.spacing(2, 4)
      },
      '.fc-list-table tbody > tr:first-child th': {
        borderTop: '1px solid var(--mui-palette-divider)'
      },
      '.fc-list-table': {
        borderBottom: '1px solid var(--mui-palette-divider)'
      }
    },

    // Popover
    '& .fc-popover': {
      zIndex: 20,
      '[data-skin="bordered"] &': {
        boxShadow: 'none'
      },
      boxShadow: 1,
      borderColor: theme.palette.divider,
      background: theme.palette.background.paper,
      '& .fc-popover-header': {
        padding: theme.spacing(2),
        background: theme.palette.action.hover,
        '& .fc-popover-title, & .fc-popover-close': {
          color: theme.palette.text.primary
        }
      },
      '& .fc-popover-body': {
        '& *:not(.fc-event-main):not(:last-of-type)': {
          marginBottom: theme.spacing(1.2)
        }
      }
    },

    // Media Queries
    [theme.breakpoints.up('md')]: {
      '& .fc-sidebarToggle-button': {
        display: 'none'
      },
      '& .fc-toolbar-title': {
        marginLeft: 0
      }
    }
  },

  // Estilos exclusivos del calendario CRM; los demás calendarios conservan su diseño.
  '&.negotiations-calendar': {
    '--crm-calendar-accent': '#7519f7',
    width: '100%',
    minWidth: 0,
    '& .crm-calendar-content': { width: '100%', minWidth: 0, borderRadius: 12, overflow: 'hidden' },
    '& .crm-calendar-toolbar': {
      display: 'grid',
      gridTemplateColumns: 'minmax(300px, 1fr) auto minmax(200px, 1fr)',
      alignItems: 'center',
      gap: theme.spacing(3),
      padding: theme.spacing(4, 3, 2.5)
    },
    '& .crm-calendar-navigation, & .crm-calendar-actions': {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1)
    },
    '& .crm-calendar-navigation': { minWidth: 0 },
    '& .crm-calendar-navigation .MuiIconButton-root': { color: theme.palette.text.primary },
    '& .crm-calendar-actions': { justifyContent: 'flex-end' },
    '& .crm-calendar-today': {
      minWidth: 48,
      backgroundColor: alpha('#7519f7', 0.1),
      color: 'var(--crm-calendar-accent)',
      '&:hover': { backgroundColor: alpha('#7519f7', 0.18) }
    },
    '& .crm-calendar-title': {
      minWidth: 0,
      paddingInline: theme.spacing(2),
      fontSize: '.875rem',
      fontWeight: 700,
      textTransform: 'capitalize',
      whiteSpace: 'nowrap',
      '& .MuiButton-endIcon i': { fontSize: '1rem' }
    },
    '& .crm-calendar-seller .MuiInputBase-root': { height: 34, borderRadius: 6 },
    '& .crm-calendar-seller .MuiSelect-select': { paddingBlock: `${theme.spacing(1.5)} !important` },
    '& .crm-calendar-create': {
      backgroundColor: 'var(--crm-calendar-accent)',
      color: '#fff',
      borderRadius: 7,
      paddingInline: theme.spacing(3),
      whiteSpace: 'nowrap',
      boxShadow: `0 3px 8px ${alpha('#7519f7', 0.18)}`,
      '&:hover': { backgroundColor: '#6413d8' },
      '& .MuiButton-endIcon i, & .MuiButton-startIcon i': { fontSize: '1.1rem' }
    },
    '& .crm-calendar-filters': {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: theme.spacing(2),
      padding: theme.spacing(1.5, 3, 2),
      borderBottom: `1px solid ${theme.palette.divider}`
    },
    '& .crm-calendar-legend': { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: theme.spacing(1) },
    '& .crm-calendar-legend-heading': {
      alignSelf: 'stretch',
      paddingInlineEnd: theme.spacing(2),
      marginInlineEnd: theme.spacing(1),
      borderInlineEnd: `1px solid ${theme.palette.divider}`,
      color: theme.palette.text.primary,
      fontSize: '.6875rem',
      fontWeight: 700,
      whiteSpace: 'nowrap'
    },
    '& .crm-calendar-legend-item, & .crm-calendar-more': {
      display: 'inline-flex',
      gap: theme.spacing(1),
      padding: theme.spacing(1, 1.5),
      borderRadius: 6,
      fontSize: '.6875rem',
      fontWeight: 500,
      whiteSpace: 'nowrap',
      color: theme.palette.text.primary,
      '&:hover, &.is-active': { backgroundColor: alpha('#7519f7', 0.09) },
      '&.is-active': { boxShadow: `inset 0 0 0 1px ${alpha('#7519f7', 0.3)}` },
      '&:focus-visible': { outline: '2px solid var(--crm-calendar-accent)', outlineOffset: 2 }
    },
    '& .crm-calendar-legend-icon': {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 25,
      height: 25,
      borderRadius: 7,
      '& i': { fontSize: '1.2rem' }
    },
    '& .crm-calendar-tone--completed': { backgroundColor: alpha('#34c51b', 0.12), color: '#25ac12' },
    '& .crm-calendar-tone--scheduled': { backgroundColor: alpha('#f1b000', 0.14), color: '#e4a400' },
    '& .crm-calendar-overdue': {
      color: theme.palette.error.main,
      '& > i': { fontSize: '1.25rem' }
    },
    '& .crm-calendar-views': {
      flexShrink: 0,
      backgroundColor: theme.palette.background.default,
      '& .MuiToggleButton-root': {
        minWidth: 45,
        padding: theme.spacing(1.5, 2.5),
        borderColor: theme.palette.divider,
        textTransform: 'none',
        fontSize: '.75rem',
        color: theme.palette.text.primary,
        '&.Mui-selected': {
          color: theme.palette.mode === 'dark' ? '#c7a5ff' : 'var(--crm-calendar-accent)',
          backgroundColor: alpha('#7519f7', 0.12),
          borderColor: alpha('#7519f7', 0.25)
        }
      }
    },
    '& .crm-calendar-loading': { height: 2, position: 'relative', '& .MuiLinearProgress-root': { height: 2 } },
    '& .crm-calendar-load-error': { margin: theme.spacing(2, 3), fontSize: '.8rem' },
    '& .crm-calendar-footer': {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 34,
      padding: theme.spacing(1, 3)
    },
    '& .fc': {
      '--fc-border-color': theme.palette.divider,
      '--fc-page-bg-color': theme.palette.background.paper,
      '& .fc-view-harness': { margin: 0, minHeight: '0 !important' },
      '& .fc-scrollgrid': { border: 0 },
      '& .fc-col-header-cell-cushion': { padding: theme.spacing(2), fontWeight: 700, fontSize: '.8rem' },
      '& .fc-daygrid-day': { padding: 0 },
      '& .fc-daygrid-day-frame': { minHeight: 100 },
      '& .fc-daygrid-day-top': { padding: theme.spacing(1, 1.5, 0.5) },
      '& .fc-daygrid-day-number': {
        fontSize: '.75rem',
        fontWeight: 500,
        color: `${theme.palette.text.primary} !important`
      },
      '& .fc-day-other .fc-daygrid-day-top': { opacity: 0.35 },
      '& .fc-day-today': { backgroundColor: `${alpha('#7519f7', 0.035)} !important` },
      '& .fc-day-today .fc-daygrid-day-number': {
        backgroundColor: alpha('#7519f7', 0.12),
        borderRadius: 5,
        color: `${theme.palette.mode === 'dark' ? '#c7a5ff' : '#7519f7'} !important`
      },
      '& .fc-daygrid-day-events': { margin: theme.spacing(0, 1, 1) },
      '& .fc-daygrid-event-harness:not(:last-of-type)': { marginBottom: 4 },
      '& .fc-daygrid-day-bottom': { marginTop: 2 },
      '& .fc-daygrid-more-link': { fontSize: '.6875rem', color: theme.palette.text.secondary, marginInlineStart: 4 },
      '& .crm-calendar-event': {
        '--activity-bg': alpha('#7519f7', 0.13),
        '--activity-icon': theme.palette.mode === 'dark' ? '#c7a5ff' : '#7519f7',
        backgroundColor: 'var(--activity-bg)',
        border: '0 !important',
        borderRadius: '8px !important',
        color: theme.palette.text.primary,
        padding: `${theme.spacing(1, 1.5)} !important`,
        minHeight: 29,
        cursor: 'pointer',
        transition: 'filter 120ms ease, box-shadow 120ms ease',
        '&:hover': { filter: 'brightness(0.97)', boxShadow: `0 2px 5px ${alpha('#000', 0.1)}` },
        '&:focus-visible': { outline: '2px solid var(--activity-icon)', outlineOffset: 1 },
        '& .fc-event-main': { color: 'inherit', width: '100%' },
        '&.crm-calendar-event--completed': {
          '--activity-bg': theme.palette.mode === 'dark' ? alpha('#5dd63d', 0.18) : '#dcf8d4',
          '--activity-icon': theme.palette.mode === 'dark' ? '#74e15b' : '#20b50a'
        },
        '&.crm-calendar-event--scheduled': {
          '--activity-bg': theme.palette.mode === 'dark' ? alpha('#ffca28', 0.18) : '#fff5bf',
          '--activity-icon': theme.palette.mode === 'dark' ? '#ffd34d' : '#dfa000'
        },
        '&.crm-calendar-event--overdue': {
          '--activity-bg': theme.palette.mode === 'dark' ? alpha('#ff5252', 0.2) : '#ffd3d8',
          '--activity-icon': theme.palette.mode === 'dark' ? '#ff8181' : '#ed132e'
        },
        '&.crm-calendar-event--task': {
          '--activity-bg': alpha('#2196f3', 0.15),
          '--activity-icon': theme.palette.info.main
        },
        '&.crm-calendar-event--request': { '--activity-bg': alpha('#ec4899', 0.14), '--activity-icon': '#e04b97' },
        '&.crm-calendar-event--deal': {
          '--activity-bg': alpha('#64748b', 0.14),
          '--activity-icon': theme.palette.text.secondary
        },
        '&.crm-calendar-event--cancelled': {
          '--activity-bg': theme.palette.action.hover,
          '--activity-icon': theme.palette.text.disabled,
          opacity: 0.65
        },
        '&.fc-list-event > td': { backgroundColor: 'transparent' }
      },
      '& .crm-calendar-event-content': { display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, width: '100%' },
      '& .crm-calendar-event-icon': {
        flexShrink: 0,
        fontSize: '1.25rem',
        color: 'var(--activity-icon)',
        '&.crm-calendar-event-icon--scheduled-call': {
          color: theme.palette.mode === 'dark' ? '#ffd34d' : '#e4a400'
        }
      },
      '& .crm-calendar-event-text': { display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0, flex: 1 },
      '& .crm-calendar-event-title': {
        fontSize: '.6875rem',
        fontWeight: 600,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        lineHeight: 1.5
      },
      '& .crm-calendar-event-time': { fontSize: '.625rem', lineHeight: 1.2, opacity: 0.8 },
      '& .crm-calendar-event-alert': { color: 'var(--activity-icon)', fontSize: '.9rem', flexShrink: 0 },
      '& .fc-timegrid-event .crm-calendar-event-content': { alignItems: 'flex-start' },
      '& .fc-timegrid-event .crm-calendar-event-title': { whiteSpace: 'normal' },
      '& .fc-popover': { maxWidth: 340 },
      '& .fc-popover .fc-popover-body': { minWidth: 220, padding: 8 },
      '& .fc-popover .crm-calendar-event-content *': { marginBottom: '0 !important' }
    },
    [theme.breakpoints.down('md')]: {
      '& .crm-calendar-toolbar': { gridTemplateColumns: '1fr auto' },
      '& .crm-calendar-seller': { gridRow: 2, gridColumn: '1 / -1' },
      '& .crm-calendar-filters': { alignItems: 'flex-start' },
      '& .crm-calendar-views': { marginInlineStart: 'auto' }
    },
    [theme.breakpoints.down('sm')]: {
      '& .crm-calendar-toolbar': { display: 'flex', flexWrap: 'wrap', padding: theme.spacing(3, 2) },
      '& .crm-calendar-navigation': { width: '100%' },
      '& .crm-calendar-title': { marginInlineStart: 'auto', fontSize: '.8rem' },
      '& .crm-calendar-seller': { flex: 1 },
      '& .crm-calendar-seller .MuiTextField-root': { width: '100%' },
      '& .crm-calendar-actions': { gap: 0 },
      '& .crm-calendar-create': { fontSize: '.7rem', paddingInline: 8 },
      '& .crm-calendar-filters': { paddingInline: theme.spacing(2) },
      '& .fc .fc-daygrid-day-frame': { minHeight: 85 },
      '& .fc .fc-daygrid-day-events': { marginInline: 2 },
      '& .fc .crm-calendar-event': { padding: '3px !important' },
      '& .fc .crm-calendar-event-content': { gap: 3 },
      '& .fc .crm-calendar-event-icon': { fontSize: '1rem' },
      '& .fc .crm-calendar-event-title': { fontSize: '.6rem' },
      '& .fc .crm-calendar-event-alert': { display: 'none' }
    }
  }
}))

export default AppFullCalendar
