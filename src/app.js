const STORAGE_KEYS = {
  currentUser: 'usuarioActual',
  users: 'usuarios'
};

let reservaEnRevision = null;
let reservaParaCancelar = null;

// En el navegador, document existe y este bloque corre normalmente.
// En Jest/Node, document no existe: se salta el registro de listeners
// para poder hacer require("../app") y testear solo las funciones puras
// de abajo (filaResumen, formatearServicios, obtenerTextoOpcion).
if (typeof document !== 'undefined') {
document.addEventListener('DOMContentLoaded', function () {

  renderHabitaciones();
  renderServicios();
  renderOpiniones();
  inicializarCalificacion();

  const formRegister = document.getElementById('form-register');
  const formLogin = document.getElementById('form-login');
  const formReserva = document.getElementById('form-reserva');
  const inputFechaIn = document.getElementById('reserva-fecha-in');
  const inputFechaOut = document.getElementById('reserva-fecha-out');

  formRegister.addEventListener('submit', manejarRegistro);
  formLogin.addEventListener('submit', manejarLogin);
  formReserva.addEventListener('submit', manejarReserva);

  document.getElementById('btn-logout-personal').addEventListener('click', cerrarSesionPersonal);
  document.getElementById('btn-logout-cliente').addEventListener('click', cerrarSesionPersonal);
  document.getElementById('welcome-continue').addEventListener('click', cerrarBienvenida);

  document.getElementById('confirm-reserva-si').addEventListener('click', confirmarYCrearReserva);
  document.getElementById('confirm-reserva-no').addEventListener('click', function () {
    document.getElementById('confirm-reserva-overlay').classList.add('hidden');
    reservaEnRevision = null;
  });

  document.getElementById('reserva-overlay-continue').addEventListener('click', function () {
    document.getElementById('reserva-overlay').classList.add('hidden');
  });

  document.getElementById('cancelar-reserva-si').addEventListener('click', confirmarCancelacion);
  document.getElementById('cancelar-reserva-no').addEventListener('click', function () {
    document.getElementById('cancelar-reserva-overlay').classList.add('hidden');
    reservaParaCancelar = null;
  });

  document.getElementById('panel-tbody').addEventListener('click', function (e) {
    const boton = e.target.closest('[data-codigo]');
    if (boton) abrirConfirmacionCancelacion(boton.dataset.codigo);
  });

  document.getElementById('mis-reservas-tbody').addEventListener('click', function (e) {
    const boton = e.target.closest('[data-codigo]');
    if (boton) abrirConfirmacionCancelacion(boton.dataset.codigo);
  });

  document.getElementById('form-opinion').addEventListener('submit', manejarOpinion);
  document.getElementById('reviews-prev').addEventListener('click', function () {
    desplazarOpiniones(-1);
  });
  document.getElementById('reviews-next').addEventListener('click', function () {
    desplazarOpiniones(1);
  });
  document.getElementById('reviews-container').addEventListener('scroll', actualizarLimitesCarrusel);
  actualizarLimitesCarrusel();

  if (inputFechaIn && inputFechaOut) {
    const hoy = new Date();
    const hoyStr = hoy.toISOString().split('T')[0];

    inputFechaIn.min = hoyStr;
    inputFechaOut.min = hoyStr;

    inputFechaIn.addEventListener('change', function () {
      inputFechaOut.min = this.value || hoyStr;

      if (inputFechaOut.value && inputFechaOut.value < this.value) {
        inputFechaOut.value = '';
      }
    });
  }

  document.getElementById('modal-toggle').addEventListener('change', function (e) {
    if (e.target.checked) {
      limpiarMensajes();
    }
  });

  const btnOpenPersonalInicial = document.getElementById(
    'btn-open-personal'
  );

  if (btnOpenPersonalInicial) {
    btnOpenPersonalInicial.hidden = true;
    btnOpenPersonalInicial.style.display = 'none';
  }

  restaurarSesion();
  actualizarBotonOpinion();

  const btnBackSite = document.getElementById('btn-back-site');
  const btnOpenPersonal = document.getElementById('btn-open-personal');

  if (btnBackSite) {
    btnBackSite.addEventListener('click', function () {
      const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));
      const sitioPublico = document.getElementById('sitio-publico');
      const btnLoginNav = document.getElementById('btn-login-nav');
      cerrarPanelPersonal();
      if (sitioPublico) {
        sitioPublico.style.display = '';
      }
      if (usuarioActual && usuarioActual.rol === 'admin') {
        const btnLoginNav = document.getElementById(
          'btn-login-nav'
        );

        const btnReservaNav = document.getElementById(
          'btn-reserva-nav'
        );

        const btnLogoutPersonal = document.getElementById(
          'btn-logout-personal'
        );

        if (btnLoginNav) {
          btnLoginNav.style.display = 'none';
        }

        if (btnReservaNav) {
          btnReservaNav.style.display = 'none';
        }

        if (btnLogoutPersonal) {
          btnLogoutPersonal.hidden = false;
          btnLogoutPersonal.style.display = 'inline-flex';
        }

        mostrarBotonPanelPersonal();
      } else {
        ocultarBotonPanelPersonal();
      }
    });
  }

  if (btnOpenPersonal) {
    btnOpenPersonal.addEventListener('click', abrirPanelPersonal);
  }
});

