import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:3000";

function AdmissionApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [processingId, setProcessingId] = useState(null);
  const [success, setSuccess] = useState("");

  // Confirmation modal states
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [actionType, setActionType] = useState("");

  // Fetch admission applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/api/admission/get-application-list`,
        {
          withCredentials: true,
          params: { page, limit: 10 },
        },
      );

      setApplications(response.data.applicationList || []);
      setTotalPage(response.data.totalPage || 1);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to fetch admission applications",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [page]);

  // Open confirmation modal
  const openConfirmation = (application, action) => {
    setSelectedApplication(application);
    setActionType(action);
    setShowConfirm(true);
    setError("");
  };

  // Approve or reject application
  const confirmApplicationAction = async () => {
    if (!selectedApplication) return;

    const applicationId = selectedApplication._id;

    try {
      setProcessingId(applicationId);
      setSuccess("");
      setError("");

      if (actionType === "approve") {
        await axios.get(
          `${API_URL}/api/students/create-student/${applicationId}`,
          { withCredentials: true },
        );

        setSuccess("Admission approved successfully!");
      } else {
        await axios.put(
          `${API_URL}/api/students/reject-student/${applicationId}`,
          {},
          { withCredentials: true },
        );

        setSuccess("Admission application rejected successfully!");
      }

      setShowConfirm(false);
      setSelectedApplication(null);
      setActionType("");

      await fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to process application");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return <p>Loading admission applications...</p>;
  }

  return (
    <div className="admission-container">
      <h2>Admission Applications</h2>
      <p>Review and manage students applying for admission.</p>

      {success && <div className="success-message">{success}</div>}

      {error && <div className="error-message">{error}</div>}

      {!error && applications.length === 0 ? (
        <p>No pending admission applications found.</p>
      ) : (
        <div className="admission-table-wrapper">
          <table className="admission-table">
            <thead>
              <tr>
                <th>S/N</th>
                <th>Applicant Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Class</th>
                <th>Section</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {applications.map((app, index) => (
                <tr key={app._id}>
                  <td>{(page - 1) * 10 + index + 1}</td>

                  <td>
                    {app.firstName} {app.secondName} {app.surname}
                  </td>

                  <td>{app.email}</td>
                  <td>{app.phone || "N/A"}</td>

                  <td>
                    {app.selectedClass
                      ?.map((item) => item.className)
                      .join(", ") || "N/A"}
                  </td>

                  <td>{app.section}</td>

                  <td>
                    <span className={`student-status ${app.status}`}>
                      {app.status}
                    </span>
                  </td>

                  <td>
                    {app.status === "pending" ? (
                      <div className="admission-actions">
                        <button
                          className="approve-btn"
                          disabled={processingId === app._id}
                          onClick={() => openConfirmation(app, "approve")}
                        >
                          Approve
                        </button>

                        <button
                          className="reject-btn"
                          disabled={processingId === app._id}
                          onClick={() => openConfirmation(app, "reject")}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      "Processed"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>

        <span>
          Page {page} of {totalPage}
        </span>

        <button disabled={page >= totalPage} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && selectedApplication && (
        <div className="modal-overlay">
          <div className="confirmation-modal">
            <h3>
              {actionType === "approve"
                ? "Approve Admission"
                : "Reject Admission"}
            </h3>

            <p>
              Are you sure you want to {actionType} the admission application
              for:
            </p>

            <h4>
              {selectedApplication.firstName} {selectedApplication.secondName}{" "}
              {selectedApplication.surname}
            </h4>

            <div className="modal-actions">
              <button
                className="cancel-btn"
                disabled={processingId === selectedApplication._id}
                onClick={() => {
                  setShowConfirm(false);
                  setSelectedApplication(null);
                }}
              >
                Cancel
              </button>

              <button
                className={
                  actionType === "approve" ? "approve-btn" : "reject-btn"
                }
                disabled={processingId === selectedApplication._id}
                onClick={confirmApplicationAction}
              >
                {processingId === selectedApplication._id
                  ? "Processing..."
                  : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdmissionApplications;
