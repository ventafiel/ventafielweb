'use client'
import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  IconButton,
  Grid
} from '@mui/material'
import { Add as AddIcon, Delete as DeleteIcon, Save as SaveIcon } from '@mui/icons-material'
import { GetPreguntas, CreatePregunta, UpdatePregunta, DeletePregunta } from '@/libs/MiEmpresaApi/UserTerminales'

interface PreguntaFrecuente {
  id: number
  pregunta: string
  respuesta: string
}

const PreguntasFrecuentes: React.FC = () => {
  const [preguntas, setPreguntas] = useState<PreguntaFrecuente[]>([])
  const [nuevaPregunta, setNuevaPregunta] = useState('')
  const [nuevaRespuesta, setNuevaRespuesta] = useState('')
  const [loading, setLoading] = useState(false)
  const [preguntasEditadas, setPreguntasEditadas] = useState<Set<number>>(new Set())

  const InfoUser = JSON.parse(localStorage.getItem("Values") || "{}")

  useEffect(() => {
    const cargarPreguntas = async () => {
      if (InfoUser.empresaId) {
        setLoading(true)

        try {
          const response = await GetPreguntas(InfoUser.empresaId)
          
          if (response && Array.isArray(response)) {
            const preguntasMapeadas = response.map((item: any, index: number) => ({
              id: item.id || index,
              pregunta: item.pregunta || '',
              respuesta: item.respuesta || ''
            }))

            setPreguntas(preguntasMapeadas)
          }
        } catch (error) {
          console.error('Error al cargar preguntas:', error)
        } finally {
          setLoading(false)
        }
      }
    }

    cargarPreguntas()
  }, [InfoUser.empresaId])

  const handleAgregarPregunta = async () => {
    if (nuevaPregunta.trim() && nuevaRespuesta.trim()) {
      setLoading(true)

      try {
            const parametros = {
          respuesta: nuevaRespuesta.trim(),
          pregunta: nuevaPregunta.trim(),
          empresaId: InfoUser.empresaId
        }

        const response = await CreatePregunta(parametros)

        if (response) {
          setNuevaPregunta('')
          setNuevaRespuesta('')

          const preguntasActualizadas = await GetPreguntas(InfoUser.empresaId)

          if (preguntasActualizadas && Array.isArray(preguntasActualizadas)) {
            const preguntasMapeadas = preguntasActualizadas.map((item: any, index: number) => ({
              id: item.id || index,
              pregunta: item.pregunta || '',
              respuesta: item.respuesta || ''
            }))

            setPreguntas(preguntasMapeadas)
          }
        }
      } catch (error) {
        console.error('Error al crear pregunta:', error)

      } finally {
        setLoading(false)
      }
    }
  }

  const handleEliminarPregunta = async (id: number) => {
    try {
      setLoading(true)
      
      const response = await DeletePregunta(id)
      
      if (response) {
        const preguntasActualizadas = await GetPreguntas(InfoUser.empresaId)
        
        if (preguntasActualizadas && Array.isArray(preguntasActualizadas)) {
          const preguntasMapeadas = preguntasActualizadas.map((item: any, index: number) => ({
            id: item.id || index,
            pregunta: item.pregunta || '',
            respuesta: item.respuesta || ''
          }))
          
          setPreguntas(preguntasMapeadas)
        }
      }
    } catch (error) {
      console.error('Error al eliminar pregunta:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditarPregunta = (id: number, campo: 'pregunta' | 'respuesta', valor: string) => {
    setPreguntas(preguntas.map(p => 
      p.id === id ? { ...p, [campo]: valor } : p
    ))
    
    setPreguntasEditadas(prev => new Set(prev).add(id))
  }

  const handleGuardarCambios = async (pregunta: PreguntaFrecuente) => {
    try {
      setLoading(true)
      
      const parametros = {
        id: pregunta.id,
        pregunta: pregunta.pregunta,
        respuesta: pregunta.respuesta,
      }
      
      const response = await UpdatePregunta(parametros)
      
      if (response) {
        setPreguntasEditadas(prev => {
          const newSet = new Set(prev)

          newSet.delete(pregunta.id)

          return newSet
        })
        
        // Recargar las preguntas desde la API
        const preguntasActualizadas = await GetPreguntas(InfoUser.empresaId)
        
        if (preguntasActualizadas && Array.isArray(preguntasActualizadas)) {
          const preguntasMapeadas = preguntasActualizadas.map((item: any, index: number) => ({
            id: item.id || index,
            pregunta: item.pregunta || '',
            respuesta: item.respuesta || ''
          }))
          
          setPreguntas(preguntasMapeadas)
        }
      }
    } catch (error) {
      console.error('Error al actualizar pregunta:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>
        Sección de preguntas frecuentes
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 4 }}>
        Escribe las preguntas frecuentes que quieres que se vean en la app
      </Typography>

      {loading && (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography variant="body2" color="textSecondary">
            Cargando preguntas frecuentes...
          </Typography>
        </Box>
      )}

      {/* Formulario para nueva pregunta */}
      <Card sx={{ mb: 4, border: '1px solid #e0e0e0' }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                Pregunta
              </Typography>
              <TextField
                fullWidth
                placeholder="Pregunta frecuente"
                value={nuevaPregunta}
                onChange={(e) => setNuevaPregunta(e.target.value)}
                variant="outlined"
                size="small"
                sx={{ mb: 2 }}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                Respuesta
              </Typography>
              <TextField
                fullWidth
                placeholder="Respuesta"
                value={nuevaRespuesta}
                onChange={(e) => setNuevaRespuesta(e.target.value)}
                variant="outlined"
                multiline
                rows={4}
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="contained"
                onClick={handleAgregarPregunta}
                startIcon={<AddIcon />}
                disabled={loading || !nuevaPregunta.trim() || !nuevaRespuesta.trim()}
                sx={{ 
                  mt: 2,
                  bgcolor: '#4285F4',
                  '&:hover': {
                    bgcolor: '#3367d6'
                  }
                }}
              >
                {loading ? 'Guardando...' : 'Nueva Pregunta'}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Lista de preguntas existentes */}
      {preguntas.length > 0 && (
        <Box>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
            Preguntas Frecuentes Agregadas
          </Typography>
          {preguntas.map((pregunta) => (
            <Card key={pregunta.id} sx={{ mb: 2, border: '1px solid #e0e0e0' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold', flex: 1 }}>
                    
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {preguntasEditadas.has(pregunta.id) && (
                      <IconButton 
                        onClick={() => handleGuardarCambios(pregunta)}
                        color="primary"
                        size="small"
                        disabled={loading}
                      >
                        <SaveIcon />
                      </IconButton>
                    )}
                    <IconButton 
                      onClick={() => handleEliminarPregunta(pregunta.id)}
                      color="error"
                      size="small"
                      disabled={loading}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                      Pregunta
                    </Typography>
                    <TextField
                      fullWidth
                      value={pregunta.pregunta}
                      onChange={(e) => handleEditarPregunta(pregunta.id, 'pregunta', e.target.value)}
                      variant="outlined"
                      size="small"
                      sx={{ mb: 2 }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                      Respuesta
                    </Typography>
                    <TextField
                      fullWidth
                      value={pregunta.respuesta}
                      onChange={(e) => handleEditarPregunta(pregunta.id, 'respuesta', e.target.value)}
                      variant="outlined"
                      multiline
                      rows={3}
                      size="small"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {preguntas.length === 0 && !loading && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="textSecondary">
            No hay preguntas frecuentes agregadas. Usa el formulario de arriba para agregar una nueva pregunta.
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default PreguntasFrecuentes
