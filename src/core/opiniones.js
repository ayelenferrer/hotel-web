// ===========================
// OPINIONES
// ===========================
// Este módulo administra las opiniones de los clientes.

// ===========================
// ARRAY DE OPINIONES
// ===========================

const OPINIONES = [
  {
    usuarioId: 1,
    nombre: "Ana López",
    comentario: "Excelente atención y muy buena ubicación. Volvería sin dudarlo.",
    estrellas: 5
  },
  {
    usuarioId: 2,
    nombre: "Martín Pereira",
    comentario: "Ideal para viajes de trabajo. WiFi impecable y escritorio cómodo.",
    estrellas: 5
  },
  {
    usuarioId: 3,
    nombre: "Lucía Fernández",
    comentario: "Muy cómoda la habitación Business, todo limpio y bien atendido.",
    estrellas: 4
  },
  {
    usuarioId: 4,
    nombre: "Carlos Sosa",
    comentario: "El desayuno buffet es excelente y el traslado al aeropuerto salió puntual.",
    estrellas: 5
  }
];

// ===========================
// OBTENER TODAS LAS OPINIONES
// ===========================
// Devuelve el arreglo completo de opiniones.

function obtenerOpiniones() {
  return OPINIONES;
}

// ===========================
// AGREGAR UNA OPINIÓN
// ===========================
// Recibe un objeto opinión y lo agrega al arreglo.

function agregarOpinion(opinion) {
  OPINIONES.push(opinion);
}

// ===========================
// VALIDAR SI UN CLIENTE PUEDE OPINAR
// ===========================
//
// El cliente debe tener al menos una reserva registrada.

function clientePuedeOpinar(usuarioId) {
  const email = normalizeEmail(usuarioId);

  if (!email) {
    return false;
  }

  const reservas = obtenerReservas();

  return reservas.some(function (reserva) {
    const reservaEmail = normalizeEmail(reserva?.guest?.email || reserva?.email || reserva?.usuarioId);
    return reservaEmail === email;
  });
}

// ===========================
// VALIDAR DATOS DE LA OPINIÓN
// ===========================

function validarOpinion(datos) {
  const errores = [];

  if (!datos.nombre || datos.nombre.trim() === '') {
    errores.push('El nombre es obligatorio.');
  }

  if (!datos.comentario || datos.comentario.trim() === '') {
    errores.push('El comentario es obligatorio.');
  }

  if (
    !datos.estrellas ||
    isNaN(datos.estrellas) ||
    Number(datos.estrellas) < 1 ||
    Number(datos.estrellas) > 5
  ) {
    errores.push('Seleccioná una calificación de 1 a 5 estrellas.');
  }

  return {
    valido: errores.length === 0,
    errores: errores
  };
}

function obtenerReservas() {
  try {
    const datos = localStorage.getItem('hotel-reservations');
    return datos ? JSON.parse(datos) : [];
  } catch {
    return [];
  }
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}