// ===========================
// RESERVA — confirmación previa (RF06) + creación (T05)
// ===========================

function obtenerTextoOpcion(selectEl) {
  const opcion = selectEl.options[selectEl.selectedIndex];
  return opcion ? opcion.textContent : '';
}

function filaResumen(etiqueta, valor) {
  return '<div class="reserva-resumen-row"><span>' + etiqueta + '</span><span>' + valor + '</span></div>';
}

function precargarDatosReserva(usuarioActual) {
  if (!usuarioActual || usuarioActual.rol !== 'cliente') return;

  const campoNombre = document.getElementById('reserva-nombre');
  const campoApellido = document.getElementById('reserva-apellido');
  const campoCorreo = document.getElementById('reserva-correo');
  const campoTelefono = document.getElementById('reserva-telefono');
  const campoEdad = document.getElementById('reserva-edad');

  if (!campoNombre || !campoApellido || !campoCorreo || !campoTelefono || !campoEdad) return;

  const partesNombre = (usuarioActual.nombre || '').trim().split(' ');
  campoNombre.value = partesNombre[0] || '';
  campoApellido.value = partesNombre.slice(1).join(' ') || '';
  campoCorreo.value = usuarioActual.email || '';
  campoTelefono.value = usuarioActual.telefono || '';
  campoEdad.value = usuarioActual.edad || '';
}

function leerDatosFormularioReserva() {
  const selectTramo = document.getElementById('tramo-traslado');

  return {
    nombre: document.getElementById('reserva-nombre').value,
    apellido: document.getElementById('reserva-apellido').value,
    correo: document.getElementById('reserva-correo').value,
    telefono: document.getElementById('reserva-telefono').value,
    edad: document.getElementById('reserva-edad').value,
    huespedes: document.getElementById('reserva-huespedes').value,
    numeroTarjeta: document.getElementById('reserva-numero-tarjeta').value,
    fechaIngreso: document.getElementById('reserva-fecha-in').value,
    fechaSalida: document.getElementById('reserva-fecha-out').value,
    habitacionId: document.getElementById('reserva-tipo-habitacion').value,
    tipoCama: document.getElementById('reserva-tipo-cama').value,
    desayuno: document.getElementById('chk-desayuno').checked,
    estacionamiento: document.getElementById('chk-estacionamiento').checked,
    traslado: document.getElementById('chk-traslado').checked,
    tramoTraslado: selectTramo.value,
    tramoTrasladoLabel: obtenerTextoOpcion(selectTramo),
    early: document.getElementById('chk-early').checked,
    late: document.getElementById('chk-late').checked,
    cuna: document.getElementById('chk-cuna').checked,
    comentarios: document.getElementById('reserva-comentarios').value
  };
}

function manejarReserva(evento) {
  evento.preventDefault();

  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));
  if (usuarioActual && usuarioActual.rol === 'admin') {
    mostrarMensaje(
      'reserva-message',
      'El cliente debe realizar la reserva.',
      'error'
    );
    return;
  }

  if (!usuarioActual || usuarioActual.rol !== 'cliente') {
    mostrarMensaje(
      'reserva-message',
      'Necesitás iniciar sesión como cliente para reservar.',
      'error'
    );
    return;
  }

  const datos = leerDatosFormularioReserva();
  const validacion = validarDatosReserva(datos, obtenerReservas());

  if (!validacion.valido) {
    mostrarMensaje('reserva-message', validacion.mensaje, 'error');
    return;
  }

  mostrarMensaje('reserva-message', '', '');

  const costo = calcularCostoReserva(datos, validacion.habitacion, validacion.noches);
  reservaEnRevision = { datos: datos, usuarioActual: usuarioActual };

  const filasServicios = costo.servicios.map(function (s) {
    return filaResumen(s.nombre + ' (' + s.detalle + ')', 'USD ' + s.monto);
  }).join('');

  document.getElementById('confirm-resumen-detalle').innerHTML =
    filaResumen('Habitación', validacion.habitacion.nombre) +
    filaResumen('Noches', String(validacion.noches)) +
    filasServicios +
    '<div class="reserva-resumen-row total"><span>Total</span><span>USD ' + costo.total + '</span></div>';

  document.getElementById('confirm-reserva-overlay').classList.remove('hidden');
}

