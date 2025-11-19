const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const userRoutes = require("./routes/UserRoutes");
const middleware = require("./middleware/middleware");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(
  "mongodb+srv://senju050203:3lijahc0b0304@cluster0.f6xf7is.mongodb.net/Project"
);

app.use("/api", userRoutes);

app.get("/protected", middleware, (req, res) => {
    res.json({ message: "This is a protected route", user: req.user });
});

app.listen(3000, () => {
    console.log("Connected to server on port 3000");
})
