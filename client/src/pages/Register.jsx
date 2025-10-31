import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../utils/api";
import logo from "../assets/logo.jpg";
import '../styles/auth.css'

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    profile_pic: null,
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profile_pic") {
      setFormData({ ...formData, profile_pic: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append("username", formData.username);
      data.append("email", formData.email);
      data.append("password", formData.password);
      if (formData.profile_pic) {
        data.append("profile_pic", formData.profile_pic);
      }

      await api.post("/auth/register", data);
      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error) {
      toast.error("Registration failed");
      console.error(error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-logo">
          <img src={logo} alt="logo" />
        </div>

        <div className="sign-in-text">
          <h2>Create Account</h2>
          <p>Join our secure mail platform</p>
        </div>

        <div className="auth-form-container">
          <form onSubmit={handleRegister} encType="multipart/form-data">
            <input
              type="text"
              name="username"
              placeholder="username"
              value={formData.username}
              onChange={handleChange}
              required
              maxLength={20}
              minLength={2}
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
              maxLength={254}
              minLength={5}
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
              maxLength={20}
              minLength={6}
            />
            
            <label htmlFor="profileUpload" className="upload-label">
              Upload Profile Picture
            </label>
            <input
              type="file"
              id="profileUpload"
              name="profile_pic"
              accept="image/*"
              onChange={handleChange}
              className="custom-file-input"
            />

            <button type="submit">Register</button>
            <a href="/login">Already have an account? Sign in</a>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
