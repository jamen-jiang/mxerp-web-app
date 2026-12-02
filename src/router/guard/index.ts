import type { Router } from 'vue-router';
import { createRouteGuard } from './route';
import { createProgressGuard } from './progress';
import { createDocumentTitleGuard } from './title';
import { createDictionaryGuard } from './dictionary';
import { createSocketGuard } from './socket';
import { createNotificationGuard } from './notification';
import { createEnumGuard } from './enum';
import { createAttributeGuard } from './attribute';
import { createStompStoreGuard } from './stomp';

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
  createStompStoreGuard(router);
  //createNotificationGuard(router);
}
