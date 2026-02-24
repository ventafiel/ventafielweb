'use client'
import { useState } from 'react'
import moment from 'moment'
import {
  Avatar,
  Button,
  Card,
  CardContent,
  Checkbox,
  Grid,
  MenuItem,
  Typography
} from '@mui/material'
import { useDropzone } from 'react-dropzone'
import { toast } from 'react-toastify'
import { useParams } from 'next/navigation'
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { getLocalizedUrl } from '@/utils/i18n'
import type { Locale } from '@/configs/i18n'
import { getCategoriasDoctores, createDoctor, updateDoctor } from '@/libs/Autorizaciones/AutorizacionesApi'
import { useRouter } from 'next/navigation'
import { CircularProgress } from '@mui/material'
import { useEffect } from 'react'

type CategoriaType = {
  id: number
  nombre: string
}

type DisponibilidadType = {
  Lunes: boolean
  Martes: boolean
  Miercoles: boolean
  Jueves: boolean
  Viernes: boolean
  Sabado: boolean
  Domingo: boolean
}

type HorariosType = {
  HoraInicio_Lunes: string
  HoraFin_Lunes: string
  HoraInicio_Martes: string
  HoraFin_Martes: string
  HoraInicio_Miercoles: string
  HoraFin_Miercoles: string
  HoraInicio_Jueves: string
  HoraFin_Jueves: string
  HoraInicio_Viernes: string
  HoraFin_Viernes: string
  HoraInicio_Sabado: string
  HoraFin_Sabado: string
  HoraInicio_Domingo: string
  HoraFin_Domingo: string
}

type FileProp = {
  name: string
  type: string
  size: number
}

const timeStringToHHmmss = (timeStr: string): string => {
  return moment(timeStr, 'h:mm a').format('HH:mm:ss')
}

type DoctorComponentProps = {
  editData?: any
}

