import defaults from './packages.json'
export const packageNavigation=defaults.packages.map(({slug,title,shortTitle,price,priceOnRequest,priceLabel,billingLabel,enabled,showInMenu,menuDescription,menuInclusions})=>({slug,title,shortTitle,price,priceOnRequest,priceLabel,billingLabel,enabled,showInMenu,menuDescription,menuInclusions}))
