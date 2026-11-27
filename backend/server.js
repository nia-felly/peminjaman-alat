const cors = require('cors');
const express = require ('express');
const pool = require ('./db');
const path = require('path');

const app = express();

// Izinkan komunikasi beda port (CORS) - WAJIB diletakkan sebelum routes!
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

const PORT = 3000;

//Mengambil seluruh alat
app.get('/api/alat', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM alat ORDER BY id_alat'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal mengambil seluruh alat:', error.massage);

        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data alat'
        });
    }
});

//Mengambil satu alat berdasarkan ID nya
app.get('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);

if (!Number.isSafeInteger(id) || id <= 0) {
   return res.status(400).json({
   message: 'ID alat harus berupa bilangan bulat positif'
});

}

try {
    const result = await pool.query(
     'SELECT * FROM alat WHERE id_alat = $1',
     [id]

);

     if (result.rows.length === 0) {
       return res.status(404).json({
       message: 'Alat tidak ditemukan'

});

}

     res.status(200).json(result.rows[0]);
     } catch (error) {
       console.error('Gagal mengambil alat:', error.message);

     res.status(500).json({
     message: 'Terjadi kesalahan saat mengambil data alat'
});

}

});

// Menghapus alat 
app.delete('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid'
        });
    }

    try {
        const result = await pool.query(
            'DELETE FROM alat WHERE id_alat = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Alat berhasil dihapus',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menghapus alat:', error.message);
        console.error('Kode error:', error.code);

    if (error.code === '23503' || error.code === '23001') {
    return res.status(409).json({
        message: 'Alat masih digunakan oleh alat'
    });
}

        res.status(500).json({
            message: 'Terjadi kesalahan saat menghapus alat'
        });
    }
});

// Menambahkan alat
app.post('/api/alat', async (req, res) => {
    const { id_alat, id_kategori, nama_alat, kondisi, stok, lokasi } = req.body;

    if (!nama_alat || !nama_alat.trim()) {
        return res.status(400).json({
            message: 'Nama alat tidak valid'
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO alat
            ( id_kategori, nama_alat, kondisi, stok, lokasi )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                id_kategori, 
                nama_alat.trim(), 
                kondisi ? kondisi.trim() : null, 
                stok, 
                lokasi.trim() 
            ]
        );  

        res.status(201).json({
            message: 'Alat berhasil ditambahkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menambahkan alat:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Nama alat sudah tersedia'
            });
        }

        res.status(500).json({
            message: 'Terjadi kesalahan saat menambahkan alat'
        });
    }
});

// Memperbarui alat
// MEMPERBARUI ALAT
app.put('/api/alat/:id', async (req, res) => {
    const id = Number(req.params.id);

    const {
        id_kategori,
        nama_alat,
        kondisi,
        stok,
        lokasi
    } = req.body;

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID alat tidak valid'
        });
    }

    if (
        !nama_alat ||
        !nama_alat.trim() ||
        !id_kategori ||
        !Number.isInteger(Number(stok)) ||
        Number(stok) < 0 ||
        !lokasi ||
        !lokasi.trim()
    ) {
        return res.status(400).json({
            message: 'Data alat tidak lengkap atau tidak valid'
        });
    }

    try {
        const result = await pool.query(`
            UPDATE alat
            SET id_kategori = $1,
                nama_alat = $2,
                kondisi = $3,
                stok = $4,
                lokasi = $5
            WHERE id_alat = $6
            RETURNING *
        `, [
            Number(id_kategori),
            nama_alat.trim(),
            kondisi ? kondisi.trim() : null,
            Number(stok),
            lokasi.trim(),
            id
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Alat tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Alat berhasil diperbarui',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal memperbarui alat:', error.message);

        res.status(500).json({
            message: 'Terjadi kesalahan saat memperbarui alat'
        });
    }
});

