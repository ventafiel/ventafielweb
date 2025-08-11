import { type NextRequest, NextResponse } from 'next/server'

interface TaskMovementRequestBody {
  taskId: number | string;
  taskTitle: string;
  sourceColumnId: number | string;
  sourceColumnTitle: string;
  targetColumnId: number | string;
  targetColumnTitle: string;
  sourceIndex: number;
  targetIndex: number;
  timestamp: string;
  taskData: any;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as TaskMovementRequestBody;

    // Extraer la información del drag and drop
    const {
      taskId,
      taskTitle,
      sourceColumnId,
      sourceColumnTitle,
      targetColumnId,
      targetColumnTitle,
      sourceIndex,
      targetIndex,
      timestamp,
      taskData
    } = body

    // console.log('📊 Información recibida del drag and drop:')
    // console.log('🎯 Task ID:', taskId)
    // console.log('🎯 Task Title:', taskTitle)
    // console.log('📤 Columna origen ID:', sourceColumnId)
    // console.log('📤 Columna origen título:', sourceColumnTitle)
    // console.log('📥 Columna destino ID:', targetColumnId)
    // console.log('📥 Columna destino título:', targetColumnTitle)
    // console.log('📍 Índice origen:', sourceIndex)
    // console.log('📍 Índice destino:', targetIndex)
    // console.log('⏰ Timestamp:', timestamp)
    // console.log('📋 Datos completos del task:', taskData)

    // Aquí puedes implementar la lógica para guardar en tu base de datos
    // Por ejemplo:
    // - Actualizar la posición del task en la base de datos
    // - Registrar el movimiento en un log de auditoría
    // - Notificar a otros usuarios sobre el cambio
    // - Actualizar estadísticas de flujo de trabajo

    // Ejemplo de estructura para guardar en base de datos:
    const taskMovement = {
      id: Date.now(), // ID único para el movimiento
      taskId,
      taskTitle,
      sourceColumn: {
        id: sourceColumnId,
        title: sourceColumnTitle
      },
      targetColumn: {
        id: targetColumnId,
        title: targetColumnTitle
      },
      sourceIndex,
      targetIndex,
      timestamp,
      taskData,

      // Puedes agregar más campos según necesites
      userId: 'user-id', // ID del usuario que hizo el movimiento
      sessionId: 'session-id', // ID de la sesión
      userAgent: request.headers.get('user-agent'),
      ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip')
    }

    // TODO: Implementar la lógica de base de datos aquí
    // Ejemplo con una base de datos ficticia:
    /*
    await db.taskMovements.create({
      data: taskMovement
    })

    await db.tasks.update({
      where: { id: taskId },
      data: {
        columnId: targetColumnId,
        position: targetIndex,
        updatedAt: new Date()
      }
    })
    */

    // Por ahora, solo simulamos el guardado
    // console.log('💾 Guardando en base de datos:', taskMovement)

    return NextResponse.json({
      success: true,
      message: 'Posición del task actualizada correctamente',
      data: {
        taskId,
        newColumnId: targetColumnId,
        newPosition: targetIndex,
        movementId: taskMovement.id
      }
    })

  } catch (error) {
    console.error('❌ Error al procesar la actualización de posición:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Error al actualizar la posición del task',
        error: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    )
  }
}

// También puedes agregar un endpoint GET para obtener el historial de movimientos
export async function GET(/*request: NextRequest*/) {
  try {
    // const { searchParams } = new URL(request.url)
    // const taskId = searchParams.get('taskId')
    // const limit = parseInt(searchParams.get('limit') || '50')

    // TODO: Implementar consulta a base de datos
    // Ejemplo:
    /*
    const movements = await db.taskMovements.findMany({
      where: taskId ? { taskId: parseInt(taskId) } : {},
      orderBy: { timestamp: 'desc' },
      take: limit
    })
    */

    // Por ahora retornamos datos de ejemplo
    const movements = [
      {
        id: 1,
        taskId: 123,
        taskTitle: 'Ejemplo de task',
        sourceColumn: { id: 1, title: 'To Do' },
        targetColumn: { id: 2, title: 'In Progress' },
        timestamp: new Date().toISOString()
      }
    ]

    return NextResponse.json({
      success: true,
      data: movements
    })

  } catch (error) {
    console.error('❌ Error al obtener movimientos:', error)

    return NextResponse.json(
      {
        success: false,
        message: 'Error al obtener el historial de movimientos',
        error: error instanceof Error ? error.message : 'Error desconocido'
      },
      { status: 500 }
    )
  }
}
