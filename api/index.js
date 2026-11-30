import app from '../server/server.js';

/**
 * Vercel Serverless Function entry point
 * Bridges incoming serverless HTTP requests to the Express application
 */
export default function handler(req, res) {
  return app(req, res);
}
