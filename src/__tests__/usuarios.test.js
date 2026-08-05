const {
  esCredencialAdmin,
  validarDatosRegistro,
  buscarClientePorEmail,
  iniciarSesionCliente
} = require("../core/usuarios");

test("El administrador inicia sesión con usuario y contraseña correctos", function () {

  expect(esCredencialAdmin("admin", "hotel")).toBe(true);

});

test("No permite ingresar con contraseña incorrecta", function () {

  expect(esCredencialAdmin("admin", "1234")).toBe(false);

});

test("Valida correctamente un registro con datos completos", function () {

  const datos = {
    nombre: "Juan Perez",
    email: "juan@gmail.com",
    edad: 30,
    telefono: "099123456",
    password: "1234"
  };

  const resultado = validarDatosRegistro(datos);

  expect(resultado.valido).toBe(true);
  expect(resultado.errores.length).toBe(0);

});

test("Detecta cuando falta el nombre", function () {

  const datos = {
    nombre: "",
    email: "juan@gmail.com",
    edad: 30,
    telefono: "099123456",
    password: "1234"
  };

  const resultado = validarDatosRegistro(datos);

  expect(resultado.valido).toBe(false);
  expect(resultado.errores).toContain("El nombre es obligatorio.");

});

test("Busca un cliente existente por email", function () {

  const clientes = [
    {
      email: "juan@gmail.com"
    },
    {
      email: "ana@gmail.com"
    }
  ];

  expect(buscarClientePorEmail("ana@gmail.com", clientes)).toBe(true);

});

test("Devuelve false cuando el cliente no existe", function () {

  const clientes = [
    {
      email: "juan@gmail.com"
    }
  ];

  expect(buscarClientePorEmail("pedro@gmail.com", clientes)).toBe(false);

});

test("Permite iniciar sesión con email y contraseña correctos", function () {

  const clientes = [
    {
      email: "juan@gmail.com",
      password: "1234"
    }
  ];

  const resultado = iniciarSesionCliente("juan@gmail.com", "1234", clientes);

  expect(resultado.ok).toBe(true);
  expect(resultado.cliente.email).toBe("juan@gmail.com");

});

//tests casos borde
test("buscarClientePorEmail encuentra el correo aunque tenga mayúsculas", function () {

  const clientes = [
    { email: "juan@gmail.com" }
  ];

  expect(buscarClientePorEmail("JUAN@gmail.com", clientes)).toBe(true);

});

test("iniciarSesionCliente falla si la contraseña es incorrecta", function () {

  const clientes = [
    {
      email: "juan@gmail.com",
      password: "1234"
    }
  ];

  const resultado = iniciarSesionCliente("juan@gmail.com", "0000", clientes);

  expect(resultado.ok).toBe(false);

});