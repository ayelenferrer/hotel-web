// Permite que este archivo funcione tanto en el navegador (donde HABITACIONES
// ya existe como global gracias al <script> de catalogo.js) como en Jest/Node,
// donde cada archivo se carga aislado con require() y HABITACIONES no existe.
const HABITACIONES_RESERVAS =
  typeof module !== 'undefined' && module.exports
    ? require('./catalogo').HABITACIONES
    : HABITACIONES;
// ===========================
// RESERVAS
// ===========================
// Usa el array HABITACIONES (catalogo.js) para no duplicar precios ni capacidad.

const ESTADO_ACTIVA = 'Activa';
const ESTADO_CANCELADA = 'Cancelada';

const PRECIOS_SERVICIOS = {
  desayuno: { nombre: 'Desayuno', precioPorHuespedPorNoche: 40 },
  estacionamiento: { nombre: 'Estacionamiento', precioPorNoche: 35 },
  traslado: { nombre: 'Traslado Aeropuerto', precioPorTramo: 45 },
  early: { nombre: 'Early Check-in', precio: 20 },
  late: { nombre: 'Late Check-out', precio: 20 }
};

function obtenerHabitacionPorId(id) {
  return HABITACIONES_RESERVAS.find(function (h) { return h.id === id; });
}

function normalizarTexto(valor) {
  return String(valor || '').trim();
}

function parsearFecha(valor) {
  return new Date(valor + 'T00:00:00');
}

