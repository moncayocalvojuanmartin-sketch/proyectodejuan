# Diseño del juego — Aventura en las Profundidades

Documento de referencia de las reglas implementadas. Escrito para poder
auditarlas y cambiarlas sin leer el código.

## Reglamento de partida

Del proyecto original:

> La travesía comienza en la playa, donde los exploradores avanzan por el tablero
> lanzando el dado para determinar su movimiento. Resolución de preguntas de
> Desafío Marino y misiones especiales para obtener conchas o lograr avances
> estratégicos durante el viaje. Ganará quien llegue primero al arrecife de
> coral, siempre que posea el mayor número de conchas recolectadas.

### Cómo se resolvió la condición de victoria

El reglamento no dice qué pasa si el primero en llegar no es quien más conchas
tiene. Decisión tomada: **llegar a la meta no termina la partida.** El explorador
queda en la meta y deja de jugar; la partida sigue hasta que todos llegan y gana
quien más conchas tenga. El orden de llegada solo desempata.

Consecuencia buscada: como en la meta ya no se ganan conchas, adelantarse
demasiado es una desventaja. El juego deja de premiar la suerte del dado y pasa a
premiar responder bien.

## Tablero

42 posiciones: `0` Punto de Partida, `1–40` recorrido, `41` Meta.

Cinco zonas de 8 casillas cada una. Si la tirada supera la meta, se llega igual
(no se exige tirada exacta).

| # | Zona | Casillas | Tema | Color |
|---|---|---|---|---|
| 1 | Pulpo Reef | 1–8 | Arrecifes de coral | `#c9508f` |
| 2 | Golden Kelp Forests | 9–16 | Bosques de algas | `#d19226` |
| 3 | Pei-Pei Atoll | 17–24 | Biodiversidad marina | `#e2673c` |
| 4 | Turtle Shallows | 25–32 | Especies en peligro | `#369b76` |
| 5 | Sunken Atlantis | 33–40 | Contaminación y conservación | `#4a7fd4` |

Cada zona reparte 8 casillas así: **4 Desafío, 1 Tesoro, 1 Evento, 1 Corriente,
1 Descanso**. El orden cambia en cada zona (ver `PATRONES` en `js/tablero.js`)
pero el reparto es fijo y diseñado, no aleatorio: es un tablero, y se puede
aprender.

En pantalla se dibuja en serpentina sobre una rejilla de 7 columnas: las filas
alternan de dirección, imitando el camino del tablero original.

## Conchas

| Dificultad | Conchas |
|---|---|
| Fácil | 1 |
| Media | 2 |
| Difícil | 3 |

Zonas 1–2 fáciles y medias, zona 3 medias, zona 4 medias y difíciles, zona 5
difíciles. Fallar no resta conchas, pero la explicación se muestra igual: el
error es el momento de aprender.

## Cartas de Evento — interpretación propia

⚠️ Las cartas originales traen el nombre de cada efecto pero **no su mecánica**.
Lo siguiente se diseñó a partir del nombre. Para cambiarlo: `js/cartas.js`.

### Caos Temporal

| Dado | Efecto | Mecánica implementada |
|---|---|---|
| 1–2 | Inversión de Turnos | El orden de juego se invierte para el resto de la partida |
| 3–4 | Terremoto de Casillas | Todos los **demás** exploradores retroceden 2 casillas |
| 5–6 | Reinicio de Dados | Vuelves a lanzar el dado y avanzas otra vez |

### El Huracán

| Dado | Efecto | Mecánica implementada |
|---|---|---|
| 1–3 | Desvío de Tropas | Retrocedes 3 casillas |
| 4–6 | Interrupción de Rutas | Pierdes tu próximo turno |

## Cartas de Tesoro

Solo la primera viene del material original; las otras cuatro se añadieron para
dar variedad al mazo.

| Carta | Efecto |
|---|---|
| El Cofre de la Fortuna | Avanza 3 casillas; el próximo turno las conchas valen +20% |
| La Perla Antigua | +2 conchas al instante |
| La Brújula del Navegante | En el próximo turno eliges el valor del dado |
| Corriente Amiga | Avanza 4 casillas |
| Red de Coral | Roba 1 concha al explorador líder |

## Reglas de resolución

Dos reglas existen solo para que el juego no se pueda bloquear:

1. **El movimiento provocado por una carta no vuelve a activar la casilla de
   destino.** Sin esto, un evento podría caer en otro evento indefinidamente.
2. **Solo se puede repetir tirada una vez por turno.** Limita el «Reinicio de
   Dados» encadenado.

Llegar a la meta sí se detecta siempre, venga el movimiento de donde venga.

## Estructura del código

`motor.js` no toca el DOM e `interfaz.js` no decide reglas. Esa frontera permite
simular partidas completas sin navegador, que es como se validó el diseño: 750
partidas automatizadas de 2, 3 y 4 jugadores sin bloqueos ni estados imposibles.

Duración medida (mediana): **12 turnos por jugador**, en cualquier número de
jugadores.

| Jugadores | Turnos mín. | Mediana | Máx. |
|---|---|---|---|
| 2 | 18 | 23 | 34 |
| 3 | 27 | 35 | 49 |
| 4 | 37 | 48 | 62 |

## Persistencia

Cuatro claves con prefijo `aventura_profundidades:` — `partida`, `historial`
(20 últimas), `ranking` (acumulado por nombre) y `prefs`. Todas llevan número de
versión: un guardado de otra versión se descarta en lugar de romper el juego, y
todos los accesos van envueltos en `try/catch` porque en modo incógnito el
navegador puede lanzar excepción al escribir.
