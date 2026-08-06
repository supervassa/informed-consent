import React, { useRef } from 'react';
import SignaturePad from 'react-signature-canvas';
import {
    collection,
    addDoc,
    query,
    where,
    getDocs,
    updateDoc,
    doc,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
    Document,
    Page,
    View,
    Text,
    Image,
    Font,
    StyleSheet,
    pdf,
} from '@react-pdf/renderer';

// ---------------------------------------------------------------------------
// Konstanta
// ---------------------------------------------------------------------------

// Matikan hyphenation (react-pdf, secara default, memotong kata panjang
// dengan tanda hubung di akhir baris). Kita ingin wrap mengikuti batas kata
// utuh saja, seperti Word — dipanggil sekali saat modul dimuat.
Font.registerHyphenationCallback((word) => [word]);

// Subjek penelitian yang sah beserta kode anonimnya untuk lampiran/publikasi.
// Pencocokan pada resolveSubjectCode bersifat "contains" dan tidak case-sensitive.
const SUBJECT_CODE_MAP = {
    bella: 'subjek1',
    ferdilla: 'subjek2',
    virda: 'subjek3',
    widia: 'subjek4',
    munifah: 'subjek5',
    juris: 'subjek6',
    riski: 'subjek7',
    fikra: 'subjek8',
    revi: 'subjek9',
    adam: 'subjek10',
};

const FALLBACK_PLACEHOLDER = '_______________________';

// ---------------------------------------------------------------------------
// Helper murni (tidak menyentuh DOM/Firestore)
// ---------------------------------------------------------------------------

function formatTanggal(tanggalString) {
    if (!tanggalString) {
        return '.......................';
    }

    const dateObj = new Date(tanggalString);

    if (Number.isNaN(dateObj.getTime())) {
        return '.......................';
    }

    return dateObj.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

/**
 * Mencocokkan nama input terhadap daftar subjek penelitian terdaftar.
 * Mengembalikan { kodeSubjek, namaPanggilan }, atau null jika tidak ada yang cocok.
 */
function resolveSubjectCode(namaInput) {
    const namaInputKecil = (namaInput || '').toLowerCase();

    for (const [panggilan, kode] of Object.entries(SUBJECT_CODE_MAP)) {
        if (namaInputKecil.includes(panggilan)) {
            return { kodeSubjek: kode, namaPanggilan: panggilan };
        }
    }

    return null;
}

function buildFileName(kodeSubjek, namaPanggilan) {
    return `${kodeSubjek}_${namaPanggilan}_informed_consent.pdf`;
}

// ---------------------------------------------------------------------------
// Firestore
// ---------------------------------------------------------------------------

/**
 * Menyimpan atau memperbarui data persetujuan berdasarkan kode_subjek.
 * Mengembalikan { docId, isNew } agar caller bisa menampilkan pesan yang sesuai.
 */
async function saveConsentRecord(dataPersetujuan, kodeSubjek) {
    const q = query(
        collection(db, 'informed_consents'),
        where('kode_subjek', '==', kodeSubjek)
    );

    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        const existingDoc = querySnapshot.docs[0];
        const docRef = doc(db, 'informed_consents', existingDoc.id);
        await updateDoc(docRef, dataPersetujuan);
        return { docId: existingDoc.id, isNew: false };
    }

    const docRef = await addDoc(collection(db, 'informed_consents'), dataPersetujuan);
    return { docId: docRef.id, isNew: true };
}

// ---------------------------------------------------------------------------
// Dokumen PDF (react-pdf) — teks vektor asli, dipaginasi otomatis oleh
// react-pdf sendiri (tidak pernah membelah baris/kalimat di tengah, tidak
// seperti pendekatan screenshot+potong-piksel sebelumnya). Ukuran tetap A4.
// ---------------------------------------------------------------------------

const PAGE_MARGIN_Y = 52.5; // pt (~70px @96dpi)
const PAGE_MARGIN_X = 60; // pt (~80px @96dpi)
const BASE_FONT_SIZE = 12; // pt (~16px @96dpi, setara ukuran umum dokumen Word)

