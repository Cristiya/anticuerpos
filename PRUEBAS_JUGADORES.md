# Validación de Anticuerpos con jugadores nuevos

Objetivo: comprobar si alguien que no conoce el juego entiende el primer turno y quiere repetir sin que se le sugiera. No confundir las partidas simuladas de IA o las pruebas automáticas con opiniones humanas.

## Convocatoria y sesiones

- Primera ronda: 5–8 personas que no hayan jugado a Anticuerpos; mezcla de jugadores casuales y habituales. Idealmente Android de gama baja y media, con diferentes tamaños de pantalla.
- Entregar el APK local de **Anticuerpos Pruebas**, generado con `android-app/build.ps1 -Pruebas` (Capacitor, paquete separado `com.cristiya.anticuerpos.pruebas`) o con `android-app/pruebas-locales/build.py --sdk RUTA` (WebView independiente, paquete `com.cristiya.anticuerpos.pruebas.local`). Ambos aíslan Firebase de producción y la instalación normal. El segundo solo permite validar la jugabilidad, no la integración Capacitor ni el multijugador. Ninguno es un AAB ni se debe publicar en Play. No pedir cuentas personales, grabación de pantalla ni audio salvo consentimiento voluntario.
- Dar solo esta instrucción: «Instala Anticuerpos y juega como lo harías normalmente». No explicar menús, reglas ni el botón rápido antes de observar.
- Observar una sesión de 10–20 minutos. Después pedir una opinión breve. Volver a consultar al día siguiente si la persona jugó por iniciativa propia, sin incentivos.
- Las pruebas online requieren emulador o backend de pruebas previamente verificado y configurado; no desplegar en producción para hacer esta prueba.

## Qué registrar (identificador anónimo, sin nombres)

| Señal | Registro |
| --- | --- |
| Primera jugada válida | segundos desde abrir la app; pedir ayuda sí/no |
| Primera partida | modo, número de rivales, dificultad, duración y resultado |
| Frustración | turno aproximado, acción, qué esperaba, bloqueo |
| Comprensión | explica cómo se gana y cómo curarse sin ayuda |
| Revancha espontánea | sí/no, no sugerir el botón |
| Próximo día | volvió por iniciativa propia sí/no/no observado |
| Rendimiento | modelo/dispositivo voluntario, tirones, cierres o controles difíciles |
| Online | tiempo de búsqueda, cancelación, emparejamiento, desconexión y regreso |

## Preguntas finales

1. ¿Qué fue lo más divertido?
2. ¿En qué momento te aburriste o molestaste?
3. ¿Qué carta o efecto no entendiste?
4. ¿Qué te hizo querer repetir o qué te frenó?
5. ¿Jugarías mañana por decisión propia? ¿Por qué?

## Objetivos orientativos de primera ronda (no resultados)

- 4 de 5 comprenden cómo ganar y realizan una jugada válida en los primeros 90 segundos.
- 3 de 5 inician una segunda partida espontáneamente.
- Ningún bloqueo, pérdida de progreso, cierre inesperado o turno imposible.
- Medir duración por modo; investigar las partidas que excedan 10 minutos en duelo, sin imponer final arbitrario.
- Para online, prueba con dos móviles y una red distinta; comprobar que esperar/cancelar no revela datos ni crea salas duplicadas.

Priorizar obstáculos observados por más de una persona y todos los bloqueos técnicos; repetir la ronda tras los cambios. Estos objetivos no equivalen a métricas estadísticamente representativas de Google Play.

## Activación del duelo público (solo pruebas)

`findPublicDuel` empareja usuarios autenticados en una cola privada, con alias automáticos y salas B existentes. No es un ranking competitivo. La búsqueda caduca y no sustituye al jugador real por una CPU sin avisar. Habilitar URL de presencia y matchmaking únicamente después de verificar las reglas y ambas funciones en un proyecto de pruebas. Configurar TTL en `matchmakingTickets.expireAt` y `matchmakingQueue.expireAt`; la lógica de caducidad funciona aunque el borrado físico tarde. Revisar costes, abuso y límites antes de activar públicamente; el prototipo no incluye un sistema completo de control antiabuso ni validación de resultados competitivos. Los botones de salas privadas permanecen disponibles.

Pruebas reproducibles: `npm test`, `npm run test:pace`, `npm run test:priority-browser`, `npm run test:replay-browser`, `npm run test:online` (emuladores).