const DoctorComponent = ({ editData }: DoctorComponentProps) => {
  const { lang: locale } = useParams()
  const router = useRouter()
  const [time] = useState<Date | null | undefined>(new Date())
  const [categorias, setCategorias] = useState<CategoriaType[]>([])
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [imageUrl, setImageUrl] = useState<string>('')

  const isEdit = !!editData

  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    telefono: '',
    email: '',
    categoriaId: '',
    puesto: '',
    estado: 'ACT'
  })

  useEffect(() => {
    if (editData) {
      setFormData({
        nombre: editData.nombreDoctor || '',
        cedula: editData.cedula || '',
        telefono: editData.telefono || '',
        email: editData.email || '',
        categoriaId: editData.categoriaDoctorID?.toString() || '',
        puesto: editData.especialidad || '',
        estado: editData.estado || 'ACT'
      })
      setImageUrl(editData.imagesUrl || '')

      if (editData.disponibilidad) {
        const d = editData.disponibilidad.dias
        const h = editData.disponibilidad.horarios

        SetDataDisponibilidad({
          Lunes: d.lunes ?? false,
          Martes: d.martes ?? false,
          Miercoles: d.miercoles ?? false,
          Jueves: d.jueves ?? false,
          Viernes: d.viernes ?? false,
          Sabado: d.sabado ?? false,
          Domingo: d.domingo ?? false
        })

        const formatHora = (val: string | null, fallback: string) =>
          val ? moment(val, 'HH:mm:ss').format('h:mm a') : fallback

        SetDataHorario({
          HoraInicio_Lunes: formatHora(h.lunesInicio, '8:00 am'),
          HoraFin_Lunes: formatHora(h.lunesFin, '5:00 pm'),
          HoraInicio_Martes: formatHora(h.martesInicio, '8:00 am'),
          HoraFin_Martes: formatHora(h.martesFin, '5:00 pm'),
          HoraInicio_Miercoles: formatHora(h.miercolesInicio, '8:00 am'),
          HoraFin_Miercoles: formatHora(h.miercolesFin, '5:00 pm'),
          HoraInicio_Jueves: formatHora(h.juevesInicio, '8:00 am'),
          HoraFin_Jueves: formatHora(h.juevesFin, '5:00 pm'),
          HoraInicio_Viernes: formatHora(h.viernesInicio, '8:00 am'),
          HoraFin_Viernes: formatHora(h.viernesFin, '5:00 pm'),
          HoraInicio_Sabado: formatHora(h.sabadoInicio, '8:00 am'),
          HoraFin_Sabado: formatHora(h.sabadoFin, '5:00 pm'),
          HoraInicio_Domingo: formatHora(h.domingoInicio, '8:00 am'),
          HoraFin_Domingo: formatHora(h.domingoFin, '5:00 pm')
        })
      }
    }
  }, [editData])

  const [DataDisponibilidad, SetDataDisponibilidad] = useState<DisponibilidadType>({
    Lunes: false,
    Martes: false,
    Miercoles: false,
    Jueves: false,
    Viernes: false,
    Sabado: false,
    Domingo: false
  })

  const [DataHorario, SetDataHorario] = useState<HorariosType>({
    HoraInicio_Lunes: '8:00 am',
    HoraFin_Lunes: '5:00 pm',
    HoraInicio_Martes: '8:00 am',
    HoraFin_Martes: '5:00 pm',
    HoraInicio_Miercoles: '8:00 am',
    HoraFin_Miercoles: '5:00 pm',
    HoraInicio_Jueves: '8:00 am',
    HoraFin_Jueves: '5:00 pm',
    HoraInicio_Viernes: '8:00 am',
    HoraFin_Viernes: '5:00 pm',
    HoraInicio_Sabado: '8:00 am',
    HoraFin_Sabado: '5:00 pm',
    HoraInicio_Domingo: '8:00 am',
    HoraFin_Domingo: '5:00 pm'
  })

  useEffect(() => {
    loadCategorias()
  }, [])

  const loadCategorias = async () => {
    try {
      const response = await getCategoriasDoctores()

      setCategorias(response || [])
    } catch (error) {
      // Error al cargar categorías
    }
  }

  const handleChange = (field: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    })
  }

  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif']
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)))
    },
    onDropRejected: () => {
      toast.error('El archivo debe ser una imagen y no debe superar los 2MB', {
        autoClose: 3000
      })
    }
  })

  const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return <img alt={file.name} src={URL.createObjectURL(file as any)} style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
    } else {
      return <i className='tabler-file-description' />
    }
  }

  const uploadFile = async (file: File): Promise<string> => {
    const data = new FormData()

    data.append('file', file)

    const response = await fetch('/api/Empresa', {
      method: 'POST',
      body: data
    })

    if (!response.ok) {
      throw new Error('Error uploading file')
    }

    const result = await response.json()

    return result?.url || result
  }

  const HandlerGuardar = async () => {
    if (!formData.nombre || !formData.categoriaId) {
      toast.error('Nombre y Categoría son requeridos', { autoClose: 3000 })

      return
    }

    setLoading(true)

    try {
      const values = localStorage.getItem('Values')
      const empresaId = values ? JSON.parse(values).empresaId : 0

      let finalImageUrl = imageUrl

      if (files.length > 0) {
        finalImageUrl = await uploadFile(files[0])
      }

      const dias = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'] as const

      const diasMap: Record<string, string> = {
        lunes: 'Lunes', martes: 'Martes', miercoles: 'Miercoles',
        jueves: 'Jueves', viernes: 'Viernes', sabado: 'Sabado', domingo: 'Domingo'
      }

      const disponibilidad = {
        dias: Object.fromEntries(dias.map(d => [d, DataDisponibilidad[diasMap[d] as keyof DisponibilidadType]])),
        horarios: Object.fromEntries(dias.flatMap(d => {
          const key = diasMap[d]
          const diaActivo = DataDisponibilidad[key as keyof DisponibilidadType]

          return [
            [`${d}Inicio`, diaActivo ? timeStringToHHmmss(DataHorario[`HoraInicio_${key}` as keyof HorariosType]) : null],
            [`${d}Fin`, diaActivo ? timeStringToHHmmss(DataHorario[`HoraFin_${key}` as keyof HorariosType]) : null]
          ]
        }))
      }

      const doctorData = {
        empresaId,
        nombreDoctor: formData.nombre,
        especialidad: formData.puesto || '',
        categoriaDoctorId: parseInt(formData.categoriaId),
        estado: formData.estado,
        email: formData.email || '',
        telefono: formData.telefono || '',
        imagesUrl: finalImageUrl,
        cedula: formData.cedula || '',
        disponibilidad
      }

      if (isEdit && editData.doctorID) {
        await updateDoctor(editData.doctorID, doctorData)
      } else {
        await createDoctor(doctorData)
      }

      router.push(getLocalizedUrl(`Autorizaciones/configuracion`, locale as Locale))
    } catch (error) {
      toast.error(isEdit ? 'Error al actualizar el doctor' : 'Error al crear el doctor', { autoClose: 3000 })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className='flex justify-between items-start mb-4'>
        <div>
          <Typography variant='h4' component='h1'>{isEdit ? 'Editar Doctor' : 'Añadir Nuevo Doctor'}</Typography>
          <Typography variant='body2' color='text.secondary'>Doctores disponibles en sus servicios</Typography>
        </div>
        <div className='flex items-center gap-4'>
          <Button
            variant='tonal'
            color='secondary'
            href={getLocalizedUrl(`Autorizaciones/configuracion`, locale as Locale)}
          >
            Descartar
          </Button>
          <Button variant='contained' color='primary' onClick={() => HandlerGuardar()} disabled={loading}>
            {loading ? <CircularProgress size={20} /> : 'Guardar Doctor'}
          </Button>
        </div>
      </div>
      <Card>
        <CardContent>
          <Grid container justifyContent={'center'} spacing={{ xs: 3, sm: 8 }}>
            <Grid item xs={6} md={6} lg={7}>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Typography>Nombre del Doctor</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='nombreDoctor'
                    value={formData.nombre}
                    label='Nombre del Doctor'
                    placeholder='Dr.'
                    onChange={handleChange('nombre')}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Cédula</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='cedula'
                    value={formData.cedula}
                    label='Cédula'
                    placeholder='402-342534-8'
                    onChange={handleChange('cedula')}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Correo Electrónico</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='email'
                    value={formData.email}
                    label='Correo Electrónico'
                    placeholder='doctor@hospital.com'
                    onChange={handleChange('email')}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Categoría</Typography>
                  <CustomTextField
                    fullWidth
                    select
                    required
                    className='h-[38px]'
                    label='Categoría'
                    value={formData.categoriaId}
                    onChange={handleChange('categoriaId')}
                    margin='dense'
                  >
                    {categorias.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Whatsapp</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='whatsapp'
                    value={formData.telefono}
                    label='Whatsapp'
                    placeholder='829-324-5654'
                    onChange={handleChange('telefono')}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography>Puesto</Typography>
                  <CustomTextField
                    required
                    className='h-[38px]'
                    id='puesto'
                    value={formData.puesto}
                    label='Puesto'
                    placeholder='Secado'
                    onChange={handleChange('puesto')}
                    margin='dense'
                    fullWidth
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <CustomTextField
                    fullWidth
                    select
                    label='Disponibilidad'
                    value={formData.estado}
                    onChange={handleChange('estado')}
                    className='mt-2'
                  >
                    <MenuItem value="ACT">Activo</MenuItem>
                    <MenuItem value="INA">Inactivo</MenuItem>
                  </CustomTextField>
                </Grid>
              </Grid>
            </Grid>

            {/* Sección Foto */}
            <Grid
              item
              xs={4}
              style={{ borderRadius: '20px', border: 'dashed 3px #2F2B3D1F', width: '293px', height: '274px' }}
              justifyContent={'center'}
              textAlign={'center'}
              alignItems={'center'}
              marginLeft={20}
            >
              <div
                {...getRootProps({ className: 'dropzone' })}
                style={{ textAlign: 'center', justifyItems: 'center', alignItems: 'center', alignContent: 'center' }}
              >
                <input {...getInputProps()} />
                <div className='flex items-center flex-col'>
                  {files.length ? (
                    files.map((file: FileProp) => (
                      <div key={file.name}>
                        {renderFilePreview(file)}
                      </div>
                    ))
                  ) : imageUrl ? (
                    <>
                      <img
                        src={imageUrl}
                        alt='Doctor'
                        style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px', marginBottom: '1rem' }}
                      />
                      <Typography variant='body2' color='text.secondary' sx={{ fontStyle: 'italic' }}>
                        Click para cambiar la imagen
                      </Typography>
                    </>
                  ) : (
                    <div className='flex items-center flex-col'>
                      <br />
                      <Avatar variant='rounded' className='bs-12 is-12 mbe-9'>
                        <i className='tabler-camera-plus' />
                      </Avatar>
                    </div>
                  )}
                  <Typography variant='h5' className='mbe-2.5'>
                    Subir Fotografía del Doctor
                  </Typography>
                  <Button variant='contained' color='primary' size='small'>
                    Buscar Imagen
                  </Button>
                </div>
              </div>
            </Grid>

            <Grid item xs={12} container justifyContent={'center'} marginLeft={7}>
              {['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado', 'Domingo'].map(dia => {
                return (
                  <Grid key={dia} xs={1.6}>
                    <Checkbox
                      checked={DataDisponibilidad[dia as keyof DisponibilidadType] ?? false}
                      onChange={(e, value) => SetDataDisponibilidad({ ...DataDisponibilidad, [dia as keyof DisponibilidadType]: value })}
                    />
                    <label>{dia}</label>
                    <br />
                    <AppReactDatepicker
                      className='is-[100px]'
                      showTimeSelect
                      placeholderText='Desde'
                      selected={time}
                      timeIntervals={15}
                      showTimeSelectOnly
                      value={DataDisponibilidad[dia as keyof DisponibilidadType] ? DataHorario[`HoraInicio_${dia}` as keyof HorariosType] : '00:00 am'}
                      dateFormat='h:mm aa'
                      id={`time-only-picker-desde-${dia.toLowerCase()}`}
                      onChange={(date: Date) => SetDataHorario({ ...DataHorario, [`HoraInicio_${dia}`]: moment(date).format('h:mm a') })}
                      customInput={
                        <CustomTextField
                          label='Desde'
                          fullWidth
                        />
                      }
                      disabled={!DataDisponibilidad[dia as keyof DisponibilidadType]}
                    />
                    <br />
                    <AppReactDatepicker
                      className='is-[100px]'
                      showTimeSelect
                      selected={time}
                      timeIntervals={15}
                      showTimeSelectOnly
                      dateFormat='h:mm aa'
                      value={DataDisponibilidad[dia as keyof DisponibilidadType] ? DataHorario[`HoraFin_${dia}` as keyof HorariosType] : '00:00 am'}
                      id={`time-only-picker-hasta-${dia.toLowerCase()}`}
                      onChange={(date: Date) => SetDataHorario({ ...DataHorario, [`HoraFin_${dia}`]: moment(date).format('h:mm a') })}
                      customInput={
                        <CustomTextField
                          label='Hasta'
                          fullWidth
                        />
                      }
                      disabled={!DataDisponibilidad[dia as keyof DisponibilidadType]}
                    />
                  </Grid>
                )
              })}
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  )
}

export default DoctorComponent
