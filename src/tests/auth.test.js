import request from "supertest";

import app from "../app";

describe("Auth API", () => {
    it("returns 401 when accessing /me without a token", async () => {
        const res = await request(app).get("/api/auth/me");

        expect(res.status).toBe(401);
    });
});

