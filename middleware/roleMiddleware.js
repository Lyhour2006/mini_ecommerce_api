const roleMiddleware = (requiredRole) => {
    return (req, res, next) => {

        if (req.user.role !== requiredRole){
            return res.status(403).json({
                status: "error",
                message: "Access forbidden. Insufficient permission."
            });
        }

        next();
    };
};

module.exports = roleMiddleware;