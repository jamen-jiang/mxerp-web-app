import type { RouteMeta } from 'vue-router';
import ElegantVueRouter from '@elegant-router/vue/vite';
import type { RouteKey } from '@elegant-router/types';

export function setupElegantRouter() {
  return ElegantVueRouter({
    layouts: {
      base: 'src/layouts/base-layout/index.vue',
      blank: 'src/layouts/blank-layout/index.vue',
    },
    // customRoutes: {
    //   names: [
    //     'about',
    //     'basic-data_attribute-detail',
    //     'basic-data_company-detail',
    //     'basic-data_sales-sku-detail',
    //     'basic-data_sales-spu-detail',
    //     'basic-data_sku-detail',
    //     'basic-data_spu-detail',
    //     'basic-data_store-detail',
    //     'event_order-event-detail',
    //     'pmc_external-leave-stock-order-detail',
    //     'purchase_purchase-batch-detail',
    //     'purchase_purchase-order-detail',
    //     'purchase-requisition_purchase-requisition-order-detail',
    //     'sales_bulk-order-detail',
    //     'sales_leave-warehouse-order-detail',
    //     'sales_retail-order-detail',
    //     'warehouse_enter-stock-order-detail',
    //     'warehouse_inventory-order-detail',
    //     'warehouse_leave-stock-batch-detail',
    //     'warehouse_leave-stock-order-detail',
    //   ],
    // },
    routePathTransformer(routeName, routePath) {
      const key = routeName as RouteKey;

      if (key === 'login') {
        const modules: UnionKey.LoginModule[] = ['pwd-login', 'code-login', 'register', 'reset-pwd', 'bind-wechat'];

        const moduleReg = modules.join('|');

        return `/login/:module(${moduleReg})?`;
      }

      return routePath;
    },
    onRouteMetaGen(routeName) {
      const key = routeName as RouteKey;

      const constantRoutes: RouteKey[] = ['login', '403', '404', '500'];

      const meta: Partial<RouteMeta> = {
        title: key,
        i18nKey: `route.${key}` as App.I18n.I18nKey,
      };

      if (constantRoutes.includes(key)) {
        meta.constant = true;
        meta.hideInMenu = true;
      }

      return meta;
    },
  });
}
