import type data from '@/data/portfolio.json'
export type PortfolioContent = typeof data
export type PortfolioProject = PortfolioContent['projects'][number]