//Mengambil seluruh kategori
app.get('/api/kategori', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM kategori_alat ORDER BY id_kategori'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error('Gagal mengambil seluruh kategori:', error.massage);

        res.status(500).json({
            message: 'Terjadi kesalahan saat mengambil data kategori'
        });
    }
});

//Mengambil satu kategori berdasarkan ID nya
app.get('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);

if (!Number.isSafeInteger(id) || id <= 0) {
   return res.status(400).json({
   message: 'ID kategori harus berupa bilangan bulat positif'
});

}

try {
    const result = await pool.query(
     'SELECT * FROM kategori_alat WHERE id_kategori = $1',
     [id]

);

     if (result.rows.length === 0) {
       return res.status(404).json({
       message: 'Kategori tidak ditemukan'

});

}

     res.status(200).json(result.rows[0]);
     } catch (error) {
       console.error('Gagal mengambil kategori:', error.message);

     res.status(500).json({
     message: 'Terjadi kesalahan saat mengambil data kategori'
});

}

});

// Menambahkan kategori
app.post('/api/kategori', async (req, res) => {

    const { nama_kategori, deskripsi } = req.body;

    // Validasi nama kategori
    if (!nama_kategori || !nama_kategori.trim()) {
        return res.status(400).json({
            message: 'Nama kategori tidak valid'
        });
    }

    try {
        const result = await pool.query(
            `INSERT INTO kategori_alat
            (nama_kategori, deskripsi)
            VALUES ($1, $2)
            RETURNING *`,
            [
                nama_kategori.trim(),
                deskripsi ? deskripsi.trim() : ''
            ]
        );

        res.status(201).json({
            message: 'Kategori berhasil ditambahkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal menambahkan kategori:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Nama kategori sudah tersedia'
            });
        }

        res.status(500).json({
            message: 'Terjadi kesalahan saat menambahkan kategori',
            error: error.message
        });
    }
});

// MENGHAPUS KATEGORI
app.delete('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kategori tidak valid'
        });
    }

    try {
        const result = await pool.query(
            'DELETE FROM kategori_alat WHERE id_kategori = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Kategori berhasil dihapus',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal menghapus kategori'
        });
    }
});

// MENGEMBALIKAN KATEGORI
app.put('/api/kategori/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID kategori tidak valid'
        });
    }
    const { nama_kategori, deskripsi } = req.body;

    // Validasi nama kategori
    if (!nama_kategori || !nama_kategori.trim()) {
        return res.status(400).json({
            message: 'Nama kategori tidak valid'
        });
    }

    try {
        const result = await pool.query(`
            UPDATE kategori_alat
            SET nama_kategori = $2,
                deskripsi = $3
            WHERE id_kategori = $1
            RETURNING *
        `, [id, nama_kategori, deskripsi]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Kategori tidak ditemukan atau sudah dikembalikan'
            });
        }

        res.status(200).json({
            message: 'Kategori berhasil dikembalikan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal mengembalikan kategori'
        });
    }
});

// MENGAMBIL SELURUH DATA PEMINJAMAN
app.get('/api/peminjaman', async (req, res) => {
    try {

        // Memperbarui status terlambat jika lebih dari 8 hari
        await pool.query(`
            UPDATE peminjaman
            SET status = 'Terlambat'
            WHERE status = 'Dipinjam'
            AND tanggal_pinjam < CURRENT_DATE - 8
        `);

        // Mengambil data peminjaman dari database
        const result = await pool.query(`
            SELECT 
                p.*,
                a.nama_alat
            FROM peminjaman p
            INNER JOIN alat a
            ON p.id_alat = a.id_alat
            ORDER BY p.id_peminjaman
        `);

        res.status(200).json(result.rows);

    } catch (error) {
        console.error('Gagal mengambil peminjaman:', error.message);

        res.status(500).json({
            message: 'Gagal mengambil data peminjaman'
        });
    }
});

// MENGAMBIL SATU DATA PEMINJAMAN
app.get('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid'
        });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM peminjaman WHERE id_peminjaman = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan'
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal mengambil data peminjaman'
        });
    }
});


