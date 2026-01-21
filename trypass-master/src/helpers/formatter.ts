import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'
import { Env } from '@interfaces/env'
import { Level } from '@interfaces/helpers/logger.interface'

dayjs.extend(utc)
dayjs.extend(timezone)

class Formatter {
    public formatMoney(value: number, digits = 4) {
        return (value || 0).toFixed(digits)
    }
    
    formatFromNano(value: number): number {
        return Math.round(value / 1_000_000_000); // Округляем до целого
    }

    public tryPayed(ton: number) {
        switch (ton) {
            case 0.25:
                return 1500
            case 2.5:
                return 20000
            case 22:
                return 200000
            case 200:
                return 2000000
            default:
                return Math.round(ton * 6000)
        }
    }

    public formatMoneyCents(value: number, digits = 4) {
        return ((value || 0) / 100).toFixed(digits)
    }

    public formatDateTZ(date: Date | string, tz: string, format: string) {
        try {
            return dayjs(date).tz(tz).format(format)
        } catch {
            return dayjs(date).format(format)
        }
    }

    public dateToURL(date: Date | null | undefined): string {
        return date ? dayjs(date).format('MM/DD/YYYY') : ''
    }

    public urlToDate(date: string | null | undefined): Date | null {
        return date && dayjs(date).isValid() ? dayjs(date).toDate() : null
    }

    public stringLengthFormatter(str: string, length = 25) {
        return str.length > length ? `${str.slice(0, length)}...` : str
    }
}

export default Formatter
