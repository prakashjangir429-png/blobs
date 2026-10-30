import type data from '@/data/packages.json'
export type PackageContent=typeof data
export type ServicePackage=PackageContent['packages'][number]
export const packagePrice=(value:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value)
export const packageAmount=(item:Pick<ServicePackage,'price'|'priceOnRequest'>)=>item.priceOnRequest?'Request a quote':packagePrice(item.price)
export const packageText=(value:string,item:ServicePackage)=>value.replaceAll('{{title}}',item.title).replaceAll('{{price}}',packageAmount(item))
