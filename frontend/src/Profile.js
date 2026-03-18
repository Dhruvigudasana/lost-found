import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./Profile.css";
import { toast } from "react-toastify";
import defaultAvatar from "./Images/profile.jpg";

function Profile({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadedToast = useRef(false);

  useEffect(() => {
    const fetchMine = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.warning("Please login to access your profile", { autoClose: 1800 });
        setLoading(false);
        return;
      }

      try {
        const res = await axios.get("http://localhost:5000/api/found/mine", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setItems(res.data);
        if (!loadedToast.current) {
          toast.info("Profile loaded successfully!", { autoClose: 1500 });
          loadedToast.current = true;
        }
      } catch (err) {
        console.error("Error loading my items:", err);
        if (!loadedToast.current) {
          toast.error("Failed to load your items. Please try again.", { autoClose: 2000 });
          loadedToast.current = true;
        }
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchMine();
  }, [user]);

  const handleAllot = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.warning("Login required to perform this action", { autoClose: 2000 });
      return;
    }

    try {
      await axios.delete(`http://localhost:5000/api/found/allot/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems(items.filter((i) => i._id !== id));
      toast.success("Item Alloted successfully!", { autoClose: 1800 });
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to Allot item", { autoClose: 1800 });
    }
  };

  if (!user)
    return (
      <div className="profile-container">
        <h3 className="login-message">Please login to view profile</h3>
      </div>
    );

  if (loading)
    return (
      <div className="profile-container">
        <p className="loading">Loading your profile...</p>
      </div>
    );

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
  {user.image ? (
    <img src={user.image} alt="Profile" className="profile-avatar-img" />
  ) : (
    <img src={defaultAvatar} alt="Default Avatar" className="profile-avatar-img" />
  )}
</div>

        <div className="profile-info" align="left">
          <h2>{user.name}</h2>
          <p><strong>Enrollment:</strong> {user.enrollment}</p>
          <p><strong>Department:</strong> {user.department}</p>
          <p><strong>Branch:</strong> {user.branch}</p>
        </div>
      </div>

      <h3 className="section-title">Your Found Items</h3>
      {items.length === 0 && <p className="no-items">No posted items yet</p>}

      {items.map((item) => (
        <div key={item._id} className="profile-item">
          <p><strong>{item.itemName}</strong></p>
          <p>{item.description}</p>
          <p>Place Found: {item.placeFound}</p>
          <p>Collection Place: {item.collectionPlace}</p>

          {item.image && (
            <img src={item.image} alt={item.itemName} className="profile-item-img" />
          )}

          <button className="allot-btn" onClick={() => handleAllot(item._id)}>
            Allot (Remove)
          </button>

          {item.questions?.length > 0 && (
            <div className="questions-block">
              <h4>Questions</h4>
              <ol>
                {item.questions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ol>
            </div>
          )}

          {item.answers?.length > 0 && (
            <div className="answers-block">
              <h4>Answers:</h4>
              {item.answers.map((ans, i) => (
                <div key={i}>
                  <p>
                    <strong>From:</strong>{" "}
                    {ans.user ? `${ans.user.name} (${ans.user.enrollment})` : "Unknown"}
                  </p>
                  {ans.responses.map((r, idx) => (
                    <p key={idx}>➡️ {r}</p>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default Profile;
