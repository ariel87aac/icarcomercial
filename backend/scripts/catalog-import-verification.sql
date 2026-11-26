-- Solo lectura. Los conteos generales pueden incluir altas posteriores.
SELECT name, timestamp
FROM migraciones
WHERE name = 'ImportProductList2026V31720000061000';

SELECT fecha_hora,
       metadatos->>'sourceFile' AS archivo_origen,
       metadatos->>'sourceSha256' AS sha256_origen,
       metadatos->>'validFrom' AS vigente_desde,
       metadatos->>'products' AS productos_importados,
       metadatos->>'presentations' AS presentaciones_importadas,
       metadatos->>'prices' AS precios_importados,
       jsonb_array_length(metadatos->'pending') AS filas_pendientes,
       jsonb_array_length(metadatos->'excluded') AS filas_excluidas
FROM eventos_auditoria
WHERE accion = 'IMPORTAR_CATALOGO_2026_V3'
ORDER BY fecha_hora DESC;

SELECT 'categorias_producto' AS tabla, count(*) AS registros FROM categorias_producto
UNION ALL SELECT 'lineas_productivas', count(*) FROM lineas_productivas
UNION ALL SELECT 'unidades_medida', count(*) FROM unidades_medida
UNION ALL SELECT 'productos', count(*) FROM productos
UNION ALL SELECT 'presentaciones_producto', count(*) FROM presentaciones_producto
UNION ALL SELECT 'precios_producto', count(*) FROM precios_producto;

SELECT item->>'sourceId' AS fila_origen, item->>'reason' AS pendiente
FROM eventos_auditoria,
     LATERAL jsonb_array_elements(metadatos->'pending') item
WHERE accion = 'IMPORTAR_CATALOGO_2026_V3';

SELECT p.codigo, p.nombre, pr.descripcion, u.abreviatura AS unidad_venta,
       pr.factor_conversion, pr.peso_kg, price.tipo_cliente, price.importe, price.vigente_desde
FROM productos p
JOIN presentaciones_producto pr ON pr.producto_id = p.id
JOIN unidades_medida u ON u.id = pr.unidad_id
JOIN precios_producto price ON price.presentacion_id = pr.id
WHERE p.nombre IN ('SALCHICHA ROJA DE POLLO-GRANEL', 'MORTADELA CLÁSICA DE POLLO-BARRA')
ORDER BY p.codigo, pr.factor_conversion, price.tipo_cliente;
