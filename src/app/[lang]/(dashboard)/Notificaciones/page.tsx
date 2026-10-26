'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Alert } from '@mui/material'
import NotificacionesTable from '@/components/Notificaciones/NotificacionesTable'
import AddNotificacionForm from '@/components/Notificaciones/AddNotificacionForm'
import { TraduccionPages } from '@/utils/TraduccionPages'

const NotificacionesPage = () => {
    const params = useParams()
    const translations = TraduccionPages(params)?.Notificaciones
    const [showForm, setShowForm] = useState(false)
    const [refreshTable, setRefreshTable] = useState(0)
    const [successAlert, setSuccessAlert] = useState(false)

    const handleOpenForm = () => {
        setShowForm(true)
    }

    const handleCloseForm = () => {
        setShowForm(false)
    }

    const handleSuccess = () => {
        setShowForm(false)
        setRefreshTable(prev => prev + 1)
        setSuccessAlert(true)
    }

    useEffect(() => {
        if (successAlert) {
            const timeout = setTimeout(() => setSuccessAlert(false), 3000)

            return () => clearTimeout(timeout)
        }
    }, [successAlert])

    return (
        <div>
            {successAlert && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        zIndex: 9999,
                        padding: '10px',
                        display: 'flex',
                        justifyContent: 'center',
                        pointerEvents: 'none'
                    }}
                >
                    <Alert style={{ pointerEvents: 'auto' }} variant='filled' severity='success' icon={<i className='tabler-check' style={{fontSize: 22}} />}>
                        {translations?.SuccessCreated ?? 'Notificación creada exitosamente'}
                    </Alert>
                </div>
            )}
            {showForm ? (
                <AddNotificacionForm onCancel={handleCloseForm} onSuccess={handleSuccess} />
            ) : (
                <NotificacionesTable onCreateClick={handleOpenForm} refreshTable={refreshTable} />
            )}
        </div>
    )
}

export default NotificacionesPage
