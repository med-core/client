import React, { useState, useRef, useEffect } from 'react';
// Se asume que Font Awesome está disponible globalmente.

/* * Paleta de colores MedCore:
 * #121212: Fondo Tarjeta
 * #1E1E1E: Fondo Principal
 * #2E86AB: Azul Primario (Botones)
 * #383535: Fondo de Elementos de Input
 * #56B1BF: Azul de Acento (Iconos y Resaltado)
 * #A8A8A8: Texto Secundario
 * #E0E0E0: Texto Principal
 */

const EmailVerification = () => {
    // Estado para almacenar los 6 dígitos del código
    const [code, setCode] = useState(['', '', '', '', '', '']);
    // Referencias a los inputs para facilitar el movimiento de foco
    const inputRefs = useRef([]);
    // Estado para simular la carga y mensajes de error
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    // Email de ejemplo para el mensaje
    const exampleEmail = "paciente.ejemplo@email.com";
    
    // Maneja el cambio de input de dígito
    const handleChange = (e, index) => {
        const value = e.target.value;

        // Limita a un solo carácter numérico
        if (!/^[0-9]$/.test(value) && value !== '') {
            return;
        }

        // Actualizar el estado del código
        const newCode = [...code];
        newCode[index] = value;
        setCode(newCode);
        setError('');
        setSuccess('');

        // Mover el foco al siguiente input automáticamente
        if (value !== '' && index < code.length - 1) {
            inputRefs.current[index + 1].focus();
        }
    };
    
    // Maneja la pulsación de teclas (especialmente Backspace)
    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && code[index] === '' && index > 0) {
            // Mueve el foco al input anterior y borra su valor
            inputRefs.current[index - 1].focus();
            const newCode = [...code];
            newCode[index - 1] = '';
            setCode(newCode);
        }
    };

    // Maneja la acción de envío del código
    const handleSubmit = async (e) => {
        e.preventDefault();
        const fullCode = code.join('');

        if (fullCode.length !== 6 || fullCode.includes('')) {
            setError("Por favor, introduce el código completo de 6 dígitos.");
            return;
        }

        setIsLoading(true);
        setError('');
        setSuccess('');

        // Simulación de llamada API
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Simular éxito si el código es '123456', si no, error
        if (fullCode === '123456') {
            setSuccess("¡Verificación exitosa! Serás redirigido en breve.");
            // Aquí iría la lógica de navegación
        } else {
            setError("Código incorrecto. Por favor, inténtalo de nuevo.");
            setCode(['', '', '', '', '', '']); // Limpiar el código
            inputRefs.current[0].focus(); // Enfocar el primer input
        }

        setIsLoading(false);
    };
    
    // Asegura que el foco esté en el primer input al cargar
    useEffect(() => {
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
    }, []);

    return (
        // Contenedor principal: Fondo oscuro con flexbox centrado
        <div className="min-h-screen bg-[#1E1E1E] flex items-center justify-center p-4">
            
            {/* Tarjeta del formulario: Estilo MedCore oscuro */}
            <div className="bg-[#121212] p-8 sm:p-12 rounded-xl shadow-2xl max-w-md w-full border border-[#383535]">
                
                {/* Logo/Título */}
                <div className="text-center mb-8">
                    <div className="text-4xl font-extrabold text-[#56B1BF] mb-2">
                        MedCore
                    </div>
                    <h1 className="text-2xl font-semibold text-[#E0E0E0]">Verificación de Correo</h1>
                </div>

                {/* Mensaje de Instrucción */}
                <p className="text-[#A8A8A8] text-center mb-6">
                    Hemos enviado un código de 6 dígitos a <span className="text-[#E0E0E0] font-medium">{exampleEmail}</span>.
                    Por favor, revísalo e introdúcelo a continuación.
                </p>

                {/* Formulario de Código */}
                <form onSubmit={handleSubmit}>
                    <div className="flex justify-center space-x-2 sm:space-x-3 mb-6">
                        {code.map((digit, index) => (
                            <input
                                key={index}
                                type="text"
                                maxLength="1"
                                value={digit}
                                onChange={(e) => handleChange(e, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                                ref={el => inputRefs.current[index] = el}
                                className={`
                                    w-10 h-14 sm:w-12 sm:h-16 text-center text-2xl font-bold 
                                    rounded-lg bg-[#383535] text-[#E0E0E0] border-2 border-transparent 
                                    focus:border-[#56B1BF] focus:outline-none transition-all duration-150
                                    caret-transparent
                                `}
                                disabled={isLoading}
                                // Asegurar que solo acepta números en dispositivos móviles
                                inputMode="numeric"
                            />
                        ))}
                    </div>

                    {/* Mensajes de Estado */}
                    {error && (
                        <div className="text-red-400 text-center mb-4 text-sm">
                            <i className="fas fa-exclamation-circle mr-2"></i> {error}
                        </div>
                    )}
                    {success && (
                        <div className="text-green-400 text-center mb-4 text-sm">
                            <i className="fas fa-check-circle mr-2"></i> {success}
                        </div>
                    )}

                    {/* Botón de Verificación */}
                    <button
                        type="submit"
                        className={`
                            w-full py-3 mt-4 rounded-lg text-lg font-semibold 
                            bg-[#2E86AB] text-[#E0E0E0] 
                            hover:bg-[#56B1BF] transition-colors duration-200
                            flex items-center justify-center
                            ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}
                        `}
                        disabled={isLoading || code.includes('')}
                    >
                        {isLoading ? (
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                        ) : (
                            <i className="fas fa-check mr-2"></i>
                        )}
                        {isLoading ? 'Verificando...' : 'Verificar Cuenta'}
                    </button>
                </form>

                {/* Enlaces de ayuda */}
                <div className="text-center mt-6 text-sm space-y-2">
                    <button 
                        className="text-[#56B1BF] hover:text-[#2E86AB] transition-colors duration-200"
                        onClick={() => alert("Simulando reenvío de código...")}
                        disabled={isLoading}
                    >
                        ¿No recibiste el código? Reenviar
                    </button>
                    <p className="text-[#A8A8A8]">
                        ¿Correo incorrecto? <a href="#" className="text-[#56B1BF] hover:text-[#2E86AB] transition-colors duration-200" onClick={() => alert("Simulando cambio de email...")}>Volver al login</a>
                    </p>
                </div>

            </div>
        </div>
    );
};

export default EmailVerification;