"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    res.json({ message: 'User routes to be implemented' });
});
exports.default = router;
//# sourceMappingURL=user.routes.js.map