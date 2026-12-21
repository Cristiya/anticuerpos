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
