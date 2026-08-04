/* ==========================================================================
   cartas.js — Cartas de Evento y de Tesoro.

   NOTA DE DISEÑO: las cartas originales del proyecto traen el NOMBRE de cada
   efecto pero no su mecánica. Los efectos concretos definidos aquí son una
   interpretación propia, coherente con el nombre de cada resultado.
   ========================================================================== */

var Cartas = (function () {
  'use strict';

  /* Cada resultado declara un `efecto` que el motor sabe aplicar.
     El rango min–max corresponde a la tirada del dado impresa en la carta. */
  var EVENTOS = [
    {
      id: 'caos-temporal',
      titulo: 'Caos Temporal',
      imagen: 'assets/carta-caos.jpg',
      descripcion: 'Introduce eventos aleatorios que alteran drásticamente el flujo del tablero.',
      resultados: [
        {
          min: 1, max: 2,
          nombre: 'Inversión de Turnos',
          efecto: 'invertir-orden',
          texto: 'El tiempo se pliega sobre sí mismo: el orden de juego se invierte para el resto de la expedición.'
        },
        {
          min: 3, max: 4,
          nombre: 'Terremoto de Casillas',
          efecto: 'terremoto',
          valor: 2,
          texto: 'El lecho marino tiembla. Todos los demás exploradores retroceden 2 casillas.'
        },
        {
          min: 5, max: 6,
          nombre: 'Reinicio de Dados',
          efecto: 'volver-a-tirar',
          texto: 'La corriente te impulsa de nuevo: vuelves a lanzar el dado y avanzas otra vez.'
        }
      ]
    },
    {
      id: 'el-huracan',
      titulo: 'Evento: El Huracán',
      imagen: 'assets/carta-huracan.jpg',
      descripcion: 'Cambios inesperados en el movimiento que hacen única cada partida.',
      resultados: [
        {
          min: 1, max: 3,
          nombre: 'Desvío de Tropas',
          efecto: 'retroceder',
          valor: 3,
          texto: 'El huracán te arrastra fuera de tu ruta: retrocedes 3 casillas.'
        },
        {
          min: 4, max: 6,
          nombre: 'Interrupción de Rutas',
          efecto: 'perder-turno',
          texto: 'Las rutas quedan cortadas por la tormenta: pierdes tu próximo turno.'
        }
      ]
    }
  ];

  /* "El Cofre de la Fortuna" reproduce la carta original del proyecto.
     Las otras cuatro se añadieron para dar variedad al mazo. */
  var TESOROS = [
    {
      id: 'cofre-fortuna',
      titulo: 'El Cofre de la Fortuna',
      imagen: 'assets/carta-tesoro.jpg',
      texto: 'Avanzas 3 espacios de inmediato y, en tu próximo turno, las conchas que ganes valen un 20% más.',
      efecto: 'avanzar-y-bonificar',
      valor: 3,
      bonus: 0.2
    },
    {
      id: 'perla-antigua',
      titulo: 'La Perla Antigua',
      imagen: 'assets/carta-tesoro.jpg',
      texto: 'Encuentras una perla olvidada entre las rocas: ganas 2 conchas al instante.',
      efecto: 'ganar-conchas',
      valor: 2
    },
    {
      id: 'brujula-navegante',
      titulo: 'La Brújula del Navegante',
      imagen: 'assets/carta-tesoro.jpg',
      texto: 'La aguja señala tu rumbo: en tu próximo turno eliges tú el valor del dado.',
      efecto: 'elegir-dado'
    },
    {
      id: 'corriente-amiga',
      titulo: 'Corriente Amiga',
      imagen: 'assets/carta-tesoro.jpg',
      texto: 'Una corriente cálida te empuja: avanzas 4 espacios de inmediato.',
      efecto: 'avanzar',
      valor: 4
    },
    {
      id: 'red-coral',
      titulo: 'Red de Coral',
      imagen: 'assets/carta-tesoro.jpg',
      texto: 'Rescatas una concha enredada en la red: se la quitas al explorador que va líder.',
      efecto: 'robar-concha',
      valor: 1
    }
  ];

  function eventoPorId(id) {
    for (var i = 0; i < EVENTOS.length; i++) {
      if (EVENTOS[i].id === id) return EVENTOS[i];
    }
    return null;
  }

  function tesoroPorId(id) {
    for (var i = 0; i < TESOROS.length; i++) {
      if (TESOROS[i].id === id) return TESOROS[i];
    }
    return null;
  }

  /* Traduce la tirada del dado al resultado impreso en la carta. */
  function resultadoPara(evento, tirada) {
    for (var i = 0; i < evento.resultados.length; i++) {
      var r = evento.resultados[i];
      if (tirada >= r.min && tirada <= r.max) return r;
    }
    return evento.resultados[0];
  }

  return {
    eventos: EVENTOS,
    tesoros: TESOROS,
    eventoPorId: eventoPorId,
    tesoroPorId: tesoroPorId,
    resultadoPara: resultadoPara
  };
})();
