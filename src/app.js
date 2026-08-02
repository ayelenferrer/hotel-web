const STORAGE_KEYS = {
  users: 'hotel-users',
  currentUser: 'usuarioActual',
  reservations: 'hotel-reservations'
};

document.addEventListener('DOMContentLoaded', function () {

  renderHabitaciones();
  renderServicios();
  renderOpiniones();

  const formRegister = document.getElementById('form-register');
  const formLogin = document.getElementById('form-login');
  if (formRegister) {
    formRegister.onsubmit = manejarRegistro;
  }
  if (formLogin) {
    formLogin.onsubmit = manejarLogin;
  }
  const formReserva = document.getElementById('form-reserva');
  const reservationFeedback = document.getElementById('reservation-feedback');
  const adminSection = document.getElementById('admin-section');
  const adminReservationsList = document.getElementById('admin-reservations-list');
  const adminReservationsFeedback = document.getElementById('admin-reservations-feedback');
  const cancelModal = document.getElementById('cancel-modal');
  const cancelModalMessage = document.getElementById('cancel-modal-message');
  const cancelModalCharge = document.getElementById('cancel-modal-charge');
  const cancelModalNotice = document.getElementById('cancel-modal-notice');
  const cancelModalRate = document.getElementById('cancel-modal-rate');
  const cancelModalConfirm = document.getElementById('cancel-modal-confirm');
  const cancelModalDismissControls = cancelModal ? cancelModal.querySelectorAll('[data-cancel-dismiss]') : [];
  const personalModal = document.getElementById('personal-modal');
  const openPersonalButton = document.getElementById('btn-open-personal');
  const closePersonalButton = document.getElementById('btn-close-personal');
  const backSiteButton = document.getElementById('btn-back-site');
  const personalModalBackdrop = document.getElementById('personal-modal-backdrop');
  const personalLogoutButton = document.getElementById('btn-logout-personal');
  const panelEmptyMessage = document.getElementById('panel-empty-msg');

  if (formReserva && reservationFeedback && adminSection && adminReservationsList && adminReservationsFeedback && cancelModal && cancelModalMessage && cancelModalCharge && cancelModalNotice && cancelModalRate && cancelModalConfirm && panelEmptyMessage) {
    const reservationElements = {
      reservaName: document.getElementById('reserva-nombre'),
      reservaPhone: document.getElementById('reserva-telefono'),
      reservaGuests: document.getElementById('reserva-huespedes'),
      reservaPayment: document.getElementById('reserva-medio-pago'),
      reservaCheckIn: document.getElementById('reserva-fecha-in'),
      reservaCheckOut: document.getElementById('reserva-fecha-out'),
      reservaRoom: document.getElementById('reserva-tipo-habitacion'),
      reservaBed: document.getElementById('reserva-tipo-cama'),
      breakfast: document.getElementById('chk-desayuno'),
      parking: document.getElementById('chk-estacionamiento'),
      transfer: document.getElementById('chk-traslado'),
      transferTramo: document.getElementById('tramo-traslado'),
      early: document.getElementById('chk-early'),
      late: document.getElementById('chk-late'),
      comments: document.getElementById('reserva-comentarios')
    };

    initReservationFlow({
      formReserva,
      reservationFeedback,
      adminSection,
      adminReservationsList,
      adminReservationsFeedback,
      cancelModal,
      cancelModalMessage,
      cancelModalCharge,
      cancelModalNotice,
      cancelModalRate,
      cancelModalConfirm,
      cancelModalDismissControls,
      personalModal,
      openPersonalButton,
      closePersonalButton,
      backSiteButton,
      personalModalBackdrop,
      personalLogoutButton,
      panelEmptyMessage,
      reservationElements
    });
  }

  document.getElementById('btn-logout-cliente').addEventListener('click', cerrarSesionPersonal);
  document.getElementById('welcome-continue').addEventListener('click', cerrarBienvenida);
  document.getElementById('form-opinion').addEventListener('submit', manejarOpinion);
  document.getElementById('reviews-prev').addEventListener('click', function () {
    desplazarOpiniones(-1);
  });
  document.getElementById('reviews-next').addEventListener('click', function () {
    desplazarOpiniones(1);
  });
  document.getElementById('reviews-container').addEventListener('scroll', actualizarLimitesCarrusel);
  actualizarLimitesCarrusel();

  // Limpia los mensajes de error/éxito cada vez que se abre el modal de login/registro
  document.getElementById('modal-toggle').addEventListener('change', function (e) {
    if (e.target.checked) {
      limpiarMensajes();
    }
  });

  restaurarSesion();

});

