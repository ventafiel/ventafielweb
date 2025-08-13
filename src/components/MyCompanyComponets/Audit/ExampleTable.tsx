'use client'

import React from 'react'
import AuditTable from './AuditTable'

const ExampleTable = () => {
    const empleadosData = [
        {
            id: 1,
            nombre: "Juan Pérez",
            email: "juan.perez@empresa.com",
            edad: 28,
            activo: true,
            fecha_Registro: "2024-01-15",
            salario: 45000,
            departamento: "Desarrollo",
            habilidades: ["JavaScript", "React", "Node.js"],
            direccion: {
                calle: "Av. Principal 123",
                ciudad: "Madrid",
                codigoPostal: "28001"
            },
            telefono: "+34 600 123 456",
            notas: "Desarrollador senior con 5 años de experiencia"
        },
        {
            id: 2,
            nombre: "María García",
            email: "maria.garcia@empresa.com",
            edad: 32,
            activo: false,
            fecha_Registro: "2023-11-20",
            salario: 52000,
            departamento: "Diseño",
            habilidades: ["Figma", "Adobe Creative Suite", "UX/UI"],
            direccion: {
                calle: "Calle Secundaria 456",
                ciudad: "Barcelona",
                codigoPostal: "08001"
            },
            telefono: "+34 600 789 012",
            notas: "Diseñadora UX/UI con experiencia en diseño de interfaces"
        }
    ]

    return (

        <AuditTable
            data={empleadosData}
            title="Empleados de la Empresa"
            showFilters={true}
            showExport={true}
        />
    )
}

export default ExampleTable
