import { useState } from 'react';
import './App.css';

function App() {
  const [formData, setFormData] = useState({
    nombre: '',
    objetivo: '',
    nivel: '',
    dias: '',
    tiempo: '',
    equipo: '',
  });

  const [rutina, setRutina] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setRutina(null);

    try {
      const response = await fetch('http://localhost:3001/api/rutina', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      console.log('RESPUESTA DEL BACKEND:', data);

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo generar la rutina');
      }

      setRutina(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="hero">
        <h1>GymAI Planner</h1>
        <p>
          Genera una rutina semanal personalizada con ayuda de inteligencia artificial.
        </p>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>
          Tu nombre
          <input
            type="text"
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Escribe tu nombre"
          />
        </label>

        <label>
          Objetivo
          <select
            name="objetivo"
            value={formData.objetivo}
            onChange={handleChange}
          >
            <option value="">Selecciona una opción</option>
            <option value="ganar musculo">Ganar músculo</option>
            <option value="perder grasa">Perder grasa</option>
            <option value="fuerza">Fuerza</option>
            <option value="recomposicion">Recomposición corporal</option>
          </select>
        </label>

        <label>
          Nivel
          <select
            name="nivel"
            value={formData.nivel}
            onChange={handleChange}
          >
            <option value="">Selecciona una opción</option>
            <option value="principiante">Principiante</option>
            <option value="intermedio">Intermedio</option>
            <option value="avanzado">Avanzado</option>
          </select>
        </label>

        <label>
          Días disponibles por semana
          <input
            type="number"
            name="dias"
            value={formData.dias}
            onChange={handleChange}
            placeholder="Ej. 4"
            min="1"
            max="7"
          />
        </label>

        <label>
          Tiempo por sesión
          <input
            type="text"
            name="tiempo"
            value={formData.tiempo}
            onChange={handleChange}
            placeholder="Ej. 60 minutos"
          />
        </label>

        <label>
          Equipo disponible
          <input
            type="text"
            name="equipo"
            value={formData.equipo}
            onChange={handleChange}
            placeholder="Ej. Gym completo"
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? 'Generando rutina...' : 'Generar rutina'}
        </button>
      </form>

      {error && (
        <div className="result-card error-card">
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      )}

      {rutina && Array.isArray(rutina.rutina) && (
  <div className="result-card">
    <h2>Rutina generada</h2>

    <p className="routine-description">
      <strong>Usuario:</strong> {rutina.usuario || 'Sin nombre'}
    </p>

    <p className="routine-description">
      <strong>Objetivo:</strong> {rutina.objetivo || '-'}
    </p>

    <p className="routine-description">
      <strong>Nivel:</strong> {rutina.nivel || '-'}
    </p>

    <p className="routine-description">
      <strong>Frecuencia:</strong> {rutina.frecuencia || '-'}
    </p>

    <p className="routine-description">
      <strong>Tiempo por sesión:</strong> {rutina.tiempo_sesion_minutos || '-'} minutos
    </p>

    <p className="routine-description">
      <strong>Distribución:</strong> {rutina.distribucion || '-'}
    </p>

    <div className="days-grid">
      {rutina.rutina.map((dia, index) => (
        <div className="day-card" key={index}>
          <h3>{dia.dia || `Día ${index + 1}`}</h3>
          <p className="day-focus">{dia.enfoque || 'Sin enfoque'}</p>

          <ul className="exercise-list">
            {Array.isArray(dia.ejercicios) &&
              dia.ejercicios.map((ejercicio, i) => (
                <li key={i} className="exercise-item">
                  <strong>{ejercicio.nombre || 'Ejercicio'}</strong>
                  <span>Series: {ejercicio.series || '-'}</span>
                  <span>Repeticiones: {ejercicio.repeticiones || '-'}</span>
                  <span>Descanso: {ejercicio.descanso || '-'}</span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
)}
    </div>
  );
}

export default App;