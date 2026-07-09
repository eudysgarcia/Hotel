// src/pages/Login.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { doc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase/config';
import { Shield, ArrowLeft, KeyRound, User, Briefcase } from 'lucide-react';

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('recepcion');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [time, setTime] = useState(new Date());
  const { login } = useAuth();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isRegistering) {
      // Registro de Empleado
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Crear el perfil del empleado en Firestore
        await setDoc(doc(db, 'users', user.uid), {
          name: name,
          email: email,
          role: role,
          createdAt: new Date()
        });

        // El usuario inicia sesión automáticamente tras registrarse
      } catch (err) {
        if (err.code === 'auth/email-already-in-use') {
          setError('El correo electrónico ya está registrado.');
        } else {
          setError('Error al registrar el empleado.');
        }
      } finally {
        setLoading(false);
      }
    } else {
      // Inicio de Sesión
      try {
        await login(email, password);
      } catch (err) {
        setError('Credenciales incorrectas o rol no asignado.');
      } finally {
        setLoading(false);
      }
    }
  };

  const timeString = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const dateString = time.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div 
      className="w-screen h-screen relative flex flex-col justify-center items-center bg-cover bg-center transition-all duration-700 select-none overflow-hidden" 
      style={{ 
        backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.5)), url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1920&auto=format&fit=crop')",
      }}
      onClick={() => !showForm && setShowForm(true)}
    >
      {/* Pantalla de Bloqueo (Reloj) */}
      <div 
        className={`absolute top-20 flex flex-col items-center text-center transition-all duration-700 ease-in-out ${
          showForm ? 'opacity-0 scale-90 translate-y-[-100px] pointer-events-none' : 'opacity-100 scale-100 translate-y-0'
        }`}
      >
        <span className="text-8xl font-light text-white tracking-wide drop-shadow-lg">
          {timeString}
        </span>
        <span className="text-xl font-medium text-white/90 capitalize mt-2 drop-shadow-md">
          {dateString}
        </span>
      </div>

      {!showForm && (
        <div className="absolute bottom-16 animate-bounce text-white/70 text-sm font-light select-none cursor-pointer">
          Haz clic en cualquier lugar para acceder
        </div>
      )}

      {/* Formulario de Login / Registro (Glassmorphism) */}
      <div 
        className={`w-[400px] glass-panel p-8 rounded-2xl shadow-2xl transition-all duration-500 ease-in-out relative ${
          showForm ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-16 scale-95 pointer-events-none'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón de volver al reloj */}
        <button 
          className="absolute top-5 left-5 text-white/60 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition-all cursor-pointer"
          onClick={() => {
            setShowForm(false);
            setIsRegistering(false);
            setError('');
          }}
        >
          <ArrowLeft size={16} />
        </button>

        {/* Header del Formulario */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-full bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400 mb-3 shadow-[0_0_15px_rgba(14,165,233,0.2)]">
            <Shield size={28} />
          </div>
          <h2 className="text-lg font-semibold text-white tracking-wide">
            {isRegistering ? 'Registrar Nuevo Empleado' : 'Portal del Empleado'}
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            {isRegistering ? 'Crea una cuenta asignándole un rol' : 'Inicia sesión para ingresar a tu escritorio'}
          </p>
        </div>

        {error && (
          <div className="text-red-400 text-xs mb-4 bg-red-950/40 border border-red-500/30 py-2 px-3 rounded-lg flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Nombre (Solo visible en Registro) */}
          {isRegistering && (
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-300">Nombre del Empleado</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                  <User size={15} />
                </span>
                <input 
                  type="text" 
                  className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white font-sans text-xs focus:outline-none focus:bg-black/60 focus:border-sky-500 transition-all duration-200" 
                  placeholder="Nombre completo"
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  required 
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-neutral-300">Correo Electrónico</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <User size={15} />
              </span>
              <input 
                type="email" 
                className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white font-sans text-xs focus:outline-none focus:bg-black/60 focus:border-sky-500 transition-all duration-200" 
                placeholder="ejemplo@hotel.com"
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required 
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-neutral-300">Contraseña</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                <KeyRound size={15} />
              </span>
              <input 
                type="password" 
                className="w-full pl-9 pr-3 py-2 bg-black/40 border border-white/10 rounded-lg text-white font-sans text-xs focus:outline-none focus:bg-black/60 focus:border-sky-500 transition-all duration-200" 
                placeholder="••••••••"
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
          </div>

          {/* Selección de Rol (Solo visible en Registro) */}
          {isRegistering && (
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-neutral-300">Rol Funcional</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                  <Briefcase size={15} />
                </span>
                <select 
                  className="w-full pl-9 pr-3 py-2 bg-black/60 border border-white/10 rounded-lg text-white font-sans text-xs focus:outline-none focus:border-sky-500 transition-all duration-200" 
                  value={role} 
                  onChange={e => setRole(e.target.value)}
                >
                  <option value="gerente" className="bg-neutral-900">Gerente (Acceso Total)</option>
                  <option value="recepcion" className="bg-neutral-900">Recepción</option>
                  <option value="reservaciones" className="bg-neutral-900">Reservaciones</option>
                  <option value="restaurante" className="bg-neutral-900">Restaurante</option>
                  <option value="operativo" className="bg-neutral-900">Personal Operativo (Limpieza / Nevera)</option>
                </select>
              </div>
            </div>
          )}

          {/* Botón de Envío */}
          <button 
            type="submit" 
            className="w-full py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 border border-white/10 rounded-lg text-white font-semibold text-xs cursor-pointer shadow-lg hover:shadow-sky-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all duration-150" 
            disabled={loading}
          >
            {loading ? 'Procesando...' : isRegistering ? 'Crear Cuenta de Empleado' : 'Acceder al Escritorio'}
          </button>
        </form>

        {/* Toggle para cambiar entre Login y Registro */}
        <div className="mt-5 text-center text-xs text-neutral-400">
          {isRegistering ? (
            <span>
              ¿Ya tienes cuenta?{' '}
              <button 
                className="text-sky-400 font-bold hover:underline cursor-pointer bg-transparent border-none"
                onClick={() => { setIsRegistering(false); setError(''); }}
              >
                Inicia sesión aquí
              </button>
            </span>
          ) : (
            <span>
              ¿Nuevo empleado?{' '}
              <button 
                className="text-sky-400 font-bold hover:underline cursor-pointer bg-transparent border-none"
                onClick={() => { setIsRegistering(true); setError(''); }}
              >
                Regístrate aquí
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}