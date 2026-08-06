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
        // Di dalam App.jsx
        <div className="flex flex-col lg:flex-row gap-8 w-full min-h-screen p-4 md:p-8 bg-gray-100">
            {/* Sisi Kiri / Atas: Form */}
            <div className="w-full lg:w-1/2">
                <FormInput data={formData} setFormData={setFormData} />
            </div>

            {/* Sisi Kanan / Bawah: Preview PDF */}
            <div className="w-full lg:w-1/2">
                <PdfPreview data={formData} />
            </div>
        </div>
    );
}

export default App;
