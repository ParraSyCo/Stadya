# Guía de trabajo de Stadya

## Producto y alcance
- Stadya es una app iOS y Android para explorar estadios de fútbol en un mapa y consultar información actual e histórica.
- Lee `docs/MVP.md` antes de implementar una funcionalidad. El MVP es la primera versión de la app real: evita prototipos desechables y soluciones que requieran reescribirla.
- Implementa el alcance solicitado. No añadas cuentas, funciones sociales, resultados en vivo, rutas, Street View ni infraestructura adicional por iniciativa propia.
- La app no requiere registro. Los favoritos y preferencias son locales inicialmente.
- Comunica decisiones y resultados en español. Escribe identificadores y mensajes de commit breves en inglés.

## Base técnica
- Usa React Native, Expo y TypeScript estricto para iOS y Android, con Expo Router para navegación.
- Usa development builds cuando una integración nativa lo requiera. No asumas que Expo Go soporta mapas, compras y anuncios de la versión final.
- Usa `react-native-maps` con Google Maps como proveedor en ambas plataformas. Conserva atribuciones y restringe las claves por plataforma y aplicación.
- Usa `expo-sqlite` para el catálogo descargado, favoritos y metadatos de sincronización. Reserva almacenamiento clave-valor para preferencias simples.
- Usa Supabase como fuente administrada del catálogo y almacenamiento de recursos. No introduzcas un servidor propio ni AWS sin una necesidad concreta aprobada.
- Para dependencias y comandos, respeta el gestor y lockfile existentes. Si aún no hay ninguno, usa npm y conserva un único lockfile.
- Comprueba documentación oficial y compatibilidad con el SDK de Expo elegido antes de instalar integraciones. No fijes versiones basándote en memoria.

## Organización
- Mantén las rutas en `app/`, la lógica por funcionalidad en `src/features/` y las integraciones en `src/lib/`.
- Coloca componentes reutilizados en `src/components/` y tipos compartidos del catálogo en `src/domain/`.
- Guarda migraciones en `supabase/migrations/`, datos iniciales revisables en `data/` y herramientas de importación/publicación en `scripts/`.
- Separa pantallas, acceso a SQLite y acceso remoto. Los componentes no deben ejecutar consultas a Supabase directamente.
- Usa una interfaz de repositorio pequeña para que los datos de muestra y reales compartan contratos. Evita capas, frameworks y abstracciones sin un uso actual.

## Datos y sincronización
- SQLite es la fuente de lectura de la interfaz para el contenido descargado. Muestra primero la información disponible y actualiza en segundo plano.
- Descarga por país o paquete geográfico. Las ligas son filtros independientes: un equipo puede cambiar de división y un estadio puede tener varios equipos.
- Mantén IDs estables y separa estadio, equipo, competición y relaciones temporales. No sobrescribas la historia con el estado actual.
- Registra fechas o temporadas de las relaciones y la procedencia y fecha de revisión del contenido. Si un dato se desconoce, represéntalo como desconocido; no lo inventes.
- Distingue versión de formato del paquete y versión de contenido. Valida el paquete antes de activarlo y actualiza en una transacción; un fallo debe conservar el catálogo anterior.
- No descargues todo el catálogo ni todas las imágenes al abrir la app sin medir y justificar su tamaño.
- El primer MVP puede usar paquetes JSON locales con el contrato final. La descarga remota se añade después sobre el mismo repositorio.
- Las importaciones deben validar coordenadas, referencias e IDs duplicados, permitir simulación sin escritura y producir un resumen revisable. Las credenciales administrativas solo se usan fuera de la app.
- Guarda migraciones de esquema en Git. No hagas cambios destructivos en servicios compartidos sin autorización explícita.

## Rendimiento y experiencia
- Mantén el mapa interactivo durante cargas y evita bloquearlo con sincronización, anuncios o imágenes.
- Limita los puntos renderizados al área y nivel de zoom relevantes; incorpora agrupación cuando el catálogo lo necesite. Evita consultas en cada movimiento de cámara: actualiza al finalizar el gesto y controla solicitudes repetidas.
- Carga fotos bajo demanda y limita su caché. La caché de fichas no implica disponibilidad offline del mapa base; informa esta diferencia en la interfaz cuando corresponda.
- Contempla primera carga sin conexión, estados vacíos, errores recuperables y contenido ya descargado.
- Usa áreas seguras, controles accesibles, texto legible y etiquetas para lectores de pantalla. La localización y sus permisos no son necesarios para explorar el mapa.
- Verifica el mapa en Android e iOS y mide en una compilación de producción o equivalente; no infieras fluidez de Expo web o del modo de desarrollo.

## Compras, anuncios y privacidad
- Añade monetización después de validar el recorrido principal. Usa compras de las tiendas para quitar anuncios mediante un producto no consumible.
- No añadas inicio de sesión para restaurar compras. Incluye restauración y verifica derechos, compras pendientes y reembolsos mediante la integración elegida; un booleano local no es prueba de compra.
- No prometas transferir una compra entre Apple y Google sin un mecanismo de identidad compartida expresamente diseñado.
- Antes de integrar compras, documenta la elección entre RevenueCat y una integración directa, su coste y sus implicaciones operativas.
- No inicialices ni solicites anuncios antes de resolver los requisitos de consentimiento aplicables. No introduzcas SDKs de analítica o seguimiento sin una necesidad acordada.
- No muestres anuncios a usuarios con el derecho de eliminación activo. No bloquees el mapa esperando un anuncio.
- Usa únicamente contenido con procedencia y condiciones de reutilización registradas; no asumas que fotos, escudos o textos de terceros son libres.

## Seguridad
- Nunca incluyas claves secretas de Supabase, `service_role`, credenciales de tiendas ni secretos administrativos en código móvil, variables `EXPO_PUBLIC_*`, fixtures o logs.
- Las claves públicas de la app no sustituyen políticas RLS: el cliente solo puede leer el catálogo publicado. Las escrituras son administrativas.
- Incluye un `.env.example` sin valores reales y excluye archivos locales con secretos de Git.

## Forma de trabajar y verificación
- Antes de editar, revisa el estado de Git y las instrucciones aplicables. Conserva cambios ajenos y evita refactorizaciones no relacionadas.
- Trabaja en incrementos pequeños y completos. Si falta una decisión, avanza con lo independiente y explica cualquier supuesto que afecte al producto.
- No añadas dependencias cuando las herramientas existentes resuelvan el problema de forma sencilla.
- Ejecuta comprobación de tipos y lint cuando estén configurados. Añade pruebas significativas para importación, sincronización, migraciones y derechos de compra; evita pruebas que solo reproduzcan el código.
- Comprueba el recorrido afectado en las plataformas disponibles. Distingue claramente lo probado, lo simulado y lo pendiente por falta de dispositivo, claves o servicio.
- Entrega un resumen breve de cambios, validación y limitaciones. No afirmes que funciona en iOS/Android si no se ha verificado allí.
- No hagas commit, push, publicación ni despliegue salvo que estén autorizados. Si mencionas un hash de commit, verifica e indica también su autor.

## Trello
- Cuando se solicite revisar una tarjeta, usa el MCP `trello` y busca por defecto en `Nettu Development`, salvo que se indique otro tablero.
- Si hay nombres duplicados, indica la lista de cada tarjeta y pregunta cuál revisar.
- Lee descripción, estado, fecha, checklist y comentarios relevantes antes de aconsejar.
- Trello se usa solo en lectura; no cambies tarjetas, comentarios ni tareas.
