// Express 4 doesn't pass a rejected promise from an async route handler to the error
// middleware, and Node then exits on the unhandled rejection: one failed query would take the
// whole API down. Wrapping a handler in this sends its errors to the error middleware instead,
// which answers 500 and keeps the server running.
export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
