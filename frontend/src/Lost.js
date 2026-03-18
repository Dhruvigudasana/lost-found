import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./Lost.css";
import { toast } from "react-toastify";

function Lost() {
  const [items, setItems] = useState([]);
  const [answers, setAnswers] = useState({});
  const loadedToast = useRef(false); // Prevent duplicate toasts

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/found/all");
        setItems(res.data);

        if (!loadedToast.current) {
          toast.info("Items loaded successfully!", { autoClose: 1500 });
          loadedToast.current = true;
        }
      } catch (err) {
        console.error("Error fetching lost items:", err);
        if (!loadedToast.current) {
          toast.error("Failed to load items. Try again later.", { autoClose: 2000 });
          loadedToast.current = true;
        }
      }
    };
    fetchItems();
  }, []);

  const handleAnswerChange = (itemId, index, value) => {
    const updated = { ...answers };
    if (!updated[itemId]) updated[itemId] = [];
    updated[itemId][index] = value;
    setAnswers(updated);
  };

  const handleSubmitAnswer = async (itemId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.warning("You must be logged in to submit answers!", { autoClose: 2000 });
      return;
    }

    try {
      await axios.post(
        `http://localhost:5000/api/found/answer/${itemId}`,
        { responses: answers[itemId] || [] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Answer submitted successfully!", { autoClose: 1800 });
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error submitting answer", { autoClose: 1800 });
    }
  };

  return (
    <div className="lost-container">
      <h2 className="lost-title">Lost Items</h2>
      {items.length === 0 && <p className="no-items">No items found</p>}

      {items.map((item) => (
        <div key={item._id} className="lost-item">
          <p><strong>Item Name:</strong> {item.itemName}</p>
          <p><strong>Description:</strong> {item.description}</p>
          <p><strong>Place Found:</strong> {item.placeFound}</p>
          <p><strong>Collection Place:</strong> {item.collectionPlace}</p>
          <p className="founder-info">
            Found By: {item.founder ? `${item.founder.name} (${item.founder.enrollment})` : "Unknown"}
          </p>
          {item.image && <img src={item.image} alt={item.itemName} className="lost-item-img" />}

          {item.questions?.length > 0 && (
            <div className="questions-section">
              <h4>Answer Questions</h4>
              {item.questions.map((q, index) => (
                <div key={index}>
                  <p>{q}</p>
                  <input
                    placeholder="Your answer"
                    onChange={(e) => handleAnswerChange(item._id, index, e.target.value)}
                  />
                </div>
              ))}
              <button onClick={() => handleSubmitAnswer(item._id)}>Submit Answers</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default Lost;