function confirmarYCrearReserva() {
  document.getElementById('confirm-reserva-overlay').classList.add('hidden');

  if (!reservaEnRevision) return;

  const resultado = crearReserva(reservaEnRevision.datos, reservaEnRevision.usuarioActual);
  reservaEnRevision = null;

  if (!resultado.ok) {
    mostrarTarjetaMensaje('No se pudo reservar', resultado.mensaje, 'error');
    return;
  }

  mostrarResumenReserva(resultado.reserva);
  document.getElementById('form-reserva').reset();
  precargarDatosReserva(JSON.parse(localStorage.getItem('usuarioActual')));

  actualizarBotonOpinion();
  renderMisReservas();
}

function mostrarResumenReserva(reserva) {
  const filasServicios = reserva.servicios.map(function (s) {
    return filaResumen(s.nombre + ' (' + s.detalle + ')', 'USD ' + s.monto);
  }).join('');

  document.getElementById('reserva-resumen-detalle').innerHTML =
    filaResumen('Código', reserva.codigo) +
    filaResumen('Habitación', reserva.habitacionNombre) +
    filaResumen('Huéspedes', String(reserva.huespedes)) +
    filaResumen('Ingreso', reserva.fechaIngreso) +
    filaResumen('Salida', reserva.fechaSalida) +
    filaResumen('Noches', String(reserva.noches)) +
    filasServicios +
    '<div class="reserva-resumen-row total"><span>Total</span><span>USD ' + reserva.total + '</span></div>';

  document.getElementById('reserva-overlay').classList.remove('hidden');
}

function abrirConfirmacionCancelacion(codigo) {
  const reserva = obtenerReservas().find(function (r) { return r.codigo === codigo; });
  if (!reserva) return;

  const cargo = calcularCargoCancelacion(reserva);
  reservaParaCancelar = codigo;

  document.getElementById('cancelar-resumen-detalle').innerHTML =
    filaResumen('Habitación', reserva.habitacionNombre) +
    filaResumen('Días de anticipación', String(cargo.diasAnticipacion)) +
    filaResumen('Cargo aplicado', (cargo.porcentaje * 100) + '% (USD ' + cargo.monto + ')');

  document.getElementById('cancelar-reserva-overlay').classList.remove('hidden');
}

function confirmarCancelacion() {
  document.getElementById('cancelar-reserva-overlay').classList.add('hidden');

  if (!reservaParaCancelar) return;

  const resultado = cancelarReserva(reservaParaCancelar);
  reservaParaCancelar = null;

  if (!resultado.ok) {
    mostrarTarjetaMensaje('No se pudo cancelar', resultado.mensaje, 'error');
    return;
  }

  renderPanelPersonal();
  renderMisReservas();
  actualizarBotonOpinion();

  mostrarTarjetaMensaje(
    'Reserva cancelada',
    'Se aplicó un cargo del ' + (resultado.cargo.porcentaje * 100) + '% (USD ' + resultado.cargo.monto + ').',
    'success'
  );
}

function formatearServicios(servicios) {
  if (!servicios || servicios.length === 0) return '—';
  return servicios.map(function (s) { return s.nombre; }).join(', ');
}

