# Validación de estabilidad y seguridad (rama de pruebas)

No desplegar estas reglas todavía en el proyecto de producción. La rama tiene cambios de cliente y reglas que deben probarse juntos con Firebase Emulator Suite antes de publicar Android/web.

## Pruebas JavaScript (sin Firebase)
```sh
node tests/online-sync.cjs
node tests/stability.cjs
node tests/ranking.cjs
node tests/progress.cjs
node tests/doctors.cjs
```

## Pruebas de reglas con emulador
Usa un entorno Node que no sea la aplicación Android, con Java y Firebase CLI instalados. Instala temporalmente las dependencias de prueba en una copia del repositorio:
```sh
npm install --no-save --no-package-lock @firebase/rules-unit-testing firebase
firebase emulators:exec --only firestore --project demo-anticuerpos-rules "node tests/firestore-rules.cjs"
```
El identificador demo y la comprobación FIRESTORE_EMULATOR_HOST evitan ejecutar las pruebas contra producción.

## Pruebas de integración antes de publicar
- Dos teléfonos: crear sala, unirse, jugar, descartar, turno adicional, ganar y revancha.
- Dos pestañas con mismo usuario: intentar confirmar dos jugadas simultáneas; solo una puede persistir.
- Cortar la conexión durante el robo y durante una jugada; comprobar que vuelve el estado confirmado y no se duplican cartas.
- Desconectar al anfitrión mientras es turno de una CPU; comprobar traspaso del anfitrión, reinicio de la CPU y fin del turno.
- Verificar compatibilidad entre versiones usando un proyecto de Firebase de pruebas separado.

## Límites
El ranking original recibe récords locales. La validación de formatos, propiedad y límites no prueba que una victoria haya ocurrido. La interfaz lo identifica como no verificado. La colección verifiedRanking queda reservada al futuro backend; ningún cliente puede escribir en ella. No se ha implementado aún el backend autorizado.

Las reglas de Firestore limitan estructura de cartas, identidades, turnos y estado final, y verifican las manos contra el estado de sala after-write. No sustituyen un motor de reglas autorizado: el mazo aún es público para miembros y un cliente alterado puede construir estados aparentemente válidos. Para competitivo real, migrar a acciones validadas por un backend (robar, jugar, descartar, comenzar, vencer) y reservar el mazo e historial completo en documentos privados. Para retos diarios/torre, el backend debe verificar una partida o replay con semilla y versión de reglas registradas; los marcadores locales existentes no deben tratarse como verificados.

## Rendimiento y copias locales
```sh
node tests/performance-backup.cjs
```
Prueba manual Android/web: cambiar entre Ahorro, Equilibrado y Alta en Ajustes y accesibilidad; comprobar que se mantienen los escenarios elegidos, indicaciones de turno, selección de cartas y marcas de objetivos. Bloquear el móvil y volver a abrir. En Estadísticas > Copia de seguridad, copiar el texto, guardarlo fuera de la aplicación y restaurarlo tras cambiar el progreso. Comprobar la recuperación de la copia anterior. Una copia inválida no debe cambiar los datos. No incluye el estado de una partida en curso, credenciales ni identificadores de salas. Los récords restaurados siguen siendo locales no verificados.

## Guardado de partidas locales
```sh
node tests/local-save.cjs
```
Prueba manual: iniciar una partida local, campaña o torre; jugar varias cartas, cerrar la aplicación o elegir Ayuda > Guardar y salir. Volver a abrir y seleccionar Continuar partida. Comprobar turno, mano, mazo, órganos, ventajas y vidas. Repetir durante un turno CPU. Probar cancelar/reemplazar la partida, finalizarla y comprobar que el botón desaparece. Solo se conserva una partida local; el reto diario y tutorial no se guardan, online conserva su reingreso independiente. No se incluye la partida en la copia de estadísticas.

## Equilibrio táctico de la IA
```sh
node tests/balance.cjs
node tests/balance-benchmark.cjs
```
Prueba táctica: valora el turno extra solo si se activa, comprueba objetivos de anestesia, evita epidemias que perjudican claramente al propio jugador, prioriza una victoria inmediata y no cuenta dos veces los virus descartados. Comprueba también que una simulación no cambia la partida. El benchmark usa 120 partidas por dificultad (normal y difícil), cuatro asientos, mismo conjunto de semillas y perfiles mezclados. Opcionalmente acepta como primer argumento una copia anterior de app.js para comparar.

