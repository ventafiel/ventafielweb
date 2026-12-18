'use client'

// React Imports
import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import IconButton from '@mui/material/IconButton'
import { styled } from '@mui/material/styles'

// Styled component for image preview
const ImagePreview = styled('img')({
        width: 120,
        height: 120,
        objectFit: 'cover',
        borderRadius: 8,
        border: '1px solid #eee',
        marginTop: 8,
})

// MUI Imports
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import InputAdornment from '@mui/material/InputAdornment'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { GetProducts } from '@/libs/ShoppingApi/ProductosRequest'
import { NotificationFirebaseApps, NotificationScheduleMassive } from '@/libs/Notifications/NotificationMain'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import type { ProductosTypes2 } from '@/types/apps/Shopping/ProductosTypes'
import type { Sucursal } from '@/types/apps/LineaDeCredito/Reportes'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

type SucursalApi = Sucursal & {
    empresaId?: number
    empresaid?: number
}

/**
 * Props del formulario de creacion de notificaciones.
 */
type Props = {
    onCancel: () => void
    onSuccess?: () => void
}

/**
 * Estado local del formulario para construir notificaciones inmediatas o programadas.
 */
type NotificacionForm = {
    titulo: string
    mensaje: string
    imagen: string
    audiencia: string
    diasSinComprar: string
    sucursal: string
    programacion: 'inmediata' | 'programada'
    fecha: Date | null
    hora: string
    productId: string
    redirectLink: string
}

const PENDING_NOTIFICATION_JOBS_KEY = 'pendingNotificationJobs'

const rememberPendingNotificationJob = (jobId: string | number | null | undefined) => {
    if (!jobId) return

    const normalizedJobId = String(jobId)
    let pendingJobs: string[] = []

    try {
        const storedJobs = sessionStorage.getItem(PENDING_NOTIFICATION_JOBS_KEY)
        const parsedJobs = storedJobs ? JSON.parse(storedJobs) : []

        pendingJobs = Array.isArray(parsedJobs) ? parsedJobs.map(String).filter(Boolean) : []
    } catch {
        pendingJobs = []
    }

    const nextJobs = Array.from(new Set([...pendingJobs, normalizedJobId]))

    sessionStorage.setItem(PENDING_NOTIFICATION_JOBS_KEY, JSON.stringify(nextJobs))
}

/**
 * Formulario para crear notificaciones push con segmentacion por audiencia,
 * sucursal, medios opcionales y envio programado.
 */
