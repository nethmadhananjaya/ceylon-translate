import { toast } from "react-toastify";
import React, { useState, useEffect } from "react";
import { MdDeleteForever } from "react-icons/md";
import { FaFileDownload } from "react-icons/fa";
import { MdModeEdit } from "react-icons/md";
import Spineer from "../components/Spinner";
import Edit from "../components/Historyedit";
import ReportGeneration from "../components/ReportGeneration";
import Popup from "../components/PopUp";
import "../components/popUp.css";

const TranslatorHistory = () => {
  const [translatorData, setTranslatorData] = useState([]);
  const [translatorData2, setTranslatorData2] = useState([]);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingOne, setIsDeletingOne] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [deletePopupOpen, setDeletePopupOpen] = useState(false);
  const [deleteAllPopupOpen, setDeleteAllPopupOpen] = useState(false);
  const [reportGenerationPopupOpen, setReportGenerationPopupOpen] =
    useState(false);
  const [data, setData] = useState("");
  const [inputdate, setInputdate] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');


  const [user] = useState(() => localStorage.getItem('userid') || '');

  useEffect(() => {
    if (user) {
    fetch(`http://localhost:3017/api/translaterhistory`, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.json();
      })
      .then((data) => {
        // Update the state with the received data
        const items = Array.isArray(data.items) ? data.items : [];
        const newestFirst = [...items].reverse();
        setTranslatorData2(newestFirst);
        setTranslatorData(newestFirst);
      })
      .catch((error) => {
        // Handle errors
        setError(error.message);
      });
    }
  }, [isOpen,user]);

  const filterDataByDate = (dateToFilter) => {
    if (dateToFilter == null) {
      setErrorMessage('Please fill in the date before filtering.');
    } else {
      const filteredItems = translatorData2.filter(
        (item) => item.date === dateToFilter
      );
      setTranslatorData(filteredItems);
      setErrorMessage('');
    }
  };

  const resetData = () => {
    setTranslatorData(translatorData2);
  };

  const handleDelete = (itemId) => {
    setIsDeletingOne(true);

    fetch(`http://localhost:3017/api/translaterhistory/${itemId}`, {
      method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to delete item");
        }
        // Filter out the deleted item from the state
        setTranslatorData((prevData) => prevData.filter((item) => item._id !== itemId));
        setTranslatorData2((prevData) => prevData.filter((item) => item._id !== itemId));
        setIsDeletingOne(false);
        toast.success("Deleted");
      })
      .catch((error) => {
        // Handle delete errors
        setIsDeletingOne(false);
        toast.error("Could not delete");
      });

    setDeletePopupOpen(false);
  };

  const handleDeleteall = () => {
    setIsDeleting(true);

    fetch(`http://localhost:3017/api/translaterhistory?userid=${encodeURIComponent(user)}`, {
      method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to delete all item");
        }
        // Clear the translatorData state
        setTranslatorData([]);
        setTranslatorData2([]);
        setIsDeleting(false);
        toast.success("History cleared");
      })
      .catch((error) => {
        // Handle delete errors
        setError(error.message);
        setIsDeleting(false);
      });

    setDeleteAllPopupOpen(false);
  };

  const openedit = (id) => {
    setData(id);
    setIsOpen(true);
  };

  const openpopup = (alldata) => {
    setData(alldata);
    setReportGenerationPopupOpen(true);
  };

  const openpopup2 = (id) => {
    setData(id);
    setDeletePopupOpen(true);
  };

  return (
    <div>
      {isDeleting && <Spineer />}
      {isDeletingOne && <Spineer />}
      {isOpen && <Edit trigger={isOpen} setTrigger={setIsOpen} value={data} />}

      {reportGenerationPopupOpen && (
        <ReportGeneration
          trigger={reportGenerationPopupOpen}
          setTrigger={setReportGenerationPopupOpen}
          value={data}
        />
      )}

      {deleteAllPopupOpen && (
        <Popup
          trigger={deleteAllPopupOpen}
          setTrigger={setDeleteAllPopupOpen}
          popup_description="Are you sure you want to clear all history ?"
        >
          <button
            className="confirm-button"
            onClick={() => {
              handleDeleteall();
            }}
          >
            confirm
          </button>
        </Popup>
      )}

      {deletePopupOpen && (
        <Popup
          trigger={deletePopupOpen}
          setTrigger={setDeletePopupOpen}
          popup_description="Are you sure you want to delete this ?"
        >
          <button
            className="confirm-button"
            onClick={() => {
              handleDelete(data);
            }}
          >
            confirm
          </button>
        </Popup>
      )}

      <section className="admin-page-header history-page-header">
        <div className="history-heading">
          <span className="admin-heading-icon"><FaFileDownload /></span>
          <div><h1>Translator History</h1><p>Search, filter, download and manage your previous translations.</p></div>
        </div>
        <div className="history-controls">
          <div className="history-control-group">
            <label htmlFor="history-date">Filter by Date</label>
            <input id="history-date" className="form-control" type="date" value={inputdate || ""} onChange={(e) => setInputdate(e.target.value)} />
          </div>
          <div className="history-control-actions">
            <button className="btn btn-primary" onClick={() => filterDataByDate(inputdate)}>Filter</button>
            <button className="btn btn-outline-primary" onClick={resetData}>Clear</button>
          </div>
          <div className="history-management-actions">
            <button className="btn btn-primary" onClick={() => openpopup(translatorData)}><FaFileDownload /> Download History</button>
            <button className="btn btn-outline-danger" onClick={() => setDeleteAllPopupOpen(true)}>Delete All</button>
          </div>
        </div>
        {errorMessage && <p className="history-filter-error">{errorMessage}</p>}
      </section>
      {error ? (
        <p>Error: {error}</p>
      ) : (
        <div className="table-responsive admin-users-table historytablebox">
          <table className="table table-striped table-hover historytable">
            <thead>
              <tr id="tableHeader">
                <th scope="col">User Entered Text</th>
                <th scope="col">Translated Text</th>
                <th scope="col">Date</th>
                <th scope="col"></th>
                <th scope="col"></th>
              </tr>
            </thead>
            <tbody>
              {translatorData.length === 0 ? (
                <tr><td colSpan="5" className="history-empty">No translation history found.</td></tr>
              ) : translatorData.map((item, index) => (
                <tr key={index}>
                  <td>{item.userenterdtext}</td>
                  <td>{item.translatedtext}</td>
                  <td>{item.date}</td>
                  <td className="history-row-actions">
                    <button type="button" aria-label="Edit translation" className="historyediticon"
                      onClick={() => {
                        openedit(item._id);
                      }}
                    >
                      {" "}
                      <MdModeEdit />
                    </button>
                  </td>

                  <td className="history-row-actions">
                    <button type="button" aria-label="Delete translation" className="historydeleteicon"
                      onClick={() => {
                        openpopup2(item._id);
                      }}
                    >
                      {" "}
                      <MdDeleteForever />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TranslatorHistory;
