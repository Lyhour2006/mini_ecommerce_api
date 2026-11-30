require('dotenv').config();     

const express = require('express');

const app = express();

const port = process.env.port || 3000;

const categoryRoutes = require('./routes/categoryRoutes'); //Import routes for categories
const productRoutes = require("./routes/productRoutes"); //Import routes for products
const userRoutes = require("./routes/userRoutes"); //Import routes for users
const loggerMiddleware = require("./middleware/loggerMiddleware");


app.use(express.json()); //Middleware: allow express to read JSON requests bodies
app.use(loggerMiddleware);
app.use("/api/categories", categoryRoutes); //Middleware: use category routes
app.use("/api/products", productRoutes); //Middleware: use product routes
app.use("/api/users", userRoutes); //Middleware: use user routes

app.use((req, res) => {
    res.status(404).json({
        status: "error",
        message: "Unknown route! Please try again."
    });
});

app.get('/', (req, res) => {
    res.send({
        status: 'success',
        message: 'Hello my dear costumers! Welcome to our mini commercial API.'
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});