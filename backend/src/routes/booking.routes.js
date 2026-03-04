"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const booking_controller_1 = require("../controllers/booking.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticateToken);
router.post('/', [
    (0, express_validator_1.body)('route_id').notEmpty(),
    (0, express_validator_1.body)('pickup_time').isISO8601(),
    (0, express_validator_1.body)('passengers').isInt({ min: 1, max: 8 }),
], booking_controller_1.createBooking);
router.get('/', booking_controller_1.getBookings);
router.get('/:id', booking_controller_1.getBookingById);
router.post('/:id/cancel', booking_controller_1.cancelBooking);
exports.default = router;
//# sourceMappingURL=booking.routes.js.map