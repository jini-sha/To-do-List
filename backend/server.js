const path = require('path')
require('dotenv').config({ path: __dirname + '/.env' });
const cors = require('cors')
const express = require('express')
const mainRouter = require('./routes/index');
const connectDB = require('./utils/db')
const errorHandler = require('./middlewares/error.middleware');

const app = express();
app.use(express.json())
app.use(cors({
    origin: 'http://127.0.0.1:5500'
}));

app.use('/api', mainRouter);


const PORT = process.env.PORT
app.use('/static', express.static(path.join(__dirname, "../frontend")));
app.use(errorHandler);
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Database running on port ${PORT}`)
    })
})