Muestra difícil (120 partidas): antes, 72,11 turnos de media y 504 máximo; después, 70,23 y 272 máximo. Victorias por asiento (poder): antes 39/47/23/11; después 41/45/22/12. Es una muestra de IA contra IA, no una prueba de equilibrio definitivo. No se modifican composición del mazo, requisitos de los poderes ni recargas, y el reto diario conserva la IA anterior para no alterar su resultado con la misma semilla. Prueba manual: abrir Ayuda en distintos turnos y comprobar disponibilidad de la habilidad propia; ratón sobre el nombre del rival para ver su poder. Comprobar partida difícil con 1–4 rivales y que el reto diario conserva su comportamiento.

## Identidad visual y contrato de interfaz
```sh
node tests/interface.cjs
```
Verifica IDs únicos, controles existentes, estados aria-pressed, traducciones ES/EN, inclusión de interface.css en el service worker y actualización de los indicadores del cuerpo y turno. No es una prueba de captura/renderizado.

Revisión manual pendiente en navegador y Android: 320×568, 390×844, 768×1024, 1280×720 y horizontal; temas claro/oscuro y tamaño de texto grande. Abrir portada, selector de rivales, ayuda, estadísticas, accesibilidad, tapetes, aventura, torre, reto diario, clasificación y victoria; confirmar que los diálogos largos se desplazan, los textos no quedan cortados, se conservan los estados de cartas y la navegación por teclado funciona. Probar partida con cuatro rivales y reanudarla; verificar que el contador de órganos sanos y el indicador de turno siguen coherentes. Crear/unirse a una sala en Firebase de pruebas y verificar el lobby. Una vez instalada la PWA, comprobar que interface.css está disponible sin conexión.

Revisión posterior: la lista de recursos de `android-app/build.ps1` incluye `interface.css`; el contrato de interfaz verifica los estilos enlazados en HTML y el contraste calculado de etiquetas de órganos, virus y anticuerpos en ambos temas (mínimo 4,5:1). Todavía falta compilar y probar un APK/AAB; este test no ejecuta Gradle ni un navegador.

## Apartado 3: accesibilidad, sincronización y móviles
El contrato de interfaz comprueba los estados de espera de red/guante, fin de partida, desbordamiento de mano y ciclo de Tab, así como traducciones y regla de ahorro de desenfoque. Verificación manual: con 4 rivales y manos de 3–5 cartas, comprobar desplazamiento completo en 320×568 y 390×844; selección y descarte sin solapamiento; Tab/Mayús+Tab y Escape en ventanas; retorno de foco al cerrar; selección de cartas/objetivos con teclado; lector de pantalla en ES/EN; pérdida y recuperación de red, mano privada pendiente y fin de partida; modo bajo sin desenfoques. No equivale a una prueba real de navegador, lector de pantalla, Firebase o Android.

## Indicadores de turno y ritmo de la IA difícil

- El estado visual se centraliza en `turnPresentation()`. El encabezado, el texto de estado, el resaltado del rival y los avisos transitorios siguen la misma decisión. La tarjeta del rival solo tiene `aria-current` cuando su turno está activo; no durante la espera de red, el guante o el fin de partida.
- El contrato de interfaz reproduce ocho transiciones, con cuatro rivales, incluida la recuperación de red y la mano privada pendiente. Se comprueba el HTML generado, no un navegador real.
- La IA difícil prioriza completar y proteger el cuerpo propio, especialmente con los poderes del virólogo y del cirujano. Penaliza los ataques a rivales rezagados, mantiene la respuesta a amenazas inmediatas y aumenta la prioridad de progresar tras 12 rondas. No cambian el mazo, los poderes, las recargas, las reglas de Firestore ni el algoritmo del reto diario.

Simulación reproducible (cuatro bots, sin tiempos de interfaz ni acceso a Firebase):

