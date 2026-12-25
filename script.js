
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editId = null;

const form = document.getElementById("expenseForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const totalDisplay = document.getElementById("total");
const expenseList = document.getElementById("expenseList");
const filterCategory = document.getElementById("filterCategory");
const filterDate = document.getElementById("filterDate");
const submitBtn = document.getElementById("submitBtn");

function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function updateTotal() {
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    totalDisplay.textContent = "₹" + total.toFixed(2);
}

function displayExpenses() {
    expenseList.innerHTML = "";

    const selectedCategory = filterCategory.value;
    const selectedDate = filterDate.value;

    const filteredExpenses = expenses.filter(expense => {
        const categoryMatch =
            selectedCategory === "All" ||
            expense.category === selectedCategory;

        const dateMatch =
            selectedDate === "" ||
            expense.date === selectedDate;

        return categoryMatch && dateMatch;
    });

    if (filteredExpenses.length === 0) {
        expenseList.innerHTML =
            '<p class="empty-message">No expenses found.</p>';
    }

    filteredExpenses.forEach(expense => {
        const item = document.createElement("div");
        item.className = "expense-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = expense.title;

        const info = document.createElement("p");
        info.className = "expense-details";
        info.textContent = expense.category + " | " + expense.date;

        const amount = document.createElement("p");
        amount.className = "expense-amount";
        amount.textContent = "₹" + expense.amount.toFixed(2);

        details.appendChild(name);
        details.appendChild(info);
        details.appendChild(amount);

        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editExpense(expense.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteExpense(expense.id));

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        item.appendChild(details);
        item.appendChild(actions);

        expenseList.appendChild(item);
    });

    updateTotal();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!title || !Number.isFinite(amount) || amount <= 0 || !category || !date) {
        alert("Please enter valid expense details.");
        return;
    }

    if (editId !== null) {
        const expense = expenses.find(item => item.id === editId);

        if (expense) {
            expense.title = title;
            expense.amount = amount;
            expense.category = category;
            expense.date = date;
        }

        editId = null;
        submitBtn.textContent = "Add Expense";
    } else {
        expenses.push({
            id: Date.now(),
            title,
            amount,
            category,
            date
        });
    }

    saveExpenses();
    displayExpenses();
    form.reset();
});

function editExpense(id) {
    const expense = expenses.find(item => item.id === id);

    if (!expense) return;

    titleInput.value = expense.title;
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    dateInput.value = expense.date;

    editId = id;
    submitBtn.textContent = "Update Expense";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function deleteExpense(id) {
    if (confirm("Are you sure you want to delete this expense?")) {
        expenses = expenses.filter(item => item.id !== id);

        if (editId === id) {
            editId = null;
            form.reset();
            submitBtn.textContent = "Add Expense";
        }

        saveExpenses();
        displayExpenses();
    }
}

filterCategory.addEventListener("change", displayExpenses);
filterDate.addEventListener("change", displayExpenses);

document.getElementById("clearFilters").addEventListener("click", function() {
    filterCategory.value = "All";
    filterDate.value = "";
    displayExpenses();
});

displayExpenses();
