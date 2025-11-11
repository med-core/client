import React, { useState, useCallback, useRef } from 'react';
import { toast, Toaster } from 'react-hot-toast';

const API_UPLOAD_URL = 'http://localhost:3000/api/users/upload-users';

const BulkUserUploader = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState<'idle' | 'ready' | 'uploading' | 'success' | 'error'>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (selectedFile) => {
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      setStatus('ready');
      setResult(null);
      setProgress(0);
      toast.success(`Archivo listo: ${selectedFile.name}`);
    } else {
      setFile(null);
      setStatus('error');
      toast.error('Por favor, selecciona un archivo CSV válido');
    }
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files.length) handleFileChange(files[0]);
  }, []);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleUpload = async () => {
    if (!file) return;

    setIsLoading(true);
    setStatus('uploading');
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Debes estar autenticado');
        setStatus('error');
        return;
      }

      const response = await axios.post(API_UPLOAD_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
        onUploadProgress: (e) => {
          if (e.total) {
            const percent = Math.round((e.loaded * 100) / e.total);
            setProgress(percent);
          }
        },
      });

      setResult(response.data);
      setStatus('success');
      toast.success(`¡Éxito! ${response.data.insertados || 0} usuarios creados`);
    } catch (error) {
      const msg = error.response?.data?.message || 'Error en el servidor';
      toast.error(msg);
      setStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusMessage = () => {
    if (status === 'ready' && file) {
      return <p className="mt-4 text-[#56B1BF] font-semibold">Listo: {file.name} ({(file.size / 1024).toFixed(1)} KB)</p>;
    }
    if (status === 'uploading') {
      return <p className="mt-4 text-[#E0E0E0] font-semibold">Subiendo... {progress}%</p>;
    }
    if (status === 'success' && result) {
      const { insertados = 0, duplicados = 0, errores = 0 } = result;
      if (duplicados > 0 || errores > 0) {
        return (
          <p className="mt-4 text-yellow-400 font-bold">
            Completado con advertencias: {insertados} creados, {duplicados} duplicados, {errores} errores
          </p>
        );
      }
      return <p className="mt-4 text-[#56B1BF] font-bold">¡Éxito total! {insertados} usuarios creados</p>;
    }
    if (status === 'error') {
      return <p className="mt-4 text-red-500 font-bold">Error: revisa el formato del CSV</p>;
    }
    return null;
  };

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000, style: { background: '#1E1E1E', color: '#E0E0E0' } }} />
      
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-xl bg-[#1E1E1E] p-10 rounded-2xl shadow-2xl border border-[#383535]">

          <div className="text-center mb-8">
            <i className="fas fa-cloud-arrow-up text-5xl text-[#56B1BF] mb-4"></i>
            <h1 className="text-3xl font-extrabold text-[#E0E0E0]">Carga Masiva de Usuarios</h1>
            <p className="text-[#A8A8A8] mt-2">Solo administradores • Formato CSV obligatorio</p>
          </div>

          <div
            className={`p-10 border-4 border-dashed rounded-2xl transition-all cursor-pointer ${
              status === 'ready' ? 'border-[#56B1BF] bg-[#1E1E1E]/30' : 'border-[#383535]'
            } hover:border-[#56B1BF]`}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-center">
              <i className="fas fa-file-csv text-6xl text-[#56B1BF] mb-4 opacity-90"></i>
              <p className="text-xl font-bold text-[#E0E0E0]">
                {file ? 'Archivo seleccionado' : 'Arrastra tu CSV aquí'}
              </p>
              <p className="text-[#A8A8A8] mt-2">
                {file ? 'Haz clic para cambiar' : 'o haz clic para seleccionar desde tu PC'}
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </div>

          {getStatusMessage()}

          {status === 'uploading' && (
            <div className="mt-6">
              <div className="w-full bg-[#383535] rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2E86AB] to-[#56B1BF] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={isLoading || status !== 'ready'}
            className="mt-8 w-full bg-[#2E86AB] hover:bg-[#56B1BF] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-lg py-4 rounded-xl transition-all flex items-center justify-center gap-3"
          >
            {isLoading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                PROCESANDO...
              </>
            ) : (
              <>
                <i className="fas fa-cloud-arrow-up"></i>
                SUBIR Y PROCESAR
              </>
            )}
          </button>

          <div className="mt-8 text-center text-xs text-[#A8A8A8] border-t border-[#383535] pt-6">
            <p>Columnas requeridas:</p>
            <code className="text-[#56B1BF] font-mono text-xs">
              email,fullname,role,current_password,documentNumber,phone,date_of_birth,status
            </code>
            <p className="mt-2">Opcionales: department, specialization, license_number, gender, address, shift</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default BulkUserUploader;