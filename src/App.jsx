import React, { useState } from 'react';
import FormInput from './components/FormInput';
import PdfPreview from './components/PdfPreview';

function App() {
    const [formData, setFormData] = useState({
        nama: '',
        jenisKelamin: '',
        noHp: '',
        tanggalPelaksanaan: '',
        ttdBase64: null
    });

    return (
        // Container utama dengan tinggi layar penuh
        <div className="flex h-screen w-full bg-slate-100 font-sans">

            {/* Sisi Kiri: Preview Dokumen (Gelap) */}
            <div className="flex-1 p-8 bg-slate-700 overflow-y-auto flex justify-center items-start">
                <PdfPreview data={formData} />
            </div>

            {/* Sisi Kanan: Form Input (Terang) */}
            <div className="flex-1 p-10 bg-white shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.1)] z-10 overflow-y-auto">
                <FormInput data={formData} setFormData={setFormData} />
            </div>
        </div>
    );
}

export default App;
