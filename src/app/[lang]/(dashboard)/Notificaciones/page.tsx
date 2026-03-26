'use client'

import { useState } from 'react'
import NotificacionesTable from '@/components/Notificaciones/NotificacionesTable'
import AddNotificacionForm from '@/components/Notificaciones/AddNotificacionForm'

const NotificacionesPage = () => {
    const [showForm, setShowForm] = useState(false)
    const [refreshTable, setRefreshTable] = useState(0)

    const handleOpenForm = () => {
        setShowForm(true)
    }

    const handleCloseForm = () => {
        setShowForm(false)
    }

    const handleSuccess = () => {
        setShowForm(false)
        setRefreshTable(prev => prev + 1)
    }

    return (
        <div>
            {showForm ? (
                <AddNotificacionForm onCancel={handleCloseForm} onSuccess={handleSuccess} />
            ) : (
                <NotificacionesTable onCreateClick={handleOpenForm} refreshTable={refreshTable} />
            )}
        </div>
    )
}

export default NotificacionesPage
