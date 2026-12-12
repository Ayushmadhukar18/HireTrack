import { Router } from 'express';
import * as apps from '../controllers/application.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  listApplicationsQuery,
  moveApplicationSchema,
  remindersQuery,
  updateApplicationSchema,
} from '../validators/application.schema.js';
import { idParams } from '../validators/common.js';

const router = Router();
router.use(requireAuth);

router.get('/', validate({ query: listApplicationsQuery }), apps.listApplications);
router.post('/', validate({ body: createApplicationSchema }), apps.createApplication);
router.get('/board', validate({ query: listApplicationsQuery }), apps.getBoard);
router.get('/reminders', validate({ query: remindersQuery }), apps.getReminders);
router.get('/export', apps.exportApplications);

router.get('/:id', validate({ params: idParams }), apps.getApplication);
router.patch('/:id', validate({ params: idParams, body: updateApplicationSchema }), apps.updateApplication);
router.delete('/:id', validate({ params: idParams }), apps.deleteApplication);
router.patch('/:id/move', validate({ params: idParams, body: moveApplicationSchema }), apps.moveApplication);

export default router;
