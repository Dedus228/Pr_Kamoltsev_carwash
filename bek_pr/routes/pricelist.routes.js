const Router = require("express")
const router = new Router()
const pricelistController = require("../controller/pricelist.controller")
router.post('/price_list', pricelistController.createPriceList)
router.get('/price_list', pricelistController.getPriceList)
router.get('/price_list/:id', pricelistController.getOnePrice)
router.put('/price_list', pricelistController.updatePriceList)
router.delete('/price_list/:id', pricelistController.deletePriceList) 
module.exports = router