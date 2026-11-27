
const pool = require("./database");

async function testConnection() {
    try {
        const connection = await pool.getConnection();

        console.log("MySQL connected successfully!");

        connection.release();
        await pool.end();
    } catch (error) {
        console.log("MySQL connection failed!");
        console.log(error.message);
    }
}

testConnection();
