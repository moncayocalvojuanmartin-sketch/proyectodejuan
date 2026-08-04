/* ==========================================================================
   main.js — Arranque y orquestación.

   Conecta los eventos de la interfaz con el motor y decide cuándo guardar.
   ========================================================================== */

(function () {
  'use strict';

  var configJugadores = [];
  var cantidadJugadores = 4;
  var ultimaConfig = null;   /* para el botón de revancha */

  function $(id) { return document.getElementById(id); }

  /* --- Guardado --------------------------------------------------------- */

  function guardar() {
    var estado = Motor.estado();
    if (estado && !estado.terminada) Almacenamiento.guardarPartida(estado);
  }

  /* --- Menú -------------------------------------------------------------- */

  function refrescarMenu() {
    $('btn-continuar').classList.toggle('oculto', !Almacenamiento.hayPartida());
    $('aviso-storage').classList.toggle('oculto', Almacenamiento.disponible);
  }

  /* --- Configuración de la partida ---------------------------------------- */

  function abrirConfig() {
    var prefs = Almacenamiento.leerPrefs();
    var previos = prefs.ultimosJugadores || [];

    configJugadores = [];
    for (var i = 0; i < 4; i++) {
      configJugadores.push({
        nombre: previos[i] ? previos[i].nombre : '',
        ficha: previos[i] ? previos[i].ficha : Interfaz.FICHAS[i].id
      });
    }
    /* Si los datos guardados dejaran fichas repetidas, se reparten de nuevo. */
    if (!fichasUnicas(configJugadores)) {
      for (var k = 0; k < 4; k++) configJugadores[k].ficha = Interfaz.FICHAS[k].id;
    }

    Interfaz.mostrarErrorConfig('');
    dibujarConfig();
    Interfaz.mostrarPantalla('pantalla-config');
  }

  function fichasUnicas(lista) {
    var vistas = {};
    for (var i = 0; i < lista.length; i++) {
      if (vistas[lista[i].ficha]) return false;
      vistas[lista[i].ficha] = true;
    }
    return true;
  }

  function dibujarConfig() {
    Interfaz.pintarConfig(cantidadJugadores, configJugadores);
    Interfaz.refrescarDisponibilidad(configJugadores.slice(0, cantidadJugadores));
  }

  function conectarConfig() {
    $('num-jugadores').addEventListener('click', function (e) {
      var boton = e.target.closest('button[data-num]');
      if (!boton) return;
      cantidadJugadores = parseInt(boton.getAttribute('data-num'), 10);

      var botones = this.querySelectorAll('button');
      for (var i = 0; i < botones.length; i++) botones[i].classList.remove('activo');
      boton.classList.add('activo');

      dibujarConfig();
      Interfaz.mostrarErrorConfig('');
    });

    $('lista-config').addEventListener('click', function (e) {
      var boton = e.target.closest('.ficha-opcion');
      if (!boton || boton.disabled) return;
      var fila = boton.closest('.fila-config');
      var indice = parseInt(fila.getAttribute('data-indice'), 10);
      configJugadores[indice].ficha = boton.getAttribute('data-ficha');
      Interfaz.refrescarDisponibilidad(configJugadores.slice(0, cantidadJugadores));
    });

    $('lista-config').addEventListener('input', function (e) {
      if (e.target.tagName !== 'INPUT') return;
      var fila = e.target.closest('.fila-config');
      var indice = parseInt(fila.getAttribute('data-indice'), 10);
      configJugadores[indice].nombre = e.target.value;
    });

    $('btn-empezar').addEventListener('click', empezarPartida);
  }

  function empezarPartida() {
    var elegidos = [];
    for (var i = 0; i < cantidadJugadores; i++) {
      var nombre = (configJugadores[i].nombre || '').trim();
      elegidos.push({
        nombre: nombre || ('Explorador ' + (i + 1)),
        ficha: configJugadores[i].ficha
      });
    }

    if (!fichasUnicas(elegidos)) {
      Interfaz.mostrarErrorConfig('Cada explorador necesita una ficha distinta.');
      return;
    }

    var prefs = Almacenamiento.leerPrefs();
    prefs.ultimosJugadores = elegidos;
    Almacenamiento.guardarPrefs(prefs);

    ultimaConfig = elegidos;
    Motor.nuevaPartida(elegidos);
    entrarAlJuego();
  }

  /* --- Entrada al tablero -------------------------------------------------- */

  function entrarAlJuego() {
    Interfaz.mostrarPantalla('pantalla-juego');
    Interfaz.pintarEstado(Motor.estado());
    Interfaz.mostrarDado('–', false);
    guardar();

    var estado = Motor.estado();
    if (estado.fase === 'resolviendo' && estado.pendiente) {
      /* La partida se guardó a mitad de una resolución: se retoma ahí. */
      Interfaz.habilitarTirada(false);
      resolverAccion();
    } else {
      prepararControlesTurno();
    }
  }

  function prepararControlesTurno() {
    var j = Motor.jugadorActual();
    if (!j) return;
    Interfaz.mostrarElegirDado(!!j.dadoElegido);
    Interfaz.habilitarTirada(true);
  }

  /* --- Turno: tirada y movimiento ------------------------------------------- */

  function tirar(valorElegido) {
    Interfaz.habilitarTirada(false);
    Interfaz.mostrarElegirDado(false);

    var tirada = Motor.tirarDado(valorElegido);
    if (!tirada) return;

    Interfaz.mostrarDado(tirada.dado, true);
    guardar();

    setTimeout(function () {
      Interfaz.animarMovimiento(tirada.desde, tirada.hasta, function () {
        Interfaz.pintarEstado(Motor.estado());
        resolverAccion();
      });
    }, 450);
  }

  function resolverAccion() {
    var accion = Motor.accionPendiente();
    if (!accion) { finalizarTurno(); return; }

    switch (accion.tipo) {
      case 'pregunta':  mostrarPregunta(accion); break;
      case 'tesoro':    mostrarTesoro(accion); break;
      case 'evento':    mostrarEvento(accion); break;
      case 'corriente': mostrarCorriente(accion); break;
      case 'meta':      mostrarMeta(); break;
      default:          resolverSilencioso(); break;
    }
  }

  /* Un tramo de descanso no merece un modal: se anota y se pasa el turno. */
  function resolverSilencioso() {
    Motor.aplicarEfecto();
    Interfaz.pintarEstado(Motor.estado());
    guardar();
    setTimeout(finalizarTurno, 500);
  }

  /* --- Desafío Marino -------------------------------------------------------- */

  function mostrarPregunta(accion) {
    var zona = Tablero.ZONAS[accion.zona - 1];
    var letras = ['A', 'B', 'C', 'D'];

    var html = '<div class="opciones">';
    for (var i = 0; i < accion.opciones.length; i++) {
      html += '<button class="opcion" data-opcion="' + i + '">' +
                '<span class="opcion-letra">' + letras[i] + '</span>' +
                '<span>' + Interfaz.esc(accion.opciones[i]) + '</span>' +
              '</button>';
    }
    html += '</div>';

    Interfaz.abrirModal({
      supra: 'Desafío Marino · ' + zona.nombre,
      titulo: accion.enunciado,
      imagen: 'assets/carta-desafio.jpg',
      html: html,
      acciones: []
    });

    var contenedor = $('modal-contenido');
    contenedor.addEventListener('click', alResponder);

    function alResponder(e) {
      var boton = e.target.closest('.opcion');
      if (!boton) return;
      contenedor.removeEventListener('click', alResponder);

      var elegida = parseInt(boton.getAttribute('data-opcion'), 10);
      var resultado = Motor.responder(elegida);
      Interfaz.pintarEstado(Motor.estado());
      guardar();

      var botones = contenedor.querySelectorAll('.opcion');
      for (var b = 0; b < botones.length; b++) {
        botones[b].disabled = true;
        if (b === resultado.correctaIndice) botones[b].classList.add('correcta');
        else if (b === elegida) botones[b].classList.add('incorrecta');
      }

      var veredicto;
      if (resultado.correcto) {
        veredicto = '<p class="veredicto acierto">¡Correcto! +' + resultado.conchas +
                    (resultado.conchas === 1 ? ' concha' : ' conchas') +
                    (resultado.bonificado ? ' (con la bonificación del tesoro)' : '') + '</p>';
      } else {
        veredicto = '<p class="veredicto fallo">No es la respuesta. Esta vez no ganas conchas.</p>';
      }

      contenedor.insertAdjacentHTML('beforeend',
        veredicto + '<div class="explicacion">' + Interfaz.esc(resultado.explicacion) + '</div>');

      $('modal-acciones').innerHTML = '';
      ponerBotonContinuar();
    }
  }

  /* --- Carta de Tesoro --------------------------------------------------------- */

  function mostrarTesoro(accion) {
    Interfaz.abrirModal({
      supra: 'Carta de Tesoro',
      titulo: accion.carta.titulo,
      imagen: accion.carta.imagen,
      html: '<p class="modal-texto-carta">' + Interfaz.esc(accion.carta.texto) + '</p>',
      acciones: [{
        texto: 'Reclamar',
        primario: true,
        alPulsar: aplicarYMostrarEfecto
      }]
    });
  }

  /* --- Carta de Evento ---------------------------------------------------------- */

  function mostrarEvento(accion) {
    var html = '<p class="modal-texto-carta">' + Interfaz.esc(accion.carta.descripcion) + '</p>' +
               '<div class="modal-dado-tirada">🎲 Sale un ' + accion.tirada + '</div>' +
               '<h4 style="margin:0 0 8px;font-family:var(--display);color:#3f2f10">' +
                 Interfaz.esc(accion.resultado.nombre) + '</h4>' +
               '<p>' + Interfaz.esc(accion.resultado.texto) + '</p>';

    Interfaz.abrirModal({
      supra: 'Carta de Evento',
      titulo: accion.carta.titulo,
      imagen: accion.carta.imagen,
      html: html,
      acciones: [{
        texto: 'Afrontarlo',
        primario: true,
        alPulsar: aplicarYMostrarEfecto
      }]
    });
  }

  /* --- Corriente y meta ----------------------------------------------------------- */

  function mostrarCorriente(accion) {
    var favorable = accion.valor > 0;
    Interfaz.abrirModal({
      supra: 'Corriente',
      titulo: favorable ? 'Corriente favorable' : 'Resaca',
      html: '<p class="modal-texto-carta">' +
              (favorable
                ? 'El agua te empuja hacia el arrecife: avanzas ' + accion.valor + ' casillas.'
                : 'Una resaca te arrastra de vuelta: retrocedes ' + Math.abs(accion.valor) + ' casillas.') +
            '</p>',
      acciones: [{ texto: 'Dejarse llevar', primario: true, alPulsar: aplicarYMostrarEfecto }]
    });
  }

  function mostrarMeta() {
    var j = Motor.jugadorActual();
    Interfaz.abrirModal({
      supra: 'Sunken Atlantis',
      titulo: '¡Llegas al arrecife!',
      html: '<p class="modal-texto-carta">' + Interfaz.esc(j.nombre) +
            ' alcanza la meta en la posición ' + j.ordenLlegada + '.</p>' +
            '<p>La expedición continúa: aquí ya no se recolectan conchas, así que ahora ' +
            'solo queda esperar y ver si tu botín aguanta hasta el final.</p>',
      acciones: [{ texto: 'Esperar al resto', primario: true, alPulsar: aplicarYMostrarEfecto }]
    });
  }

  /* --- Aplicación de efectos ------------------------------------------------------- */

  function aplicarYMostrarEfecto() {
    var accion = Motor.accionPendiente();
    var resultado = Motor.aplicarEfecto();
    var estado = Motor.estado();
    guardar();

    var html = '';
    for (var i = 0; i < resultado.mensajes.length; i++) {
      html += '<li>' + Interfaz.esc(resultado.mensajes[i]) + '</li>';
    }

    var titulo = (accion && accion.tipo === 'evento') ? accion.resultado.nombre : 'Efecto aplicado';
    var supra = (accion && accion.tipo === 'evento') ? 'Resultado del evento' : 'Resultado';

    Interfaz.abrirModal({
      supra: supra,
      titulo: titulo,
      html: '<ul class="efectos-lista">' + (html || '<li>Sin efecto.</li>') + '</ul>',
      acciones: []
    });

    function continuar() {
      if (resultado.reTirada) {
        Interfaz.cerrarModal();
        Interfaz.pintarEstado(estado);
        prepararControlesTurno();
      } else {
        finalizarTurno();
      }
    }

    if (resultado.movimiento && resultado.movimiento.desde !== resultado.movimiento.hasta) {
      $('modal-acciones').innerHTML =
        '<button class="btn btn-primario" id="btn-ver-movimiento">Ver el movimiento</button>';
      $('btn-ver-movimiento').addEventListener('click', function () {
        Interfaz.cerrarModal();
        Interfaz.animarMovimiento(resultado.movimiento.desde, resultado.movimiento.hasta, function () {
          Interfaz.pintarEstado(Motor.estado());
          continuar();
        });
      });
      $('btn-ver-movimiento').focus();
    } else {
      Interfaz.pintarEstado(estado);
      ponerBotonContinuar(continuar);
    }
  }

  /* Botón de cierre del modal; por defecto pasa el turno. */
  function ponerBotonContinuar(alPulsar) {
    var accion = alPulsar || finalizarTurno;
    $('modal-acciones').innerHTML =
      '<button class="btn btn-primario" id="btn-continuar-turno">Continuar</button>';
    var boton = $('btn-continuar-turno');
    boton.addEventListener('click', accion);
    boton.focus();
  }

  /* --- Fin de turno y de partida ------------------------------------------------------ */

  function finalizarTurno() {
    Interfaz.cerrarModal();

    var resultado = Motor.finalizarTurno();
    Interfaz.pintarEstado(Motor.estado());

    if (resultado.terminada) {
      terminarPartida(resultado);
      return;
    }

    guardar();
    Interfaz.mostrarDado('–', false);
    prepararControlesTurno();

    if (resultado.saltados && resultado.saltados.length) {
      Interfaz.abrirModal({
        supra: 'Interrupción de Rutas',
        titulo: 'Turno perdido',
        html: '<p>' + Interfaz.esc(resultado.saltados.join(', ')) +
              (resultado.saltados.length === 1 ? ' pierde su turno' : ' pierden su turno') +
              ' por la tormenta.</p>',
        acciones: [{ texto: 'Seguir', primario: true, alPulsar: Interfaz.cerrarModal }]
      });
    }
  }

  function terminarPartida(resultado) {
    var estado = Motor.estado();
    Almacenamiento.agregarAlHistorial(Motor.resumenPartida());
    Almacenamiento.actualizarRanking(estado.jugadores, resultado.ganador.id);
    Almacenamiento.borrarPartida();

    Interfaz.pintarFinal(resultado.clasificacion);
    Interfaz.mostrarPantalla('pantalla-final');
    refrescarMenu();
  }

  /* --- Conexión de eventos generales ------------------------------------------------- */

  function conectarNavegacion() {
    document.addEventListener('click', function (e) {
      var boton = e.target.closest('[data-volver]');
      if (!boton) return;
      Interfaz.mostrarPantalla(boton.getAttribute('data-volver'));
      refrescarMenu();
    });

    $('btn-nueva').addEventListener('click', function () {
      if (Almacenamiento.hayPartida()) {
        Interfaz.abrirModal({
          supra: 'Atención',
          titulo: 'Hay una expedición sin terminar',
          html: '<p>Si empiezas una nueva, la partida guardada se perderá.</p>',
          acciones: [
            { texto: 'Cancelar', alPulsar: Interfaz.cerrarModal },
            {
              texto: 'Empezar de nuevo', primario: true,
              alPulsar: function () {
                Almacenamiento.borrarPartida();
                Interfaz.cerrarModal();
                abrirConfig();
              }
            }
          ]
        });
      } else {
        abrirConfig();
      }
    });

    $('btn-continuar').addEventListener('click', function () {
      var guardado = Almacenamiento.cargarPartida();
      if (!guardado) { refrescarMenu(); return; }
      Motor.restaurar(guardado);
      entrarAlJuego();
    });

    $('btn-historial').addEventListener('click', function () {
      Interfaz.pintarHistorial(Almacenamiento.leerHistorial());
      Interfaz.mostrarPantalla('pantalla-historial');
    });

    $('btn-ranking').addEventListener('click', function () {
      Interfaz.pintarRanking(Almacenamiento.leerRanking());
      Interfaz.mostrarPantalla('pantalla-ranking');
    });

    $('btn-ayuda').addEventListener('click', function () {
      Interfaz.mostrarPantalla('pantalla-ayuda');
    });

    $('btn-salir').addEventListener('click', function () {
      guardar();
      Interfaz.mostrarPantalla('pantalla-menu');
      refrescarMenu();
    });

    $('btn-revancha').addEventListener('click', function () {
      if (!ultimaConfig) { abrirConfig(); return; }
      Motor.nuevaPartida(ultimaConfig);
      entrarAlJuego();
    });

    $('btn-borrar-historial').addEventListener('click', function () {
      Almacenamiento.borrarHistorial();
      Interfaz.pintarHistorial([]);
    });

    $('btn-borrar-ranking').addEventListener('click', function () {
      Almacenamiento.borrarRanking();
      Interfaz.pintarRanking({});
    });
  }

  function conectarJuego() {
    $('btn-tirar').addEventListener('click', function () { tirar(); });

    $('elegir-dado').addEventListener('click', function (e) {
      var boton = e.target.closest('button[data-valor]');
      if (!boton) return;
      tirar(parseInt(boton.getAttribute('data-valor'), 10));
    });
  }

  /* --- Arranque ------------------------------------------------------------------- */

  function iniciar() {
    Interfaz.crearBurbujas();
    Interfaz.construirTablero();
    Interfaz.conectarModal();
    Interfaz.pintarAyudaCasillas();
    conectarNavegacion();
    conectarConfig();
    conectarJuego();
    refrescarMenu();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