// ===========================
// CATÁLOGO (T02)
// ===========================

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
// LOGIN / REGISTRO
// ===========================

function obtenerUsuarios() {
  const datos = localStorage.getItem('usuarios');
  return datos ? JSON.parse(datos) : [];
}

function guardarUsuarios(usuarios) {
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

function mostrarMensaje(idMensaje, texto, tipo) {
  const el = document.getElementById(idMensaje);
  el.textContent = texto;
  el.className = 'form-message ' + tipo;
}

function limpiarMensajes() {
  const login = document.getElementById('login-message');
  const register = document.getElementById('register-message');
  login.textContent = '';
  login.className = 'form-message';
  register.textContent = '';
  register.className = 'form-message';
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

/*
let loginEnProceso = false;

function manejarLogin(evento) {
  evento.preventDefault();
  evento.stopImmediatePropagation();
  if (loginEnProceso) {
    return;
  }
  loginEnProceso = true;
  limpiarMensajes();
  ocultarTarjetaMensaje();
  
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  let usuarioActual = null;
  // Login del administrador
  if (esCredencialAdmin(email, password)) {
    usuarioActual = {
      rol: 'admin',
      nombre: 'Administrador'
    };
  } else {
    // Login de cliente
    const usuarios = obtenerUsuarios();
    const resultado = iniciarSesionCliente(email, password, usuarios);

    if (!resultado.ok) {
      mostrarTarjetaMensaje(
        'Acceso denegado',
        'Correo o contraseña incorrectos. Intentá nuevamente.',
        'error'
      );
      return;
    }
    usuarioActual = {
      rol: 'cliente',
      nombre: resultado.cliente.nombre,
      email: resultado.cliente.email,
      edad: resultado.cliente.edad,
      telefono: resultado.cliente.telefono
    };
  }
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(usuarioActual));
  cerrarModalLogin();
  actualizarNavSegunSesion(usuarioActual);
  actualizarSeccionReservasSegunSesion(usuarioActual);

  if (usuarioActual.rol == 'admin') {
    mostrarTarjetaMensaje(
      'Bienvenido, Administrador',
      'Ya podés ingresar al panel de personal.',
      'success'
    );
  } else {
    mostrarTarjetaMensaje(
      'Bienvenido',
      'Hola ' + resultado.cliente.nombre + '.',
      'success'
    );
  }
}
*/

function manejarLogin(evento) {
  evento.preventDefault();
  evento.stopImmediatePropagation();

  // Si una primera ejecución ya inició sesión,
  // una segunda ejecución no debe continuar.
  const sesionExistente = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.currentUser)
  );

  if (sesionExistente) {
    return;
  }

  limpiarMensajes();
  ocultarTarjetaMensaje();

  const email = document
    .getElementById('login-email')
    .value
    .trim()
    .toLowerCase();

  const password = document
    .getElementById('login-password')
    .value;

  // ADMINISTRADOR
  if (esCredencialAdmin(email, password)) {
    const administrador = {
      rol: 'admin',
      nombre: 'Administrador'
    };

    localStorage.setItem(
      STORAGE_KEYS.currentUser,
      JSON.stringify(administrador)
    );

    window.dispatchEvent(new CustomEvent('hotel:sesion-actualizada', {
      detail: administrador
    }));

    cerrarModalLogin();
    actualizarNavSegunSesion(administrador);
    actualizarSeccionReservasSegunSesion(administrador);

    mostrarTarjetaMensaje(
      'Bienvenido, Administrador',
      'Ya podés ingresar al panel de personal.',
      'success'
    );

    return;
  }

  // CLIENTE
  const usuarios = obtenerUsuarios();
  const resultado = iniciarSesionCliente(
    email,
    password,
    usuarios
  );

  if (resultado.ok) {
    const cliente = {
      ...resultado.cliente,
      rol: 'cliente'
    };

    localStorage.setItem(
      STORAGE_KEYS.currentUser,
      JSON.stringify(cliente)
    );

    cerrarModalLogin();
    actualizarNavSegunSesion(cliente);
    actualizarSeccionReservasSegunSesion(cliente);

    mostrarTarjetaMensaje(
      'Bienvenido',
      'Hola ' + cliente.nombre + '.',
      'success'
    );

    return;
  }

  mostrarTarjetaMensaje(
    'Acceso denegado',
    'Correo o contraseña incorrectos. Intentá nuevamente.',
    'error'
  );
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
  welcomeOverlay.classList.add('hidden');
  welcomeOverlay.hidden = true;
}