function inicioDelDia(fecha) {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

function diferenciaEnNoches(fechaIn, fechaOut) {
  return Math.round((fechaOut.getTime() - fechaIn.getTime()) / 86400000);
}

function validarCorreo(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

function validarTelefonoUruguayo(telefono) {
  // Acepta +598 9XXXXXXX, 598 9XXXXXXX o 09XXXXXXX (celular UY: prefijo 9)
  const limpio = telefono.replace(/[\s-]/g, '');
  return /^(\+?598)?0?9\d{7}$/.test(limpio);
}

// ===========================
// PERSISTENCIA
// ===========================

function obtenerReservas() {
  const datos = localStorage.getItem('reservas');
  return datos ? JSON.parse(datos) : [];
}

function guardarReservas(reservas) {
  localStorage.setItem('reservas', JSON.stringify(reservas));
}

// ===========================
// DISPONIBILIDAD (por unidad, no por tipo)
// ===========================

function contarUnidadesOcupadas(habitacionId, fechaIngreso, fechaSalida, reservas) {
  const inicioSolicitado = inicioDelDia(parsearFecha(fechaIngreso)).getTime();
  const finSolicitado = inicioDelDia(parsearFecha(fechaSalida)).getTime();

  return reservas.filter(function (reserva) {
    if (reserva.estado === ESTADO_CANCELADA) return false;
    if (reserva.habitacionId !== habitacionId) return false;

    const inicioReservado = inicioDelDia(parsearFecha(reserva.fechaIngreso)).getTime();
    const finReservado = inicioDelDia(parsearFecha(reserva.fechaSalida)).getTime();

    return inicioSolicitado < finReservado && finSolicitado > inicioReservado;
  }).length;
}

function hayDisponibilidad(habitacion, fechaIngreso, fechaSalida, reservas) {
  const ocupadas = contarUnidadesOcupadas(habitacion.id, fechaIngreso, fechaSalida, reservas);
  return ocupadas < habitacion.cantidadDisponible;
}

// ===========================
// VALIDACIÓN
// ===========================

function validarDatosReserva(datos, reservas) {
  const hoy = inicioDelDia(new Date());

  const nombre = normalizarTexto(datos.nombre);
  const apellido = normalizarTexto(datos.apellido);
  const correo = normalizarTexto(datos.correo);
  const telefono = normalizarTexto(datos.telefono);
  const edad = Number(datos.edad);
  const habitacion = obtenerHabitacionPorId(datos.habitacionId);
  const huespedes = Number(datos.huespedes);

  if (!nombre || !apellido) {
    return { valido: false, mensaje: 'Completá nombre y apellido para continuar con la reserva.' };
  }

  if (!correo || !validarCorreo(correo)) {
    return { valido: false, mensaje: 'Ingresá un correo electrónico válido.' };
  }

  if (!telefono || !validarTelefonoUruguayo(telefono)) {
    return { valido: false, mensaje: 'Ingresá un teléfono uruguayo válido (ej: 099 123 456).' };
  }

  if (!Number.isInteger(edad) || edad < 0) {
    return { valido: false, mensaje: 'Ingresá una edad válida.' };
  }

  if (!habitacion) {
    return { valido: false, mensaje: 'Seleccioná un tipo de habitación válido.' };
  }

  if (!Number.isInteger(huespedes) || huespedes < 1) {
    return { valido: false, mensaje: 'La cantidad de huéspedes debe ser al menos 1.' };
  }

  if (huespedes > habitacion.capacidadMax) {
    return {
      valido: false,
      mensaje: 'La habitación ' + habitacion.nombre + ' admite como máximo ' + habitacion.capacidadMax + ' huéspedes.'
    };
  }

  if (!datos.fechaIngreso || !datos.fechaSalida) {
    return { valido: false, mensaje: 'Indicá las fechas de ingreso y salida.' };
  }

  const fechaIngreso = inicioDelDia(parsearFecha(datos.fechaIngreso));
  const fechaSalida = inicioDelDia(parsearFecha(datos.fechaSalida));

  if (fechaIngreso < hoy) {
    return { valido: false, mensaje: 'La fecha de ingreso no puede ser anterior a hoy.' };
  }

  if (fechaSalida <= fechaIngreso) {
    return { valido: false, mensaje: 'La estadía mínima es de una noche.' };
  }

  if (datos.traslado && !datos.tramoTraslado) {
    return { valido: false, mensaje: 'Seleccioná un tramo para el traslado al aeropuerto.' };
  }

  if (!hayDisponibilidad(habitacion, datos.fechaIngreso, datos.fechaSalida, reservas)) {
    return { valido: false, mensaje: 'No hay disponibilidad de ' + habitacion.nombre + ' para esas fechas.' };
  }

  return {
    valido: true,
    noches: diferenciaEnNoches(fechaIngreso, fechaSalida),
    habitacion: habitacion
  };
}

// ===========================
// CÁLCULO DE COSTO
// ===========================

function calcularServiciosSeleccionados(datos, huespedes, noches) {
  const servicios = [];

  if (datos.desayuno) {
    servicios.push({
      nombre: PRECIOS_SERVICIOS.desayuno.nombre,
      detalle: huespedes + ' huésped/es x ' + noches + ' noche/s',
      monto: PRECIOS_SERVICIOS.desayuno.precioPorHuespedPorNoche * huespedes * noches
    });
  }

  if (datos.estacionamiento) {
    servicios.push({
      nombre: PRECIOS_SERVICIOS.estacionamiento.nombre,
      detalle: noches + ' noche/s',
      monto: PRECIOS_SERVICIOS.estacionamiento.precioPorNoche * noches
    });
  }

  if (datos.traslado) {
    servicios.push({
      nombre: PRECIOS_SERVICIOS.traslado.nombre,
      detalle: datos.tramoTrasladoLabel || datos.tramoTraslado,
      monto: PRECIOS_SERVICIOS.traslado.precioPorTramo
    });
  }

  if (datos.early) {
    servicios.push({ nombre: PRECIOS_SERVICIOS.early.nombre, detalle: 'Aplicado a la llegada', monto: PRECIOS_SERVICIOS.early.precio });
  }

  if (datos.late) {
    servicios.push({ nombre: PRECIOS_SERVICIOS.late.nombre, detalle: 'Aplicado a la salida', monto: PRECIOS_SERVICIOS.late.precio });
  }

  if (datos.cuna) {
    servicios.push({ nombre: 'Cuna para bebé', detalle: 'Costo a confirmar con el hotel', monto: 0 });
  }

  return servicios;
}

function calcularCostoReserva(datos, habitacion, noches) {
  const subtotalHabitacion = habitacion.precio * noches;
  const servicios = calcularServiciosSeleccionados(datos, Number(datos.huespedes), noches);
  const subtotalServicios = servicios.reduce(function (suma, s) { return suma + s.monto; }, 0);

  return {
    subtotalHabitacion: subtotalHabitacion,
    servicios: servicios,
    subtotalServicios: subtotalServicios,
    total: subtotalHabitacion + subtotalServicios
  };
}

function generarCodigoReserva(reservasExistentes) {
  reservasExistentes = reservasExistentes || [];
  var codigo;
  do {
    codigo = 'RES-' + Date.now().toString(36).toUpperCase() +
      Math.floor(Math.random() * 36).toString(36).toUpperCase();
  } while (reservasExistentes.some(function (r) { return r.codigo === codigo; }));
  return codigo;
}

// ===========================
// CREAR RESERVA
// ===========================

function crearReserva(datos, usuarioActual) {
  const reservas = obtenerReservas();
  const validacion = validarDatosReserva(datos, reservas);

  if (!validacion.valido) {
    return { ok: false, mensaje: validacion.mensaje };
  }

  const costo = calcularCostoReserva(datos, validacion.habitacion, validacion.noches);

  const nuevaReserva = {
    codigo: generarCodigoReserva(reservas),
    clienteEmail: usuarioActual ? usuarioActual.email : '',
    nombre: normalizarTexto(datos.nombre),
    apellido: normalizarTexto(datos.apellido),
    correo: normalizarTexto(datos.correo),
    telefono: normalizarTexto(datos.telefono),
    edad: Number(datos.edad),
    numeroTarjeta: normalizarTexto(datos.numeroTarjeta),
    huespedes: Number(datos.huespedes),
    fechaIngreso: datos.fechaIngreso,
    fechaSalida: datos.fechaSalida,
    noches: validacion.noches,
    habitacionId: validacion.habitacion.id,
    habitacionNombre: validacion.habitacion.nombre,
    tipoCama: normalizarTexto(datos.tipoCama),
    servicios: costo.servicios,
    total: costo.total,
    comentarios: normalizarTexto(datos.comentarios),
    estado: ESTADO_ACTIVA,
    fechaCreacion: new Date().toISOString()
  };

  reservas.push(nuevaReserva);
  guardarReservas(reservas);

  return { ok: true, reserva: nuevaReserva };
}

// ===========================
// CONSULTAS (usadas por T07 y T08)
// ===========================

function obtenerReservasDeCliente(email) {
  if (!email) return [];
  return obtenerReservas().filter(function (r) {
    return r.clienteEmail && r.clienteEmail.toLowerCase() === email.toLowerCase();
  });
}

// ===========================
// CANCELACIÓN (lista para T06)
// ===========================

function calcularCargoCancelacion(reserva, hoy) {
  hoy = hoy || new Date();
  const fechaIngreso = inicioDelDia(parsearFecha(reserva.fechaIngreso));
  const hoyInicio = inicioDelDia(hoy);
  const diasAnticipacion = Math.max(0, Math.round((fechaIngreso.getTime() - hoyInicio.getTime()) / 86400000));
  const porcentaje = diasAnticipacion > 3 ? 0.10 : 0.50;
  const monto = Math.round(reserva.total * porcentaje);

  return { diasAnticipacion: diasAnticipacion, porcentaje: porcentaje, monto: monto };
}

function cancelarReserva(codigoReserva) {
  const reservas = obtenerReservas();
  const reserva = reservas.find(function (r) { return r.codigo === codigoReserva; });

  if (!reserva) {
    return { ok: false, mensaje: 'No se encontró la reserva.' };
  }

  const cargo = calcularCargoCancelacion(reserva);
  reserva.estado = ESTADO_CANCELADA;
  reserva.cancelacion = {
    fecha: new Date().toISOString(),
    diasAnticipacion: cargo.diasAnticipacion,
    porcentaje: cargo.porcentaje,
    monto: cargo.monto
  };

  guardarReservas(reservas);
  return { ok: true, reserva: reserva, cargo: cargo };
}
/*
  Este bloque SOLO se ejecuta en Jest (Node).
  En el navegador se ignora.
*/
if (typeof module !== "undefined") {
  module.exports = {
    ESTADO_ACTIVA,
    ESTADO_CANCELADA,
    obtenerHabitacionPorId,
    normalizarTexto,
    parsearFecha,
    inicioDelDia,
    diferenciaEnNoches,
    validarCorreo,
    validarTelefonoUruguayo,
    obtenerReservas,
    guardarReservas,
    contarUnidadesOcupadas,
    hayDisponibilidad,
    validarDatosReserva,
    calcularServiciosSeleccionados,
    calcularCostoReserva,
    generarCodigoReserva,
    crearReserva,
    obtenerReservasDeCliente,
    calcularCargoCancelacion,
    cancelarReserva
  };
}