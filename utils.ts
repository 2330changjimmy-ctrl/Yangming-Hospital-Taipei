
import { Employee } from './types';

export const DateUtils = {
  parseISO: (str: string | Date): Date => {
    if (!str) return new Date();
    if (str instanceof Date) return str;
    // Handle simplified ISO strings if necessary, though standard new Date() usually works
    // for standard ISO. The original code had manual parsing, we can make it safer.
    const d = new Date(str);
    return isNaN(d.getTime()) ? new Date() : d;
  },
  format: (date: Date | string, fmt: string): string => {
    const d = typeof date === 'string' ? DateUtils.parseISO(date) : date;
    if (isNaN(d.getTime())) return '';
    
    if (fmt === 'yyyy年 MMMM d日') {
        return d.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' });
    } else if (fmt === 'MM/dd') {
        return d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' });
    } else if (fmt === 'HH:mm') {
        return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    } else if (fmt === 'd') {
        return d.getDate().toString();
    } else if (fmt === 'yyyy年 MMMM') {
        return d.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long' });
    } else if (fmt === 'EEE') {
        return d.toLocaleDateString('zh-TW', { weekday: 'short' });
    } else if (fmt === 'yyyy/MM/dd HH:mm') {
        const year = d.getFullYear();
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        const hour = d.getHours().toString().padStart(2, '0');
        const minute = d.getMinutes().toString().padStart(2, '0');
        return `${year}/${month}/${day} ${hour}:${minute}`;
    } else if (fmt === 'yyyy/MM/dd') {
        const year = d.getFullYear();
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        return `${year}/${month}/${day}`;
    }
    return d.toLocaleDateString();
  },
  startOfWeek: (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const newDate = new Date(d.setDate(diff));
    newDate.setHours(0, 0, 0, 0);
    return newDate;
  },
  addDays: (date: Date, days: number): Date => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  },
  isSameDay: (d1: Date, d2: Date): boolean => {
    return d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
  },
  isToday: (date: Date): boolean => {
    return DateUtils.isSameDay(new Date(), date);
  },
  toLocalISOString: (date: Date): string => {
    const offset = date.getTimezoneOffset() * 60000;
    const localISOTime = new Date(date.getTime() - offset).toISOString().slice(0, -1);
    return localISOTime;
  },
  isWithinInterval: (date: Date, interval: { start: Date; end: Date }): boolean => {
    const d = new Date(date);
    // Strip time for day comparison if needed, but original logic kept time for interval
    return d >= interval.start && d <= interval.end;
  }
};

export const TimeUtils = {
  hueFromId: (id: string): number => {
    if (!id) return 0;
    return Array.from(id.toString()).reduce((acc, char) => (acc + char.charCodeAt(0)) % 360, 0);
  },
  colorForEmployee: (employee: Employee | string, opacity = 1): string => {
    let hue;
    if (typeof employee === 'object' && employee !== null) {
        hue = employee.color_hue;
    } else {
        hue = TimeUtils.hueFromId(employee as string);
    }
    return `hsla(${hue}, 70%, 55%, ${opacity})`;
  }
};

export const Storage = {
    get: <T>(key: string, fallback: T): T => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : fallback;
        } catch (e) { return fallback; }
    },
    set: <T>(key: string, value: T): void => {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { }
    }
};
