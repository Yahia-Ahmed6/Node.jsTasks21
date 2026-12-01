import Session from "../models/Session.js";

export default async function checkAuth(req, res, next) {
  const sessionId = req.cookies.movie_session;
  const session = await Session.validateSession(sessionId);
  if (!session) {
    return res.status(401).json({
      error: "invalid session",
    });
  }
  req.user = session.user;
  next();
}