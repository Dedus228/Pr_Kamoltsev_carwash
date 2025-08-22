const express = require('express');
const cors = require('cors');
const clientRouter = require('./routes/client.routes')
const cleanerRouter = require('./routes/cleaner.routes')
const discountRouter = require('./routes/discount.routes')
const orderRouter = require('./routes/order.routes')
const pricelistRouter = require('./routes/pricelist.routes')
const serviceRouter = require('./routes/service.routes')

const PORT = process.env.PORT || 3000

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api',clientRouter)
app.use('/api',discountRouter)
app.use('/api',cleanerRouter)
app.use('/api',orderRouter)
app.use('/api',pricelistRouter)
app.use('/api',serviceRouter)

app.listen(PORT, () => console.log("server start ",{PORT}))