const express = require("express");
const app = express();

// DB connection
require("./db");

// Model
const Book = require("./models/Book");

// Middleware
app.use(express.json());

// ✅ TEST ROUTE
app.get("/", (req, res) => {
  res.send("Library API is running");
});

// ✅ CREATE BOOK
app.post("/books", async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ✅ GET ALL BOOKS
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

// ✅ SERVER LISTEN (LAST LINE)
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
// GET ALL BOOKS
app.get("/books", async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// UPDATE BOOK (PUT)
app.put("/books/:id", async (req, res) => {
  try {
    const { availableCopies, category } = req.body;

    // Negative stock prevention
    if (availableCopies !== undefined && availableCopies < 0) {
      return res.status(400).json({
        message: "availableCopies cannot be negative"
      });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          ...(availableCopies !== undefined && { availableCopies }),
          ...(category && { category })
        }
      },
      { new: true }
    );

    // Book not found
    if (!updatedBook) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json(updatedBook);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});