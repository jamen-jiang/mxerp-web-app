import type { Router } from 'vue-router';
import { createAttributeGuard } from './attribute';
import { createDictionaryGuard } from './dictionary';
import { createEnumGuard } from './enum';
import { createProgressGuard } from './progress';
import { createRouteGuard } from './route';
import { createSocketGuard } from './socket';
import { createDocumentTitleGuard } from './title';

/**
 * Router guard
 *
 * @param router - Router instance
 */
export function createRouterGuard(router: Router) {
  createProgressGuard(router);
  createRouteGuard(router);
  createDocumentTitleGuard(router);
  createDictionaryGuard(router);
  createSocketGuard(router);
  createEnumGuard(router);
  createAttributeGuard(router);
  //createNotificationGuard(router);
}
