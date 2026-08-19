import axios from "axios";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import Select from "react-select";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [optionsCategory, setOptionsCategory] = useState([]);
  const optionsSerialized = [
    { value: 1, label: "Dilacak per Biji" },
    { value: 0, label: "Grosir" },
  ];

  const initialTimestamp = Date.now();

  const [formData, setFormData] = useState({
    name: "",
    category_id: null,
    sku: `SKU-${initialTimestamp}`,
    internal_barcode: `BRC-${initialTimestamp}`,
    brand: "",
    description: "",
    unit: "pcs",
    is_serialized: 1,
    min_stock: 0,
    image: null,
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/category/filtered`,
          { page: 1, perPage: 1000 },
          { headers: { Authorization: token } },
        );
        setOptionsCategory(
          response.data.data.map((c) => ({ value: c.id, label: c.name })),
        );
      } catch (error) {
        console.error("Error fetching categories", error);
      }
    };
    fetchCategories();
  }, [API_BASE_URL, token]);

  const handleChange = (e) => {
    const { id, value, type, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: type === "file" ? files[0] : value,
    }));
  };

  const handleSave = async () => {
    if (!formData.name) {
      Swal.fire({
        title: "Peringatan",
        text: "Nama barang wajib diisi",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    let loadingTimeout;
    let loadingShown = false;

    try {
      loadingTimeout = setTimeout(() => {
        loadingShown = true;
        Swal.fire({
          title: "Mohon tunggu...",
          text: "Sedang memproses data",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });
      }, 1000);

      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("unit", formData.unit);
      payload.append("is_serialized", formData.is_serialized);
      payload.append("min_stock", formData.min_stock);

      if (formData.category_id)
        payload.append("category_id", formData.category_id);
      if (formData.sku) payload.append("sku", formData.sku);
      if (formData.internal_barcode)
        payload.append("internal_barcode", formData.internal_barcode);
      if (formData.brand) payload.append("brand", formData.brand);
      if (formData.description)
        payload.append("description", formData.description);
      if (formData.image) payload.append("image", formData.image);

      const response = await axios.post(`${API_BASE_URL}/item`, payload, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handlePageChange({ id: response.data.data.id }));
    } catch (error) {
      console.error("Error save data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menambahkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  return (
    <div className="row">
      <div className="col-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Tambah Master Barang (Katalog)
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Katalog Barang.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="name" className="form-label">
          Nama Barang <span className="text-danger">*</span>
        </label>
        <input
          type="text"
          className="form-control text-uppercase"
          id="name"
          placeholder="CONTOH: BAN BRIDESTONE 1000/20"
          onChange={handleChange}
          value={formData.name}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="category_id" className="form-label">
          Kategori
        </label>
        <Select
          options={optionsCategory}
          value={
            optionsCategory.find((opt) => opt.value === formData.category_id) ||
            null
          }
          onChange={(sel) =>
            setFormData((prev) => ({
              ...prev,
              category_id: sel ? sel.value : null,
            }))
          }
          placeholder="Pilih Kategori..."
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="brand" className="form-label">
          Merk (Brand)
        </label>
        <input
          type="text"
          className="form-control text-uppercase"
          id="brand"
          placeholder="MERK BARANG"
          onChange={handleChange}
          value={formData.brand}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="sku" className="form-label">
          SKU / Barcode Pabrik
        </label>
        <input
          type="text"
          className="form-control text-uppercase"
          id="sku"
          onChange={handleChange}
          value={formData.sku}
        />
        <small className="text-muted" style={{ fontSize: "0.75rem" }}>
          *Dibuat otomatis, bisa diubah.
        </small>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="internal_barcode" className="form-label">
          Barcode Internal
        </label>
        <input
          type="text"
          className="form-control text-uppercase"
          id="internal_barcode"
          onChange={handleChange}
          value={formData.internal_barcode}
        />
        <small className="text-muted" style={{ fontSize: "0.75rem" }}>
          *Dibuat otomatis, bisa diubah.
        </small>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="unit" className="form-label">
          Satuan (Unit)
        </label>
        <input
          type="text"
          className="form-control text-lowercase"
          id="unit"
          placeholder="pcs / liter / set"
          onChange={handleChange}
          value={formData.unit}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="min_stock" className="form-label">
          Stok Minimum (Alert)
        </label>
        <input
          type="number"
          className="form-control"
          id="min_stock"
          onChange={handleChange}
          value={formData.min_stock}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 d-none">
        <label htmlFor="is_serialized" className="form-label">
          Tipe Barang
        </label>
        <Select
          options={optionsSerialized}
          value={formData.is_serialized}
          onChange={(sel) =>
            setFormData((prev) => ({ ...prev, is_serialized: sel.value }))
          }
        />
      </div>
      <div className="col-lg-6 col-md-6 col-sm-12 mb-3">
        <label htmlFor="image" className="form-label">
          Foto Barang
        </label>
        <input
          type="file"
          className="form-control"
          id="image"
          accept="image/*"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-12 mb-3">
        <label htmlFor="description" className="form-label">
          Deskripsi / Catatan
        </label>
        <textarea
          className="form-control"
          id="description"
          rows="2"
          onChange={handleChange}
          value={formData.description}
        ></textarea>
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 mt-3">
        <label htmlFor="proses" className="form-label">
          Proses
        </label>
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN DATA
        </button>
      </div>
    </div>
  );
};
AddPage.propTypes = {
  handleBackClick: PropTypes.func.isRequired,
  handlePageChange: PropTypes.func.isRequired,
};
export default AddPage;
