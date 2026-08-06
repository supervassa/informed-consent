import React, { useRef, useEffect } from 'react';

export default function PdfPreview({ data }) {
    const lembarPersetujuanRef = useRef(null);
    const containerRef = useRef(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (containerRef.current && lembarPersetujuanRef.current) {
                // 2. Gunakan scrollTo murni pada kotak container, bukan scrollIntoView
                // Ini mencegah layar utama HP ikut tertarik ke bawah
                containerRef.current.scrollTo({
                    top: lembarPersetujuanRef.current.offsetTop - 16, // dikurangi 16px agar ada jarak sedikit di atas
                    behavior: 'smooth'
                });
            }
        }, 300);

        return () => clearTimeout(timer);
    }, []);

    const formatTanggal = (tanggalString) => {
        if (!tanggalString) return '.......................';
        const dateObj = new Date(tanggalString);
        return dateObj.toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    };

    const tanggalTampil = formatTanggal(data.tanggalPelaksanaan);

    return (
        /* 1. PEMBUNGKUS LUAR (PDF Viewer): Memiliki tinggi tetap dan bisa di-scroll (horizontal & vertikal) */
        <div
            ref={containerRef}
            className="relative w-full h-[550px] md:h-[800px] overflow-auto bg-gray-200 rounded-lg border-2 border-gray-300 p-4 shadow-inner"
        >

            {/* 2. AREA KONTEN PDF: Gunakan min-w-max agar tepi dokumen tidak terpotong saat diunduh html2canvas */}
            <div id="pdf-content" className="flex flex-col gap-10 items-center w-full pb-10 mx-auto">

                {/* ================= HALAMAN 1 & 2 DIGABUNG: IDENTITAS & PENJELASAN ================= */}
                <div
                    className="bg-white w-full max-w-2xl min-h-[842px] p-6 md:p-12 shadow-2xl rounded-sm text-sm text-gray-800 leading-relaxed text-justify">

                    {/* --- BAGIAN A: IDENTITAS --- */}
                    <h3 className="text-lg font-bold text-center mb-6">LAMPIRAN</h3>
                    <h3 className="text-lg font-bold text-center mb-10 leading-relaxed">
                        LEMBAR PENJELASAN PENELITIAN DAN LEMBAR PERSETUJUAN SETELAH PENJELASAN<br/>
                        ( INFORMED CONSENT )
                    </h3>

                    <p className="font-bold mb-4">A. IDENTITAS PENELITIAN</p>
                    <table className="w-full text-gray-700 mb-10 text-sm">
                        <tbody>
                        <tr>
                            <td className="w-32 align-top py-1">Judul Penelitian</td>
                            <td className="w-4 align-top">:</td>
                            <td className="text-justify font-semibold">Pengembangan Sistem Pengenalan Wajah Berbasis
                                Vision Transformer dan One-Shot Learning yang Robust untuk Deployment pada Edge
                                Device
                            </td>
                        </tr>
                        <tr>
                            <td className="align-top py-1">Peneliti</td>
                            <td className="align-top">:</td>
                            <td>Juris Vassa Ivandro</td>
                        </tr>
                        <tr>
                            <td className="align-top py-1">NIM</td>
                            <td className="align-top">:</td>
                            <td>241920201009</td>
                        </tr>
                        <tr>
                            <td className="align-top py-1">Program Studi</td>
                            <td className="align-top">:</td>
                            <td>S2 Teknik Elektro, Universitas Jember</td>
                        </tr>
                        <tr>
                            <td className="align-top py-1">Kontak Peneliti</td>
                            <td className="align-top">:</td>
                            <td>6285198147457</td>
                        </tr>
                        </tbody>
                    </table>

                    {/* --- BAGIAN B: PENJELASAN (Langsung menyambung di bawahnya) --- */}
                    <p className="font-bold mb-4">B. PENJELASAN PENELITIAN KEPADA SUBJEK</p>
                    <p className="mb-2">Yth. Bapak/Ibu/Saudara/i calon subjek penelitian,</p>
                    <p className="mb-4">
                        Dengan hormat, saya yang bertanda tangan di bawah ini bermaksud memohon kesediaan
                        Bapak/Ibu/Saudara/i untuk berpartisipasi sebagai subjek dalam penelitian tesis dengan judul
                        sebagaimana tercantum pada bagian A. Penelitian ini bertujuan menguji kinerja sistem
                        pengenalan
                        wajah berbasis Vision Transformer secara real-time pada perangkat edge (NVIDIA Jetson Nano
                        4GB)
                        menggunakan kamera USB webcam.
                    </p>
                    <p className="mb-2">Partisipasi Bapak/Ibu/Saudara/i dalam penelitian ini meliputi:</p>
                    <ol className="list-decimal pl-5 mb-4 space-y-1">
                        <li>Pengambilan satu citra wajah referensi (process enrollment) menggunakan kamera webcam.
                        </li>
                        <li>Beberapa kali percobaan verifikasi wajah secara real-time di depan kamera yang sama,
                            dengan
                            sistem membandingkan citra wajah yang diambil terhadap galeri identitas terdaftar.
                        </li>
                    </ol>
                    <p className="mb-4">
                        Data yang dikumpulkan berupa citra wajah dan skor kemiripan (similarity score) hasil
                        komputasi
                        model, yang digunakan semata-mata untuk keperluan analisis akademik pada tesis ini.
                        Partisipasi
                        dalam penelitian ini tidak melibatkan risiko fisik apa pun.
                    </p>
                    <p className="mb-2">Pertimbangan utama yang diperhatikan peneliti adalah kerahasiaan data
                        biometrik
                        Bapak/Ibu/Saudara/i, yang dijaga melalui langkah-langkah berikut:</p>
                    <ol className="list-decimal pl-5 mb-4 space-y-1">
                        <li>Identitas subjek pada naskah tesis, gambar, tabel, maupun publikasi hasil penelitian
                            dalam
                            bentuk apa pun disamarkan menggunakan kode ("Subjek 1", "Subjek 2", dan seterusnya),
                            tidak
                            menggunakan nama asli.
                        </li>
                        <li>Citra wajah yang diambil hanya digunakan untuk keperluan pengujian teknis (galeri
                            pengenalan) dan tidak akan dipublikasikan dalam bentuk apa pun pada naskah tesis maupun
                            publikasi turunannya.
                        </li>
                        <li>Data disimpan pada perangkat penyimpanan milik peneliti dengan akses terbatas, dan akan
                            dihapus paling lambat 6 (enam) bulan setelah tesis dinyatakan lulus sidang, kecuali
                            diperlukan lebih lanjut untuk keperluan verifikasi akademik oleh institusi.
                        </li>
                    </ol>
                    <p className="mb-4">Partisipasi bersifat sukarela. Subjek berhak menolak berpartisipasi atau
                        mengundurkan diri kapan pun tanpa konsekuensi apa pun.</p>
                    <p>Apabila terdapat pertanyaan lebih lanjut mengenai penelitian ini, Bapak/Ibu/Saudara/i dapat
                        menghubungi peneliti melalui kontak yang tercantum pada bagian A.</p>
                </div>

                {/* ================= HALAMAN 3 (Sekarang menjadi Halaman 2): FORM PERSETUJUAN ================= */}
                <div
                    ref={lembarPersetujuanRef}
                    className="bg-white w-full max-w-2xl min-h-[842px] p-6 md:p-12 shadow-2xl rounded-sm"
                >
                    <h3 className="text-xl font-bold text-center mb-8 text-gray-800 leading-relaxed">
                        LEMBAR PERSETUJUAN SETELAH PENJELASAN<br/>
                        (INFORMED CONSENT)
                    </h3>

                    <p className="text-gray-700 mb-4">Saya yang bertanda tangan di bawah ini:</p>

                    <table className="w-full mb-6 text-gray-700">
                        <tbody>
                        <tr>
                            <td className="w-40 py-1">Nama</td>
                            <td className="w-4">:</td>
                            <td className="font-semibold">{data.nama || '_______________________'}</td>
                        </tr>
                        <tr>
                            <td className="py-1">Jenis Kelamin</td>
                            <td>:</td>
                            <td className="font-semibold">{data.jenisKelamin || '_______________________'}</td>
                        </tr>
                        <tr>
                            <td className="py-1">No. HP</td>
                            <td>:</td>
                            <td className="font-semibold">{data.noHp || '_______________________'}</td>
                        </tr>
                        </tbody>
                    </table>

                    <p className="text-gray-700 leading-relaxed text-justify mb-4">
                        Menyatakan bahwa saya telah membaca dan/atau mendapatkan penjelasan lisan
                        mengenai tujuan, prosedur, serta hak saya sebagai subjek dalam penelitian tesis
                        sebagaimana dijelaskan pada bagian B lampiran ini.
                    </p>

                    <p className="text-gray-700 leading-relaxed text-justify mb-4">
                        Sehubungan dengan partisipasi saya dalam pengujian yang telah dilaksanakan pada
                        tanggal <strong>{tanggalTampil}</strong>, dengan ini saya menyatakan bahwa:
                    </p>

                    <ol className="list-decimal pl-5 mb-8 text-gray-700 space-y-2 text-justify">
                        <li>Partisipasi saya bersifat sukarela tanpa paksaan dari pihak mana pun.</li>
                        <li>Saya memahami bahwa data citra wajah dan skor verifikasi saya digunakan untuk keperluan
                            akademik
                            penelitian tesis ini, dan identitas saya akan disamarkan (dianonimkan) pada laporan
                            maupun
                            publikasi hasil penelitian.
                        </li>
                        <li>Saya memahami bahwa saya dapat meminta penghapusan data saya kapan pun dengan
                            menghubungi
                            peneliti.
                        </li>
                        <li>Saya memberikan persetujuan atas dasar penjelasan tersebut di atas, dan menyatakan tidak
                            berkeberatan atas partisipasi saya yang telah berlangsung.
                        </li>
                    </ol>

                    {/* Kontainer luar menggunakan justify-end agar posisinya terdorong ke sebelah kanan halaman */}
                    <div className="mt-16 flex justify-end text-gray-800">

                        {/* Kontainer dalam memiliki lebar tetap (w-64) dan mengatur SEMUA isinya agar rata tengah (items-center) */}
                        <div className="flex flex-col items-center w-64">

                            <p className="mb-1 text-center">Jember, {tanggalTampil}</p>
                            <p className="mb-4 text-center">Subjek Penelitian,</p>

                            {/* Area Tanda Tangan */}
                            <div className="h-24 w-full flex justify-center items-center mb-2">
                                {data.ttdBase64 ? (
                                    <img src={data.ttdBase64} alt="Tanda Tangan" className="h-full object-contain"/>
                                ) : (
                                    <div className="h-full w-full"></div>
                                )}
                            </div>

                            {/* Teks Nama */}
                            <p className="text-center w-full">
                                ( {data.nama ? (
                                // Jika data.nama ada isinya, cetak tebal (bold)
                                <span className="font-semibold">{data.nama}</span>
                            ) : (
                                // Jika data.nama kosong, tampilkan placeholder dengan huruf miring (italic) dan normal (tidak bold)
                                <span className="italic font-normal text-gray-500">Nama Subjek Penelitian</span>
                            )} )
                            </p>

                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
}
