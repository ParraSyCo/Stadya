# MVP de Stadya

## Objetivo
Validar que explorar estadios y descubrir su historia resulta útil y atractivo, con una base que evolucione hacia la app publicada en iOS y Android.

## Primer alcance
El incremento inicial implementado permite elegir entre dos ligas de muestra (LaLiga y Premier League), con dos equipos por liga, para comprobar el cambio de región. No representa el catálogo completo de ninguna temporada. Incluye mapa, menú y fichas locales; búsqueda y favoritos quedan para incrementos posteriores.

- Una liga de un país por elegir, con sus estadios actuales y algunos ejemplos históricos verificados.
- Mapa Google Maps con marcadores propios y acceso a la ficha al tocar un estadio.
- Ficha con nombre, ubicación, equipos relacionados, capacidad cuando se conozca, fechas relevantes y fuentes. Fotografías solo cuando se haya registrado su permiso o licencia.
- Búsqueda local por estadio o equipo y filtros básicos del catálogo incluido.
- Favoritos locales sin cuenta.
- Datos persistidos en SQLite y fichas disponibles sin conexión después de la carga inicial. El mapa base no se promete offline.

No forman parte del primer incremento: cuentas, resultados en vivo, rutas, Street View, contribuciones públicas, pagos ni anuncios. Compras y anuncios sí forman parte de la preparación posterior para publicar.

## Fases y criterios de aceptación
1. **Base ejecutable:** Expo, TypeScript, navegación, configuración de mapas por plataforma y comandos de calidad documentados. La app abre en Android e iOS cuando estén disponibles sus entornos; se registra cualquier plataforma pendiente.
2. **Recorrido vertical local:** paquete de muestra con procedencia, importación SQLite, mapa, ficha, búsqueda y favoritos. Tras reiniciar se conservan datos y favoritos; sin red se consultan las fichas cargadas y se informa del estado del mapa.
3. **Publicación de datos:** esquema y migraciones Supabase, edición/importación administrativa, paquetes versionados y manifiesto remoto. Un paquete inválido o una descarga interrumpida no destruyen los datos existentes. La app pública no puede escribir en el catálogo.
4. **Preparación para tiendas:** compras no consumibles, restauración, anuncios y consentimiento; pruebas de compra cancelada o pendiente, reinstalación, restauración y usuario sin anuncios. Fichas de privacidad y contenido de las tiendas coherentes con los SDKs integrados.
5. **Piloto:** catálogo revisado de la liga elegida, prueba en equipos físicos representativos y medición de carga inicial, apertura posterior, fluidez del mapa, tamaño descargado y consumo de red. Los objetivos numéricos se fijan con dispositivos y volúmenes concretos antes de aceptar esta fase.

## Publicación de contenido
Supabase mantiene el catálogo editable. Un script validado genera paquetes geográficos y un manifiesto con versiones, tamaño y checksum. La app consulta el manifiesto, descarga solo lo necesario y activa el paquete validado mediante una transacción local.

El proceso admite correcciones entre temporadas. El historial del estadio y las relaciones con equipos se conservan aunque cambie su situación actual. Las imágenes se distribuyen por separado de los paquetes de texto.

## Decisiones por cerrar durante la implementación
- Primera liga y país, fuentes y profundidad de historia.
- Volumen real del catálogo mínimo que conviene incluir con la instalación.
- Servicio de compras y proveedor de anuncios, tras revisar compatibilidad y tarifas vigentes.
- Presupuesto y límites operativos de Supabase, almacenamiento, distribución y servicios de terceros.
- Dispositivos de referencia y objetivos medibles de rendimiento.

## Siguiente tarea recomendada
Crear la base Expo e implementar el recorrido mapa → ficha con un paquete pequeño de datos de muestra marcado como tal, importado en SQLite. No se necesitan credenciales de producción para comenzar esa parte; Google Maps sí requiere configurar sus claves y proyecto para verificar el mapa nativo.