function cerrarBienvenida() {
  ocultarTarjetaMensaje();

  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));

  if (!usuarioActual) return;

  actualizarNavSegunSesion(usuarioActual);
  actualizarSeccionReservasSegunSesion(usuarioActual);
}

function abrirPanelPersonal() {
  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));

  if (!usuarioActual || usuarioActual.rol !== 'admin') {
    return;
  }

  const panel = document.getElementById('personal-modal');
  if (!panel) return;

  panel.hidden = false;
  panel.style.display = 'block';
  panel.setAttribute('aria-hidden', 'false');
}

function cerrarPanelPersonal() {
  const panel = document.getElementById('personal-modal');
  if (!panel) return;

  panel.hidden = true;
  panel.style.display = 'none';
  panel.setAttribute('aria-hidden', 'true');
}

function actualizarNavSegunSesion(usuarioActual) {
  if (usuarioActual.rol === 'admin') {
    document.getElementById('btn-login-nav').style.display = 'none';
    const openPersonal = document.getElementById('btn-open-personal');
    if (openPersonal) {
      openPersonal.hidden = false;
      openPersonal.style.display = 'inline-block';
    }
    document.getElementById('usuario-nav').style.display = 'none';
  } else {
    document.getElementById('btn-login-nav').style.display = 'none';
    const openPersonal = document.getElementById('btn-open-personal');
    if (openPersonal) {
      openPersonal.hidden = true;
      openPersonal.style.display = 'none';
    }
    document.getElementById('usuario-nav').style.display = 'flex';
    document.getElementById('nombre-usuario').textContent =
      'Hola, ' + usuarioActual.nombre + ' 👋';
  }
}

function actualizarSeccionReservasSegunSesion(usuarioActual) {
  const formReserva = document.getElementById('form-reserva');
  const bannerAnterior = document.querySelector('.logged-user-banner');
  const reservaNombre = document.getElementById('reserva-nombre');
  const reservaTelefono = document.getElementById('reserva-telefono');
  const reservaCheckIn = document.getElementById('reserva-fecha-in');
  const reservaCheckOut = document.getElementById('reserva-fecha-out');
  const reservationFeedback = document.getElementById('reservation-feedback');

  if (!formReserva || !reservaNombre || !reservaTelefono || !reservaCheckIn || !reservaCheckOut) {
    return;
  }

  const hoy = new Date();
  const fechaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  reservaCheckIn.min = fechaLocal;
  reservaCheckOut.min = fechaLocal;

  const esCliente = usuarioActual && usuarioActual.rol === 'cliente';

  if (reservationFeedback) {
    reservationFeedback.innerHTML = '';
  }

  if (esCliente) {
    reservaNombre.value = usuarioActual.name || usuarioActual.nombre || '';
    reservaTelefono.value = usuarioActual.phone || usuarioActual.telefono || '';

    let banner = bannerAnterior;
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'logged-user-banner';
      const reserveCard = document.querySelector('.reserve-card');
      if (reserveCard) {
        reserveCard.insertBefore(banner, formReserva);
      }
    }

    if (banner) {
      banner.textContent = `Sesión iniciada como ${usuarioActual.name || usuarioActual.nombre}. Los datos se cargaron automáticamente.`;
    }
    return;
  }

  reservaNombre.value = '';
  reservaTelefono.value = '';

  if (bannerAnterior) {
    bannerAnterior.remove();
  }
}

