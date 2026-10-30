export type Json = string | number | boolean | null | Json[] | { [key: string]: Json }
export const contentKeys = ['services', 'technologies', 'hireus', 'locations', 'portfolio', 'packages'] as const
export type ContentKey = typeof contentKeys[number]
export const contentLabels: Record<ContentKey, string> = { services: 'Services', technologies: 'Technologies', hireus: 'Hire Us', locations: 'Location Pages', portfolio: 'Portfolio', packages: 'Packages' }
export function isContentKey(value: string): value is ContentKey { return (contentKeys as readonly string[]).includes(value) }
