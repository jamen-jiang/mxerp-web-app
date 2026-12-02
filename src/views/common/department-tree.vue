<script lang="tsx" setup>
import CompanyApi from '@/api/company';
import DepartmentApi from '@/api/department';
import { OrganizationTypeEnum } from '@/enums';
defineOptions({ name: 'DepartmentTree' });
const initData = () => {
  let data = {
    companies: [] as Array<BasicData.CompanyResponse>,
    departments: [] as Array<System.DepartmentResponse>,
  };
  return data;
};
const state = reactive(initData());
const emits = defineEmits(['node-click']);
const nodeProps = ({ option }: { option: Base.TreeSelectOptionResponse }) => {
  return {
    onClick() {
      if (option.type == OrganizationTypeEnum.Company) {
        emits('node-click', option.id);
      } else {
        let department = state.departments.find(x => x.id == option.id);
        emits('node-click', department?.companyId, option.id);
      }
    },
  };
};
onMounted(async () => {
  await CompanyApi.getBasicCompanies().then(res => {
    state.companies = res.data;
  });
  await DepartmentApi.getBasicDepartments().then(res => {
    state.departments = res.data;
    // state.departments.forEach(item => {
    //   item.disabled = false;
    // });
  });
});
const treeSelectOptions = computed<any>(() => {
  const options = [] as Array<Base.TreeSelectOptionResponse>;
  state.companies.forEach(item => {
    let option: Base.TreeSelectOptionResponse = {
      type: OrganizationTypeEnum.Company,
      key: `company-${item.id}`,
      id: item.id,
      label: item.name ?? undefined,
      children: generateTreeSelectOptions(OrganizationTypeEnum.Company, item.id),
    };
    options.push(option);
  });
  return options;
});
const generateTreeSelectOptions = (organizationType?: OrganizationTypeEnum | null, pKey?: number | null) => {
  let options: Array<Base.TreeSelectOptionResponse> = [];
  state.departments
    .filter(x => (organizationType == OrganizationTypeEnum.Department ? x.parentId == pKey : x.companyId == pKey && x.parentId == null))
    .forEach(item => {
      let option: Base.TreeSelectOptionResponse = {
        type: OrganizationTypeEnum.Department,
        pKey: pKey,
        key: `dept-${item.id}`,
        id: item.id,
        label: item.name ?? undefined,
        children: generateTreeSelectOptions(OrganizationTypeEnum.Department, item.id),
      };
      options.push(option);
    });
  return options.length > 0 ? options : undefined;
};
</script>

<template>
  <n-card :bordered="false" content-style="padding: 5px;" header-style="padding: 5px;" segmented>
    <n-tree show-line block-line :data="treeSelectOptions" default-expand-all :node-props="nodeProps" />
  </n-card>
</template>

<style scoped lang="scss"></style>
