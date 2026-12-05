# Stadya

App iOS y Android para explorar estadios de fútbol y consultar su información actual e histórica.

- [Alcance y fases del MVP](docs/MVP.md)
- [Guía de trabajo para agentes](AGENTS.md)

Primera implementación: React Native con Expo Router, TypeScript, Google Maps y SQLite. Supabase se conectará en la fase de actualización remota; este incremento funciona con un paquete incluido en la app.

## Recorrido disponible

La app abre el mapa. El botón **Ligas** muestra LaLiga (España) y Premier League (Inglaterra). Al elegir una, la cámara enfoca su región y aparecen los marcadores de sus equipos. Tocar un marcador abre la ficha del estadio, con ciudad, inauguración, historia y fuente oficial.

El catálogo es una **muestra parcial de cuatro equipos**, no una lista completa ni una certificación de la temporada actual. Las coordenadas son aproximadas; capacidades no verificadas se muestran como tales. No se incluyen imágenes o escudos de terceros.

## Desarrollo

Requiere Node compatible con el SDK de Expo instalado (desarrollado con Node 24), npm y una development build nativa. Expo Go y Expo web no son los objetivos de esta implementación.

```powershell
npm ci
Copy-Item .env.example .env
# Completar las claves de Google Maps en .env
npm run android
```

Android necesita JDK y Android SDK/emulador con Google Play Services, o un dispositivo conectado. Para iOS, ejecutar `npm run ios` en macOS con Xcode y CocoaPods, o preparar una compilación de desarrollo con EAS. No se crea ni publica una compilación remota automáticamente.

Después de instalar la compilación en el dispositivo, `npm start` inicia Metro para las siguientes sesiones. Los cambios en claves, plugins o dependencias nativas requieren recompilar.

### Google Maps

1. Crear un proyecto Google Cloud, habilitar facturación y activar **Maps SDK for Android** y **Maps SDK for iOS**.
2. Crear claves independientes, restringidas a cada SDK y aplicación. Los identificadores iniciales son `com.stadya.app`; pueden cambiarse antes de publicar. Android requiere además la huella SHA-1 del certificado de la compilación utilizada.
3. Rellenar `GOOGLE_MAPS_ANDROID_API_KEY` y `GOOGLE_MAPS_IOS_API_KEY` en `.env`. Son claves nativas, inyectadas al compilar mediante el plugin; no se guardan en Git ni se usa `EXPO_PUBLIC_*`.
4. Compilar de nuevo. Si no se configura la clave de la plataforma, aparece una explicación y se pueden consultar las fichas desde el menú. Ese estado no simula un mapa funcional. Una clave incorrecta puede producir un mapa vacío: revisar restricciones y SDK habilitado.

No se solicitan permisos de ubicación. No se usan Places, geocodificación, rutas ni Street View.

Referencias: [instalación de react-native-maps](https://github.com/react-native-maps/react-native-maps/blob/master/docs/installation.md), [development builds de Expo](https://docs.expo.dev/develop/development-builds/introduction/), [SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/).

## Datos locales

`data/sample-catalog.json` separa ligas, equipos, estadios, pertenencias por temporada y relaciones temporales equipo-estadio. La temporada `demo` identifica una selección ilustrativa. El paquete distingue versión de formato y de contenido. Las fuentes y la revisión se guardan por estadio; las coordenadas requieren comprobación cartográfica antes de publicar.

El primer arranque valida e importa el paquete en `stadya.db` mediante una transacción. Los siguientes arranques reutilizan su versión. Las fichas y ligas se consultan desde SQLite, sin llamadas remotas. Una actualización fallida conserva la versión anterior. Este importador inicial administra **un paquete de muestra**; añadir múltiples paquetes requiere una migración para identificar su pertenencia y fusionarlos sin borrar otras regiones.

El mapa base necesita conexión; las fichas incluidas se consultan sin red. No hay sincronización Supabase, favoritos, anuncios ni pagos todavía.

## Comprobaciones

```powershell
npm run typecheck
npm run lint
npm test
npx expo install --check
```

Las pruebas de datos usan SQLite real de Node para verificar importación, filtrado e integridad transaccional. No sustituyen las pruebas del adaptador nativo ni del mapa en dispositivo.

Prueba manual en Android e iOS: abrir el mapa, elegir cada liga, comprobar cambio de cámara y ausencia de marcadores de la liga anterior, abrir/cerrar fichas, cambiar rápidamente de liga y reiniciar sin red para consultar el catálogo local. Comprobar atribuciones visibles, tamaños de texto accesibles y botón Atrás de Android en los menús.
