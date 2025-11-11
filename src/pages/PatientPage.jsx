import React, { useState, useEffect } from "react";

// === SIMULACIÓN DE DEPENDENCIAS Y DATOS ===
// En un entorno real, usarías date-fns (format, es) y axios.
// Aquí se simulan las funciones y datos para que el archivo sea autónomo.
const format = (date, formatStr) => {
    // Simulación simple de formato (en la vida real se usaría date-fns)
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

    if (formatStr.includes('h:mm')) {
        return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    }
    if (formatStr.includes('MMMM')) {
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
    }
    return date.toLocaleDateString('es-ES', options);
};

// Datos Mock para simular la respuesta de la API
const API_URL = "http://localhost:3000";
const token = "SIMULATED_TOKEN_VALID"; // Simulación de token

const MOCK_PATIENT = { id: 1, fullname: "Laura García", email: "laura@medcore.com" };
const MOCK_APPOINTMENTS = [
    { id: 1, doctor: { fullname: "Dr. Carlos Ruiz" }, date: new Date(Date.now() + 86400000).toISOString(), notes: "Consulta de seguimiento (online)", duration: 60 },
    { id: 2, doctor: { fullname: "Dra. Ana Pérez" }, date: new Date(Date.now() + 3 * 86400000).toISOString(), notes: "Revisión anual (presencial)", duration: 30 },
];
const MOCK_DIAGNOSTICS = [
    { id: 101, title: "Análisis de Lípidos", diagnosisDate: new Date().toISOString(), documents: [{ filepath: "/files/lipidos.pdf" }] },
    { id: 102, title: "Resonancia Magnética", diagnosisDate: new Date(Date.now() - 5 * 86400000).toISOString(), documents: [{ filepath: "/files/rm.pdf" }] },
];
const MOCK_PROFILE = {
    bloodType: "A+",
    allergies: ["Pénicilina"],
    chronicDiseases: ["Hipertensión"],
    emergencyContact: "Juan López (555) 123-4567"
};

// === COMPONENTES ===
const Card = ({ title, children, className = "" }) => (
  <div className={`bg-[#121212] p-6 rounded-xl shadow-lg border border-[#383535] ${className}`}>
    {title && <h2 className="text-xl font-bold text-[#E0E0E0] mb-4 border-b border-[#383535] pb-2">{title}</h2>}
    {children}
  </div>
);

const AppointmentRow = ({ doctor, fecha, hora, motivo, tipo, onClick, isPrimary }) => {
  const icon = tipo === "Online" ? "fa-video" : "fa-user-md";
  const borderColor = isPrimary ? "border-[#2E86AB]" : "border-[#383535]";

  return (
    <li className={`p-4 bg-[#1E1E1E] rounded-lg flex items-center justify-between border-l-4 ${borderColor} cursor-pointer hover:bg-[#2A2A2A] transition-all`}>
      <div className="flex items-center space-x-4">
        <i className={`fas ${icon} text-2xl text-[#56B1BF]`}></i>
        <div>
          <div className="font-bold text-[#E0E0E0]">{doctor}</div>
          <div className="text-sm text-[#A8A8A8]">{fecha} • {hora}</div>
          {motivo && <div className="text-sm text-[#A8A8A8]">{motivo}</div>}
        </div>
      </div>
      {/* Usando window.alert() según el código original */}
      <button onClick={onClick} className="text-[#56B1BF] hover:text-[#2E86AB] font-medium text-sm flex items-center">
        Ver detalles <i className="fas fa-chevron-right ml-2 text-xs"></i>
      </button>
    </li>
  );
};

const HealthStat = ({
  title,
  value,
  valueColor = "text-[#E0E0E0]",
}) => (
  <div className="p-4 rounded-lg bg-[#383535] h-full flex flex-col justify-between">
    <h3 className="font-bold text-[#E0E0E0] mb-1">{title}</h3>
    <div className={`text-xl font-extrabold ${valueColor}`}>{value}</div>
  </div>
);