const styles = StyleSheet.create({
    page: {
        paddingTop: PAGE_MARGIN_Y,
        paddingBottom: PAGE_MARGIN_Y,
        paddingLeft: PAGE_MARGIN_X,
        paddingRight: PAGE_MARGIN_X,
        fontFamily: 'Times-Roman',
        fontSize: BASE_FONT_SIZE,
        lineHeight: 1.5,
        color: '#111827',
    },
    title: {
        textAlign: 'center',
        fontFamily: 'Times-Bold',
        fontSize: BASE_FONT_SIZE,
        lineHeight: 1.3,
        marginBottom: 16,
    },
    bold: {
        fontFamily: 'Times-Bold',
    },
    paragraph: {
        marginBottom: 6,
        textAlign: 'justify',
    },
    fieldRow: {
        flexDirection: 'row',
        marginBottom: 2,
    },
    fieldLabel: {
        width: 110,
    },
    fieldColon: {
        width: 10,
    },
    fieldValue: {
        flex: 1,
    },
    listItem: {
        flexDirection: 'row',
        marginBottom: 5,
    },
    listNumber: {
        width: 18,
    },
    listText: {
        flex: 1,
        textAlign: 'justify',
    },
    signatureRow: {
        marginTop: 40,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    signatureBox: {
        width: 200,
        textAlign: 'center',
    },
    signatureCenteredText: {
        textAlign: 'center',
    },
    signatureSlot: {
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 2,
    },
    signatureImage: {
        maxHeight: 55,
        maxWidth: 180,
        objectFit: 'contain',
    },
});

function Field({ label, value, bold }) {
    return (
        <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <Text style={styles.fieldColon}>:</Text>
            <Text style={[styles.fieldValue, bold ? styles.bold : null]}>
                {value}
            </Text>
        </View>
    );
}

function ListItem({ number, children }) {
    return (
        <View style={styles.listItem} wrap={false}>
            <Text style={styles.listNumber}>{number}.</Text>
            <Text style={styles.listText}>{children}</Text>
        </View>
    );
}

function ConsentDocument({ nama, jenisKelamin, noHp, tanggalTampil, ttdBase64 }) {
    const namaTampil = nama || FALLBACK_PLACEHOLDER;
    const jenisKelaminTampil = jenisKelamin || FALLBACK_PLACEHOLDER;
    const noHpTampil = noHp || FALLBACK_PLACEHOLDER;

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <Text style={[styles.title, { marginBottom: 4 }]}>LAMPIRAN</Text>
                <Text style={styles.title}>
                    LEMBAR PENJELASAN PENELITIAN DAN LEMBAR PERSETUJUAN SETELAH
                    PENJELASAN (INFORMED CONSENT)
                </Text>

                <Text style={[styles.bold, styles.paragraph]}>
                    A. IDENTITAS PENELITIAN
                </Text>

                <Field
                    label="Judul Penelitian"
                    bold
                    value="Pengembangan Sistem Pengenalan Wajah Berbasis Vision Transformer dan One-Shot Learning yang Robust untuk Deployment pada Edge Device"
                />
                <Field label="Peneliti" value="Juris Vassa Ivandro" />
                <Field label="NIM" value="241920201009" />
                <Field label="Program Studi" value="S2 Teknik Elektro, Universitas Jember" />
                <Field label="Kontak Peneliti" value="6285198147457" />

                <Text style={[styles.bold, styles.paragraph, { marginTop: 10 }]}>
                    B. PENJELASAN PENELITIAN KEPADA SUBJEK
                </Text>

                <Text style={styles.paragraph}>
                    Yth. Bapak/Ibu/Saudara/i calon subjek penelitian,
                </Text>

                <Text style={styles.paragraph}>
                    Dengan hormat, saya yang bertanda tangan di bawah ini bermaksud
                    memohon kesediaan Bapak/Ibu/Saudara/i untuk berpartisipasi sebagai
                    subjek dalam penelitian tesis dengan judul sebagaimana tercantum
                    pada bagian A. Penelitian ini bertujuan menguji kinerja sistem
                    pengenalan wajah berbasis Vision Transformer secara real-time pada
                    perangkat edge (NVIDIA Jetson Nano 4GB) menggunakan kamera USB
                    webcam.
                </Text>

                <Text style={styles.paragraph}>
                    Partisipasi Bapak/Ibu/Saudara/i dalam penelitian ini meliputi:
                </Text>

                <ListItem number={1}>
                    Pengambilan satu citra wajah referensi (process enrollment)
                    menggunakan kamera webcam.
                </ListItem>
                <ListItem number={2}>
                    Beberapa kali percobaan verifikasi wajah secara real-time di depan
                    kamera yang sama, dengan sistem membandingkan citra wajah yang
                    diambil terhadap galeri identitas terdaftar.
                </ListItem>

                <Text style={styles.paragraph}>
                    Data yang dikumpulkan berupa citra wajah dan skor kemiripan
                    (similarity score) hasil komputasi model, yang digunakan
                    semata-mata untuk keperluan analisis akademik pada tesis ini.
                    Partisipasi dalam penelitian ini tidak melibatkan risiko fisik apa
                    pun.
                </Text>

                <Text style={styles.paragraph}>
                    Pertimbangan utama yang diperhatikan peneliti adalah kerahasiaan
                    data biometrik Bapak/Ibu/Saudara/i, yang dijaga melalui
                    langkah-langkah berikut:
                </Text>

                <ListItem number={1}>
                    Identitas subjek pada naskah tesis, gambar, tabel, maupun
                    publikasi hasil penelitian dalam bentuk apa pun disamarkan
                    menggunakan kode (&quot;Subjek 1&quot;, &quot;Subjek 2&quot;, dan
                    seterusnya), tidak menggunakan nama asli.
                </ListItem>
                <ListItem number={2}>
                    Citra wajah yang diambil hanya digunakan untuk keperluan
                    pengujian teknis (galeri pengenalan) dan tidak akan
                    dipublikasikan dalam bentuk apa pun pada naskah tesis maupun
                    publikasi turunannya.
                </ListItem>
                <ListItem number={3}>
                    Data disimpan pada perangkat penyimpanan milik peneliti dengan
                    akses terbatas, dan akan dihapus paling lambat 6 (enam) bulan
                    setelah tesis dinyatakan lulus sidang, kecuali diperlukan lebih
                    lanjut untuk keperluan verifikasi akademik oleh institusi.
                </ListItem>
                <ListItem number={4}>
                    Partisipasi bersifat sukarela. Subjek berhak menolak
                    berpartisipasi atau mengundurkan diri kapan pun tanpa konsekuensi
                    apa pun.
                </ListItem>

                <Text style={styles.paragraph}>
                    Apabila terdapat pertanyaan lebih lanjut mengenai penelitian ini,
                    Bapak/Ibu/Saudara/i dapat menghubungi peneliti melalui kontak
                    yang tercantum pada bagian A.
                </Text>

                {/* `break` memaksa bagian persetujuan+tanda tangan selalu mulai di
                    halaman baru, terlepas di mana bagian penjelasan di atas berakhir. */}
                <View break>
                    <Text style={styles.title}>
                        LEMBAR PERSETUJUAN SETELAH PENJELASAN{'\n'}(INFORMED CONSENT)
                    </Text>

                    <Text style={styles.paragraph}>
                        Saya yang bertanda tangan di bawah ini:
                    </Text>

                    <Field label="Nama" bold value={namaTampil} />
                    <Field label="Jenis Kelamin" bold value={jenisKelaminTampil} />
                    <Field label="No. HP" bold value={noHpTampil} />

                    <Text style={[styles.paragraph, { marginTop: 8 }]}>
                        Menyatakan bahwa saya telah membaca dan/atau mendapatkan
                        penjelasan lisan mengenai tujuan, prosedur, serta hak saya
                        sebagai subjek dalam penelitian tesis sebagaimana dijelaskan
                        pada bagian B lampiran ini.
                    </Text>

                    <Text style={styles.paragraph}>
                        Sehubungan dengan partisipasi saya dalam pengujian yang telah
                        dilaksanakan pada tanggal{' '}
                        <Text style={styles.bold}>{tanggalTampil}</Text>, dengan ini
                        saya menyatakan bahwa:
                    </Text>

                    <ListItem number={1}>
                        Partisipasi saya bersifat sukarela tanpa paksaan dari pihak
                        mana pun.
                    </ListItem>
                    <ListItem number={2}>
                        Saya memahami bahwa data citra wajah dan skor verifikasi saya
                        digunakan untuk keperluan akademik penelitian tesis ini, dan
                        identitas saya akan disamarkan (dianonimkan) pada laporan
                        maupun publikasi hasil penelitian.
                    </ListItem>
                    <ListItem number={3}>
                        Saya memahami bahwa saya dapat meminta penghapusan data saya
                        kapan pun dengan menghubungi peneliti.
                    </ListItem>
                    <ListItem number={4}>
                        Saya memberikan persetujuan atas dasar penjelasan tersebut di
                        atas, dan menyatakan tidak berkeberatan atas partisipasi saya
                        yang telah berlangsung.
                    </ListItem>

                    <View style={styles.signatureRow} wrap={false}>
                        <View style={styles.signatureBox}>
                            <Text
                                style={[styles.signatureCenteredText, { marginBottom: 2 }]}
                            >
                                Jember, {tanggalTampil}
                            </Text>
                            <Text
                                style={[styles.signatureCenteredText, { marginBottom: 4 }]}
                            >
                                Subjek Penelitian,
                            </Text>
                            <View style={styles.signatureSlot}>
                                {ttdBase64 ? (
                                    <Image src={ttdBase64} style={styles.signatureImage} />
                                ) : null}
                            </View>
                            <Text style={[styles.bold, styles.signatureCenteredText]}>
                                ( {namaTampil} )
                            </Text>
                        </View>
                    </View>
                </View>
            </Page>
        </Document>
    );
}