```sh
node tests/balance-benchmark.cjs app.js 600 0 hard
node tests/balance-benchmark.cjs app.js 600 600 hard
node tests/balance-benchmark.cjs app.js 600 0 hard rotate
node tests/balance-benchmark.cjs app.js 600 0 hard no-powers
node tests/balance-benchmark.cjs app.js 150 0 hard standard 5
```

Los modos rotate y no-powers son controles exclusivos del proceso de simulación. La comparación con el commit 5e15527 (1.200 semillas iguales; dos muestras independientes de 600) da:

| Métrica en difícil | Anterior | Ajustada |
|---|---:|---:|
| Media de turnos | 67,86 | 44,71 |
| Máximo observado | 442 | 226 |
| Victorias por asiento | 435 / 408 / 193 / 164 | 423 / 398 / 224 / 155 |

El ritmo mejora en ambas muestras (~34% menos turnos en conjunto), pero el desequilibrio entre poderes persiste. En la primera muestra de 600 partidas de la versión anterior, rotar los poderes dos asientos desplazó las victorias a 90 / 61 / 216 / 233; sin poderes fueron 154 / 136 / 144 / 166. No basta para recomendar un cambio de reglas sin comprobar partidas humanas y Firebase. Además se completaron 150 partidas difíciles en cada configuración de 2, 3 y 5 jugadores, y 100 simulaciones con la ruta de IA diaria y semilla fija mantuvieron la misma huella de decisiones que la versión anterior.

Pendiente: comprobar la desaparición del resaltado en navegador, teclado/lector de pantalla, reconexión entre dispositivos con Firebase de pruebas y compilación/ejecución Android. Las métricas son turnos simulados, no tiempos reales ni pruebas de rendimiento en dispositivos.

## Equilibrio de habilidades · reglas de poder v2
Las partidas libres locales nuevas guardan `powerRules:2` desde su creación. No se convierte una partida en curso: los guardados sin esta propiedad mantienen la lógica original y se rechazan versiones desconocidas. Aventura, torre, reto diario, tutorial y online conservan deliberadamente las reglas anteriores. Las descripciones de ayuda, aviso y rival seleccionan ES/EN según la regla efectiva de la partida. No se han tocado las reglas de Firestore ni el formato de la mano privada.

| Doctor | Recarga anterior | Recarga v2 | Activadores |
|---|---:|---:|---|
| Médico de guardia | 2 | 5 | Curar una infección |
| Inmunólogo | 3 | 5 | Curar, vacunar o inmunizar con Anticuerpos |
| Virólogo | 2 | 1 | Infectar, destruir o quitar vacuna con virus |
| Cirujano | 0 | 1 | Epidemia, Anestesia, Campaña; se añaden Inmunosupresor y Regeneración. Amputación conserva su turno extra de carta, sin acumular otro. |

La recarga usa la unidad existente: turnos globales equivalentes al número de asientos por ronda. El motor impide activar un segundo poder durante la misma jugada de bonus. No se modifica la composición del mazo ni las condiciones de victoria.

Muestra final independiente de las usadas para elegir los valores: 600 semillas por nivel y por variante, cuatro bots, estilos barajados y posición inicial rotada. Reproducir desde la raíz:
```sh
node tests/balance-benchmark.cjs app.js 600 2000 both legacy
node tests/balance-benchmark.cjs app.js 600 2000 both standard
```

| Nivel | Victorias por doctor antes | Victorias por doctor v2 | Diferencia máximo-mínimo |
|---|---|---|---|
| Normal | 153 / 188 / 143 / 116 | 127 / 158 / 174 / 141 | 12,0 → 7,8 puntos porcentuales |
| Difícil | 194 / 225 / 95 / 86 | 175 / 165 / 123 / 137 | 23,2 → 8,7 puntos porcentuales |

Media de turnos normal: 71,67 → 70,69; difícil: 47,43 → 48,50. Con 150 semillas adicionales por formato (las mismas en ambas variantes), la diferencia de victorias en difícil se reduce también en 2, 3 y 5 asientos: 8 → 2, 37 → 20 y 37 → 29 victorias, respectivamente. El formato de cinco asientos sigue necesitando revisión (repite el médico de guardia), y el promedio aumenta de 62,95 a 72,34 turnos. Las simulaciones de bots no representan tasas de victoria humanas.

