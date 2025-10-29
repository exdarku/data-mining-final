import { useState } from 'react';
import './DataPreview.css';

const DataPreview = ({ data }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const rowsPerPage = 20;

  const columns = data.data.length > 0 ? Object.keys(data.data[0]) : [];
  const totalPages = Math.ceil(data.totalRows / rowsPerPage);
  const currentRows = data.data.slice(
    currentPage * rowsPerPage,
    (currentPage + 1) * rowsPerPage
  );

  return (
    <div className="data-preview">
      <div className="preview-header">
        <h2>Data Preview</h2>
        <div className="preview-info">
          <span className="info-badge">
            <strong>File:</strong> {data.filename}
          </span>
          <span className="info-badge">
            <strong>Total Rows:</strong> {data.totalRows}
          </span>
          <span className="info-badge">
            <strong>Columns:</strong> {columns.length}
          </span>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th className="row-number">#</th>
              {columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentRows.map((row, idx) => (
              <tr key={idx}>
                <td className="row-number">{currentPage * rowsPerPage + idx + 1}</td>
                {columns.map((col) => (
                  <td key={col}>{row[col] || <span className="empty-cell">-</span>}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button
          onClick={() => setCurrentPage(0)}
          disabled={currentPage === 0}
          className="pagination-btn"
        >
          First
        </button>
        <button
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 0}
          className="pagination-btn"
        >
          Previous
        </button>
        <span className="page-info">
          Page {currentPage + 1} of {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
          className="pagination-btn"
        >
          Next
        </button>
        <button
          onClick={() => setCurrentPage(totalPages - 1)}
          disabled={currentPage >= totalPages - 1}
          className="pagination-btn"
        >
          Last
        </button>
      </div>
    </div>
  );
};

export default DataPreview;