function renderPanelPersonal() {
  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));
  const tbody = document.getElementById('panel-tbody');
  const tabla = document.getElementById('tabla-reservas-personal');
  const vacio = document.getElementById('panel-empty-msg');
  const feedback = document.getElementById('admin-reservations-feedback');
  if (!tbody || !tabla || !vacio) return;

  if (!usuarioActual || usuarioActual.rol !== 'admin') {
    tabla.hidden = true;
    vacio.hidden = true;
    if (feedback) {
      feedback.hidden = false;
    }
    return;
  }
  if (feedback) {
    feedback.hidden = true;
  }

  const reservas = obtenerReservas();

  if (reservas.length === 0) {
    tbody.innerHTML = '';
    tabla.hidden = true;
    vacio.hidden = false;
    return;
  }

  tabla.hidden = false;
  vacio.hidden = true;

  tbody.innerHTML = reservas.map(function (reserva) {
    const estadoClase = reserva.estado === ESTADO_CANCELADA ? 'cancelada' : 'activa';
    const accion = reserva.estado === ESTADO_ACTIVA
      ? '<button type="button" class="btn-login btn-cancelar-fila admin-cancel-btn" ' + 'data-codigo="' + reserva.codigo + '">' + 'Cancelar' + '</button>'
      : '—';

    return (
      '<tr>' +
      '<td data-label="Estado">' +
      '<span class="estado-badge ' + estadoClase + '">' +
      reserva.estado +
      '</span>' +
      '</td>' +
      '<td data-label="Huésped">' +
      reserva.nombre + ' ' + reserva.apellido +
      '</td>' +
      '<td data-label="Teléfono">' +
      reserva.telefono +
      '</td>' +
      '<td data-label="Huéspedes">' +
      reserva.huespedes +
      '</td>' +
      '<td data-label="Ingreso">' +
      reserva.fechaIngreso +
      '</td>' +
      '<td data-label="Salida">' +
      reserva.fechaSalida +
      '</td>' +
      '<td data-label="Servicios" class="panel-services-cell">' +
      formatearServicios(reserva.servicios) +
      '</td>' +
      '<td data-label="Comentarios" class="panel-comments-cell">' +
      (reserva.comentarios || '—') +
      '</td>' +
      '<td data-label="Acción" class="panel-action-cell">' +
      accion +
      '</td>' +
      '</tr>'
    );
  }).join('');
  const tablaWrapper = tabla.closest(
    '.panel-table-wrapper'
  );

  if (tablaWrapper) {
    tablaWrapper.scrollLeft = 0;
  }
}

function mostrarBotonPanelPersonal() {
  const btnOpenPersonal =
    document.getElementById('btn-open-personal');

  if (!btnOpenPersonal) return;

  btnOpenPersonal.hidden = false;
  btnOpenPersonal.style.display = 'inline-block';
}

function ocultarBotonPanelPersonal() {
  const btnOpenPersonal =
    document.getElementById('btn-open-personal');

  if (!btnOpenPersonal) return;

  btnOpenPersonal.hidden = true;
  btnOpenPersonal.style.display = 'none';
}

function renderMisReservas() {
  const tbody = document.getElementById('mis-reservas-tbody');
  const tabla = document.getElementById('tabla-mis-reservas');
  const vacio = document.getElementById('mis-reservas-empty');
  if (!tbody) return;

  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));

  if (!usuarioActual || usuarioActual.rol !== 'cliente') return;

  const reservas = obtenerReservasDeCliente(usuarioActual.email);

  if (reservas.length === 0) {
    tbody.innerHTML = '';
    tabla.classList.add('hidden');
    vacio.classList.remove('hidden');
    return;
  }

  tabla.classList.remove('hidden');
  vacio.classList.add('hidden');

  tbody.innerHTML = reservas.map(function (reserva) {
    const estadoClase = reserva.estado === ESTADO_CANCELADA ? 'cancelada' : 'activa';
    const accion = reserva.estado === ESTADO_ACTIVA
      ? '<button type="button" class="btn-login btn-cancelar-fila" data-codigo="' + reserva.codigo + '">Cancelar</button>'
      : '—';

    return (
      '<tr>' +
      '<td data-label="Código">' +
      reserva.codigo +
      '</td>' +

      '<td data-label="Habitación">' +
      reserva.habitacionNombre +
      '</td>' +

      '<td data-label="Ingreso">' +
      reserva.fechaIngreso +
      '</td>' +

      '<td data-label="Salida">' +
      reserva.fechaSalida +
      '</td>' +

      '<td data-label="Total">' +
      'USD ' + reserva.total +
      '</td>' +

      '<td data-label="Estado">' +
      '<span class="estado-badge ' +
      estadoClase +
      '">' +
      reserva.estado +
      '</span>' +
      '</td>' +

      '<td data-label="Acción">' +
      accion +
      '</td>' +
      '</tr>'
    );
  }).join('');
}