/** Membuat blob PDF dari ConsentDocument lalu memicu unduhan file di browser. */
async function downloadConsentPdf(consentProps, fileName) {
    const blob = await pdf(<ConsentDocument {...consentProps} />).toBlob();
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------
// Komponen
// ---------------------------------------------------------------------------

export default function FormInput({ data, setFormData }) {
    const sigPad = useRef({});

    const tanggalTampil = formatTanggal(data.tanggalPelaksanaan);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...data, [name]: value });
    };

    const handleHapusTtd = () => {
        sigPad.current.clear();
        setFormData({ ...data, ttdBase64: null });
    };

    const handleSimpan = async () => {
        if (sigPad.current.isEmpty()) {
            alert('Harap berikan tanda tangan terlebih dahulu.');
            return;
        }

        if (!data.tanggalPelaksanaan) {
            alert('Harap isi tanggal pelaksanaan!');
            return;
        }

        const ttdImage = sigPad.current.getCanvas().toDataURL('image/png');
        setFormData({ ...data, ttdBase64: ttdImage });

        const subjek = resolveSubjectCode(data.nama);

        if (!subjek) {
            alert(
                'Maaf, nama Anda tidak terdaftar sebagai subjek penelitian yang sah.'
            );
            return;
        }

        const { kodeSubjek, namaPanggilan } = subjek;
        const namaFilePdf = buildFileName(kodeSubjek, namaPanggilan);

        try {
            const tanggalObj = new Date(data.tanggalPelaksanaan);

            const dataPersetujuan = {
                nama: data.nama,
                jenisKelamin: data.jenisKelamin,
                noHp: data.noHp,
                tanggal_pengujian: tanggalObj,
                tanggal_ttd: tanggalObj,
                ttdUrl: ttdImage,
                kode_subjek: kodeSubjek,
            };

            const { docId, isNew } = await saveConsentRecord(
                dataPersetujuan,
                kodeSubjek
            );

            alert(
                isNew
                    ? `Data berhasil disimpan\nID: ${docId}\nKode: ${kodeSubjek.toUpperCase()}\n\nMemproses unduhan PDF...`
                    : `Data berhasil diperbarui (Update)\nID: ${docId}\nKode: ${kodeSubjek.toUpperCase()}\n\nMemproses unduhan PDF...`
            );

            await downloadConsentPdf(
                {
                    nama: data.nama,
                    jenisKelamin: data.jenisKelamin,
                    noHp: data.noHp,
                    tanggalTampil,
                    ttdBase64: ttdImage,
                },
                namaFilePdf
            );
        } catch (e) {
            console.error('Error memproses dokumen: ', e);
            alert('Terjadi kesalahan: ' + e.message);
        }
    };

    return (
        <div className="max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Form Subjek Penelitian
            </h2>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nama Lengkap
                </label>
                <input
                    type="text"
                    name="nama"
                    placeholder="Masukkan nama..."
                    value={data.nama}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Jenis Kelamin
                </label>
                <select
                    name="jenisKelamin"
                    value={data.jenisKelamin}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
                >
                    <option value="" disabled>
                        -- Pilih Jenis Kelamin --
                    </option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                </select>
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nomor Telepon
                </label>
                <input
                    type="tel"
                    name="noHp"
                    placeholder="081234567890"
                    value={data.noHp}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tanggal Pelaksanaan (dan TTD)
                </label>
                <input
                    type="date"
                    name="tanggalPelaksanaan"
                    value={data.tanggalPelaksanaan}
                    onChange={handleChange}
                    max="2026-07-25"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-gray-700"
                />
            </div>

            <div className="mb-8">
                <label className="block text-sm font-medium text-gray-700 mb-1 flex justify-between items-end">
                    <span>Tanda Tangan Digital</span>
                    <button
                        type="button"
                        onClick={handleHapusTtd}
                        className="text-gray-400 hover:text-red-500 transition-colors duration-200 group flex items-center gap-1.5"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="w-4 h-4 group-hover:-rotate-180 transition-transform duration-300"
                        >
                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                            <path d="M3 3v5h5"/>
                        </svg>
                        <span className="text-xs font-medium">Reset TTD</span>
                    </button>
                </label>

                <div
                    className="flex justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 overflow-hidden">
                    <SignaturePad
                        penColor="black"
                        canvasProps={{
                            width: 340,
                            height: 200,
                            className: 'sigCanvas cursor-crosshair',
                        }}
                        ref={sigPad}
                        onEnd={() => {
                            if (!sigPad.current.isEmpty()) {
                                const ttdImage = sigPad.current
                                    .getCanvas()
                                    .toDataURL('image/png');

                                setFormData({ ...data, ttdBase64: ttdImage });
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
