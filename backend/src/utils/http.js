export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function paging(req, sortMap, defSort) {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  return {
    page, limit, offset: (page - 1) * limit,
    sort: sortMap[req.query.sort] || sortMap[defSort],  
    order: req.query.order === 'asc' ? 'ASC' : 'DESC',
    q: String(req.query.q || '').trim(),
  };
}
