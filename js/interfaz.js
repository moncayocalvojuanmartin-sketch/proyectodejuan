/* ==========================================================================
   interfaz.js — Todo lo que toca el DOM.

   No decide reglas: solo dibuja el estado que le entrega el motor y avisa
   de las interacciones del jugador.
   ========================================================================== */

var Interfaz = (function () {
  'use strict';

  var FICHAS = [
    { id: 'pulpo',     nombre: 'Pulpo',            imagen: 'assets/ficha-pulpo.jpg' },
    { id: 'caballito', nombre: 'Caballito de Mar', imagen: 'assets/ficha-caballito.jpg' },
    { id: 'payaso',    nombre: 'Pez Payaso',       imagen: 'assets/ficha-payaso.jpg' },
    { id: 'tortuga',   nombre: 'Tortuga de Mar',   imagen: 'assets/ficha-tortuga.jpg' }
  ];

  var MS_POR_CASILLA = 110;

  function $(id) { return document.getElementById(id); }

  /* Los nombres los escribe el jugador, así que se escapan siempre antes
     de insertarlos en el HTML. */
  function esc(texto) {
    return String(texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fichaPorId(id) {
    for (var i = 0; i < FICHAS.length; i++) {
      if (FICHAS[i].id === id) return FICHAS[i];
    }
    return FICHAS[0];
  }

  /* --- Navegación entre pantallas -------------------------------------- */

  function mostrarPantalla(id) {
    var pantallas = document.querySelectorAll('.pantalla');
    for (var i = 0; i < pantallas.length; i++) {
      pantallas[i].classList.remove('activa');
    }
    var destino = $(id);
    if (destino) destino.classList.add('activa');
    window.scrollTo(0, 0);
  }

  /* --- Atmósfera -------------------------------------------------------- */

  function crearBurbujas() {
    var contenedor = document.querySelector('.burbujas');
    if (!contenedor) return;
    var html = '';
    for (var i = 0; i < 16; i++) {
      var tam = 5 + Math.random() * 22;
      var izq = Math.random() * 100;
      var dur = 11 + Math.random() * 16;
      var retraso = Math.random() * 18;
      html += '<span class="burbuja" style="width:' + tam.toFixed(0) + 'px;height:' + tam.toFixed(0) +
              'px;left:' + izq.toFixed(1) + '%;animation-duration:' + dur.toFixed(1) +
              's;animation-delay:-' + retraso.toFixed(1) + 's"></span>';
    }
    contenedor.innerHTML = html;
  }

  /* --- Tablero ---------------------------------------------------------- */

  function construirTablero() {
    var contenedor = $('tablero');
    var html = '';

    for (var pos = 0; pos <= Tablero.META; pos++) {
      var casilla = Tablero.casilla(pos);
      var zona = Tablero.zonaDe(pos);
      var coord = Tablero.coordenadas(pos);
      var color = zona ? zona.color : 'transparent';

      var titulo = Tablero.etiqueta(casilla.tipo);
      if (casilla.tipo === Tablero.TIPO.CORRIENTE) {
        titulo += ' ' + (casilla.valor > 0 ? '+' : '') + casilla.valor;
      }
      if (zona) titulo += ' · ' + zona.nombre;

      html += '<div class="casilla casilla-' + casilla.tipo + '" id="casilla-' + pos + '"' +
              ' style="grid-row:' + (coord.fila + 1) + ';grid-column:' + (coord.columna + 1) +
              ';--color-zona:' + color + '"' +
              ' title="' + esc(titulo) + '">' +
                '<span class="casilla-numero">' + (pos === 0 ? '' : pos) + '</span>' +
                '<span class="casilla-icono">' + Tablero.icono(casilla) + '</span>' +
                '<div class="casilla-fichas" id="fichas-' + pos + '"></div>' +
              '</div>';
    }

    contenedor.innerHTML = html;
    construirLeyenda();
  }

  function construirLeyenda() {
    var html = '';
    for (var i = 0; i < Tablero.ZONAS.length; i++) {
      var z = Tablero.ZONAS[i];
      html += '<span class="leyenda-item">' +
                '<span class="leyenda-punto" style="background:' + z.color + '"></span>' +
                esc(z.nombre) +
              '</span>';
    }
    $('leyenda').innerHTML = html;
  }

  /* Coloca cada ficha en su casilla. Se vuelve a dibujar entero en cada
     actualización: son 42 nodos, es más simple y no se nota. */
  function pintarFichas(estado) {
    for (var pos = 0; pos <= Tablero.META; pos++) {
      var hueco = $('fichas-' + pos);
      if (hueco) hueco.innerHTML = '';
    }

    var actual = Motor.jugadorActual();
    for (var i = 0; i < estado.jugadores.length; i++) {
      var j = estado.jugadores[i];
      var destino = $('fichas-' + j.pos);
      if (!destino) continue;
      var ficha = fichaPorId(j.ficha);
      var enTurno = (actual && actual.id === j.id && !estado.terminada) ? ' en-turno' : '';
      destino.innerHTML += '<img class="ficha-tablero' + enTurno + '" src="' + ficha.imagen +
                           '" alt="' + esc(j.nombre) + '" title="' + esc(j.nombre) + '">';
    }
  }

  /* Recorre el camino casilla por casilla resaltándolas, y luego avisa. */
  function animarMovimiento(desde, hasta, alTerminar) {
    if (desde === hasta) { alTerminar(); return; }

    var paso = hasta > desde ? 1 : -1;
    var actual = desde;

    function siguiente() {
      if (actual === hasta) {
        setTimeout(alTerminar, 180);
        return;
      }
      actual += paso;
      var celda = $('casilla-' + actual);
      if (celda) {
        celda.classList.add('resaltada');
        (function (nodo) {
          setTimeout(function () { nodo.classList.remove('resaltada'); }, MS_POR_CASILLA + 130);
        })(celda);
      }
      setTimeout(siguiente, MS_POR_CASILLA);
    }
    siguiente();
  }

  /* --- Panel lateral ----------------------------------------------------- */

  function pintarTurno(estado) {
    var j = Motor.jugadorActual();
    if (!j) return;
    var ficha = fichaPorId(j.ficha);

    $('turno-ficha').src = ficha.imagen;
    $('turno-ficha').alt = ficha.nombre;
    $('turno-nombre').textContent = j.nombre;

    var zona = Tablero.zonaDe(j.pos);
    var texto;
    if (j.pos === Tablero.INICIO) {
      texto = 'En el Punto de Partida';
    } else if (j.pos === Tablero.META) {
      texto = 'En el arrecife';
    } else {
      texto = 'Casilla ' + j.pos + (zona ? ' · ' + zona.nombre : '');
    }
    $('turno-zona').textContent = texto;
  }

  function pintarMarcador(estado) {
    var html = '';
    var actual = Motor.jugadorActual();

    for (var i = 0; i < estado.jugadores.length; i++) {
      var j = estado.jugadores[i];
      var ficha = fichaPorId(j.ficha);
      var clases = 'marcador-fila';
      if (actual && actual.id === j.id && !estado.terminada) clases += ' activa';
      if (j.enMeta) clases += ' en-meta';

      var detalle;
      if (j.enMeta) {
        detalle = 'En la meta · llegada n.º ' + j.ordenLlegada;
      } else {
        detalle = 'Casilla ' + j.pos + ' · ' + j.aciertos + '/' + (j.aciertos + j.fallos) + ' aciertos';
      }
      if (j.pierdeTurno) detalle += ' · pierde turno';

      html += '<div class="' + clases + '">' +
                '<img class="marcador-ficha" src="' + ficha.imagen + '" alt="">' +
                '<div class="marcador-datos">' +
                  '<div class="marcador-nombre">' + esc(j.nombre) + '</div>' +
                  '<div class="marcador-detalle">' + detalle + '</div>' +
                '</div>' +
                '<div class="marcador-conchas">' + j.conchas + '<small>conchas</small></div>' +
              '</div>';
    }
    $('marcador').innerHTML = html;
  }

  function pintarRegistro(estado) {
    var html = '';
    var limite = Math.min(estado.registro.length, 14);
    for (var i = 0; i < limite; i++) {
      html += '<li>' + esc(estado.registro[i].texto) + '</li>';
    }
    $('registro').innerHTML = html || '<li>La bitácora está en blanco.</li>';
  }

  function pintarEstado(estado) {
    pintarFichas(estado);
    pintarTurno(estado);
    pintarMarcador(estado);
    pintarRegistro(estado);
  }

  function mostrarDado(valor, animar) {
    var dado = $('dado');
    dado.textContent = valor;
    if (animar) {
      dado.classList.remove('girando');
      void dado.offsetWidth;   /* reinicia la animación */
      dado.classList.add('girando');
    }
  }

  function habilitarTirada(activo) {
    $('btn-tirar').disabled = !activo;
  }

  function mostrarElegirDado(activo) {
    $('elegir-dado').classList.toggle('oculto', !activo);
    $('btn-tirar').classList.toggle('oculto', activo);
  }

  /* --- Modal -------------------------------------------------------------- */

  var accionesModal = [];

  function abrirModal(config) {
    var fondo = $('modal-fondo');

    $('modal-supra').textContent = config.supra || '';
    $('modal-supra').classList.toggle('oculto', !config.supra);
    $('modal-titulo').textContent = config.titulo || '';
    $('modal-contenido').innerHTML = config.html || '';

    var ilustracion = $('modal-ilustracion');
    if (config.imagen) {
      $('modal-imagen').src = config.imagen;
      $('modal-imagen').alt = config.titulo || '';
      ilustracion.classList.remove('oculto');
    } else {
      ilustracion.classList.add('oculto');
    }

    accionesModal = config.acciones || [];
    var htmlAcciones = '';
    for (var i = 0; i < accionesModal.length; i++) {
      htmlAcciones += '<button class="btn' + (accionesModal[i].primario ? ' btn-primario' : '') +
                      '" data-accion="' + i + '">' + esc(accionesModal[i].texto) + '</button>';
    }
    $('modal-acciones').innerHTML = htmlAcciones;

    fondo.classList.add('visible');

    var primerBoton = $('modal-acciones').querySelector('button') ||
                      $('modal-contenido').querySelector('button');
    if (primerBoton) primerBoton.focus();
  }

  function cerrarModal() {
    $('modal-fondo').classList.remove('visible');
    accionesModal = [];
  }

  function conectarModal() {
    $('modal-acciones').addEventListener('click', function (e) {
      var boton = e.target.closest('button[data-accion]');
      if (!boton) return;
      var accion = accionesModal[parseInt(boton.getAttribute('data-accion'), 10)];
      if (accion && accion.alPulsar) accion.alPulsar();
    });
  }

  /* --- Pantalla de configuración -------------------------------------------- */

  function pintarConfig(cantidad, seleccion) {
    var html = '';
    for (var i = 0; i < cantidad; i++) {
      var jug = seleccion[i] || {};
      html += '<div class="fila-config" data-indice="' + i + '">' +
                '<input type="text" maxlength="14" placeholder="Explorador ' + (i + 1) + '"' +
                ' value="' + esc(jug.nombre || '') + '" aria-label="Nombre del explorador ' + (i + 1) + '">' +
                '<div class="fichas-opciones">';
      for (var f = 0; f < FICHAS.length; f++) {
        var elegida = jug.ficha === FICHAS[f].id ? ' elegida' : '';
        html += '<button type="button" class="ficha-opcion' + elegida + '" data-ficha="' + FICHAS[f].id +
                '" title="' + FICHAS[f].nombre + '" aria-label="' + FICHAS[f].nombre + '">' +
                  '<img src="' + FICHAS[f].imagen + '" alt="">' +
                '</button>';
      }
      html += '</div></div>';
    }
    $('lista-config').innerHTML = html;
  }

  /* Atenúa las fichas que ya eligió otro explorador. */
  function refrescarDisponibilidad(seleccion) {
    var filas = $('lista-config').querySelectorAll('.fila-config');
    for (var i = 0; i < filas.length; i++) {
      var botones = filas[i].querySelectorAll('.ficha-opcion');
      for (var b = 0; b < botones.length; b++) {
        var idFicha = botones[b].getAttribute('data-ficha');
        var propia = seleccion[i] && seleccion[i].ficha === idFicha;
        var tomada = false;
        for (var k = 0; k < seleccion.length; k++) {
          if (k !== i && seleccion[k] && seleccion[k].ficha === idFicha) tomada = true;
        }
        botones[b].disabled = tomada;
        botones[b].classList.toggle('elegida', !!propia);
      }
    }
  }

  function mostrarErrorConfig(mensaje) {
    var caja = $('error-config');
    if (!mensaje) {
      caja.classList.add('oculto');
      return;
    }
    caja.textContent = mensaje;
    caja.classList.remove('oculto');
  }

  /* --- Pantalla final --------------------------------------------------------- */

  function pintarFinal(clasificacion) {
    var ganador = clasificacion[0];
    $('final-titulo').textContent = ganador.nombre + ' gana la expedición';

    var html = '';
    for (var i = 0; i < clasificacion.length; i++) {
      var j = clasificacion[i];
      var ficha = fichaPorId(j.ficha);
      var total = j.aciertos + j.fallos;
      var pct = total ? Math.round((j.aciertos / total) * 100) : 0;

      html += '<div class="podio-fila' + (i === 0 ? ' ganador' : '') + '">' +
                '<div class="podio-puesto">' + (i + 1) + '.</div>' +
                '<img class="podio-ficha" src="' + ficha.imagen + '" alt="">' +
                '<div class="podio-datos">' +
                  '<div class="podio-nombre">' + esc(j.nombre) + '</div>' +
                  '<div class="podio-detalle">' + j.aciertos + ' de ' + total +
                    ' desafíos (' + pct + '%) · llegada n.º ' + (j.ordenLlegada || '—') + '</div>' +
                '</div>' +
                '<div class="podio-conchas">' + j.conchas + '</div>' +
              '</div>';
    }
    $('podio').innerHTML = html;
  }

  /* --- Historial y ranking ------------------------------------------------------ */

  function formatearFecha(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('es', { day: '2-digit', month: 'short', year: 'numeric' }) +
           ' · ' + d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
  }

  function pintarHistorial(partidas) {
    if (!partidas.length) {
      $('contenido-historial').innerHTML =
        '<p class="vacio">Todavía no has terminado ninguna expedición.</p>';
      return;
    }
    var html = '';
    for (var i = 0; i < partidas.length; i++) {
      var p = partidas[i];
      var nombres = [];
      for (var k = 0; k < p.jugadores.length; k++) {
        nombres.push(esc(p.jugadores[k].nombre) + ' (' + p.jugadores[k].conchas + ')');
      }
      html += '<div class="historial-item">' +
                '<div class="historial-cabecera">' +
                  '<span class="historial-ganador">🏆 ' + esc(p.ganador) + '</span>' +
                  '<span class="historial-fecha">' + formatearFecha(p.fecha) + '</span>' +
                '</div>' +
                '<div class="historial-jugadores">' + nombres.join(' · ') + '</div>' +
              '</div>';
    }
    $('contenido-historial').innerHTML = html;
  }

  function pintarRanking(ranking) {
    var lista = [];
    for (var clave in ranking) {
      if (Object.prototype.hasOwnProperty.call(ranking, clave)) lista.push(ranking[clave]);
    }
    if (!lista.length) {
      $('contenido-ranking').innerHTML =
        '<p class="vacio">El ranking se llenará cuando termines tu primera expedición.</p>';
      return;
    }

    lista.sort(function (a, b) {
      if (b.victorias !== a.victorias) return b.victorias - a.victorias;
      return b.conchas - a.conchas;
    });

    var html = '<table class="tabla"><thead><tr>' +
               '<th>Explorador</th><th>Victorias</th><th>Partidas</th>' +
               '<th>Conchas</th><th>Aciertos</th></tr></thead><tbody>';
    for (var i = 0; i < lista.length; i++) {
      var r = lista[i];
      var total = r.aciertos + r.fallos;
      var pct = total ? Math.round((r.aciertos / total) * 100) : 0;
      html += '<tr>' +
                '<td class="destacado">' + esc(r.nombre) + '</td>' +
                '<td>' + r.victorias + '</td>' +
                '<td>' + r.partidas + '</td>' +
                '<td>' + r.conchas + '</td>' +
                '<td>' + pct + '%</td>' +
              '</tr>';
    }
    html += '</tbody></table>';
    $('contenido-ranking').innerHTML = html;
  }

  function pintarAyudaCasillas() {
    var items = [
      ['❓', 'Desafío Marino', 'Responde una pregunta de la zona. Si aciertas, ganas conchas.'],
      ['💎', 'Carta de Tesoro', 'Robas una carta con una bonificación: avanzar, conchas extra o ventajas.'],
      ['🌀', 'Carta de Evento', 'Se lanza el dado y ocurre un imprevisto que puede afectar a todos.'],
      ['🌊', 'Corriente', 'Te empuja hacia adelante o te arrastra hacia atrás un número fijo de casillas.'],
      ['🫧', 'Descanso', 'Un tramo tranquilo: no ocurre nada.'],
      ['🏝️', 'Meta', 'El arrecife. Al llegar dejas de jugar y esperas al resto de la expedición.']
    ];
    var html = '';
    for (var i = 0; i < items.length; i++) {
      html += '<li><span class="icono">' + items[i][0] + '</span>' +
              '<span><strong>' + items[i][1] + '</strong><br>' + items[i][2] + '</span></li>';
    }
    $('lista-ayuda-casillas').innerHTML = html;
  }

  return {
    FICHAS: FICHAS,
    esc: esc,
    fichaPorId: fichaPorId,
    mostrarPantalla: mostrarPantalla,
    crearBurbujas: crearBurbujas,
    construirTablero: construirTablero,
    pintarEstado: pintarEstado,
    animarMovimiento: animarMovimiento,
    mostrarDado: mostrarDado,
    habilitarTirada: habilitarTirada,
    mostrarElegirDado: mostrarElegirDado,
    abrirModal: abrirModal,
    cerrarModal: cerrarModal,
    conectarModal: conectarModal,
    pintarConfig: pintarConfig,
    refrescarDisponibilidad: refrescarDisponibilidad,
    mostrarErrorConfig: mostrarErrorConfig,
    pintarFinal: pintarFinal,
    pintarHistorial: pintarHistorial,
    pintarRanking: pintarRanking,
    pintarAyudaCasillas: pintarAyudaCasillas
  };
})();
