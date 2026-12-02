<script lang="tsx" setup>
import RoutingApi from '@/api/routing';
import WorkStepApi from '@/api/work-step';
import RoutingStepForm from './routing-step-form.vue';
import { Columns } from '@/components/table/types';
import { FormInst, FormRules } from 'naive-ui';
import { useDraggable } from 'vue-draggable-plus';
defineOptions({ name: 'RoutingForm' });
const emits = defineEmits(['refresh']);
type StepRow = BasicData.RoutingStepPayload & { uid: number; workStepCode?: string; workStepName?: string; departmentName?: string };
let uidSeed = 0;
const initData = () => {
  let data = {
    modal: {
      title: '',
      show: false,
      width: 1000,
    },
    form: {} as BasicData.RoutingPayload,
    steps: [] as Array<StepRow>,
    checkedSteps: [] as Array<number | string>,
    workSteps: [] as Array<BasicData.WorkStepResponse>,
    editIndex: -1,
  };
  return data;
};
const state = reactive(initData());
const ruleFormRef = ref<FormInst>();
const routingStepFormRef = ref();
// 工序子表的 DOM 容器：拖拽需拿到 naive-ui 内部渲染的 tbody
const stepsTableEl = ref<HTMLElement>();
const stepsRef = toRef(state, 'steps');
const { start: startStepDraggable } = useDraggable<StepRow>(null, stepsRef, {
  immediate: false,
  animation: 150,
  handle: '.drag-handle',
  ghostClass: 'routing-step-ghost',
  onEnd: () => {
    state.checkedSteps = [];
  },
});
// 把 Sortable 挂到当前渲染出来的 tbody 上（表格为空时 tbody 不存在，需等有数据再挂）
const mountStepDraggable = async () => {
  await nextTick();
  const tbody = stepsTableEl.value?.querySelector<HTMLElement>('.n-data-table-tbody');
  if (!tbody) return;
  startStepDraggable(tbody);
};
watch(
  () => [state.modal.show, state.steps.length],
  async () => {
    if (!state.modal.show) return;
    await mountStepDraggable();
  },
  { flush: 'post' },
);
const rules = reactive<FormRules>({
  code: [
    { type: 'string', required: true, message: '请输入路线代码', trigger: 'blur' },
    { max: 50, message: '不能多于50个字符', trigger: 'blur' },
  ],
  name: [
    { type: 'string', required: true, message: '请输入路线名称', trigger: 'blur' },
    { max: 200, message: '不能多于200个字符', trigger: 'blur' },
  ],
});
const findWorkStep = (workStepId?: number | null) => state.workSteps.find(x => x.id == workStepId);
// 工序行展示用的代码/名称/部门：优先用后端带回的值（工序被停用后仍能显示），否则按 WorkStepId 查基础数据
const stepCode = (row: StepRow) => row.workStepCode ?? findWorkStep(row.workStepId)?.code ?? '';
const stepName = (row: StepRow) => row.workStepName ?? findWorkStep(row.workStepId)?.name ?? '';
const stepDepartment = (row: StepRow) => row.departmentName ?? findWorkStep(row.workStepId)?.departmentName ?? '';
const stepColumns: Columns<StepRow> = [
  {
    type: 'selection',
    width: 30,
    fixed: 'left',
  },
  {
    key: 'sequence',
    title: '序号',
    width: 80,
    align: 'center',
    render: (_, index) => {
      return (
        <span class="drag-handle inline-flex cursor-move select-none items-center gap-1" title="按住拖动可调整顺序">
          <SvgIcon icon="fluent-re-order-dots-vertical-24-regular" class="text-16px opacity-40 leading-none" />
          <span>{index + 1}</span>
        </span>
      );
    },
  },
  {
    key: 'workStepCode',
    title: '工序代码',
    width: 130,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => stepCode(row),
  },
  {
    key: 'workStepName',
    title: '工序名称',
    width: 150,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => stepName(row),
  },
  {
    key: 'departmentName',
    title: '部门',
    width: 130,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
    render: row => stepDepartment(row),
  },
  {
    key: 'isMust',
    title: '必做',
    width: 70,
    align: 'center',
    render: row => {
      return <QSwitch value={row.isMust} disabled />;
    },
  },
  {
    key: 'timeInMins',
    title: '工时(分)',
    width: 90,
    align: 'center',
    render: row => row.timeInMins ?? '',
  },
  {
    key: 'remark',
    title: '备注',
    minWidth: 120,
    align: 'center',
    ellipsis: {
      tooltip: true,
    },
  },
  {
    key: 'action',
    title: '操作',
    width: 70,
    align: 'center',
    fixed: 'right',
    render: (row, index) => {
      return (
        <NSpace justify="center" size={4}>
          <QButton size="tiny" type="danger" quaternary icon="fluent-delete-28-regular" onClick={() => removeStep(index)} />
        </NSpace>
      );
    },
  },
];
// 打开弹窗
const openDialog = async (id: number | undefined) => {
  Object.assign(state, initData());
  state.modal.show = true;
  if (id) {
    state.modal.title = '修改工艺路线';
    await detail(id);
  } else {
    state.modal.title = '添加工艺路线';
  }
  await init();
};
// 关闭弹窗
const closeDialog = () => {
  state.modal.show = false;
};
const detail = async (id: number) => {
  await RoutingApi.detail(id).then(res => {
    state.form = {
      id: res.data.id,
      code: res.data.code ?? '',
      name: res.data.name ?? '',
      remark: res.data.remark ?? null,
    };
    state.steps = (res.data.routingSteps ?? []).map(item => {
      uidSeed += 1;
      return {
        uid: uidSeed,
        workStepId: item.workStepId ?? null,
        sequence: item.sequence ?? 0,
        isMust: item.isMust ?? false,
        timeInMins: item.timeInMins ?? null,
        remark: item.remark ?? null,
        workStepCode: item.workStepCode ?? undefined,
        workStepName: item.workStepName ?? undefined,
        departmentName: item.departmentName ?? undefined,
      };
    });
  });
};
/** 加载基础数据 */
const init = async () => {
  await WorkStepApi.getBasicWorkSteps().then(res => {
    state.workSteps = res.data;
  });
};
// 删除单行工序
const removeStep = (index: number) => {
  state.steps.splice(index, 1);
  state.checkedSteps = [];
};
// 删除勾选工序
const removeSteps = () => {
  if (state.checkedSteps.length <= 0) {
    window.$message?.error('请选择工序!');
    return;
  }
  state.steps = state.steps.filter(x => !state.checkedSteps.includes(x.uid));
  state.checkedSteps = [];
};
// 添加工序
const showAddStepForm = () => {
  state.editIndex = -1;
  const existsIds = state.steps.map(x => x.workStepId).filter((x): x is number => x != null);
  routingStepFormRef.value.openDialog(undefined, state.workSteps, existsIds);
};
// 修改工序
const showEditStepForm = () => {
  if (state.checkedSteps.length <= 0) {
    window.$message?.error('请选择工序!');
    return;
  }
  if (state.checkedSteps.length > 1) {
    window.$message?.error('只能选择一个工序!');
    return;
  }
  state.editIndex = state.steps.findIndex(x => x.uid === state.checkedSteps[0]);
  const existsIds = state.steps.filter((_, index) => index !== state.editIndex).map(x => x.workStepId).filter((x): x is number => x != null);
  routingStepFormRef.value.openDialog(state.steps[state.editIndex], state.workSteps, existsIds);
};
// 子表单回填一行工序
const handleSaveStep = (model: BasicData.RoutingStepPayload, isEdit: boolean) => {
  const workStep = findWorkStep(model.workStepId);
  const row: StepRow = {
    ...model,
    uid: isEdit && state.editIndex >= 0 ? state.steps[state.editIndex].uid : ++uidSeed,
    workStepCode: workStep?.code ?? undefined,
    workStepName: workStep?.name ?? undefined,
    departmentName: workStep?.departmentName ?? undefined,
  };
  if (isEdit) {
    if (state.editIndex >= 0) {
      state.steps[state.editIndex] = row;
    }
  } else {
    state.steps.push(row);
  }
  state.checkedSteps = [];
};
const save = async () => {
  if (!ruleFormRef.value) return;
  await ruleFormRef.value.validate(async error => {
    if (!error) {
      if (state.steps.length <= 0) {
        window.$message?.error('请至少添加一道工序!');
        return;
      }
      if (state.steps.some(x => !x.workStepId)) {
        window.$message?.error('请选择工序!');
        return;
      }
      const workStepIds = state.steps.map(x => x.workStepId);
      if (new Set(workStepIds).size !== workStepIds.length) {
        window.$message?.error('工序不允许重复!');
        return;
      }
      const payload: BasicData.RoutingPayload = {
        id: state.form.id,
        code: state.form.code,
        name: state.form.name,
        remark: state.form.remark,
        steps: state.steps.map((item, index) => {
          return {
            workStepId: item.workStepId,
            sequence: index + 1,
            isMust: item.isMust ?? false,
            timeInMins: item.timeInMins ?? null,
            remark: item.remark ?? null,
          };
        }),
      };
      if (state.form.id) {
        await RoutingApi.modify(payload);
      } else {
        await RoutingApi.add(payload);
      }
      window.$message?.success('保存成功!');
      emits('refresh');
      closeDialog();
    }
  });
};
// 暴露变量
defineExpose({
  openDialog,
});
onMounted(() => {});
</script>

