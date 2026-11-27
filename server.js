require('dotenv').config();     

const express = require('express');

const app = express();

const port = process.env.port || 3000;

app.use(express.json()); //Middleware: allow express to read JSON requests bodies

//This is the first route
app.get('/', (req, res) => {
    res.send({
        message: 'Hello my dear costumers! Welcome to our mini commercial API.',
        status: 'success'
    });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});