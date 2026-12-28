
import { useCallback, useEffect, useState } from "react";
import API from "../api/axios";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    // Transactions
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search, Filter, Sort and Pagination
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [type, setType] = useState("");
    const [sort, setSort] = useState("transaction_date");
    const [order, setOrder] = useState("DESC");
    const [page, setPage] = useState(1);
    const [limit] = useState(5);
    const [hasMore, setHasMore] = useState(false);

    // Form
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

    // Messages and submission
    const [message, setMessage] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Fetch transactions
    const fetchTransactions = useCallback(async () => {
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

            const fetchedTransactions =
                response.data.transactions || [];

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
    }, [search, category, type, sort, order, page, limit, navigate]);

    // Fetch whenever filters or page change
    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    // Calculate summary
    const totalIncome = transactions
        .filter((t) => t.type === "income")
        .reduce((total, t) => total + Number(t.amount), 0);

    const totalExpenses = transactions
        .filter((t) => t.type === "expense")
        .reduce((total, t) => total + Number(t.amount), 0);

    const balance = totalIncome - totalExpenses;

    const totalFlow = totalIncome + totalExpenses;

    const expensePercentage = totalFlow > 0
        ? (totalExpenses / totalFlow) * 100
        : 0;

    // Handle form inputs
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Add or update transaction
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
        return (
            <div className="dash">
                <div className="dash-loading">
                    Loading transactions...
                </div>
            </div>
        );
    }

    return (
        <div className="dash">

            {/* Header */}
            <header className="dash-top">
                <div>
                    <h1>Expense Tracker</h1>
                    <p>Manage your money, track your progress.</p>
                </div>

                <nav>
                    <Link to="/profile">My Profile</Link>

                    <button
                        className="btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </nav>
            </header>

            {/* Passbook Summary */}
            <section className="passbook">

                <div>
                    <p>YOUR CURRENT BALANCE</p>

                    <strong>
                        ₹{balance.toFixed(2)}
                    </strong>
                </div>

                <dl>
                    <div>
                        <dt>Income</dt>
                        <dd className="in">
                            +₹{totalIncome.toFixed(2)}
                        </dd>
                    </div>

                    <div>
                        <dt>Expenses</dt>
                        <dd className="out">
                            -₹{totalExpenses.toFixed(2)}
                        </dd>
                    </div>
                </dl>

                <div
                    className="meter"
                    role="progressbar"
                    aria-label="Expense share of total income and expenses"
                    aria-valuenow={Math.round(expensePercentage)}
                    aria-valuemin="0"
                    aria-valuemax="100"
                >
                    <span
                        style={{
                            width: `${expensePercentage}%`
                        }}
                    />
                </div>

            </section>

            {/* Main Dashboard */}
            <main className="dash-grid">

                {/* Add / Edit Transaction */}
                <section className="panel">

                    <h2>
                        {editingId
                            ? "Edit Transaction"
                            : "New Transaction"}
                    </h2>

                    <form
                        className="entry"
                        onSubmit={handleSubmit}
                    >

                        <label>
                            Transaction Title

                            <input
                                type="text"
                                name="title"
                                placeholder="e.g. Monthly salary"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Amount (₹)

                            <input
                                type="number"
                                name="amount"
                                placeholder="Enter amount"
                                value={formData.amount}
                                onChange={handleChange}
                                min="0.01"
                                step="0.01"
                                required
                            />
                        </label>

                        <label>
                            Transaction Type
                        </label>

                        <div className="segmented">

                            <label className="expense">
                                <input
                                    type="radio"
                                    name="type"
                                    value="expense"
                                    checked={formData.type === "expense"}
                                    onChange={handleChange}
                                />
                                <span>Expense</span>
                            </label>

                            <label className="income">
                                <input
                                    type="radio"
                                    name="type"
                                    value="income"
                                    checked={formData.type === "income"}
                                    onChange={handleChange}
                                />
                                <span>Income</span>
                            </label>

                        </div>

                        <label>
                            Category

                            <input
                                type="text"
                                name="category"
                                placeholder="e.g. Food, Travel, Salary"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Transaction Date

                            <input
                                type="date"
                                name="transaction_date"
                                value={formData.transaction_date}
                                onChange={handleChange}
                                required
                            />
                        </label>

                        <label>
                            Description (Optional)

                            <textarea
                                name="description"
                                placeholder="Add a note..."
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                            />
                        </label>

                        <button
                            type="submit"
                            className="btn primary"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : editingId
                                    ? "Update Transaction"
                                    : "Add Transaction"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="btn"
                                onClick={handleCancel}
                            >
                                Cancel Editing
                            </button>
                        )}

                        {message && (
                            <p className="notice" role="status">
                                {message}
                            </p>
                        )}

                    </form>

                </section>

                {/* Transactions Section */}
                <section className="panel">

                    <div className="dash-top">
                        <h2>Transaction Ledger</h2>

                        <span>
                            {transactions.length} records
                        </span>
                    </div>

                    {/* Search and Filters */}
                    <div className="filters">

                        <input
                            type="text"
                            placeholder="Search transactions..."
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
                            <option value="DESC">Newest First</option>
                            <option value="ASC">Oldest First</option>
                        </select>

                    </div>

                    {/* Transaction List */}
                    <h2>My Transactions</h2>

                    {transactions.length === 0 ? (

                        <div className="empty">
                            <h3>No transactions found</h3>
                            <p>
                                Add a transaction or change your filters.
                            </p>
                        </div>

                    ) : (

                        <ul className="ledger">

                            {transactions.map((transaction) => (

                                <li key={transaction.transaction_id}>

                                    <time>
                                        {new Date(
                                            transaction.transaction_date
                                        ).toLocaleDateString("en-IN")}
                                    </time>

                                    <div className="what">
                                        <strong>
                                            {transaction.title}
                                        </strong>

                                        <small>
                                            {transaction.category}
                                            {transaction.description
                                                ? ` • ${transaction.description}`
                                                : ""}
                                        </small>
                                    </div>

                                    <div
                                        className={`amount ${
                                            transaction.type === "income"
                                                ? "in"
                                                : "out"
                                        }`}
                                    >
                                        {transaction.type === "income"
                                            ? "+"
                                            : "-"}
                                        ₹{Number(
                                            transaction.amount
                                        ).toFixed(2)}
                                    </div>

                                    <div className="actions">

                                        <button
                                            className="btn small"
                                            onClick={() =>
                                                handleEdit(transaction)
                                            }
                                            aria-label={`Edit ${transaction.title}`}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="btn small danger"
                                            onClick={() =>
                                                handleDelete(
                                                    transaction.transaction_id
                                                )
                                            }
                                            aria-label={`Delete ${transaction.title}`}
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </li>

                            ))}

                        </ul>

                    )}

                    {/* Pagination */}
                    <div className="pager">

                        <button
                            className="btn"
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                        >
                            ← Previous
                        </button>

                        <span>
                            Page {page}
                        </span>

                        <button
                            className="btn"
                            disabled={!hasMore}
                            onClick={() => setPage(page + 1)}
                        >
                            Next →
                        </button>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default Dashboard;
