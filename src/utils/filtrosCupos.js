// Normalización común de los valores de Sheets y de las URLs.
export const normalizarTexto = valor => String(valor ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

const clave = valor => normalizarTexto(valor).replace(/[\s_\-/]+/g, '');
export const modalidadClave = valor => clave(valor);
const formatoClave = valor => clave(valor);

export function filtrarOferta(filas, { modalidad = '', formato = '', gestion = '' } = {}) {
  return filas.filter(fila => {
    const mod = modalidadClave(fila.Modalidad);
    // Conserva la compatibilidad histórica de talleres sin modalidad,
    // salvo cuando se solicita explícitamente formato o gestión.
    if (modalidad && mod && mod !== modalidadClave(modalidad)) return false;
    if (modalidad && !mod && (formato || gestion)) return false;
    if (formato && formatoClave(fila.Formato) !== formatoClave(formato)) return false;
    if (gestion && normalizarTexto(fila['Gestión']) !== normalizarTexto(gestion)) return false;
    return true;
  });
}

export function seccionesOferta(filas) {
  const definiciones = [
    ['horarios', 'Horarios'], ['estandar', 'Estándar'],
    ['semiintensivo', 'Semi-intensivo'], ['intensivo', 'Intensivo']
  ];
  const conocidas = new Set(definiciones.slice(1).map(([id]) => id));
  return definiciones.map(([clave, titulo]) => ({
    clave, titulo,
    filas: filas.filter(f => clave === 'horarios'
      ? !conocidas.has(modalidadClave(f.Modalidad))
      : modalidadClave(f.Modalidad) === clave)
  })).filter(s => s.filas.length > 0);
}

// No interpretar celdas vacías ni cantidades incorrectas como plazas libres.
export function leerCapacidad(fila) {
  const entero = valor => /^\d+$/.test(String(valor ?? '').trim())
    ? Number(valor) : NaN;
  const maximo = entero(fila['Capacidad Máxima']);
  const ocupados = entero(fila['Cupos Ocupados']);
  if (!Number.isSafeInteger(maximo) || !Number.isSafeInteger(ocupados)
      || maximo <= 0 || ocupados > maximo) return null;
  return { maximo, ocupados, disponibles: maximo - ocupados };
}
