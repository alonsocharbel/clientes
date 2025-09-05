// Componente Table - Sistema de tablas T1 - FORMATO ANTERIOR CON CORRECCIONES MÍNIMAS
import React from 'react';

const Table = ({
  columns,
  data,
  onRowClick,
  selectedRows = [],
  onRowSelect,
  showSelection = false,
  className = '',
  ...props
}) => {
  const handleSelectAll = (e) => {
    if (onRowSelect) {
      if (e.target.checked) {
        onRowSelect(data.filter(row => row && row.id != null).map(row => row.id));
      } else {
        onRowSelect([]);
      }
    }
  };

  const handleRowSelect = (rowId, checked) => {
    if (onRowSelect && rowId != null) {
      if (checked) {
        onRowSelect([...selectedRows, rowId]);
      } else {
        onRowSelect(selectedRows.filter(id => id !== rowId));
      }
    }
  };

  const validData = data.filter(row => row && row.id != null);
  const isAllSelected = showSelection && validData.length > 0 && selectedRows.length === validData.length;
  const isIndeterminate = showSelection && selectedRows.length > 0 && selectedRows.length < validData.length;

  return (
    <div className={`table-container ${className}`} {...props}>
      <table className="table">
        <thead>
          <tr>
            {showSelection && (
              <th className="w-8">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isIndeterminate;
                  }}
                  onChange={handleSelectAll}
                  className="form-checkbox"
                />
              </th>
            )}
            {columns.map((column, index) => (
              <th key={index} className={column.className || ''}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => {
            if (!row) return null;
            const rowId = row.id;
            const hasValidId = rowId != null;
            
            return (
              <tr
                key={hasValidId ? rowId : `row-${rowIndex}`}
                onClick={() => onRowClick && onRowClick(row)}
                className={`${
                  onRowClick ? 'cursor-pointer' : ''
                } ${
                  hasValidId && selectedRows.includes(rowId) ? 'selected' : ''
                }`}
              >
                {showSelection && (
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={hasValidId && selectedRows.includes(rowId)}
                      onChange={(e) => handleRowSelect(rowId, e.target.checked)}
                      className="form-checkbox"
                      disabled={!hasValidId}
                    />
                  </td>
                )}
                {columns.map((column, colIndex) => (
                  <td key={colIndex} className={column.cellClassName || ''}>
                    {column.render 
                      ? column.render(row[column.key], row, rowIndex)
                      : row[column.key] || ''
                    }
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      
      {data.length === 0 && (
        <div className="text-center py-8 text-muted">
          No hay datos para mostrar
        </div>
      )}
    </div>
  );
};

export default Table;
