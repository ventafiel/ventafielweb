

export   const FormatDates = (date: Date = new Date(), format: 'date' | 'datetime' | 'day-month-year' | 'day-month-year-hour-minute') => {

    switch (format) {
      case 'date': {
        return new Date(date).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' })
        break;
      }

      case 'datetime': {
        return new Date(date).toLocaleString('es-DO', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        break;
      }

      case 'day-month-year': {
        return new Date(date).toLocaleDateString('es-DO', { year: '2-digit', month: '2-digit', day: '2-digit' })
        break;
      }

      case 'day-month-year-hour-minute': {
        return new Date(date).toLocaleString('es-DO', { year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        break;
      }
    }

  }
