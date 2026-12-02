import { computed, reactive, ref } from 'vue';
import { useRoute } from 'vue-router';
import { defineStore } from 'pinia';
import { useLoading } from '@sa/hooks';
import { fetchGetUserInfo, fetchLogin } from '@/service/api';
import { useRouterPush } from '@/hooks/common/router';
import { localStg } from '@/utils/storage';
import { SetupStoreId } from '@/enums';
import { $t } from '@/locales';
import { useRouteStore } from '../route';
import { useTabStore } from '../tab';
import { clearAuthStorage, getToken, getUserInfo } from './shared';
import { Lock } from '@/models/base';
import UserApi from '@/api/user';
import SignEntryApi from '@/api/sign-entry';
import { useStompStore } from '../stomp';
export const useAuthStore = defineStore(SetupStoreId.Auth, () => {
  const route = useRoute();
  const authStore = useAuthStore();
  const routeStore = useRouteStore();
  const tabStore = useTabStore();
  const stompStore = useStompStore();
  const { toLogin, redirectFromLogin } = useRouterPush(false);
  const { loading: loginLoading, startLoading, endLoading } = useLoading();

  const token = ref('');

  const userInfo: System.UserResponse = reactive(getUserInfo());

  /** is super role in static route */
  // const isStaticSuper = computed(() => {
  //   const { VITE_AUTH_ROUTE_MODE, VITE_STATIC_SUPER_ROLE } = import.meta.env;

  //   return VITE_AUTH_ROUTE_MODE === 'static' && userInfo.roles.includes(VITE_STATIC_SUPER_ROLE);
  // });

  /** Is login */
  const isLogin = computed(() => Boolean(token.value));

  const lock = new Lock();

  /** Reset auth store */
  async function resetStore() {
    recordUserId();

    clearAuthStorage();

    authStore.$reset();

    if (!route.meta.constant) {
      await toLogin();
    }

    tabStore.cacheTabs();
    routeStore.resetStore();
  }

  /** Record the user ID of the previous login session Used to compare with the current user ID on next login */
  function recordUserId() {
    if (!userInfo.id) {
      return;
    }

    // Store current user ID locally for next login comparison
    localStg.set('lastLoginUserId', userInfo.id);
  }

  /**
   * Check if current login user is different from previous login user If different, clear all tabs
   *
   * @returns {boolean} Whether to clear all tabs
   */
  function checkTabClear(): boolean {
    if (!userInfo.id) {
      return false;
    }

    const lastLoginUserId = localStg.get('lastLoginUserId');

    // Clear all tabs if current user is different from previous user
    if (!lastLoginUserId || lastLoginUserId !== userInfo.id) {
      localStg.remove('globalTabs');
      tabStore.clearTabs();

      localStg.remove('lastLoginUserId');
      return true;
    }

    localStg.remove('lastLoginUserId');
    return false;
  }

  /**
   * Login
   *
   * @param userName User name
   * @param password Password
   * @param [redirect=true] Whether to redirect after login. Default is `true`
   */
  async function login(userName: string, password: string, redirect = true) {
    startLoading();

    const request: SignEntry.SignInRequest = {
      userName,
      password,
    };
    await SignEntryApi.signIn(request)
      .then(async res => {
        const pass = await loginByToken(res.data);

        if (pass) {
          await routeStore.initAuthRoute();
          // Check if the tab needs to be cleared
          const isClear = checkTabClear();
          let needRedirect = redirect;

          if (isClear) {
            // If the tab needs to be cleared,it means we don't need to redirect.
            needRedirect = false;
          }
          await redirectFromLogin(needRedirect);
          if (routeStore.isInitAuthRoute) {
            await stompStore.init();
            window.$notification?.success({
              title: $t('page.login.common.loginSuccess'),
              content: $t('page.login.common.welcomeBack', {
                userName: userInfo.name,
              }),
              duration: 4500,
            });
          }
        }
      })
      .catch(() => {
        resetStore();
      });
    endLoading();
  }

  async function refreshToken() {
    await lock.acquire();

    const refreshToken = localStg.get('refreshToken') || '';
    const refreshTokenMethod = SignEntryApi.refreshToken(refreshToken);
    // set the refreshToken role, so that the request will not be intercepted
    refreshTokenMethod.meta = {
      authRole: 'refreshToken',
    };
    try {
      const { data } = await refreshTokenMethod;
      localStg.set('token', data.token);
      localStg.set('refreshToken', data.refreshToken);
      token.value = data.token;
    } catch (error) {
      await resetStore();
      throw error;
    }

    // let success = false;
    // const { data, isSuccess } = await SignEntryApi.refreshToken(refreshToken);
    // if (!isSuccess || !data) {
    //   await resetStore();
    //   success = false;
    // } else {
    //   await loginByToken(data);
    //   success = true;
    // }
    lock.release();
    // return success;
    // const { data, isSuccess } = await SignEntryApi.refreshToken(refreshToken);
    // if (!isSuccess) {
    //   await resetStore();
    //   return false;
    // } else {
    //   await loginByToken(data);
    //   return true;
    // }
  }

  async function loginByToken(loginToken: Api.Auth.LoginToken) {
    // 1. stored in the localStorage, the later requests need it in headers
    localStg.set('token', loginToken.token);
    localStg.set('refreshToken', loginToken.refreshToken);

    // 2. get user info
    const { data, isSuccess } = await UserApi.getCurrentUser();

    if (isSuccess) {
      localStg.set('userInfo', data);

      token.value = loginToken.token;

      Object.assign(userInfo, data);

      return true;
    }
    return false;
  }

  // async function getUserInfo() {
  //   const { data: info, error } = await fetchGetUserInfo();

  //   if (!error) {
  //     // update store
  //     Object.assign(userInfo, info);

  //     return true;
  //   }

  //   return false;
  // }
  async function logOut() {
    const refreshToken = localStg.get('refreshToken') || '';
    await SignEntryApi.signOut(refreshToken);
    await resetStore();
  }
  async function initUserInfo() {
    const maybeToken = getToken();

    if (maybeToken) {
      token.value = maybeToken;
      //const pass = await getUserInfo();

      // if (!pass) {
      //   resetStore();
      // }
    }
  }

  return {
    token,
    userInfo,
    // isStaticSuper,
    isLogin,
    loginLoading,
    resetStore,
    login,
    initUserInfo,
    refreshToken,
    logOut,
  };
});