// === SIDEBAR ===
const Sidebar = ({ activeSection, setActiveSection }) => {
  const items = [
    { name: "Panel Principal", icon: "fa-tachometer-alt" },
    { name: "Mis Citas", icon: "fa-calendar-alt" },
    { name: "Historia Clínica", icon: "fa-notes-medical" },
    { name: "Resultados", icon: "fa-flask" },
    { name: "Mensajes", icon: "fa-envelope-open-text" },
    { name: "Mi Perfil", icon: "fa-user-circle" },
  ];

  return (
    <aside className="bg-[#121212] w-64 p-6 shadow-md flex flex-col h-screen sticky top-0">
      <div className="text-2xl font-bold text-[#56B1BF] mb-8">MedCore</div>
      <nav>
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.name}>
              <button
                onClick={() => setActiveSection(item.name)}
                className={`w-full text-left flex items-center space-x-3 p-3 rounded-lg transition-all ${
                  activeSection === item.name
                    ? "text-[#E0E0E0] bg-[#383535]"
                    : "text-[#A8A8A8] hover:bg-[#383535]/50 hover:text-[#56B1BF]"
                }`}
              >
                <i className={`fas ${item.icon} ${activeSection === item.name ? "text-[#56B1BF]" : ""}`}></i>
                <span>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto pt-6 border-t border-[#383535]">
        <button
          onClick={() => {
            // Simulamos el cierre de sesión
            alert("Cerrando sesión y simulando redirección a /login");
            // localStorage.removeItem("token");
            // window.location.href = "/login";
          }}
          className="w-full text-left text-[#A8A8A8] hover:text-[#56B1BF] flex items-center space-x-3 p-3 rounded-lg hover:bg-[#383535]/50"
        >
          <i className="fas fa-sign-out-alt"></i>
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};

// === DASHBOARD PRINCIPAL ===
const DashboardContent = ({
  patient,
  appointments,
  diagnostics,
  profile,
}) => {
  // El original tenía nextAppointment, pero no se usaba. Se mantiene la lógica de slice.
  const lastDiagnostics = diagnostics.slice(0, 2);
  const currentDate = new Date(); // Para simular la fecha actual

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#E0E0E0]">
          Bienvenido, <span className="text-[#56B1BF]">{patient.fullname}</span>
        </h1>
        <div className="text-sm text-[#A8A8A8]">
          {/* Simulación del formato: Jueves, 12 de Diciembre */}
          {currentDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </header>

      {/* Próximas citas */}
      <section className="mb-8">
        <Card title="Próximas Citas">
          {appointments.length === 0 ? (
            <p className="text-[#A8A8A8] text-center py-8">No tienes citas programadas</p>
          ) : (
            <ul className="space-y-4">
              {appointments.map((cita, i) => (
                <AppointmentRow
                  key={cita.id}
                  doctor={cita.doctor.fullname}
                  fecha={format(new Date(cita.date), "d 'de' MMMM")}
                  hora={format(new Date(cita.date), "h:mm a")}
                  motivo={cita.notes || "Consulta general"}
                  // 30 min = Presencial (según tu lógica original), 60 min = Online
                  tipo={cita.duration === 30 ? "Presencial" : "Online"}
                  // Usando alert() según tu código original
                  onClick={() => alert(`Abrir detalles de cita ${cita.id} con ${cita.doctor.fullname}`)}
                  isPrimary={i === 0}
                />
              ))}
            </ul>
          )}
        </Card>
      </section>

      {/* Últimos resultados */}
      <section className="mb-8">
        <Card title="Últimos Resultados">
          {lastDiagnostics.length === 0 ? (
            <p className="text-[#A8A8A8] text-center py-8">No hay resultados recientes</p>
          ) : (
            <ul className="space-y-4">
              {lastDiagnostics.map((diag) => (
                <li
                  key={diag.id}
                  className="p-4 bg-[#1E1E1E] rounded-lg flex items-center justify-between border-l-4 border-[#383535] cursor-pointer hover:bg-[#2A2A2A] transition-all"
                  // Simulación de window.open
                  onClick={() => alert(`Simulando apertura de: ${API_URL}${diag.documents[0]?.filepath}`)}
                >
                  <div className="flex items-center space-x-4">
                    <i className="fas fa-file-medical-alt text-2xl text-[#56B1BF]"></i>
                    <div>
                      <div className="font-bold text-[#E0E0E0]">{diag.title}</div>
                      <div className="text-sm text-[#A8A8A8]">
                        {format(new Date(diag.diagnosisDate), "d 'de' MMMM")}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      {/* Resumen de salud */}
      <section>
        <Card title="Resumen de Salud">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <HealthStat title="Grupo Sanguíneo" value={profile?.bloodType || "No registrado"} />
            <HealthStat title="Alergias" value={profile?.allergies.length ? profile.allergies.join(", ") : "Ninguna"} />
            <HealthStat title="Enfermedades Crónicas" value={profile?.chronicDiseases.length ? profile.chronicDiseases.join(", ") : "Ninguna"} />
            <HealthStat title="Contacto de Emergencia" value={profile?.emergencyContact || "No registrado"} valueColor="text-[#2E86AB]" />
          </div>
        </Card>
      </section>
    </div>
  );
};

// === PÁGINA PRINCIPAL ===
const PatientDashboard = () => {
  const [activeSection, setActiveSection] = useState("Panel Principal");
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [diagnostics, setDiagnostics] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        try {
            // Simular un retraso de API (reemplazando Promise.all y axios)
            await new Promise(resolve => setTimeout(resolve, 1500)); 

            if (token) {
                // Simulación de carga de datos exitosa
                setPatient(MOCK_PATIENT);
                setAppointments(MOCK_APPOINTMENTS);
                setDiagnostics(MOCK_DIAGNOSTICS);
                setProfile(MOCK_PROFILE);
            } else {
                // Simulación de error 401/falta de token
                // window.location.href = "/login";
                console.log("Token no encontrado. Redirigiendo a login simulado.");
            }
        } catch (err) {
            console.error("Error simulado cargando dashboard:", err);
            // Lógica de manejo de errores simulada
        } finally {
            setLoading(false);
        }
    };

    fetchData();
  }, []); // Dependencia vacía para ejecutar solo al montar

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1E1E1E] flex items-center justify-center">
        <i className="fas fa-spinner fa-spin text-6xl text-[#56B1BF]"></i>
      </div>
    );
  }

  if (!patient) return null;

  return (
    <div className="min-h-screen flex bg-[#1E1E1E] font-sans">
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
      <main className="flex-1 overflow-y-auto">
        {activeSection === "Panel Principal" && (
          <DashboardContent
            patient={patient}
            appointments={appointments}
            diagnostics={diagnostics}
            profile={profile}
          />
        )}
        {activeSection !== "Panel Principal" && (
          <div className="flex-1 p-8 text-center flex items-center justify-center">
            <p className="text-xl text-[#A8A8A8]">
              Sección <span className="text-[#E0E0E0] font-bold">{activeSection}</span> en desarrollo
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default PatientDashboard;