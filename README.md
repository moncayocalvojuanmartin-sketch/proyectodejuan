# Aventura en las Profundidades

Juego de mesa educativo sobre ecología marina, jugable en el navegador. De 2 a 4
exploradores recorren cinco zonas del océano respondiendo Desafíos Marinos hasta
llegar al arrecife de coral. Toda la partida se guarda en el `localStorage` del
navegador: no hay servidor ni base de datos.

## Cómo jugar

La expedición sale de la playa y avanza por 40 casillas hasta el arrecife.

**Llegar primero no basta para ganar.** La partida continúa hasta que todos los
exploradores alcanzan la meta, y vence quien haya recolectado **más conchas**. Si
hay empate, desempata haber llegado antes. Como en la meta ya no se ganan
conchas, correr demasiado tiene su precio: hay que decidir entre avanzar y
quedarse respondiendo.

### Las casillas

| Casilla | Qué ocurre |
|---|---|
| ❓ Desafío Marino | Una pregunta de la zona. Si aciertas, ganas conchas |
| 💎 Carta de Tesoro | Una bonificación: avanzar, conchas extra o una ventaja |
| 🌀 Carta de Evento | Se lanza el dado y ocurre un imprevisto |
| 🌊 Corriente | Te empuja o te arrastra un número fijo de casillas |
| 🫧 Descanso | No ocurre nada |
| 🏝️ Meta | El arrecife: dejas de jugar y esperas al resto |

### Las conchas

Se ganan acertando Desafíos Marinos: **1** si la pregunta es fácil, **2** si es
media y **3** si es difícil. La dificultad sube con la profundidad, así que las
zonas finales valen más. Al fallar no se gana nada, pero la explicación se
muestra igual.

### Las zonas

| # | Zona | Tema de las preguntas |
|---|---|---|
| 1 | Pulpo Reef | Arrecifes de coral |
| 2 | Golden Kelp Forests | Bosques de algas |
| 3 | Pei-Pei Atoll | Biodiversidad marina |
| 4 | Turtle Shallows | Especies en peligro |
| 5 | Sunken Atlantis | Contaminación y conservación |

Son 40 preguntas en total, 8 por zona, y no se repiten dentro de una misma
partida.

## Cómo ejecutarlo

Abre `index.html` con doble clic. No necesita servidor, ni instalar nada, ni
compilar: se usan `<script>` clásicos precisamente para que funcione igual desde
un archivo local y publicado en la web.

## Qué se guarda en el navegador

Cuatro claves con el prefijo `aventura_profundidades:`

- **`partida`** — la partida en curso, guardada tras cada jugada. Al volver
  aparece «Continuar partida» y se retoma justo donde iba, incluso a mitad de
  una carta sin resolver.
- **`historial`** — las últimas 20 expediciones terminadas.
- **`ranking`** — victorias, conchas y porcentaje de aciertos acumulados por
  jugador.
- **`prefs`** — los nombres y fichas de la última partida.

Si el navegador tiene el almacenamiento bloqueado (modo incógnito, cookies
restringidas), el juego avisa en el menú y sigue funcionando sin guardar.

## Estructura

```
index.html          Pantallas del juego
style.css           Estilos
assets/             Tablero, cartas y fichas
js/
  tablero.js        Recorrido: 42 posiciones, 5 zonas
  preguntas.js      Banco de 40 Desafíos Marinos
  cartas.js         Cartas de Evento y de Tesoro
  almacenamiento.js Acceso al localStorage
  motor.js          Reglas y estado (no toca el DOM)
  interfaz.js       Dibujado y modales (no decide reglas)
  main.js           Arranque y orquestación
```

La separación entre `motor.js` e `interfaz.js` es deliberada: el motor se puede
probar sin navegador, y el aspecto se puede cambiar sin tocar las reglas.

## Nota sobre las cartas de Evento

Las cartas originales del proyecto traen el **nombre** de cada efecto
(«Inversión de Turnos», «Terremoto de Casillas», «Reinicio de Dados», «Desvío de
Tropas», «Interrupción de Rutas») pero no explican su mecánica. Los efectos
implementados son una interpretación coherente con cada nombre, y están
documentados en [`docs/diseno-del-juego.md`](docs/diseno-del-juego.md). Se
cambian editando `js/cartas.js`.

Lo mismo aplica a cuatro de las cinco Cartas de Tesoro: solo «El Cofre de la
Fortuna» viene del material original.

## Créditos

Ilustraciones del tablero, las cartas y las fichas: material del proyecto
original *Aventura en las Profundidades*.
