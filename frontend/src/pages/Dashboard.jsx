
import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get("/transactions", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setTransactions(response.data);

            } catch (error) {
                console.error("Error fetching transactions:", error);

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    navigate("/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchTransactions();
    }, [navigate]);

    const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((total, t) => total + Number(t.amount), 0);

    const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((total, t) => total + Number(t.amount), 0);

    const balance = totalIncome - totalExpenses;

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    if (loading) {
        return <h2>Loading transactions...</h2>;
    }

    return (
        <div style={{ padding: "30px" }}>
            <h1>Expense Tracker Dashboard</h1>

            <div className="summary-container">

    <div className="summary-card income">
        <h3>Total Income</h3>
        <h2>₹{totalIncome.toFixed(2)}</h2>
    </div>

    <div className="summary-card expense">
        <h3>Total Expenses</h3>
        <h2>₹{totalExpenses.toFixed(2)}</h2>
    </div>

    <div className="summary-card balance">
        <h3>Balance</h3>
        <h2>₹{balance.toFixed(2)}</h2>
    </div>

    </div>
        <button onClick={handleLogout}>
            Logout
        </button>

        <h2>My Transactions</h2>

        {transactions.length === 0 ? (
            <p>No transactions found.</p>
            ) : (
            <table border="1" cellPadding="10">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Amount</th>
                        <th>Type</th>
                        <th>Category</th>
                        <th>Date</th>
                    </tr>
                </thead>

                <tbody>
                    {transactions.map((transaction) => (
                        <tr key={transaction.transaction_id}>
                             <td>{transaction.title}</td>
                            <td>₹{transaction.amount}</td>
                            <td>{transaction.type}</td>
                            <td>{transaction.category}</td>
                            <td>
                                {new Date(
                                    transaction.transaction_date
                                ).toLocaleDateString("en-IN")}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
    );
}

export default Dashboard;
