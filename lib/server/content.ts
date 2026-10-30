import { cache } from 'react'
import services from '@/data/services.json'
import technologies from '@/data/technologies.json'
import hireus from '@/data/hireus.json'
import locations from '@/data/locations.json'
import portfolio from '@/data/portfolio.json'
import packages from '@/data/packages.json'
import { database } from './database'
import { HttpError } from './http'
import type { ContentKey, Json } from '@/lib/content-types'

export const contentDefaults = { services, technologies, hireus, locations, portfolio, packages }
export const contentDocument = cache(async (key: ContentKey) => {
  const document = await (await database()).collection('page_content').findOne({ key })
  const data = document?.data || contentDefaults[key]
  if (key === 'packages' && document?.data) {
    if (document.packagesSchemaVersion !== 2) {
      for (const item of packages.packages.filter(item=>item.priceOnRequest)) {
        if (!data.packages.some((existing: {slug:string})=>existing.slug===item.slug)) data.packages.push(structuredClone(item))
      }
    }
    for (const item of data.packages) if (typeof item.priceOnRequest !== 'boolean') item.priceOnRequest=false
  }
  if (key === 'locations' && document?.data) {
    for (const page of data.pages) {
      const defaults = locations.pages.find(item => item.slug === page.slug) || locations.pages[0]
      for (const section of ['localFocus', 'servicesOffer', 'developerHiring', 'industrySolutions', 'heroDetails', 'pageNavigation', 'highlights', 'scope', 'outcomes', 'audience', 'technologyStack', 'featuredWork', 'engagementModels', 'quality', 'support', 'closingCta'] as const) {
        if (!page[section]) page[section] = structuredClone(defaults[section])
      }
    }
  }
  return { data, revision: document?.revision || 0, updatedAt: document?.updatedAt || null }
})
export const pageContent = cache(async <K extends ContentKey>(key: K): Promise<typeof contentDefaults[K]> => {
  try { return (await contentDocument(key)).data as typeof contentDefaults[K] }
  catch { return contentDefaults[key] }
})

export function validateContent(value: unknown, template: unknown, path = 'content', depth = 0): asserts value is Json {
  if (depth > 30) throw new HttpError(400, 'Content is nested too deeply.')
  if (template === null) {
    if (value !== null && !['string', 'number', 'boolean'].includes(typeof value)) throw new HttpError(400, `${path}: invalid value.`)
    return
  }
  if (Array.isArray(template)) {
    if (!Array.isArray(value) || value.length > 1000) throw new HttpError(400, `${path}: use a list with no more than 1,000 items.`)
    const slugs = new Map<string, number>()
    for (const [index, item] of value.entries()) {
      if (item && typeof item === 'object' && !Array.isArray(item) && 'slug' in item && typeof item.slug === 'string') {
        if (!/^[a-z0-9][a-z0-9.-]*$/.test(item.slug)) throw new HttpError(400, `${path}: use a URL-safe slug.`)
        const count = (slugs.get(item.slug) || 0) + 1
        const existing = template.filter(entry => entry && typeof entry === 'object' && entry.slug === item.slug).length
        if (count > Math.max(1, existing)) throw new HttpError(400, `${path}: duplicate slug ${item.slug}.`)
        slugs.set(item.slug, count)
      }
      const model = item && typeof item === 'object' && 'slug' in item ? template[index]?.slug === item.slug ? template[index] : template.find(entry => entry && typeof entry === 'object' && entry.slug === item.slug) : undefined
      if (template.length) validateContent(item, model || template[index] || template[0], `${path}[${index}]`, depth + 1)
      else validateJson(item, depth + 1)
    }
    return
  }
  if (typeof template === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, `${path}: expected section fields.`)
    const object = value as Record<string, unknown>
    for (const [key, model] of Object.entries(template as object)) {
      if (!(key in object)) throw new HttpError(400, `${path}.${key}: this field is required.`)
      validateContent(object[key], model, `${path}.${key}`, depth + 1)
    }
    validateJson(value, depth + 1)
    return
  }
  if (typeof value !== typeof template || typeof value === 'number' && !Number.isFinite(value)) throw new HttpError(400, `${path}: expected ${typeof template}.`)
}
function validateJson(value: unknown, depth: number) {
  if (depth > 30) throw new HttpError(400, 'Content is nested too deeply.')
  if (Array.isArray(value)) { for (const item of value) validateJson(item, depth + 1); return }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (['__proto__', 'constructor', 'prototype'].includes(key) || key.startsWith('$') || key.includes('\0')) throw new HttpError(400, 'Unsupported content field.')
      validateJson(child, depth + 1)
    }
  } else if (value !== null && !['string', 'boolean', 'number'].includes(typeof value)) throw new HttpError(400, 'Unsupported content value.')
}

export function validateLocations(value: typeof locations) {
  const reserved = new Set(['admin', 'api', 'services', 'technologies', 'hireus', 'portfolio', 'blog', 'about', 'contact', 'careers', 'events', 'login', 'sitemap.xml', 'robots.txt'])
  const places = new Set(value.places.map(place => place.slug))
  for (const place of value.places) {
    if (!['city', 'state', 'country'].includes(place.type)) throw new HttpError(400, 'Place type must be city, state, or country.')
    if (!place.name.trim()) throw new HttpError(400, 'Every place needs a name.')
  }
  const slugs = new Set(value.pages.map(page => page.slug))
  for (const page of value.pages) {
    if (reserved.has(page.slug)) throw new HttpError(400, `The slug ${page.slug} is reserved for an existing route.`)
    if (!places.has(page.placeSlug)) throw new HttpError(400, `Add the place ${page.placeSlug} in Places before using it on a page.`)
    if (!['services', 'technologies'].includes(page.category)) throw new HttpError(400, 'Page category must be services or technologies.')
    if (!page.title.trim() || !page.hero.title.trim()) throw new HttpError(400, 'Every location page needs a title and hero title.')
    if (page.related.slugs.some(slug => !slugs.has(slug))) throw new HttpError(400, `A related page on ${page.slug} does not exist. Update its related slugs.`)
  }
}

export function validatePortfolio(value: typeof portfolio) {
  const categories = new Set(value.categories.map(category=>category.id))
  if (!categories.has('all')) throw new HttpError(400,'Keep the All Projects category with id all.')
  if (categories.size !== value.categories.length) throw new HttpError(400,'Portfolio category IDs must be unique.')
  const slugs=new Set(value.projects.map(project=>project.slug))
  for (const project of value.projects) {
    if (!project.title.trim()) throw new HttpError(400,'Every project needs a title.')
    if (project.category==='all'||!categories.has(project.category)) throw new HttpError(400,`Choose an existing category for ${project.slug}.`)
    if (project.related.slugs.some(slug=>!slugs.has(slug))) throw new HttpError(400,`A related project on ${project.slug} does not exist. Update its related slugs.`)
  }
}

export function validatePackages(value: typeof packages) {
  const slugs=new Set(value.packages.map(item=>item.slug))
  for(const item of value.packages){
    if(!item.title.trim()||!item.shortTitle.trim())throw new HttpError(400,'Every package needs a title and short title.')
    if(!Number.isSafeInteger(item.price)||item.price<0)throw new HttpError(400,'Use a valid non-negative whole-rupee starting price.')
    if(item.currency!=='INR')throw new HttpError(400,'Package currency must be INR.')
    if(!item.priceLabel.trim())throw new HttpError(400,'Add a starting-price label for every package.')
    if(item.related.slugs.some(slug=>!slugs.has(slug)))throw new HttpError(400,`A related package on ${item.slug} does not exist. Update its related slugs.`)
  }
}
