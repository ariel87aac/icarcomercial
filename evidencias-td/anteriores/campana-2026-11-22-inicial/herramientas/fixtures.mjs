// Precondiciones sintéticas para ejecutar las suites originales I5/I6 sin datos operativos.
import assert from 'node:assert/strict';
assert.equal(process.env.NODE_ENV, 'test');
assert.equal(process.env.DATABASE_NAME, 'icar_workflow_validation');
assert.equal(process.env.NOTIFICATION_WORKER_ENABLED, 'false');
const mode = process.argv[2];
assert(['iteration-five', 'iteration-six'].includes(mode));
const base = process.env.ACCEPTANCE_BASE_URL;
assert.equal(base, 'http://127.0.0.1:3000');
const cookies = new Map();
async function api(path, body, status = body === undefined ? 200 : 201) {
  const response = await fetch(`${base}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'content-type': 'application/json', cookie: [...cookies].map(([k,v]) => `${k}=${v}`).join('; ') },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  for (const value of response.headers.getSetCookie()) {
    const pair = value.split(';')[0]; const offset = pair.indexOf('=');
    cookies.set(pair.slice(0, offset), pair.slice(offset + 1));
  }
  const result = await response.json();
  assert.equal(response.status, status, `Precondición ${path}: HTTP ${response.status}`);
  return result;
}
await api('/api/auth/login', {identifier: process.env.INITIAL_ADMIN_EMAIL, password: process.env.INITIAL_ADMIN_PASSWORD}, 200);
const marker = `TD-${Date.now().toString(36)}`;
const date = new Date(); date.setUTCDate(date.getUTCDate() + 14);
const requestedDate = date.toISOString().slice(0,10);
const zone = await api('/api/zonas', {name: `Zona sintética ${marker}`});
const day = await api(`/api/zonas/${zone.id}/dias-distribucion`, {weekday: date.getUTCDay() || 7, startTime:'08:00',endTime:'17:00'});
const customer = await api('/api/clientes', {type:'MINORISTA',businessName:`Cliente ficticio ${marker}`,taxId:marker,phone:'70000000',paymentCondition:'CREDITO',creditLimit:100000,creditDays:30});
const address = await api(`/api/clientes/${customer.id}/domicilios`, {label:'Prueba',address:`Dirección ficticia ${marker}`,zoneId:zone.id,distributionDayId:day.id,latitude:-16.4897,longitude:-68.1193,isPrimary:true});
const category = await api('/api/categorias', {name:`Categoría ${marker}`});
const line = await api('/api/lineas-productivas', {name:`Línea ${marker}`});
const unit = await api('/api/unidades', {name:`Unidad ${marker}`,abbreviation:marker.slice(-10),decimalScale:3,kilogramFactor:1});
const product = await api('/api/productos', {name:`Producto ${marker}`,categoryId:category.id,productLineId:line.id,baseUnitId:unit.id});
const presentation = await api(`/api/productos/${product.id}/presentaciones`, {unitId:unit.id,description:'Presentación sintética',conversionFactor:1,weightKg:1});
await api(`/api/presentaciones/${presentation.id}/precios`, {customerType:'MINORISTA',amount:25,validFrom:new Date(Date.now()-86400000).toISOString().slice(0,10)});
await api('/api/inventario/movimientos', {presentationId:presentation.id,type:'INGRESO',quantity:50,reason:'Preparación de datos ficticios de evidencia'});
const order = await api('/api/pedidos', {customerId:customer.id,addressId:address.id,requestedDate,details:[{presentationId:presentation.id,quantity:10}],observations:marker});
await api(`/api/pedidos/${order.id}/enviar`, {});
await api(`/api/pedidos/${order.id}/confirmar`, {});
console.log('Precondición creada: cliente ficticio, domicilio, producto, precio, existencia y pedido confirmado.');
if (mode === 'iteration-six') {
  let prep = await api('/api/preparations', {orderId:order.id});
  prep = await api(`/api/preparations/${prep.id}/progress`, {details:prep.details.map(d=>({preparationDetailId:d.id,preparedQuantity:10,verified:true}))});
  await api(`/api/preparations/${prep.id}/confirm`, {});
  await api(`/api/preparations/${prep.id}/handoff`, {});
  await api('/api/vehicles', {plate:marker,description:'Vehículo ficticio para evidencia',capacityKg:1000});
  console.log('Precondición creada: preparación completa traspasada y vehículo ficticio activo.');
}
