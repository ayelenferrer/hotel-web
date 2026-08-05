const {
  validarCorreo,
  validarTelefonoUruguayo,
  diferenciaEnNoches,
  calcularCargoCancelacion
} = require("../core/reservas");

test("Acepta un correo electrónico válido", function () {

  expect(validarCorreo("juan@gmail.com")).toBe(true);

});

test("Rechaza un correo inválido", function () {

  expect(validarCorreo("juan@gmail")).toBe(false);

});

test("Acepta un teléfono uruguayo válido", function () {

  expect(validarTelefonoUruguayo("099123456")).toBe(true);

});

test("Rechaza un teléfono inválido", function () {

  expect(validarTelefonoUruguayo("123")).toBe(false);

});

test("Calcula correctamente la cantidad de noches", function () {

  const ingreso = new Date("2026-08-10");
  const salida = new Date("2026-08-15");

  expect(diferenciaEnNoches(ingreso, salida)).toBe(5);

});

test("La cancelación con más de tres días cobra el 10%", function () {

  const reserva = {
    fechaIngreso: "2026-08-10",
    total: 1000
  };

  const hoy = new Date("2026-08-05");

  const resultado = calcularCargoCancelacion(reserva, hoy);

  expect(resultado.porcentaje).toBe(0.10);
  expect(resultado.monto).toBe(100);

});

test("La cancelación con tres días o menos cobra el 50%", function () {

  const reserva = {
    fechaIngreso: "2026-08-10",
    total: 1000
  };

  const hoy = new Date("2026-08-08");

  const resultado = calcularCargoCancelacion(reserva, hoy);

  expect(resultado.porcentaje).toBe(0.50);
  expect(resultado.monto).toBe(500);

});

//casos borde
test("validarCorreo rechaza un correo formado solo por espacios", function () {

  expect(validarCorreo("     ")).toBe(false);

});

test("validarTelefonoUruguayo rechaza una cadena vacía", function () {

  expect(validarTelefonoUruguayo("")).toBe(false);

});

test("diferenciaEnNoches devuelve cero si las fechas son iguales", function () {

  expect(diferenciaEnNoches("2026-08-01", "2026-08-01")).toBe(0);

});

test("calcularCargoCancelacion devuelve monto cero cuando la reserva vale cero", function () {

  const reserva = {
    fechaIngreso: "2099-12-20",
    total: 0
  };

  expect(calcularCargoCancelacion(reserva).monto).toBe(0);

});

