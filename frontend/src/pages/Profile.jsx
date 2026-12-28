
import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "./Profile.css";

const API_URL = "https://expense-tracker-91r5.onrender.com";

const Profile = () => {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");

    // Fetch profile details
    const fetchProfile = async () => {
        try {
            const response = await axios.get(
                `${API_URL}/api/profile`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUser(response.data.user);

        } catch (err) {
            if (err.response?.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to fetch profile"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchProfile();
    }, []);

    // Upload profile image
    const handleImageUpload = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        setError("");
        setMessage("");

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError(
                "Only JPG, PNG and WEBP images are allowed."
            );
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image size must be less than 2 MB.");
            e.target.value = "";
            return;
        }

        const formData = new FormData();
        formData.append("profile", file);

        try {
            setUploading(true);

            const response = await axios.post(
                `${API_URL}/api/profile/upload`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUser((previousUser) => ({
                ...previousUser,
                profile_image_url: response.data.image_url
            }));

            setMessage(
                "Profile image updated successfully!"
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Image upload failed"
            );

        } finally {
            setUploading(false);
            e.target.value = "";
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="dash">
                <div className="dash-loading">
                    Loading your profile...
                </div>
            </div>
        );
    }

    // Error
    if (error && !user) {
        return (
            <div className="dash">
                <div className="panel profile-width">
                    <p className="bad">{error}</p>
                    <Link to="/dashboard">
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="dash">

            {/* Header */}
            <header className="dash-top">
                <div>
                    <h1>My Profile</h1>
                    <p>Manage your personal account information.</p>
                </div>

                <nav>
                    <Link to="/dashboard">
                        ← Dashboard
                    </Link>
                </nav>
            </header>

            {/* Profile Card */}
            <main className="profile-width">

                <section className="panel profile-card">

                    {/* Cover */}
                    <div className="profile-cover" />

                    {/* Profile Image */}
                    <img
                        className="avatar"
                        src={
                            user.profile_image_url ||
                            "/default-avatar.png"
                        }
                        alt={`${user.name}'s profile`}
                        onError={(e) => {
                            e.currentTarget.src =
                                "/default-avatar.png";
                        }}
                    />

                    {/* Name and Role */}
                    <h2>{user.name}</h2>

                    <p>
                        {user.role === "admin"
                            ? "Administrator Account"
                            : "Personal Account"}
                    </p>

                    {/* Upload Image */}
                    <label
                        className={`upload ${
                            uploading ? "busy" : ""
                        }`}
                    >
                        {uploading
                            ? "Uploading..."
                            : "Change Profile Picture"}

                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageUpload}
                            disabled={uploading}
                        />
                    </label>

                    <small>
                        JPG, PNG or WEBP · Maximum 2 MB
                    </small>

                    {/* Messages */}
                    {message && (
                        <p className="ok" role="status">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="bad" role="alert">
                            {error}
                        </p>
                    )}

                    {/* Profile Details */}
                    <dl>

                        <div>
                            <dt>Full Name</dt>
                            <dd>{user.name}</dd>
                        </div>

                        <div>
                            <dt>Email Address</dt>
                            <dd>{user.email}</dd>
                        </div>

                        <div>
                            <dt>Account Role</dt>
                            <dd>
                                {user.role?.toUpperCase()}
                            </dd>
                        </div>

                    </dl>

                    {/* Footer */}
                    <Link
                        to="/dashboard"
                        className="btn primary"
                    >
                        Return to Dashboard
                    </Link>

                </section>

            </main>

        </div>
    );
};

export default Profile;
