const {
  ESTADO_ACTIVA,
  ESTADO_CANCELADA,
  normalizarTexto,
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
} = require("../core/reservas");

beforeEach(function () {
  const store = {};
  global.localStorage = {
    getItem: function (key) { return store.hasOwnProperty(key) ? store[key] : null; },
    setItem: function (key, value) { store[key] = String(value); },
    removeItem: function (key) { delete store[key]; }
  };
});

function habitacion(id) {
  return { id: id, nombre: id, precio: 100, capacidadMax: 3, cantidadDisponible: 2 };
}

function datosReservaValidos(overrides) {
  return Object.assign({
    nombre: "Juan",
    apellido: "Pérez",
    correo: "juan@gmail.com",
    telefono: "099123456",
    edad: "30",
    huespedes: "2",
    numeroTarjeta: "4111111111111111",
    fechaIngreso: "2099-08-10",
    fechaSalida: "2099-08-15",
    habitacionId: "suite-junior",
    tipoCama: "doble",
    traslado: false
  }, overrides || {});
}

test("Acepta un correo electrónico válido", function () {
  expect(validarCorreo("juan@gmail.com")).toBe(true);
});
test("Rechaza un correo inválido", function () {
  expect(validarCorreo("juan@gmail")).toBe(false);
});
test("validarCorreo rechaza un correo formado solo por espacios", function () {
  expect(validarCorreo("     ")).toBe(false);
});
test("Acepta un teléfono uruguayo válido", function () {
  expect(validarTelefonoUruguayo("099123456")).toBe(true);
});
test("Rechaza un teléfono inválido", function () {
  expect(validarTelefonoUruguayo("123")).toBe(false);
});
test("validarTelefonoUruguayo rechaza una cadena vacía", function () {
  expect(validarTelefonoUruguayo("")).toBe(false);
});
test("normalizarTexto recorta espacios al principio y al final", function () {
  expect(normalizarTexto("  Juan  ")).toBe("Juan");
});
test("normalizarTexto no rompe si recibe undefined o null", function () {
  expect(normalizarTexto(undefined)).toBe("");
  expect(normalizarTexto(null)).toBe("");
});
test("Calcula correctamente la cantidad de noches", function () {
  expect(diferenciaEnNoches(new Date("2026-08-10"), new Date("2026-08-15"))).toBe(5);
});
test("diferenciaEnNoches devuelve cero si las fechas son iguales", function () {
  expect(diferenciaEnNoches(new Date("2026-08-01"), new Date("2026-08-01"))).toBe(0);
});
test("contarUnidadesOcupadas ignora reservas canceladas", function () {
  const reservas = [{ habitacionId: "simple", fechaIngreso: "2099-01-10", fechaSalida: "2099-01-15", estado: ESTADO_CANCELADA }];
  expect(contarUnidadesOcupadas("simple", "2099-01-10", "2099-01-15", reservas)).toBe(0);
});
test("contarUnidadesOcupadas cuenta reservas activas que se solapan", function () {
  const reservas = [{ habitacionId: "simple", fechaIngreso: "2099-01-10", fechaSalida: "2099-01-15", estado: ESTADO_ACTIVA }];
  expect(contarUnidadesOcupadas("simple", "2099-01-12", "2099-01-18", reservas)).toBe(1);
});
test("contarUnidadesOcupadas NO cuenta fechas adyacentes (checkout el mismo día del próximo checkin)", function () {
  const reservas = [{ habitacionId: "simple", fechaIngreso: "2099-01-05", fechaSalida: "2099-01-10", estado: ESTADO_ACTIVA }];
  expect(contarUnidadesOcupadas("simple", "2099-01-10", "2099-01-15", reservas)).toBe(0);
});
test("hayDisponibilidad da false justo cuando se llega al límite de cantidadDisponible", function () {
  const h = habitacion("simple");
  const reservas = [
    { habitacionId: "simple", fechaIngreso: "2099-02-01", fechaSalida: "2099-02-05", estado: ESTADO_ACTIVA },
    { habitacionId: "simple", fechaIngreso: "2099-02-01", fechaSalida: "2099-02-05", estado: ESTADO_ACTIVA }
  ];
  expect(hayDisponibilidad(h, "2099-02-01", "2099-02-05", reservas)).toBe(false);
});
test("hayDisponibilidad da true si todavía queda al menos una unidad libre", function () {
  const h = habitacion("simple");
  const reservas = [{ habitacionId: "simple", fechaIngreso: "2099-02-01", fechaSalida: "2099-02-05", estado: ESTADO_ACTIVA }];
  expect(hayDisponibilidad(h, "2099-02-01", "2099-02-05", reservas)).toBe(true);
});
test("validarDatosReserva acepta una reserva completa y válida", function () {
  const resultado = validarDatosReserva(datosReservaValidos(), []);
  expect(resultado.valido).toBe(true);
  expect(resultado.noches).toBe(5);
});
test("validarDatosReserva rechaza si falta nombre o apellido", function () {
  expect(validarDatosReserva(datosReservaValidos({ nombre: "" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza un correo inválido", function () {
  expect(validarDatosReserva(datosReservaValidos({ correo: "no-es-correo" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza un teléfono inválido", function () {
  expect(validarDatosReserva(datosReservaValidos({ telefono: "123" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza edad negativa", function () {
  expect(validarDatosReserva(datosReservaValidos({ edad: "-5" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza una habitación inexistente", function () {
  expect(validarDatosReserva(datosReservaValidos({ habitacionId: "no-existe" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza huéspedes por encima de la capacidad máxima", function () {
  expect(validarDatosReserva(datosReservaValidos({ huespedes: "10" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza si falta el número de tarjeta", function () {
  expect(validarDatosReserva(datosReservaValidos({ numeroTarjeta: "" }), []).valido).toBe(false);
});
test("validarDatosReserva no valida el FORMATO del número de tarjeta, solo que no esté vacío", function () {
  // A propósito no se valida que sea un número de tarjeta real (según la letra del obligatorio).
  expect(validarDatosReserva(datosReservaValidos({ numeroTarjeta: "abc-cualquier-cosa" }), []).valido).toBe(true);
});
test("validarDatosReserva rechaza fecha de ingreso anterior a hoy", function () {
  const resultado = validarDatosReserva(datosReservaValidos({ fechaIngreso: "2000-01-01", fechaSalida: "2000-01-05" }), []);
  expect(resultado.valido).toBe(false);
});
test("validarDatosReserva rechaza estadía de cero noches (misma fecha de ingreso y salida)", function () {
  const resultado = validarDatosReserva(datosReservaValidos({ fechaIngreso: "2099-08-10", fechaSalida: "2099-08-10" }), []);
  expect(resultado.valido).toBe(false);
});
test("validarDatosReserva rechaza traslado seleccionado sin tramo elegido", function () {
  const resultado = validarDatosReserva(datosReservaValidos({ traslado: true, tramoTraslado: "" }), []);
  expect(resultado.valido).toBe(false);
});
test("validarDatosReserva acepta el traslado cuando sí se eligió un tramo", function () {
  const resultado = validarDatosReserva(datosReservaValidos({ traslado: true, tramoTraslado: "ida" }), []);
  expect(resultado.valido).toBe(true);
});
test("validarDatosReserva rechaza si falta la fecha de ingreso o de salida", function () {
  expect(validarDatosReserva(datosReservaValidos({ fechaIngreso: "" }), []).valido).toBe(false);
  expect(validarDatosReserva(datosReservaValidos({ fechaSalida: "" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza una cantidad de huéspedes no entera", function () {
  expect(validarDatosReserva(datosReservaValidos({ huespedes: "2.5" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza una edad no entera", function () {
  expect(validarDatosReserva(datosReservaValidos({ edad: "30.5" }), []).valido).toBe(false);
});
test("validarDatosReserva rechaza si no hay disponibilidad para esas fechas", function () {
  const ocupadas = [
    { habitacionId: "suite-junior", fechaIngreso: "2099-08-10", fechaSalida: "2099-08-15", estado: ESTADO_ACTIVA },
    { habitacionId: "suite-junior", fechaIngreso: "2099-08-10", fechaSalida: "2099-08-15", estado: ESTADO_ACTIVA },
    { habitacionId: "suite-junior", fechaIngreso: "2099-08-10", fechaSalida: "2099-08-15", estado: ESTADO_ACTIVA },
    { habitacionId: "suite-junior", fechaIngreso: "2099-08-10", fechaSalida: "2099-08-15", estado: ESTADO_ACTIVA },
    { habitacionId: "suite-junior", fechaIngreso: "2099-08-10", fechaSalida: "2099-08-15", estado: ESTADO_ACTIVA }
  ];
  expect(validarDatosReserva(datosReservaValidos(), ocupadas).valido).toBe(false);
});
test("calcularCostoReserva sin servicios adicionales cobra solo la habitación", function () {
  const h = { precio: 100 };
  const costo = calcularCostoReserva({ huespedes: "2" }, h, 3);
  expect(costo.total).toBe(300);
});
test("calcularServiciosSeleccionados multiplica el desayuno por huéspedes y noches", function () {
  const servicios = calcularServiciosSeleccionados({ desayuno: true }, 2, 3);
  expect(servicios[0].monto).toBe(240);
});
test("calcularServiciosSeleccionados agrega la cuna con monto 0 (costo a confirmar)", function () {
  const servicios = calcularServiciosSeleccionados({ cuna: true }, 2, 1);
  expect(servicios.some(function (s) { return s.nombre === "Cuna para bebé" && s.monto === 0; })).toBe(true);
});
test("calcularCostoReserva nunca da un total negativo", function () {
  const h = { precio: 100 };
  const costo = calcularCostoReserva({ huespedes: "1" }, h, 1);
  expect(costo.total).toBeGreaterThanOrEqual(0);
});
test("generarCodigoReserva no repite un código que ya existe en la lista", function () {
  const existentes = [{ codigo: "RES-ABC123" }];
  const originalNow = Date.now;
  Date.now = function () { return 1000000; };
  const codigo = generarCodigoReserva(existentes);
  Date.now = originalNow;
  expect(codigo).not.toBe("RES-ABC123");
});
test("La cancelación con más de tres días cobra el 10%", function () {
  const reserva = { fechaIngreso: "2026-08-10", total: 1000 };
  const resultado = calcularCargoCancelacion(reserva, new Date("2026-08-05"));
  expect(resultado.porcentaje).toBe(0.10);
  expect(resultado.monto).toBe(100);
});
test("La cancelación con tres días o menos cobra el 50%", function () {
  const reserva = { fechaIngreso: "2026-08-10", total: 1000 };
  const resultado = calcularCargoCancelacion(reserva, new Date("2026-08-08"));
  expect(resultado.porcentaje).toBe(0.50);
  expect(resultado.monto).toBe(500);
});
test("calcularCargoCancelacion devuelve monto cero cuando la reserva vale cero", function () {
  const reserva = { fechaIngreso: "2099-12-20", total: 0 };
  expect(calcularCargoCancelacion(reserva, new Date("2099-12-01")).monto).toBe(0);
});
test("cancelarReserva devuelve error si el código no existe", function () {
  guardarReservas([]);
  const resultado = cancelarReserva("RES-NOEXISTE");
  expect(resultado.ok).toBe(false);
});
test("cancelarReserva cambia el estado a Cancelada y guarda el cargo aplicado", function () {
  guardarReservas([{ codigo: "RES-001", fechaIngreso: "2099-08-10", total: 1000, estado: ESTADO_ACTIVA }]);
  const resultado = cancelarReserva("RES-001");
  expect(resultado.ok).toBe(true);
  expect(resultado.reserva.estado).toBe(ESTADO_CANCELADA);
  expect(resultado.reserva.cancelacion.monto).toBe(resultado.cargo.monto);
});
test("crearReserva persiste la reserva en localStorage", function () {
  const resultado = crearReserva(datosReservaValidos(), { email: "juan@gmail.com" });
  expect(resultado.ok).toBe(true);
  expect(obtenerReservas().length).toBe(1);
});
test("crearReserva vuelve a rechazar si ya no queda disponibilidad", function () {
  for (let i = 0; i < 5; i++) {
    crearReserva(datosReservaValidos({ correo: "cliente" + i + "@mail.com" }), { email: "cliente" + i + "@mail.com" });
  }
  const resultado = crearReserva(datosReservaValidos({ correo: "otro@mail.com" }), { email: "otro@mail.com" });
  expect(resultado.ok).toBe(false);
});
test("obtenerReservasDeCliente encuentra las reservas sin importar mayúsculas en el email", function () {
  guardarReservas([{ clienteEmail: "juan@gmail.com", codigo: "RES-001" }]);
  expect(obtenerReservasDeCliente("JUAN@GMAIL.COM").length).toBe(1);
});
test("obtenerReservasDeCliente devuelve vacío si no hay reservas de ese cliente", function () {
  guardarReservas([{ clienteEmail: "juan@gmail.com", codigo: "RES-001" }]);
  expect(obtenerReservasDeCliente("otro@gmail.com").length).toBe(0);
});