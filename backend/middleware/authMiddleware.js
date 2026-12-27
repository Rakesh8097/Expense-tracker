const jwt = require("jsonwebtoken");

// Token Verification
const verifyToken = (req,res,next)=>{
    try{
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message : "Access denied. No token provided."
            });
        }

        const token = authHeader.split(" ")[1];

        const decode = jwt.verify(token,process.env.JWT_SECRET);

        req.user = decode;

        next();

    }catch(err){
         return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

// Role-based authorization middleware
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access forbidden. You don't have permission."
            });
        }

        next();
    };
};

module.exports = {
    verifyToken,
    authorizeRoles
};