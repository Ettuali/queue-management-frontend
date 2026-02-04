import React, { useState, useEffect } from "react";
import { Eye, Edit2, Trash2, Monitor } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// API Utility
import api from "../../api/api";

// Shared Components
import { DataTable } from "../../components/DataTable";
import { PrimaryButton, SecondaryButton } from "../../components/Button";
import { FormField } from "../../components/FormField";
import Modal from "../../components/Modal";
import Breadcrumbs from "../../components/Breadcrumbs";

const AdminCounters = () => {
  const [counters, setCounters] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedCounter, setSelectedCounter] = useState(null);

  // --- API CALLS ---

  const fetchData = async () => {
    setLoading(true);
    try {
      const [counterRes, branchRes] = await Promise.all([
        api.get(`/counters?page=${currentPage}&limit=${itemsPerPage}`),
        api.get("/branches"),
      ]);

      // Ensure data stays sorted by ID numerically
      const sortedCounters = (counterRes.data.counters || []).sort(
        (a, b) => a.id - b.id,
      );

      setCounters(sortedCounters);
      setTotalCount(counterRes.data.count || 0);
      setBranches(branchRes.data.branches || []);
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Session expired. Please login again.");
      } else {
        toast.error("Failed to load counter data");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, itemsPerPage]);

  // --- FORMIK CONFIG ---

  const formik = useFormik({
    initialValues: {
      name: "",
      location_id: "", // Snake_case to match your backend logic
      status: "active",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Counter name is required"),
      location_id: Yup.string().required("Branch selection is required"),
    }),
    onSubmit: async (values) => {
      try {
        if (selectedCounter) {
          await api.put(`/counters/${selectedCounter.id}`, values);
          toast.success("Counter updated successfully!");
        } else {
          await api.post("/counters", values);
          toast.success("Counter created successfully!");
        }
        setIsFormModalOpen(false);
        fetchData();
        formik.resetForm();
      } catch (err) {
        toast.error(err.response?.data?.error || "Error saving counter");
      }
    },
  });

  // --- HANDLERS ---

  const handleEdit = async (counter) => {
    try {
      const res = await api.get(`/counters/${counter.id}`);
      const data = res.data.counter;
      setSelectedCounter(data);
      formik.setValues({
        name: data.name,
        location_id: data.location_id || "",
        status: data.status || "active",
      });
      setIsFormModalOpen(true);
    } catch (err) {
      toast.error("Could not fetch counter details");
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/counters/${selectedCounter.id}`);
      toast.warning("Counter deleted successfully");
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Delete operation failed");
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    {
      key: "name",
      label: "Counter Name",
      render: (val) => (
        <div className="flex items-center gap-2 font-bold text-slate-700">
          <Monitor size={16} className="text-[#164778]" />
          {val}
        </div>
      ),
    },
    { key: "branch", label: "Branch Location" },
    {
      key: "status",
      label: "Status",
      render: (val) => (
        <span
          className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${val === "active" ? "bg-emerald-100 text-[#1F8C69]" : "bg-red-100 text-red-600"}`}
        >
          {val}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <ToastContainer position="top-right" autoClose={3000} />
      <Breadcrumbs />

      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-[#164778]">
            Counter Management
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Assign terminals to branches and manage their status.
          </p>
        </div>
        <PrimaryButton
          onClick={() => {
            setSelectedCounter(null);
            formik.resetForm();
            setIsFormModalOpen(true);
          }}
        >
          Add Counter
        </PrimaryButton>
      </div>

      <DataTable
        columns={columns}
        data={counters}
        loading={loading}
        currentPage={currentPage}
        totalPages={Math.ceil(totalCount / itemsPerPage)}
        onPageChange={(page) => setCurrentPage(page)}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={(size) => {
          setItemsPerPage(size);
          setCurrentPage(1);
        }}
        actions={(counter) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => {
                setSelectedCounter(counter);
                setIsViewModalOpen(true);
              }}
              className="p-2 text-slate-400 hover:text-[#164778] transition-colors"
            >
              <Eye size={18} />
            </button>
            <button
              onClick={() => handleEdit(counter)}
              className="p-2 text-slate-400 hover:text-[#1F8C69] transition-colors"
            >
              <Edit2 size={18} />
            </button>
            <button
              onClick={() => {
                setSelectedCounter(counter);
                setIsDeleteModalOpen(true);
              }}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          </div>
        )}
      />

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedCounter ? "Update Counter" : "New Counter Setup"}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <FormField
            label="Counter Name"
            name="name"
            {...formik.getFieldProps("name")}
            error={formik.errors.name}
            touched={formik.touched.name}
          />

          <FormField
            label="Branch"
            name="location_id"
            type="select"
            options={branches.map((b) => ({ label: b.name, value: b.id }))}
            {...formik.getFieldProps("location_id")}
            error={formik.errors.location_id}
            touched={formik.touched.location_id}
          />

          {selectedCounter && (
    <FormField 
      label="Status" 
      name="status" 
      type="select"
      options={[
        {label: 'Active', value: 'active'}, 
        {label: 'Inactive', value: 'inactive'}
      ]}
      {...formik.getFieldProps("status")}
    />
  )}

          <div className="flex justify-end gap-3 pt-6">
            <SecondaryButton
              type="button"
              onClick={() => setIsFormModalOpen(false)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={formik.isSubmitting}>
              Save Counter
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* VIEW MODAL */}
      <Modal
        open={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title="Counter Details"
      >
        {selectedCounter && (
          <div className="space-y-4">
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center">
              <Monitor size={48} className="mx-auto text-[#164778] mb-2" />
              <h2 className="text-xl font-bold text-slate-800">
                {selectedCounter.name}
              </h2>
              <p className="text-sm text-[#1F8C69] font-bold uppercase tracking-widest">
                {selectedCounter.branch}
              </p>
            </div>
            <div className="flex justify-between items-center px-2 py-3 border-b border-slate-50 text-sm">
              <span className="text-slate-400">Current Status</span>
              <span className="font-bold text-emerald-600 capitalize">
                {selectedCounter.status}
              </span>
            </div>
            <SecondaryButton
              className="w-full"
              onClick={() => setIsViewModalOpen(false)}
            >
              Close View
            </SecondaryButton>
          </div>
        )}
      </Modal>

      {/* DELETE MODAL */}
      <Modal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Remove Counter"
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            Are you sure you want to delete{" "}
            <span className="font-bold">{selectedCounter?.name}</span>? This
            terminal will be disconnected from the {selectedCounter?.branch}{" "}
            branch.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <SecondaryButton onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <button
              onClick={confirmDelete}
              className="bg-red-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-red-700 transition-all shadow-md shadow-red-100"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminCounters;
