import React from 'react';
import Pagination from './Pagination';

export const DataTable = ({ 
  columns, 
  data = [], 
  loading, 
  actions,
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,      // NEW
  onItemsPerPageChange // NEW
}) => {
  const safeData = Array.isArray(data) ? data : [];

  if (loading) return (
    <div className="p-12 text-center bg-white rounded-3xl border border-slate-100">
      <div className="animate-spin h-8 w-8 border-4 border-[#164778] border-t-transparent rounded-full mx-auto mb-4" />
      <p className="text-slate-500 font-medium tracking-tight">Loading data...</p>
    </div>
  );

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em]">
                  {col.label}
                </th>
              ))}
              {actions && <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {safeData.length > 0 ? (
              safeData.map((row, idx) => (
                <tr key={row.id || idx} className="hover:bg-slate-50/30 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-4 text-sm text-slate-600 font-medium">
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-6 py-4 text-right">
                      {/* Buttons are now always visible */}
                      <div className="flex justify-end gap-1">
                        {actions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="100%" className="p-12 text-center text-slate-400 italic">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Integrated Pagination */}
      {totalPages > 0 && (
        <Pagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={onPageChange}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={onItemsPerPageChange}
      />
      )}
    </div>
  );
};