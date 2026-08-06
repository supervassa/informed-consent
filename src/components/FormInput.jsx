import React, { useRef } from 'react';
import SignaturePad from 'react-signature-canvas';
import { collection, addDoc, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export default function FormInput({ data, setFormData }) {
    const sigPad = useRef({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...data, [name]: value });
    };

    const handleSimpan = async () => {
        // Validasi input form dan tanda tangan
        if (sigPad.current.isEmpty()) {
            alert("Harap berikan tanda tangan terlebih dahulu.");
            return;
        }
        if (!data.tanggalPelaksanaan) {
            alert("Harap isi tanggal pelaksanaan!");
            return;
        }

        // Ambil gambar tanda tangan
        const canvasTtd = sigPad.current.getCanvas();
        const ttdImage = canvasTtd.toDataURL('image/png');
        setFormData({ ...data, ttdBase64: ttdImage });

        // --- 1. LOGIKA PENGECEKAN NAMA SUBJEK ---
        const mappingSubjek = {
            'bella': 'subjek1',
            'ferdilla': 'subjek2',
            'virda': 'subjek3',
            'widia': 'subjek4',
            'munifah': 'subjek5',
            'juris': 'subjek6',
            'riski': 'subjek7',
            'fikra': 'subjek8',
            'revi': 'subjek9',
            'adam': 'subjek10'
        };

        let kodeSubjek = 'Umum';
        let namaPanggilanTerapkan = '';
        const namaInputKecil = (data.nama || '').toLowerCase();

        for (const [panggilan, kode] of Object.entries(mappingSubjek)) {
            if (namaInputKecil.includes(panggilan)) {
                kodeSubjek = kode;
                namaPanggilanTerapkan = panggilan;
                break;
            }
        }

        // --- 2. PEMBATASAN EKSKLUSIF (HANYA SUBJEK 1 - 10) ---
        if (kodeSubjek === 'Umum') {
            alert("Maaf, nama Anda tidak terdaftar sebagai subjek penelitian yang sah.");
            return; // Menghentikan proses agar data tidak tersimpan dan PDF tidak terunduh
        }

        // Penamaan file dinamis sesuai permintaan
        const namaFilePdf = `${kodeSubjek}_${namaPanggilanTerapkan}_informed_consent.pdf`;

        try {
            const tanggalObj = new Date(data.tanggalPelaksanaan);

            const dataPersetujuan = {
                nama: data.nama,
                jenisKelamin: data.jenisKelamin,
                noHp: data.noHp,
                tanggal_pengujian: tanggalObj,
                tanggal_ttd: tanggalObj,
                ttdUrl: ttdImage,
                kode_subjek: kodeSubjek
            };

            // --- 3. CEK APAKAH DATA SUDAH ADA DI FIRESTORE BERDASARKAN KODE SUBJEK ---
            const q = query(collection(db, "informed_consents"), where("kode_subjek", "==", kodeSubjek));
            const querySnapshot = await getDocs(q);
            let currentDocId = "";

            // --- 4. LOGIKA UPDATE ATAU ADD ---
            if (!querySnapshot.empty) {
                // Jika sudah ada -> Lakukan UPDATE (menimpa data lama agar tidak duplikat)
                const existingDoc = querySnapshot.docs[0];
                currentDocId = existingDoc.id;

                const docRef = doc(db, "informed_consents", currentDocId);
                await updateDoc(docRef, dataPersetujuan);

                alert(`Data LAMA berhasil diperbarui (Update)\nID: ${currentDocId}\nKode: ${kodeSubjek.toUpperCase()}\n\nMemproses unduhan PDF...`);
            } else {
                // Jika belum ada -> Lakukan ADD (buat dokumen baru)
                const docRef = await addDoc(collection(db, "informed_consents"), dataPersetujuan);
                currentDocId = docRef.id;

                alert(`Data BARU berhasil disimpan\nID: ${currentDocId}\nKode: ${kodeSubjek.toUpperCase()}\n\nMemproses unduhan PDF...`);
            }

            // --- 5. PROSES UNDUH PDF ---
            const element = document.getElementById('pdf-content');

            const pdfCanvas = await html2canvas(element, { scale: 2 });
            const imgData = pdfCanvas.toDataURL('image/png');

            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (pdfCanvas.height * pdfWidth) / pdfCanvas.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(namaFilePdf);

        } catch (e) {
            console.error("Error memproses dokumen: ", e);
            alert("Terjadi kesalahan: " + e.message);
        }
    };

    return (
        <div className="max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Form Subjek Penelitian</h2>

            {/* Input Nama */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input
                    type="text" name="nama" placeholder="Masukkan nama..."
                    value={data.nama} onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
            </div>

            {/* Dropdown Jenis Kelamin */}
            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin</label>
                <select
                    name="jenisKelamin"
                    value={data.jenisKelamin}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
                >
                    <option value="" disabled>-- Pilih Jenis Kelamin --</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                </select>
            </div>

            {/* Input No HP */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Telepon</label>
                <input
                    type="tel" name="noHp" placeholder="081234567890"
                    value={data.noHp} onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
            </div>

            {/* Input Tanggal Pelaksanaan dengan Batasan Max */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Pelaksanaan (dan TTD)</label>
                <input
                    type="date" name="tanggalPelaksanaan"
                    value={data.tanggalPelaksanaan} onChange={handleChange}
                    max="2026-07-25"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-gray-700"
                />
            </div>

            {/* Canvas Tanda Tangan */}
            <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-1 flex justify-between items-end">
                    <span>Tanda Tangan Digital</span>
                    <button
                        type="button"
                        onClick={() => {
                            sigPad.current.clear();
                            setFormData({...data, ttdBase64: null});
                        }}
                        className="text-xs text-red-500 hover:text-red-700 font-medium"
                    >
                        Hapus TTD
                    </button>
                </label>

                <div className="flex justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 overflow-hidden">
                    <SignaturePad
                        penColor="black"
                        canvasProps={{width: 500, height: 200, className: 'sigCanvas cursor-crosshair'}}
                        ref={sigPad}
                        onEnd={() => {
                            if (!sigPad.current.isEmpty()) {
                                const ttdImage = sigPad.current.getCanvas().toDataURL('image/png');
                                setFormData({...data, ttdBase64: ttdImage});
                            }
                        }}
                    />
                </div>
            </div>

            <button
                type="button"
                onClick={handleSimpan}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg shadow-md transition-colors duration-200"
            >
                Simpan dan Unduh PDF
            </button>
        </div>
    );
}
