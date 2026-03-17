'use client'

import { useState } from 'react'
import NotificacionesTable from '@/components/Notificaciones/NotificacionesTable'
import AddNotificacionForm from '@/components/Notificaciones/AddNotificacionForm'

const NotificacionesPage = () => {
    const [showForm, setShowForm] = useState(false)

    const handleOpenForm = () => {
        setShowForm(true)
    }

    const handleCloseForm = () => {
        setShowForm(false)
    }

    const handleSuccess = () => {
        setShowForm(false)

        // Aquí se podría recargar los datos de la tabla
    }

    return (
        <div >
            {showForm ? (
                <AddNotificacionForm onCancel={handleCloseForm} onSuccess={handleSuccess} />
            ) : (
                <NotificacionesTable onCreateClick={handleOpenForm} />
            )}
        </div>
    )
}

export default NotificacionesPage
