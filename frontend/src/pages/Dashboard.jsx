
import { useEffect, useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search, Filter, Sort and Pagination states
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [type, setType] = useState("");
    const [sort, setSort] = useState("transaction_date");
    const [order, setOrder] = useState("DESC");
    const [page, setPage] = useState(1);
    const [limit] = useState(5);
    const [hasMore, setHasMore] = useState(false);

    const initialFormData = {
        title: "",
        amount: "",
        type: "expense",
        category: "",
        transaction_date: "",
        description: ""
    };

    const [formData, setFormData] = useState(initialFormData);
    const [editingId, setEditingId] = useState(null);

    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Fetch transactions with search, filters, sorting and pagination
    const fetchTransactions = async () => {
        try {
            const token = localStorage.getItem("token");

            const response = await API.get("/transactions", {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                params: {
                    q: search,
                    category,
                    type,
                    sort,
                    order,
                    page,
                    limit
                }
            });

            const fetchedTransactions = response.data.transactions;

            setTransactions(fetchedTransactions);

            setHasMore(fetchedTransactions.length === limit);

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

    // Fetch when filters or page change
    useEffect(() => {
        fetchTransactions();
    }, [search, category, type, sort, order, page]);

    // Calculate summary
    const totalIncome = transactions
        .filter((t) => t.type === "income")
        .reduce((total, t) => total + Number(t.amount), 0);

    const totalExpenses = transactions
        .filter((t) => t.type === "expense")
        .reduce((total, t) => total + Number(t.amount), 0);

    const balance = totalIncome - totalExpenses;

    // Handle form inputs
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Add or Update transaction
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setSubmitting(true);

        try {
            const token = localStorage.getItem("token");

            if (editingId) {
                await API.put(
                    `/transactions/${editingId}`,
                    formData,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setMessage("Transaction updated successfully!");
                setEditingId(null);

            } else {
                await API.post("/transactions", formData, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setMessage("Transaction added successfully!");
            }

            setFormData(initialFormData);

            await fetchTransactions();

        } catch (error) {
            console.error("Error saving transaction:", error);

            setMessage(
                error.response?.data?.message ||
                "Failed to save transaction"
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Delete transaction
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");

            await API.delete(`/transactions/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setMessage("Transaction deleted successfully!");

            await fetchTransactions();

        } catch (error) {
            console.error("Error deleting transaction:", error);

            setMessage(
                error.response?.data?.message ||
                "Failed to delete transaction"
            );
        }
    };

    // Edit transaction
    const handleEdit = (transaction) => {
        setEditingId(transaction.transaction_id);

        setFormData({
            title: transaction.title,
            amount: transaction.amount,
            type: transaction.type,
            category: transaction.category,
            transaction_date: transaction.transaction_date
                ? transaction.transaction_date.split("T")[0]
                : "",
            description: transaction.description || ""
        });

        setMessage("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Cancel editing
    const handleCancel = () => {
        setEditingId(null);
        setFormData(initialFormData);
        setMessage("");
    };

    // Logout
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

            <Link to="/profile">My Profile</Link>

            {/* Summary Cards */}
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

            {/* Add / Edit Transaction Form */}
            <h2>
                {editingId ? "Edit Transaction" : "Add New Transaction"}
            </h2>

            <form
                onSubmit={handleSubmit}
                className="transaction-form"
            >

                <input
                    type="text"
                    name="title"
                    placeholder="Transaction Title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />

                <input
                    type="number"
                    name="amount"
                    placeholder="Amount"
                    value={formData.amount}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                />

                <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                </select>

                <input
                    type="text"
                    name="category"
                    placeholder="Category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                />

                <input
                    type="date"
                    name="transaction_date"
                    value={formData.transaction_date}
                    onChange={handleChange}
                    required
                />

                <textarea
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleChange}
                />

                <button type="submit" disabled={submitting}>
                    {submitting
                        ? "Saving..."
                        : editingId
                            ? "Update Transaction"
                            : "Add Transaction"}
                </button>

                {editingId && (
                    <button type="button" onClick={handleCancel}>
                        Cancel
                    </button>
                )}

                {message && <p>{message}</p>}

            </form>

            {/* Search and Filters */}
            <h2>Search & Filter Transactions</h2>

            <div className="filter-container">

                <input
                    type="text"
                    placeholder="Search by title..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                    }}
                />

                <input
                    type="text"
                    placeholder="Filter by category..."
                    value={category}
                    onChange={(e) => {
                        setCategory(e.target.value);
                        setPage(1);
                    }}
                />

                <select
                    value={type}
                    onChange={(e) => {
                        setType(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="">All Types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                </select>

                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                >
                    <option value="transaction_date">Date</option>
                    <option value="amount">Amount</option>
                    <option value="title">Title</option>
                </select>

                <select
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                >
                    <option value="DESC">Descending</option>
                    <option value="ASC">Ascending</option>
                </select>

            </div>

            {/* Transactions Table */}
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
                            <th>Action</th>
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

                                <td>
                                    <button
                                        onClick={() => handleEdit(transaction)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() =>
                                            handleDelete(
                                                transaction.transaction_id
                                            )
                                        }
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>

                </table>
            )}

            {/* Pagination */}
            <div style={{ marginTop: "20px" }}>

                <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                >
                    Previous
                </button>

                <span style={{ margin: "0 15px" }}>
                    Page {page}
                </span>

                <button
                    disabled={!hasMore}
                    onClick={() => setPage(page + 1)}
                >
                    Next
                </button>

            </div>

        </div>
    );
}

export default Dashboard;
