
import { SillaIcon } from './SillaIcon';
import { leerCapacidad } from '../utils/filtrosCupos';

export const FilaHorario = ({ dato, temaColores }) => {
  const capacidad = leerCapacidad(dato);
  const sillasOcupadas = Array.from({ length: capacidad?.ocupados ?? 0 });
  const sillasDisponibles = Array.from({ length: capacidad?.disponibles ?? 0 });

  return (
    <div className="fila-horario">
      <div className="info-grupo">
   
        <div className="bloque-letra" style={{ backgroundColor: temaColores.bloqueFondo, color: temaColores.bloqueTexto }}>
          {dato.Grupo}
        </div>
        <div className="texto-horario">{dato['Días y Horas']}</div>
      </div>
      
      <div className="contenedor-sillas">
        {!capacidad && <span className="texto-horario">Disponibilidad por confirmar.</span>}
        {sillasOcupadas.map((_, index) => (
          <SillaIcon 
            key={`ocupada-${index}`} 
            estado="ocupada" 
            colorOcupada={temaColores.ocupada} 
          />
        ))}
        {sillasDisponibles.map((_, index) => (
          <SillaIcon 
            key={`disponible-${index}`} 
            estado="disponible" 
            colorDisponible={temaColores.disponible} 
          />
        ))}
      </div>
    </div>
  );
};