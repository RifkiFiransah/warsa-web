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

  const [formData, setFormData] = useState({
    req_number: "",
    vehicle_id: "",
    requester_name: "",
    status: "",
    req_doc_url: null,
    created_at: "",
  });

  const [optionsItem, setOptionsItem] = useState([]);
  const [optionsUnit, setOptionsUnit] = useState([]);
  const [optionsLocation, setOptionsLocation] = useState([]);
  const [optionsCondition, setOptionsCondition] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedCondition, setSelectedCondition] = useState(null);
  const [qrPreviewUrl, setQrPreviewUrl] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [photoEvidence, setPhotoEvidence] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const fetchRequest = useCallback(async () => {
    let loadingTimeout;
    let loadingShown = false;
    try {
      loadingTimeout = setTimeout(() => {
        loadingShown = true;
        Swal.fire({
          title: "Mohon tunggu...",
          text: "Sedang memuat data",
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });
      }, 1000);

      const response = await axios.post(
        `${API_BASE_URL}/exchange-request/filtered`,
        { id: [detailId], page: 1, perPage: 1 },
        { headers: { Authorization: token } },
      );

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      if (response.data.data && response.data.data.length > 0) {
        setFormData(response.data.data[0]);
      }
    } catch (error) {
      console.error("Error fetching request data:", error);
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

  const fetchItems = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/item/filtered`,
        { page: 1, perPage: 1000 },
        { headers: { Authorization: token } },
      );
      setOptionsItem(
        response.data.data.map((i) => ({
          value: i.id,
          label: i.name,
          is_serialized: i.is_serialized,
          image_url: i.image_url,
          internal_barcode: i.internal_barcode,
        })),
      );
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  }, [API_BASE_URL, token]);

  const fetchItemUnits = useCallback(
    async (itemId) => {
      try {
        // Asumsi endpoint item unit
        const response = await axios.post(
          `${API_BASE_URL}/item-unit/filtered`,
          { item_id: itemId, status: "AVAILABLE", page: 1, perPage: 1000 },
          { headers: { Authorization: token } },
        );
        setOptionsUnit(
          response.data.data.map((u) => ({
            value: u.id,
            label: u.unique_qr_code,
            unique_qr_code: u.unique_qr_code,
            current_location_id: u.current_location_id,
            condition_id: u.condition_id,
          })),
        );
      } catch (error) {
        console.error("Error fetching item units:", error);
      }
    },
    [API_BASE_URL, token],
  );

  const fetchLocations = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/location/filtered`,
        { page: 1, perPage: 1000 },
        { headers: { Authorization: token } },
      );
      setOptionsLocation(
        response.data.data.map((l) => ({
          value: l.id,
          label: l.room_name ? `${l.room_name} - ${l.rack_code}` : l.rack_code,
        })),
      );
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  }, [API_BASE_URL, token]);

  const fetchConditions = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/item-condition/filtered`,
        { page: 1, perPage: 100 },
        { headers: { Authorization: token } },
      );
      setOptionsCondition(
        response.data.data.map((c) => ({
          value: c.id,
          label: c.name,
        })),
      );
    } catch (error) {
      console.error("Error fetching conditions:", error);
    }
  }, [API_BASE_URL, token]);

  const fetchTransactions = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/stock-transaction/filtered`,
        { request_id: detailId, page: 1, perPage: 100 },
        { headers: { Authorization: token } },
      );
      setTransactions(response.data.data || []);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  }, [API_BASE_URL, token, detailId]);

  useEffect(() => {
    fetchRequest();
    fetchItems();
    fetchLocations();
    fetchConditions();
    fetchTransactions();
  }, [
    fetchRequest,
    fetchItems,
    fetchLocations,
    fetchConditions,
    fetchTransactions,
  ]);

  useEffect(() => {
    if (selectedItem && selectedItem.is_serialized) {
      fetchItemUnits(selectedItem.value);
    } else {
      setOptionsUnit([]);
    }
  }, [selectedItem, fetchItemUnits]);

  useEffect(() => {
    const textToEncode =
      selectedUnit?.unique_qr_code || selectedItem?.internal_barcode;
    if (textToEncode) {
      QRCode.toDataURL(textToEncode, { width: 300, margin: 2 })
        .then((url) => setQrPreviewUrl(url))
        .catch((err) => console.error("Error generating QR:", err));
    } else {
      setQrPreviewUrl("");
    }
  }, [selectedItem, selectedUnit]);

  // Effect untuk Auto-Fill Lokasi dan Kondisi jika Unit Dipilih
  useEffect(() => {
    if (selectedUnit) {
      if (selectedUnit.current_location_id) {
        const loc = optionsLocation.find(
          (l) => l.value === selectedUnit.current_location_id,
        );
        setSelectedLocation(loc || null);
      }
      if (selectedUnit.condition_id) {
        const cond = optionsCondition.find(
          (c) => c.value === selectedUnit.condition_id,
        );
        setSelectedCondition(cond || null);
      }
    } else if (selectedItem && selectedItem.is_serialized) {
      // Kosongkan kembali jika unit di-deselect pada barang serialized
      setSelectedLocation(null);
      setSelectedCondition(null);
    }
  }, [selectedUnit, optionsLocation, optionsCondition, selectedItem]);

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Apakah Anda Yakin?",
      text: "Dokumen permintaan ini akan dihapus. Lanjutkan?",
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

        await axios.delete(`${API_BASE_URL}/exchange-request/${detailId}`, {
          headers: { Authorization: token },
        });

        Swal.fire({
          title: "Terhapus!",
          text: "Dokumen berhasil dihapus.",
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

  const handleProcessOutbound = async () => {
    if (!selectedItem) {
      Swal.fire({
        title: "Peringatan",
        text: "Pilih Item (Katalog) terlebih dahulu!",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    if (selectedItem.is_serialized && !selectedUnit) {
      Swal.fire({
        title: "Peringatan",
        text: "Barang ini dilacak per biji. Pilih Unit (QR/SN) terlebih dahulu!",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    if (!selectedLocation || !selectedCondition) {
      Swal.fire({
        title: "Peringatan",
        text: "Lokasi Gudang dan Kondisi Barang wajib dipilih!",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    if (!quantity || quantity < 1) {
      Swal.fire({
        title: "Peringatan",
        text: "Jumlah (Qty) minimal 1!",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    try {
      Swal.fire({
        title: "Memproses...",
        text: "Mencatat pengeluaran barang ke database",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      // Diubah menggunakan FormData karena Backend menggunakan multer upload.single()
      const payload = new FormData();
      payload.append("request_id", detailId);
      payload.append("item_id", selectedItem.value);
      if (selectedUnit) payload.append("unit_id", selectedUnit.value);
      payload.append("type", "OUT");
      payload.append("quantity", parseInt(quantity, 10));
      payload.append("location_id", selectedLocation.value);
      payload.append("condition_id", selectedCondition.value);

      const userId = localStorage.getItem("id_user");
      if (userId) payload.append("user_id", userId);

      if (photoEvidence) payload.append("image", photoEvidence);

      await axios.post(`${API_BASE_URL}/stock-transaction/outgoing`, payload, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      // Ubah status dokumen menjadi IN_PROGRESS jika sebelumnya masih PENDING
      if (formData.status === "PENDING") {
        try {
          await axios.put(
            `${API_BASE_URL}/exchange-request/${detailId}`,
            { status: "IN_PROGRESS" },
            { headers: { Authorization: token } },
          );
        } catch (statusError) {
          console.error("Gagal mengupdate status ke IN_PROGRESS:", statusError);
        }
      }

      Swal.fire({
        title: "Berhasil!",
        text: "Barang berhasil dicatat sebagai PENGELUARAN (OUT).",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });

      // Reset form
      setSelectedItem(null);
      setSelectedUnit(null);
      setSelectedLocation(null);
      setSelectedCondition(null);
      setQuantity(1);
      setPhotoEvidence(null);
      const fileInput = document.getElementById("photoEvidenceInput");
      if (fileInput) fileInput.value = "";

      fetchRequest(); // Refresh status (siapa tahu Backend ubah PENDING jadi IN_PROGRESS)
      fetchTransactions(); // Refresh tabel transaksi
    } catch (error) {
      console.error("=== GAGAL MEMPROSES PENGELUARAN ===");
      console.error("Detail Response Error:", error.response?.data);
      console.error("Message Error:", error.message);

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan database/server saat memproses data.",
        icon: "error",
        timer: 3000,
        showConfirmButton: false,
      });
    }
  };

  const handleDeleteTransaction = async (trxId) => {
    const result = await Swal.fire({
      title: "Batalkan Transaksi?",
      text: "Data transaksi ini akan dihapus dan stok akan dikembalikan.",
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

        await axios.post(
          `${API_BASE_URL}/stock-transaction/outgoing/rollback/${trxId}`,
          {},
          { headers: { Authorization: token } },
        );

        Swal.fire({
          title: "Dibatalkan!",
          text: "Transaksi berhasil dibatalkan dan stok dikembalikan.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        fetchTransactions();
      } catch (error) {
        console.error("Error deleting transaction:", error);
        Swal.fire({
          title: "Gagal",
          text: "Gagal menghapus data transaksi",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Permintaan Barang (SPK)
              </span>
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
          untuk kembali ke daftar Permintaan Barang.
        </div>
      </div>

      {/* Info Card Dokumen */}
      <div className="col-md-3 mb-3">
        <label className="form-label">No. Request</label>
        <input
          type="text"
          className="form-control fw-bold"
          value={formData.req_number || ""}
          disabled
        />
      </div>
      <div className="col-md-3 mb-3">
        <label className="form-label">Kendaraan</label>
        <input
          type="text"
          className="form-control"
          value={formData.vehicle_id || ""}
          disabled
        />
      </div>
      <div className="col-md-3 mb-3">
        <label className="form-label">Peminta</label>
        <input
          type="text"
          className="form-control"
          value={formData.requester_name || ""}
          disabled
        />
      </div>
      <div className="col-md-3 mb-3">
        <label className="form-label">Status</label>
        <div
          className="form-control d-flex align-items-center"
          style={{ backgroundColor: "#eceef1", minHeight: "38px" }}
        >
          {formData.status === "PENDING" && (
            <span className="badge bg-label-warning">PENDING</span>
          )}
          {formData.status === "IN_PROGRESS" && (
            <span className="badge bg-label-info">IN PROGRESS</span>
          )}
          {formData.status === "COMPLETED" && (
            <span className="badge bg-label-success">COMPLETED</span>
          )}
        </div>
      </div>

      {/* Accordion Lihat Foto SPK */}
      <div className="col-lg-12 mb-4 mt-3">
        <div className="accordion" id="accordionPreview">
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
                <i className="bx bx-file-blank me-2"></i> Lihat Foto SPK / Memo
                Permintaan
              </button>
            </h2>
            <div
              id="collapsePreview"
              className="accordion-collapse collapse"
              data-bs-parent="#accordionPreview"
            >
              <div className="accordion-body text-center pt-3">
                {formData.req_doc_url ? (
                  <img
                    src={`${FILE_BASE_URL}${formData.req_doc_url}`}
                    alt="SPK Memo"
                    className="img-fluid rounded border p-1"
                    style={{ maxHeight: "400px", objectFit: "contain" }}
                  />
                ) : (
                  <div
                    className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded"
                    style={{ height: "150px" }}
                  >
                    <span className="text-muted">
                      Tidak ada lampiran foto SPK
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 mt-2">
        <button className="btn btn-danger w-100" onClick={handleDelete}>
          HAPUS DOKUMEN
        </button>
      </div>

      {/* Form Input Barang Keluar */}
      <div className="col-lg-12 mb-3 mt-4">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Form Pengeluaran Barang
            </span>
          </div>
        </div>
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label className="form-label">Pilih Item (Katalog)</label>
        <Select
          options={optionsItem}
          value={selectedItem}
          onChange={(sel) => {
            setSelectedItem(sel);
            setSelectedUnit(null);
            setQuantity(1);
          }}
          isClearable
          placeholder="Cari Item..."
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label className="form-label">Pilih Unit (QR Code/SN)</label>
        <Select
          options={optionsUnit}
          value={selectedUnit}
          onChange={setSelectedUnit}
          isClearable
          placeholder={
            selectedItem
              ? selectedItem.is_serialized
                ? "Pilih Unit Tersedia..."
                : "Barang Grosir (Tidak ada Unit)"
              : "Pilih Barang Dulu"
          }
          isDisabled={!selectedItem || !selectedItem.is_serialized}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label className="form-label">Jumlah (Qty)</label>
        <input
          type="number"
          className="form-control"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          disabled={selectedItem && selectedItem.is_serialized}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label className="form-label">Lokasi Gudang</label>
        <Select
          options={optionsLocation}
          value={selectedLocation}
          onChange={setSelectedLocation}
          isClearable
          placeholder="Pilih Lokasi..."
          isDisabled={selectedItem && selectedItem.is_serialized}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label className="form-label">Kondisi Barang</label>
        <Select
          options={optionsCondition}
          value={selectedCondition}
          onChange={setSelectedCondition}
          isClearable
          placeholder="Pilih Kondisi..."
          isDisabled={selectedItem && selectedItem.is_serialized}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 d-none">
        <label className="form-label">Foto Bukti (Opsional)</label>
        <input
          type="file"
          className="form-control"
          id="photoEvidenceInput"
          accept="image/*"
          onChange={(e) => setPhotoEvidence(e.target.files[0])}
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label className="form-label">Proses</label>
        <button
          className="btn btn-primary w-100"
          onClick={handleProcessOutbound}
        >
          TAMBAH
        </button>
      </div>

      {selectedItem && (
        <div className="col-lg-12 mb-3 mt-3">
          <div className="accordion" id="accordionItemPreview">
            <div className="accordion-item card">
              <h2 className="accordion-header" id="headingItemPreview">
                <button
                  className="accordion-button collapsed"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseItemPreview"
                  aria-expanded="false"
                  aria-controls="collapseItemPreview"
                >
                  <i className="bx bx-image-alt me-2"></i> Preview Foto & QR
                  Code Barang
                </button>
              </h2>
              <div
                id="collapseItemPreview"
                className="accordion-collapse collapse"
                data-bs-parent="#accordionItemPreview"
              >
                <div className="accordion-body text-center pt-3">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <h6 className="mb-2">Foto Barang</h6>
                      {selectedItem.image_url ? (
                        <img
                          src={`${FILE_BASE_URL}${selectedItem.image_url}`}
                          alt="Preview Barang"
                          className="img-fluid rounded border p-1"
                          style={{ maxHeight: "200px", objectFit: "contain" }}
                        />
                      ) : (
                        <div
                          className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded mx-auto"
                          style={{ height: "200px", maxWidth: "200px" }}
                        >
                          <span className="text-muted">Tidak ada foto</span>
                        </div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <h6 className="mb-2">
                        QR Code {selectedUnit ? "(Unit / SN)" : "(Master Item)"}
                      </h6>
                      {qrPreviewUrl ? (
                        <img
                          src={qrPreviewUrl}
                          alt="QR Code"
                          className="img-fluid rounded border p-1"
                          style={{ maxHeight: "200px", objectFit: "contain" }}
                        />
                      ) : (
                        <div
                          className="d-flex justify-content-center align-items-center bg-light border border-dashed rounded mx-auto"
                          style={{ height: "200px", maxWidth: "200px" }}
                        >
                          <span className="text-muted">Tidak ada QR</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="col-lg-12 mb-3">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Proses Transaksi Berjalan
            </span>
          </div>
        </div>
      </div>

      <div className="col-lg-12 mb-4">
        {transactions.length > 0 ? (
          <div className="table-responsive text-nowrap">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th className="text-center">No</th>
                  <th>Barang</th>
                  <th>Kode SN / Unit QR</th>
                  <th className="text-center">Qty</th>
                  <th className="text-center">Tipe</th>
                  <th>Dilakukan Oleh</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="table-border-bottom-0">
                {transactions.map((trx, index) => (
                  <tr key={trx.id}>
                    <td className="text-center">{index + 1}</td>
                    <td>{trx.item_name}</td>
                    <td>{trx.unique_qr_code || "-"}</td>
                    <td className="text-center">
                      <span className="badge bg-label-danger">
                        {trx.quantity}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className="badge bg-label-danger">{trx.type}</span>
                    </td>
                    <td>{trx.user_name || "-"}</td>
                    <td className="text-center">
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteTransaction(trx.id)}
                        disabled={formData.status === "COMPLETED"}
                      >
                        <i className="bx bx-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-5">
            <i className="bx bx-box fs-1 text-muted mb-3"></i>
            <h6 className="text-muted">
              Belum ada barang yang dikeluarkan untuk permintaan (SPK) ini.
            </h6>
            <p className="mb-0 text-secondary small">
              (Riwayat transaksi pengeluaran barang akan otomatis muncul di
              sini)
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