Las nueve pruebas principales pasan, incluyendo activación, espera y vencimiento de recarga, exclusión de tutorial/online/diario, regeneración/inmunosupresión reales, amputación y guardado v1/v2. Antes de habilitar v2 online se requiere validar las reglas con el emulador de Firestore, impedir que versiones de cliente incompatibles mezclen reglas en una sala y probar reconexión entre dispositivos. No se ha desplegado Firebase ni compilado Android.

## Recuperación de partidas online (protocolo legado)

- Si un listener termina con error, se pausa la interacción y se reabren sala/manos con espera exponencial de 1 a 30 segundos. Las respuestas de suscripciones antiguas se ignoran. Tras un ACK que no llega a reflejarse en los listeners durante 8 segundos, se fuerza otra suscripción sin repetir la jugada. Si la escritura se rechaza, se restaura la vista desde el servidor sin repetir la acción.
- Los snapshots de caché no confirman expulsiones, cierres ni cambios de partida. La recuperación al abrir la aplicación consulta el servidor, conserva el código si hay un error de red y reintenta al volver la conexión.
- Añadir/expulsar asientos y salir/ceder el anfitrión usan transacciones sobre la sala, no escrituras derivadas de una lectura previa sin control de concurrencia. Los controles del lobby quedan deshabilitados si la sala no está confirmada.
- La espera manual de 20 segundos antes de saltar una jugada se reinicia al cambiar la revisión o perder frescura. No constituye un sistema de presencia: aún no se distingue una desconexión de un jugador que está pensando. No se convierte al jugador en CPU ni se expulsa automáticamente.
- El cliente rechaza partidas con `onlineProtocol` o `powerRules` desconocidos. Las salas actuales siguen usando el formato anterior, incluso si faltan estos campos. Se mantiene el equilibrio v2 exclusivamente local. La futura migración deberá crear un espacio de salas separado, con reglas que impidan entrar a clientes antiguos; una comprobación en el cliente nuevo no bloquea a los clientes ya instalados.
- Se ha reparado la regla truncada del nombre del ranking y eliminado una segunda copia incompleta del archivo Firestore, conservando el primer bloque con las validaciones más restrictivas; además se rechazan nombres sin ningún carácter alfanumérico y cambios incompatibles de protocolo. No se ha desplegado el archivo. La verificación con el emulador sigue pendiente.

Pruebas: `node tests/online-recovery.cjs` simula fallo del listener, nueva suscripción, callbacks obsoletos, espera exponencial, caché, salto por inactividad y compatibilidad; verifica delimitadores/cadenas de reglas, no su compilación. `node tests/online-sync.cjs` simula el ACK y un avance de revisión posterior. Las nueve pruebas habituales y la nueva prueba de recuperación pasan en Node. La prueba `tests/firestore-rules.cjs` incorpora escrituras incompatibles, pero necesita Firebase SDK, rules-unit-testing y un emulador con proyecto demo; no se ha ejecutado. Antes de publicar: probar suspensión y vuelta de dos dispositivos, caída del anfitrión, CPU tras traspaso, revancha, conexión lenta, expiración, salida simultánea, expulsión y nueva unión. No se ha probado Android ni el Firebase real.

## Presencia y CPU de sustitución (protocolo online 2, opt-in)

Las salas nuevas de presencia tienen código `P-XXXX`; las salas de cuatro caracteres siguen funcionando con el protocolo anterior y los clientes antiguos no pueden introducir códigos P-XXXX desde su interfaz. La función de presencia **no está activa por defecto**: esta rama conserva la configuración de producción original sin URL de sustitución. No se ha desplegado ningún recurso ni cambiado la versión Android.

