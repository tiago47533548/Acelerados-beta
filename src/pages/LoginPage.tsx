import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GoogleAuthProvider, 
  FacebookAuthProvider, 
  signInWithPopup, 
  RecaptchaVerifier, 
  signInWithPhoneNumber,
  ConfirmationResult
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { Chrome, Facebook, Phone, MessageCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPhoneInput, setShowPhoneInput] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [step, setStep] = useState<'methods' | 'phone' | 'code'>('methods');
  
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if already logged in
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        navigate('/app');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    // Cleanup recaptcha container on unmount
    return () => {
      const recaptcha = document.getElementById('recaptcha-container');
      if (recaptcha) recaptcha.innerHTML = '';
    };
  }, []);

  const setupRecaptcha = () => {
    if ((window as any).recaptchaVerifier) return (window as any).recaptchaVerifier;
    
    (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible'
    });
    return (window as any).recaptchaVerifier;
  };

  const handleCreatedProfile = async (user: any) => {
    const path = `usuarios/${user.uid}`;
    try {
      const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
      
      const isAdminEmail = (email: string | null) => {
        if (!email) return false;
        const lowerEmail = email.toLowerCase();
        return lowerEmail === 'admin@acelerados.edu.ar' || lowerEmail === 'tiagorodriguez091@gmail.com';
      };

      if (!userDoc.exists()) {
        await setDoc(doc(db, 'usuarios', user.uid), {
          nombre: user.displayName || user.phoneNumber || 'Docente',
          email: user.email || null,
          rol: isAdminEmail(user.email) ? 'admin' : 'docente',
          activo: true,
          createdAt: serverTimestamp()
        });
      }

      const isUserAdmin = isAdminEmail(user.email);
      navigate(isUserAdmin ? '/admin' : '/app');
    } catch (fsErr) {
      setError(handleFirestoreError(fsErr, 'write', path));
    }
  };

  const handleFirestoreError = (error: unknown, operationType: string, path: string | null) => {
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth.currentUser?.uid,
        email: auth.currentUser?.email,
        emailVerified: auth.currentUser?.emailVerified,
      },
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    return 'Error al acceder a tus datos. Reintentá en unos momentos.';
  };

  const handleFacebookLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new FacebookAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await handleCreatedProfile(result.user);
    } catch (err: any) {
      setError('Error al ingresar con Facebook. Es posible que el correo ya esté en uso o la cuenta no esté configurada.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    
    setLoading(true);
    setError('');
    
    try {
      const verifier = setupRecaptcha();
      
      // Limpiar el número de espacios y guiones
      let cleanNumber = phoneNumber.replace(/\s+/g, '').replace(/-/g, '');
      
      // Lógica de formateo para Argentina (+54)
      // En Argentina, el formato internacional para celulares requiere un '9' después del '54'
      let formattedNumber = cleanNumber;
      if (!cleanNumber.startsWith('+')) {
        if (cleanNumber.startsWith('54')) {
          // Si ya tiene 54 pero le falta el +, se lo ponemos
          formattedNumber = '+' + cleanNumber;
        } else {
          // Si no tiene 54, asumimos Argentina y agregamos +54
          // Si el número empieza con 9, ya tiene el prefijo móvil
          // Si no, lo agregamos (asumiendo que el usuario puso 11... o 011...)
          const body = cleanNumber.startsWith('0') ? cleanNumber.substring(1) : cleanNumber;
          formattedNumber = body.startsWith('9') ? `+54${body}` : `+549${body}`;
        }
      }

      const confirmation = await signInWithPhoneNumber(auth, formattedNumber, verifier);
      setConfirmationResult(confirmation);
      setStep('code');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('El ingreso por teléfono no está habilitado en la consola de Firebase.');
      } else if (err.code === 'auth/invalid-phone-number') {
        setError('El formato del número es inválido. Recordá: +54 9 [Cód. Área] [Número]');
      } else {
        setError('Error al enviar SMS: ' + (err.message || 'Verificá tu conexión o el número.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !verificationCode) return;

    setLoading(true);
    setError('');

    try {
      const result = await confirmationResult.confirm(verificationCode);
      await handleCreatedProfile(result.user);
    } catch (err) {
      setError('Código inválido. Por favor verificá el SMS enviado.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      await handleCreatedProfile(result.user);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        setError('La ventana de Google se cerró antes de completar.');
      } else {
        setError('Error al ingresar con Google. Reintentá en unos momentos.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-fondo flex items-center justify-center p-4 sm:p-6 font-nunito">
      <motion.div 
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-[400px]"
      >
        <div className="text-center mb-8 sm:mb-12 flex flex-col items-center">
          <Logo size="lg" className="mb-6" showText={false} />
          <h1 className="text-2xl sm:text-3xl font-fredoka text-slate-900 mb-2 tracking-tighter">ACELERADOS</h1>
          <p className="text-slate-400 font-bold text-[9px] sm:text-[10px] uppercase tracking-[0.3em] text-center">
            Aliado Pedagógico para la Neurodiversidad
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 p-8 sm:p-10 relative overflow-hidden">
          <div id="recaptcha-container"></div>
          
          <AnimatePresence mode="wait">
            {step === 'methods' && (
              <motion.div 
                key="methods"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <div className="text-center mb-8">
                  <h2 className="text-xl font-baloo text-slate-800 mb-2">¡Bienvenido!</h2>
                  <p className="text-slate-500 text-sm">Elegí tu método de acceso favorito</p>
                </div>

                <button 
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full bg-white border-2 border-slate-100 text-slate-700 font-baloo py-4 rounded-xl font-bold shadow-sm hover:border-rojo hover:text-rojo active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-sm sm:text-base"
                >
                  <Chrome size={20} className="text-rojo" />
                  <span>Google</span>
                </button>

                <button 
                  type="button"
                  onClick={handleFacebookLogin}
                  disabled={loading}
                  className="w-full bg-[#1877F2]/5 border-2 border-[#1877F2]/10 text-[#1877F2] font-baloo py-4 rounded-xl font-bold hover:bg-[#1877F2]/10 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-sm sm:text-base"
                >
                  <Facebook size={20} fill="currentColor" />
                  <span>Facebook</span>
                </button>

                <div className="relative my-6 px-4">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                  <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold"><span className="bg-white px-2 text-slate-300">Otras Opciones</span></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setStep('phone')}
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 hover:border-rojo/30 hover:bg-rojo/5 transition-colors gap-2 group"
                  >
                    <MessageCircle className="text-green-500 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">WhatsApp</span>
                  </button>
                  <button 
                    onClick={() => setStep('phone')}
                    className="flex flex-col items-center justify-center p-4 rounded-xl border border-slate-100 hover:border-rojo/30 hover:bg-rojo/5 transition-colors gap-2 group"
                  >
                    <Phone className="text-slate-400 group-hover:text-rojo group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Teléfono</span>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'phone' && (
              <motion.div 
                key="phone"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <button onClick={() => setStep('methods')} className="mb-6 flex items-center gap-2 text-slate-400 hover:text-rojo transition-colors font-bold text-xs uppercase tracking-widest">
                  <ArrowLeft size={14} /> Volver
                </button>
                <div className="mb-8">
                  <h3 className="text-xl font-baloo text-slate-800 mb-2">Ingresá tu celular</h3>
                  <p className="text-slate-500 text-sm">Te enviaremos un código por SMS para validar tu acceso.</p>
                </div>
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm border-r border-slate-100 pr-3">+54</span>
                    <input 
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="9 11 1234 5678"
                      className="w-full bg-slate-50 border border-slate-100 pl-16 pr-4 py-4 rounded-xl focus:ring-1 focus:ring-rojo outline-none font-nunito"
                      required
                    />
                  </div>
                  <button 
                    disabled={loading || !phoneNumber}
                    className="w-full bg-rojo text-white font-baloo py-4 rounded-xl font-bold shadow-lg shadow-rojo/20 hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? 'Enviando...' : (
                      <>
                        <span>Enviar Código</span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            )}

            {step === 'code' && (
              <motion.div 
                key="code"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <button onClick={() => setStep('phone')} className="mb-6 flex items-center gap-2 text-slate-400 hover:text-rojo transition-colors font-bold text-xs uppercase tracking-widest">
                  <ArrowLeft size={14} /> Reintentar número
                </button>
                <div className="mb-8 text-center">
                  <h3 className="text-xl font-baloo text-slate-800 mb-2">Verificá tu código</h3>
                  <p className="text-slate-500 text-sm">Ingresá los 6 dígitos que te enviamos al <span className="font-bold text-slate-700">{phoneNumber}</span></p>
                </div>
                <form onSubmit={handleCodeSubmit} className="space-y-4">
                  <input 
                    type="text"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full bg-slate-50 border border-slate-100 px-4 py-5 rounded-xl focus:ring-1 focus:ring-rojo outline-none font-fredoka text-3xl tracking-[0.5em] text-center"
                    required
                  />
                  <button 
                    disabled={loading || verificationCode.length < 6}
                    className="w-full bg-slate-900 text-white font-baloo py-4 rounded-xl font-bold shadow-lg hover:bg-slate-800 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Verificando...' : 'Acceder ahora'}
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold text-center border border-red-100"
            >
              {error}
            </motion.div>
          )}

          <div className="mt-12 pt-8 border-t border-slate-50 text-center">
            <p className="text-[10px] text-slate-300 font-nunito leading-relaxed uppercase tracking-widest font-black">
              Seguridad protegida por Google Auth
            </p>
          </div>
        </div>
        
        <div className="mt-8 text-center px-6">
          <p className="text-xs text-slate-400 font-medium leading-relaxed">
            Hecho con ❤️ para docentes argentinos.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