function cerrarSesionPersonal() {
  localStorage.removeItem(STORAGE_KEYS.currentUser);

  cerrarPanelPersonal();
  actualizarSeccionReservasSegunSesion(null);

  document.getElementById('btn-login-nav').style.display = 'inline-block';
  const openPersonal = document.getElementById('btn-open-personal');
  if (openPersonal) {
    openPersonal.hidden = true;
    openPersonal.style.display = 'none';
  }
  document.getElementById('usuario-nav').style.display = 'none';

  limpiarMensajes();
}

function initReservationFlow(context) {
  const CORE = window.hotelReservationsCore;

  if (!CORE) {
    return;
  }

  const {
    formReserva,
    reservationFeedback,
    adminSection,
    adminReservationsList,
    adminReservationsFeedback,
    cancelModal,
    cancelModalMessage,
    cancelModalCharge,
    cancelModalNotice,
    cancelModalRate,
    cancelModalConfirm,
    cancelModalDismissControls,
    personalModal,
    openPersonalButton,
    closePersonalButton,
    backSiteButton,
    personalModalBackdrop,
    personalLogoutButton,
    panelEmptyMessage,
    reservationElements
  } = context;

  const currentUser = getCurrentUser();
  window.addEventListener('hotel:sesion-actualizada', function (event) {
    const usuario = event.detail;

    updateAuthControls(usuario);
    refreshAdminReservationsView(usuario);

    if (openPersonalButton) {
      openPersonalButton.hidden = !isAdminUser(usuario);
      openPersonalButton.style.display = isAdminUser(usuario)
        ? 'inline-block'
        : 'none';
    }
  });
  const todayValue = getTodayInputValue();
  reservationElements.reservaCheckIn.min = todayValue;
  updateCheckoutMinLimit();

  ensureSeedAdminUser();
  updateAuthControls(currentUser);
  if (openPersonalButton) {
    openPersonalButton.hidden = !isAdminUser(currentUser);
  }

  if (currentUser) {
    actualizarSeccionReservasSegunSesion(currentUser);
    refreshAdminReservationsView(currentUser);
  }

  formReserva.addEventListener('submit', handleReservationPreview);
  formReserva.addEventListener('input', clearFeedbackIfIdle);
  formReserva.addEventListener('change', clearFeedbackIfIdle);
  reservationElements.reservaCheckIn.addEventListener('change', updateCheckoutMinLimit);
  reservationElements.reservaCheckIn.addEventListener('input', updateCheckoutMinLimit);
  reservationElements.transfer.addEventListener('change', () => {
    if (!reservationElements.transfer.checked) {
      reservationElements.transferTramo.value = '';
    }
  });

  if (openPersonalButton) {
    openPersonalButton.addEventListener('click', function () {
      const usuarioActual = getCurrentUser();

      if (!isAdminUser(usuarioActual)) {
        return;
      }

      refreshAdminReservationsView(usuarioActual);
      abrirPanelPersonal();
    });
  }
  if (closePersonalButton) {
    closePersonalButton.addEventListener('click', cerrarPanelPersonal);
  }
  if (backSiteButton) {
    backSiteButton.addEventListener('click', cerrarPanelPersonal);
  }
  if (personalModalBackdrop) {
    personalModalBackdrop.addEventListener('click', cerrarPanelPersonal);
  }
  if (personalLogoutButton) {
    personalLogoutButton.addEventListener('click', cerrarSesionPersonal);
  }
  if (cancelModalDismissControls) {
    cancelModalDismissControls.forEach((control) => {
      control.addEventListener('click', closeCancelModal);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (cancelModal && !cancelModal.hidden) {
        closeCancelModal();
        return;
      }

      cerrarPanelPersonal();
    }
  });

  function handleReservationPreview(event) {
    event.preventDefault();
    clearFeedback();

    const validation = validateReservationInput();
    if (!validation.ok) {
      renderFeedbackCard(validation.message, 'error');
      return;
    }

    const reservationDraft = buildReservationDraft(validation.data);
    renderReservationSummary(reservationDraft);
  }

  function buildReservationDraft(data) {
    return CORE.buildReservationDraft(data);
  }

  function renderReservationSummary(draft) {
    const serviceItems = draft.services.length
      ? draft.services.map((service) => `
          <li>
            <span>${service.label} - ${service.detail}</span>
            <strong>${formatCurrency(service.amount)}</strong>
          </li>
        `).join('')
      : '<li><span>Sin servicios adicionales</span><strong>$0</strong></li>';

    reservationFeedback.innerHTML = `
      <div class="feedback-card">
        <button type="button" class="reservation-close" id="btn-close-reservation-summary" aria-label="Cerrar resumen">&times;</button>
        <h3>Resumen previo de la reserva</h3>
        <p>Revisá los datos antes de confirmar. Si algo no coincide, podés volver al formulario y ajustar la información.</p>
        <ul class="summary-list">
          <li><span>Huésped</span><strong>${escapeHtml(draft.name)}</strong></li>
          <li><span>Correo</span><strong>${escapeHtml(draft.email)}</strong></li>
          <li><span>Teléfono</span><strong>${escapeHtml(draft.phone)}</strong></li>
          <li><span>Habitación</span><strong>${draft.roomLabel}</strong></li>
          <li><span>Tipo de cama</span><strong>${escapeHtml(draft.bedLabel)}</strong></li>
          <li><span>Ingreso</span><strong>${formatDate(draft.checkIn)}</strong></li>
          <li><span>Salida</span><strong>${formatDate(draft.checkOut)}</strong></li>
          <li><span>Noches</span><strong>${draft.nights}</strong></li>
          <li><span>Huéspedes</span><strong>${draft.guests}</strong></li>
          <li><span>Servicios</span><strong>${draft.services.length}</strong></li>
        </ul>
        <ul class="summary-list">${serviceItems}</ul>
        <div class="summary-total">
          <span>Total estimado</span>
          <strong>${formatCurrency(draft.total)}</strong>
        </div>
        <div class="summary-actions">
          <button type="button" class="summary-close" id="btn-dismiss-reservation-summary">Cerrar</button>
          <button type="button" class="summary-edit" id="btn-edit-reservation">Volver a editar</button>
          <button type="button" class="summary-confirm" id="btn-confirm-reservation">Confirmar reserva</button>
        </div>
      </div>
    `;

    bindReservationSummaryClose();

    document.getElementById('btn-edit-reservation').addEventListener('click', () => {
      clearFeedback();
      reservationFeedback.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.getElementById('btn-confirm-reservation').addEventListener('click', () => {
      confirmReservation(draft);
    });

    reservationFeedback.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function confirmReservation(draft) {
    const reservation = {
      id: draft.reservationCode,
      status: 'confirmada',
      createdAt: new Date().toISOString(),
      guest: {
        name: draft.name,
        email: draft.email,
        phone: draft.phone
      },
      stay: {
        checkIn: draft.checkIn,
        checkOut: draft.checkOut,
        nights: draft.nights,
        guests: draft.guests
      },
      room: {
        key: draft.roomKey,
        label: draft.roomLabel,
        pricePerNight: draft.roomPrice,
        bedType: draft.bedLabel,
        capacity: CORE.ROOM_CATALOG[draft.roomKey].capacity
      },
      services: draft.services,
      pricing: {
        roomSubtotal: draft.roomSubtotal,
        servicesSubtotal: draft.servicesSubtotal,
        total: draft.total,
        currency: 'USD'
      },
      paymentMethod: draft.paymentMethod,
      comments: draft.comments
    };

    const reservations = loadReservations();
    reservations.push(reservation);
    saveReservations(reservations);
    refreshAdminReservationsView();

    reservationFeedback.innerHTML = `
      <div class="success-card">
        <div class="success-badge"><i class="fa-solid fa-circle-check"></i> Reserva guardada</div>
        <button type="button" class="reservation-close" id="btn-close-success-summary" aria-label="Cerrar confirmación">&times;</button>
        <h3>Tu reserva fue confirmada</h3>
        <p>Gracias por tu reserva. Te enviamos un correo de confirmación.</p>
        <ul class="summary-list">
          <li><span>Código</span><strong>${reservation.id}</strong></li>
          <li><span>Huésped</span><strong>${escapeHtml(reservation.guest.name)}</strong></li>
          <li><span>Habitación</span><strong>${reservation.room.label}</strong></li>
          <li><span>Fechas</span><strong>${formatDate(reservation.stay.checkIn)} - ${formatDate(reservation.stay.checkOut)}</strong></li>
        </ul>
        <div class="summary-total">
          <span>Total final</span>
          <strong>${formatCurrency(reservation.pricing.total)}</strong>
        </div>
        <div class="summary-actions">
          <button type="button" class="summary-close" id="btn-dismiss-success-summary">Cerrar</button>
        </div>
      </div>
    `;

    formReserva.reset();
    reservationElements.reservaCheckIn.min = getTodayInputValue();
    updateCheckoutMinLimit();
    if (getCurrentUser()) {
      applyUserToReservationForm(getCurrentUser());
    }
    bindReservationSummaryClose();
    reservationFeedback.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function validateReservationInput() {
    return CORE.validateReservationRequest({
      name: reservationElements.reservaName.value,
      phone: reservationElements.reservaPhone.value,
      email: getCurrentUser()?.email || '',
      guests: Number(reservationElements.reservaGuests.value),
      paymentMethod: reservationElements.reservaPayment.value,
      checkIn: reservationElements.reservaCheckIn.value,
      checkOut: reservationElements.reservaCheckOut.value,
      roomKey: reservationElements.reservaRoom.value,
      bedLabel: reservationElements.reservaBed.options[reservationElements.reservaBed.selectedIndex]?.text || '',
      comments: reservationElements.comments.value,
      breakfast: reservationElements.breakfast.checked,
      parking: reservationElements.parking.checked,
      transfer: reservationElements.transfer.checked,
      transferTramo: reservationElements.transfer.checked ? reservationElements.transferTramo.value : '',
      transferTramoLabel: reservationElements.transfer.checked ? reservationElements.transferTramo.options[reservationElements.transferTramo.selectedIndex].text : '',
      early: reservationElements.early.checked,
      late: reservationElements.late.checked
    }, loadReservations(), getCurrentUser(), new Date());
  }

  function applyUserToReservationForm(user) {
    reservationElements.reservaName.value = user.name || user.nombre || '';
    reservationElements.reservaPhone.value = user.phone || user.telefono || '';
  }

  function updateCheckoutMinLimit() {
    const todayValue = getTodayInputValue();
    const checkInValue = reservationElements.reservaCheckIn.value;
    const minimumCheckout = checkInValue ? getNextDayInputValue(checkInValue) : todayValue;

    reservationElements.reservaCheckOut.min = minimumCheckout;

    if (reservationElements.reservaCheckOut.value && reservationElements.reservaCheckOut.value < minimumCheckout) {
      reservationElements.reservaCheckOut.value = minimumCheckout;
    }
  }

  function renderBanner(message) {
    let banner = document.querySelector('.logged-user-banner');

    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'logged-user-banner';
      const reserveCard = document.querySelector('.reserve-card');
      reserveCard.insertBefore(banner, formReserva);
    }

    banner.textContent = message;
  }

  function updateAuthControls(user = getCurrentUser()) {
    const loginButton = document.getElementById('btn-login-nav');
    if (loginButton) {
      loginButton.textContent = 'Ingresar';
      loginButton.setAttribute('aria-label', 'Ingresar');
    }
  }

  function removeLoggedUserBanner() {
    const banner = document.querySelector('.logged-user-banner');
    if (banner) {
      banner.remove();
    }
  }

  function isAdminUser(user = getCurrentUser()) {
    if (!user) {
      return false;
    }

    return user.rol === 'admin';
  }

  function refreshAdminReservationsView(user = getCurrentUser()) {
    const adminVisible = isAdminUser(user);

    adminSection.hidden = !adminVisible;

    if (!adminVisible) {
      adminReservationsList.innerHTML = '';
      panelEmptyMessage.hidden = true;
      adminReservationsFeedback.className = 'inline-alert info admin-feedback';
      adminReservationsFeedback.textContent = 'Iniciá sesión como administrador para ver las reservas.';
      return;
    }

    const reservations = loadReservations()
      .slice()
      .sort((left, right) => new Date(right.createdAt || 0).getTime() - new Date(left.createdAt || 0).getTime());

    adminReservationsFeedback.className = 'inline-alert info admin-feedback';
    adminReservationsFeedback.textContent = `Total de reservas: ${reservations.length}.`;

    if (!reservations.length) {
      adminReservationsList.innerHTML = '';
      panelEmptyMessage.hidden = false;
      return;
    }

    panelEmptyMessage.hidden = true;
    adminReservationsList.innerHTML = reservations.map(renderPersonalReservationRow).join('');

    adminReservationsList.querySelectorAll('[data-cancel-reservation]').forEach((button) => {
      button.addEventListener('click', async () => {
        const reservationId = button.dataset.cancelReservation;
        const result = await cancelReservation(reservationId);

        if (result.ok) {
          refreshAdminReservationsView();
          adminReservationsFeedback.className = 'inline-alert success admin-feedback';
          adminReservationsFeedback.textContent = result.message;
          return;
        }

        adminReservationsFeedback.className = result.confirmed === false ? 'inline-alert info admin-feedback' : 'inline-alert error admin-feedback';
        adminReservationsFeedback.textContent = result.message;
      });
    });
  }

  function renderPersonalReservationRow(reservation) {
    const status = reservation.status || 'confirmada';
    const statusClass = status === 'cancelada' ? 'cancelada' : 'confirmada';
    const guestName = reservation.guest?.name || reservation.name || 'Sin nombre';
    const guestPhone = reservation.guest?.phone || reservation.phone || '-';
    const guests = reservation.stay?.guests ?? reservation.guests ?? '-';
    const checkIn = reservation.stay?.checkIn || reservation.checkIn;
    const checkOut = reservation.stay?.checkOut || reservation.checkOut;
    const services = Array.isArray(reservation.services) && reservation.services.length ? reservation.services.map((service) => service.label).join(', ') : 'Sin servicios';
    const comments = reservation.comments || 'Sin comentarios.';
    const reservationId = reservation.id || reservation.reservationCode || '';

    const action = status === 'cancelada'
      ? '<span class="panel-no-action">Cancelada</span>'
      : !reservationId
        ? '<span class="panel-no-action">Sin identificador</span>'
        : `<button type="button" class="admin-cancel-btn" data-cancel-reservation="${escapeHtml(reservationId)}">Cancelar</button>`;

    return `
  <tr>
    <td data-label="Estado">
      <span class="panel-status ${statusClass}">
        ${escapeHtml(status)}
      </span>
    </td>

    <td data-label="Huésped">
      <strong>${escapeHtml(guestName)}</strong>
    </td>

    <td data-label="Teléfono">
      ${escapeHtml(guestPhone)}
    </td>

    <td data-label="Huéspedes">
      ${escapeHtml(guests)}
    </td>

    <td data-label="Ingreso">
      ${checkIn ? formatDate(checkIn) : '-'}
    </td>

    <td data-label="Salida">
      ${checkOut ? formatDate(checkOut) : '-'}
    </td>

    <td data-label="Servicios" class="panel-services-cell">
      ${escapeHtml(services)}
    </td>

    <td data-label="Comentarios" class="panel-comments-cell">
      ${escapeHtml(comments)}
    </td>

    <td data-label="Acciones" class="panel-action-cell">
      ${action}
    </td>
  </tr>`;
  }

  function renderFeedbackCard(message, type) {
    reservationFeedback.innerHTML = `<div class="inline-alert ${type}">${message}</div>`;
  }

  function clearFeedbackIfIdle() {
    if (!reservationFeedback.innerHTML.includes('success-card')) {
      clearFeedback();
    }
  }

  function clearFeedback() {
    reservationFeedback.innerHTML = '';
  }

  function bindReservationSummaryClose() {
    const closeButtons = [
      document.getElementById('btn-close-reservation-summary'),
      document.getElementById('btn-dismiss-reservation-summary'),
      document.getElementById('btn-close-success-summary'),
      document.getElementById('btn-dismiss-success-summary')
    ].filter(Boolean);

    closeButtons.forEach((button) => {
      button.addEventListener('click', () => {
        clearFeedback();
      });
    });
  }

  function loadUsers() {
    return loadJson(STORAGE_KEYS.users, []);
  }

  function ensureSeedAdminUser() {
    const users = loadUsers();
    const adminEmail = 'admin';
    const hasAdmin = users.some((user) => normalizeEmail(user.email) === adminEmail);

    if (hasAdmin) {
      return;
    }

    users.push({
      name: 'admin',
      email: adminEmail,
      age: 99,
      phone: '',
      password: 'hotel'
    });
    saveUsers(users);
  }

  function saveUsers(users) {
    saveJson(STORAGE_KEYS.users, users);
  }

  function loadReservations() {
    return loadJson(STORAGE_KEYS.reservations, []);
  }

  function saveReservations(reservations) {
    saveJson(STORAGE_KEYS.reservations, reservations);
  }

  function closeCancelModal() {
    cancelModal.hidden = true;
    cancelModal.setAttribute('aria-hidden', 'true');
    cancelModalMessage.textContent = '';
    cancelModalCharge.textContent = '-';
    cancelModalNotice.textContent = '-';
    cancelModalRate.textContent = '-';
    cancelModalConfirm.onclick = null;
  }

  function showCancelModal(message, reservation, cancellation) {
    return new Promise((resolve) => {
      cancelModalMessage.textContent = message;
      cancelModalCharge.textContent = formatCurrency(cancellation?.cancellationCharge ?? 0);
      cancelModalNotice.textContent = `${cancellation?.noticeDays ?? 0} día/s`;
      cancelModalRate.textContent = `${Math.round((cancellation?.cancellationRate ?? 0) * 100)}%`;
      cancelModal.hidden = false;
      cancelModal.setAttribute('aria-hidden', 'false');

      const confirm = () => {
        closeCancelModal();
        resolve(true);
      };

      const dismiss = () => {
        closeCancelModal();
        resolve(false);
      };

      cancelModalConfirm.onclick = confirm;
      cancelModalDismissControls.forEach((control) => {
        control.onclick = dismiss;
      });
    });
  }

  async function cancelReservation(reservationId, options = {}) {
    if (!reservationId) {
      return { ok: false, confirmed: false, message: 'Esta reserva no tiene un identificador válido para cancelarse.' };
    }

    const reservations = loadReservations();
    const reservationIndex = reservations.findIndex((reservation) => reservation.id === reservationId);

    if (reservationIndex === -1) {
      return { ok: false, confirmed: false, message: 'No se encontró la reserva indicada.' };
    }

    const reservation = reservations[reservationIndex];

    if (reservation.status === 'cancelada') {
      return { ok: false, confirmed: false, message: 'La reserva ya se encuentra cancelada.' };
    }

    const cancellation = CORE.calculateCancellation(reservation, new Date());
    const confirmMessage = options.confirmMessage || cancellation.confirmationMessage;
    const confirmAction = typeof options.confirmFn === 'function' ? options.confirmFn : showCancelModal;
    const confirmed = await confirmAction(confirmMessage, reservation, cancellation);

    if (!confirmed) {
      return { ok: false, confirmed: false, message: 'Cancelación anulada por el usuario.' };
    }

    const updatedReservation = CORE.buildCancelledReservation(reservation, cancellation, new Date().toISOString());

    reservations[reservationIndex] = updatedReservation;
    saveReservations(reservations);
    refreshAdminReservationsView();

    return {
      ok: true,
      confirmed: true,
      message: `Reserva cancelada. Cargo aplicado: ${formatCurrency(cancellation.cancellationCharge)}.`,
      reservation: updatedReservation,
      noticeDays: cancellation.noticeDays,
      cancellationRate: cancellation.cancellationRate,
      cancellationCharge: cancellation.cancellationCharge
    };
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function normalizeEmail(value) {
    return String(value || '').trim().toLowerCase();
  }

  function getCurrentUser() {
    const currentUser = loadJson(STORAGE_KEYS.currentUser, null);
    return currentUser;
  }

  function getTodayInputValue() {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
  }

  function getNextDayInputValue(value) {
    const date = new Date(`${value}T00:00:00`);
    date.setDate(date.getDate() + 1);
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat('es-UY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(`${value}T00:00:00`));
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  window.cancelReservation = cancelReservation;
}

function restaurarSesion() {
  const usuarioActual = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser));

  if (!usuarioActual) {
    return;
  }

  actualizarNavSegunSesion(usuarioActual);
}