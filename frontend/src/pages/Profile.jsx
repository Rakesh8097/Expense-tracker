
import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "https://expense-tracker-91r5.onrender.com";

const Profile = () => {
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
            setError(
                err.response?.data?.message ||
                "Unable to fetch profile"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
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
            setError("Only JPG, PNG and WEBP images are allowed.");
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

            setMessage("Profile image updated successfully!");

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

    if (loading) {
        return <p>Loading profile...</p>;
    }

    if (error && !user) {
        return <p>{error}</p>;
    }

    return (
        <div>
            <h2>My Profile</h2>

            {user && (
                <div>
                    <img
                        src={user.profile_image_url || "/default-avatar.png"}
                        alt="Profile"
                        width="130"
                        height="130"
                        style={{
                            borderRadius: "50%",
                            objectFit: "cover"
                        }}
                    />

                    <h3>{user.name}</h3>

                    <p>Email: {user.email}</p>

                    <p>Role: {user.role}</p>

                    <br />

                    <label htmlFor="profileImage">
                        {uploading ? "Uploading..." : "Change Profile Image"}
                    </label>

                    <br /><br />

                    <input
                        type="file"
                        id="profileImage"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        disabled={uploading}
                    />

                    {message && (
                        <p style={{ color: "green" }}>
                            {message}
                        </p>
                    )}

                    {error && (
                        <p style={{ color: "red" }}>
                            {error}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default Profile;
