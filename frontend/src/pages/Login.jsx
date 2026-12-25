import { useState } from "react";
import { Link,useNavigate } from "react-router-dom";
import API from "../api/axios";

function Login(){
    const navigate = useNavigate();
    const [formData,setFormData] = useState({
        email : "",
        password : ""
    })
    const [error,setError] = useState("");
    const [loading,setLoading] = useState(false);
    const handleChange = (e)=>{
        setFormData({
            ...formData,
            [e.target.name] : e.target.value
        })
    }
    const handleSubmit = async(e)=>{
        e.preventDefault();
        setError("");
        setLoading(true);

        try{
            const response = await API.post("auth/login",formData);

            // Save JWT token
            localStorage.setItem("token",response.data.token);

            // Save user information
            localStorage.setItem("user",JSON.stringify(response.data.user));

            // Navigate to Dashboard
            navigate("/dashboard");

        }catch(err){
            setError(err.response?.data?.message || "Login failed")
        }finally{
            setLoading(false);
        }
    }
    return(
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h2>Welcome Back!</h2>
                <p>Login to manage your expenses</p>
                <input type="email" name="email" placeholder="Enter your Email" value={formData.email} onChange={handleChange} required/>
                <input type="password" name="password" placeholder="Enter password" value={formData.password} onChange={handleChange} required />
                <button type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
                <p>
                    Don't have an account?{" "}
                    <Link to="/register">Register</Link>
                </p>
            </form>
        </div>
    )
}
export default Login;