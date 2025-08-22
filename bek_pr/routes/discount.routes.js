const Router = require("express")
const router = new Router()
const discountController = require("../controller/discount.controller")
router.post('/discount', discountController.createDiscount)
router.get('/discount', discountController.getDiscounts)
router.get('/discount/:id', discountController.getOneDiscount)
router.put('/discount', discountController.updateDiscount)
router.delete('/discount/:id', discountController.deleteDiscount)
module.exports = router