function renderHabitaciones() {
  const contenedor = document.getElementById('rooms-container');
  if (!contenedor) return;

  contenedor.innerHTML = HABITACIONES.map(function (habitacion) {
    const features = habitacion.caracteristicas.map(function (f) {
      return '<span class="room-feat"><i class="fa-solid ' + f.icon + '"></i> ' + f.label + '</span>';
    }).join('');

    return (
      '<div class="room-slide">' +
      '<div class="room-card">' +
      '<img src="' + habitacion.imagen + '" alt="' + habitacion.nombre + '">' +
      '<div class="room-content">' +
      '<h3>' + habitacion.nombre + '</h3>' +
      '<p>' + habitacion.descripcion + '</p>' +
      '<div class="price">USD ' + habitacion.precio + ' / noche</div>' +
      '<div class="room-features">' + features + '</div>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }).join('');
}

function renderServicios() {
  const contenedor = document.getElementById('services-container');
  if (!contenedor) return;

  contenedor.innerHTML = SERVICIOS.map(function (servicio) {
    const badge = servicio.costo === 0
      ? '<span class="service-badge included">Incluido</span>'
      : '<span class="service-badge paid">+USD ' + servicio.costo + '</span>';

    return (
      '<div class="service-item">' +
      badge +
      '<div class="service-icon"><i class="fa-solid ' + servicio.icon + '"></i></div>' +
      '<div class="service-body">' +
      '<h3>' + servicio.nombre + '</h3>' +
      '<p>' + servicio.descripcion + '</p>' +
      '</div>' +
      '</div>'
    );
  }).join('');
}

function renderOpiniones() {
  const contenedor = document.getElementById('reviews-container');
  if (!contenedor) return;

  const opiniones = obtenerOpiniones();

  contenedor.innerHTML = opiniones.map(function (op) {
    const estrellas = '★'.repeat(op.estrellas) + '☆'.repeat(5 - op.estrellas);
    return (
      '<div class="review-card">' +
        '<div class="stars">' + estrellas + '</div>' +
        '<h4>' + op.nombre + '</h4>' +
        '<p>' + op.comentario + '</p>' +
        '<div class="reviewer-role"><i class="fa-solid fa-circle-check"></i> Huésped verificado</div>' +
      '</div>'
    );
  }).join('');

  actualizarLimitesCarrusel();
}

function desplazarOpiniones(direccion) {
  const contenedor = document.getElementById('reviews-container');
  const tarjeta = contenedor.querySelector('.review-card');
  if (!tarjeta) return;

  const ancho = tarjeta.getBoundingClientRect().width + 24; // 24px = gap de 1.5rem
  contenedor.scrollBy({ left: direccion * ancho, behavior: 'smooth' });
}

function actualizarLimitesCarrusel() {
  const carrusel = document.querySelector('.reviews-carousel');
  const contenedor = document.getElementById('reviews-container');
  if (!carrusel || !contenedor) return;

  const alInicio = contenedor.scrollLeft <= 4;
  const alFinal = contenedor.scrollLeft + contenedor.clientWidth >= contenedor.scrollWidth - 4;

  carrusel.classList.toggle('at-start', alInicio);
  carrusel.classList.toggle('at-end', alFinal);
}

function manejarOpinion(evento) {
  evento.preventDefault();

  const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));

  if (!usuarioActual || usuarioActual.rol !== 'cliente') {
    mostrarMensaje('opinion-message', 'Iniciá sesión como cliente para dejar tu opinión.', 'error');
    return;
  }

  if (!clientePuedeOpinar(usuarioActual.email)) {
    mostrarMensaje('opinion-message', 'Necesitás tener una reserva registrada para poder opinar.', 'error');
    return;
  }

  const datos = {
    usuarioId: usuarioActual.email,
    nombre: document.getElementById('opinion-nombre').value,
    comentario: document.getElementById('opinion-comentario').value,
    estrellas: document.getElementById('opinion-estrellas').value
  };

  const validacion = validarOpinion(datos);

  if (!validacion.valido) {
    mostrarMensaje('opinion-message', validacion.errores[0], 'error');
    return;
  }

  datos.estrellas = Number(datos.estrellas);
  agregarOpinion(datos);
  renderOpiniones();

  document.getElementById('opinion-toggle').checked = false;
  document.getElementById('form-opinion').reset();
  document.getElementById('opinion-message').textContent = '';
  document.getElementById('opinion-message').className = 'form-message';

  mostrarTarjetaMensaje('¡Gracias!', 'Tu opinión fue publicada con éxito.', 'success');
}

// ===========================
// OPINIONES (T08)
// ===========================

function generarEstrellasHTML(valor) {
  let estrellas = '';

  for (let i = 1; i <= 5; i++) {
    if (valor >= i) {
      estrellas +=
        '<i class="fa-solid fa-star"></i>';
    } else if (valor >= i - 0.5) {
      estrellas +=
        '<i class="fa-solid fa-star-half-stroke"></i>';
    } else {
      estrellas +=
        '<i class="fa-regular fa-star"></i>';
    }
  }

  return estrellas;
}

function renderOpiniones() {
  const contenedor = document.getElementById('reviews-container');
  if (!contenedor) return;

  const opiniones = obtenerOpiniones();

  contenedor.innerHTML = opiniones.map(function (op) {
    const estrellas = generarEstrellasHTML(Number(op.estrellas));
    return (
      '<div class="review-card">' +
      '<div class="stars">' + estrellas + '</div>' +
      '<h4>' + op.nombre + '</h4>' +
      '<p>' + op.comentario + '</p>' +
      '<div class="reviewer-role"><i class="fa-solid fa-circle-check"></i> Huésped verificado</div>' +
      '</div>'
    );
  }).join('');

  actualizarLimitesCarrusel();
}

function desplazarOpiniones(direccion) {
  const contenedor = document.getElementById('reviews-container');
  const tarjeta = contenedor.querySelector('.review-card');
  if (!tarjeta) return;

  const ancho = tarjeta.getBoundingClientRect().width + 24;
  contenedor.scrollBy({ left: direccion * ancho, behavior: 'smooth' });
}

function actualizarLimitesCarrusel() {
  const carrusel = document.querySelector('.reviews-carousel');
  const contenedor = document.getElementById('reviews-container');
  if (!carrusel || !contenedor) return;

  const alInicio = contenedor.scrollLeft <= 4;
  const alFinal = contenedor.scrollLeft + contenedor.clientWidth >= contenedor.scrollWidth - 4;

  carrusel.classList.toggle('at-start', alInicio);
  carrusel.classList.toggle('at-end', alFinal);
}

function actualizarBotonOpinion() {
  const boton = document.getElementById('reviews-cta');
  if (!boton) return;

  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));
  const puedeOpinar = usuarioActual && usuarioActual.rol === 'cliente' && clientePuedeOpinar(usuarioActual.email);

  boton.classList.toggle('hidden', !puedeOpinar);
}