- Cada humano escribe exclusivamente su latido en `rooms/{code}/presence/{uid}` cada 15 s mientras está visible. El tiempo es del servidor. La identidad de la sala se comprueba mediante `roomCreatedAt`; un latido de una sala anterior no da autorización. Los indicadores de estado indican conectado, reconectando, ausente, conectando o sin confirmar. No dependen solo del color.
- La espera comienza desde el último latido válido o inicio de partida (el más reciente). A los 60 s de ausencia, el anfitrión activo solicita una jugada a `substituteAbsent`. El servidor autentica la solicitud, verifica anfitrión/miembros/protocolo/partida/revisión/turno y lee atómicamente el latido y la mano del ausente. No entrega cartas privadas al anfitrión. La CPU usa el motor existente, no cambia `id` ni `isBot`, no añade un asiento y no expone las cartas en la respuesta. Resuelve también una espera de Guante. Al regresar, el nuevo latido invalida peticiones de sustitución aún no ejecutadas; una jugada ya confirmada permanece.
- El anfitrión en segundo plano deja de emitir latido de anfitrión y otro humano activo puede tomar el relevo. Si no queda ningún humano activo, se pausa la partida. Una persona visible que simplemente no juega no se clasifica como desconectada; el salto manual legado permanece en las salas anteriores. El nuevo protocolo no usa el salto manual para sustituir al ausente. Esto no es una validación antitrampas completa del motor online.
- Se conserva `powerRules:1` en online, independientemente de protocolo 2: el nuevo equilibrio de doctores todavía requiere validación específica. No se amplía la lectura de manos de jugadores humanos en reglas de Firestore.
- El archivo `functions/engine.cjs` se genera de las funciones puras de `app.js` mediante `node functions/build-engine.cjs`; hay que regenerarlo tras cambios del motor. El predeploy de Firebase también lo regenera. No se cambia manualmente.
- Se necesita política TTL para el grupo de colecciones `presence`, campo `expireAt`, además de las existentes. No se ha configurado TTL ni facturación en la nube.

### Validación pendiente antes de activar la función

1. En un checkout independiente, instalar dependencias de Functions (`cd functions && npm install`) y utilidades de pruebas (`npm install --no-save firebase @firebase/rules-unit-testing firebase-tools` en la raíz); revisar/guardar lockfile tras instalación. No se han instalado aquí porque no están disponibles los paquetes/emulador.
2. Ejecutar `node functions/build-engine.cjs`, luego `npx firebase emulators:exec --project demo-anticuerpos-rules --only firestore,auth,functions "node tests/firestore-rules.cjs"` desde la raíz. Validar que se compilan reglas y se carga la función. Nunca ejecutar pruebas contra producción.
3. Para pruebas manuales en **copia local** de la web, definir `FIREBASE_CONFIG` para el proyecto demo con apiKey de prueba, `window.ANTICUERPOS_EMULATORS=true` y `window.ANTICUERPOS_PRESENCE_URL='http://127.0.0.1:5001/demo-anticuerpos-rules/europe-west1/substituteAbsent'`. Servir por localhost, iniciar emuladores (auth 9099, Firestore 8080, Functions 5001), usar dos perfiles de navegador diferentes. Verificar que se crea P-XXXX, ambos latidos aparecen, cambiar de pestaña/desconectar al invitado 60 s, observar sustitución y vuelta al control, repetir con anfitrión y traspaso, revancha, Guante, dos ausentes, cortes breves y peticiones repetidas. Comprobar que el anfitrión no puede leer la mano humana por Firestore.
4. Probar Android en dos dispositivos y comparar latencia/coste de latidos y funciones. Solo después, desplegar reglas y función en el proyecto adecuado (requiere confirmar configuración/facturación), configurar la URL HTTPS del endpoint propio y activar el protocolo para las nuevas salas. No usar una URL de terceros: el cliente envía el token Firebase Auth.

Pruebas realizadas: las 10 suites Node precedentes y `tests/presence.cjs` (11/11) pasan, con reloj simulado, autorización lógica, expiración, reconexión, conservación de identidad y mano privada, rechazo de replay y ejecución de CPU en los tres niveles. La comprobación de sintaxis JavaScript pasa. Las pruebas de emulador añaden latidos falsificados, lectura de presencia por terceros, escritura sin latido y lectura de mano humana por anfitrión, pero **no se han ejecutado**. El contrato de reglas solo verifica estructura; no sustituye al compilador. No hay prueba real de red, navegador, Android ni despliegue.

