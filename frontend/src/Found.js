import React, { useState } from "react";
import axios from "axios";
import "./Found.css";
import { toast } from "react-toastify";
// import bgImage from "./Images/W-Bg.jpg";

function Found({ user }) {
  const [form, setForm] = useState({
    itemName: "",
    description: "",
    placeFound: "",
    dateFound: "",
    collectionPlace: "",
    image: "",
    questions: [],
  });
  const [questionInput, setQuestionInput] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.warning("Please select a valid image file!", { autoClose: 1800 });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setForm({ ...form, image: reader.result });
    reader.readAsDataURL(file);

    toast.info("Image added successfully!", { autoClose: 1200 });
  };

  const addQuestion = () => {
    if (questionInput.trim() === "") {
      toast.warning("Question cannot be empty!", { autoClose: 1500 });
      return;
    }
    setForm({ ...form, questions: [...form.questions, questionInput] });
    setQuestionInput("");
    toast.success("Question added!", { autoClose: 1000 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login before adding an item!", { autoClose: 2000 });
      return;
    }

    if (!form.itemName || !form.description || !form.placeFound || !form.dateFound || !form.collectionPlace) {
      toast.warning("Please fill all required fields!", { autoClose: 2000 });
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/found/add", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Item added successfully!", { autoClose: 1800 });

      setForm({
        itemName: "",
        description: "",
        placeFound: "",
        dateFound: "",
        collectionPlace: "",
        image: "",
        questions: [],
      });
    } catch (err) {
      console.error("Error adding item:", err);
      toast.error(err.response?.data?.message || "Error adding item", { autoClose: 2000 });
    }
  };

  if (!user)
    return (
      <div className="found-page">
        <div className="found-container">
          <h3 className="login-message">Please login to add items</h3>
        </div>
      </div>
    );

  return (
    <div className="found-page">
      <div className="found-container">
        <h2 className="found-title">Add Found Item</h2>
        <form onSubmit={handleSubmit} className="found-form">
          <input placeholder="Item Name" name="itemName" onChange={handleChange} value={form.itemName} required />
          <textarea placeholder="Description" name="description" onChange={handleChange} value={form.description} required />
          <input placeholder="Place Found" name="placeFound" onChange={handleChange} value={form.placeFound} required />
          <input type="date" name="dateFound" onChange={handleChange} value={form.dateFound} required />
          <input placeholder="Collection Place" name="collectionPlace" onChange={handleChange} value={form.collectionPlace} required />
          <input type="file" accept="image/*" onChange={handleImage} />

          {form.image && (
            <img
              src={form.image}
              alt="Preview"
              style={{ width: "160px", marginTop: "10px", borderRadius: "8px", boxShadow: "0 4px 10px rgba(0,0,0,0.25)" }}
            />
          )}

          <div className="question-section">
            <input placeholder="Ask a question..." value={questionInput} onChange={(e) => setQuestionInput(e.target.value)} />
            <button type="button" onClick={addQuestion}>Add Question</button>
            <ul>{form.questions.map((q, i) => <li key={i}>{q}</li>)}</ul>
          </div>

          <button type="submit" className="submit-btn">Add Item</button>
        </form>
      </div>
    </div>
  );
}

export default Found;
