// js/roles.js
export const ROLES = {
  admin: {
    verDatosPersonales: true,
    verPagosRealizados: true,
    verPresupuestos: true,
    agregarPrestaciones: true,
    marcarRealizada: true,
    desmarcarRealizada: true,
    asignarAbonoLibre: true,
    verTodosPacientes: true,
  },
  asistente: {
    verDatosPersonales: true,
    verPagosRealizados: true,
    verPresupuestos: true,
    agregarPrestaciones: true,
    marcarRealizada: false,   // no puede marcar realizadas
    desmarcarRealizada: true,
    asignarAbonoLibre: true,
    verTodosPacientes: true,
  },
  doctor: {
    verDatosPersonales: false,
    verPagosRealizados: false,
    verPresupuestos: true,
    agregarPrestaciones: true,
    marcarRealizada: true,
    desmarcarRealizada: false, // no puede desmarcar
    asignarAbonoLibre: false,   // no puede abono libre
    verTodosPacientes: false,   // solo sus pacientes asignados
  },
};

let rolUsuario = 'doctor'; // valor seguro por defecto

export function setRol(rol) {
  rolUsuario = rol || 'doctor';
}

export function rolActual() {
  return rolUsuario;
}

export function puede(accion) {
  const config = ROLES[rolUsuario];
  if (!config) return false;
  return config[accion] === true;
}

export function esDoctor() {
  return rolUsuario === 'doctor';
}
