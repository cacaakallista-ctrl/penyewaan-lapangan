import { Router } from 'express';
import { h } from '../utils/http.js';
import { auth } from '../middleware/auth.js';
import * as c from '../controllers/auth.controller.js';

const r = Router();
r.post('/register', h(c.register));
r.post('/login', h(c.login));
r.post('/logout', auth(), c.logout);
export default r;