// MENAMBAHKAN PEMINJAMAN
app.post('/api/peminjaman', async (req, res) => {
    const {
        id_alat,
        nama_peminjam,
        kelas,
        tanggal_pinjam,
        jumlah
    } = req.body;

    if (
        !id_alat ||
        !nama_peminjam?.trim() ||
        !kelas?.trim() ||
        !tanggal_pinjam ||
        !Number.isInteger(Number(jumlah)) ||
        Number(jumlah) <= 0
    ) {
        return res.status(400).json({
            message: 'Data peminjaman tidak lengkap atau tidak valid'
        });
    }

    try {
        const result = await pool.query(`
            INSERT INTO peminjaman
            (id_alat, nama_peminjam, kelas, tanggal_pinjam,
             tanggal_kembali, jumlah, status)
            VALUES ($1, $2, $3, $4, NULL, $5, 'Dipinjam')
            RETURNING *
        `, [
            id_alat,
            nama_peminjam.trim(),
            kelas.trim(),
            tanggal_pinjam,
            Number(jumlah)
        ]);

        res.status(201).json({
            message: 'Peminjaman berhasil ditambahkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal menambahkan peminjaman'
        });
    }
});


// MENGEMBALIKAN PEMINJAMAN
app.put('/api/peminjaman/:id/kembalikan', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid'
        });
    }

    try {
        const result = await pool.query(`
            UPDATE peminjaman
            SET status = 'Dikembalikan',
                tanggal_kembali = CURRENT_DATE
            WHERE id_peminjaman = $1
            AND status <> 'Dikembalikan'
            RETURNING *
        `, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan atau sudah dikembalikan'
            });
        }

        res.status(200).json({
            message: 'Peminjaman berhasil dikembalikan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal mengembalikan peminjaman'
        });
    }
});

// MENGHAPUS PEMINJAMAN
app.delete('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid'
        });
    }

    try {
        const result = await pool.query(
            'DELETE FROM peminjaman WHERE id_peminjaman = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Peminjaman berhasil dihapus',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal menghapus peminjaman'
        });
    }
});

// MENGEDIT PEMINJAMAN
app.put('/api/peminjaman/:id', async (req, res) => {
    const id = Number(req.params.id);

    const {
        id_alat,
        nama_peminjam,
        kelas,
        tanggal_pinjam,
        tanggal_kembali,
        jumlah,
        status
    } = req.body;

    const daftarStatus = ['Dipinjam', 'Dikembalikan', 'Terlambat'];

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({
            message: 'ID peminjaman tidak valid'
        });
    }

    if (
        !id_alat ||
        !nama_peminjam?.trim() ||
        !kelas?.trim() ||
        !tanggal_pinjam ||
        !Number.isInteger(Number(jumlah)) ||
        Number(jumlah) <= 0 ||
        !daftarStatus.includes(status)
    ) {
        return res.status(400).json({
            message: 'Data peminjaman tidak lengkap atau tidak valid'
        });
    }

    try {
        const result = await pool.query(`
            UPDATE peminjaman
            SET id_alat = $1,
                nama_peminjam = $2,
                kelas = $3,
                tanggal_pinjam = $4,
                jumlah = $5,
                status = $6,
                tanggal_kembali = $7
            WHERE id_peminjaman = $8
            RETURNING *
        `, [
            Number(id_alat),
            nama_peminjam.trim(),
            kelas.trim(),
            tanggal_pinjam,
            Number(jumlah),
            status,
            status === 'Dipinjam' ? null : (tanggal_kembali || null),
            id
        ]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Peminjaman tidak ditemukan'
            });
        }

        res.status(200).json({
            message: 'Peminjaman berhasil diperbarui',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Gagal mengedit peminjaman:', error.message);

        res.status(500).json({
            message: 'Gagal memperbarui peminjaman'
        });
    }
});

app.listen(PORT, (err) => {
    if (err) throw err
console.log(`Server berjalan di port ${PORT}`);

});
    