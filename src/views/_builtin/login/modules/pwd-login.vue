<script setup lang="ts">
import { computed, reactive } from 'vue';
import { loginModuleRecord } from '@/constants/app';
import { $t } from '@/locales';
<<<<<<< HEAD
import { localStg } from '@/utils/storage';
=======
import { useAuthStore } from '@/store/modules/auth';
import { useFormRules, useNaiveForm } from '@/hooks/common/form';
import { useRouterPush } from '@/hooks/common/router';
>>>>>>> 2bae6cd7 (style(projects): sort imports across src)

defineOptions({
  name: 'PwdLogin'
});

const authStore = useAuthStore();
const { toggleLoginModule } = useRouterPush();
const { formRef, validate } = useNaiveForm();

interface FormModel {
  userName: string;
  password: string;
}

const model: FormModel = reactive({
  userName: '',
  password: '',
});

const rules = computed<Record<keyof FormModel, App.Global.FormRule[]>>(() => {
  const { formRules } = useFormRules(); // inside computed to make locale reactive

  return {
    userName: formRules.userName,
    password: formRules.pwd,
  };
});

const rememberMe = ref(localStg.get('rememberMe') ?? false);
if (rememberMe.value) {
  model.userName = localStg.get('userName') ?? '';
  model.password = localStg.get('password') ?? '';
}

async function handleSubmit() {
  await validate();
  if (rememberMe.value) {
    localStg.set('userName', model.userName);
    localStg.set('password', model.password);
    localStg.set('rememberMe', rememberMe.value);
  } else {
    localStg.remove('userName');
    localStg.remove('password');
    localStg.remove('rememberMe');
  }
  await authStore.login(model.userName, model.password);
}
const keyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleSubmit();
  }
};
onMounted(() => {
  window.addEventListener('keydown', keyDown);
});
onUnmounted(() => {
  window.removeEventListener('keydown', keyDown, false);
});
</script>

<template>
  <NForm ref="formRef" :model="model" :rules="rules" size="large" :show-label="false">
    <NFormItem path="userName">
      <NInput v-model:value="model.userName" :placeholder="$t('page.login.common.userNamePlaceholder')" />
    </NFormItem>
    <NFormItem path="password">
      <NInput v-model:value="model.password" type="password" show-password-on="click" :placeholder="$t('page.login.common.passwordPlaceholder')" />
    </NFormItem>
    <NSpace vertical :size="24">
      <div class="flex-y-center justify-between">
        <NCheckbox v-model:checked="rememberMe">{{ $t('page.login.pwdLogin.rememberMe') }}</NCheckbox>
        <!-- <NButton quaternary>{{ $t('page.login.pwdLogin.forgetPassword') }}</NButton> -->
      </div>
      <NButton type="primary" size="large" block round :loading="authStore.loginLoading" @click="handleSubmit">
        {{ $t('common.confirm') }}
      </NButton>
      <!--
 <div class="flex-y-center justify-between gap-12px">
        <NButton class="flex-1" block @click="toggleLoginModule('code-login')">
          {{ $t(loginModuleRecord['code-login']) }}
        </NButton>
        <NButton class="flex-1" block @click="toggleLoginModule('register')">
          {{ $t(loginModuleRecord.register) }}
        </NButton>
      </div> 
-->
    </NSpace>
  </NForm>
</template>

<style scoped></style>
