
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Clock } from 'lucide-react';
import { horarioRepository } from '../repositories/horarioRepository';
import { adminRepository } from '../repositories/adminRepository';

const formularioInicial = {
  id: null,
  laboratorio_id: '',
  tipo: 'FRANJA_ATENCION',
  dia_semana: 'LUNES_A_VIERNES',
  fecha_especifica: '',
  hora_inicio: '07:00',
  hora_fin: '09:00',
  motivo: ''
};

const dias = [
  ['LUNES_A_VIERNES', 'Lunes a viernes'],
  ['LUNES', 'Lunes'],
  ['MARTES', 'Martes'],
  ['MIERCOLES', 'Miércoles'],
  ['JUEVES', 'Jueves'],
  ['VIERNES', 'Viernes'],
  ['SABADO', 'Sábado'],
  ['DOMINGO', 'Domingo']
];

export default function GestionHorarios() {

  const [horarios, setHorarios] = useState([]);
  const [laboratorios, setLaboratorios] = useState([]);
  const [form, setForm] = useState(formularioInicial);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('');

  // Cargar información desde la base de datos
  useEffect(() => {
    async function cargarDatos() {
      try {
        const [h, l] = await Promise.all([
          horarioRepository.getHorariosConLab(),
          adminRepository.getLaboratorios()
        ]);

        setHorarios(h);
        setLaboratorios(l);

        setForm(prev => ({
          ...prev,
          laboratorio_id: l[0]?.id || ''
        }));

      } catch (err) {
        setError(err.message);
      }
    }

    cargarDatos();
  }, []);

  // Actualizar lista de horarios
  const recargarHorarios = async () => {
    const datos = await horarioRepository.getHorariosConLab();
    setHorarios(datos);
  };

  // Limpiar formulario
  const limpiarFormulario = () => {
    setForm({
      ...formularioInicial,
      laboratorio_id: laboratorios[0]?.id || ''
    });

    setError('');
  };

  // Guardar horario o bloqueo
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await horarioRepository.saveHorario(form);
      await recargarHorarios();
      limpiarFormulario();

    } catch (err) {
      setError(err.message);
    }
  };

  // Editar registro
  const handleEdit = (horario) => {
    setForm({
      ...horario,
      dia_semana: horario.dia_semana || 'LUNES',
      fecha_especifica: horario.fecha_especifica || ''
    });

    setError('');
  };

  // Eliminar registro
  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este horario o bloqueo?')) {
      return;
    }

    try {
      await horarioRepository.deleteHorario(id);
      await recargarHorarios();

      if (form.id === id) {
        limpiarFormulario();
      }

    } catch (err) {
      setError(err.message);
    }
  };

  // Filtrar por laboratorio
  const horariosFiltrados = horarios.filter(h =>
    !filtro || h.laboratorio_id === Number(filtro)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* FORMULARIO */}
      <form
        onSubmit={handleSave}
        className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-3 h-fit"
      >

        <h2 className="font-bold text-slate-800 flex items-center gap-2">
          <Plus size={18} />
          {form.id ? 'Editar horario' : 'Nuevo horario'}
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Laboratorio */}
        <label className="block text-sm font-medium">
          Laboratorio
        </label>

        <select
          required
          value={form.laboratorio_id}
          onChange={e => setForm({
            ...form,
            laboratorio_id: e.target.value
          })}
          className="w-full p-2 border rounded-lg text-sm"
        >
          <option value="">Seleccionar laboratorio</option>

          {laboratorios.map(lab => (
            <option key={lab.id} value={lab.id}>
              {lab.nombre}
            </option>
          ))}
        </select>

        {/* Tipo */}
        <label className="block text-sm font-medium">
          Tipo de horario
        </label>

        <select
          value={form.tipo}
          onChange={e => setForm({
            ...form,
            tipo: e.target.value,
            fecha_especifica: ''
          })}
          className="w-full p-2 border rounded-lg text-sm"
        >
          <option value="FRANJA_ATENCION">
            Franja de atención
          </option>

          <option value="BLOQUEO">
            Bloqueo
          </option>
        </select>

        {/* Fecha específica para bloqueos */}
        {form.tipo === 'BLOQUEO' && (
          <div>
            <label className="block text-sm font-medium mb-1">
              Fecha específica (opcional)
            </label>

            <input
              type="date"
              value={form.fecha_especifica}
              onChange={e => setForm({
                ...form,
                fecha_especifica: e.target.value
              })}
              className="w-full p-2 border rounded-lg text-sm"
            />

            <p className="text-xs text-slate-500 mt-1">
              Deja vacío para crear un bloqueo semanal.
            </p>
          </div>
        )}

        {/* Día de la semana */}
        {!form.fecha_especifica && (
          <div>
            <label className="block text-sm font-medium mb-1">
              Día de la semana
            </label>

            <select
              value={form.dia_semana}
              onChange={e => setForm({
                ...form,
                dia_semana: e.target.value
              })}
              className="w-full p-2 border rounded-lg text-sm"
            >
              {dias.map(([valor, nombre]) => (
                <option key={valor} value={valor}>
                  {nombre}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Horas */}
        <div className="grid grid-cols-2 gap-3">

          <div>
            <label className="block text-sm font-medium mb-1">
              Hora de inicio
            </label>

            <input
              type="time"
              required
              value={form.hora_inicio}
              onChange={e => setForm({
                ...form,
                hora_inicio: e.target.value
              })}
              className="w-full p-2 border rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Hora de fin
            </label>

            <input
              type="time"
              required
              value={form.hora_fin}
              onChange={e => setForm({
                ...form,
                hora_fin: e.target.value
              })}
              className="w-full p-2 border rounded-lg text-sm"
            />
          </div>

        </div>

        {/* Motivo */}
        <label className="block text-sm font-medium">
          Motivo o descripción
        </label>

        <textarea
          required={form.tipo === 'BLOQUEO'}
          value={form.motivo}
          onChange={e => setForm({
            ...form,
            motivo: e.target.value
          })}
          placeholder="Ej. Mantenimiento preventivo"
          className="w-full p-2 border rounded-lg text-sm"
          rows={3}
        />

        <button
          type="submit"
          className="w-full bg-slate-900 hover:bg-slate-800 text-white p-2 rounded-lg font-medium text-sm"
        >
          {form.id ? 'Actualizar horario' : 'Guardar horario'}
        </button>

        {form.id && (
          <button
            type="button"
            onClick={limpiarFormulario}
            className="w-full border p-2 rounded-lg text-sm"
          >
            Cancelar edición
          </button>
        )}

      </form>

      {/* LISTADO DE HORARIOS */}
      <section className="lg:col-span-2 space-y-4">

        <div className="flex flex-wrap justify-between items-center gap-3">

          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <Clock size={20} />
            Horarios y bloqueos ({horariosFiltrados.length})
          </h2>

          <select
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
            className="p-2 border rounded-lg text-sm bg-white"
          >
            <option value="">Todos los laboratorios</option>

            {laboratorios.map(lab => (
              <option key={lab.id} value={lab.id}>
                {lab.nombre}
              </option>
            ))}
          </select>

        </div>

        {horariosFiltrados.length === 0 && (
          <p className="text-slate-500 text-sm">
            No existen horarios registrados.
          </p>
        )}

        {horariosFiltrados.map(h => (

          <article
            key={h.id}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"
          >

            <div className="flex justify-between items-start gap-3">

              <div>

                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  h.tipo === 'BLOQUEO'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {h.tipo === 'BLOQUEO'
                    ? 'BLOQUEO'
                    : 'FRANJA DE ATENCIÓN'}
                </span>

                <h3 className="font-bold text-slate-800 mt-2">
                  {h.laboratorio_nombre}
                </h3>

                <p className="text-sm text-slate-600 mt-1">
                  {h.fecha_especifica ||
                    dias.find(d => d[0] === h.dia_semana)?.[1] ||
                    h.dia_semana}
                </p>

                <p className="text-sm font-medium mt-1">
                  {h.hora_inicio} - {h.hora_fin}
                </p>

                <p className="text-sm text-slate-500 mt-1">
                  {h.motivo || 'Sin descripción'}
                </p>

              </div>

              <div className="flex gap-2">

                <button
                  type="button"
                  onClick={() => handleEdit(h)}
                  className="p-2 bg-blue-50 text-blue-600 rounded-lg"
                  title="Editar"
                  aria-label="Editar horario"
                >
                  <Edit2 size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(h.id)}
                  className="p-2 bg-red-50 text-red-600 rounded-lg"
                  title="Eliminar"
                  aria-label="Eliminar horario"
                >
                  <Trash2 size={16} />
                </button>

              </div>

            </div>

          </article>

        ))}

      </section>

    </div>
  );
}
