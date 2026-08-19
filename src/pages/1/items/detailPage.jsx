import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import QRCode from "qrcode";

const DetailPage = ({ detailId, handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");

  const [optionsCategory, setOptionsCategory] = useState([]);
  const optionsSerialized = [
    { value: 1, label: "Dilacak per Biji" },
    { value: 0, label: "Grosir" },
  ];

  const [formData, setFormData] = useState({
    name: "",
    category_id: null,
    sku: "",
    internal_barcode: "",
    brand: "",
    description: "",
    unit: "pcs",
    is_serialized: 0,
    min_stock: 0,
    image: null,
    image_url: null,
  });

  const [qrCodeUrl, setQrCodeUrl] = useState("");

  useEffect(() => {
    if (formData.internal_barcode) {
      QRCode.toDataURL(formData.internal_barcode, { width: 300, margin: 2 })
        .then((url) => setQrCodeUrl(url))
        .catch((err) => console.error("Error generating QR:", err));
    } else {
      setQrCodeUrl("");
    }
  }, [formData.internal_barcode]);

  const fetchItem = useCallback(async () => {
    let loadingTimeout;
    let loadingShown = false;
    try {
      loadingTimeout = setTimeout(() => {
        loadingShown = true;
        Swal.fire({
          title: "Mohon tunggu...",
          text: "Sedang memproses data",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });
      }, 1000);
      const response = await axios.post(
        `${API_BASE_URL}/item/filtered`,
        {
          id: [detailId],
          page: 1,
          perPage: 1,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      if (response.data.data && response.data.data.length > 0) {
        setFormData(response.data.data[0]);
      }
      console.log("Fetched item data:", response.data.data[0]);
    } catch (error) {
      console.error("Error fetching item:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  }, [API_BASE_URL, token, detailId, navigate]);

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
    fetchItem();
  }, [fetchItem, API_BASE_URL, token]);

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

      await axios.put(`${API_BASE_URL}/item/${detailId}`, payload, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diperbarui",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error updating data", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menyimpan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Apakah Anda Yakin?",
      text: "Data barang ini akan dihapus secara permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: "Menghapus...",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });

        await axios.delete(`${API_BASE_URL}/item/${detailId}`, {
          headers: { Authorization: token },
        });

        Swal.fire({
          title: "Terhapus!",
          text: "Item berhasil dihapus.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => handleBackClick());
      } catch (error) {
        console.error("Error deleting data:", error);
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menghapus data.",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  const handleDownloadQR = () => {
    if (!qrCodeUrl) return;
    const link = document.createElement("a");
    link.href = qrCodeUrl;
    link.download = `QR_${formData.internal_barcode || "Barang"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Detail Data Barang</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12 mb-3">
        <div className="">
          Klik{" "}
          <button
            className="fw-bold btn btn-link p-0"
            onClick={handleBackClick}
          >
            disini
          </button>{" "}
          untuk kembali ke menu utama Katalog Barang.
        </div>
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="name" className="form-label">
          Nama Barang
        </label>
        <input
          type="text"
          className="form-control"
          id="name"
          value={formData.name || ""}
          onChange={handleChange}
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
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="brand" className="form-label">
          Merk (Brand)
        </label>
        <input
          type="text"
          className="form-control"
          id="brand"
          value={formData.brand || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="sku" className="form-label">
          SKU / Barcode Pabrik
        </label>
        <input
          type="text"
          className="form-control"
          id="sku"
          onChange={handleChange}
          value={formData.sku || ""}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="internal_barcode" className="form-label">
          Barcode Internal
        </label>
        <input
          type="text"
          className="form-control"
          id="internal_barcode"
          onChange={handleChange}
          value={formData.internal_barcode || ""}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="unit" className="form-label">
          Satuan (Unit)
        </label>
        <input
          type="text"
          className="form-control text-lowercase"
          id="unit"
          onChange={handleChange}
          value={formData.unit || ""}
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
          value={formData.min_stock || 0}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="is_serialized" className="form-label">
          Tipe Barang
        </label>
        <Select
          options={optionsSerialized}
          value={optionsSerialized.find(
            (opt) => opt.value === formData.is_serialized,
          )}
          onChange={(sel) =>
            setFormData((prev) => ({ ...prev, is_serialized: sel.value }))
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="image" className="form-label">
          Ubah Foto (Opsional)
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
          value={formData.description || ""}
        ></textarea>
      </div>
      {/* Accordion Preview Gambar & QR Code */}
      <div className="col-lg-12 mb-3">
        <div className="accordion" id="accordionPreview">
          <label htmlFor="#" className="form-label">
            Preview
          </label>
          <div className="accordion-item card">
            <h2 className="accordion-header" id="headingPreview">
              <button
                className="accordion-button collapsed"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#collapsePreview"
                aria-expanded="false"
                aria-controls="collapsePreview"
              >
                <i className="bx bx-image-alt me-2"></i> Lihat Lampiran & QR
                Code
              </button>
            </h2>
            <div
              id="collapsePreview"
              className="accordion-collapse collapse"
              aria-labelledby="headingPreview"
              data-bs-parent="#accordionPreview"
            >
              <div className="accordion-body text-center pt-3">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <h6 className="mb-2">Foto Barang</h6>
                    {formData.image_url ? (
                      <img
                        src={`${FILE_BASE_URL}${formData.image_url}`}
                        alt="Preview"
                        className="img-fluid rounded border p-1"
                        style={{ maxHeight: "200px", objectFit: "contain" }}
                      />
                    ) : (
                      <div
                        className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded"
                        style={{ height: "200px" }}
                      >
                        <span className="text-muted">Belum ada foto</span>
                      </div>
                    )}
                  </div>
                  <div className="col-md-6 mb-3">
                    <h6 className="mb-2">QR Code (Internal Barcode)</h6>
                    <div
                      className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded"
                      style={{ height: "200px" }}
                    >
                      {qrCodeUrl ? (
                        <img
                          src={qrCodeUrl}
                          alt="QR Code"
                          className="img-fluid rounded"
                          style={{ maxHeight: "180px" }}
                        />
                      ) : formData.internal_barcode ? (
                        <span className="text-muted">Memuat QR...</span>
                      ) : (
                        <span className="text-muted">
                          Internal Barcode belum diatur
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="#" className="form-label">
          PROSES
        </label>
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN PERUBAHAN
        </button>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="#" className="form-label">
          HAPUS
        </label>
        <button className="btn btn-danger w-100" onClick={handleDelete}>
          HAPUS DATA
        </button>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="#" className="form-label">
          DOWNLOAD
        </label>
        <button
          className="btn btn-success w-100"
          onClick={handleDownloadQR}
          disabled={!qrCodeUrl}
        >
          DOWNLOAD QR
        </button>
      </div>
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
