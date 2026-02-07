
import React, { useState, useEffect } from 'react';
import { Book, Bluetooth, Smartphone, Terminal, Settings, PlayCircle, Moon, Sun, Save, RefreshCw, ToggleLeft, Hash, AlertTriangle, CheckCircle2, XCircle, MapPin, SearchX, HelpCircle, Command, Clock, Copy, Radio, Zap, Info } from 'lucide-react';

export const ArduinoDocs: React.FC = () => {
  const [currentTimeCmd, setCurrentTimeCmd] = useState('');
  const [displayTime, setDisplayTime] = useState('');
  const [copiedTime, setCopiedTime] = useState(false);

  useEffect(() => {
    const updateTimeCmd = () => {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const hh = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        const ss = String(now.getSeconds()).padStart(2, '0');
        
        setCurrentTimeCmd(`SETTIME:${yyyy}${mm}${dd}${hh}${min}`);
        setDisplayTime(`${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`);
    };
    
    updateTimeCmd();
    const interval = setInterval(updateTimeCmd, 1000); // Actualizar cada segundo
    return () => clearInterval(interval);
  }, []);

  const handleCopyTime = () => {
    navigator.clipboard.writeText(currentTimeCmd);
    setCopiedTime(true);
    setTimeout(() => setCopiedTime(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      
      {/* ALERTA VERSION */}
      <section className="bg-indigo-50 p-6 rounded-2xl border border-indigo-200 shadow-md">
         <div className="flex items-start gap-4">
             <div className="bg-indigo-100 p-3 rounded-full text-indigo-600">
                <Zap size={32} />
             </div>
             <div>
                <h3 className="text-xl font-bold text-indigo-900 mb-2">¡FIRMWARE ACTUALIZADO V5.1!</h3>
                <p className="text-indigo-800 text-sm leading-relaxed mb-3">
                    Hemos restaurado la información detallada. Ahora el comando <code className="bg-white px-1 rounded font-bold">STATUS</code> te muestra toda la configuración técnica (MaxK, Bias, Offsets, etc.) y el Monitor Serie (USB) muestra también los Kelvin y Brillo actuales.
                </p>
                <div className="bg-white p-3 rounded border border-indigo-100 text-sm">
                    <strong>Recuerda:</strong> El Bluetooth sigue teniendo la mejora de "buffer inteligente" para asegurar que los comandos siempre llegan.
                </div>
             </div>
         </div>
      </section>

      {/* Introducción */}
      <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-3xl font-bold text-slate-900 mb-4 flex items-center gap-3">
          <Smartphone className="text-indigo-600" size={32} />
          Guía Maestra: Control por App
        </h2>
        <p className="text-slate-600 leading-relaxed">
          Para controlar tu Ventana Circadiana necesitas una app de "Terminal Serial". Recomendamos encarecidamente <strong>"Serial Bluetooth Terminal"</strong> (Android) por ser la más estable y configurable.
        </p>
      </section>

      {/* NOTA SOBRE NIVELES DE BRILLO */}
      <section className="bg-blue-50 p-6 rounded-2xl border border-blue-200 shadow-md">
        <div className="flex items-start gap-4">
            <div className="bg-blue-100 p-3 rounded-full text-blue-600">
                <Info size={24} />
            </div>
            <div>
                <h3 className="text-lg font-bold text-blue-900 mb-2">Nota Importante: Niveles de Brillo</h3>
                <p className="text-sm text-blue-800 leading-relaxed mb-2">
                    Cuando cambias el nivel de brillo con el comando <strong>B</strong> o <strong>+/-</strong>, los porcentajes (100%, 75%, 50%) se calculan <strong>sobre tu configuración de MAXBRI</strong>, no sobre el total del LED.
                </p>
                <ul className="bg-white/60 p-3 rounded text-xs font-mono text-blue-900 space-y-1 border border-blue-100">
                    <li>• Si MAXBRI = 100 y pones Nivel 50% → La luz sale al 50%.</li>
                    <li>• Si MAXBRI = 80 y pones Nivel 100% → La luz sale al 80% (Tu límite).</li>
                    <li>• Si MAXBRI = 80 y pones Nivel 50%  → La luz sale al 40% (La mitad de tu límite).</li>
                </ul>
            </div>
        </div>
      </section>

      {/* HERRAMIENTA RÁPIDA DE HORA */}
      <section className="bg-amber-50 p-6 rounded-2xl border border-amber-200 shadow-md">
        <div className="flex items-start gap-4">
             <div className="bg-amber-100 p-3 rounded-full text-amber-600">
                <Clock size={24} />
             </div>
             <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                    <h3 className="text-lg font-bold text-amber-900">¿Hora incorrecta en el Arduino?</h3>
                    <div className="bg-white/80 border border-amber-200 text-amber-700 px-3 py-1 rounded-full text-xs font-mono font-bold shadow-sm">
                        TU HORA: {displayTime}
                    </div>
                </div>
                
                <p className="text-sm text-amber-800 mb-4 leading-relaxed">
                    Si el comando <code className="font-bold">STATUS</code> muestra una fecha incorrecta, copia este comando generado con tu hora actual y envíalo para sincronizar.
                </p>
                
                <div className="flex items-center gap-2 max-w-md">
                    <div className="flex-1 bg-white border border-amber-300 rounded px-3 py-2 font-mono text-sm text-slate-700 shadow-inner">
                        {currentTimeCmd}
                    </div>
                    <button 
                        onClick={handleCopyTime}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-colors shadow-sm active:transform active:scale-95"
                    >
                        {copiedTime ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                        {copiedTime ? 'COPIADO' : 'COPIAR'}
                    </button>
                </div>
                <p className="text-[10px] text-amber-600 mt-2 italic">
                    *Formato comando: SETTIME:AAAAMMDDHHMM
                </p>
             </div>
        </div>
      </section>
      
      {/* CHEATSHEET DE COMANDOS */}
      <section className="bg-slate-900 text-slate-200 p-8 rounded-2xl shadow-xl overflow-hidden relative">
         <div className="absolute top-0 right-0 p-4 opacity-10">
            <Terminal size={120} />
         </div>
         <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
            <Command className="text-green-400" />
            Lista de Comandos (Copiar y Pegar)
         </h3>
         
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
            
            {/* Columna 1: Uso Diario */}
            <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700 pb-2">Control Diario</h4>
                 <div className="space-y-2">
                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded hover:bg-slate-700 transition-colors border border-green-500/30">
                        <code className="font-mono text-green-400 font-bold">PING</code>
                        <span className="text-xs text-green-200">Test conexión (Responde PONG)</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded hover:bg-slate-700 transition-colors">
                        <code className="font-mono text-green-400 font-bold">STATUS</code>
                        <span className="text-xs text-slate-400">Ver configuración actual</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded hover:bg-slate-700 transition-colors">
                        <code className="font-mono text-green-400 font-bold">D</code>
                        <span className="text-xs text-slate-400">Activar/Desactivar Demo</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded hover:bg-slate-700 transition-colors">
                        <code className="font-mono text-green-400 font-bold">N</code>
                        <span className="text-xs text-slate-400">Modo Noche (Forzar apagado)</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded hover:bg-slate-700 transition-colors">
                        <code className="font-mono text-green-400 font-bold">B</code>
                        <span className="text-xs text-slate-400">Ciclar Brillo (100% / 75% / 50%)</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded hover:bg-slate-700 transition-colors">
                        <code className="font-mono text-green-400 font-bold">SAVE</code>
                        <span className="text-xs text-yellow-400">¡Guardar cambios en memoria!</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-800 p-3 rounded hover:bg-slate-700 transition-colors">
                        <code className="font-mono text-green-400 font-bold">RESET</code>
                        <span className="text-xs text-red-400">Reiniciar Arduino</span>
                    </div>
                </div>
            </div>

            {/* Columna 2: Configuración Técnica */}
            <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700 pb-2">Configuración Avanzada</h4>
                <div className="bg-slate-800/50 p-4 rounded text-xs text-slate-400 italic mb-2 border border-slate-700">
                    Sustituye <strong>X</strong> por el valor numérico.<br/>
                    Ejemplo: <span className="font-mono text-white">LAT:40.5</span>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs font-mono">
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1 pt-2">
                        <span className="text-cyan-400 font-bold">TZ:X</span>
                        <span className="text-slate-500">Huso Horario (1, 2, -5...)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-cyan-400">LAT:X</span>
                        <span className="text-slate-500">Latitud (ej: 40.4)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-cyan-400">LNG:X</span>
                        <span className="text-slate-500">Longitud (ej: -3.7)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-cyan-400">MAXBRI:X</span>
                        <span className="text-slate-500">Brillo Máx (0-100)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-cyan-400">NIGHTBRI:X</span>
                        <span className="text-slate-500">Brillo Noche (0-20)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-cyan-400">MINK:X</span>
                        <span className="text-slate-500">K Mín (ej: 2700)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-cyan-400">MAXK:X</span>
                        <span className="text-slate-500">K Máx (ej: 6500)</span>
                    </div>
                    
                    {/* Nuevos V4.5/V4.8 */}
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1 pt-2">
                        <span className="text-fuchsia-400">KSTART:X</span>
                        <span className="text-slate-500">K Trigger (ej: -4.0)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-fuchsia-400">KFULL:X</span>
                        <span className="text-slate-500">K Max (ej: 20.0)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-fuchsia-400">WARMBIAS:X</span>
                        <span className="text-slate-500">Bias (ej: 0.25)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-fuchsia-400">BRISTART:X</span>
                        <span className="text-slate-500">Bri Trigger (ej: -6.0)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-fuchsia-400">BRIFULL:X</span>
                        <span className="text-slate-500">Bri Max (ej: 45.0)</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1 pt-2">
                        <span className="text-orange-400">SUNRISE:X</span>
                        <span className="text-slate-500">Offset (min, ej: -15)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 border-b border-slate-800 pb-1">
                        <span className="text-orange-400">SUNSET:X</span>
                        <span className="text-slate-500">Offset (min, ej: 60)</span>
                    </div>
                </div>
            </div>

         </div>
      </section>
      
    </div>
  );
};
