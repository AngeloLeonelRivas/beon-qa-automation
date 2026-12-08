export const parsePrice = (text: string) => Number(text.replace(/[^\d.]/g, ''))

export const formatPrice = (value: number) => `$${value.toFixed(2)}`