<template>
  <q-modal :title="state.modal.title" v-model:show="state.modal.show" :width="state.modal.width">
    <template #buttons>
      <n-popconfirm @positive-click="save">
        <template #trigger>
          <q-button type="primary" icon="fluent-save-28-regular">保存</q-button>
        </template>
        是否保存?
      </n-popconfirm>
    </template>
    <n-form ref="ruleFormRef" :model="state.form" :rules="rules" label-width="100px">
      <n-grid :x-gap="10">
        <n-form-item-gi :span="8" label="路线代码" path="code">
          <n-input v-model:value="state.form.code" placeholder="请输入路线代码" :disabled="state.form.id ? true : false" />
        </n-form-item-gi>
        <n-form-item-gi :span="8" label="路线名称" path="name">
          <n-input v-model:value="state.form.name" placeholder="请输入路线名称" />
        </n-form-item-gi>
        <n-form-item-gi :span="8" label="备注" path="remark">
          <n-input v-model:value="state.form.remark" />
        </n-form-item-gi>
        <n-form-item-gi :span="24" :show-label="false">
          <div ref="stepsTableEl" style="width: 100%">
            <div class="tip">工序顺序按列表从上到下排列：按住「序号」列的手柄可拖动调整顺序。</div>
            <q-table
              :data="state.steps"
              :columns="stepColumns"
              :row-key="(row: StepRow) => row.uid"
              v-model:checked-row-keys="state.checkedSteps"
              :height="320"
              :flex-height="false"
            >
              <template #buttons>
                <q-button type="primary" icon="fluent-apps-add-in-24-regular" @click="showAddStepForm">添加工序</q-button>
                <q-button type="warning" icon="fluent-draw-shape-24-regular" @click="showEditStepForm">修改工序</q-button>
                <n-popconfirm @positive-click="removeSteps()">
                  <template #trigger>
                    <q-button type="danger" icon="fluent-delete-28-regular">删除工序</q-button>
                  </template>
                  是否删除工序?
                </n-popconfirm>
              </template>
            </q-table>
          </div>
        </n-form-item-gi>
      </n-grid>
    </n-form>
    <routing-step-form ref="routingStepFormRef" @save="handleSaveStep"></routing-step-form>
  </q-modal>
</template>

<style scoped lang="scss">
.tip {
  padding: 0 0 6px 4px;
  font-size: 12px;
  opacity: 0.6;
}
</style>

<!-- 拖拽占位行由 naive-ui 渲染在弹窗 teleport 出去的 DOM 里，scoped 选择器覆盖不到，故用全局样式 -->
<style lang="scss">
.routing-step-ghost {
  opacity: 0.5;
  background-color: rgba(24, 144, 255, 0.12) !important;
}
</style>