function actualizarEstrellas(valor) {
  const estrellas = document.querySelectorAll(
    '.rating-star'
  );

  const campoEstrellas = document.getElementById(
    'opinion-estrellas'
  );

  const textoValor = document.getElementById(
    'rating-value'
  );

  const starRating = document.getElementById(
    'star-rating'
  );

  estrellas.forEach(function (estrella) {
    const numero = Number(estrella.dataset.star);

    if (valor >= numero) {
      estrella.style.setProperty('--fill', '100%');
    } else if (valor === numero - 0.5) {
      estrella.style.setProperty('--fill', '50%');
    } else {
      estrella.style.setProperty('--fill', '0%');
    }
  });

  campoEstrellas.value = String(valor);
  textoValor.textContent = valor + ' de 5';

  starRating.setAttribute(
    'aria-valuenow',
    String(valor)
  );

  starRating.setAttribute(
    'aria-valuetext',
    valor + ' de 5 estrellas'
  );
}

function inicializarCalificacion() {
  const estrellas = document.querySelectorAll('.rating-star');
  const btnLimpiar = document.getElementById('rating-clear');

  estrellas.forEach(function (estrella) {
    estrella.addEventListener('click', function (evento) {
      const numero = Number(estrella.dataset.star);
      const posicion = estrella.getBoundingClientRect();

      const esMitad =
        evento.clientX - posicion.left < posicion.width / 2;

      const valor = Math.max(1,esMitad ? numero - 0.5 : numero);

      actualizarEstrellas(valor);
    });
  });

  if (btnLimpiar) {
    btnLimpiar.addEventListener('click', function () {
      actualizarEstrellas(1);
    });
  }

  actualizarEstrellas(1);
}

function manejarOpinion(evento) {
  evento.preventDefault();

  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));

  if (!usuarioActual || usuarioActual.rol !== 'cliente') {
    mostrarMensaje('opinion-message', 'Iniciá sesión como cliente para dejar tu opinión.', 'error');
    return;
  }

  if (!clientePuedeOpinar(usuarioActual.email)) {
    mostrarMensaje('opinion-message', 'Necesitás tener una reserva registrada para poder opinar.', 'error');
    return;
  }

  const datos = {
    usuarioId: usuarioActual.email,
    nombre: document.getElementById('opinion-nombre').value,
    comentario: document.getElementById('opinion-comentario').value,
    estrellas: document.getElementById('opinion-estrellas').value
  };

  const validacion = validarOpinion(datos);

  if (!validacion.valido) {
    mostrarMensaje('opinion-message', validacion.errores[0], 'error');
    return;
  }

  datos.estrellas = Number(datos.estrellas);
  agregarOpinion(datos);
  renderOpiniones();

  document.getElementById('opinion-toggle').checked = false;
  document.getElementById('form-opinion').reset();
  actualizarEstrellas(1);
  document.getElementById('opinion-message').textContent = '';
  document.getElementById('opinion-message').className = 'form-message';

  mostrarTarjetaMensaje('¡Gracias!', 'Tu opinión fue publicada con éxito.', 'success');
}

