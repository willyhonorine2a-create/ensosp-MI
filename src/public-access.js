// Inventory routes consume a fragment; the report form consumes query parameters.
export function publicAccessUrl({baseUrl,destination='inventory',center='',vehicle=''}){
 const base=new URL(baseUrl);
 if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Indiquez le domaine HTTPS de l’application, sans chemin ni paramètres.');
 if(!['inventory','report'].includes(destination))throw Error('Choisissez une destination.');
 const url=new URL(destination==='inventory'?'/inventaire/':'/signalement/',base.origin);
 const params=new URLSearchParams();
 if(center)params.set('centre',center);
 if(vehicle)params.set('engin',vehicle);
 if(destination==='inventory')url.hash=params.toString();else url.search=params.toString();
 return url.href;
}
