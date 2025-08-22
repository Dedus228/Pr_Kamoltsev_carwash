const Router = require("express")
const router = new Router()
const cleanerController = require("../controller/cleaner.controller")
router.put('/cleaner', cleanerController.updateCleanerBox)
router.post('/cleaner', cleanerController.createCleaner)
router.get('/cleaner', cleanerController.getCleaners)
router.get('/cleaner/:id', cleanerController.getOneCleaner)

module.exports = router