function obtenerUsuarios() {
  const datos = localStorage.getItem(STORAGE_KEYS.users);
  return datos ? JSON.parse(datos) : [];
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(
    STORAGE_KEYS.users,
    JSON.stringify(usuarios)
  );
}

function mostrarMensaje(idMensaje, texto, tipo) {
  const el = document.getElementById(idMensaje);
  if (!el) return;
  el.textContent = texto;
  el.className = 'form-message' + (tipo ? ' ' + tipo : '');
}

function limpiarMensajes() {
  const login = document.getElementById('login-message');
  const register = document.getElementById('register-message');
  if (login) {
    login.textContent = '';
    login.className = 'form-message';
  }
  if (register) {
    register.textContent = '';
    register.className = 'form-message';
  }
}

function manejarRegistro(evento) {
  evento.preventDefault();

  const datos = {
    nombre: document.getElementById('register-nombre').value,
    email: document.getElementById('register-email').value,
    edad: document.getElementById('register-edad').value,
    telefono: document.getElementById('register-telefono').value,
    password: document.getElementById('register-password').value
  };

  const validacion = validarDatosRegistro(datos);

  if (!validacion.valido) {
    mostrarMensaje('register-message', validacion.errores[0], 'error');
    return;
  }

  const usuarios = obtenerUsuarios();

  if (buscarClientePorEmail(datos.email, usuarios)) {
    mostrarMensaje('register-message', 'Ese correo ya está registrado.', 'error');
    return;
  }

  datos.edad = Number(datos.edad);
  usuarios.push(datos);
  guardarUsuarios(usuarios);

  mostrarMensaje('register-message', 'Cuenta creada con éxito. Ya podés iniciar sesión.', 'success');
  document.getElementById('form-register').reset();
}

function manejarLogin(evento) {
  evento.preventDefault();
  limpiarMensajes();
  ocultarTarjetaMensaje();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    mostrarMensaje(
      'login-message',
      'Ingresá tu correo y contraseña.',
      'error'
    );
    return;
  }
  // Login del administrador
  if (esCredencialAdmin(email, password)) {
    const usuarioActual = {
      rol: 'admin',
      nombre: 'Administrador'
    };

    localStorage.setItem(
      STORAGE_KEYS.currentUser,
      JSON.stringify(usuarioActual)
    );

    cerrarModalLogin();
    mostrarTarjetaMensaje(
      'Bienvenido',
      'Accediste al panel de administración.',
      'success');
    actualizarNavSegunSesion(usuarioActual);
    actualizarBotonOpinion();
    return;
  }

  const usuarios = obtenerUsuarios();
  const resultado = iniciarSesionCliente(email, password, usuarios);

  if (!resultado.ok) {
    mostrarMensaje('login-message', 'Correo o contraseña incorrectos. Intentá nuevamente.', 'error');
    return;
  }

  const usuarioActual = resultado.cliente;
  usuarioActual.rol = 'cliente';

  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(usuarioActual));
  cerrarModalLogin();

  mostrarTarjetaMensaje('Bienvenido', 'Hola ' + resultado.cliente.nombre + '.', 'success');
  actualizarNavSegunSesion(usuarioActual);
  actualizarBotonOpinion();
  precargarDatosReserva(usuarioActual);
}

function cerrarModalLogin() {
  document.getElementById('modal-toggle').checked = false;
  document.getElementById('form-login').reset();
  limpiarMensajes();
}

function mostrarTarjetaMensaje(titulo, texto, tipo) {
  tipo = tipo || 'success';

  document.getElementById('welcome-title').textContent = titulo;
  const welcomeText = document.getElementById('welcome-text');
  welcomeText.textContent = texto;
  welcomeText.hidden = !texto;

  const welcomeOverlay = document.getElementById('welcome-overlay');
  welcomeOverlay.hidden = false;
  welcomeOverlay.classList.remove('hidden');

  const icono = document.getElementById('welcome-icon');
  if (icono) {
    icono.className = 'welcome-icon ' + tipo;
    icono.innerHTML = tipo === 'error'
      ? '<i class="fa-solid fa-triangle-exclamation"></i>'
      : '<i class="fa-solid fa-check"></i>';
  }
}

function ocultarTarjetaMensaje() {
  const welcomeOverlay = document.getElementById('welcome-overlay');

  if (!welcomeOverlay) return;

  welcomeOverlay.classList.add('hidden');
  welcomeOverlay.hidden = true;
}

