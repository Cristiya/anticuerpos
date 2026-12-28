# Anticuerpos para Android

Envoltorio [Capacitor](https://capacitorjs.com/) de la web del juego. La app Android lleva dentro los archivos
de la web (`index.html`, `app.js`, `styles.css`, ...), que se copian desde la **raíz de este repositorio**.
El juego online sigue usando Firebase por Internet.

- ID de paquete: `com.cristiya.anticuerpos` (no se puede cambiar una vez publicada en Play)
- SDK mínimo 24 (Android 7), destino 36
- Salida: un **AAB** (lo que se sube a Google Play) y un **APK** (para probar en el móvil)

## Lo que NO está en el repositorio (a propósito)

| Qué | Por qué |
|---|---|
| `keystore/anticuerpos-upload.jks` y su contraseña | Es la clave de subida de Google Play. No se puede regenerar. **Guarda una copia fuera de este equipo.** |
| `android/keystore.properties` | Contiene las contraseñas de la clave. |
| `android/local.properties` | Ruta local del SDK (la crea `build.ps1`). |

Están en `.gitignore`. Si algún día se subieran por error, hay que **cambiar la clave de subida** desde Play Console.

## Requisitos (Windows)

1. Node.js LTS: `winget install OpenJS.NodeJS.LTS`
2. **JDK 21**: `winget install EclipseAdoptium.Temurin.21.JDK` (Capacitor 8 no compila con Java 17)
3. Android SDK en `C:\Android\sdk` (o pasa `-AndroidSdk`) con:
   - herramientas de línea de comandos de Google (`cmdline-tools\latest`)
   - `platform-tools`, `platforms;android-36` y `build-tools;36.0.0`
   ```
   sdkmanager --sdk_root=C:\Android\sdk "platform-tools" "platforms;android-36" "build-tools;36.0.0"
   ```
   Tendrás que aceptar la *Licencia del SDK de Android* de Google (lo pide `sdkmanager`).
4. Clona el repositorio en una **ruta corta** (p. ej. `C:\dev\anticuerpos`). Con rutas muy largas Gradle falla en Windows.

## Compilar

```
powershell -ExecutionPolicy Bypass -File .\android-app\build.ps1
```

Deja `Anticuerpos-<versión>-versionCode<n>.aab` y `.apk` en `android-app\salida\`. La primera vez tarda varios
minutos (Gradle se descarga a sí mismo y sus dependencias).

## APK separado para pruebas con jugadores

Desde la raíz, ejecuta:

```powershell
powershell -ExecutionPolicy Bypass -File .\android-app\build.ps1 -Pruebas
```

- Compila únicamente el APK de depuración firmado por el SDK; no genera un AAB ni usa la clave de subida.
- Se instala como **Anticuerpos Pruebas** (`com.cristiya.anticuerpos.pruebas`), junto a la app normal (`com.cristiya.anticuerpos`), con almacenamiento independiente.
- La variante debug usa su propio `firebase-config.js` sin configuración de producción. Permite probar partidas contra bots, tutorial, retos, progreso local, sonido y accesibilidad sin escribir en la base de datos real. Online y ranking conectado no están disponibles en esta variante.
- No subir este APK a Play Console. Para una prueba interna de Google Play necesitas el AAB de release firmado con tu clave habitual y un versionCode libre.
- Para actualizar otro APK de pruebas debe usarse la misma clave de depuración. Si cambia, primero se debe desinstalar exclusivamente **Anticuerpos Pruebas** (se perderá su progreso local).

Para una primera ronda con jugadores, consulta [PRUEBAS_JUGADORES.md](../PRUEBAS_JUGADORES.md).

### APK local sin Gradle (solo para validar la jugabilidad)

Si la compilación con Capacitor no está disponible, utiliza el envoltorio de pruebas local:

```powershell
python .\android-app\pruebas-locales\build.py --sdk C:\Android\sdk
```

Requiere Python 3, JDK 21 en PATH y SDK 36 con build-tools 36.0.0. Genera
`Anticuerpos-Pruebas-Locales.apk`. Es un WebView nativo mínimo con los archivos del juego
originales, sin Gradle/Capacitor, Firebase ni permiso de Internet. Su paquete
`com.cristiya.anticuerpos.pruebas.local` es independiente de la aplicación publicada y
del APK debug de Capacitor. Sirve para evaluar tutorial, partidas, interfaz, efectos,
música y guardado local; no valida integración nativa de Capacitor ni multijugador.
Se firma con una clave local exclusiva para pruebas. No subir a Google Play.

## Firmar (necesario para Google Play)

1. Crea la clave de subida **una sola vez** (guarda el `.jks` y la contraseña en un sitio seguro):
   ```
   keytool -genkeypair -v -keystore C:\ruta\segura\anticuerpos-upload.jks -alias anticuerpos-upload ^
     -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Crea `android-app\android\keystore.properties` (no se sube a git):
   ```
   storeFile=C:/ruta/segura/anticuerpos-upload.jks
   storePassword=...
   keyAlias=anticuerpos-upload
   keyPassword=...
   ```
3. Vuelve a ejecutar `build.ps1`. Sin ese archivo el release sale **sin firmar** y Play no lo acepta.

Comprobar la firma del resultado:
```
apksigner verify --verbose --print-certs android-app\salida\Anticuerpos-...apk
```

## Aviso de actualizaciones en Google Play

La aplicación Android de producción consulta la API oficial de Play In-App Updates
(`GameUpdatesPlugin`) al abrir el menú, al volver a primer plano y periódicamente.
Solo muestra el aviso si Play confirma que hay una actualización disponible para esa instalación.
**Actualizar** abre la ficha oficial de Anticuerpos y **Más tarde** oculta ese aviso durante
la sesión; una versión diferente puede volver a aparecer. No reinicia las partidas ni
actualiza sin consentimiento. No funciona en el APK local, la variante debug ni el navegador.
No necesita cambiar un archivo de versiones en el servidor.

Para probarlo, instala desde un canal de pruebas de Google Play una compilación que ya
incluya el aviso. Después publica en ese mismo canal una revisión con versionCode superior
para la misma cuenta de prueba. Verifica que el aviso aparezca en el menú, que no interrumpa
una partida, que la ficha de Play se abra y que desaparezca después de instalar la revisión.
Consulta [la documentación oficial de Play](https://developer.android.com/guide/playcore/in-app-updates/test).
No se envían notificaciones con la aplicación cerrada.

## Publicar una actualización

1. Cambia la web en la raíz del repositorio como siempre.
2. En `android\app\build.gradle` sube `versionCode` (1, 2, 3, ...; Play no admite repetirlo) y ajusta `versionName`.
3. Ejecuta `build.ps1` y sube el `.aab` en Play Console.

La app Android **no se actualiza sola** con la web: lleva una copia dentro, así que cada cambio de la web exige
una versión nueva en Play.

## Iconos

El icono aprobado de Anticuerpos muestra tres cartas (anticuerpo, virus y escudo). Su archivo maestro es `../icons/icon-512.png`, que también sirve para Google Play (512 × 512).

- `tools\make-icons.ps1 -OutDir <carpeta>` regenera los recursos PWA, incluidos los iconos con margen seguro para máscaras.
- `tools\make-android-res.ps1 -Res android\app\src\main\res` regenera los iconos del lanzador y el logo del splash desde el mismo maestro.
- El fondo adaptativo y de arranque es verde oscuro `#032A11`.

## Notas

- Las tipografías (Google Fonts) y las librerías de Firebase se descargan de servidores de Google al abrir la app; está recogido en la [política de privacidad](../privacidad.html).
- Política de privacidad pública: https://cristiya.github.io/anticuerpos/privacidad.html

- La app está en español e inglés (i18n.js): se elige sola según el idioma del móvil y hay un botón ES/EN en la pantalla de inicio. Los textos de la ficha de Google Play están en store/textos-ficha-play.md.
