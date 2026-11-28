import { useState, useEffect } from 'react';
import Papa from 'papaparse';

const csvUrlBase = import.meta.env.VITE_CSV_URL;

// Leer datos nuevos en cada carga: no reutilizar cupos de otra hoja o sesión.
export const useHorarios = () => {
  const [horarios, setHorarios] = useState([]);
  const [cargando, setCargando] = useState(Boolean(csvUrlBase));
  const [error, setError] = useState(csvUrlBase ? null : 'Falta configurar VITE_CSV_URL.');

  useEffect(() => {
    if (!csvUrlBase) return;
    const controller = new AbortController();

    async function cargar() {
      try {
        const url = new URL(csvUrlBase);
        url.searchParams.set('t', Date.now().toString());
        const respuesta = await fetch(url, { cache: 'no-store', signal: controller.signal });
        if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status} al cargar cupos.`);
        const resultados = Papa.parse(await respuesta.text(), {
          header: true,
          skipEmptyLines: 'greedy',
          transformHeader: h => h.replace(/^\uFEFF/, '').trim()
        });
        const campos = resultados.meta.fields || [];
        const requeridos = ['ID', 'Modalidad', 'Grupo', 'Días y Horas', 'Estado', 'Capacidad Máxima', 'Cupos Ocupados'];
        if (requeridos.some(c => !campos.includes(c)) || !['Idioma', 'Curso', 'Taller'].some(c => campos.includes(c))) {
          throw new Error('El CSV no contiene los encabezados de horarios y cupos.');
        }
        if (resultados.errors.length) throw new Error('El CSV de cupos contiene filas incorrectas.');
        const datos = resultados.data.filter(f => f.ID || f.Idioma || f.Curso || f.Taller).map(f => ({
          ...f,
          ID: String(f.ID || '').trim().toLowerCase(),
          NombreCurso: String(f.Curso || f.Idioma || f.Taller || '').trim(),
          ColorFondo: f.ColorFondo || f.colorFondo || null,
          ColorOcupada: f.ColorOcupada || f.colorOcupada || null,
          ColorDisponible: f.ColorDisponible || f.colorDisponible || null,
          ColorBloqueFondo: f.ColorBloqueFondo || f.colorBloqueFondo || null,
          ColorBloqueTexto: f.ColorBloqueTexto || f.colorBloqueTexto || null
        }));
        if (!controller.signal.aborted) setHorarios(datos);
      } catch (e) {
        if (!controller.signal.aborted) setError(e.message || 'Error al cargar los datos de cupos.');
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, []);
  return { horarios, cargando, error };
};
