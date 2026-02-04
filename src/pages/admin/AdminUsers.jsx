import React, { useState, useEffect } from "react";
import { Eye, Edit2, Trash2 } from "lucide-react";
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

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10); 

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);

  // --- API CALLS ---
  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetching users with page/limit and branches for the dropdown
      const [userRes, branchRes] = await Promise.all([
        api.get(`/admin/users?page=${currentPage}&limit=${itemsPerPage}`),
api.get('/admin/branches')
      ]);
      
      // Matching updated backend response: { success: true, count: X, users: [...] }
      setUsers(userRes.data.users || []);
      setTotalCount(userRes.data.count || 0);
      setBranches(branchRes.data.branches || []);
    } catch (err) {
      toast.error("Failed to load data from server");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch whenever page OR itemsPerPage changes
  useEffect(() => {
    fetchData();
  }, [currentPage, itemsPerPage]);

  // --- FORMIK CONFIGURATION ---
  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      role_id: "",      // Changed to match backend expectations
      location_id: "",  // Changed to match backend expectations
      status: "active",
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Full name is required"),
      email: Yup.string().email("Invalid email").required("Required"),
      password: Yup.string().when("id", {
        is: () => !selectedUser,
        then: (schema) => schema.required("Password is required for new users"),
        otherwise: (schema) => schema.notRequired(),
      }),
      role_id: Yup.string().required("Role is required"),
      location_id: Yup.string().when('role_id', {
        is: (val) => val && parseInt(val) !== 4, // If not Manager (assuming 4 is manager)
        then: (schema) => schema.required('Branch selection is required'),
      }),
    }),
    onSubmit: async (values) => {
      try {
        if (selectedUser) {
          await api.put(`/admin/users/${selectedUser.id}`);
          toast.success("User updated successfully!");
        } else {
          await api.post("/admin/users", values);
          toast.success("User created successfully!");
        }
        setIsFormModalOpen(false);
        fetchData();
        formik.resetForm();
      } catch (err) {
        toast.error(err.response?.data?.error || "Operation failed");
      }
    },
  });

  // --- EVENT HANDLERS ---
  const handleEdit = async (user) => {
    try {
      const res = await api.get(`/admin/users/${user.id}`);
      const userData = res.data.user;
      setSelectedUser(userData);
      
      // Map backend data to Formik values
      formik.setValues({
        name: userData.name,
        email: userData.email,
        role_id: userData.role_id || "", 
        location_id: userData.location_id || "",
        status: userData.status || "active",
        password: "", // Security: never populate password
      });
      setIsFormModalOpen(true);
    } catch (err) {
      toast.error("Error fetching user details");
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/admin/users/${selectedUser.id}`);
      toast.warning("User has been removed.");
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Could not delete user.");
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Full Name" },
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    {
      key: "status",
      label: "Status",
      render: (val) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${val === "active" ? "bg-emerald-100 text-[#1F8C69]" : "bg-red-100 text-red-600"}`}>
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
          <h1 className="text-2xl font-bold text-[#164778]">User Management</h1>
          <p className="text-slate-500 text-sm font-medium">Manage permissions and access for all staff members.</p>
        </div>
        <PrimaryButton onClick={() => { setSelectedUser(null); formik.resetForm(); setIsFormModalOpen(true); }}>
          Add New User
        </PrimaryButton>
      </div>

      <DataTable
        columns={columns} 
        data={users} 
        loading={loading}
        currentPage={currentPage}
        totalPages={Math.ceil(totalCount / itemsPerPage)}
        onPageChange={(page) => setCurrentPage(page)}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={(size) => {
          setItemsPerPage(size);
          setCurrentPage(1); // Reset to first page when changing limit
        }}
        actions={(user) => (
          <div className="flex gap-1 justify-end">
            <button onClick={() => { setSelectedUser(user); setIsViewModalOpen(true); }} className="p-2 text-slate-400 hover:text-[#164778] transition-colors"><Eye size={18} /></button>
            <button onClick={() => handleEdit(user)} className="p-2 text-slate-400 hover:text-[#1F8C69] transition-colors"><Edit2 size={18} /></button>
            <button onClick={() => { setSelectedUser(user); setIsDeleteModalOpen(true); }} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
          </div>
        )}
      />

      {/* CREATE / EDIT MODAL */}
      <Modal open={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} title={selectedUser ? "Update User Profile" : "Register New User"}>
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <FormField label="Full Name" name="name" {...formik.getFieldProps("name")} error={formik.errors.name} touched={formik.touched.name} />
          <FormField label="Email Address" name="email" type="email" {...formik.getFieldProps("email")} error={formik.errors.email} touched={formik.touched.email} />

          {!selectedUser && (
            <FormField label="Initial Password" name="password" type="password" {...formik.getFieldProps("password")} error={formik.errors.password} touched={formik.touched.password} />
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField 
              label="System Role" name="role_id" type="select" 
              options={[
                { label: "Admin", value: "1" },
                { label: "Agent", value: "2" },
                { label: "Supervisor", value: "3" },
                { label: "Manager", value: "4" },
              ]} 
              {...formik.getFieldProps("role_id")} error={formik.errors.role_id} touched={formik.touched.role_id} 
            />

            {/* Branch only visible if not Manager */}
            {formik.values.role_id !== "4" && (
              <FormField 
                label="Branch Location" name="location_id" type="select" 
                options={branches.map((b) => ({ label: b.name, value: b.id }))}
                {...formik.getFieldProps("location_id")} error={formik.errors.location_id} touched={formik.touched.location_id} 
              />
            )}
          </div>

          {selectedUser && (
            <FormField label="Account Status" name="status" type="select"
              options={[{ label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }]}
              {...formik.getFieldProps("status")}
            />
          )}

          <div className="flex justify-end gap-3 pt-6">
            <SecondaryButton type="button" onClick={() => setIsFormModalOpen(false)}>Cancel</SecondaryButton>
            <PrimaryButton type="submit" loading={formik.isSubmitting}>
              {selectedUser ? "Update User" : "Create User"}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* VIEW MODAL */}
      <Modal open={isViewModalOpen} onClose={() => setIsViewModalOpen(false)} title="Quick View">
        {selectedUser && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4 text-slate-800">
              <div className="w-12 h-12 bg-[#164778] rounded-full flex items-center justify-center text-white font-bold uppercase">
                {selectedUser.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold">{selectedUser.name}</p>
                <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">{selectedUser.role}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 p-2 text-sm text-slate-700">
              <div><span className="text-slate-400 block">Email</span><span className="font-medium">{selectedUser.email}</span></div>
              <div><span className="text-slate-400 block">ID</span><span className="font-medium">#{selectedUser.id}</span></div>
            </div>
            <SecondaryButton className="w-full" onClick={() => setIsViewModalOpen(false)}>Close</SecondaryButton>
          </div>
        )}
      </Modal>

      {/* DELETE MODAL */}
      <Modal open={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm Deletion">
        <div className="space-y-4">
          <p className="text-slate-600 leading-relaxed">
            Are you sure you want to delete <span className="font-bold text-slate-800">{selectedUser?.name}</span>? 
            This action will prevent the user from accessing the system.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <SecondaryButton onClick={() => setIsDeleteModalOpen(false)}>Cancel</SecondaryButton>
            <button onClick={confirmDelete} className="bg-red-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-100 transition-all">
              Delete User
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminUsers;