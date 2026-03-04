"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const route_controller_1 = require("../controllers/route.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const client_1 = require("@prisma/client");
const router = (0, express_1.Router)();
router.get('/', route_controller_1.getRoutes);
router.get('/:id/price', route_controller_1.getRoutePrice);
router.use(auth_middleware_1.authenticateToken);
router.post('/', (0, auth_middleware_1.requireRole)([client_1.Role.ADMIN]), [
    (0, express_validator_1.body)('name').notEmpty(),
    (0, express_validator_1.body)('origin').notEmpty(),
    (0, express_validator_1.body)('destination').notEmpty(),
    (0, express_validator_1.body)('distance_km').isNumeric(),
    (0, express_validator_1.body)('price').isNumeric(),
    (0, express_validator_1.body)('vehicle_type').notEmpty(),
], route_controller_1.createRoute);
router.patch('/:id', (0, auth_middleware_1.requireRole)([client_1.Role.ADMIN]), route_controller_1.updateRoute);
router.delete('/:id', (0, auth_middleware_1.requireRole)([client_1.Role.ADMIN]), route_controller_1.deleteRoute);
exports.default = router;
//# sourceMappingURL=route.routes.js.map