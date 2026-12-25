import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";

function Register(){
    const navigate = useNavigate();

    const [formData,setFormData] = useState({
        name : "",
        email : "",
        password : ""
    });

    const [message,setMessage] = useState("");

    const [error,setError] = useState("");

    const [loading,setLoading] = useState(false)

    const handleChange = (e)=>{
        setFormData({
            ...formData,
            [e.target.name] : e.target.value
        })
    }

    const handleSubmit = async(e)=>{
        e.preventDefault();
        setMessage("");
        setError("");
        setLoading(true);

        try{
            const response = await API.post("/auth/register",formData);

            setMessage(response.data.message);

            setTimeout(()=>{
                navigate("/login")
            },1500);

        }catch(err){
            setError(
                err.response ?.data ?.message || "Registration Failed"
            );
        }finally{
            setLoading(false);
        }
    };
    return(
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h2>Create Account</h2>
                <p>Register to manage your expenses</p>

                {message && <p className="success">{message}</p>}
                {error && <p className="error">{error}</p>}

                <input type="text" name="name" placeholder="Enter your name" value={formData.name} onChange={handleChange} required />
                <input type="email" name="email" placeholder="Enter your email" value={formData.email} onChange={handleChange} required />
                <input type="password" name="password" placeholder="Enter password" value={formData.password} onChange={handleChange} required />
                <button type="submit" disabled={loading}>{loading?"Registering":"Register"}</button>
                <p>Already have an account?<Link to="/login">Login</Link></p>
            </form>
        </div>
    )
}
export default Register;