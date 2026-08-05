const {
  obtenerTextoOpcion,
  filaResumen,
  formatearServicios
} = require("../app");

test("filaResumen genera correctamente el HTML", function () {

  const resultado = filaResumen("Nombre", "Juan");

  expect(resultado).toContain("Nombre");
  expect(resultado).toContain("Juan");

});


test("formatearServicios devuelve un guion cuando no hay servicios", function () {

  expect(formatearServicios([])).toBe("—");

});

test("formatearServicios concatena los nombres de los servicios", function () {

  const servicios = [
    { nombre: "WiFi" },
    { nombre: "Desayuno" }
  ];

  expect(formatearServicios(servicios))
    .toBe("WiFi, Desayuno");

});

test("obtenerTextoOpcion devuelve el texto de la opción seleccionada", function () {

  const select = {
    selectedIndex: 1,
    options: [
      { textContent: "Ida" },
      { textContent: "Ida y vuelta" }
    ]
  };

  expect(obtenerTextoOpcion(select))
    .toBe("Ida y vuelta");

});

test("obtenerTextoOpcion devuelve vacío si no existe la opción", function () {

  const select = {
    selectedIndex: 0,
    options: []
  };

  expect(obtenerTextoOpcion(select))
    .toBe("");

});