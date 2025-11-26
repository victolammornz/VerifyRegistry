import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function truncateAddress(address: string, chars = 4): string {
    if (!address) return ""
    return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`
}

export function formatDate(date: Date | number): string {
    const d = typeof date === 'number' ? new Date(date * 1000) : date
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(d)
}
