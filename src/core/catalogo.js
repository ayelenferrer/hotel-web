// ===========================
// HABITACIONES
// ===========================
// Array reutilizable: T05 (gestión de reservas) lo consume
// para chequear disponibilidad, precio y capacidad sin duplicar datos.

const HABITACIONES = [
  {
    id: 'suite-junior',
    nombre: 'Suite Junior',
    descripcion: 'Living-comedor propio y vista a la piscina y playa.',
    precio: 120,
    capacidadMax: 3,
    imagen: 'img/suite.jpg',
    cantidadDisponible: 5,
    caracteristicas: [
      { icon: 'fa-tv', label: 'TV cable' },
      { icon: 'fa-users', label: '3 huéspedes' },
      { icon: 'fa-bed', label: 'Simple o doble' }
    ]
  },
  {
    id: 'business',
    nombre: 'Business',
    descripcion: 'Espacio ideal para viajes corporativos.',
    precio: 90,
    capacidadMax: 3,
    imagen: 'img/business.jpg',
    cantidadDisponible: 10,
    caracteristicas: [
      { icon: 'fa-briefcase', label: 'Escritorio' },
      { icon: 'fa-tv', label: 'TV cable' },
      { icon: 'fa-users', label: '3 huéspedes' }
    ]
  },
  {
    id: 'simple',
    nombre: 'Simple',
    descripcion: 'Confort y funcionalidad para una estadía cómoda.',
    precio: 75,
    capacidadMax: 3,
    imagen: 'img/simple.jpg',
    cantidadDisponible: 15,
    caracteristicas: [
      { icon: 'fa-bath', label: 'Baño privado' },
      { icon: 'fa-tv', label: 'TV cable' },
      { icon: 'fa-users', label: '3 huéspedes' }
    ]
  }
];

// ===========================
// SERVICIOS
// ===========================
// costo: 0 = incluido sin cargo. Mayor a 0 = servicio adicional.

const SERVICIOS = [
  {
    id: 'wifi',
    nombre: 'WiFi Gratuito',
    descripcion: 'Incluido sin costo en todo el hotel.',
    icon: 'fa-wifi',
    costo: 0
  },
  {
    id: 'piscina',
    nombre: 'Piscina',
    descripcion: 'Acceso libre, incluido sin costo.',
    icon: 'fa-water-ladder',
    costo: 0
  },
  {
    id: 'gimnasio',
    nombre: 'Gimnasio',
    descripcion: 'Acceso libre, incluido sin costo.',
    icon: 'fa-dumbbell',
    costo: 0
  },
  {
    id: 'room-service',
    nombre: 'Room Service 24h',
    descripcion: 'Servicio a la habitación, disponible las 24 horas.',
    icon: 'fa-bell-concierge',
    costo: 0
  },
  {
    id: 'desayuno',
    nombre: 'Desayuno',
    descripcion: 'Por persona / día.',
    icon: 'fa-mug-hot',
    costo: 40
  },
  {
    id: 'estacionamiento',
    nombre: 'Estacionamiento',
    descripcion: 'Por día. Cierra a las 00:00.',
    icon: 'fa-car',
    costo: 35
  },
  {
    id: 'traslado',
    nombre: 'Traslado Aeropuerto',
    descripcion: 'Por tramo. Tarifa dinámica.',
    icon: 'fa-plane',
    costo: 45
  },
  {
    id: 'early-late',
    nombre: 'Early / Late',
    descripcion: 'Cada servicio (early check-in o late check-out).',
    icon: 'fa-clock',
    costo: 20
  }
];

/*
  Este bloque SOLO se ejecuta en Jest (Node).
  En el navegador se ignora.
*/
if (typeof module !== "undefined") {
  module.exports = {
    HABITACIONES,
    SERVICIOS
  };
}