const AddNotificacionForm = ({ onCancel, onSuccess }: Props) => {
    const params = useParams()
    const dictionary = TraduccionPages(params)?.Notificaciones
    const valor = JSON.parse(localStorage.getItem('Values')!)
    const [products, setProducts] = useState<ProductosTypes2[]>([])
    const [loadingProducts, setLoadingProducts] = useState(false)
    const [sucursales, setSucursales] = useState<SucursalApi[]>([])
    const [loadingSucursales, setLoadingSucursales] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const isSubmittingRef = useRef(false)


    // Image upload state
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    /**
     * Valida y almacena la imagen seleccionada desde el explorador local.
     */
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]

        if (file) {
            if (!file.type.startsWith('image/')) {
                alert(dictionary?.OnlyImageFiles ?? 'Solo se permiten archivos de imagen.')

                return
            }

            if (file.size > 5 * 1024 * 1024) {
                alert(dictionary?.ImageMaxSize ?? 'La imagen no debe superar los 5MB.')

                return
            }

            setImageFile(file)
            setImagePreview(URL.createObjectURL(file))
        }
    }

    /**
     * Valida y almacena la imagen soltada en el area de carga.
     */
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        e.stopPropagation()
        const file = e.dataTransfer.files?.[0]

        if (file) {
            if (!file.type.startsWith('image/')) {
                alert(dictionary?.OnlyImageFiles ?? 'Solo se permiten archivos de imagen.')

                return
            }

            if (file.size > 5 * 1024 * 1024) {
                alert(dictionary?.ImageMaxSize ?? 'La imagen no debe superar los 5MB.')

                return
            }

            setImageFile(file)
            setImagePreview(URL.createObjectURL(file))
        }
    }

    /**
     * Limpia la imagen seleccionada y reinicia el input oculto de archivos.
     */
    const handleRemoveImage = () => {
        setImageFile(null)
        setImagePreview(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const [formData, setFormData] = useState<NotificacionForm>({
        titulo: '',
        mensaje: '',
        imagen: '',
        audiencia: 'todos',
        diasSinComprar: '',
        sucursal: 'todas',
        programacion: 'inmediata',
        fecha: null,
        hora: '',
        productId: '',
        redirectLink: ''
    })


    const [selectedProduct, setSelectedProduct] = useState<ProductosTypes2 | null>(null)


    /**
     * Permite valores vacios y valida URLs absolutas para la accion de redireccion.
     */
    function isValidUrl(url: string): boolean {
        if (!url) return true;

        try {
            new URL(url);

            return true;
        } catch {
            return false;
        }
    }

    const redirectLinkError = !!formData.redirectLink && !isValidUrl(formData.redirectLink);


    // Estado para radio de tipo de acción (producto o link)
    const [actionField, setActionField] = useState<'product' | 'link'>('product');



    const audienciaOptions = [
        { value: 'todos', label: dictionary?.AudienceAllUsers ?? 'Todos los usuarios', num: 0 },
        { value: 'inactivos_30', label: dictionary?.AudienceInactive30 ?? 'Usuarios inactivos (30 dias)', num: 1 },
        { value: 'inactivos_21', label: dictionary?.AudienceInactive21 ?? 'Usuarios inactivos (21 dias)', num: 2 },
        { value: 'inactivos_14', label: dictionary?.AudienceInactive14 ?? 'Usuarios inactivos (14 dias)', num: 3 },
        { value: 'sin_compra_dias', label: dictionary?.AudienceNoPurchaseXDays ?? 'Usuarios sin comprar en X cantidad de dias', num: 5 }
    ]

    const sucursalOptions = [
        { value: 'todas', label: dictionary?.AllBranches ?? 'Todas las sucursales', id: 0 },
        ...sucursales.map(s => ({
            value: s.rnc,
            label: s.nombre,
            id: Number(s.empresaId ?? s.empresaid ?? 0)
        }))
    ]

    // Fetch products on component mount
    useEffect(() => {
        const fetchProducts = async () => {
            setLoadingProducts(true)

            try {
                const params = {
                    empresaid: valor.empresaId,
                    statusCategoria: '0'
                }

                const result = await GetProducts(params)

                setProducts(result)
            } catch (error) {
                console.error('Error fetching products:', error)
            } finally {
                setLoadingProducts(false)
            }
        }

        if (valor?.empresaId) {
            fetchProducts()
        }
    }, [valor?.empresaId])

    useEffect(() => {
        if (!valor?.rnc) return
        setLoadingSucursales(true)
        GetSucursales({ rnc: valor.rnc, status: 'ACT' })
            .then((data: SucursalApi[]) => setSucursales(data ?? []))
            .catch(() => setSucursales([]))
            .finally(() => setLoadingSucursales(false))
    }, [valor?.rnc])

    const getProductAvatar = (product: ProductosTypes2) => {
        const imageUrl = product.imagenUrl || (product.productImages && product.productImages.length > 0 ? product.productImages[0].imageUrl : null)

        if (imageUrl) {
            return <CustomAvatar src={imageUrl} skin='light' size={34} variant='square' />
        } else {
            return <CustomAvatar skin='light' size={34} variant='square'>{product.nombre.charAt(0)}</CustomAvatar>
        }
    }

    /**
     * Construye una fecha ISO UTC a partir de una fecha local y hora HH:mm.
     */
    const buildScheduledAtUtc = (date: Date, time: string): string | null => {
        const [hh, mm] = time.split(':').map(Number)

        if (!Number.isInteger(hh) || !Number.isInteger(mm)) return null

        const localDateTime = new Date(date)

        localDateTime.setHours(hh, mm, 0, 0)

        if (Number.isNaN(localDateTime.getTime())) return null

        // ISO 8601 UTC, ejemplo: 2026-03-19T22:51:36.289Z
        return localDateTime.toISOString()
    }




    /**
     * Crea el payload y envia la notificacion de forma inmediata o programada,
     * segun la configuracion de segmentacion y horario.
     */
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (isSubmittingRef.current) return

        isSubmittingRef.current = true
        setIsSaving(true)

        try {



            if (formData.audiencia === 'sin_compra_dias' && !formData.diasSinComprar) {
                return
            }

            if (formData.programacion === 'programada' && (!formData.fecha || !formData.hora)) {
                return
            }

            const isSinCompraAudience = formData.audiencia === 'sin_compra_dias'

            // Extract days from predefined audience options like "inactivos_30"
            let extractedDays = ''
            let audienciaV = formData.audiencia

            if (!isSinCompraAudience && formData.audiencia !== 'todos') {
                const match = formData.audiencia.match(/_(\d+)$/)

                if (match) {
                    extractedDays = match[1]
                    audienciaV = formData.audiencia.replace(/_\d+$/, '')
                }
            }

            if (isSinCompraAudience) {
                audienciaV = `comprar_${formData.diasSinComprar}`
            }

            const audienciaPayload = !audienciaV || audienciaV === 'todos' ? null : audienciaV

            const sucursalId = !formData.sucursal || formData.sucursal === 'todas'
                ? null
                : (sucursalOptions.find(o => o.value === formData.sucursal)?.id ?? null)

            const bodyText = formData.mensaje

            const audienciaDaysValue = isSinCompraAudience
                ? Number(formData.diasSinComprar)
                : (extractedDays ? Number(extractedDays) : 0)

            let imageUrl = ''

            if (imageFile) {
                try {
                    const form = new FormData()

                    form.append('file', imageFile)

                    const res = await fetch(imageUploadRoutes.Empresa, {
                        method: 'POST',
                        body: form
                    })

                    if (!res.ok) throw new Error('Error subiendo la imagen')

                    const data = await res.json()

                    imageUrl = data.url || ''
                } catch (err) {
                    alert(dictionary?.ImageUploadError ?? 'Error subiendo la imagen. Intenta de nuevo.')

                    return
                }
            }

            // Lógica para determinar actionType
            let actionType: string | null = null;

            if (formData.productId) {
                actionType = 'product';
            } else if (formData.redirectLink) {
                actionType = 'link';
            }

            const payload = {
                empresaId: valor.empresaId,
                title: formData.titulo,
                body: bodyText,
                productId: formData.productId ? Number(formData.productId) : undefined,
                imageUrl: imageFile ? imageUrl : '',
                redirectLink: formData.redirectLink,
                actionType,
                audiencia: audienciaPayload,
                audienciaDays: audienciaDaysValue,
                sucursalId
            }

            const scheduledAt =
                formData.programacion === 'programada' && formData.fecha
                    ? buildScheduledAtUtc(formData.fecha, formData.hora)
                    : null

            if (formData.programacion === 'programada' && !scheduledAt) {
                return
            }

            try {
                if (formData.programacion === 'inmediata') {
                    const response = await NotificationFirebaseApps(payload)

                    rememberPendingNotificationJob(response?.jobId)
                } else {
                    await NotificationScheduleMassive({
                        ...payload,
                        ...(scheduledAt ? { scheduledAt } : {})
                    })
                }

                if (onSuccess) {
                    onSuccess()
                }
            } catch (error) {
                console.error('Error al enviar la notificación:', error)

                return
            }

            // Reset form and image state
            setFormData({
                titulo: '',
                mensaje: '',
                imagen: '',
                audiencia: 'todos',
                diasSinComprar: '',
                sucursal: 'todas',
                programacion: 'inmediata',
                fecha: null,
                hora: '',
                productId: '',
                redirectLink: ''
            })
            setSelectedProduct(null)
            setImageFile(null)
            setImagePreview(null)
            if (fileInputRef.current) fileInputRef.current.value = ''
        } finally {
            isSubmittingRef.current = false
            setIsSaving(false)
        }
    }

    /**
     * Cancela la creacion y restaura el estado inicial del formulario.
     */
    const handleReset = () => {
        onCancel()
        setFormData({
            titulo: '',
            mensaje: '',
            imagen: '',
            audiencia: 'todos',
            diasSinComprar: '',
            sucursal: 'todas',
            programacion: 'inmediata',
            fecha: null,
            hora: '',
            productId: '',
                redirectLink: ''
        })
        setSelectedProduct(null)
        setImageFile(null)
        setImagePreview(null)
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    return (
        <div>
            <form id='notification-form' onSubmit={handleSubmit}>
                <div className='flex items-center justify-between mb-6'>
                    <div>
                        <Typography variant='h4'>{dictionary?.CreateNewTitle ?? 'Crear nueva notificacion'}</Typography>
                        <Typography variant='body2' color='text.secondary'>
                            {dictionary?.ConfigureNotifications ?? 'Configura tus notificaciones'}
                        </Typography>
                    </div>
                    <div className='flex gap-4'>
                        <Button
                            variant='tonal'
                            color='secondary'
                            onClick={handleReset}
                            size='large'
                            type='button'
                            disabled={isSaving}
                        >
                            {dictionary?.CancelButton ?? 'Cancelar'}
                        </Button>
                        <Button
                            variant='contained'
                            color='primary'
                            type='submit'
                            size='large'
                            disabled={isSaving}
                        >
                            {isSaving ? 'Guardando...' : (dictionary?.SaveButton ?? 'Guardar')}
                        </Button>
                    </div>
                </div>

                <Grid container spacing={6}>
                    {/* Sección: Datos Generales */}
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant='h6' className='mb-6'>
                                    {dictionary?.GeneralData ?? 'Datos generales'}
                                </Typography>

                                <div className='flex flex-col gap-6'>
                                    <CustomTextField
                                        label={dictionary?.TitleLabel ?? 'Titulo'}
                                        fullWidth
                                        placeholder={dictionary?.TitlePlaceholder ?? 'Titulo'}
                                        value={formData.titulo}
                                        onChange={e => setFormData({ ...formData, titulo: e.target.value })}
                                        required
                                    />

                                    <CustomTextField
                                        label={dictionary?.MessageLabel ?? 'Mensaje'}
                                        fullWidth
                                        multiline
                                        rows={4}
                                        placeholder={dictionary?.MessagePlaceholder ?? 'Descripcion'}
                                        value={formData.mensaje}
                                        onChange={e => setFormData({ ...formData, mensaje: e.target.value })}
                                        required
                                    />


                                    <Grid container spacing={2}>
                                        <Grid item xs={12}>
                                            <Box mb={1}>
                                            </Box>
                                            <FormControl component='fieldset' fullWidth sx={{ width: '100%' }}>
                                            <RadioGroup
                                              row={false}
                                              name='actionField'
                                              value={actionField}
                                              onChange={(e, value) => {
                                                setActionField(value as 'product' | 'link')

                                                if (value === 'product') {
                                                  setFormData(prev => ({ ...prev, redirectLink: '' }))
                                                } else {
                                                  setFormData(prev => ({ ...prev, productId: '' }))
                                                  setSelectedProduct(null)
                                                }
                                              }}
                                              sx={{ width: '100%' }}
                                            >
                                              <FormControlLabel
                                                value='product'
                                                control={<Radio color='primary' />}
                                                label={
                                                  <Typography variant='body2' color='text.primary' sx={{ fontWeight: 400 }}>
                                                                                                        {dictionary?.ProductOptional ?? 'Producto (opcional)'}
                                                  </Typography>
                                                }
                                              />

                                              <Box mt={1} mb={2} sx={{ width: '100%' }}>
                                                <Autocomplete
                                                  options={products}
                                                  value={selectedProduct}
                                                  onChange={(event, newValue) => {
                                                    setSelectedProduct(newValue)
                                                    setFormData({ ...formData, productId: String(newValue?.id ?? '') })
                                                  }}
                                                  getOptionLabel={option => option.nombre}
                                                  disabled={actionField === 'link'}
                                                  loading={loadingProducts}
                                                  loadingText={dictionary?.LoadingProducts ?? 'Cargando productos...'}
                                                  noOptionsText={loadingProducts ? (dictionary?.LoadingProducts ?? 'Cargando productos...') : (dictionary?.NoProductsFound ?? 'No se encontraron productos')}
                                                  fullWidth
                                                  disablePortal
                                                  sx={{ width: '100%' }}
                                                  renderInput={params => (
                                                    <CustomTextField
                                                      {...params}
                                                      fullWidth
                                                      placeholder={loadingProducts ? (dictionary?.LoadingProducts ?? 'Cargando productos...') : (dictionary?.SearchPlaceholder ?? 'Buscar...')}
                                                      InputProps={{
                                                        ...params.InputProps,
                                                        startAdornment: (
                                                          <>
                                                            <InputAdornment position='start'>
                                                              <i className='tabler-search' />
                                                            </InputAdornment>
                                                            {params.InputProps.startAdornment}
                                                          </>
                                                        )
                                                      }}
                                                      disabled={actionField === 'link'}
                                                    />
                                                  )}
                                                  renderOption={(props, option) => (
                                                    <Box component='li' {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                      {getProductAvatar(option)}
                                                      <Typography variant='body2' color='text.primary'>
                                                        {option.nombre}
                                                      </Typography>
                                                    </Box>
                                                  )}
                                                  isOptionEqualToValue={(option, value) => option.id === value.id}
                                                />
                                              </Box>

                                              <FormControlLabel
                                                value='link'
                                                control={<Radio color='primary' />}
                                                label={
                                                  <Typography variant='body2' color='text.primary' sx={{ fontWeight: 400 }}>
                                                                                                        {dictionary?.RedirectLinkOptional ?? 'Link de redireccion (opcional)'}
                                                  </Typography>
                                                }
                                              />

                                              <Box mt={1} mb={2} sx={{ width: '100%' }}>
                                                <CustomTextField
                                                  fullWidth
                                                  placeholder={dictionary?.RedirectPlaceholder ?? 'https://tudominio.com/pagina'}
                                                  value={formData.redirectLink}
                                                  onChange={e => setFormData({ ...formData, redirectLink: e.target.value })}
                                                  type='url'
                                                  error={!!redirectLinkError}
                                                  helperText={redirectLinkError ? (dictionary?.InvalidLinkHelper ?? 'Ingresa un link valido (ej: https://tudominio.com/pagina)') : ''}
                                                  InputProps={{
                                                    startAdornment: (
                                                      <InputAdornment position='start'>
                                                        <i className='tabler-link' />
                                                      </InputAdornment>
                                                    )
                                                  }}
                                                  disabled={actionField === 'product'}
                                                />
                                              </Box>
                                            </RadioGroup>
                                          </FormControl>
                                        </Grid>
                                        {/* Imagen debajo de ambos */}
                                        <Grid item xs={12}>
                                            <Box mb={1}>
                                                <Typography variant='subtitle2' color='text.primary'>{dictionary?.ImageOptional ?? 'Imagen (opcional)'}</Typography>
                                            </Box>
                                            <Card
                                                variant='outlined'
                                                sx={{
                                                    p: 2,
                                                    borderStyle: 'dashed',
                                                    borderColor: imagePreview ? 'primary.main' : '#ccc',
                                                    cursor: 'pointer',
                                                    minHeight: 180,
                                                    background: imagePreview ? '#f8fafc' : '#fcfcfc',
                                                    transition: 'border-color 0.2s, background 0.2s',
                                                    boxShadow: imagePreview ? 2 : 0,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                                onDrop={handleDrop}
                                                onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
                                                onClick={() => fileInputRef.current?.click()}
                                            >
                                                <input
                                                    ref={fileInputRef}
                                                    type='file'
                                                    accept='image/*'
                                                    style={{ display: 'none' }}
                                                    onChange={handleImageChange}
                                                />
                                                <Box display='flex' flexDirection='column' alignItems='center' justifyContent='center' width='100%'>
                                                    {imagePreview ? (
                                                        <>
                                                            <ImagePreview src={imagePreview} alt={dictionary?.ImagePreviewAlt ?? 'Vista previa'} />
                                                            <IconButton aria-label={dictionary?.RemoveImage ?? 'Eliminar imagen'} color='primary' onClick={e => { e.stopPropagation(); handleRemoveImage(); }}>
                                                                <i className='tabler-trash' />
                                                            </IconButton>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Box display='flex' flexDirection='column' alignItems='center' justifyContent='center' width='100%'>
                                                                <i className='tabler-photo' style={{ fontSize: 48, color: '#aaa', marginBottom: 8 }} />
                                                                <Typography variant='body2' color='text.secondary' align='center'>
                                                                    {dictionary?.DragOrClickImage ?? 'Arrastra una imagen aqui o haz clic para seleccionar'}
                                                                </Typography>
                                                                <Typography variant='caption' color='text.disabled' align='center'>
                                                                    {dictionary?.ImageMaxSizeLabel ?? 'Tamano maximo: 5MB'}
                                                                </Typography>
                                                            </Box>
                                                        </>
                                                    )}
                                                </Box>
                                            </Card>
                                        </Grid>
                                    </Grid>
                                </div>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Sección: Segmentación y Envío */}
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant='h6' className='mb-6'>
                                    {dictionary?.SegmentationAndDelivery ?? 'Segmentacion y envio'}
                                </Typography>

                                <div className='flex flex-col gap-6'>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={6}>
                                            <CustomTextField
                                                select
                                                label={dictionary?.AudienceLabel ?? 'Audiencia'}
                                                fullWidth
                                                value={formData.audiencia}
                                                onChange={e =>
                                                    setFormData({
                                                        ...formData,
                                                        audiencia: e.target.value,
                                                        diasSinComprar: e.target.value === 'sin_compra_dias' ? formData.diasSinComprar : ''
                                                    })
                                                }
                                                SelectProps={{
                                                    renderValue: (selected) => {
                                                        if (selected === 'sin_compra_dias') {
                                                            return formData.diasSinComprar
                                                                ? `${dictionary?.AudienceWithoutBuyingIn ?? 'Usuarios sin comprar en'} ${formData.diasSinComprar} ${dictionary?.DaysLabel ?? 'dias'}`
                                                                : (dictionary?.AudienceNoPurchaseXDays ?? 'Usuarios sin comprar en X cantidad de dias')
                                                        }

                                                        return audienciaOptions.find(o => o.value === selected)?.label ?? ''
                                                    }
                                                }}
                                                required
                                            >
                                                {audienciaOptions.map(option => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        </Grid>

                                        {formData.audiencia === 'sin_compra_dias' && (
                                            <Grid item xs={12} sm={6}>
                                                <CustomTextField
                                                    label={dictionary?.DaysAmountLabel ?? 'Cantidad de dias'}
                                                    type='number'
                                                    fullWidth
                                                    value={formData.diasSinComprar}
                                                    onChange={e => setFormData({ ...formData, diasSinComprar: e.target.value })}
                                                    inputProps={{ min: 1 }}
                                                    required
                                                />
                                            </Grid>
                                        )}

                                        <Grid item xs={12} sm={6}>
                                            <CustomTextField
                                                select
                                                label={dictionary?.BranchLabel ?? 'Sucursal'}
                                                fullWidth
                                                value={formData.sucursal}
                                                onChange={e => setFormData({ ...formData, sucursal: e.target.value })}
                                                disabled={loadingSucursales}
                                                required
                                            >
                                                {sucursalOptions.map(option => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </CustomTextField>
                                        </Grid>
                                    </Grid>

                                    <div>
                                        <Typography variant='body2' color='text.primary' className='mb-4'>
                                            {dictionary?.SchedulingLabel ?? 'Programacion'}
                                        </Typography>
                                        <FormControl>
                                            <RadioGroup
                                                value={formData.programacion}
                                                onChange={e => setFormData({ ...formData, programacion: e.target.value as 'inmediata' | 'programada' })}
                                            >
                                                <FormControlLabel
                                                    value='inmediata'
                                                    control={<Radio />}
                                                    label={dictionary?.SendImmediately ?? 'Enviar inmediatamente'}
                                                />
                                                <FormControlLabel
                                                    value='programada'
                                                    control={<Radio />}
                                                    label={dictionary?.ScheduleLater ?? 'Programar para despues'}
                                                />
                                            </RadioGroup>
                                        </FormControl>
                                    </div>

                                    {formData.programacion === 'programada' && (
                                        <Grid container spacing={2} alignItems='flex-end'>
                                            <Grid item xs={12} sm={6}>
                                                <Box>
                                                    <Typography variant='body2' color='text.primary' sx={{ mb: 1, ml: 0.5 }}>
                                                        {dictionary?.FromLabel ?? 'Desde'}
                                                    </Typography>
                                                    <AppReactDatepicker
                                                        selected={formData.fecha}
                                                        onChange={(date: Date | null) => setFormData({ ...formData, fecha: date })}
                                                        placeholderText={dictionary?.DatePlaceholder ?? '17/01/2026'}
                                                        dateFormat='dd/MM/yyyy'
                                                        customInput={
                                                            <CustomTextField
                                                                fullWidth
                                                                required={formData.programacion === 'programada'}
                                                                InputProps={{
                                                                    startAdornment: (
                                                                        <InputAdornment position='start'>
                                                                            <i className='tabler-calendar' />
                                                                        </InputAdornment>
                                                                    )
                                                                }}
                                                            />
                                                        }
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={6}>
                                                <Box>
                                                    <CustomTextField
                                                        label={dictionary?.HourLabel ?? 'Hora'}
                                                        type='time'
                                                        fullWidth
                                                        value={formData.hora}
                                                        onChange={e => setFormData({ ...formData, hora: e.target.value })}
                                                        required={formData.programacion === 'programada'}
                                                        InputLabelProps={{
                                                            shrink: true
                                                        }}
                                                    />
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </form>
        </div>
    )
}

export default AddNotificacionForm
