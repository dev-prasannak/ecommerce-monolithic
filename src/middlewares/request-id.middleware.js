import { randomUUID } from "node:crypto";

const requestIdMiddleware = (req, res, next) => {
    const requestId = randomUUID();

    req.id = requestId;

    res.setHeader("X-Request-ID", requestId);

    next();
};

export default requestIdMiddleware;