function abrirPanelPersonal() {
  const usuarioActual = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.currentUser)
  );

  if (!usuarioActual || usuarioActual.rol !== 'admin') {
    return;
  }

  const panel = document.getElementById('personal-modal');
  const adminSection = document.getElementById('admin-section');
  const feedback = document.getElementById(
    'admin-reservations-feedback'
  );

  if (!panel || !adminSection) return;

  panel.hidden = false;
  panel.style.removeProperty('display');
  panel.setAttribute('aria-hidden', 'false');

  adminSection.hidden = false;
  adminSection.style.removeProperty('display');

  if (feedback) {
    feedback.hidden = true;
  }

  renderPanelPersonal();
}


function cerrarPanelPersonal() {
  const panel = document.getElementById('personal-modal');

  if (!panel) return;

  panel.hidden = true;
  panel.setAttribute('aria-hidden', 'true');
}

function actualizarNavSegunSesion(usuarioActual) {
  const sitioPublico = document.getElementById('sitio-publico');
  const btnOpenPersonal = document.getElementById('btn-open-personal');
  const btnLoginNav = document.getElementById('btn-login-nav');
  const usuarioNav = document.getElementById('usuario-nav');
  const nombreUsuario = document.getElementById('nombre-usuario');
  const navMisReservas = document.getElementById('nav-mis-reservas');
  const misReservas = document.getElementById('mis-reservas');

  if (!usuarioActual) {
    if (btnOpenPersonal) {
      btnOpenPersonal.hidden = true;
      btnOpenPersonal.style.display = 'none';
    }
    return;
  }

  if (usuarioActual.rol === 'admin') {
    const btnLogoutPersonal = document.getElementById(
      'btn-logout-personal'
    );

    const btnReservaNav = document.getElementById(
      'btn-reserva-nav'
    );

    if (btnLoginNav) {
      btnLoginNav.style.display = 'none';
    }

    if (btnReservaNav) {
      btnReservaNav.style.display = 'none';
    }

    if (btnLogoutPersonal) {
      btnLogoutPersonal.hidden = false;
      btnLogoutPersonal.style.display = 'inline-flex';
    }

    ocultarBotonPanelPersonal();
    abrirPanelPersonal();

    if (sitioPublico) {
      sitioPublico.style.display = 'none';
    }

    return;
  }

  if (btnOpenPersonal) {
    btnOpenPersonal.hidden = true;
    btnOpenPersonal.style.display = 'none';
  }

  if (btnLoginNav) {
    btnLoginNav.style.display = 'none';
  }

  if (usuarioNav) {
    usuarioNav.style.display = 'flex';
  }

  if (nombreUsuario) {
    nombreUsuario.textContent =
      'Hola, ' + usuarioActual.nombre;
  }

  if (navMisReservas) {
    navMisReservas.classList.remove('hidden');
  }

  if (misReservas) {
    misReservas.classList.remove('hidden');
  }

  renderMisReservas();
}

function cerrarSesionPersonal() {
  localStorage.removeItem(STORAGE_KEYS.currentUser);

  cerrarPanelPersonal();
  ocultarBotonPanelPersonal();

  const sitioPublico = document.getElementById('sitio-publico');
  const btnLoginNav = document.getElementById('btn-login-nav');
  const usuarioNav = document.getElementById('usuario-nav');
  const navMisReservas = document.getElementById('nav-mis-reservas');
  const misReservas = document.getElementById('mis-reservas');
  const btnLogoutPersonal = document.getElementById('btn-logout-personal');
  const btnReservaNav = document.getElementById('btn-reserva-nav');
  if (sitioPublico) {
    sitioPublico.style.display = '';
  }
  if (btnLoginNav) {
    btnLoginNav.style.removeProperty('display');
  }
  if (btnLogoutPersonal) {
    btnLogoutPersonal.hidden = true;
    btnLoginNav.style.removeProperty('display');
  }

  if (btnReservaNav) {
    btnLoginNav.style.removeProperty('display');
  }

  if (usuarioNav) {
    usuarioNav.style.display = 'none';
  }
  if (navMisReservas) {
    navMisReservas.classList.add('hidden');
  }
  if (misReservas) {
    misReservas.classList.add('hidden');
  }

  limpiarMensajes();
  actualizarBotonOpinion();
}

function restaurarSesion() {
  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));

  if (!usuarioActual) {
    return;
  }

  actualizarNavSegunSesion(usuarioActual);
  precargarDatosReserva(usuarioActual);
}

if (typeof module !== "undefined") {
  module.exports = {
    obtenerTextoOpcion,
    filaResumen,
    formatearServicios
  };
}
}