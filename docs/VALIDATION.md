# Validación del primer recorrido — 2026-12-05

- TypeScript estricto y lint: comprobados.
- Cuatro pruebas de datos pasan con SQLite real de Node: validación, importación idempotente, filtrado por liga, rollback de una sustitución fallida y conservación de relaciones históricas.
- Dependencias nativas: `expo install --check` indica compatibilidad con Expo SDK 58.
- Configuración: `expo config --type prebuild` resuelve los plugins de mapas, SQLite y development client.
- Metro genera los paquetes JavaScript/Hermes de Android e iOS. Esto no equivale a compilar ni ejecutar una aplicación nativa.
- Prueba visual y funcional en dispositivo pendiente: no se dispone de claves Google Maps configuradas ni se encontró Android SDK/adb o Java en el entorno revisado. iOS requiere macOS/Xcode o una compilación remota configurada.
- `npm audit --omit=dev` informa tres entradas moderadas en la cadena Expo → @expo/fingerprint → minimatch. No se aplicó la degradación mayor de Expo sugerida automáticamente. Revisar la corrección compatible antes de publicar.

Para realizar la prueba manual, seguir el README. Verificar especialmente cámara, marcadores, atribuciones, fichas, cambios rápidos de liga, tamaños de texto y catálogo sin conexión.
