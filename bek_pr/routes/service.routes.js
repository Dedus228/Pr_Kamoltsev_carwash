const Router = require("express")
const router = new Router()
const serviceController = require("../controller/service.controller")
router.post('/service', serviceController.createService)
router.delete('/service/:id', serviceController.deleteService)
router.get('/service', serviceController.getServices)
router.get('/service/:id', serviceController.getOneService)
router.put('/service/:id', serviceController.updateService)
module.exports = router