## Validación de diciembre de 2026: emuladores reales y salas equilibradas

En esta revisión se instalaron Firebase CLI 14.27.0, Firebase SDK 11.10.0, Rules Unit Testing 4.0.1, Functions 6.6.0 y Java 21. El emulador de Firestore 1.19.8 compiló las reglas. Las pruebas revelaron que las reglas previas superaban el máximo de 1.000 expresiones en actualizaciones legítimas. Se almacenan referencias a mapas en variables locales y se elige la rama apropiada según el estado de sala. En el reparto inicial se comprueba la correspondencia asiento/jugador; durante las jugadas se mantiene la identidad y tamaño de la lista, con asientos inmutables. No se eliminan las restricciones de identidad o estado.

Resultados verificados con el proyecto **demo-anticuerpos-rules**:
- Reglas de Firestore: PASAN, incluidas manos privadas, turnos ajenos, ranking, latidos falsificados, revisión y protocolo inmutables, y creación y jugada real con cinco asientos. Las denegaciones esperadas aparecen en los logs.
- Chromium headless, dos perfiles independientes a 390x844 contra Auth y Firestore locales: PASA creación B-XXXX, unión, reparto de 3 cartas a cada cliente, denial de lectura de la mano humana rival, sustitución y vuelta mediante el mismo UID, y descarte realizado por el jugador reincorporado. Se cerró el navegador invitado y se envejecieron las fechas de la partida y latido mediante el Admin SDK de pruebas para simular los 60 s; no es una medición de tiempo real de 60 s.
- El emulador oficial de Functions cargó y anunció `substituteAbsent`, pero al atender peticiones falló con EPERM sobre un socket Unix del entorno. Para completar la prueba sin acceso a producción se utilizó el adaptador **exclusivo de pruebas localhost** de `tests/browser-online.cjs`, que verifica el ID token con Auth emulado y llama al controlador exportado `substituteAbsent.run`, usando Firestore Admin SDK real contra el emulador. Solo se devuelve el resultado del controlador. El adaptador no forma parte del servicio desplegable. La integración con el transporte oficial de Functions queda pendiente, igual que Android real.
- Las 11 suites Node anteriores vuelven a pasar. La generación del motor incluye las mismas reglas de los doctores para la CPU de sustitución y el cliente.

Nuevas salas **B-XXXX** (cuando se configure el endpoint) usan `onlineProtocol:2` y `powerRules:2`; las salas **P-XXXX** mantienen `powerRules:1`. Las salas anteriores de cuatro caracteres también conservan su comportamiento. El prefijo codifica la versión de equilibrio, se valida en cliente, reglas y backend, y se impide cambiarla en una partida. No se migra una partida en curso. El endpoint de producción sigue sin configurar y por tanto las salas B-XXXX no se crean en producción todavía.

Reproducción desde la raíz en un entorno con Node 22, Java 21 y acceso a npm:
```sh
npm install
npm ci --prefix functions
npx playwright install chromium
npm run build:engine
npm test
npm run test:rules
npm run test:online
```
Si el entorno bloquea los sockets Unix de Functions, el adaptador de prueba permite validar el controlador sin simular Firestore/Auth:
```sh
AC_TEST_FUNCTION_ADAPTER=1 npx firebase emulators:exec --project demo-anticuerpos-rules --only firestore,auth "node tests/browser-online.cjs"
```
En PowerShell, definir primero `$env:AC_TEST_FUNCTION_ADAPTER="1"`. Para usar un Chromium existente indicar la ruta en `CHROMIUM_PATH`. No ejecutar el adaptador con datos reales. Se incluye un lockfile de Functions; las dependencias de desarrollo de la raíz fijan las versiones directas, pero aún no su lockfile.

No se ha cambiado `main`, desplegado Firebase ni publicado nueva versión Android. Antes de activar la URL HTTPS propia: ejecutar el transporte oficial de Functions en un entorno compatible, probar interrupciones reales de red, traspaso de anfitrión, revancha y partidas de 2–5 jugadores en Android, confirmar facturación/TTL y revisar seguridad integral. La presencia y el equilibrio han quedado preparados, no habilitados en producción.
