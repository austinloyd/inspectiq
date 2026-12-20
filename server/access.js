import jwt from 'jsonwebtoken';
import User from './User.js';

export async function authenticate(request, response, next) {
  const authorization = request.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return response.status(401).json({ message: 'Authentication required.' });

  const secret = process.env.JWT_SECRET;
  if (!secret) return response.status(500).json({ message: 'Authentication is not configured.' });

  let payload;
  try {
    payload = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
  } catch {
    return response.status(401).json({ message: 'Authentication required.' });
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.active) {
    return response.status(401).json({ message: 'Authentication required.' });
  }
  request.user = user;
  return next();
}

export function authorizeRoles(...roles) {
  return (request, response, next) => {
    if (!request.user) return response.status(401).json({ message: 'Authentication required.' });
    if (!roles.includes(request.user.role)) {
      return response.status(403).json({ message: 'You do not have access to this resource.' });
    }
    return next();
  };
}
