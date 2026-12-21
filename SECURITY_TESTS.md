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
