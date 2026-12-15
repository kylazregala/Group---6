
import { useEffect, useState, type ReactNode } from "react";

type TextTableListProps = {
  headers: ReactNode[];
  children: ReactNode[];
  emptyMessage: string;
  rowsPerPage?: number;
  resetKey?: string;
};

function TextTableList({
  headers,
  children,
  emptyMessage,
  rowsPerPage = 6,
  resetKey,
}: TextTableListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [resetKey]);

  const totalPages = Math.max(
    1,
    Math.ceil(children.length / rowsPerPage),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRows = children.slice(
    (safeCurrentPage - 1) * rowsPerPage,
    safeCurrentPage * rowsPerPage,
  );

  return (
    <>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              {headers.map((header, index) => (
                <th key={index}>{header}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {children.length > 0 ? (
              paginatedRows
            ) : (
              <tr>
                <td colSpan={headers.length}>{emptyMessage}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {children.length > 0 && (
        <div className="pagination-controls">
          <button
            type="button"
            onClick={() => setCurrentPage(safeCurrentPage - 1)}
            disabled={safeCurrentPage === 1}
          >
            Prev
          </button>

          <span>
            Page {safeCurrentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentPage(safeCurrentPage + 1)}
            disabled={safeCurrentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}

export default TextTableList;