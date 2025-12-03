const express = require("express");
const controller = require("./controllers/trackingController");

const router = express.Router();

router.get("/trackings", controller.getAllTracking);
router.get("/trackings/:bus_id", controller.getTrackingByBus);
router.post("/trackings", controller.createOrUpdateTracking);
router.delete("/trackings/:bus_id", controller.deleteTracking);

module.exports = router;
