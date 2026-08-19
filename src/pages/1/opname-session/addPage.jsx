import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import PropTypes from "prop-types";

const AddPage = ({ handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!title) {
      Swal.fire("Peringatan", "Judul sesi opname wajib diisi!", "warning");
      return;
    }

    try {
      setLoading(true);
      Swal.fire({
        title: "Menyimpan...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      await axios.post(
        `${API_BASE_URL}/opname-session`,
        { title, status: "OPEN" },
        { headers: { Authorization: token } },
      );

      Swal.fire({
        title: "Berhasil!",
        text: "Sesi Opname berhasil dibuat.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => {
        handleBackClick();
      });
    } catch (error) {
      console.error("Error creating opname session:", error);
      Swal.fire("Gagal", "Gagal membuat sesi opname", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row">
      <div className="col-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">Buat Sesi Opname Baru</span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke Daftar Sesi Opname.
      </div>

      <div className="col-lg-9 col-md-9 col-sm-12 mb-3">
        <label htmlFor="title" className="form-label">
          Judul / Keterangan Sesi Opname <span className="text-danger">*</span>
        </label>
        <input
          type="text"
          className="form-control"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh : Opname Akhir Bulan Maret 2024"
          autoFocus
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
          Proses
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={handleSave}
          disabled={loading}
        >
          SIMPAN & BUAT SESI
        </button>
      </div>
    </div>
  );
};

AddPage.propTypes = {
  handleBackClick: PropTypes.func.isRequired,
};

export default AddPage;
